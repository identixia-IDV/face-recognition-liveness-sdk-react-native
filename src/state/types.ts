/** Shared data shapes + defensive parsers over the binder's untyped maps. */

export type Person = {
  id: string;
  name: string;
  template: string;
  image?: string; // base64 enrolment crop
  createdAt: number;
};

export type AppSettings = {
  matchThreshold: number;
  livenessThreshold: number;
  licenseKey: string;
};

export const defaultSettings: AppSettings = {
  matchThreshold: 0.8,
  livenessThreshold: 0.5,
  licenseKey: '',
};

export type EngineStatus = 'notInitialized' | 'initializing' | 'ready' | 'error' | 'closed';

export function parseEngineStatus(raw: string): EngineStatus {
  switch (raw.toUpperCase()) {
    case 'READY':
      return 'ready';
    case 'INITIALIZING':
    case 'STARTING':
      return 'initializing';
    case 'ERROR':
    case 'FAILED':
      return 'error';
    case 'CLOSED':
      return 'closed';
    default:
      return 'notInitialized';
  }
}

export function engineLabel(s: EngineStatus): string {
  switch (s) {
    case 'ready':
      return 'Engine ready';
    case 'initializing':
      return 'Starting the engine…';
    case 'error':
      return 'Engine error';
    case 'closed':
      return 'Engine closed';
    default:
      return 'Not initialized';
  }
}

export type License = {
  licensed: boolean;
  level: number;
  levelName: string;
  recognition: boolean;
  liveness: boolean;
  label: string;
};

export type Capabilities = {
  detection: boolean;
  recognition: boolean;
  passiveLiveness: boolean;
  tracking: boolean;
  activeLiveness: boolean;
};

export type VersionInfo = {
  sdkVersion: string;
  modelId: string;
  templateFormatVersion: number;
  templateSizeBytes: number;
};

export type FaceObservation = {
  bounds: { left: number; top: number; right: number; bottom: number };
  detectionConfidence: number;
  yaw?: number;
  pitch?: number;
  roll?: number;
  age: number;
  genderLabel: string;
  livenessScore?: number;
  qualityScore?: number;
  landmarks: { x: number; y: number }[];
};

type Rec = Record<string, unknown>;

export const num = (v: unknown, d = 0): number => (typeof v === 'number' ? v : d);
export const optNum = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined);
export const bool = (v: unknown): boolean => v === true;
export const str = (v: unknown, d = ''): string => (v == null ? d : String(v));

export function asRecord(v: unknown): Rec {
  if (v && typeof v === 'object' && !Array.isArray(v)) return v as Rec;
  if (typeof v === 'string' && v.length) {
    try {
      const d = JSON.parse(v);
      if (d && typeof d === 'object') return d as Rec;
    } catch {
      /* ignore */
    }
  }
  return {};
}

export function parseStatus(j: Rec): { status: string; lastError: string } {
  return { status: str(j.status ?? j.name, 'NOT_INITIALIZED'), lastError: str(j.lastError) };
}

export function parseLicense(j: Rec): License {
  return {
    licensed: bool(j.licensed),
    level: num(j.level),
    levelName: str(j.levelName),
    recognition: bool(j.recognition),
    liveness: bool(j.liveness),
    label: str(j.label),
  };
}

export function parseCapabilities(j: Rec): Capabilities {
  return {
    detection: j.detection !== false,
    recognition: bool(j.recognition),
    passiveLiveness: bool(j.passiveLiveness),
    tracking: bool(j.tracking),
    activeLiveness: bool(j.activeLiveness),
  };
}

export function parseVersion(j: Rec): VersionInfo {
  return {
    sdkVersion: str(j.sdkVersion),
    modelId: str(j.modelId),
    templateFormatVersion: num(j.templateFormatVersion),
    templateSizeBytes: num(j.templateSizeBytes),
  };
}

export function parseFace(j: Rec): FaceObservation {
  const b = asRecord(j.bounds);
  const lmRaw = Array.isArray(j.landmarks) ? j.landmarks : [];
  const landmarks = lmRaw
    .map((p) => asRecord(p))
    .map((p) => ({ x: num(p.x), y: num(p.y) }));
  return {
    bounds: { left: num(b.left), top: num(b.top), right: num(b.right), bottom: num(b.bottom) },
    detectionConfidence: num(j.detectionConfidence),
    yaw: optNum(j.yaw),
    pitch: optNum(j.pitch),
    roll: optNum(j.roll),
    age: typeof j.age === 'number' ? j.age : -1,
    genderLabel: str(j.genderLabel),
    livenessScore: optNum(j.livenessScore),
    qualityScore: optNum(j.qualityScore),
    landmarks,
  };
}

export function parseFaces(raw: unknown): FaceObservation[] {
  if (Array.isArray(raw)) return raw.map((e) => parseFace(asRecord(e)));
  const rec = asRecord(raw);
  if (Array.isArray(rec.faces)) return rec.faces.map((e) => parseFace(asRecord(e)));
  return [];
}
