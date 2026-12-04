import { IdentixiaFaceSdk } from '@identixia/facesdk';

import { asRecord, num, Person, str } from '../state/types';

export type Candidate = { subjectId: string; tag: string; similarity: number };

export function galleryFrom(people: Person[]): unknown[] {
  return people.map((p) => ({ subjectId: p.id, tag: p.name, templates: [p.template] }));
}

export async function identify(
  probeImageBase64: string,
  people: Person[],
  matchThreshold: number,
  maxCandidates = 5,
): Promise<Candidate[]> {
  if (people.length === 0) return [];
  const result = asRecord(
    await IdentixiaFaceSdk.identify(probeImageBase64, galleryFrom(people), matchThreshold, maxCandidates),
  );
  const raw = Array.isArray(result.candidates) ? result.candidates : [];
  return raw.map((e) => {
    const m = asRecord(e);
    return {
      subjectId: str(m.subjectId ?? m.id),
      tag: str(m.tag ?? m.name),
      similarity: num(m.similarity ?? m.score),
    };
  });
}
