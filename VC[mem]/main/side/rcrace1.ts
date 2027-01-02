import {
  BlipColor,
  BlipDisplay,
  Button,
  CameraMode,
  CoronaType,
  CounterDisplay,
  DrivingMode,
  Fade,
  FlareType,
  PadId,
  ScriptSound,
  SwitchType,
  TextStyle,
  TimerDirection,
  WeatherType,
} from "../../../.config/vc.enums.mts";
import { Vec3, loadModels, releaseModels, waitForFade } from "../../core/index.mts";
import { $, FAIL } from "../../utils";

interface AiCarSpec {
  spawn: Vec3;
  color1: number;
  speed: number;
}

interface AiCarSlot {
  car: Car;
  cpIndex: number;
}

interface RcRaceState {
  playerCar: Car | null;
  cpBlip: Blip | null;
  nextCpBlip: Blip | null;
  aiCars: AiCarSlot[];
  playerCp: number;
}

const TOTAL_CHECKPOINTS = 50;
const PLAYER_CAR_START: Vec3 = { x: 739.9240, y: 712.5853, z: 11.1484 };
const CAR_HEADING = 262.9725;
const POSITION_LABELS: string[] = ["FIRST", "SECOND", "THIRD", "FOURTH"];

const RC_LAP_CHECKPOINTS: Vec3[] = [
  { x: 772.386, y: 737.37, z: 15.651 },
  { x: 801.8997, y: 755.155, z: 14.029 },
  { x: 818.443, y: 723.44672, z: 13.891738 },
  { x: 789.737366, y: 689.696533, z: 13.684759 },
  { x: 840.728577, y: 673.793274, z: 12.007194 },
  { x: 881.608952, y: 694.430481, z: 11.477220 },
  { x: 869.666931, y: 734.155029, z: 18.036583 },
  { x: 857.413269, y: 775.233521, z: 11.757508 },
  { x: 879.892883, y: 804.468506, z: 12.733551 },
  { x: 888.080078, y: 838.525696, z: 13.69488 },
  { x: 874.349976, y: 866.943298, z: 13.128591 },
  { x: 815.803162, y: 881.502014, z: 11.895948 },
  { x: 808.499695, y: 851.382385, z: 9.721323 },
  { x: 824.736877, y: 827.109314, z: 8.638121 },
  { x: 795.352356, y: 821.603394, z: 10.476272 },
  { x: 766.222908, y: 835.067078, z: 12.008146 },
  { x: 750.055298, y: 882.093689, z: 13.639874 },
  { x: 726.083496, y: 840.016296, z: 14.142872 },
  { x: 756.243835, y: 792.235535, z: 17.651541 },
  { x: 727.599548, y: 775.997925, z: 11.351994 },
  { x: 700.173645, y: 800.755737, z: 12.544271 },
  { x: 673.115417, y: 831.915222, z: 14.805586 },
  { x: 672.152771, y: 798.628239, z: 12.678308 },
  { x: 692.794983, y: 761.659912, z: 10.672594 },
  { x: 741.042297, y: 716.250732, z: 11.225778 },
];

const AI_CAR_SPECS: AiCarSpec[] = [
  { spawn: { x: 740.8333, y: 721.5853, z: 11.0126 }, color1: 3, speed: 26.0 },
  { spawn: { x: 740.5471, y: 718.5853, z: 11.0884 }, color1: 2, speed: 20.0 },
  { spawn: { x: 740.2183, y: 715.5853, z: 11.1233 }, color1: 6, speed: 23.0 },
];

let rcRaceState: RcRaceState | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

function getCheckpoint(index: number): Vec3 {
  return RC_LAP_CHECKPOINTS[index % RC_LAP_CHECKPOINTS.length];
}

async function waitIntroSegment(textKey: string): Promise<boolean> {
  TIMERA = 0;
  while (TIMERA < 5000) {
    await asyncWait(0);
    Text.PrintNow(textKey, 5000, 2);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return true;
    }
  }
  return false;
}

async function playRcRaceIntro(): Promise<void> {
  if (await waitIntroSegment("RCR1_1")) {
    return;
  }

  Camera.SetFixedPosition(893.181517, 624.383301, 41.499504, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(892.674194, 625.208435, 41.251152, SwitchType.JumpCut);
  if (await waitIntroSegment("RCR1_2")) {
    return;
  }

  Camera.SetFixedPosition(743.534424, 710.374146, 12.714686, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(743.002930, 711.205878, 12.550325, SwitchType.JumpCut);
  await waitIntroSegment("RCR1_3");
}

async function runCountdown(): Promise<void> {
  let keys: string[] = ["RACE2", "RACE3", "RACE4"];
  let sounds: number[] = [ScriptSound.SoundRaceStart3, ScriptSound.SoundRaceStart2, ScriptSound.SoundRaceStart1];
  let i = 0;

  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetAllCarsCanBeDamaged(false);

  for (i = 0; i < keys.length; i++) {
    Text.PrintBig(keys[i], 1100, TextStyle.MiddleSmaller);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, sounds[i]);
    await asyncWait(1000);
  }

  Text.PrintBig("RACE5", 800, TextStyle.MiddleSmaller);
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundRaceStartGo);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
}

function updatePlayerBlips(state: RcRaceState): void {
  let cp: Vec3 = getCheckpoint(state.playerCp);
  let nextCp: Vec3;

  state.cpBlip = removeBlipSafe(state.cpBlip);
  state.nextCpBlip = removeBlipSafe(state.nextCpBlip);
  state.cpBlip = Blip.AddForCoord(cp.x, cp.y, cp.z);

  if (state.playerCp < TOTAL_CHECKPOINTS - 1) {
    nextCp = getCheckpoint(state.playerCp + 1);
    state.nextCpBlip = Blip.AddForCoordOld(nextCp.x, nextCp.y, nextCp.z, BlipColor.Magenta, BlipDisplay.BlipOnly);
    state.nextCpBlip.dim(true);
    state.nextCpBlip.changeScale(2);
  }
}

function updateAiCar(state: RcRaceState, slot: AiCarSlot): number {
  let cp: Vec3 = getCheckpoint(slot.cpIndex);
  let playerCp: Vec3 = getCheckpoint(state.playerCp);
  let aiPos: Vec3, playerPos: Vec3;
  let aiDist = 0.0, playerDist = 0.0, posDelta = 0;

  if (Car.IsDead(slot.car)) {
    return 0;
  }

  if (slot.car.getHealth() < 500) {
    slot.car.setHealth(1000);
  }

  if (state.playerCar && !Car.IsDead(state.playerCar)) {
    if (state.playerCp === slot.cpIndex) {
      aiPos = slot.car.getCoordinates();
      playerPos = state.playerCar.getCoordinates();
      aiDist = Math.GetDistanceBetweenCoords2D(aiPos.x, aiPos.y, playerCp.x, playerCp.y);
      playerDist = Math.GetDistanceBetweenCoords2D(playerPos.x, playerPos.y, playerCp.x, playerCp.y);
      if (playerDist > aiDist) {
        posDelta = 1;
      }
    } else if (state.playerCp < slot.cpIndex) {
      posDelta = 1;
    }
  }

  if (slot.car.locate2D(cp.x, cp.y, 3.5, 3.5, false)) {
    slot.cpIndex++;
    if (slot.cpIndex >= TOTAL_CHECKPOINTS) {
      Text.PrintNow("RACEFA", 5000, 1);
      FAIL("mission_failed");
    }
    cp = getCheckpoint(slot.cpIndex);
    slot.car.gotoCoordinatesAccurate(cp.x, cp.y, cp.z);
  }

  return posDelta;
}

async function runRcRaceMission(): Promise<void> {
  let state: RcRaceState = {
    playerCar: null,
    cpBlip: null,
    nextCpBlip: null,
    aiCars: [],
    playerCp: 0,
  };
  let i = 0, position = 0, totalSecs = 0, mins = 0, secs = 0;
  let lapsSwitched = false;
  let car: Car;
  let cp: Vec3;

  rcRaceState = state;
  ONMISSION = 1;
  $.flag_player_on_rc_mission = 1;
  if ($.playerpassedrcrace === 0) {
    Stat.RegisterMissionGiven();
  }
  await asyncWait(0);
  Text.LoadMissionText("RCRACE1");

  $.laps1 = 2;
  $.laps2 = 1;
  await loadModels(rcbandit);

  Game.SetPoliceIgnorePlayer($.player1, true);
  $.player1.clearWantedLevel();
  World.ClearArea(757.152, 811.371, 500.0, 500.0, true);

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Rc.GiveCarToPlayer($.player1, PLAYER_CAR_START.x, PLAYER_CAR_START.y, PLAYER_CAR_START.z, CAR_HEADING);
  state.playerCar = Rc.GetCar($.player1);
  Rc.SetEnableDetonateOnContact(false);
  state.playerCar.changeColor(4, 1);

  for (i = 0; i < AI_CAR_SPECS.length; i++) {
    car = Car.Create(rcbandit, AI_CAR_SPECS[i].spawn.x, AI_CAR_SPECS[i].spawn.y, AI_CAR_SPECS[i].spawn.z);
    car.changeColor(AI_CAR_SPECS[i].color1, 1);
    car.setStrong(true);
    car.setUpsidedownNotDamaged(true);
    car.setHeading(CAR_HEADING);
    car.setIdle();
    car.setDrivingStyle(DrivingMode.AvoidCars);
    car.setCruiseSpeed(AI_CAR_SPECS[i].speed);
    car.setOnlyDamagedByPlayer(true);
    car.setStraightLineDistance(1);
    state.aiCars.push({ car, cpIndex: 0 });
  }

  Camera.SetFixedPosition(742.290527, 724.444946, 12.351935, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(742.166504, 723.502808, 12.040593, SwitchType.JumpCut);
  Clock.SetTimeOfDay(10, 0);
  Weather.ForceNow(WeatherType.ExtraSunny);
  Camera.DoFade(2000, Fade.In);
  await waitForFade();

  await playRcRaceIntro();

  if (state.playerCar && !Car.IsDead(state.playerCar)) {
    Text.ClearSmallPrints();
    Camera.PointAtCar(state.playerCar, CameraMode.BehindCar, SwitchType.JumpCut);
    Hud.SwitchWidescreen(false);
    await asyncWait(500);
  }

  await runCountdown();
  Hud.DisplayCounterWithString($.$id.laps1, CounterDisplay.Number, "RCR1_4");

  cp = getCheckpoint(0);
  for (i = 0; i < state.aiCars.length; i++) {
    if (Car.IsDead(state.aiCars[i].car)) {
      FAIL("mission_failed");
    }
    state.aiCars[i].car.gotoCoordinates(cp.x, cp.y, cp.z);
  }

  updatePlayerBlips(state);
  $.rc_race_timer = 0;
  Hud.DisplayTimerWithString($.$id.rc_race_timer, TimerDirection.Up, "RCH1_5");

  if (!state.playerCar || Car.IsDead(state.playerCar)) {
    FAIL("mission_failed");
  }

  while (state.playerCp < TOTAL_CHECKPOINTS) {
    await asyncWait(0);
    World.ClearArea(-447.80, 1442.95, 10.0, 120.0, true);
    position = 0;
    cp = getCheckpoint(state.playerCp);

    if (!Car.IsDead(state.playerCar) && state.playerCar.locate2D(cp.x, cp.y, 4.2, 4.2, false)) {
      state.playerCp++;
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      if (state.playerCp >= TOTAL_CHECKPOINTS) {
        break;
      }
      updatePlayerBlips(state);
      cp = getCheckpoint(state.playerCp);
    }

    for (i = 0; i < state.aiCars.length; i++) {
      position += updateAiCar(state, state.aiCars[i]);
    }

    Text.PrintNow(POSITION_LABELS[position], 100, 1);
    if (state.playerCp === TOTAL_CHECKPOINTS - 1) {
      Fx.DrawWeaponshopCorona(cp.x, cp.y, cp.z, 3.8, CoronaType.Circle, FlareType.None, 100, 5, 5);
    } else {
      Fx.DrawWeaponshopCorona(cp.x, cp.y, cp.z, 3.8, CoronaType.Circle, FlareType.None, 255, 137, 205);
    }

    if (Car.IsDead(state.playerCar)) {
      FAIL("mission_failed");
    }

    if (state.playerCp > 24 && !lapsSwitched) {
      Hud.ClearCounter($.$id.laps1);
      Hud.DisplayCounterWithString($.$id.laps2, CounterDisplay.Number, "RCR1_4");
      lapsSwitched = true;
    }

    if (!state.playerCar.isInArea2D(473.016, 1102.161, 939.0, 217.567, false)) {
      Rc.BlowUpBuggy();
      Text.PrintNow("RCR1_7", 5000, 1);
      FAIL("mission_failed");
    } else if (!state.playerCar.isInArea2D(595.94, 930.07, 950.085, 606.168, false)) {
      Text.PrintNow("RCR1_6", 3000, 1);
    }
  }

  totalSecs = Math.floor($.rc_race_timer / 1000);
  Stat.RegisterFastestTime(4, totalSecs);
  mins = Math.floor(totalSecs / 60);
  secs = totalSecs % 60;

  Text.PrintWith2NumbersNow(secs >= 10 ? "RCH1_9" : "RCH1_10", mins, secs, 7000, 1);

  if ($.playerpassedrcrace === 0) {
    Stat.PlayerMadeProgress(1);
    Stat.RegisterOddjobMissionPassed();
    $.playerpassedrcrace = 1;
  }

  $.player1.addScore(100);
  Text.PrintWithNumberBig("M_PASS", 100, 5000, 1);
  $.player1.clearWantedLevel();
  Audio.PlayMissionPassedTune(1);
}

async function cleanupRcRace(): Promise<void> {
  let i = 0;

  Rc.RemoveBuggy();
  if (rcRaceState) {
    rcRaceState.cpBlip = removeBlipSafe(rcRaceState.cpBlip);
    rcRaceState.nextCpBlip = removeBlipSafe(rcRaceState.nextCpBlip);
    for (i = 0; i < rcRaceState.aiCars.length; i++) {
      rcRaceState.aiCars[i].car.delete();
    }
    rcRaceState = null;
  }

  releaseModels(rcbandit);
  Hud.ClearTimer($.$id.rc_race_timer);
  ONMISSION = 0;
  $.flag_player_on_rc_mission = 0;
  $.has_player_just_done_rcrace_mission = 1;
  Rc.SetEnableDetonateOnContact(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Hud.ClearCounter($.$id.laps1);
  Hud.ClearCounter($.$id.laps2);
  Weather.Release();
  Mission.Finish();
}

export async function rcrace1(): Promise<void> {
  try {
    await runRcRaceMission();
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/rcrace1.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 2000, 1);
  } finally {
    await cleanupRcRace();
  }
}

export default rcrace1;
