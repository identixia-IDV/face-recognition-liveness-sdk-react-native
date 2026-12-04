import { IdentixiaFaceSdk } from '@identixia/facesdk';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';

import { useApp } from '../state/AppState';
import { asRecord, num, str } from '../state/types';
import { radius, useTheme } from '../theme';
import { Button, Card, Tag } from '../ui/components';
import { Frame, LiveCamera, Size } from '../ui/LiveCamera';
import { DetailScreen } from '../ui/Screen';

type Track = { id: number; rect: { left: number; top: number; right: number; bottom: number }; name: string };

function parseTrack(m: Record<string, unknown>): Track {
  const idRaw = m.trackId ?? m.id ?? m.track ?? 0;
  const id = typeof idRaw === 'number' ? Math.round(idRaw) : 0;
  const b = asRecord(m.bounds ?? m.rect ?? m.box);
  let rect = { left: 0, top: 0, right: 0, bottom: 0 };
  if ('right' in b) {
    rect = { left: num(b.left), top: num(b.top), right: num(b.right), bottom: num(b.bottom) };
  } else {
    rect = { left: num(b.x), top: num(b.y), right: num(b.x) + num(b.width), bottom: num(b.y) + num(b.height) };
  }
  return { id, rect, name: str(m.name) };
}

export default function TrackerScreen() {
  const { c } = useTheme();
  const app = useApp();
  const trackerId = useRef('');
  const [tracks, setTracks] = useState<Track[]>([]);
  const [frameSize, setFrameSize] = useState<Size>({ width: 0, height: 0 });
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState('');
  const [editing, setEditing] = useState<Track | null>(null);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    let alive = true;
    IdentixiaFaceSdk.trackerCreate()
      .then((id) => {
        if (alive) trackerId.current = id;
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      if (trackerId.current) IdentixiaFaceSdk.trackerClose(trackerId.current);
    };
  }, []);

  const onFrame = useCallback(async (frame: Frame) => {
    if (!trackerId.current) return;
    try {
      const raw = await IdentixiaFaceSdk.trackerFeed(trackerId.current, frame.base64);
      const list = Array.isArray(raw) ? raw : [];
      setFrameSize({ width: frame.width, height: frame.height });
      setTracks(list.map((e) => parseTrack(asRecord(e))));
    } catch {
      /* ignore */
    }
  }, []);

  const rename = async () => {
    const t = editing;
    if (!t) return;
    const n = draft.trim();
    setEditing(null);
    if (!n) return;
    try {
      await IdentixiaFaceSdk.trackerSetName(trackerId.current, t.id, n);
      setTracks((ts) => ts.map((x) => (x.id === t.id ? { ...x, name: n } : x)));
    } catch (e) {
      setBanner(String(e));
    }
  };

  const match = async (t: Track) => {
    if (app.people.length === 0) {
      setBanner('No one enrolled to match against.');
      return;
    }
    setBusy(true);
    try {
      const tpl = await IdentixiaFaceSdk.trackerTemplateFor(trackerId.current, t.id);
      if (!tpl) {
        setBanner('No template for this track yet.');
        return;
      }
      let bestName = '';
      let best = 0;
      for (const p of app.people) {
        const sim = await IdentixiaFaceSdk.compare(tpl, p.template);
        if (sim > best) {
          best = sim;
          bestName = p.name;
        }
      }
      if (best >= app.settings.matchThreshold && bestName) {
        await IdentixiaFaceSdk.trackerSetName(trackerId.current, t.id, bestName);
        setTracks((ts) => ts.map((x) => (x.id === t.id ? { ...x, name: bestName } : x)));
        setBanner(`Matched: ${bestName} (${best.toFixed(2)})`);
      } else {
        setBanner(`No match (best ${best.toFixed(2)})`);
      }
    } catch (e) {
      setBanner(String(e));
    } finally {
      setBusy(false);
    }
  };

  const purge = async (t: Track) => {
    try {
      await IdentixiaFaceSdk.trackerPurge(trackerId.current, t.id);
      setTracks((ts) => ts.filter((x) => x.id !== t.id));
    } catch (e) {
      setBanner(String(e));
    }
  };

  return (
    <DetailScreen title="Tracker" subtitle="Follow every face across frames. Name a track or match it to the roster.">
      <LiveCamera
        display="frames"
        onFrame={onFrame}
        renderOverlay={(size) => <Boxes size={size} frameSize={frameSize} tracks={tracks} color={c.secondary} />}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Tag text={`${tracks.length} ${tracks.length === 1 ? 'face' : 'faces'} tracked`} glyph="tracker" />
      </View>

      {banner ? <Card color={c.surfaceLow}><Text style={{ color: c.onSurface }}>{banner}</Text></Card> : null}

      {tracks.length === 0 ? (
        <Card>
          <Text style={{ color: c.onSurfaceVariant }}>Point the camera at one or more faces.</Text>
        </Card>
      ) : (
        tracks.map((t) => (
          <Card key={t.id} padding={12}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.primaryContainer, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: c.onPrimaryContainer, fontWeight: '700', fontSize: 13 }}>{t.id}</Text>
              </View>
              <Text style={{ flex: 1, marginLeft: 12, fontSize: 16, fontWeight: '600', color: c.onSurface }}>
                {t.name || 'Unnamed track'}
              </Text>
              <IconBtn glyph="🔍" disabled={busy} onPress={() => match(t)} />
              <IconBtn glyph="✏️" onPress={() => { setEditing(t); setDraft(t.name); }} />
              <IconBtn glyph="✕" onPress={() => purge(t)} />
            </View>
          </Card>
        ))
      )}

      <Modal transparent visible={editing != null} animationType="fade" onRequestClose={() => setEditing(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <View style={{ width: '100%', backgroundColor: c.surfaceLowest, borderRadius: radius.lg, padding: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: c.onSurface }}>Name track #{editing?.id}</Text>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              autoFocus
              placeholderTextColor={c.onSurfaceVariant}
              style={{ marginTop: 14, borderWidth: 1, borderColor: c.outlineVariant, borderRadius: radius.md, color: c.onSurface, paddingHorizontal: 12, paddingVertical: 12 }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
              <Button title="Cancel" variant="text" onPress={() => setEditing(null)} style={{ paddingHorizontal: 14 }} />
              <Button title="Save" onPress={rename} style={{ paddingHorizontal: 20 }} />
            </View>
          </View>
        </View>
      </Modal>
    </DetailScreen>
  );
}

function IconBtn({ glyph, onPress, disabled }: { glyph: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={{ padding: 8, opacity: disabled ? 0.4 : 1 }}>
      <Text style={{ fontSize: 17 }}>{glyph}</Text>
    </Pressable>
  );
}

function Boxes({ size, frameSize, tracks, color }: { size: Size; frameSize: Size; tracks: Track[]; color: string }) {
  if (!size.width || !frameSize.width) return null;
  // BoxFit.contain mapping from frame pixels to the displayed (letterboxed) image.
  const scale = Math.min(size.width / frameSize.width, size.height / frameSize.height);
  const offX = (size.width - frameSize.width * scale) / 2;
  const offY = (size.height - frameSize.height * scale) / 2;
  return (
    <>
      {tracks.map((t) => {
        const left = offX + t.rect.left * scale;
        const top = offY + t.rect.top * scale;
        const w = (t.rect.right - t.rect.left) * scale;
        const h = (t.rect.bottom - t.rect.top) * scale;
        return (
          <View key={t.id} style={{ position: 'absolute', left, top, width: w, height: h, borderWidth: 2.5, borderColor: color, borderRadius: 8 }}>
            <Text style={{ position: 'absolute', top: -20, left: 0, color: '#fff', fontSize: 12, fontWeight: '700', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 4 }}>
              {t.name || `#${t.id}`}
            </Text>
          </View>
        );
      })}
    </>
  );
}
