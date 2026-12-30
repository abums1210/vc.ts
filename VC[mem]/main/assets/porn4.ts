import {
  BlipColor,
  BlipDisplay,
  Button,
  DrivingMode,
  EntityStatus,
  PadId,
  PedType,
  PlayerMood,
  ScriptSound,
  SwitchType,
  TempAction,
  TextStyle,
  WaitState,
} from '../../../.config/vc.enums.mts';
import {
  fadeIn,
  fadeOut,
  loadMissionAudio,
  loadModels,
  releaseModels,
  runCutscene,
  setFixedCamera,
  type Vec3,
} from '../../core/index.mts';
import { $, FAIL, timed } from '../../utils';

interface RooftopCheckpoint {
  pos: Vec3;
  radius: number;
  playSound: boolean;
}

const ROOFTOP_CHECKPOINTS: RooftopCheckpoint[] = [
  { pos: { x: -526.2, y: 886.2, z: 70.0 }, radius: 10.0, playSound: false },
  { pos: { x: -552.6, y: 1074.7, z: 52.4 }, radius: 15.0, playSound: true },
  { pos: { x: -645.7, y: 1129.7, z: 29.1 }, radius: 10.0, playSound: true },
  { pos: { x: -695.5, y: 1130.3, z: 32.6 }, radius: 10.0, playSound: true },
  { pos: { x: -800.6, y: 1141.7, z: 25.6 }, radius: 20.0, playSound: true },
  { pos: { x: -840.1, y: 1194.3, z: 16.7 }, radius: 10.0, playSound: false },
  { pos: { x: -792.4, y: 1299.2, z: 27.9 }, radius: 10.0, playSound: true },
  { pos: { x: -710.1, y: 1302.5, z: 20.6 }, radius: 10.0, playSound: true },
  { pos: { x: -681.8, y: 1338.8, z: 24.3 }, radius: 10.0, playSound: true },
  { pos: { x: -573.5, y: 1365.4, z: 16.6 }, radius: 10.0, playSound: true },
  { pos: { x: -482.0, y: 1355.7, z: 24.7 }, radius: 10.0, playSound: true },
  { pos: { x: -410.6, y: 1364.8, z: 29.7 }, radius: 10.0, playSound: true },
  { pos: { x: -354.3, y: 1385.0, z: 27.0 }, radius: 10.0, playSound: true },
  { pos: { x: -283.3, y: 1401.7, z: 27.3 }, radius: 10.0, playSound: true },
  { pos: { x: -280.5, y: 1335.0, z: 27.1 }, radius: 10.0, playSound: true },
  { pos: { x: -277.1, y: 1274.0, z: 27.9 }, radius: 10.0, playSound: true },
  { pos: { x: -277.3, y: 1216.3, z: 42.6 }, radius: 10.0, playSound: true },
  { pos: { x: -336.5, y: 1047.8, z: 38.7 }, radius: 10.0, playSound: false },
];

const FLICKER_OFF_DELAYS: number[] = [500, 500, 500, 300, 200, 100, 50, 10, 10, 10];
const FLICKER_ON_DELAYS: number[] = [10, 10, 10, 50, 100, 200, 300, 500, 500, 500];

/** Wait up to `ms` milliseconds, breaking early on a fresh Pad1 Cross press. */
async function waitSkippableDebounced(ms: number): Promise<boolean> {
  TIMERA = 0;
  while (TIMERA < ms) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      if ($.button_pressed === 1) {
        $.button_pressed = 0;
        return true;
      }
    } else if ($.button_pressed === 0) {
      $.button_pressed = 1;
    }
  }
  return false;
}

/** Play the Film Studio intro cutscene (porn_4) and spawn the PCJ-600. */
async function playStudioIntroCutscene(): Promise<void> {
  let isAussie: boolean, lines: { time: number; key: string }[];

  isAussie = Game.IsAustralian();
  lines = isAussie
    ? [
        { time: 194, key: 'POR4_F' },
        { time: 1394, key: 'POR4_G' },
        { time: 4344, key: 'POR4_H' },
        { time: 7178, key: 'POR4_I' },
        { time: 10656, key: 'POR4_J' },
        { time: 13704, key: 'POR4_K' },
        { time: 15550, key: 'POR4_L' },
        { time: 16828, key: 'POR4_M' },
        { time: 20256, key: 'POR4_N' },
        { time: 25295, key: 'POR4_O' },
        { time: 28750, key: 'POR4_P' },
        { time: 33584, key: 'POR4_Q' },
      ]
    : [
        { time: 47, key: 'POR4_A' },
        { time: 1741, key: 'POR4_B' },
        { time: 3291, key: 'POR4_C' },
        { time: 5700, key: 'POR4_D' },
        { time: 7244, key: 'POR4_E' },
        { time: 9917, key: 'POR4_F' },
        { time: 10414, key: 'POR4_G' },
        { time: 13409, key: 'POR4_H' },
        { time: 16161, key: 'POR4_I' },
        { time: 19667, key: 'POR4_J' },
        { time: 22706, key: 'POR4_K' },
        { time: 24572, key: 'POR4_L' },
        { time: 25843, key: 'POR4_M' },
        { time: 29291, key: 'POR4_N' },
        { time: 34272, key: 'POR4_O' },
        { time: 37360, key: 'POR4_P' },
        { time: 42492, key: 'POR4_Q' },
        { time: 45162, key: 'POR4_R' },
        { time: 50224, key: 'POR4_S' },
        { time: 53220, key: 'POR4_T' },
      ];

  await runCutscene({
    name: 'porn_4',
    offset: { x: -69.128, y: 920.965, z: 9.764 },
    sceneLoadPos: { x: -86.0, y: 929.0, z: 9.764 },
    playerPos: { x: -66.0, y: 933.04, z: 10.2, heading: 275.6 },
    fadeInMs: 1500,
    fadeOutMs: 3000,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSdirec', anim: 'CSdirec' },
      { slot: 3, specialId: SPECIAL03, model: 'CSCandy', anim: 'CSCandy' },
      { slot: 4, specialId: SPECIAL04, model: 'cmraman', anim: 'cmraman' },
      { slot: 5, specialId: SPECIAL05, model: 'mporna', anim: 'mporna' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'cs_cam', anim: 'cs_cam' },
      { cutObjId: CUTOBJ02, model: 'drchair', anim: 'drchair' },
    ],
    lines,
    endTime: isAussie ? 36184 : 56064,
  });

  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);
  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.SetBehindPlayer();
  Streaming.LoadScene(-67.0, 939.297, 10.94);
  Clock.SetTimeOfDay(17, 0);
  $.player1.setMood(PlayerMood.Wisecracking, 60000);

  await loadModels(HFYBU, WFYBU, WMYBU, WMOBU, PCJ600, GDa);

  $.prawn_bike = Car.Create(PCJ600, -6.4, 957.1, 9.4);
  $.door_guard = Char.Create(PedType.CivMale, GDa, 0.3, 958.3, 9.9);
  Camera.DoFade(1500, 1);
  Text.PrintNow('POR4_01', 5000, TextStyle.Middle);
  Text.Print('POR4_02', 5000, TextStyle.Middle);
  $.bike_blip = Blip.AddForCoord(6.8, 953.5, 9.4);
}

/** Play the skippable cutscene showing the Downtown office stairs. */
async function playComplexIntroCutscene(): Promise<void> {
  let skipped: boolean;

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Clock.Store();
  setFixedCamera({ x: -456.4, y: 851.2, z: 25.9 }, { x: -499.2, y: 837.7, z: 11.1 }, SwitchType.JumpCut);
  Text.ClearPrints();

  skipped = await waitSkippableDebounced(1000);
  if (!skipped) {
    Text.PrintNow('POR4_05', 5000, TextStyle.Middle);
    await waitSkippableDebounced(5000);
  }

  Text.ClearPrints();
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Clock.Restore();
  Hud.SwitchWidescreen(false);
  $.bike_blip.remove();
  $.gate_blip.remove();
  $.porn4_goals = 3;
}

/** Play the skippable cutscene showing the first rooftop window jump. */
async function playWindowJumpCutscene(): Promise<void> {
  let skipped: boolean;

  $.window_blip.remove();
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Clock.Store();
  setFixedCamera({ x: -531.8, y: 817.6, z: 99.1 }, { x: -532.3, y: 825.6, z: 98.7 }, SwitchType.JumpCut);
  $.player1.setCoordinates(-537.3, 897.3, 67.4);
  $.player1.setHeading(4.5);
  Text.ClearPrints();
  await asyncWait(500);
  Text.PrintNow('POR4_08', 5000, TextStyle.Middle);

  skipped = await waitSkippableDebounced(5000);
  if (!skipped) {
    setFixedCamera({ x: -530.2, y: 825.27, z: 98.4 }, { x: -529.6, y: 901.06, z: 72.1 }, SwitchType.JumpCut);
    Text.PrintNow('POR4_09', 5000, TextStyle.Middle);
    await waitSkippableDebounced(5000);
  }

  Text.ClearPrints();
  $.player1.setCoordinates(-528.2, 774.5, 96.5);
  $.player1.setHeading(4.5);
  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  Clock.Restore();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  $.porn4_goals = 7;
  $.watched_jump_cutscene = 1;
}

/** Play one of the two flip-down rooftop ladder cutscenes. */
async function playFlipDownLadderCutscene(isSecond: boolean): Promise<void> {
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Clock.Store();

  if (!isSecond) {
    setFixedCamera({ x: -605.6, y: 1371.6, z: 23.1 }, { x: -562.94, y: 1373.14, z: 14.81 }, SwitchType.JumpCut);
    await asyncWait(1000);
    while ($.x_axis_ladder >= -140.0) {
      await asyncWait(0);
      $.gspot_stairs.setRotation($.x_axis_ladder, 0.0, 0.0);
      $.x_axis_ladder -= timed(1.0);
    }
    await asyncWait(1000);
    $.lift_blip.remove();
    Text.PrintNow('POR4_11', 7000, TextStyle.Middle);
    $.lift_blip = Blip.AddForCoordOld(-574.2, 1373.35, 16.1, BlipColor.Magenta, BlipDisplay.BlipOnly);
    $.lift_blip.dim(true);
    $.ladder_down = 1;
  } else {
    $.x_axis_ladder = 0.0;
    setFixedCamera({ x: -303.3, y: 858.4, z: 21.0 }, { x: -356.3, y: 919.0, z: 23.0 }, SwitchType.JumpCut);
    await asyncWait(3000);
    setFixedCamera({ x: -345.3, y: 914.7, z: 17.6 }, { x: -368.9, y: 909.8, z: 16.8 }, SwitchType.JumpCut);
    await asyncWait(1000);
    while ($.x_axis_ladder >= -150.0) {
      await asyncWait(0);
      $.gspot_stairs2.setRotation($.x_axis_ladder, 0.0, 157.0);
      $.x_axis_ladder -= timed(1.0);
    }
    await asyncWait(1000);
    $.ladder2_down = 1;
  }

  Camera.RestoreJumpcut();
  Clock.Restore();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
}

/** Slide a pair of lift doors over 2000ms while playing the loaded door audio. */
async function slideLiftDoors(
  leftDoor: ScriptObject,
  leftTarget: Vec3,
  rightDoor: ScriptObject,
  rightTarget: Vec3,
  playEveryFrame: boolean,
  onMidway?: () => void
): Promise<void> {
  let midFired: boolean;

  midFired = false;
  TIMERA = 0;
  while (TIMERA <= 2000) {
    await asyncWait(0);
    leftDoor.slide(leftTarget.x, leftTarget.y, leftTarget.z, 0.0, 0.1, 0.0, false);
    rightDoor.slide(rightTarget.x, rightTarget.y, rightTarget.z, 0.0, 0.1, 0.0, false);
    if (playEveryFrame) {
      Audio.PlayMissionAudio(1);
    }
    if (onMidway && !midFired && TIMERA > 1000) {
      onMidway();
      midFired = true;
    }
  }
}

/** Spawn the 8 top-office NPCs when the elevator reaches the top floor. */
function spawnTopOfficeWorkers(): void {
  $.top_office1 = Char.Create(PedType.CivFemale, HFYBU, -564.4, 784.4, 96.5);
  $.top_office1.setHeading(3.1);
  $.top_office2 = Char.Create(PedType.CivFemale, WFYBU, -552.6, 768.6, 96.5);
  $.top_office2.setHeading(179.0);
  $.top_office3 = Char.Create(PedType.CivFemale, HFYBU, -537.9, 787.6, 96.5);
  $.top_office3.setHeading(92.5);
  $.top_office4 = Char.Create(PedType.CivFemale, HFYBU, -524.0, 811.6, 96.5);
  $.top_office4.setHeading(108.6);
  $.top_office5 = Char.Create(PedType.CivFemale, WMOBU, -524.0, 810.0, 96.5);
  $.top_office5.setHeading(0.0);
  Game.SetCharsChatting($.top_office4, $.top_office5, 86400000);
  $.top_office6 = Char.Create(PedType.CivFemale, WMYBU, -529.5, 826.9, 96.5);
  $.top_office6.setHeading(358.0);
  $.top_office7 = Char.Create(PedType.CivFemale, WMYBU, -539.2, 768.6, 96.5);
  $.top_office7.setHeading(6.5);
  $.top_office8 = Char.Create(PedType.CivFemale, HFYBU, -540.2, 769.3, 96.5);
  $.top_office8.setHeading(214.6);
  Game.SetCharsChatting($.top_office7, $.top_office8, 86400000);
  $.create_top_office_workers = 1;
}

/** Swap the 2 elevator spectators to the upper floor mid-door-close. */
function movePlayerAndWatchersUpstairs(): void {
  if ($.setting_player_upstairs !== 0) {
    return;
  }
  $.lift_office1.delete();
  $.lift_office2.delete();
  $.lift_office1 = Char.Create(PedType.CivFemale, WMOBU, -550.0, 788.7, 96.5);
  $.lift_office1.setHeading(90.6);
  $.lift_office2 = Char.Create(PedType.CivFemale, WFYBU, -550.0, 787.2, 96.5);
  $.lift_office2.setHeading(90.6);
  if (!Car.IsDead($.players_lift_vehicle)) {
    $.players_lift_vehicle.setCoordinates(-551.5, 787.9, 96.5);
    $.players_lift_vehicle.setHeading(269.4);
  }
  $.setting_player_upstairs = 1;
}

/** Play the elevator ride cutscene carrying the player's bike to the top office. */
async function playElevatorCutscene(): Promise<void> {
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Clock.Store();
  setFixedCamera({ x: -565.4, y: 782.6, z: 23.7 }, { x: -556.8, y: 782.0, z: 22.8 }, SwitchType.JumpCut);

  $.players_lift_vehicle = $.player1.storeCarIsIn();
  $.players_lift_vehicle.setCoordinates(-562.5, 782.3, 21.8);
  $.players_lift_vehicle.setHeading(264.8);
  $.lift_office1 = Char.Create(PedType.CivFemale, WMOBU, -556.2, 783.0, 21.8);
  $.lift_office1.setHeading(204.7);
  $.lift_office2 = Char.Create(PedType.CivFemale, WFYBU, -555.8, 781.3, 21.8);
  $.lift_office2.setHeading(12.4);
  Game.SetCharsChatting($.lift_office1, $.lift_office2, 86400000);
  await asyncWait(1000);

  await loadMissionAudio(1, 'liftop');
  await loadMissionAudio(2, 'liftbel');
  Audio.PlayMissionAudio(2);
  while (!Audio.HasMissionAudioFinished(2)) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(2);
  await loadMissionAudio(2, 'liftrun');

  await slideLiftDoors(
    $.left_bottom,
    { x: -559.476, y: 784.807, z: 23.279 },
    $.right_bottom,
    { x: -559.476, y: 779.64, z: 23.279 },
    true
  );

  if (!Char.IsDead($.lift_office1) && !Char.IsDead($.lift_office2)) {
    Game.SetCharsChatting($.lift_office1, $.lift_office2, 10);
    $.lift_office1.lookAtPlayerAlways($.player1);
  }
  await asyncWait(80);
  if (!Char.IsDead($.lift_office2)) {
    $.lift_office2.lookAtPlayerAlways($.player1);
  }
  await asyncWait(100);

  await loadMissionAudio(1, 'inlift');
  if (!Car.IsDead($.players_lift_vehicle)) {
    $.players_lift_vehicle.setStatus(EntityStatus.Physics);
    $.players_lift_vehicle.setDrivingStyle(DrivingMode.PloughThrough);
    $.players_lift_vehicle.setTempAction(TempAction.GoForward, 1100);
    Audio.PlayMissionAudio(1);
  }

  TIMERA = 0;
  while (TIMERA <= 900) {
    await asyncWait(0);
    if (!Car.IsDead($.players_lift_vehicle) && $.players_lift_vehicle.locate2D(-557.9, 782.3, 1.3, 1.3, false)) {
      break;
    }
  }

  $.players_lift_vehicle.setTempAction(TempAction.HandbrakeStraight, 1);
  if (!Char.IsDead($.lift_office1)) {
    $.lift_office1.stopLooking();
    $.lift_office1.turnToFaceCoord(-562.5, 782.3, 21.8);
  }
  await asyncWait(80);
  if (!Char.IsDead($.lift_office2)) {
    $.lift_office2.stopLooking();
    $.lift_office2.turnToFaceCoord(-562.5, 782.3, 21.8);
  }
  await asyncWait(1000);

  await loadMissionAudio(1, 'liftcl');
  await slideLiftDoors(
    $.left_bottom,
    { x: -559.476, y: 783.107, z: 23.279 },
    $.right_bottom,
    { x: -559.476, y: 781.34, z: 23.279 },
    true,
    movePlayerAndWatchersUpstairs
  );

  Audio.PlayMissionAudio(2);
  setFixedCamera({ x: -553.3, y: 786.1, z: 100.0 }, { x: -550.4, y: 788.4, z: 97.2 }, SwitchType.JumpCut);
  Camera.SwitchLift(true);
  await asyncWait(5000);

  Audio.ClearMissionAudio(1);
  await loadMissionAudio(2, 'liftbel');
  Audio.PlayMissionAudio(2);
  while (!Audio.HasMissionAudioFinished(2)) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(2);

  spawnTopOfficeWorkers();
  Camera.SwitchLift(false);
  setFixedCamera({ x: -557.0, y: 787.7, z: 99.0 }, { x: -550.6, y: 787.6, z: 97.5 }, SwitchType.JumpCut);

  await loadMissionAudio(1, 'liftop');
  await slideLiftDoors(
    $.left_top,
    { x: -553.563, y: 790.595, z: 97.917 },
    $.right_top,
    { x: -553.563, y: 785.427, z: 97.917 },
    true
  );

  if (!Car.IsDead($.players_lift_vehicle)) {
    $.players_lift_vehicle.setTempAction(TempAction.Reverse, 10000);
    TIMERA = 0;
  }
  while (TIMERA <= 2500) {
    await asyncWait(0);
    if (!Car.IsDead($.players_lift_vehicle) && $.players_lift_vehicle.locate2D(-560.5, 788.0, 1.0, 1.0, false)) {
      break;
    }
  }
  $.players_lift_vehicle.setTempAction(TempAction.HandbrakeStraight, 1);
  if (!$.players_lift_vehicle.locate2D(-560.5, 788.0, 1.0, 1.0, false)) {
    $.players_lift_vehicle.setCoordinates(-560.5, 788.0, 96.0);
    $.players_lift_vehicle.setHeading(186.0);
  }
  await asyncWait(1000);

  await loadMissionAudio(1, 'liftcl');
  await slideLiftDoors(
    $.left_top,
    { x: -553.563, y: 788.895, z: 97.917 },
    $.right_top,
    { x: -553.563, y: 787.127, z: 97.917 },
    true
  );

  $.lift_office1.markAsNoLongerNeeded();
  $.lift_office2.markAsNoLongerNeeded();
  if (!Car.IsDead($.players_lift_vehicle)) {
    $.players_lift_vehicle.setStatus(EntityStatus.Player);
  }
  $.setting_player_upstairs = 0;
  Camera.SwitchLift(false);
  Camera.RestoreJumpcut();
  Clock.Restore();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);

  if ($.porn4_goals === 1 || $.porn4_goals === 2) {
    $.gate_blip.remove();
    $.porn4_goals = 4;
  }
  if ($.porn4_goals === 4) {
    Text.ClearPrints();
    Text.PrintNow('POR4_06', 7000, TextStyle.Middle);
    $.lift_blip.remove();
    $.lift_blip = Blip.AddForCoordOld(-562.7, 782.7, 22.4, BlipColor.Magenta, BlipDisplay.BlipOnly);
    $.lift_blip.dim(true);
    $.porn4_goals = 5;
  } else {
    $.searchlight_blip.remove();
    $.porn4_goals = 7;
  }
}

/** Spawn/despawn bottom and top office NPCs and maintain their idle states. */
function tickOfficeWorkers(): void {
  if ($.player1.locateAnyMeans3D(-568.0, 793.2, 22.0, 40.0, 40.0, 40.0, false)) {
    if ($.player1.isInArea3D(-576.9, 836.2, 15.0, -583.0, 821.6, 25.0, false) && $.create_bottom_office_workers === 0) {
      $.bottom_office1 = Char.Create(PedType.CivFemale, HFYBU, -571.5, 776.5, 21.8);
      $.bottom_office1.setHeading(355.4);
      $.bottom_office2 = Char.Create(PedType.CivFemale, WFYBU, -570.9, 779.1, 21.8);
      $.bottom_office2.setHeading(171.2);
      Game.SetCharsChatting($.bottom_office1, $.bottom_office2, 86400000);
      $.bottom_office3 = Char.Create(PedType.CivFemale, WMYBU, -574.1, 788.0, 21.8);
      $.bottom_office3.setHeading(278.0);
      $.bottom_office4 = Char.Create(PedType.CivFemale, HFYBU, -571.2, 810.6, 21.8);
      $.bottom_office4.setHeading(272.9);
      $.bottom_office5 = Char.Create(PedType.CivFemale, HFYBU, -560.8, 787.5, 21.8);
      $.bottom_office5.setHeading(278.8);
      $.bottom_office6 = Char.Create(PedType.CivFemale, WMOBU, -569.4, 810.5, 21.8);
      $.bottom_office6.setHeading(114.1);
      Game.SetCharsChatting($.bottom_office4, $.bottom_office6, 86400000);
      $.create_bottom_office_workers = 1;
    }
  } else if ($.create_bottom_office_workers === 1) {
    $.bottom_office1.delete();
    $.bottom_office2.delete();
    $.bottom_office3.delete();
    $.bottom_office4.delete();
    $.bottom_office5.delete();
    $.bottom_office6.delete();
    $.create_bottom_office_workers = 0;
  }

  if (!Char.IsDead($.bottom_office3)) {
    $.bottom_office3.setWaitState(WaitState.SitIdle, 999999);
  }
  if (!Char.IsDead($.bottom_office5)) {
    $.bottom_office5.setWaitState(WaitState.UseAtm, 999999);
  }
  if (!Char.IsDead($.bottom_office6)) {
    $.bottom_office6.setWaitState(WaitState.SitIdle, 999999);
  }
  if (!Char.IsDead($.top_office1)) {
    $.top_office1.setWaitState(WaitState.SitIdle, 999999);
  }
  if (!Char.IsDead($.top_office2)) {
    $.top_office2.setWaitState(WaitState.UseAtm, 999999);
  }
  if (!Char.IsDead($.top_office3)) {
    $.top_office3.setWaitState(WaitState.SitIdle, 999999);
  }
  if (!Char.IsDead($.top_office7)) {
    $.top_office7.setWaitState(WaitState.SitIdle, 999999);
  }

  if (!$.player1.isInArea3D(-568.6, 765.4, 90.9, -479.8, 846.2, 111.0, false) && $.create_top_office_workers === 1) {
    $.top_office1.delete();
    $.top_office2.delete();
    $.top_office3.delete();
    $.top_office4.delete();
    $.top_office5.delete();
    $.top_office6.delete();
    $.top_office7.delete();
    $.top_office8.delete();
    $.create_top_office_workers = 0;
  }
}

/** Play the spotlight rotation cutscene and Film Studio asset-acquired sequence. */
async function playSpotlightAndAssetCutscene(): Promise<void> {
  let timeOfDay: { hours: number; minutes: number }, i: number, pos: Vec3;

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  timeOfDay = Clock.GetTimeOfDay();
  if (timeOfDay.hours > 16 && timeOfDay.hours < 23) {
    Clock.SetTimeOfDay(23, 0);
  }

  World.ClearArea(-356.1, 990.1, 44.4, 1.0, true);
  $.player1.setCoordinates(-356.1, 990.1, 44.4);
  $.player1.setHeading(260.5);
  setFixedCamera({ x: -358.1, y: 991.5, z: 46.8 }, { x: -355.2, y: 990.3, z: 46.1 }, SwitchType.JumpCut);
  Cutscene.Load('GSPOT');
  Cutscene.Start();

  await asyncWait(1000);
  $.scplayer.setWaitState(WaitState.UseAtm, 1000);
  await asyncWait(2000);
  $.scplayer.clearWaitState();

  $.spotlight_shining_to_sea.delete();
  for (i = 0; i < FLICKER_OFF_DELAYS.length; i += 2) {
    await asyncWait(FLICKER_OFF_DELAYS[i]);
    $.spotlight_shining_to_sea = ScriptObject.CreateNoOffset(dts_soapytitwank_a, -324.797, 991.184, 71.708);
    await asyncWait(FLICKER_OFF_DELAYS[i + 1]);
    $.spotlight_shining_to_sea.delete();
  }
  await asyncWait(500);

  setFixedCamera({ x: -350.10, y: 991.07, z: 44.97 }, { x: -478.2, y: 969.8, z: 137.3 }, SwitchType.JumpCut);
  await asyncWait(1000);
  $.player1.setCoordinates(-342.9, 984.7, 44.8);
  while (!$.spotlight.rotate(360.0, 1.0, false)) {
    await asyncWait(0);
  }
  await asyncWait(500);

  for (i = 0; i < FLICKER_ON_DELAYS.length; i += 2) {
    $.spotlight_shining_onto_wall = ScriptObject.CreateNoOffset(dts_soapytitwank_b, -419.28, 952.886, 140.66);
    await asyncWait(FLICKER_ON_DELAYS[i]);
    $.spotlight_shining_onto_wall.delete();
    await asyncWait(FLICKER_ON_DELAYS[i + 1]);
  }
  $.spotlight_shining_onto_wall = ScriptObject.CreateNoOffset(dts_soapytitwank_b, -419.28, 952.886, 140.66);
  $.spotlight_shining_onto_wall.dontRemove();
  await asyncWait(5000);
  Cutscene.Clear();
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);

  await fadeOut(500);
  $.player1.setCoordinates(-2.8, 985.9, 10.9);
  $.porn_cash_pickup = Pickup.CreateProtection($.porncashx, $.porncashy, $.porncashz, $.porn_revenue, $.porn_revenue);
  Streaming.LoadScene(17.6, 957.6, 16.7);
  setFixedCamera({ x: 39.5, y: 940.1, z: 21.8 }, { x: 17.6, y: 957.6, z: 16.7 }, SwitchType.JumpCut);
  await fadeIn(500);

  Audio.PlayMissionPassedTune(1);
  Text.PrintBig('POR_AS1', 5000, TextStyle.BlueMiddleSmaller);
  await asyncWait(5000);

  Streaming.LoadScene(-4.0, 961.5, 9.7);
  setFixedCamera({ x: 9.2, y: 964.6, z: 12.9 }, { x: -4.0, y: 961.5, z: 9.7 }, SwitchType.JumpCut);
  Text.PrintWithNumberNow('POR_AS2', $.porn_revenue, 6000, TextStyle.Middle);
  await asyncWait(6000);

  await fadeOut(500);
  $.player1.setCoordinates(-353.0, 990.0, 44.4);
  $.player1.setHeading(102.5);
  pos = $.player1.getCoordinates();
  Streaming.LoadScene(pos.x, pos.y, pos.z);
  Camera.DoFade(500, 1);
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
}

/** Run the rooftop course, elevator sequences, and spotlight objective before 07:00. */
async function runRooftopCourse(): Promise<void> {
  let cp: RooftopCheckpoint, nextCp: RooftopCheckpoint;

  while (true) {
    await asyncWait(0);

    if (($.porn4_goals === 0 || $.porn4_goals === 2) && $.player1.locateAnyMeans3D(-487.9, 837.7, 10.0, 5.0, 5.0, 5.0, true)) {
      await playComplexIntroCutscene();
    }
    if ($.porn4_goals === 1) {
      $.bike_blip.remove();
      $.gate_blip = Blip.AddForCoord(-487.9, 837.7, 10.0);
      $.porn4_goals = 2;
    }
    if ($.porn4_goals === 3) {
      $.lift_blip = Blip.AddForCoord(-562.7, 782.7, 22.4);
      $.porn4_goals = 4;
    }
    if ($.porn4_goals === 5) {
      $.window_blip = Blip.AddForCoord(-528.2, 774.5, 98.0);
      $.porn4_goals = 6;
    }

    if ($.porn4_goals === 6) {
      if ($.watched_jump_cutscene === 0 && $.player1.locateAnyMeans3D(-528.2, 774.5, 98.0, 5.0, 5.0, 5.0, true)) {
        await playWindowJumpCutscene();
      }
      $.window_blip.remove();
      $.corona_blip.remove();
      $.corona_blip = Blip.AddForCoord(-526.2, 886.2, 70.0);
    }

    if ($.porn4_goals >= 7 && $.porn4_goals <= 24) {
      cp = ROOFTOP_CHECKPOINTS[$.porn4_goals - 7];
      if ($.player1.locateAnyMeans3D(cp.pos.x, cp.pos.y, cp.pos.z, cp.radius, cp.radius, cp.radius, true)) {
        if (cp.playSound) {
          Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
        }
        $.corona_blip.remove();
        if ($.porn4_goals < 24) {
          nextCp = ROOFTOP_CHECKPOINTS[$.porn4_goals - 6];
          $.corona_blip = Blip.AddForCoord(nextCp.pos.x, nextCp.pos.y, nextCp.pos.z);
        }
        $.porn4_goals++;
      }
    }

    if ($.porn4_goals > 16 && $.player1.isStopped() && $.ladder_down === 0) {
      await playFlipDownLadderCutscene(false);
    }
    if ($.porn4_goals > 24 && $.player1.isStopped() && $.ladder2_down === 0) {
      await playFlipDownLadderCutscene(true);
    }
    if ($.porn4_goals === 25) {
      $.searchlight_blip = Blip.AddForCoord(-358.0, 992.2, 46.3);
      $.porn4_goals = 26;
    }

    if ($.player1.isInModel(PCJ600) && $.porn4_goals === 0) {
      Text.ClearPrints();
      Text.PrintNow('POR4_03', 5000, TextStyle.Middle);
      $.porn4_goals = 1;
    }

    if ($.player1.locateAnyMeans3D(6.8, 953.5, 10.0, 80.0, 80.0, 80.0, false)) {
      if ($.create_bike_on_prawn_island === 0) {
        $.prawn_bike = Car.Create(PCJ600, -6.4, 957.1, 9.4);
        $.door_guard = Char.Create(PedType.CivMale, GDa, 0.3, 958.3, 9.9);
        $.create_bike_on_prawn_island = 1;
      }
    } else if ($.create_bike_on_prawn_island === 1) {
      $.door_guard.markAsNoLongerNeeded();
      $.prawn_bike.markAsNoLongerNeeded();
      $.create_bike_on_prawn_island = 0;
    }

    if ($.porn4_goals === 0 && $.create_bike_on_prawn_island === 1 && Car.IsDead($.prawn_bike)) {
      $.porn4_goals = 1;
    }

    if ($.player1.locateStoppedAnyMeans3D(-562.5, 782.3, 21.8, 2.0, 2.0, 2.0, true)) {
      if (!$.player1.isOnAnyBike()) {
        Text.PrintNow('POR4_07', 5000, TextStyle.Middle);
      } else if ($.player1.isSittingInAnyCar()) {
        await playElevatorCutscene();
      }
    }

    tickOfficeWorkers();

    if ($.porn4_goals === 26 && $.player1.locateStoppedOnFoot3D(-355.6, 990.8, 44.4, 1.0, 1.0, 2.0, true)) {
      await playSpotlightAndAssetCutscene();
      return;
    }

    $.time_to_fail = Clock.GetMinutesToTimeOfDay(7, 0);
    if ($.time_to_fail === 0) {
      Text.PrintNow('POR4_10', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
  }
}

async function body(): Promise<void> {
  Text.ClearThisPrint('M_FAIL');
  ONMISSION = 1;
  Stat.RegisterMissionGiven();
  await asyncWait(0);
  Text.LoadMissionText('PORN4');
  Shortcut.SetDropoffPointForMission(21.489, 966.28, 9.5, 172.7);

  $.porn4_goals = 0;
  $.create_bottom_office_workers = 0;
  $.create_top_office_workers = 0;
  $.setting_player_upstairs = 0;
  $.time_to_fail = 0;
  $.create_bike_on_prawn_island = 1;
  $.watched_jump_cutscene = 0;
  $.button_pressed = 0;
  $.jump_flag = 0;
  $.collision_counter_usj = 0;

  await playStudioIntroCutscene();
  await runRooftopCourse();

  Text.ClearPrints();
  Text.PrintWithNumberBig('M_PASS', 8000, 5000, TextStyle.Middle);
  $.player1.clearWantedLevel();
  $.player1.addScore(8000);
  $.heli1_cargen.switch(101);
  $.left_bottom.slide(-559.476, 784.807, 23.279, 0.0, 10.0, 0.0, false);
  $.right_bottom.slide(-559.476, 779.64, 23.279, 0.0, 10.0, 0.0, false);
  $.left_top.slide(-553.563, 790.595, 97.917, 0.0, 10.0, 0.0, false);
  $.right_top.slide(-553.563, 785.427, 97.917, 0.0, 10.0, 0.0, false);
  Stat.PlayerMadeProgress(1);
  Stat.RegisterMissionPassed('PORN_4');
  $.porn_contact_blip.remove();
  $.porn_contact_blip = Blip.AddShortRangeSpriteForCoord($.porncashx, $.porncashy, $.porncashz, $.the_porn_blip);
  $.counter_60_percent++;
  $.porn_asset_acquired = 1;
  $.flag_porn_mission4_passed = 1;
}

function cleanup(): void {
  ONMISSION = 0;
  $.player1.setControl(true);
  $.lift_blip?.remove();
  $.searchlight_blip?.remove();
  $.bike_blip?.remove();
  $.gate_blip?.remove();
  $.window_blip?.remove();
  $.corona_blip?.remove();
  releaseModels(HFYBU, WFYBU, WMYBU, WMOBU, PCJ600, GDa);
  $.timer_mobile_start = Clock.GetGameTimer();
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in assets/porn4.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    Text.PrintBig('M_FAIL', 5000, TextStyle.Middle);
  } finally {
    cleanup();
  }
}
