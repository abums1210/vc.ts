import {
  CoronaType,
  FlareType,
  PedType,
  ScriptSound,
  TimerDirection,
  WeaponType,
  WeatherType,
} from "../../../.config/vc.enums.mts";
import { Vec3, loadModels, releaseModels } from "../../core/index.mts";
import { $, FAIL } from "../../utils";

interface Bmx2State {
  blip: Blip | null;
  barrels: ScriptObject[];
  blokesCar: Car | null;
  irrateBloke: Char | null;
}

const BMX2_GATES: Vec3[] = [
  { x: -456.0, y: 1417.9, z: 14.24 },
  { x: -467.8, y: 1398.7, z: 8.15 },
  { x: -488.4, y: 1425.9, z: 14.5 },
  { x: -516.8, y: 1409.1, z: 12.6 },
  { x: -529.6, y: 1430.0, z: 9.6 },
  { x: -556.4, y: 1422.7, z: 10.0 },
  { x: -533.55, y: 1455.6, z: 10.3 },
  { x: -560.0, y: 1460.0, z: 10.3 },
  { x: -528.5, y: 1476.9, z: 10.5 },
  { x: -535.0, y: 1500.0, z: 9.8 },
  { x: -502.4, y: 1474.6, z: 11.3 },
  { x: -500.6, y: 1507.1, z: 9.8 },
  { x: -472.2, y: 1490.5, z: 11.0 },
  { x: -499.3, y: 1447.5, z: 15.5 },
  { x: -450.2, y: 1481.4, z: 9.8 },
  { x: -440.6, y: 1455.42, z: 9.8 },
  { x: -429.0, y: 1491.8, z: 10.1 },
  { x: -418.0, y: 1432.1, z: 10.0 },
  { x: -445.0, y: 1439.5, z: 10.4 },
];

const BARREL_COORDS: Vec3[] = [
  { x: -413.0, y: 1434.4, z: -100.0 },
  { x: -405.36, y: 1447.12, z: -100.0 },
  { x: -400.0, y: 1455.5, z: -100.0 },
  { x: -402.73, y: 1465.0, z: -100.0 },
];

let bmx2State: Bmx2State | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

async function runBmx2Mission(): Promise<void> {
  let state: Bmx2State = { blip: null, barrels: [], blokesCar: null, irrateBloke: null };
  let i = 0, laps = 0, gateIdx = BMX2_GATES.length - 1, printStage = 0, reward = 0;
  let timerDisplayed = false, newRecord = false;
  let obj: ScriptObject, gate: Vec3;

  bmx2State = state;
  if ($.flag_bmx_2_passed === 0) {
    Stat.RegisterMissionGiven();
  }
  ONMISSION = 1;
  await asyncWait(0);

  $.time_lapsed = 0;
  state.blip = Blip.AddForCoord(BMX2_GATES[gateIdx].x, BMX2_GATES[gateIdx].y, BMX2_GATES[gateIdx].z);

  if ($.counter_bmx_2_reward > 0) {
    await loadModels(barrel4);
    for (i = 0; i < BARREL_COORDS.length; i++) {
      obj = ScriptObject.Create(barrel4, BARREL_COORDS[i].x, BARREL_COORDS[i].y, BARREL_COORDS[i].z);
      obj.setCollision(true);
      state.barrels.push(obj);
    }
  }

  if ($.counter_bmx_2_reward > 2) {
    await loadModels(RANCHER, GDb, nitestick);
    state.blokesCar = Car.Create(RANCHER, -478.7, 1524.0, 10.4);
    state.blokesCar.changeColor(0, 0);
    state.blokesCar.setHeading(190.0);
    state.irrateBloke = Char.CreateInsideCar(state.blokesCar, PedType.CivMale, GDb);
    state.irrateBloke.giveWeapon(WeaponType.NightStick, 0);
    state.irrateBloke.setObjKillPlayerAnyMeans($.player1);
  }

  while (laps < 2) {
    await asyncWait(0);

    if (!timerDisplayed) {
      Hud.DisplayTimerWithString($.$id.time_lapsed, TimerDirection.Up, "R_TIME");
      timerDisplayed = true;
    }
    if (printStage === 0) {
      Text.PrintNow("BMX_HOW", 4000, 1);
      printStage = 1;
    } else if (printStage === 1 && $.time_lapsed > 4000) {
      Text.PrintNow("BMXREW1", 4000, 1);
      printStage = 2;
    } else if (printStage === 2 && $.time_lapsed > 8000) {
      Text.PrintNow("BMXREW2", 4000, 1);
      printStage = 3;
    }

    gate = BMX2_GATES[gateIdx];
    Fx.DrawCorona(gate.x, gate.y, gate.z, 1.0, CoronaType.Hex, FlareType.None, 0, 200, 200);
    if ($.player1.locateInCar3D(gate.x, gate.y, gate.z, 3.0, 3.0, 3.0, false)) {
      state.blip = removeBlipSafe(state.blip);
      Sound.AddOneOffSound(gate.x, gate.y, gate.z, ScriptSound.SoundPartMissionComplete);

      if (gateIdx === 8 && printStage === 3 && $.time_lapsed > 12000 && $.counter_bmx_2_reward > 3) {
        Weather.Force(WeatherType.Rainy);
        Text.PrintNow("BMXRAIN", 4000, 1);
        printStage = 4;
      }

      gateIdx--;
      if (gateIdx < 0) {
        gateIdx = BMX2_GATES.length - 1;
        laps++;
      }
      if (laps < 2) {
        state.blip = Blip.AddForCoord(BMX2_GATES[gateIdx].x, BMX2_GATES[gateIdx].y, BMX2_GATES[gateIdx].z);
      }
    }

    if (!$.player1.isInModel(landstal)) {
      Text.PrintNow("T4X4_F", 3000, 1);
      FAIL("mission_failed");
    }
  }

  $.time_lapsed = Math.floor($.time_lapsed / 1000);
  if ($.flag_bmx_2_passed === 0) {
    $.record_bmx_2 = $.time_lapsed;
    newRecord = true;
    $.counter_bmx_2_reward = 1;
  } else if ($.time_lapsed < $.record_bmx_2) {
    $.record_bmx_2 = $.time_lapsed;
    newRecord = true;
    $.counter_bmx_2_reward++;
  }

  if (newRecord) {
    $.bmx2_minutes = 0;
    Stat.RegisterFastestTime(18, $.record_bmx_2);
    reward = $.counter_bmx_2_reward * 100;
    $.bmx_2_reward = reward;
    Text.PrintWithNumberBig("M_PASS", reward, 5000, 1);
    $.player1.clearWantedLevel();
    $.player1.addScore(reward);
    if ($.flag_bmx_2_passed === 0) {
      Stat.RegisterOddjobMissionPassed();
      $.flag_bmx_2_passed = 1;
      Stat.PlayerMadeProgress(1);
    }
  }
}

async function cleanupBmx2(): Promise<void> {
  let i = 0;

  Camera.RestoreJumpcut();
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);

  if (bmx2State) {
    bmx2State.blip = removeBlipSafe(bmx2State.blip);
    if (bmx2State.irrateBloke) {
      bmx2State.irrateBloke.markAsNoLongerNeeded();
    }
    if (bmx2State.blokesCar) {
      bmx2State.blokesCar.markAsNoLongerNeeded();
    }
    for (i = 0; i < bmx2State.barrels.length; i++) {
      bmx2State.barrels[i].delete();
    }
    bmx2State = null;
  }

  releaseModels(barrel4, RANCHER, nitestick, GDb);
  Weather.Release();
  Hud.ClearTimer($.$id.time_lapsed);
  ONMISSION = 0;
  Mission.Finish();
}

export default async function () {
  try {
    await runBmx2Mission();
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/bmx_2.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 5000, 1);
    Text.PrintNow("BMXFAIL", 5000, 1);
  } finally {
    await cleanupBmx2();
  }
}
