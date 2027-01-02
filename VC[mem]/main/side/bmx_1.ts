import {
  CarMission,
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

interface KwayzeePair {
  bike: Car;
  biker: Char;
  agro: boolean;
}

interface Bmx1State {
  blip: Blip | null;
  barrels: ScriptObject[];
  kwayzees: KwayzeePair[];
}

const BMX1_GATES: Vec3[] = [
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

const KWAYZEE_STARTS: Vec3[] = [
  { x: -478.7, y: 1524.0, z: 10.4 },
  { x: -476.7, y: 1522.0, z: 10.4 },
  { x: -480.7, y: 1525.0, z: 10.4 },
];

let bmx1State: Bmx1State | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

function updateKwayzeeBikers(kwayzees: KwayzeePair[]): void {
  let i = 0;
  let pair: KwayzeePair;

  for (i = 0; i < kwayzees.length; i++) {
    pair = kwayzees[i];
    if (!pair.agro && !Char.IsDead(pair.biker)) {
      if (Car.IsDead(pair.bike) || !pair.biker.isInCar(pair.bike) || !$.player1.isInAnyCar()) {
        pair.biker.setObjKillPlayerAnyMeans($.player1);
        pair.agro = true;
      }
    }
  }
}

async function runBmx1Mission(): Promise<void> {
  let state: Bmx1State = { blip: null, barrels: [], kwayzees: [] };
  let i = 0, laps = 0, gateIdx = 0, printStage = 0, reward = 0;
  let timeStart = 0, timeBailed = 0, timeLeft = 0;
  let timerDisplayed = false, newRecord = false;
  let obj: ScriptObject, bike: Car, biker: Char, gate: Vec3;

  bmx1State = state;
  if ($.flag_bmx_1_passed === 0) {
    Stat.RegisterMissionGiven();
  }
  ONMISSION = 1;
  Text.LoadMissionText("BMX_1");
  await asyncWait(0);

  $.time_lapsed = 0;
  timeStart = Clock.GetGameTimer();
  state.blip = Blip.AddForCoord(BMX1_GATES[0].x, BMX1_GATES[0].y, BMX1_GATES[0].z);

  if ($.counter_bmx_1_reward > 0) {
    await loadModels(barrel4);
    for (i = 0; i < BARREL_COORDS.length; i++) {
      obj = ScriptObject.Create(barrel4, BARREL_COORDS[i].x, BARREL_COORDS[i].y, BARREL_COORDS[i].z);
      obj.setCollision(true);
      state.barrels.push(obj);
    }
  }

  if ($.counter_bmx_1_reward > 2) {
    await loadModels(HNa, HNb, machete);
    for (i = 0; i < KWAYZEE_STARTS.length; i++) {
      bike = Car.Create(SANCHEZ, KWAYZEE_STARTS[i].x, KWAYZEE_STARTS[i].y, KWAYZEE_STARTS[i].z);
      bike.changeColor(0, 0);
      bike.setHeading(190.0);
      biker = Char.CreateInsideCar(bike, PedType.CivMale, HNa);
      biker.giveWeapon(WeaponType.Machete, 0);
      bike.setMission(CarMission.RamPlayerFaraway);
      bike.setStraightLineDistance(255);
      state.kwayzees.push({ bike, biker, agro: false });
    }
  }

  while (laps < 2) {
    await asyncWait(0);
    $.time_lapsed = Clock.GetGameTimer() - timeStart;

    if (!timerDisplayed) {
      Hud.DisplayTimerWithString($.$id.time_lapsed, TimerDirection.Up, "R_TIME");
      timerDisplayed = true;
    }
    if (printStage === 0) {
      Text.PrintNow("BMX_HOW", 5000, 1);
      printStage = 1;
    } else if (printStage === 1 && $.time_lapsed > 5000) {
      Text.PrintNow("BMXREW1", 5000, 1);
      printStage = 2;
    } else if (printStage === 2 && $.time_lapsed > 10000) {
      Text.PrintNow("BMXREW2", 5000, 1);
      printStage = 3;
    }

    gate = BMX1_GATES[gateIdx];
    Fx.DrawCorona(gate.x, gate.y, gate.z, 1.0, CoronaType.Hex, FlareType.None, 0, 200, 200);
    if ($.player1.locateInCar3D(gate.x, gate.y, gate.z, 3.0, 3.0, 3.0, false)) {
      state.blip = removeBlipSafe(state.blip);
      Sound.AddOneOffSound(gate.x, gate.y, gate.z, ScriptSound.SoundPartMissionComplete);

      if (gateIdx === 8 && printStage === 3 && $.time_lapsed > 12000 && $.counter_bmx_1_reward > 1) {
        Weather.Force(WeatherType.Rainy);
        Text.PrintNow("BMXRAIN", 4000, 1);
        printStage = 4;
      }

      gateIdx++;
      if (gateIdx >= BMX1_GATES.length) {
        gateIdx = 0;
        laps++;
      }
      if (laps < 2) {
        state.blip = Blip.AddForCoord(BMX1_GATES[gateIdx].x, BMX1_GATES[gateIdx].y, BMX1_GATES[gateIdx].z);
      }
    }

    updateKwayzeeBikers(state.kwayzees);

    if (!$.player1.isInModel(SANCHEZ)) {
      timeBailed = Clock.GetGameTimer();
      timeLeft = 15000;
      while (timeLeft >= 0) {
        await asyncWait(0);
        timeLeft = 15000 - (Clock.GetGameTimer() - timeBailed);
        Text.PrintWithNumberNow("GETBIK2", Math.floor(timeLeft / 1000), 2000, 1);
        if ($.player1.isInModel(SANCHEZ)) {
          break;
        }
      }
      if (timeLeft < 0) {
        FAIL("mission_failed");
      }
    }
  }

  $.time_lapsed = Math.floor($.time_lapsed / 1000);
  if ($.flag_bmx_1_passed === 0) {
    $.record_bmx_1 = $.time_lapsed;
    newRecord = true;
    $.counter_bmx_1_reward = 1;
  } else if ($.time_lapsed < $.record_bmx_1) {
    $.record_bmx_1 = $.time_lapsed;
    newRecord = true;
    $.counter_bmx_1_reward++;
  }

  if (newRecord) {
    $.bmx1_minutes = 0;
    Stat.RegisterFastestTime(17, $.record_bmx_2);
    reward = $.counter_bmx_1_reward * 100;
    $.bmx_1_reward = reward;
    Text.PrintWithNumberBig("M_PASS", reward, 5000, 1);
    $.player1.clearWantedLevel();
    $.player1.addScore(reward);
    if ($.flag_bmx_1_passed === 0) {
      $.flag_bmx_1_passed = 1;
      Stat.PlayerMadeProgress(1);
      Stat.RegisterOddjobMissionPassed();
    }
  }
}

async function cleanupBmx1(): Promise<void> {
  let i = 0;

  $.time_left_to_find_bike = 1;
  Camera.RestoreJumpcut();
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);

  if (bmx1State) {
    bmx1State.blip = removeBlipSafe(bmx1State.blip);
    for (i = 0; i < bmx1State.kwayzees.length; i++) {
      bmx1State.kwayzees[i].biker.markAsNoLongerNeeded();
      bmx1State.kwayzees[i].bike.markAsNoLongerNeeded();
    }
    for (i = 0; i < bmx1State.barrels.length; i++) {
      bmx1State.barrels[i].delete();
    }
    bmx1State = null;
  }

  releaseModels(barrel4, machete, HNa, HNb);
  Weather.Release();
  Hud.ClearTimer($.$id.time_lapsed);
  ONMISSION = 0;
  Mission.Finish();
}

export default async function () {
  try {
    await runBmx1Mission();
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/bmx_1.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 5000, 1);
    Text.PrintNow("BMXFAIL", 5000, 1);
  } finally {
    await cleanupBmx1();
  }
}
