import {
  Button,
  CarLock,
  CoronaType,
  Fade,
  FlareType,
  PadId,
  ScriptSound,
  SwitchType,
  TimerDirection,
} from "../../../.config/vc.enums.mts";
import { Vec3, loadModels, releaseModels, waitForFade } from "../../core/index.mts";
import { $, FAIL } from "../../utils";

interface Vec2 {
  x: number;
  y: number;
}

interface CarparkState {
  blips: (Blip | null)[];
  cones: ScriptObject[];
}

const CARPARK_CHECKPOINTS: Vec3[] = [
  { x: 108.8, y: -1228.8, z: 33.7 },
  { x: 112.6, y: -1232.9, z: 33.7 },
  { x: 140.3, y: -1209.5, z: 31.5 },
  { x: 108.8, y: -1147.5, z: 31.5 },
  { x: 131.5, y: -1182.9, z: 31.5 },
];

const CONE_COORDS: Vec2[] = [
  { x: 108.8, y: -1232.9 },
  { x: 120.25, y: -1230.6 },
  { x: 111.2, y: -1219.7 },
  { x: 138.6, y: -1211.8 },
  { x: 138.6, y: -1207.2 },
  { x: 141.6, y: -1207.2 },
  { x: 141.6, y: -1211.8 },
  { x: 144.6, y: -1207.2 },
  { x: 147.6, y: -1207.2 },
  { x: 113.25, y: -1146.5 },
  { x: 113.25, y: -1149.5 },
  { x: 113.25, y: -1155.5 },
  { x: 109.25, y: -1155.5 },
  { x: 121.25, y: -1155.5 },
  { x: 117.25, y: -1155.5 },
  { x: 128.0, y: -1180.75 },
];

let carparkState: CarparkState | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

function spawnAllCones(state: CarparkState): void {
  let i = 0;
  let cone: ScriptObject;

  for (i = 0; i < CONE_COORDS.length; i++) {
    cone = ScriptObject.Create(trafficcone, CONE_COORDS[i].x, CONE_COORDS[i].y, -100.0);
    cone.setCollision(true);
    cone.setDynamic(true);
    state.cones.push(cone);
  }
}

function hasAnyConeBeenDamaged(cones: ScriptObject[]): boolean {
  let i = 0;

  for (i = 0; i < cones.length; i++) {
    if (cones[i].hasBeenDamaged()) {
      return true;
    }
  }
  return false;
}

async function runCarparkMission(): Promise<void> {
  let state: CarparkState = { blips: [], cones: [] };
  let i = 0, pickups = 0, introStage = 0, introStart = 0, introElapsed = 0;
  let wanted = 0, elapsedSecs = 0;
  let timerShown = false, introSkipped = false;
  let playerCar: Car;
  let collected: boolean[] = [];
  let cp: Vec3;

  carparkState = state;
  if ($.flag_carpark1_passed === 0) {
    Stat.RegisterMissionGiven();
    $.timer_bonus = 12000;
    $.print_bonus = 12;
    $.car_park_reward = 200;
  }

  ONMISSION = 1;
  Text.LoadMissionText("CARPAR1");
  Text.PrintBig("MM_1", 5000, 2);
  await asyncWait(0);

  $.timer_4x4 = 0;
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);

  wanted = $.player1.storeWantedLevel();
  $.player1.clearWantedLevel();
  playerCar = $.player1.storeCarIsIn();
  if (!Car.IsDead(playerCar)) {
    playerCar.lockDoors(CarLock.Unlocked);
  }

  Text.ClearThisPrint("M_PASS");
  Text.ClearThisPrint("M_FAIL");
  await loadModels(trafficcone);

  for (i = 0; i < CARPARK_CHECKPOINTS.length; i++) {
    cp = CARPARK_CHECKPOINTS[i];
    state.blips.push(Blip.AddForCoord(cp.x, cp.y, cp.z));
    collected.push(false);
  }

  while (pickups < CARPARK_CHECKPOINTS.length) {
    await asyncWait(0);

    if (timerShown && $.timer_4x4 < 1) {
      Text.PrintNow("TAXI2", 3000, 1);
      FAIL("mission_failed");
    }
    if (pickups === 1 && !timerShown) {
      Hud.DisplayTimer($.$id.timer_4x4, TimerDirection.Down);
      TIMERA = 0;
      timerShown = true;
    }

    for (i = 0; i < CARPARK_CHECKPOINTS.length; i++) {
      if (!collected[i]) {
        cp = CARPARK_CHECKPOINTS[i];
        Fx.DrawCorona(cp.x, cp.y, cp.z, 1.0, CoronaType.Hex, FlareType.None, 0, 200, 200);
        if ($.player1.locateInCar3D(cp.x, cp.y, cp.z, 2.5, 2.5, 3.5, false)) {
          state.blips[i] = removeBlipSafe(state.blips[i]);
          pickups++;
          Sound.AddOneOffSound(cp.x, cp.y, cp.z, ScriptSound.SoundPartMissionComplete);
          $.timer_4x4 += $.timer_bonus;
          collected[i] = true;
        }
      }
    }

    if ($.flag_intro_carpark1_before === 1 && !introSkipped && introStage > 0 && introStage < 4) {
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        introElapsed = 9501;
        introStage = 3;
        introSkipped = true;
      }
    }

    if (introStage === 0) {
      introStart = Clock.GetGameTimer();
      Camera.SetFixedPosition(106.0, -1242.0, 35.5, 0.0, 0.0, 0.0);
      Audio.SetMusicDoesFade(false);
      Camera.DoFade(1000, Fade.Out);
      await waitForFade();

      spawnAllCones(state);
      Streaming.LoadScene(106.0, -1242.0, 35.5);
      Camera.PointAtPoint(CARPARK_CHECKPOINTS[1].x, CARPARK_CHECKPOINTS[1].y, CARPARK_CHECKPOINTS[1].z, SwitchType.JumpCut);
      Camera.DoFade(1000, Fade.In);
      await waitForFade();
      Text.PrintNow("MM_1_A", 5000, 1);
      introStage = 1;
    }

    if (!introSkipped) {
      introElapsed = Clock.GetGameTimer() - introStart;
    }

    if (introElapsed > 4000 && introStage === 1) {
      Camera.SetFixedPosition(156.3, -1220.1, 34.0, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(CARPARK_CHECKPOINTS[2].x, CARPARK_CHECKPOINTS[2].y, CARPARK_CHECKPOINTS[2].z, SwitchType.JumpCut);
      introStage = 2;
    }
    if (introElapsed > 7000 && introStage === 2) {
      Camera.SetFixedPosition(106.5, -1139.0, 38.13, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(CARPARK_CHECKPOINTS[3].x, CARPARK_CHECKPOINTS[3].y, CARPARK_CHECKPOINTS[3].z, SwitchType.JumpCut);
      Text.PrintWithNumberNow("MM_1_C", $.print_bonus, 5000, 1);
      introStage = 3;
    }
    if (introElapsed > 9500 && introStage === 3) {
      Camera.DoFade(1000, Fade.Out);
      await waitForFade();
      Text.ClearPrints();
      Camera.RestoreJumpcut();
      Hud.SwitchWidescreen(false);
      $.player1.setControl(true);
      if (!Car.IsDead(playerCar)) {
        playerCar.lockDoors(CarLock.Unlocked);
      }
      $.player1.alterWantedLevel(wanted);
      Camera.DoFade(1000, Fade.In);
      await waitForFade();
      Audio.SetMusicDoesFade(true);
      introStage = 4;
      $.flag_intro_carpark1_before = 1;
    }

    if (!$.player1.isInModel(STALLION)) {
      Text.PrintNow("T4X4_F", 3000, 1);
      FAIL("mission_failed");
    }
    if (hasAnyConeBeenDamaged(state.cones)) {
      Text.PrintNow("CONE_1", 5000, 1);
      FAIL("mission_failed");
    }
  }

  elapsedSecs = Math.floor(TIMERA / 1000);
  if ($.flag_carpark1_passed === 0) {
    $.record_carpark1 = elapsedSecs;
    Stat.RegisterFastestTime(19, $.record_carpark1);
    $.cp_minutes = 0;
    $.cp_seconds = $.record_carpark1;
  } else if (elapsedSecs < $.record_carpark1) {
    $.record_carpark1 = elapsedSecs;
    Stat.RegisterFastestTime(19, $.record_carpark1);
    $.car_park_reward *= 2;
    $.cp_minutes = 0;
    $.cp_seconds = $.record_carpark1;
  } else {
    Text.PrintWithNumberBig("M_PASS", 200, 5000, 1);
    $.player1.addScore(200);
  }

  $.player1.clearWantedLevel();
  if ($.flag_carpark1_passed === 0) {
    Stat.RegisterOddjobMissionPassed();
    $.flag_carpark1_passed = 1;
    Stat.PlayerMadeProgress(1);
  }
}

async function cleanupCarpark(): Promise<void> {
  let i = 0;

  Camera.RestoreJumpcut();
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);

  if (carparkState) {
    for (i = 0; i < carparkState.blips.length; i++) {
      carparkState.blips[i] = removeBlipSafe(carparkState.blips[i]);
    }
    for (i = 0; i < carparkState.cones.length; i++) {
      carparkState.cones[i].delete();
    }
    carparkState = null;
  }

  releaseModels(trafficcone);
  Hud.ClearTimer($.$id.timer_4x4);
  ONMISSION = 0;
  Mission.Finish();
}

export default async function () {
  try {
    await runCarparkMission();
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/carpark_1.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 2000, 1);
  } finally {
    await cleanupCarpark();
  }
}
