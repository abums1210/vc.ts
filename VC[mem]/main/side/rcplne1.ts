import {
  BlipColor,
  BlipDisplay,
  Button,
  CameraMode,
  CarLock,
  CoronaType,
  Fade,
  FlareType,
  PadId,
  ScriptSound,
  SwitchType,
  TextStyle,
  TimerDirection,
} from "../../../.config/vc.enums.mts";
import { Vec3, loadModels, releaseModels, waitForFade } from "../../core/index.mts";
import { $, FAIL } from "../../utils";

interface AiPlaneSpec {
  spawn: Vec3;
  initSpeed: number;
  raceSpeed: number;
}

interface AiPlaneSlot {
  plane: Car;
  blip: Blip | null;
  cpIndex: number;
  raceSpeed: number;
}

interface RcPlaneState {
  van: Car | null;
  playerPlane: Car | null;
  cpBlip: Blip | null;
  nextCpBlip: Blip | null;
  aiPlanes: AiPlaneSlot[];
  playerCp: number;
  previousWanted: number;
}

const TOTAL_CHECKPOINTS = 28;
const PLAYER_PLANE_START: Vec3 = { x: 313.0, y: 1238.332, z: 27.546 };
const PLANE_HEADING = 182.290;
const POSITION_LABELS: string[] = ["FIRST", "SECOND", "THIRD", "FOURTH"];

const RC_PLANE_CHECKPOINTS: Vec3[] = [
  { x: 317.926, y: 1219.877, z: 26.554 },
  { x: 321.350, y: 1102.111, z: 31.448 },
  { x: 317.778, y: 949.340, z: 29.25 },
  { x: 289.354, y: 789.471, z: 27.426 },
  { x: 201.599, y: 689.725, z: 27.896 },
  { x: 378.602, y: 564.227, z: 20.846 },
  { x: 346.553, y: 445.865, z: 19.168 },
  { x: 331.891, y: 344.459, z: 18.385 },
  { x: 337.064, y: 243.410, z: 24.428 },
  { x: 407.542, y: 102.447, z: 24.134 },
  { x: 332.597, y: -12.219, z: 25.134 },
  { x: 284.866, y: -144.529, z: 22.046 },
  { x: 225.013, y: -271.518, z: 19.929 },
  { x: 194.309, y: -365.009, z: 19.146 },
  { x: 179.89, y: -500.032, z: 17.304 },
  { x: 171.669, y: -638.857, z: 17.328 },
  { x: 149.798, y: -738.283, z: 16.001 },
  { x: 95.276, y: -838.345, z: 15.527 },
  { x: -22.699, y: -869.548, z: 16.142 },
  { x: -107.153, y: -895.34, z: 18.43 },
  { x: -190.477, y: -944.935, z: 20.094 },
  { x: -186.305, y: -1075.039, z: 32.099 },
  { x: -193.016, y: -1232.925, z: 16.655 },
  { x: -164.456, y: -1402.917, z: 16.294 },
  { x: -115.326, y: -1512.663, z: 15.455 },
  { x: -11.818, y: -1576.647, z: 15.960 },
  { x: 110.560, y: -1588.121, z: 16.516 },
  { x: 174.464, y: -1527.732, z: 20.699 },
  { x: 259.539, y: -1234.819, z: 32.351 },
];

const AI_PLANE_SPECS: AiPlaneSpec[] = [
  { spawn: { x: 316.0, y: 1238.332, z: 26.554 }, initSpeed: 30, raceSpeed: 36 },
  { spawn: { x: 319.0, y: 1238.332, z: 26.554 }, initSpeed: 25, raceSpeed: 27 },
  { spawn: { x: 322.0, y: 1238.332, z: 26.554 }, initSpeed: 35, raceSpeed: 42 },
];

let rcPlaneState: RcPlaneState | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

async function playRcPlaneIntro(): Promise<void> {
  TIMERA = 0;
  while (TIMERA < 5000) {
    await asyncWait(0);
    Text.PrintNow("RCPL1_4", 5000, 2);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }

  TIMERA = 0;
  Streaming.LoadScene(289.354, 789.471, 27.426);
  Camera.SetFixedPosition(307.078, 842.687, 33.651, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(289.354, 789.471, 27.426, SwitchType.JumpCut);
  while (TIMERA < 5000) {
    await asyncWait(0);
    Text.PrintNow("RCPL1_5", 5000, 2);
    Fx.DrawWeaponshopCorona(289.354, 789.471, 27.426, 7.0, CoronaType.Circle, FlareType.None, 255, 137, 205);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }

  TIMERA = 0;
  while (TIMERA < 5000) {
    await asyncWait(0);
    Camera.SetFixedPosition(311.378937, 1236.671997, 26.99365, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(312.231079, 1237.192505, 26.939667, SwitchType.JumpCut);
    Text.PrintNow("RCPL1_6", 5000, 2);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }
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
  Game.SetAllCarsCanBeDamaged(true);
  Text.PrintHelp(Pad.GetControllerMode() === 3 ? "PLANE_4" : "PLANE_H");
}

function updatePlayerBlips(state: RcPlaneState): void {
  let cp: Vec3 = RC_PLANE_CHECKPOINTS[state.playerCp];
  let nextCp: Vec3;

  state.cpBlip = removeBlipSafe(state.cpBlip);
  state.nextCpBlip = removeBlipSafe(state.nextCpBlip);
  state.cpBlip = Blip.AddForCoord(cp.x, cp.y, cp.z);

  if (state.playerCp < TOTAL_CHECKPOINTS - 1) {
    nextCp = RC_PLANE_CHECKPOINTS[state.playerCp + 1];
    state.nextCpBlip = Blip.AddForCoordOld(nextCp.x, nextCp.y, nextCp.z, BlipColor.Magenta, BlipDisplay.BlipOnly);
    state.nextCpBlip.dim(true);
    state.nextCpBlip.changeScale(2);
  }
}

function updateAiPlane(state: RcPlaneState, slot: AiPlaneSlot): number {
  let cp: Vec3 = RC_PLANE_CHECKPOINTS[slot.cpIndex];
  let playerCp: Vec3 = RC_PLANE_CHECKPOINTS[state.playerCp];
  let aiPos: Vec3, playerPos: Vec3;
  let aiDist = 0.0, playerDist = 0.0, posDelta = 0;

  if (Car.IsDead(slot.plane)) {
    return 0;
  }

  if (slot.plane.getHealth() < 500) {
    slot.plane.setHealth(1000);
  }

  if (state.playerPlane && !Car.IsDead(state.playerPlane)) {
    if (state.playerCp === slot.cpIndex) {
      aiPos = slot.plane.getCoordinates();
      playerPos = state.playerPlane.getCoordinates();
      aiDist = Math.GetDistanceBetweenCoords2D(aiPos.x, aiPos.y, playerCp.x, playerCp.y);
      playerDist = Math.GetDistanceBetweenCoords2D(playerPos.x, playerPos.y, playerCp.x, playerCp.y);
      if (playerDist > aiDist) {
        posDelta = 1;
      }
    } else if (state.playerCp < slot.cpIndex) {
      posDelta = 1;
    }
  }

  if (slot.plane.locate3D(cp.x, cp.y, cp.z, 4.0, 4.0, 4.0, false)) {
    slot.cpIndex++;
    if (slot.cpIndex >= TOTAL_CHECKPOINTS) {
      Text.PrintNow("RACEFA", 5000, 1);
      FAIL("mission_failed");
    }
    cp = RC_PLANE_CHECKPOINTS[slot.cpIndex];
    slot.plane.gotoCoords(cp.x, cp.y, cp.z, slot.raceSpeed);
  }

  return posDelta;
}

async function runRcPlaneMission(): Promise<void> {
  let state: RcPlaneState = {
    van: null,
    playerPlane: null,
    cpBlip: null,
    nextCpBlip: null,
    aiPlanes: [],
    playerCp: 0,
    previousWanted: 0,
  };
  let i = 0, position = 0, totalSecs = 0, mins = 0, secs = 0;
  let plane: Car;
  let cp: Vec3;

  rcPlaneState = state;
  ONMISSION = 1;
  $.flag_player_on_rc_mission = 1;
  if ($.playerpassedrcplane1 === 0) {
    Stat.RegisterMissionGiven();
  }
  await asyncWait(0);
  Text.LoadMissionText("RCPLNE1");
  await loadModels(rcbaron);

  Game.SetPoliceIgnorePlayer($.player1, true);
  state.van = $.player1.storeCarIsIn();
  if (state.van && !Car.IsDead(state.van)) {
    state.van.lockDoors(CarLock.Locked);
  }
  state.previousWanted = $.player1.storeWantedLevel();
  $.player1.clearWantedLevel();

  World.ClearArea(PLAYER_PLANE_START.x, PLAYER_PLANE_START.y, PLAYER_PLANE_START.z, 80.0, true);
  Hud.SwitchWidescreen(true);

  for (i = 0; i < AI_PLANE_SPECS.length; i++) {
    plane = Car.Create(rcbaron, AI_PLANE_SPECS[i].spawn.x, AI_PLANE_SPECS[i].spawn.y, AI_PLANE_SPECS[i].spawn.z);
    plane.setStrong(true);
    plane.setUpsidedownNotDamaged(true);
    plane.setHeading(PLANE_HEADING);
    plane.setOnlyDamagedByPlayer(true);
    state.aiPlanes.push({
      plane,
      blip: null,
      cpIndex: 0,
      raceSpeed: AI_PLANE_SPECS[i].raceSpeed,
    });
  }

  Rc.GiveModelToPlayer($.player1, PLAYER_PLANE_START.x, PLAYER_PLANE_START.y, PLAYER_PLANE_START.z, PLANE_HEADING, rcbaron);
  state.playerPlane = Rc.GetCar($.player1);
  Rc.SetEnableDetonateOnContact(false);

  Camera.SetFixedPosition(323.617279, 1239.220337, 26.800529, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(322.70871, 1238.806763, 26.85948, SwitchType.JumpCut);
  Camera.DoFade(3000, Fade.In);
  await waitForFade();

  await playRcPlaneIntro();

  if (state.playerPlane && !Car.IsDead(state.playerPlane)) {
    Text.ClearSmallPrints();
    Camera.PointAtCar(state.playerPlane, CameraMode.CamOnAString, SwitchType.JumpCut);
    await asyncWait(0);
    Camera.SetZoom(0);
    await asyncWait(300);
    Hud.SwitchWidescreen(false);
  }

  await runCountdown();

  for (i = 0; i < state.aiPlanes.length; i++) {
    if (Car.IsDead(state.aiPlanes[i].plane)) {
      FAIL("mission_failed");
    }
    state.aiPlanes[i].blip = Blip.AddForCarOld(state.aiPlanes[i].plane, BlipColor.Red, BlipDisplay.MarkerOnly);
    cp = RC_PLANE_CHECKPOINTS[0];
    state.aiPlanes[i].plane.gotoCoords(cp.x, cp.y, cp.z, AI_PLANE_SPECS[i].initSpeed);
  }

  updatePlayerBlips(state);
  $.rcp_race_timer = 0;
  Hud.DisplayTimerWithString($.$id.rcp_race_timer, TimerDirection.Up, "RCH1_5");

  if (!state.playerPlane || Car.IsDead(state.playerPlane)) {
    FAIL("mission_failed");
  }

  while (state.playerCp < TOTAL_CHECKPOINTS) {
    await asyncWait(0);
    World.ClearArea(-447.80, 1442.95, 10.0, 120.0, false);
    position = 0;
    cp = RC_PLANE_CHECKPOINTS[state.playerCp];

    if (!Car.IsDead(state.playerPlane) && state.playerPlane.locate3D(cp.x, cp.y, cp.z, 7.5, 7.5, 7.5, false)) {
      state.playerCp++;
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      if (state.playerCp >= TOTAL_CHECKPOINTS) {
        break;
      }
      updatePlayerBlips(state);
      cp = RC_PLANE_CHECKPOINTS[state.playerCp];
    }

    for (i = 0; i < state.aiPlanes.length; i++) {
      position += updateAiPlane(state, state.aiPlanes[i]);
    }

    Text.PrintNow(POSITION_LABELS[position], 100, 1);
    if (state.playerCp === TOTAL_CHECKPOINTS - 1) {
      Fx.DrawWeaponshopCorona(cp.x, cp.y, cp.z, 7.0, CoronaType.Circle, FlareType.None, 100, 0, 100);
    } else {
      Fx.DrawWeaponshopCorona(cp.x, cp.y, cp.z, 7.0, CoronaType.Circle, FlareType.None, 255, 137, 205);
    }

    if (Car.IsDead(state.playerPlane)) {
      FAIL("mission_failed");
    }

    if (!state.playerPlane.isInArea2D(940.212, 1340.225, -253.15, -1700.0, false)) {
      Rc.BlowUpBuggy();
      Text.PrintNow("RCPL1_9", 5000, 1);
      FAIL("mission_failed");
    } else if (!state.playerPlane.isInArea2D(833.0, 1340.0, -225.0, -1666.0, false)) {
      Text.PrintNow("RCPL1_8", 3000, 1);
    }
  }

  totalSecs = Math.floor($.rcp_race_timer / 1000);
  Stat.RegisterFastestTime(3, totalSecs);
  mins = Math.floor(totalSecs / 60);
  secs = totalSecs % 60;

  Text.PrintWith2NumbersNow(secs >= 10 ? "RCH1_9" : "RCH1_10", mins, secs, 7000, 1);
  Text.PrintWithNumberBig("M_PASS", 100, 5000, 1);
  $.player1.clearWantedLevel();
  $.player1.addScore(100);

  if ($.playerpassedrcplane1 === 0) {
    Stat.PlayerMadeProgress(1);
    Stat.RegisterOddjobMissionPassed();
    $.playerpassedrcplane1 = 1;
  }
  Audio.PlayMissionPassedTune(1);
}

async function cleanupRcPlane(): Promise<void> {
  let i = 0;

  ONMISSION = 0;
  $.flag_player_on_rc_mission = 0;
  Hud.ClearTimer($.$id.rcp_race_timer);
  Rc.RemoveBuggy();

  if (rcPlaneState) {
    rcPlaneState.cpBlip = removeBlipSafe(rcPlaneState.cpBlip);
    rcPlaneState.nextCpBlip = removeBlipSafe(rcPlaneState.nextCpBlip);
    for (i = 0; i < rcPlaneState.aiPlanes.length; i++) {
      rcPlaneState.aiPlanes[i].blip = removeBlipSafe(rcPlaneState.aiPlanes[i].blip);
      rcPlaneState.aiPlanes[i].plane.markAsNoLongerNeeded();
      rcPlaneState.aiPlanes[i].plane.delete();
    }
    if (rcPlaneState.van) {
      if (!Car.IsDead(rcPlaneState.van)) {
        rcPlaneState.van.lockDoors(CarLock.Unlocked);
      }
      rcPlaneState.van.markAsNoLongerNeeded();
    }
    rcPlaneState = null;
  }

  releaseModels(rcbaron);
  Stat.RegisterFastestTime(3, $.rcp_race_timer);
  Game.SetPoliceIgnorePlayer($.player1, false);
  $.has_player_just_done_rcplane_mission = 1;
  $.timer_mobile_start = Clock.GetGameTimer();
  Mission.Finish();
}

export default async function () {
  try {
    await runRcPlaneMission();
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/rcplne1.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 5000, 1);
    if (rcPlaneState) {
      $.player1.alterWantedLevel(rcPlaneState.previousWanted);
    }
  } finally {
    await cleanupRcPlane();
  }
}
