import {
  Button,
  CarLock,
  CoronaType,
  Fade,
  FlareType,
  PadId,
  PedType,
  ScriptSound,
  SwitchType,
  TempAction,
  TimerDirection,
} from "../../../.config/vc.enums.mts";
import { Vec3, loadModels, releaseModels, waitForFade } from "../../core/index.mts";
import { $, FAIL } from "../../utils";

interface PcjState {
  blips: (Blip | null)[];
  truckDrivers: Char[];
}

const PCJ_CHECKPOINTS: Vec3[] = [
  { x: 460.0, y: -400.4, z: 18.0 },
  { x: 460.0, y: -441.5, z: 17.5 },
  { x: 453.0, y: -517.83, z: 21.0 },
  { x: 429.5, y: -580.6, z: 11.0 },
  { x: 392.0, y: -661.3, z: 11.5 },
  { x: 366.5, y: -719.2, z: 23.3 },
  { x: 349.5, y: -762.2, z: 24.0 },
  { x: 342.26, y: -802.3, z: 11.5 },
  { x: 316.0, y: -858.0, z: 11.5 },
  { x: 285.0, y: -890.0, z: 11.5 },
  { x: 256.7, y: -955.0, z: 17.0 },
  { x: 242.5, y: -1111.8, z: 11.5 },
  { x: 228.6, y: -1147.9, z: 11.5 },
  { x: 193.5, y: -1303.3, z: 11.2 },
  { x: 201.44, y: -1318.7, z: 11.2 },
  { x: 188.6, y: -1357.5, z: 11.2 },
  { x: 167.2, y: -1369.2, z: 11.2 },
  { x: 129.6, y: -1337.8, z: 9.5 },
  { x: 104.45, y: -1319.7, z: 5.5 },
  { x: 78.7, y: -1300.0, z: 13.5 },
  { x: 70.1, y: -1220.4, z: 11.0 },
  { x: 12.5, y: -1192.0, z: 11.4 },
  { x: 4.96, y: -1253.5, z: 21.6 },
  { x: 19.8, y: -1308.9, z: 17.3 },
];

const CAM_POS: Vec3 = { x: 450.0, y: -389.0, z: 26.5 };

let pcjState: PcjState | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

async function runPcjMission(): Promise<void> {
  let state: PcjState = { blips: [], truckDrivers: [] };
  let i = 0, pickups = 0, introStage = 0, introStart = 0, introElapsed = 0;
  let wanted = 0, timerSecs = 0, elapsedSecs = 0, reward = 100;
  let truck1State = 0, truck2State = 0;
  let timerShown = false, introSkipped = false;
  let playerCar: Car;
  let truck1: Car | null = null, truck2: Car | null = null;
  let driver: Char;
  let collected: boolean[] = [];
  let cp: Vec3, playerPos: Vec3;

  pcjState = state;
  if ($.flag_4x4_mission1_passed === 0) {
    Stat.RegisterMissionGiven();
  }

  ONMISSION = 1;
  $.flag_usj_off = 1;
  Text.LoadMissionText("MIAMI_1");
  Text.PrintBig("T4X4_1", 5000, 2);
  await asyncWait(0);

  $.timer_4x4 = 120000;
  $.flag_4x4one_trigger = 1;

  wanted = $.player1.storeWantedLevel();
  $.player1.clearWantedLevel();
  Game.SetEveryoneIgnorePlayer($.player1, true);
  playerCar = $.player1.storeCarIsIn();
  if (!Car.IsDead(playerCar)) {
    playerCar.lockDoors(CarLock.Unlocked);
  }

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);

  for (i = 0; i < PCJ_CHECKPOINTS.length; i++) {
    cp = PCJ_CHECKPOINTS[i];
    state.blips.push(Blip.AddForCoord(cp.x, cp.y, cp.z));
    collected.push(false);
  }

  await loadModels(YANKEE);

  while (pickups < PCJ_CHECKPOINTS.length) {
    await asyncWait(0);

    if (timerShown && $.timer_4x4 < 1) {
      Text.PrintNow("TAXI2", 3000, 1);
      FAIL("mission_failed");
    }
    if (pickups === 1 && !timerShown) {
      Hud.DisplayTimer($.$id.timer_4x4, TimerDirection.Down);
      timerShown = true;
    }

    if ($.player1.isInModel(PCJ600) || introStage < 4) {
      for (i = 0; i < PCJ_CHECKPOINTS.length; i++) {
        if (!collected[i]) {
          cp = PCJ_CHECKPOINTS[i];
          Fx.DrawCorona(cp.x, cp.y, cp.z, 1.0, CoronaType.Hex, FlareType.None, 0, 200, 200);
          if ($.player1.locateInCar3D(cp.x, cp.y, cp.z, 2.5, 2.5, 3.5, false)) {
            state.blips[i] = removeBlipSafe(state.blips[i]);
            pickups++;
            Sound.AddOneOffSound(cp.x, cp.y, cp.z, ScriptSound.SoundPartMissionComplete);
            collected[i] = true;
            Text.PrintWithNumberNow("T4X4_1C", pickups, 3000, 1);
          }
        }
      }
    }

    if ($.flag_intro1_before === 1 && !introSkipped && introStage < 4) {
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        introElapsed = 9501;
        introStage = 3;
        introSkipped = true;
      }
    }

    if (introStage === 0) {
      introStart = Clock.GetGameTimer();
      Camera.SetFixedPosition(CAM_POS.x, CAM_POS.y, CAM_POS.z, 0.0, 0.0, 0.0);
      Audio.SetMusicDoesFade(false);
      Camera.SetFadingColor(0, 0, 0);
      Camera.DoFade(1000, Fade.Out);
      await waitForFade();

      Streaming.LoadScene(CAM_POS.x, CAM_POS.y, CAM_POS.z);
      Camera.PointAtPoint(459.5, -382.2, 14.0, SwitchType.JumpCut);
      Camera.DoFade(1000, Fade.In);
      await waitForFade();
      Text.PrintWithNumberNow("T4X4_1A", 120, 5000, 1);
      introStage = 1;
    }

    if (!introSkipped) {
      introElapsed = Clock.GetGameTimer() - introStart;
    }

    if (introElapsed > 4000 && introStage === 1) {
      Camera.PointAtPoint(PCJ_CHECKPOINTS[0].x, PCJ_CHECKPOINTS[0].y, PCJ_CHECKPOINTS[0].z, SwitchType.Interpolation);
      introStage = 2;
    }
    if (introElapsed > 7000 && introStage === 2) {
      Camera.PointAtPoint(PCJ_CHECKPOINTS[2].x, PCJ_CHECKPOINTS[2].y, PCJ_CHECKPOINTS[2].z, SwitchType.Interpolation);
      Text.PrintNow("T4X4_1B", 5000, 1);
      introStage = 3;
    }
    if (introElapsed > 9500 && introStage === 3) {
      Camera.DoFade(1000, Fade.Out);
      await waitForFade();
      Text.ClearPrints();
      playerPos = $.player1.getCoordinates();
      Streaming.LoadScene(playerPos.x, playerPos.y, playerPos.z);
      Camera.RestoreJumpcut();
      Hud.SwitchWidescreen(false);
      $.player1.setControl(true);
      if (!Car.IsDead(playerCar)) {
        playerCar.lockDoors(CarLock.Unlocked);
      }
      $.player1.alterWantedLevel(wanted);
      Game.SetEveryoneIgnorePlayer($.player1, false);
      Camera.SetFadingColor(0, 0, 0);
      Camera.DoFade(1000, Fade.In);
      await waitForFade();
      Audio.SetMusicDoesFade(true);
      introStage = 4;
      $.flag_intro1_before = 1;
    }

    if (truck1State === 0 && $.player1.locateAnyMeans2D(274.0, -905.0, 10.0, 10.0, false)) {
      World.ClearArea(278.0, -961.0, 10.0, 3.0, true);
      truck1 = Car.Create(YANKEE, 278.0, -961.0, 10.0);
      driver = Char.CreateInsideCar(truck1, PedType.CivMale, MALE01);
      state.truckDrivers.push(driver);
      truck1.setHeading(70.0);
      truck1.setForwardSpeed(15.0);
      truck1.gotoCoordinates(121.5, -912.88, 10.0);
      truck1State = 1;
    } else if (truck1State === 1 && truck1 && !Car.IsDead(truck1) && truck1.locate2D(121.5, -912.88, 4.0, 4.0, false)) {
      truck1.wanderRandomly();
      truck1State = 2;
    }

    if (truck2State === 0 && $.player1.locateAnyMeans2D(239.0, -1081.0, 10.0, 10.0, false)) {
      truck2 = Car.Create(YANKEE, 210.1, -1136.5, 10.3);
      driver = Char.CreateInsideCar(truck2, PedType.CivMale, MALE01);
      state.truckDrivers.push(driver);
      truck2.setHeading(260.0);
      truck2.setForwardSpeed(10.0);
      truck2.setTempAction(TempAction.GoForward, 20000);
      truck2State = 1;
    } else if (truck2State === 1 && truck2 && !Car.IsDead(truck2) && truck2.locate2D(252.4, -1142.4, 4.0, 4.0, false)) {
      truck2.wanderRandomly();
      truck2State = 2;
    }

    if (introStage > 3 && !$.player1.isInModel(PCJ600)) {
      while (!$.player1.isInModel(PCJ600)) {
        await asyncWait(0);
        if (timerShown) {
          timerSecs = Math.floor($.timer_4x4 / 1000);
          if (timerSecs > 0) {
            Text.PrintWithNumberNow("GETBIK1", timerSecs, 2000, 1);
          } else {
            Text.PrintNow("T4X4_F", 3000, 1);
            FAIL("mission_failed");
          }
        } else {
          Text.PrintNow("GETBIK3", 1000, 1);
        }
        if ($.player1.isInAnyCar() && !$.player1.isInModel(PCJ600)) {
          Text.PrintNow("T4X4_F", 3000, 1);
          FAIL("mission_failed");
        }
      }
    }
  }

  elapsedSecs = Math.floor((120000 - $.timer_4x4) / 1000);
  if ($.flag_4x4_mission1_passed === 0 || elapsedSecs < $.record_4x4_one) {
    $.record_4x4_one = elapsedSecs;
    Stat.RegisterFastestTime(16, $.record_4x4_one);
    $.pcj_seconds = $.record_4x4_one;
    $.pcj_minutes = 0;
  }

  Text.PrintWithNumberBig("M_PASS", reward, 5000, 1);
  $.player1.clearWantedLevel();
  $.player1.addScore(reward);

  if ($.flag_4x4_mission1_passed === 0) {
    Stat.RegisterOddjobMissionPassed();
    $.flag_4x4_mission1_passed = 1;
    Stat.PlayerMadeProgress(1);
  }
}

async function cleanupPcj(): Promise<void> {
  let i = 0;

  Camera.RestoreJumpcut();
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);

  if (pcjState) {
    for (i = 0; i < pcjState.blips.length; i++) {
      pcjState.blips[i] = removeBlipSafe(pcjState.blips[i]);
    }
    for (i = 0; i < pcjState.truckDrivers.length; i++) {
      pcjState.truckDrivers[i].markAsNoLongerNeeded();
    }
    pcjState = null;
  }

  releaseModels(YANKEE);
  Hud.ClearTimer($.$id.timer_4x4);
  ONMISSION = 0;
  $.flag_launch_4x4_1_ok = 0;
  $.flag_usj_off = 0;
  Mission.Finish();
}

export default async function () {
  try {
    await runPcjMission();
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/miami_4x4_1.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 2000, 1);
  } finally {
    await cleanupPcj();
  }
}
