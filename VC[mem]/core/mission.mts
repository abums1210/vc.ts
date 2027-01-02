import { TextStyle } from '../../.config/vc.enums.mts';
import { $ } from '../utils';
import { type Transform } from './types.mts';

let currentMissionCheckpoint = 0;
let lastMissionFailed = false;

/** Set the active mission's current checkpoint stage. */
export function setMissionCheckpoint(stage: number): void {
  currentMissionCheckpoint = stage;
}

/** Get the active or last mission's checkpoint stage. */
export function getMissionCheckpoint(): number {
  return currentMissionCheckpoint;
}

/** Reset checkpoint and failure state before starting a mission. */
export function resetMissionCheckpoint(initialStage: number = 0): void {
  currentMissionCheckpoint = initialStage;
  lastMissionFailed = false;
}

/** Return true if the last runMission call ended in failure. */
export function didLastMissionFail(): boolean {
  return lastMissionFailed;
}

/** Standard Vice City mission lifecycle configuration. */
export interface MissionLifecycleConfig {
  name: string;
  textTable?: string;
  passedKey?: string;
  reward?: number;
  progress?: number;
  dropoff?: Transform;
  failKey?: string;
}

/** Run a mission with unified setup, pass/fail banners, error logging, and cleanup. */
export async function runMission(
  config: MissionLifecycleConfig,
  body: () => Promise<void>,
  cleanup: () => Promise<void> | void
): Promise<void> {
  try {
    Stat.RegisterMissionGiven();
    ONMISSION = 1;
    await asyncWait(0);
    if (config.textTable) {
      Text.LoadMissionText(config.textTable);
    }
    if (config.dropoff) {
      Shortcut.SetDropoffPointForMission(
        config.dropoff.x,
        config.dropoff.y,
        config.dropoff.z,
        config.dropoff.heading
      );
    }

    await body();
    lastMissionFailed = false;

    if (config.reward !== undefined) {
      Text.PrintWithNumberBig('M_PASS', config.reward, 5000, TextStyle.Middle);
      $.player1.addScore(config.reward);
    } else {
      Text.PrintBig('M_PASS', 5000, TextStyle.Middle);
    }
    Audio.PlayMissionPassedTune(1);
    $.player1.clearWantedLevel();
    if (config.passedKey) {
      Stat.RegisterMissionPassed(config.passedKey);
    }
    if (config.progress) {
      Stat.PlayerMadeProgress(config.progress);
    }
  } catch (e) {
    lastMissionFailed = true;
    if ((e as any)?.message !== 'mission_failed') {
      log(
        `[!] Mission runtime error in ${config.name}: ` +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    Text.PrintBig(config.failKey ?? 'M_FAIL', 5000, TextStyle.Middle);
  } finally {
    ONMISSION = 0;
    await cleanup();
    Mission.Finish();
  }
}
