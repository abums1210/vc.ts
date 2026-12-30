import {
  Button,
  CounterDisplay,
  Facing,
  Fade,
  Interior,
  MissionAudioSlot,
  PadId,
  PedType,
  PlayerMood,
  ScriptSound,
  SwitchType,
  TextStyle,
  TimerDirection,
  WaitState,
  WeaponSlot,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  addCoordBlip,
  clearArea,
  createObjectAt,
  fadeIn,
  fadeOut,
  loadMissionAudio,
  loadModels,
  loadSpecialChars,
  locatePlayerAnyMeans,
  locatePlayerOnFoot,
  releaseModels,
  runCutscene,
  runMission,
  setFixedCamera,
  setPlayerTransform,
  spawnPed,
  unloadSpecialChars,
  vec3,
} from '../../core/index.mts';
import { $, FAIL, timed } from '../../utils';

interface GunFlashEvent {
  time: number;
  origin: Vec3;
  target: Vec3;
}

interface LaneTargetConfig {
  spawnPos: Vec3;
  speed: number;
  retractSpeed: number;
  points: number;
  retractY: number;
  startTravel: number;
  retractDir: number;
}

interface LaneTargetState {
  timerCreated: boolean;
  spawnTimerStart: number;
  filled: boolean;
  dead: boolean;
  travelDir: number;
  pos: Vec3;
  frame?: ScriptObject;
  parts: (ScriptObject | undefined)[];
  partDead: boolean[];
}

interface PopupTargetConfig {
  model: number;
  pos: Vec3;
  heading: number;
  delayMs: number;
  holdMs: number;
  extendY: number;
  retractY: number;
  dir: number;
}

interface PopupTargetState {
  timerCreated: boolean;
  spawnTimerStart: number;
  filled: boolean;
  dead: boolean;
  removed: boolean;
  holdStarted: boolean;
  holdStartTime: number;
  pos: Vec3;
  obj?: ScriptObject;
}

interface Round3TargetConfig {
  model: number;
  pos: Vec3;
  heading: number;
  axis: 'x' | 'y' | 'z';
  minVal: number;
  maxVal: number;
  speed: number;
  usesBeenOut: boolean;
}

interface Round3TargetState {
  filled: boolean;
  dead: boolean;
  travelDir: number;
  beenOut: boolean;
  pos: Vec3;
  obj?: ScriptObject;
}

const MALIBU_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 4027, key: 'BJM2_A' },
  { time: 6132, key: 'BJM2_B' },
  { time: 8289, key: 'BJM2_C' },
  { time: 9182, key: 'BJM2_D' },
  { time: 11691, key: 'BJM2_E' },
  { time: 13719, key: 'BJM2_F' },
  { time: 16291, key: 'BJM2_G' },
  { time: 18784, key: 'BJM2_N' },
  { time: 19689, key: 'BJM2_H' },
  { time: 21204, key: 'BJM2_I' },
  { time: 23822, key: 'BJM2_J' },
  { time: 24473, key: 'BJM2_K' },
  { time: 27111, key: 'BJM2_L' },
  { time: 30697, key: 'BJM2_M' },
];

const RANGE_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 12256, key: 'BJM2_2A' },
  { time: 13731, key: 'BJM2_2B' },
  { time: 15378, key: 'BJM2_2C' },
  { time: 20669, key: 'BJM2_2D' },
  { time: 24067, key: 'BJM2_2E' },
  { time: 25716, key: 'BJM2_2F' },
  { time: 27997, key: 'BJM2_2G' },
  { time: 31594, key: 'BJM2_2H' },
  { time: 34852, key: 'BJM2_2I' },
  { time: 37052, key: 'BJM2_2J' },
];

const RANGE_GUN_FLASHES: GunFlashEvent[] = [
  { time: 333, origin: vec3(-667.670, 1227.545, 11.559), target: vec3(-667.921, 1227.529, 11.568) },
  { time: 3433, origin: vec3(-667.682, 1229.793, 11.764), target: vec3(-667.921, 1229.807, 11.769) },
  { time: 11500, origin: vec3(-667.742, 1233.778, 11.661), target: vec3(-667.960, 1233.741, 11.668) },
  { time: 14800, origin: vec3(-667.788, 1264.023, 11.613), target: vec3(-667.960, 1234.055, 11.611) },
  { time: 17100, origin: vec3(-667.763, 1233.782, 11.634), target: vec3(-667.977, 1233.746, 11.665) },
  { time: 19500, origin: vec3(-667.790, 1233.966, 11.617), target: vec3(-667.992, 1234.007, 11.600) },
  { time: 24900, origin: vec3(-667.723, 1233.882, 11.510), target: vec3(-667.925, 1233.924, 11.507) },
  { time: 25633, origin: vec3(-667.621, 1233.834, 11.589), target: vec3(-667.807, 1233.785, 11.676) },
  { time: 26500, origin: vec3(-667.651, 1233.901, 11.568), target: vec3(-667.851, 1233.951, 11.575) },
  { time: 27333, origin: vec3(-667.597, 1233.878, 11.597), target: vec3(-667.792, 1233.853, 11.688) },
  { time: 28333, origin: vec3(-667.668, 1233.848, 11.601), target: vec3(-667.875, 1233.869, 11.598) },
  { time: 29266, origin: vec3(-667.597, 1233.892, 11.522), target: vec3(-667.802, 1233.843, 11.555) },
];

const RANGE_MODELS: number[] = [
  MALE01,
  tar_gun1,
  tar_gun2,
  COLT45,
  tar_frame,
  tar_downleft,
  tar_downright,
  tar_top,
  tar_upleft,
  tar_upright,
  faketarget,
];

const TARGET_PART_MODELS: number[] = [
  tar_downleft,
  tar_downright,
  tar_top,
  tar_upleft,
  tar_upright,
];

const LANE_CONFIGS: LaneTargetConfig[] = [
  { spawnPos: vec3(-673.29, 1238.52, 11.50), speed: 0.06, retractSpeed: 0.06, points: 1, retractY: 1239.00, startTravel: 0, retractDir: 1 },
  { spawnPos: vec3(-676.11, 1227.00, 11.50), speed: 0.04, retractSpeed: 0.06, points: 2, retractY: 1227.00, startTravel: 1, retractDir: -1 },
  { spawnPos: vec3(-679.04, 1238.52, 11.50), speed: 0.02, retractSpeed: 0.06, points: 3, retractY: 1239.00, startTravel: 0, retractDir: 1 },
];

const POPUP_CONFIGS: PopupTargetConfig[] = [
  { model: tar_gun1, pos: vec3(-683.07, 1269.74, 9.81), heading: 90.0, delayMs: 500, holdMs: 800, extendY: 1271.36, retractY: 1268.74, dir: 1 },
  { model: tar_gun2, pos: vec3(-683.11, 1272.55, 9.81), heading: 90.0, delayMs: 4000, holdMs: 1000, extendY: 1273.73, retractY: 1272.55, dir: 1 },
  { model: tar_gun1, pos: vec3(-683.23, 1275.01, 9.81), heading: 90.0, delayMs: 1300, holdMs: 1500, extendY: 1276.80, retractY: 1275.01, dir: 1 },
  { model: tar_gun2, pos: vec3(-683.64, 1278.10, 12.56), heading: 90.0, delayMs: 2800, holdMs: 1250, extendY: 1276.80, retractY: 1281.10, dir: -1 },
  { model: tar_gun1, pos: vec3(-683.54, 1275.25, 12.62), heading: 90.0, delayMs: 600, holdMs: 1500, extendY: 1273.87, retractY: 1275.25, dir: -1 },
  { model: tar_gun1, pos: vec3(-683.54, 1272.39, 12.62), heading: 90.0, delayMs: 2000, holdMs: 500, extendY: 1270.67, retractY: 1272.29, dir: -1 },
];

const ROUND3_CONFIGS: Round3TargetConfig[] = [
  { model: tar_gun2, pos: vec3(-674.16, 1288.23, 9.81), heading: 0.0, axis: 'x', minVal: -676.53, maxVal: -674.16, speed: 0.03, usesBeenOut: false },
  { model: tar_gun1, pos: vec3(-673.46, 1279.29, 9.81), heading: 0.0, axis: 'x', minVal: -677.95, maxVal: -673.46, speed: 0.04, usesBeenOut: false },
  { model: tar_gun1, pos: vec3(-683.23, 1281.50, 9.81), heading: 0.0, axis: 'x', minVal: -683.24, maxVal: -680.49, speed: 0.06, usesBeenOut: true },
  { model: tar_gun2, pos: vec3(-683.73, 1289.19, 9.81), heading: 0.0, axis: 'x', minVal: -683.73, maxVal: -681.59, speed: 0.05, usesBeenOut: true },
  { model: tar_gun1, pos: vec3(-678.21, 1293.04, 8.0), heading: 0.0, axis: 'z', minVal: 8.0, maxVal: 15.0, speed: 0.06, usesBeenOut: true },
  { model: tar_gun2, pos: vec3(-682.67, 1279.42, 13.0), heading: 90.0, axis: 'y', minVal: 1279.42, maxVal: 1283.70, speed: 0.05, usesBeenOut: true },
  { model: tar_gun1, pos: vec3(-673.10, 1277.80, 13.0), heading: 90.0, axis: 'y', minVal: 1277.80, maxVal: 1282.51, speed: 0.04, usesBeenOut: true },
];

const RANGE_LEAVE_POS: Vec3 = vec3(-667.8, 1210.0, 10.5);
const RANGE_LEAVE_RADIUS: Vec3 = vec3(3.0, 3.0, 3.0);

function checkRangeGuards(checkGunner1: boolean): void {
  if (Char.IsDead($.phil_bankjob2)) {
    Text.PrintNow('BJM2_11', 5000, 1);
    FAIL('mission_failed');
  }
  if (checkGunner1 && Char.IsDead($.gunner1_bankjob2)) {
    Text.PrintNow('BJM2_12', 5000, 1);
    FAIL('mission_failed');
  }
  if (locatePlayerAnyMeans($.player1, RANGE_LEAVE_POS, RANGE_LEAVE_RADIUS, false)) {
    Text.PrintNow('BJM2_22', 5000, 1);
    FAIL('mission_failed');
  }
}

async function waitRoundBriefing(keys: string[], checkGunner1: boolean): Promise<void> {
  let i: number;

  for (i = 0; i < keys.length; i++) {
    Text.PrintNow(keys[i], 8000, 1);
    TIMERA = 0;
    while (TIMERA < 5000) {
      await asyncWait(0);
      if (
        $.flag_played_bank2_before === 1 &&
        (Pad.IsButtonPressed(PadId.Pad1, Button.Cross) || Pad.IsButtonPressed(PadId.Pad1, Button.Start))
      ) {
        return;
      }
      checkRangeGuards(checkGunner1);
    }
  }
  $.flag_played_bank2_before = 1;
}

async function playRangeIntroCutscene(): Promise<void> {
  let lineIdx: number, flashIdx: number;
  let csPlayer: CutsceneObject, csPhil: CutsceneObject, csShootra: CutsceneObject, csShootrb: CutsceneObject;
  let csPhilGun1: CutsceneObject, csPhilGun2: CutsceneObject, csGun1: CutsceneObject, csGun2: CutsceneObject;
  let flash: GunFlashEvent, line: CutsceneLine;

  Cutscene.DisableShadows();
  Streaming.Switch(false);
  Streaming.LoadSpecialModel(CUTOBJ01, 'deagl');
  Streaming.LoadSpecialModel(CUTOBJ02, 'cpyth');
  Streaming.LoadScene(-661.91, 1231.87, 10.08);
  Streaming.LoadAllModelsNow();
  await loadSpecialChars([
    [1, 'CSplay'],
    [2, 'CSphil'],
    [3, 'shootra'],
    [4, 'shootrb'],
  ]);
  await loadModels(CUTOBJ01, CUTOBJ02);

  Cutscene.Load('bank_2b');
  Cutscene.SetOffset(-666.305, 1225.687, 10.031);
  Camera.SetNearClip(0.1);

  csPlayer = CutsceneObject.Create(SPECIAL01);
  csPlayer.setAnim('CSplay');
  csPhil = CutsceneObject.Create(SPECIAL02);
  csPhil.setAnim('CSphil');
  csShootra = CutsceneObject.Create(SPECIAL03);
  csShootra.setAnim('shootra');
  csShootrb = CutsceneObject.Create(SPECIAL04);
  csShootrb.setAnim('shootrb');

  csPhilGun1 = CutsceneObject.Create(CUTOBJ01);
  csPhilGun1.setAnim('deagl01');
  csPhilGun2 = CutsceneObject.Create(CUTOBJ01);
  csPhilGun2.setAnim('deagl02');
  csGun1 = CutsceneObject.Create(CUTOBJ02);
  csGun1.setAnim('cpyth01');
  csGun2 = CutsceneObject.Create(CUTOBJ02);
  csGun2.setAnim('cpyth02');

  clearArea(vec3(-666.46, 1231.72, 10.07), 1.0, true);
  setPlayerTransform($.player1, { x: -666.46, y: 1231.72, z: 10.07, heading: 84.0 });

  Camera.DoFade(2000, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  flashIdx = 0;
  $.cs_time = Cutscene.GetTime();

  while ($.cs_time < 41968) {
    while (flashIdx < RANGE_GUN_FLASHES.length && $.cs_time >= RANGE_GUN_FLASHES[flashIdx].time) {
      if (!Cutscene.WasSkipped()) {
        flash = RANGE_GUN_FLASHES[flashIdx];
        Fx.AddBigGunFlash(flash.origin.x, flash.origin.y, flash.origin.z, flash.target.x, flash.target.y, flash.target.z);
      }
      flashIdx++;
    }
    while (lineIdx < RANGE_CUTSCENE_LINES.length && $.cs_time >= RANGE_CUTSCENE_LINES[lineIdx].time) {
      line = RANGE_CUTSCENE_LINES[lineIdx];
      Text.PrintNow(line.key, 10000, 1);
      lineIdx++;
    }
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  Text.ClearPrints();
  await fadeOut(2000);
  World.SwitchRubbish(true);
  Cutscene.Clear();
  Camera.SetBehindPlayer();
  unloadSpecialChars(1, 2, 3, 4);
  releaseModels(CUTOBJ01, CUTOBJ02);
  Streaming.LoadScene(-663.95, 1231.29, 10.08);
}

function createLaneState(cfg: LaneTargetConfig): LaneTargetState {
  return {
    timerCreated: false,
    spawnTimerStart: 0,
    filled: false,
    dead: false,
    travelDir: cfg.startTravel,
    pos: vec3(cfg.spawnPos.x, cfg.spawnPos.y, cfg.spawnPos.z),
    frame: undefined,
    parts: [undefined, undefined, undefined, undefined, undefined],
    partDead: [false, false, false, false, false],
  };
}

function deleteLaneObjects(state: LaneTargetState): void {
  let i: number;

  if (state.frame) {
    state.frame.delete();
    state.frame = undefined;
  }
  for (i = 0; i < state.parts.length; i++) {
    if (state.parts[i]) {
      state.parts[i]!.delete();
      state.parts[i] = undefined;
    }
  }
}

function updateLaneTarget(cfg: LaneTargetConfig, state: LaneTargetState, gameTime: number): void {
  let i: number, allPartsDead: boolean;
  let frameCoords: Vec3;

  if (!state.timerCreated) {
    state.spawnTimerStart = gameTime;
    state.timerCreated = true;
  }
  if (gameTime - state.spawnTimerStart < 2000) {
    return;
  }

  if (!state.filled) {
    state.frame = ScriptObject.Create(tar_frame, cfg.spawnPos.x, cfg.spawnPos.y, cfg.spawnPos.z);
    state.frame.setHeading(90.0);
    for (i = 0; i < TARGET_PART_MODELS.length; i++) {
      state.parts[i] = ScriptObject.Create(TARGET_PART_MODELS[i], cfg.spawnPos.x, cfg.spawnPos.y, cfg.spawnPos.z);
      state.parts[i]!.setHeading(90.0);
      state.partDead[i] = false;
    }
    state.pos = vec3(cfg.spawnPos.x, cfg.spawnPos.y, cfg.spawnPos.z);
    state.dead = false;
    state.travelDir = cfg.startTravel;
    state.filled = true;
  }

  if (!state.filled || !state.frame) {
    return;
  }

  if (!state.dead) {
    if (!state.frame.hasBeenDamaged()) {
      frameCoords = state.frame.getCoordinates();
      state.pos = vec3(frameCoords.x, frameCoords.y, frameCoords.z);
    }
    if (state.travelDir === 0) {
      if (state.pos.y <= 1228.70) {
        state.travelDir = 1;
      } else {
        state.pos.y -= timed(cfg.speed);
      }
    } else {
      if (state.pos.y >= 1236.50) {
        state.travelDir = 0;
      } else {
        state.pos.y += timed(cfg.speed);
      }
    }

    state.frame.setCoordinates(state.pos.x, state.pos.y, state.pos.z);

    allPartsDead = true;
    for (i = 0; i < state.parts.length; i++) {
      if (!state.partDead[i] && state.parts[i]) {
        if (state.parts[i]!.hasBeenDamaged()) {
          state.parts[i]!.delete();
          state.parts[i] = undefined;
          ++$.bits_hit_bank2;
          state.partDead[i] = true;
        } else {
          state.parts[i]!.setCoordinates(state.pos.x, state.pos.y, state.pos.z);
          allPartsDead = false;
        }
      }
    }

    if (allPartsDead) {
      ++$.targets_really_hit_round1_bank1;
      $.counter_hits_scored_round1_bankjob2 += cfg.points;
      $.player_score_bankjob2 += cfg.points;
      state.timerCreated = false;
      state.dead = true;
    }
    return;
  }

  if (!state.frame.hasBeenDamaged()) {
    frameCoords = state.frame.getCoordinates();
    state.pos = vec3(frameCoords.x, frameCoords.y, frameCoords.z);
    if (
      (cfg.retractDir > 0 && state.pos.y >= cfg.retractY) ||
      (cfg.retractDir < 0 && state.pos.y <= cfg.retractY)
    ) {
      state.frame.delete();
      state.frame = undefined;
      state.filled = false;
      state.timerCreated = false;
    } else {
      state.pos.y += cfg.retractDir * timed(cfg.retractSpeed);
      state.frame.setCoordinates(state.pos.x, state.pos.y, state.pos.z);
    }
  }
}

async function runRound1(lanes: LaneTargetState[]): Promise<void> {
  let i: number, gameTime: number, timeoutArmed: boolean, audio2Ready: boolean, audioPlayed: boolean;

  $.scplayer.attachToObject($.object1_bankjob2, 0.0, -2.0, 1.0, Facing.Forward, 60.0, WeaponType.Pistol);
  $.scplayer.setCurrentWeapon(WeaponType.Unarmed);
  $.scplayer.setCurrentWeapon(WeaponType.Pistol);
  $.player1.setAmmo(WeaponType.Pistol, 100);
  $.ammo_given_round1_bankjob2 = 100;

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(2000, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    checkRangeGuards(true);
  }

  await waitRoundBriefing(
    ['BJM2_19', 'BJM2_20', 'BJM2_24', 'BJM2_25', 'BJM2_26', 'BJM2_2', 'BJM2_23'],
    true
  );

  $.player1.setControl(true);
  Text.PrintNow('BNK2_1', 5000, 1);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);

  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    checkRangeGuards(true);
  }
  Text.ClearThisPrint('BNK2_1');

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'BNK2_5' as any);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow('BNK2_2', 5000, 1);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    checkRangeGuards(true);
  }
  Text.ClearThisPrint('BNK2_2');

  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'BNK2_4' as any);
  audio2Ready = false;
  audioPlayed = false;
  timeoutArmed = false;

  Hud.DisplayTimer($.$id.timer_round1_bankjob2, TimerDirection.Down);
  Hud.DisplayNthCounterWithString($.score_to_beat_bankjob2, CounterDisplay.Number, 2, 'BJM2_18');
  Hud.DisplayNthCounterWithString($.player_score_bankjob2, CounterDisplay.Number, 1, 'BJM2_15');

  TIMERA = 0;
  $.target_moving_sound_bank2 = Sound.AddContinuous(
    -679.403,
    1232.564,
    11.105,
    ScriptSound.SoundShootingRangeTargetMovingLoop
  );

  while ($.flag_round1_finished_bankjob2 === 0) {
    await asyncWait(0);
    checkRangeGuards(false);

    if (Pad.IsButtonPressed(PadId.Pad1, Button.Square)) {
      $.flag_round1_finished_bankjob2 = 1;
    }

    if (!audio2Ready && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
      audio2Ready = true;
    }
    if (audio2Ready && !audioPlayed && TIMERA >= 60000) {
      if ($.counter_hits_scored_round1_bankjob2 >= 20) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
      } else {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      }
      audioPlayed = true;
    }

    $.player1.clearWantedLevel();
    $.ammo_round1_bankjob = $.player1.getAmmoInWeapon(WeaponType.Pistol);
    if ($.timer_round1_bankjob2 === 0 || $.ammo_round1_bankjob === 0) {
      if (!timeoutArmed) {
        TIMERA = 0;
        timeoutArmed = true;
      } else if (TIMERA > 200) {
        Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'BNK2_3' as any);
        while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
          await asyncWait(0);
          checkRangeGuards(false);
        }
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
        Text.PrintNow('BNK2_3', 5000, 1);
        $.flag_round1_done_right_bankjob2 = 1;
        $.flag_round1_finished_bankjob2 = 1;
      }
    }

    gameTime = Clock.GetGameTimer();
    for (i = 0; i < LANE_CONFIGS.length; i++) {
      updateLaneTarget(LANE_CONFIGS[i], lanes[i], gameTime);
    }
  }

  $.target_moving_sound_bank2.remove();
  if ($.flag_round1_done_right_bankjob2 === 1) {
    while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      await asyncWait(0);
      checkRangeGuards(true);
    }
  }

  Text.ClearThisPrint('BJM2_19');
  Text.ClearThisPrint('BJM2_20');
  Text.ClearThisPrint('BJM2_2');
  Text.ClearThisPrint('BNK2_3');
  $.ammo_used_round1_bankjob2 = $.ammo_given_round1_bankjob2 - $.ammo_round1_bankjob;
  $.player1.setCurrentWeapon(WeaponType.Unarmed);
  $.scplayer.detachFromCar();
  $.object1_bankjob2.delete();
  Hud.ClearTimer($.$id.timer_round1_bankjob2);
  Text.PrintWithNumberBig('BJM2_4', $.counter_hits_scored_round1_bankjob2, 3000, TextStyle.Middle);

  for (i = 0; i < lanes.length; i++) {
    deleteLaneObjects(lanes[i]);
  }
}

function createPopupState(cfg: PopupTargetConfig): PopupTargetState {
  return {
    timerCreated: false,
    spawnTimerStart: 0,
    filled: false,
    dead: false,
    removed: false,
    holdStarted: false,
    holdStartTime: 0,
    pos: vec3(cfg.pos.x, cfg.pos.y, cfg.pos.z),
    obj: undefined,
  };
}

function updatePopupTarget(cfg: PopupTargetConfig, state: PopupTargetState, gameTime: number): void {
  let cur: Vec3, reachedExtend: boolean, reachedRetract: boolean;

  if (!state.timerCreated) {
    state.spawnTimerStart = gameTime;
    state.timerCreated = true;
  }
  if (gameTime - state.spawnTimerStart < cfg.delayMs) {
    return;
  }

  if (!state.filled) {
    state.obj = createObjectAt(cfg.model, cfg.pos);
    state.obj.setHeading(cfg.heading);
    state.dead = false;
    state.removed = false;
    state.holdStarted = false;
    state.filled = true;
  }

  if (!state.filled || state.dead || state.removed || !state.obj) {
    return;
  }

  if (state.obj.hasBeenDamaged()) {
    ++$.counter_hits_scored_round2_bankjob2;
    ++$.player_score_bankjob2;
    state.obj.delete();
    state.obj = undefined;
    state.timerCreated = false;
    state.filled = false;
    state.dead = true;
    return;
  }

  cur = state.obj.getCoordinates();
  state.pos = vec3(cur.x, cur.y, cur.z);

  if (!state.holdStarted) {
    reachedExtend = cfg.dir > 0 ? state.pos.y >= cfg.extendY : state.pos.y <= cfg.extendY;
    if (!reachedExtend) {
      state.pos.y += cfg.dir * timed(0.02);
    } else {
      state.holdStartTime = gameTime;
      state.holdStarted = true;
    }
  } else if (gameTime - state.holdStartTime >= cfg.holdMs) {
    reachedRetract = cfg.dir > 0 ? state.pos.y <= cfg.retractY : state.pos.y >= cfg.retractY;
    if (!reachedRetract) {
      state.pos.y -= cfg.dir * timed(0.02);
    } else {
      state.obj.delete();
      state.obj = undefined;
      state.timerCreated = false;
      state.filled = false;
      state.removed = true;
      return;
    }
  }

  state.obj.setCoordinates(state.pos.x, state.pos.y, state.pos.z);
}

async function runRound2(popups: PopupTargetState[]): Promise<void> {
  let i: number, gameTime: number, timeoutArmed: boolean;

  Text.PrintNow('BJM2_9', 2000, 1);
  $.radar_blip_coord3_bankjob2 = addCoordBlip(vec3(-664.73, 1269.09, 9.81));

  while (!locatePlayerOnFoot($.player1, vec3(-664.73, 1269.09, 9.81), vec3(2.0, 2.0, 2.0), true)) {
    await asyncWait(0);
    checkRangeGuards(true);
  }

  $.radar_blip_coord3_bankjob2.remove();
  $.player1.setControl(false);
  if (!Char.IsDead($.gunner1_bankjob2)) {
    $.gunner1_bankjob2.markAsNoLongerNeeded();
  }
  if (!Char.IsDead($.phil_bankjob2)) {
    $.phil_bankjob2.setHeading(270.0);
  }
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  await asyncWait(500);
  checkRangeGuards(false);

  $.scplayer.attachToObject($.object2_bankjob2, 0.0, 0.0, 1.0, Facing.Forward, 60.0, WeaponType.Pistol);
  $.player1.setAmmo(WeaponType.Pistol, 50);
  $.ammo_given_round2_bankjob2 = 50;

  await waitRoundBriefing(['BJM2_19', 'BJM2_20', 'BJM2_27'], false);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'BNK2_2' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'BNK2_3' as any);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    checkRangeGuards(false);
  }

  $.player1.setControl(true);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow('BNK2_2', 4000, 1);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
    checkRangeGuards(false);
  }
  Text.ClearThisPrint('BNK2_2');

  Hud.DisplayTimer($.$id.timer_round2_bankjob2, TimerDirection.Down);
  $.target_moving_sound_bank2 = Sound.AddContinuous(
    -682.092,
    1273.931,
    10.818,
    ScriptSound.SoundShootingRangeTargetMovingLoop
  );
  timeoutArmed = false;

  while ($.round2_finished_bankjob2 === 0) {
    await asyncWait(0);
    checkRangeGuards(false);

    if (Pad.IsButtonPressed(PadId.Pad1, Button.Square)) {
      $.round2_finished_bankjob2 = 1;
    }

    gameTime = Clock.GetGameTimer();
    for (i = 0; i < POPUP_CONFIGS.length; i++) {
      updatePopupTarget(POPUP_CONFIGS[i], popups[i], gameTime);
    }

    $.player1.clearWantedLevel();
    $.ammo_round2_bankjob2 = $.player1.getAmmoInWeapon(WeaponType.Pistol);
    if ($.timer_round2_bankjob2 === 0 || $.ammo_round2_bankjob2 === 0) {
      if (!timeoutArmed) {
        TIMERA = 0;
        timeoutArmed = true;
      } else if (TIMERA > 200) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
        Text.PrintNow('BNK2_3', 5000, 1);
        $.flag_round2_done_right_bankjob2 = 1;
        $.round2_finished_bankjob2 = 1;
      }
    }
  }

  $.target_moving_sound_bank2.remove();
  if ($.flag_round2_done_right_bankjob2 === 1) {
    while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      await asyncWait(0);
      checkRangeGuards(false);
    }
  }

  Text.PrintWithNumberBig('BJM2_6', $.counter_hits_scored_round2_bankjob2, 5000, TextStyle.Middle);
  $.score_round2_bankjob2 = $.counter_hits_scored_round2_bankjob2;
  Text.ClearThisPrint('BNK2_3');
  $.ammo_used_round2_bankjob2 = $.ammo_given_round2_bankjob2 - $.ammo_round2_bankjob2;
  $.player1.setCurrentWeapon(WeaponType.Unarmed);
  $.scplayer.detachFromCar();
  $.object2_bankjob2.delete();
  $.scplayer.setCoordinates(-664.73, 1269.09, 9.81);
  Hud.ClearTimer($.$id.timer_round2_bankjob2);

  for (i = 0; i < popups.length; i++) {
    if (popups[i].obj) {
      popups[i].obj!.delete();
      popups[i].obj = undefined;
    }
  }
}

function createRound3State(cfg: Round3TargetConfig): Round3TargetState {
  return {
    filled: false,
    dead: false,
    travelDir: 0,
    beenOut: false,
    pos: vec3(cfg.pos.x, cfg.pos.y, cfg.pos.z),
    obj: undefined,
  };
}

function pickThreeDistinctSlots(): number[] {
  let picks: number[], candidate: number;

  picks = [];
  while (picks.length < 3) {
    candidate = Math.floor(Math.random() * 7);
    if (picks.indexOf(candidate) === -1) {
      picks.push(candidate);
    }
  }
  return picks;
}

function updateRound3Target(cfg: Round3TargetConfig, state: Round3TargetState): number {
  let cur: Vec3, val: number, shouldDelete: boolean;

  if (!state.filled) {
    state.obj = createObjectAt(cfg.model, cfg.pos);
    state.obj.setHeading(cfg.heading);
    state.dead = false;
    state.travelDir = 0;
    state.beenOut = false;
    state.filled = true;
  }

  if (state.dead || !state.obj) {
    return 0;
  }

  if (state.obj.hasBeenDamaged()) {
    state.obj.delete();
    state.obj = undefined;
    ++$.counter_hits_scored_round3_bankjob2;
    ++$.player_score_bankjob2;
    state.dead = true;
    return 1;
  }

  cur = state.obj.getCoordinates();
  state.pos = vec3(cur.x, cur.y, cur.z);
  val = state.pos[cfg.axis];
  shouldDelete = false;

  if (state.travelDir === 0) {
    if (val <= cfg.minVal) {
      if (cfg.usesBeenOut && state.beenOut) {
        shouldDelete = true;
      }
      state.travelDir = 1;
    } else {
      val -= timed(cfg.speed);
    }
  } else {
    if (val >= cfg.maxVal) {
      if (!cfg.usesBeenOut) {
        shouldDelete = true;
      } else {
        state.beenOut = true;
      }
      state.travelDir = 0;
    } else {
      val += timed(cfg.speed);
    }
  }

  if (shouldDelete) {
    state.obj.delete();
    state.obj = undefined;
    state.dead = true;
    return 1;
  }

  state.pos[cfg.axis] = val;
  state.obj.setCoordinates(state.pos.x, state.pos.y, state.pos.z);
  return 0;
}

async function runRound3(targets: Round3TargetState[]): Promise<void> {
  let i: number, idx: number, freeCount: number, timeoutArmed: boolean;
  let activeSlots: number[];

  Text.PrintNow('BJM2_14', 5000, 1);
  $.radar_blip_area3_bankjob2 = addCoordBlip(vec3(-677.75, 1272.03, 9.81));
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'BNK2_3' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'BNK2_2' as any);

  while (
    !locatePlayerOnFoot($.player1, vec3(-677.75, 1272.03, 9.81), vec3(2.0, 2.0, 2.0), true) ||
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
  ) {
    await asyncWait(0);
    checkRangeGuards(false);
  }

  $.radar_blip_area3_bankjob2.remove();
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  await asyncWait(500);
  checkRangeGuards(false);

  $.scplayer.attachToObject($.object3_bankjob2, 0.0, 0.0, 1.0, Facing.Forward, 50.0, WeaponType.Pistol);
  $.player1.setAmmo(WeaponType.Pistol, 30);
  $.ammo_given_round3_bankjob2 = 30;
  Text.ClearThisBigPrint('BJM2_6');

  await waitRoundBriefing(['BJM2_19', 'BJM2_20', 'BJM2_27'], false);

  $.player1.setControl(true);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow('BNK2_2', 4000, 1);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
    checkRangeGuards(false);
  }
  Text.ClearThisPrint('BNK2_2');

  TIMERB = 0;
  Hud.DisplayTimer($.$id.timer_round3_bankjob2, TimerDirection.Down);
  $.target_moving_sound_bank2 = Sound.AddContinuous(
    -670.111,
    1291.234,
    10.818,
    ScriptSound.SoundShootingRangeTargetMovingLoop
  );

  activeSlots = pickThreeDistinctSlots();
  freeCount = 0;
  timeoutArmed = false;

  while ($.round3_finished_bankjob2 === 0) {
    await asyncWait(0);
    checkRangeGuards(false);

    if (Pad.IsButtonPressed(PadId.Pad1, Button.Square)) {
      $.round3_finished_bankjob2 = 1;
    }

    if (freeCount >= 3) {
      for (i = 0; i < targets.length; i++) {
        targets[i].filled = false;
        targets[i].beenOut = false;
      }
      activeSlots = pickThreeDistinctSlots();
      freeCount = 0;
    }

    for (i = 0; i < activeSlots.length; i++) {
      idx = activeSlots[i];
      freeCount += updateRound3Target(ROUND3_CONFIGS[idx], targets[idx]);
    }

    $.player1.clearWantedLevel();
    $.ammo_round3_bankjob2 = $.player1.getAmmoInWeapon(WeaponType.Pistol);
    if ($.timer_round3_bankjob2 === 0 || $.ammo_round3_bankjob2 === 0) {
      if (!timeoutArmed) {
        TIMERA = 0;
        timeoutArmed = true;
      } else if (TIMERA > 200) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
        Text.PrintNow('BNK2_3', 5000, 1);
        $.flag_round3_done_right_bankjob2 = 1;
        $.round3_finished_bankjob2 = 1;
      }
    }
  }

  $.target_moving_sound_bank2.remove();
  if ($.flag_round3_done_right_bankjob2 === 1) {
    while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      await asyncWait(0);
      checkRangeGuards(false);
    }
  }

  Hud.ClearTimer($.$id.timer_round3_bankjob2);
  Text.ClearThisPrint('BNK2_3');
  $.ammo_used_round3_bankjob2 = $.ammo_given_round3_bankjob2 - $.ammo_round3_bankjob2;
  $.player1.setCurrentWeapon(WeaponType.Unarmed);

  for (i = 0; i < targets.length; i++) {
    if (targets[i].obj) {
      targets[i].obj!.delete();
      targets[i].obj = undefined;
    }
  }
}

async function runPostCompetitionPhilScene(): Promise<void> {
  let won: boolean;

  Camera.SetInFrontOfPlayer();
  Text.PrintWithNumberBig('BJM2_28', $.counter_hits_scored_round3_bankjob2, 4000, TextStyle.Middle);
  $.score_round3_bankjob2 = $.counter_hits_scored_round3_bankjob2;
  Hud.ClearCounter($.$id.player_score_bankjob2);
  Hud.ClearCounter($.$id.score_to_beat_bankjob2);
  await asyncWait(4000);
  checkRangeGuards(false);

  Text.ClearThisBigPrint('BJM2_6');
  Text.PrintWithNumberBig('BJM2_7', $.player_score_bankjob2, 4000, TextStyle.Middle);
  await asyncWait(4000);
  checkRangeGuards(false);
  Text.ClearThisBigPrint('BJM2_7');

  $.total_ammo_used_bankjob2 = $.ammo_used_round1_bankjob2 + $.ammo_used_round2_bankjob2;
  $.final_ammo_used_bankjob2 = $.total_ammo_used_bankjob2 + $.ammo_used_round3_bankjob2;
  $.total_hits_bankjob2 = $.bits_hit_bank2 + $.score_round2_bankjob2;
  $.final_hits_bankjob2 = $.total_hits_bankjob2 + $.score_round3_bankjob2;

  if ($.final_ammo_used_bankjob2 > 0) {
    $.percentage_hits_bankjob2 = Math.floor(($.final_hits_bankjob2 * 100) / $.final_ammo_used_bankjob2);
  } else {
    $.percentage_hits_bankjob2 = 0;
  }

  Text.PrintWithNumberBig('BJM2_3', $.percentage_hits_bankjob2, 4000, TextStyle.Middle);
  await asyncWait(4000);
  checkRangeGuards(false);
  Text.ClearThisBigPrint('BJM2_3');

  $.scplayer.detachFromCar();
  $.object3_bankjob2.delete();
  $.scplayer.setCoordinates(-677.75, 1272.03, 9.81);

  Text.PrintNow('BJM2_17', 5000, 1);
  $.radar_blip_coord4_bankjob2 = addCoordBlip(vec3(-665.99, 1234.17, 10.08));
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'BNK2_7' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'BNK2_8' as any);

  while (
    !locatePlayerOnFoot($.player1, vec3(-651.18, 1260.08, 9.82), vec3(3.0, 3.0, 6.0), false) ||
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
  ) {
    await asyncWait(0);
    checkRangeGuards(false);
  }

  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1000, Fade.Out);
  if (Char.IsDead($.phil_bankjob2)) {
    Text.PrintNow('BJM2_11', 5000, 1);
    FAIL('mission_failed');
  }
  $.phil_bankjob2.setCurrentWeapon(WeaponType.Unarmed);
  $.player1.setControl(false);

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    checkRangeGuards(false);
  }

  Text.ClearPrints();
  $.scplayer.setCurrentWeapon(WeaponType.Unarmed);
  Hud.SwitchWidescreen(true);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.scplayer = $.player1.getChar();
  $.radar_blip_coord4_bankjob2.remove();

  Streaming.LoadScene(-665.99, 1234.17, 9.08);
  $.scplayer.setIdle();
  $.scplayer.setObjNoObj();
  $.scplayer.setCoordinates(-664.58, 1233.74, 10.10);
  $.scplayer.setHeading(87.36);
  $.scplayer.setIdle();

  if (Char.IsDead($.phil_bankjob2)) {
    Text.PrintNow('BJM2_11', 5000, 1);
    FAIL('mission_failed');
  }
  $.scplayer.turnToFaceChar($.phil_bankjob2);
  $.phil_bankjob2.turnToFaceChar($.scplayer);

  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1000, Fade.In);
  setFixedCamera(vec3(-662.67, 1229.52, 10.84), vec3(-663.27, 1230.30, 11.06), SwitchType.JumpCut);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    checkRangeGuards(false);
  }

  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  Text.PrintNow('BNK2_7', 5000, 1);
  $.scplayer.setWaitState(WaitState.PlayAnimChat, 1000000);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    checkRangeGuards(false);
  }
  $.scplayer.setWaitState(WaitState.False, 1);
  Text.ClearThisPrint('BNK2_7');

  await loadMissionAudio(MissionAudioSlot.Slot1, 'BNK2_9');
  won = $.player_score_bankjob2 > $.score_to_beat_bankjob2;

  if (won) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
    Text.PrintNow('BNK2_8', 5000, 1);
    $.phil_bankjob2.setWaitState(WaitState.PlayAnimChat, 1000000);
    while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
      await asyncWait(0);
      if (Char.IsDead($.phil_bankjob2)) {
        Text.ClearThisPrint('BNK2_8');
        Text.PrintNow('BJM2_11', 5000, 1);
        FAIL('mission_failed');
      }
      if (locatePlayerAnyMeans($.player1, RANGE_LEAVE_POS, RANGE_LEAVE_RADIUS, false)) {
        Text.PrintNow('BJM2_22', 5000, 1);
        FAIL('mission_failed');
      }
    }
    Text.ClearThisPrint('BNK2_8');
  } else {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
    Text.PrintNow('BNK2_9A', 10000, 1);
    $.phil_bankjob2.setWaitState(WaitState.PlayAnimChat, 1000000);
    while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      await asyncWait(0);
      if (Char.IsDead($.phil_bankjob2)) {
        Text.ClearThisPrint('BNK2_9A');
        Text.ClearThisPrint('BNK2_9B');
        Text.PrintNow('BJM2_11', 5000, 1);
        FAIL('mission_failed');
      }
      if (locatePlayerAnyMeans($.player1, RANGE_LEAVE_POS, RANGE_LEAVE_RADIUS, false)) {
        Text.PrintNow('BJM2_22', 5000, 1);
        FAIL('mission_failed');
      }
    }
    Text.ClearThisPrint('BNK2_9A');
    Text.ClearThisPrint('BNK2_9B');
  }

  if (Char.IsDead($.phil_bankjob2)) {
    Text.PrintNow('BJM2_11', 5000, 1);
    FAIL('mission_failed');
  }
  $.phil_bankjob2.setWaitState(WaitState.False, 1);
  $.phil_bankjob2.setObjGotoCoordOnFoot(-664.41, 1228.08);
  TIMERA = 0;

  while (!$.phil_bankjob2.locateOnFoot2D(-664.41, 1228.08, 2.0, 2.0, false)) {
    await asyncWait(0);
    if (Char.IsDead($.phil_bankjob2)) {
      Text.PrintNow('BJM2_11', 5000, 1);
      FAIL('mission_failed');
    }
    if (TIMERA >= 10000) {
      $.phil_bankjob2.setCoordinates(-664.41, 1228.08, 10.08);
      break;
    }
    if (locatePlayerAnyMeans($.player1, RANGE_LEAVE_POS, RANGE_LEAVE_RADIUS, false)) {
      Text.PrintNow('BJM2_22', 5000, 1);
      FAIL('mission_failed');
    }
  }

  $.phil_bankjob2.delete();
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);

  if (!won) {
    FAIL('mission_failed');
  }

  $.flag_bankjob_mission2_passed = 1;
  World.SetCarDensityMultiplier(1.0);
  Stat.RegisterHighestScore(0, $.player_score_bankjob2);
  Stat.RegisterHighestScore(1, $.percentage_hits_bankjob2);
}

function resetBankJob2State(): void {
  $.flag_player_in_malibu = 0;
  $.timer_round1_bankjob2 = 121000;
  $.timer_round2_bankjob2 = 61000;
  $.timer_round3_bankjob2 = 61000;
  $.counter_hits_scored_round1_bankjob2 = 0;
  $.counter_hits_scored_round2_bankjob2 = 0;
  $.counter_hits_scored_round3_bankjob2 = 0;
  $.flag_round1_finished_bankjob2 = 0;
  $.round2_finished_bankjob2 = 0;
  $.round3_finished_bankjob2 = 0;
  $.flag_round1_done_right_bankjob2 = 0;
  $.flag_round2_done_right_bankjob2 = 0;
  $.flag_round3_done_right_bankjob2 = 0;
  $.ammo_round1_bankjob = 0;
  $.ammo_given_round1_bankjob2 = 0;
  $.ammo_used_round1_bankjob2 = 0;
  $.ammo_given_round2_bankjob2 = 0;
  $.ammo_used_round2_bankjob2 = 0;
  $.ammo_given_round3_bankjob2 = 0;
  $.ammo_used_round3_bankjob2 = 0;
  $.total_ammo_used_bankjob2 = 0;
  $.final_ammo_used_bankjob2 = 0;
  $.bits_hit_bank2 = 0;
  $.score_round2_bankjob2 = 0;
  $.score_round3_bankjob2 = 0;
  $.total_hits_bankjob2 = 0;
  $.final_hits_bankjob2 = 0;
  $.targets_really_hit_round1_bank1 = 0;
  $.score_to_beat_bankjob2 = 60;
  $.player_score_bankjob2 = 0;
  $.percentage_hits_bankjob2 = 0;
  $.slot4_weapon_type_bank2 = 0;
  $.slot4_ammo_bank2 = 0;
  $.slot4_model_bank2 = 0;
}

export default async function (): Promise<void> {
  let i: number;
  let lanes: LaneTargetState[], popups: PopupTargetState[], round3Targets: Round3TargetState[];
  let weaponInfo: { weaponType: number; weaponAmmo: number; weaponModel: number };

  lanes = [];
  popups = [];
  round3Targets = [];

  await runMission(
    {
      name: 'assets/bankj2.ts',
      textTable: 'BANKJ2',
      dropoff: { x: 512.591, y: -74.900, z: 9.573, heading: 189.24 },
      reward: 2000,
      passedKey: 'BANK_2',
      progress: 1,
    },
    async () => {
      resetBankJob2State();

      await runCutscene({
        name: 'bank_2a',
        areaVisible: Interior.MalibuClub,
        offset: vec3(476.972, -65.499, 8.943),
        sceneLoadPos: vec3(481.03, -64.21, 8.98),
        playerPos: { x: 493.1, y: -82.4, z: 9.8, heading: 220.0 },
        actors: [
          { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
          { slot: 2, specialId: SPECIAL02, model: 'CSken', anim: 'CSken' },
          { slot: 3, specialId: SPECIAL03, model: 'CScamj', anim: 'CScamj' },
        ],
        objects: [
          { cutObjId: CUTOBJ01, model: 'gcfan', anim: 'gcfan', loop: true },
          { cutObjId: CUTOBJ02, model: 'clchr', anim: 'clchr' },
        ],
        lines: MALIBU_CUTSCENE_LINES,
        endTime: 32758,
        fadeInMs: 2000,
        fadeOutMs: 2000,
      });

      Streaming.SetAreaVisible(Interior.MainMap);
      Text.PrintBig('BEACH3', 3000, TextStyle.BottomRight);
      World.ClearExtraColors(false);
      World.SetCarDensityMultiplier(1.0);
      $.flag_player_in_malibu = 0;
      $.player1.setMood(PlayerMood.Calm, 60000);

      Camera.SetFadingColor(0, 0, 0);
      await asyncWait(500);
      Camera.DoFade(2000, Fade.In);

      Text.PrintNow('BJM2_1', 5000, 1);
      $.radar_blip_coord2_bankjob2 = addCoordBlip(vec3(-667.85, 1211.9, 10.08));
      $.sphere_bankjob2 = Sphere.Create(-667.85, 1211.9, 10.08, 1.5);
      $.flag_player_on_bank_2 = 1;

      while (!locatePlayerOnFoot($.player1, vec3(-667.8, 1221.0, 10.5), vec3(1.5, 1.5, 3.0), true)) {
        await asyncWait(0);
        if (locatePlayerOnFoot($.player1, vec3(-667.85, 1211.9, 10.08), vec3(1.5, 1.5, 3.0), false)) {
          $.sphere_bankjob2.remove();
        }
      }

      $.sphere_bankjob2.remove();
      $.radar_blip_coord2_bankjob2.remove();
      $.player1.setControl(false);
      World.SwitchRubbish(false);
      Streaming.Switch(false);
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }

      $.breakout_timer_start = Clock.GetGameTimer();
      $.breakout_diff = 0;
      while (!$.player1.canStartMission() && $.breakout_diff < 5000) {
        await asyncWait(0);
        $.breakout_diff = Clock.GetGameTimer() - $.breakout_timer_start;
      }

      $.player1.makeSafeForCutscene();
      await playRangeIntroCutscene();

      $.flag_player_on_bank_2 = 0;
      $.player1.setMood(PlayerMood.Calm, 60000);
      $.player1.shutUp(true);

      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'BNK2_1' as any);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'BNK2_2' as any);
      await loadSpecialChars([[5, 'igphil']]);
      await loadModels(...RANGE_MODELS);
      while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
        await asyncWait(0);
      }

      $.phil_bankjob2 = spawnPed(PedType.CivMale, SPECIAL05, { x: -665.99, y: 1234.17, z: 10.08, heading: 90.0 });
      $.phil_bankjob2.clearThreatSearch();
      $.phil_bankjob2.giveWeapon(WeaponType.Pistol, 1);

      $.gunner1_bankjob2 = spawnPed(PedType.CivMale, MALE01, { x: -666.29, y: 1229.32, z: 10.08, heading: 90.0 });
      $.gunner1_bankjob2.clearThreatSearch();
      $.gunner1_bankjob2.giveWeapon(WeaponType.Pistol, 1);

      $.object1_bankjob2 = createObjectAt(faketarget, vec3(-668.42, 1231.65, 10.08), true);
      $.object1_bankjob2.setHeading(90.0);
      $.object2_bankjob2 = createObjectAt(faketarget, vec3(-664.73, 1269.09, 9.81), true);
      $.object2_bankjob2.setHeading(90.0);
      $.object3_bankjob2 = createObjectAt(faketarget, vec3(-677.75, 1272.03, 9.81), true);
      $.object3_bankjob2.setHeading(0.0);

      weaponInfo = $.scplayer.getWeaponInSlot(WeaponSlot.Slot4);
      $.slot4_weapon_type_bank2 = weaponInfo.weaponType;
      $.slot4_ammo_bank2 = weaponInfo.weaponAmmo;
      $.slot4_model_bank2 = weaponInfo.weaponModel;

      for (i = 0; i < LANE_CONFIGS.length; i++) {
        lanes.push(createLaneState(LANE_CONFIGS[i]));
      }
      for (i = 0; i < POPUP_CONFIGS.length; i++) {
        popups.push(createPopupState(POPUP_CONFIGS[i]));
      }
      for (i = 0; i < ROUND3_CONFIGS.length; i++) {
        round3Targets.push(createRound3State(ROUND3_CONFIGS[i]));
      }

      await runRound1(lanes);
      await runRound2(popups);
      await runRound3(round3Targets);
      await runPostCompetitionPhilScene();
    },
    () => {
      let idx: number;

      $.target_moving_sound_bank2.remove();
      $.phil_bankjob2.removeElegantly();

      for (idx = 0; idx < lanes.length; idx++) {
        deleteLaneObjects(lanes[idx]);
      }
      for (idx = 0; idx < popups.length; idx++) {
        if (popups[idx].obj) {
          popups[idx].obj!.delete();
          popups[idx].obj = undefined;
        }
      }
      for (idx = 0; idx < round3Targets.length; idx++) {
        if (round3Targets[idx].obj) {
          round3Targets[idx].obj!.delete();
          round3Targets[idx].obj = undefined;
        }
      }

      $.scplayer.detachFromCar();
      if ($.slot4_ammo_bank2 > 0) {
        Streaming.RequestModel($.slot4_model_bank2);
      }
      Streaming.LoadAllModelsNow();
      $.player1.giveWeapon($.slot4_weapon_type_bank2, $.slot4_ammo_bank2);
      releaseModels($.slot4_model_bank2);

      $.flag_player_on_bank_2 = 0;
      $.player1.shutUp(false);
      $.sphere_bankjob2.remove();
      $.object1_bankjob2.delete();
      $.object2_bankjob2.delete();
      $.object3_bankjob2.delete();
      $.radar_blip_coord2_bankjob2.remove();
      $.radar_blip_coord3_bankjob2.remove();
      $.radar_blip_coord4_bankjob2.remove();
      $.radar_blip_area3_bankjob2.remove();

      Hud.ClearCounter($.$id.player_score_bankjob2);
      Hud.ClearCounter($.$id.score_to_beat_bankjob2);
      Hud.ClearTimer($.$id.timer_round1_bankjob2);
      Hud.ClearTimer($.$id.timer_round2_bankjob2);
      Hud.ClearTimer($.$id.timer_round3_bankjob2);

      releaseModels(...RANGE_MODELS);
      unloadSpecialChars(5);
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
