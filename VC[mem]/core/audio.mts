import { Button, MissionAudioSlot, PadId } from '../../.config/vc.enums.mts';

/** Load a mission audio track into the given slot and wait until ready. */
export async function loadMissionAudio(slot: MissionAudioSlot | number, name: string): Promise<void> {
  Audio.LoadMissionAudio(slot, name as any);
  while (!Audio.HasMissionAudioLoaded(slot)) {
    await asyncWait(0);
  }
}

/** Play a loaded mission audio slot, optionally waiting until playback finishes. */
export async function playMissionAudio(slot: MissionAudioSlot | number, waitForFinish = false): Promise<void> {
  if (!Audio.HasMissionAudioLoaded(slot)) {
    return;
  }
  Audio.PlayMissionAudio(slot);
  if (waitForFinish) {
    while (!Audio.HasMissionAudioFinished(slot)) {
      await asyncWait(0);
    }
  }
}

/** Clear one or more mission audio slots. */
export function clearMissionAudio(...slots: (MissionAudioSlot | number)[]): void {
  let i: number;
  for (i = 0; i < slots.length; i++) {
    Audio.ClearMissionAudio(slots[i]);
  }
}

/** Wait up to `ms` milliseconds, returning true immediately if Pad1 Cross is pressed (after optional `minDelayMs`). */
export async function waitSkippable(ms: number, minDelayMs = 0): Promise<boolean> {
  TIMERA = 0;
  while (TIMERA <= ms) {
    await asyncWait(0);
    if (TIMERA > minDelayMs && Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return true;
    }
  }
  return false;
}
