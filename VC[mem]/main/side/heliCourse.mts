import {
  BlipColor,
  BlipDisplay,
  CoronaType,
  FlareType,
  ScriptSound,
  TimerDirection,
} from "../../../.config/vc.enums.mts";
import { Vec3 } from "../../core/index.mts";
import { $, FAIL } from "../../utils";

export type HeliProgressKey =
  | "done_heli1_progress"
  | "done_heli2_progress"
  | "done_heli3_progress"
  | "done_heli4_progress";

export type HeliBestTimeKey =
  | "heli1_checkpoint_best_time"
  | "heli2_checkpoint_best_time"
  | "heli3_checkpoint_best_time"
  | "heli4_checkpoint_best_time";

export interface HeliCourseConfig {
  name: string;
  checkpoints: Vec3[];
  fastestTimeStatId: number;
  progressKey: HeliProgressKey;
  bestTimeKey: HeliBestTimeKey;
}

interface HeliCourseBlips {
  current: Blip | null;
  next: Blip | null;
}

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

function createCourseBlips(checkpoints: Vec3[], index: number): HeliCourseBlips {
  let current: Blip | null = null, next: Blip | null = null;
  let total = checkpoints.length;
  let cp: Vec3 = checkpoints[index];
  let nextCp: Vec3;

  current = Blip.AddForCoord(cp.x, cp.y, cp.z);
  current.changeColor(index < total - 1 ? BlipColor.Magenta : BlipColor.Red);
  current.changeDisplay(BlipDisplay.BlipOnly);
  current.changeScale(3);

  if (index < total - 1) {
    nextCp = checkpoints[index + 1];
    next = Blip.AddForCoord(nextCp.x, nextCp.y, nextCp.z);
    next.changeDisplay(BlipDisplay.BlipOnly);
    next.changeScale(2);
    next.dim(true);
    next.changeColor(index < total - 2 ? BlipColor.Magenta : BlipColor.Red);
  }

  return { current, next };
}

export async function runHeliCheckpointCourse(config: HeliCourseConfig): Promise<void> {
  let blips: HeliCourseBlips = { current: null, next: null };
  let heli: Car | null = null;
  let cpIndex = 0, total = config.checkpoints.length;
  let totalSecs = 0, mins = 0, secs = 0;
  let cp: Vec3;
  let isLast = false;

  try {
    ONMISSION = 1;
    await asyncWait(0);

    if ($[config.progressKey] === 0) {
      Stat.RegisterMissionGiven();
    }

    Text.PrintNow("HELI_1A", 15000, 1);

    if ($.player1.isInAnyCar()) {
      heli = $.player1.storeCarIsIn();
    } else {
      FAIL("mission_failed");
    }

    blips = createCourseBlips(config.checkpoints, 0);
    $.heli_timer = 0;
    Hud.DisplayTimerWithString($.$id.heli_timer, TimerDirection.Up, "RACES");

    while (cpIndex < total) {
      await asyncWait(0);
      if (!heli || Car.IsDead(heli) || !$.player1.isInCar(heli)) {
        FAIL("mission_failed");
      }

      cp = config.checkpoints[cpIndex];
      if ($.player1.locateInCar3D(cp.x, cp.y, cp.z, 5.0, 5.0, 5.0, false)) {
        Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
        cpIndex++;
        blips.current = removeBlipSafe(blips.current);
        blips.next = removeBlipSafe(blips.next);
        if (cpIndex < total) {
          blips = createCourseBlips(config.checkpoints, cpIndex);
        }
      }

      if (cpIndex < total) {
        cp = config.checkpoints[cpIndex];
        isLast = cpIndex === total - 1;
        Fx.DrawWeaponshopCorona(
          cp.x, cp.y, cp.z, 4.5, CoronaType.Circle, FlareType.None,
          200, 0, isLast ? 0 : 200,
        );
      }
    }

    Text.PrintWithNumberBig("HELI_1B", 100, 5000, 1);
    $.player1.addScore(100);
    $.player1.clearWantedLevel();
    Audio.PlayMissionPassedTune(1);

    if ($[config.progressKey] === 0) {
      Stat.PlayerMadeProgress(1);
      Stat.RegisterOddjobMissionPassed();
      $[config.progressKey] = 1;
    }

    totalSecs = Math.floor($.heli_timer / 1000);
    Stat.RegisterFastestTime(config.fastestTimeStatId, totalSecs);
    mins = Math.floor(totalSecs / 60);
    secs = totalSecs % 60;

    if ($[config.bestTimeKey] > totalSecs) {
      $[config.bestTimeKey] = totalSecs;
      Text.PrintWith2NumbersNow(secs > 9 ? "RACES17" : "RACES20", mins, secs, 10000, 1);
    } else {
      Text.PrintWith2NumbersNow(secs > 9 ? "RACES_9" : "RACES21", mins, secs, 10000, 1);
    }
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log(`[!] Mission runtime error in ${config.name}: ` + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintNow("HELI_F1", 5000, 1);
  } finally {
    ONMISSION = 0;
    Hud.ClearTimer($.$id.heli_timer);
    blips.current = removeBlipSafe(blips.current);
    blips.next = removeBlipSafe(blips.next);
    $.timer_mobile_start = Clock.GetGameTimer();
    Mission.Finish();
  }
}
