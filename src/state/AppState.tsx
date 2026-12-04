import AsyncStorage from '@react-native-async-storage/async-storage';
import { IdentixiaFaceSdk } from '@identixia/facesdk';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { DEMO_LICENSE, resolveBootstrapLicense } from '../data/demoLicense';
import {
  asRecord,
  AppSettings,
  Capabilities,
  defaultSettings,
  EngineStatus,
  License,
  parseCapabilities,
  parseEngineStatus,
  parseLicense,
  parseStatus,
  parseVersion,
  Person,
  VersionInfo,
} from './types';

const SETTINGS_KEY = 'facesdk.settings.v1';
const PEOPLE_KEY = 'facesdk.people.v1';

export type AppContextValue = {
  status: EngineStatus;
  lastError: string;
  license: License | null;
  capabilities: Capabilities | null;
  version: VersionInfo | null;
  machineCode: string;
  settings: AppSettings;
  people: Person[];
  refreshEngine: () => Promise<void>;
  applyLicense: (key: string) => Promise<void>;
  setMatchThreshold: (v: number) => void;
  setLivenessThreshold: (v: number) => void;
  addPerson: (p: Person) => void;
  removePerson: (id: string) => void;
  renamePerson: (id: string, name: string) => void;
  personById: (id: string) => Person | undefined;
};

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function AppProvider({ fallbackLicense, children }: { fallbackLicense: string; children: React.ReactNode }) {
  const [status, setStatus] = useState<EngineStatus>('notInitialized');
  const [lastError, setLastError] = useState('');
  const [license, setLicense] = useState<License | null>(null);
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [version, setVersion] = useState<VersionInfo | null>(null);
  const [machineCode, setMachineCode] = useState('');
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [people, setPeople] = useState<Person[]>([]);
  const booted = useRef(false);

  const refreshEngine = useCallback(async () => {
    try {
      const s = parseStatus(asRecord(await IdentixiaFaceSdk.getStatus()));
      setStatus(parseEngineStatus(s.status));
      setLastError(s.lastError);
    } catch (e) {
      setStatus('error');
      setLastError(String(e));
    }
    try {
      setLicense(parseLicense(asRecord(await IdentixiaFaceSdk.getLicense())));
    } catch {
      /* ignore */
    }
    try {
      setCapabilities(parseCapabilities(asRecord(await IdentixiaFaceSdk.getCapabilities())));
    } catch {
      /* ignore */
    }
    try {
      setVersion(parseVersion(asRecord(await IdentixiaFaceSdk.getVersionInfo())));
    } catch {
      /* ignore */
    }
    try {
      setMachineCode(await IdentixiaFaceSdk.getMachineCode());
    } catch {
      /* ignore */
    }
  }, []);

  const startEngine = useCallback(
    async (key: string) => {
      setStatus('initializing');
      try {
        await IdentixiaFaceSdk.initialize(key);
      } catch {
        /* status refresh will report */
      }
      await refreshEngine();
      try {
        const s = parseStatus(asRecord(await IdentixiaFaceSdk.getStatus()));
        const lic = parseLicense(asRecord(await IdentixiaFaceSdk.getLicense()));
        return parseEngineStatus(s.status) === 'ready' && !!lic.licensed;
      } catch {
        return false;
      }
    },
    [refreshEngine],
  );

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    (async () => {
      const [loadedSettings, loadedPeople] = await Promise.all([
        readJson<AppSettings>(SETTINGS_KEY, defaultSettings),
        readJson<Person[]>(PEOPLE_KEY, []),
      ]);
      const demo = fallbackLicense || DEMO_LICENSE;
      const preferred = resolveBootstrapLicense(loadedSettings.licenseKey);
      const merged = { ...loadedSettings, licenseKey: preferred };
      setSettings(merged);
      writeJson(SETTINGS_KEY, merged);
      setPeople(loadedPeople);
      let ok = await startEngine(preferred);
      if (!ok && preferred !== demo) {
        const recovered = { ...merged, licenseKey: demo };
        setSettings(recovered);
        writeJson(SETTINGS_KEY, recovered);
        try {
          await IdentixiaFaceSdk.close();
        } catch {
          /* ignore */
        }
        await startEngine(demo);
      }
    })();
  }, [fallbackLicense, startEngine]);

  const persistSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    writeJson(SETTINGS_KEY, next);
  }, []);

  const persistPeople = useCallback((next: Person[]) => {
    setPeople(next);
    writeJson(PEOPLE_KEY, next);
  }, []);

  const applyLicense = useCallback(
    async (key: string) => {
      persistSettings({ ...settings, licenseKey: key });
      try {
        await IdentixiaFaceSdk.close();
      } catch {
        /* ignore */
      }
      await startEngine(key);
    },
    [persistSettings, settings, startEngine],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      status,
      lastError,
      license,
      capabilities,
      version,
      machineCode,
      settings,
      people,
      refreshEngine,
      applyLicense,
      setMatchThreshold: (v) => persistSettings({ ...settings, matchThreshold: v }),
      setLivenessThreshold: (v) => persistSettings({ ...settings, livenessThreshold: v }),
      addPerson: (p) => persistPeople([p, ...people]),
      removePerson: (id) => persistPeople(people.filter((x) => x.id !== id)),
      renamePerson: (id, name) => persistPeople(people.map((x) => (x.id === id ? { ...x, name } : x))),
      personById: (id) => people.find((x) => x.id === id),
    }),
    [status, lastError, license, capabilities, version, machineCode, settings, people, refreshEngine, applyLicense, persistSettings, persistPeople],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
