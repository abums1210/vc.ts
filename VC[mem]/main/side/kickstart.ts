import { $, FAIL } from "../../utils";
import { loadModels, releaseModels, Vec3, Transform } from "../../core/index.mjs";
import {
  BlipDisplay,
  CoronaType,
  CounterDisplay,
  FlareType,
  Interior,
  ScriptSound,
  SwitchType,
  TimerDirection,
} from "../../../.config/vc.enums.mts";

interface KickstartCheckpoint {
  pos: Vec3;
  radius: number;
  cheerOnHit: boolean;
}

interface KickstartState {
  bike: Car | null;
  bikeBlip: Blip | null;
  exitSphere: Sphere | null;
  checkpointBlips: (Blip | null)[];
  checkpointDone: boolean[];
  collectedCount: number;
  audioFlagCheer: number;
  audioFlagOoh: number;
  playerInEndArea: boolean;
  playerTakenTooLong: boolean;
  bikeDead: boolean;
  bikeBlipOn: boolean;
}

const BIKE_SPAWN: Transform = { x: -1331.994, y: 1454.152, z: 298.150, heading: 0.0 };
const PLAYER_SPAWN: Transform = { x: -1333.326, y: 1451.837, z: 298.161, heading: 0.0 };
const EXIT_SPHERE_POS: Vec3 = { x: -1445.728, y: 1531.963, z: 301.721 };
const STADIUM_EXIT: Transform = { x: -1101.0, y: 1331.0, z: 19.1, heading: 278.650 };
const CHEER_CLIPS: readonly string[] = ["cheer1", "cheer2", "cheer3", "cheer4"];

const KICKSTART_CHECKPOINTS: readonly KickstartCheckpoint[] = [
  { pos: { x: -1484.643, y: 1488.020, z: 302.654 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1333.700, y: 1478.770, z: 302.500 }, radius: 1.5, cheerOnHit: true },
  { pos: { x: -1335.735, y: 1519.111, z: 300.748 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1304.975, y: 1494.277, z: 302.124 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1302.957, y: 1514.426, z: 302.180 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1388.630, y: 1486.478, z: 305.919 }, radius: 1.5, cheerOnHit: true },
  { pos: { x: -1437.116, y: 1434.815, z: 315.836 }, radius: 2.0, cheerOnHit: true },
  { pos: { x: -1417.707, y: 1544.800, z: 302.693 }, radius: 2.0, cheerOnHit: true },
  { pos: { x: -1313.301, y: 1502.544, z: 301.162 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1312.470, y: 1512.856, z: 302.067 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1323.204, y: 1492.103, z: 303.936 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1323.245, y: 1477.574, z: 305.774 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1344.384, y: 1533.452, z: 303.000 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1348.278, y: 1511.859, z: 298.644 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1378.509, y: 1509.739, z: 300.000 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1388.155, y: 1527.837, z: 300.929 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1409.253, y: 1522.967, z: 298.370 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1426.424, y: 1520.959, z: 303.545 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1460.186, y: 1510.866, z: 298.952 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1460.878, y: 1471.218, z: 298.564 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1429.784, y: 1451.610, z: 298.270 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1400.634, y: 1461.061, z: 298.286 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1425.175, y: 1478.428, z: 301.445 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1414.860, y: 1497.479, z: 302.988 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1379.127, y: 1492.167, z: 302.758 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1366.536, y: 1450.439, z: 299.945 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1346.842, y: 1484.873, z: 299.035 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1513.362, y: 1508.387, z: 302.000 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1493.339, y: 1462.965, z: 302.345 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1509.219, y: 1479.257, z: 301.356 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1484.417, y: 1454.364, z: 303.049 }, radius: 1.5, cheerOnHit: false },
  { pos: { x: -1496.913, y: 1517.326, z: 301.500 }, radius: 1.5, cheerOnHit: false },
];

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

function createInitialState(): KickstartState {
  const blips: (Blip | null)[] = [];
  const done: boolean[] = [];
  let i = 0;

  for (i = 0; i < KICKSTART_CHECKPOINTS.length; i++) {
    blips.push(null);
    done.push(false);
  }

  return {
    bike: null,
    bikeBlip: null,
    exitSphere: null,
    checkpointBlips: blips,
    checkpointDone: done,
    collectedCount: 0,
    audioFlagCheer: 0,
    audioFlagOoh: 0,
    playerInEndArea: false,
    playerTakenTooLong: false,
    bikeDead: false,
    bikeBlipOn: false,
  };
}

async function fadeOutAndFail(messageKey: string): Promise<never> {
  $.player1.setControl(false);
  Text.PrintBig("M_FAIL", 5000, 1);
  Text.PrintNow(messageKey, 5000, 1);
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1000, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  return FAIL("mission_failed");
}

function updateCrowdAudio(state: KickstartState): void {
  const count = state.collectedCount;
  let clipIndex = -1;

  if (state.audioFlagCheer === 0) {
    if (count < 8) {
      clipIndex = 0;
    } else if (count > 8 && count < 16) {
      clipIndex = 1;
    } else if (count > 16 && count < 24) {
      clipIndex = 2;
    } else if (count > 24 && count < 32) {
      clipIndex = 3;
    }
    if (clipIndex >= 0) {
      Audio.LoadMissionAudio(1, CHEER_CLIPS[clipIndex] as any);
      state.audioFlagCheer = 1;
    }
  }

  if (state.audioFlagCheer === 1 && Audio.HasMissionAudioLoaded(1)) {
    state.audioFlagCheer = 2;
  }

  if (state.audioFlagCheer === 2) {
    if (count === 8 || count === 16 || count === 24 || count === 32) {
      Audio.PlayMissionAudio(1);
      state.audioFlagCheer = 3;
    }
  }

  if (state.audioFlagCheer === 3 && Audio.HasMissionAudioFinished(1)) {
    state.audioFlagCheer = 4;
  }

  if (state.audioFlagCheer === 4) {
    state.audioFlagCheer = 0;
  }

  if (state.audioFlagOoh === 0) {
    Audio.LoadMissionAudio(2, "ooh1" as any);
    state.audioFlagOoh = 1;
  }
  if (state.audioFlagOoh === 1 && Audio.HasMissionAudioLoaded(2)) {
    state.audioFlagOoh = 2;
  }
  if (state.audioFlagOoh === 3) {
    Audio.HasMissionAudioFinished(2);
    state.audioFlagOoh = 4;
  }
  if (state.audioFlagOoh === 4) {
    state.audioFlagOoh = 0;
  }
}

function updateCheckpoints(state: KickstartState): void {
  const playerPos = $.player1.getCoordinates();
  let i = 0;
  let bikePos: Vec3 = { x: 0, y: 0, z: 0 };
  let cp: KickstartCheckpoint = KICKSTART_CHECKPOINTS[0];

  updateCrowdAudio(state);

  if ($.race_timer_kickstart >= 3600000) {
    state.playerTakenTooLong = true;
  }

  if ($.player1.locateStoppedOnFoot3D(EXIT_SPHERE_POS.x, EXIT_SPHERE_POS.y, EXIT_SPHERE_POS.z, 3.0, 3.0, 3.0, false)) {
    state.playerInEndArea = true;
  }

  if (playerPos.z < 290.0) {
    $.player1.setCoordinates(PLAYER_SPAWN.x, PLAYER_SPAWN.y, PLAYER_SPAWN.z);
    $.player1.setHeading(PLAYER_SPAWN.heading);
  }

  if (!state.bike || Car.IsDead(state.bike)) {
    Text.PrintNow("KICK1_7", 5000, 1);
    state.bikeDead = true;
  } else {
    state.bike.setHealth(1000);
    bikePos = state.bike.getCoordinates();
    if (bikePos.z < 290.0) {
      state.bike.setCoordinates(BIKE_SPAWN.x, BIKE_SPAWN.y, BIKE_SPAWN.z);
      state.bike.setHeading(BIKE_SPAWN.heading);
    }
  }

  for (i = 0; i < KICKSTART_CHECKPOINTS.length; i++) {
    if (state.checkpointDone[i]) {
      continue;
    }

    cp = KICKSTART_CHECKPOINTS[i];
    Fx.DrawCorona(cp.pos.x, cp.pos.y, cp.pos.z, 1.0, CoronaType.Circle, FlareType.None, 255, 137, 205);

    if (
      $.player1.locateAnyMeans3D(cp.pos.x, cp.pos.y, cp.pos.z, cp.radius, cp.radius, cp.radius, false) &&
      $.player1.isInModel(SANCHEZ)
    ) {
      if (
        cp.cheerOnHit &&
        state.audioFlagCheer === 2 &&
        state.collectedCount !== 7 &&
        state.collectedCount !== 15 &&
        state.collectedCount !== 23 &&
        state.collectedCount !== 31
      ) {
        Audio.PlayMissionAudio(1);
        state.audioFlagCheer = 3;
      }

      Sound.AddOneOffSound(cp.pos.x, cp.pos.y, cp.pos.z, ScriptSound.SoundPartMissionComplete);
      Text.PrintNow("KICK1_6", 1000, 1);
      state.checkpointBlips[i] = removeBlipSafe(state.checkpointBlips[i]);
      state.collectedCount++;
      $.number_of_checkpoints_kickstart--;
      state.checkpointDone[i] = true;
    }
  }
}

async function checkBikeOrFail(state: KickstartState): Promise<void> {
  if (!state.bike || Car.IsDead(state.bike) || state.bikeDead) {
    await fadeOutAndFail("KICK1_7");
  }
  state.bike?.setHealth(1000);
}

async function playIntroCamera(state: KickstartState): Promise<void> {
  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, 1);
  Camera.SetFixedPosition(-1332.843, 1459.140, 299.987, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1332.882, 1460.137, 300.053, SwitchType.JumpCut);

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    await checkBikeOrFail(state);
    updateCheckpoints(state);
  }

  Text.PrintNow("KICK_10", 10000, 1);
  TIMERA = 0;
  while (TIMERA < 7000) {
    await asyncWait(0);
    await checkBikeOrFail(state);
    updateCheckpoints(state);
  }
  Text.ClearThisPrint("KICK_10");

  $.player1.setCoordinates(-1459.980, 1532.382, 301.478);
  Camera.SetFixedPosition(-1454.861, 1526.978, 305.908, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1453.956, 1527.388, 305.790, SwitchType.JumpCut);
  Text.PrintNow("KICK_11", 10000, 1);

  TIMERA = 0;
  while (TIMERA < 7000) {
    await asyncWait(0);
    await checkBikeOrFail(state);
    updateCheckpoints(state);
  }
  Text.ClearThisPrint("KICK_11");

  $.player1.setCoordinates(PLAYER_SPAWN.x, PLAYER_SPAWN.y, PLAYER_SPAWN.z);
  $.player1.setHeading(PLAYER_SPAWN.heading);
  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  Hud.SwitchWidescreen(false);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  $.player1.setControl(true);
}

async function waitForPlayerOnBike(state: KickstartState): Promise<void> {
  Text.PrintNow("KICK1_8", 5000, 1);

  while (state.bike && !$.player1.isInCar(state.bike)) {
    await asyncWait(0);
    await checkBikeOrFail(state);

    if ($.race_timer_kickstart >= 3600000 || state.playerTakenTooLong) {
      await fadeOutAndFail("KICK_13");
    }
    if (
      $.player1.locateStoppedOnFoot3D(EXIT_SPHERE_POS.x, EXIT_SPHERE_POS.y, EXIT_SPHERE_POS.z, 3.0, 3.0, 3.0, false) ||
      state.playerInEndArea
    ) {
      state.exitSphere?.remove();
      state.exitSphere = null;
      await fadeOutAndFail("KICK_12");
    }

    updateCheckpoints(state);
  }

  state.bikeBlip = removeBlipSafe(state.bikeBlip);
}

async function handleOffBikeCountdown(state: KickstartState): Promise<void> {
  let timeLeft = 30000;
  let lastTick = Clock.GetGameTimer();
  let now = 0;
  let secs = 0;

  if (!state.bikeBlipOn && state.bike) {
    state.bikeBlip = Blip.AddForCar(state.bike);
    if (state.audioFlagOoh === 2) {
      Audio.PlayMissionAudio(2);
      state.audioFlagOoh = 3;
    }
    state.bikeBlipOn = true;
  }

  while (timeLeft > 0) {
    await asyncWait(0);
    updateCheckpoints(state);

    if ($.race_timer_kickstart >= 3600000 || state.playerTakenTooLong) {
      await fadeOutAndFail("KICK_13");
    }
    if (state.bikeDead || !state.bike || Car.IsDead(state.bike)) {
      await fadeOutAndFail("KICK1_7");
    }
    if (
      $.player1.locateStoppedOnFoot3D(EXIT_SPHERE_POS.x, EXIT_SPHERE_POS.y, EXIT_SPHERE_POS.z, 3.0, 3.0, 3.0, false) ||
      state.playerInEndArea
    ) {
      state.exitSphere?.remove();
      state.exitSphere = null;
      await fadeOutAndFail("KICK_12");
    }

    now = Clock.GetGameTimer();
    timeLeft -= now - lastTick;
    lastTick = now;
    secs = Math.floor(timeLeft / 1000);
    Text.PrintWithNumberNow("GETBIKE", secs, 1000, 1);

    if ($.player1.isInModel(SANCHEZ)) {
      Text.ClearThisPrint("GETBIKE");
      return;
    }
  }

  await fadeOutAndFail("KICK1_2");
}

async function passKickstart(): Promise<void> {
  let reward = 5000;
  let totalSecs = 0;
  let mins = 0;
  let remSecs = 0;

  if ($.flag_kickstart_passed_1stime === 0) {
    Stat.RegisterOddjobMissionPassed();
    Stat.PlayerMadeProgress(1);
    $.flag_kickstart_passed_1stime = 1;
  }

  Audio.PlayMissionPassedTune(1);
  Audio.SetMusicDoesFade(false);
  $.player1.clearWantedLevel();

  if ($.race_timer_kickstart <= 300000) {
    reward = 50000;
  } else if ($.race_timer_kickstart <= 600000) {
    reward = 10000;
  }
  Text.PrintWithNumberBig("M_PASS", reward, 5000, 1);
  $.player1.addScore(reward);

  totalSecs = Math.floor($.race_timer_kickstart / 1000);
  Stat.RegisterFastestTime(2, totalSecs);
  mins = Math.floor(totalSecs / 60);
  remSecs = totalSecs - mins * 60;

  if (remSecs >= 10) {
    Text.PrintWith2NumbersNow("KICKTM", mins, remSecs, 5000, 1);
  } else {
    Text.PrintWith2NumbersNow("KICKTM2", mins, remSecs, 5000, 1);
  }

  await asyncWait(3000);
  $.player1.setControl(false);
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1000, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  Audio.SetMusicDoesFade(true);
}

async function runKickstart(state: KickstartState): Promise<void> {
  let i = 0;
  let cp: KickstartCheckpoint = KICKSTART_CHECKPOINTS[0];
  let blip: Blip | null = null;

  ONMISSION = 1;
  if ($.flag_kickstart_passed_1stime === 0) {
    Stat.RegisterMissionGiven();
  }

  $.race_timer_kickstart = 0;
  $.number_of_checkpoints_kickstart = 32;
  await asyncWait(0);

  Text.LoadMissionText("KICKSTT");
  $.player1.setControl(false);
  Game.SetIsInStadium(true);
  Streaming.SetAreaVisible(Interior.Dirt);
  World.SetExtraColors(9, false);
  Streaming.LoadScene(-1331.889, 1498.615, 298.140);

  await loadModels(SANCHEZ);

  Camera.SetFixedPosition(-1339.475, 1448.583, 299.939, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1338.617, 1449.095, 299.894, SwitchType.JumpCut);

  $.player1.setCoordinates(PLAYER_SPAWN.x, PLAYER_SPAWN.y, PLAYER_SPAWN.z);
  $.player1.setHeading(PLAYER_SPAWN.heading);
  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();

  state.bike = Car.Create(SANCHEZ, BIKE_SPAWN.x, BIKE_SPAWN.y, BIKE_SPAWN.z);
  state.bike.setProofs(true, true, true, true, true);
  state.bikeBlip = Blip.AddForCar(state.bike);
  state.exitSphere = Sphere.Create(EXIT_SPHERE_POS.x, EXIT_SPHERE_POS.y, EXIT_SPHERE_POS.z, 3.0);

  for (i = 0; i < KICKSTART_CHECKPOINTS.length; i++) {
    cp = KICKSTART_CHECKPOINTS[i];
    Fx.DrawCorona(cp.pos.x, cp.pos.y, cp.pos.z, 1.0, CoronaType.Circle, FlareType.None, 255, 137, 205);
    blip = Blip.AddForCoordOld(cp.pos.x, cp.pos.y, cp.pos.z, 0, BlipDisplay.Both);
    blip.changeScale(1);
    state.checkpointBlips[i] = blip;
  }

  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);

  await playIntroCamera(state);
  await waitForPlayerOnBike(state);

  $.player1.setControl(true);
  Text.PrintNow("KICK1_1", 5000, 1);
  Hud.DisplayCounterWithString($.$id.number_of_checkpoints_kickstart, CounterDisplay.Number, "KICK1_9");
  Hud.DisplayTimerWithString($.$id.race_timer_kickstart, TimerDirection.Up, "KICK1_T");

  while (state.collectedCount < KICKSTART_CHECKPOINTS.length) {
    await asyncWait(0);
    updateCheckpoints(state);

    if ($.race_timer_kickstart >= 3600000 || state.playerTakenTooLong) {
      await fadeOutAndFail("KICK_13");
    }
    if (
      $.player1.locateStoppedOnFoot3D(EXIT_SPHERE_POS.x, EXIT_SPHERE_POS.y, EXIT_SPHERE_POS.z, 3.0, 3.0, 3.0, false) ||
      state.playerInEndArea
    ) {
      state.exitSphere?.remove();
      state.exitSphere = null;
      await fadeOutAndFail("KICK_12");
    }
    if (state.bikeDead || !state.bike || Car.IsDead(state.bike)) {
      await fadeOutAndFail("KICK1_7");
    }

    if (!$.player1.isInModel(SANCHEZ)) {
      await handleOffBikeCountdown(state);
    } else {
      Text.ClearThisPrint("GETBIKE");
      if (state.bikeBlipOn) {
        state.bikeBlip = removeBlipSafe(state.bikeBlip);
        state.bikeBlipOn = false;
      }
    }
  }

  Hud.ClearTimer($.$id.race_timer_kickstart);
  Hud.ClearCounter($.$id.number_of_checkpoints_kickstart);
  await passKickstart();
}

async function cleanupKickstart(state: KickstartState): Promise<void> {
  let i = 0;

  ONMISSION = 0;
  Text.ClearPrints();
  World.ClearExtraColors(false);
  Audio.SetMusicDoesFade(true);

  if (state.exitSphere) {
    state.exitSphere.remove();
    state.exitSphere = null;
  }
  for (i = 0; i < state.checkpointBlips.length; i++) {
    state.checkpointBlips[i] = removeBlipSafe(state.checkpointBlips[i]);
  }
  state.bikeBlip = removeBlipSafe(state.bikeBlip);
  if (state.bike && !Car.IsDead(state.bike)) {
    state.bike.delete();
  }
  state.bike = null;

  releaseModels(SANCHEZ);
  Hud.ClearTimer($.$id.race_timer_kickstart);
  Hud.ClearCounter($.$id.number_of_checkpoints_kickstart);
  Streaming.LoadScene(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);

  if ($.player1.isPlaying() || $.flag_kickstart_mission1_passed === 1) {
    Streaming.SetAreaVisible(Interior.MainMap);
    Streaming.LoadScene(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);
    if ($.player1.isInAnyCar()) {
      $.player1.warpFromCarToCoord(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);
    } else {
      $.player1.setCoordinates(STADIUM_EXIT.x, STADIUM_EXIT.y, STADIUM_EXIT.z);
    }
    $.player1.setHeading(STADIUM_EXIT.heading);
    Camera.RestoreJumpcut();
    Camera.SetInFrontOfPlayer();
    Camera.SetFadingColor(0, 0, 0);
    Camera.DoFade(1500, 1);
    $.player1.setControl(true);
  }

  Game.SetIsInStadium(false);
  $.timer_mobile_start = Clock.GetGameTimer();
  Mission.Finish();
}

export default async function () {
  const state = createInitialState();

  try {
    await runKickstart(state);
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/kickstart.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 5000, 1);
  } finally {
    await cleanupKickstart(state);
  }
}
