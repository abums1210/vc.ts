import {
  Button,
  CameraMode,
  CarLock,
  CoronaType,
  CounterDisplay,
  Fade,
  FlareType,
  PadId,
  ScriptSound,
  SwitchType,
  TimerDirection,
} from "../../../.config/vc.enums.mts";
import { Vec3, loadModels, releaseModels, waitForFade } from "../../core/index.mts";
import { $, FAIL } from "../../utils";

interface RcHeliState {
  van: Car | null;
  copter: Car | null;
  blip: Blip | null;
  previousWanted: number;
  inTopfunVan: boolean;
}

const RC_HELI_CHECKPOINTS: Vec3[] = [
  { x: -1290.792, y: -1253.498, z: 21.376 },
  { x: -1369.82, y: -1256.41, z: 18.17883 },
  { x: -1482.534, y: -1254.653, z: 14.86 },
  { x: -1573.508, y: -1239.667, z: 21.762 },
  { x: -1785.86, y: -1343.75, z: 15.97 },
  { x: -1793.35, y: -1248.55, z: 22.08 },
  { x: -1689.2056, y: -1103.073, z: 14.035994 },
  { x: -1774.52295, y: -1060.862, z: 14.965479 },
  { x: -1793.91, y: -908.69, z: 14.86 },
  { x: -1788.038574, y: -884.222351, z: 42.331383 },
  { x: -1646.72, y: -929.44, z: 13.94 },
  { x: -1563.4743, y: -814.635498, z: 16.210712 },
  { x: -1514.844, y: -951.425, z: 15.168 },
  { x: -1488.259766, y: -892.678589, z: 26.174585 },
  { x: -1355.305, y: -951.825, z: 15.168 },
  { x: -1352.431396, y: -751.111023, z: 25.788078 },
  { x: -1240.26, y: -841.24, z: 22.30 },
  { x: -1253.92, y: -1056.68, z: 13.94 },
  { x: -1270.146, y: -1151.49, z: 22.30 },
  { x: -1270.4703, y: -1272.444, z: 14.866 },
];

let rcHeliState: RcHeliState | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

function drawPreviewCoronas(): void {
  let p1: Vec3 = RC_HELI_CHECKPOINTS[1];
  let p7: Vec3 = RC_HELI_CHECKPOINTS[7];

  Fx.DrawCorona(p1.x, p1.y, p1.z, 1.0, CoronaType.Hex, FlareType.None, 0, 100, 100);
  Fx.DrawCorona(p7.x, p7.y, p7.z, 1.0, CoronaType.Hex, FlareType.None, 0, 100, 100);
}

async function waitIntroSegment(textKey: string, duration: number): Promise<boolean> {
  TIMERA = 0;
  while (TIMERA < 5000) {
    await asyncWait(0);
    Text.PrintNow(textKey, duration, 2);
    drawPreviewCoronas();
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return true;
    }
  }
  return false;
}

async function playRcHeliIntro(): Promise<void> {
  if (await waitIntroSegment("RCH1_6", 5000)) {
    return;
  }

  Streaming.LoadScene(-1357.8689, -1258.004, 21.487);
  Camera.SetFixedPosition(-1357.8689, -1258.004, 21.487, -0.948, 0.121, -0.2947);
  Camera.PointAtPoint(-1358.82, -1257.88, 21.192, SwitchType.JumpCut);
  if (await waitIntroSegment("RCH1_7", 5000)) {
    return;
  }

  Streaming.LoadScene(-1786.243, -1073.31, 15.304);
  Camera.PointAtPoint(-1785.705, -1072.465, 15.27, SwitchType.JumpCut);
  Camera.SetFixedPosition(-1786.243, -1073.31, 15.304, 0.0, 0.0, 0.0);
  await waitIntroSegment("RCH1_8", 500);
}

async function runRcHeliMission(): Promise<void> {
  let state: RcHeliState = {
    van: null,
    copter: null,
    blip: null,
    previousWanted: 0,
    inTopfunVan: false,
  };
  let cpIdx = 0, totalSecs = 0, mins = 0, secs = 0;
  let cp: Vec3;

  rcHeliState = state;
  if ($.playerpassedrcheli === 0) {
    Stat.RegisterMissionGiven();
  }

  ONMISSION = 1;
  $.flag_player_on_rc_mission = 1;
  await asyncWait(0);
  Text.LoadMissionText("RCHELI1");
  await loadModels(rcraider);

  $.timer_for_rcraider_coronas = 0;
  $.pack_counter = RC_HELI_CHECKPOINTS.length;

  Game.SetPoliceIgnorePlayer($.player1, true);
  $.player1.clearWantedLevel();
  state.van = $.player1.storeCarIsIn();
  World.ClearArea(-1237.285, -1232.1212, 14.77, 10.0, true);
  state.previousWanted = $.player1.storeWantedLevel();
  await asyncWait(0);

  if (state.van && !Car.IsDead(state.van) && $.player1.isSittingInCar(state.van)) {
    state.van.lockDoors(CarLock.Locked);
    Hud.SwitchWidescreen(true);
    Rc.GiveModelToPlayer($.player1, -1237.285, -1232.1212, 14.77, 337.839, rcraider);
    state.copter = Rc.GetCar($.player1);
    Camera.SetFixedPosition(-1237.809692, -1227.21, 19.330381, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1237.587158, -1227.993530, 18.749018, SwitchType.JumpCut);
  }

  Camera.DoFade(1500, Fade.In);
  await waitForFade();

  await playRcHeliIntro();

  if (state.copter && !Car.IsDead(state.copter)) {
    Camera.PointAtCar(state.copter, CameraMode.CamOnAString, SwitchType.JumpCut);
  }
  Text.ClearSmallPrints();
  Hud.DisplayTimerWithString($.$id.timer_for_rcraider_coronas, TimerDirection.Up, "RCH1_5");
  Hud.DisplayCounterWithString($.$id.pack_counter, CounterDisplay.Number, "RCH1_4");
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  state.inTopfunVan = true;

  cp = RC_HELI_CHECKPOINTS[0];
  state.blip = Blip.AddForCoord(cp.x, cp.y, cp.z);

  while ($.pack_counter > 0) {
    await asyncWait(0);

    if (state.copter && !Car.IsDead(state.copter)) {
      cp = RC_HELI_CHECKPOINTS[cpIdx];
      Fx.DrawCorona(cp.x, cp.y, cp.z, 1.0, CoronaType.Hex, FlareType.None, 0, 100, 100);
      if (state.copter.locate3D(cp.x, cp.y, cp.z, 2.0, 2.0, 2.0, false)) {
        Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
        state.blip = removeBlipSafe(state.blip);
        $.pack_counter--;
        cpIdx++;
        if ($.pack_counter > 0 && cpIdx < RC_HELI_CHECKPOINTS.length) {
          cp = RC_HELI_CHECKPOINTS[cpIdx];
          state.blip = Blip.AddForCoord(cp.x, cp.y, cp.z);
        }
      }
    }

    if ($.pack_counter === 0 && state.van && !Car.IsDead(state.van) && $.timer_for_rcraider_coronas > 0) {
      state.van.lockDoors(CarLock.Unlocked);
      break;
    }

    if (state.copter && !Car.IsDead(state.copter)) {
      if (!state.copter.isInArea2D(-2104.88, -1655.804, -866.489, -430.5, false)) {
        Rc.BlowUpBuggy();
        Text.PrintNow("RCH1_13", 5000, 1);
        FAIL("mission_failed");
      } else if (!state.copter.isInArea2D(-1881.576, -1612.496, -979.9678, -582.2634, false)) {
        Text.PrintNow("RCH1_12", 3000, 1);
      }
    }

    if (!state.van || Car.IsDead(state.van)) {
      Text.PrintNow("WRECKED", 3000, 1);
      Rc.RemoveBuggy();
      FAIL("mission_failed");
    }

    if (state.inTopfunVan && (!state.copter || Car.IsDead(state.copter)) && $.pack_counter !== 0) {
      Text.PrintNow("WRECKED", 3000, 1);
      FAIL("mission_failed");
    }
  }

  $.flag_complete_rcheli_once = 1;
  totalSecs = Math.floor($.timer_for_rcraider_coronas / 1000);
  Stat.RegisterFastestTime(5, totalSecs);
  mins = Math.floor(totalSecs / 60);
  secs = totalSecs % 60;

  Text.PrintWith2NumbersNow(secs >= 10 ? "RCH1_9" : "RCH1_10", mins, secs, 7000, 1);

  if ($.playerpassedrcheli === 0) {
    Stat.PlayerMadeProgress(1);
    Stat.RegisterOddjobMissionPassed();
    $.playerpassedrcheli = 1;
  }

  Text.PrintWithNumberBig("M_PASS", 100, 5000, 1);
  $.player1.clearWantedLevel();
  Audio.PlayMissionPassedTune(1);
  $.player1.addScore(100);
}

async function cleanupRcHeli(): Promise<void> {
  ONMISSION = 0;
  $.flag_player_on_rc_mission = 0;
  Hud.ClearTimer($.$id.timer_for_rcraider_coronas);
  Hud.ClearCounter($.$id.pack_counter);
  Rc.RemoveBuggy();

  if (rcHeliState) {
    if (rcHeliState.van && !Car.IsDead(rcHeliState.van)) {
      rcHeliState.van.lockDoors(CarLock.Unlocked);
    }
    rcHeliState.blip = removeBlipSafe(rcHeliState.blip);
    rcHeliState = null;
  }

  releaseModels(rcraider, INFERNUS);
  Game.SetPoliceIgnorePlayer($.player1, false);
  $.has_player_just_done_rcheli_mission = 1;
  $.timer_mobile_start = Clock.GetGameTimer();
  Mission.Finish();
}

export default async function () {
  try {
    await runRcHeliMission();
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/rcheli1.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 5000, 1);
    if (rcHeliState) {
      $.player1.alterWantedLevel(rcHeliState.previousWanted);
    }
  } finally {
    await cleanupRcHeli();
  }
}
