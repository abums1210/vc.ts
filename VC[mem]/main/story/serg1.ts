import {
  Button,
  CameraMode,
  DrivingMode,
  Fade,
  Interior,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  RadarSprite,
  RadioChannel,
  SwitchType,
  TempAction,
  TextStyle,
  WaitState,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  clearArea,
  createObjectAt,
  loadModels,
  loadSpecialChars,
  releaseModels,
  runCutscene,
  runMission,
  setFixedCamera,
  spawnPed,
  spawnVehicle,
  unloadSpecialChars,
  vec3,
} from '../../core/index.mts';
import { $ } from '../../utils';
import { cloth3 } from '../ambient/pickups.ts';

const THREAT_PLAYER1 = 1;
const SERG1_DROPOFF: Transform = { x: 252.7968, y: -230.9387, z: 9.8638, heading: 333.9001 };
const SERG1_MODELS = [WMYGO, caddy, GOLFCLUB, greenwoo];

const TEX1_LINES: CutsceneLine[] = [
  { time: 1569, key: 'TEX1_A' },
  { time: 4896, key: 'TEX1_B' },
  { time: 10768, key: 'TEX1_C' },
  { time: 12947, key: 'TEX1_D' },
  { time: 13927, key: 'TEX1_E' },
  { time: 16556, key: 'TEX1_F' },
  { time: 20072, key: 'TEX1_G' },
  { time: 24493, key: 'TEX1_H' },
  { time: 25569, key: 'TEX1_I' },
  { time: 28462, key: 'TEX1_J' },
  { time: 31069, key: 'TEX1_K' },
  { time: 32859, key: 'TEX1_L' },
  { time: 36053, key: 'TEX1_M' },
  { time: 40174, key: 'TEX1_N' },
  { time: 42460, key: 'TEX1_O' },
];

interface BodyguardSpec {
  specialId: number;
  pos: Vec3;
  heading: number;
}

const BODYGUARD_SPECS: readonly BodyguardSpec[] = [
  { specialId: SPECIAL01, pos: vec3(80.339, 579.956, 17.442), heading: 319.5175 },
  { specialId: SPECIAL02, pos: vec3(78.689, 582.528, 17.39414), heading: 308.28 },
  { specialId: SPECIAL01, pos: vec3(85.716, 572.613, 17.574642), heading: 304.955 },
  { specialId: SPECIAL02, pos: vec3(74.674, 597.314, 17.574642), heading: 238.371 },
];

const GOLFCART_SPAWNS: readonly Transform[] = [
  { x: 93.72506, y: 563.45, z: 13.175, heading: 304.078 },
  { x: 95.591, y: 561.284, z: 13.133, heading: 308.83 },
  { x: 98.84, y: 557.794, z: 13.04, heading: 308.439 },
  { x: 95.518, y: 573.821, z: 13.087, heading: 17.252 },
];

interface ClothesPickupRestore {
  pos: Vec3;
  clothesId: number;
  isCreated: () => boolean;
  setPickup: (p: Pickup) => void;
}

const CLOTHES_PICKUP_RESTORES: readonly ClothesPickupRestore[] = [
  { pos: vec3(-384.5, -591.9, 25.3), clothesId: 1, isCreated: () => $.mansion_clothes_created === 1, setPickup: (p) => { $.mansion_clothes = p; } },
  { pos: vec3(226.4, -1265.6, 20.1), clothesId: 1, isCreated: () => $.hotel_clothes_created === 1, setPickup: (p) => { $.clothes_pickup1 = p; } },
  { pos: vec3(-820.2, 1364.1, 66.4), clothesId: 1, isCreated: () => $.safehouse_created2 === 1, setPickup: (p) => { $.safehouse_clothes2 = p; } },
  { pos: vec3(97.5, -1133.6, 10.4), clothesId: 2, isCreated: () => $.clothes2_created === 1, setPickup: (p) => { $.clothes_pickup2 = p; } },
  { pos: vec3(364.2, 1086.1, 19.0), clothesId: 3, isCreated: () => $.clothes3_created === 1, setPickup: (p) => { $.clothes_pickup3 = p; } },
  { pos: vec3(106.5, 253.0, 21.7), clothesId: 4, isCreated: () => $.clothes4_created === 1 && $.flag_sergio_mission1_passed !== 1, setPickup: (p) => { $.clothes_pickup4 = p; } },
  { pos: vec3(-1024.5, -433.9, 10.9), clothesId: 5, isCreated: () => $.clothes5_created === 1, setPickup: (p) => { $.clothes_pickup5 = p; } },
  { pos: vec3(405.7, -485.6, 12.3), clothesId: 6, isCreated: () => $.clothes6_created === 1, setPickup: (p) => { $.clothes_pickup6 = p; } },
  { pos: vec3(414.3, 1042.0, 25.4), clothesId: 8, isCreated: () => $.clothes7_created === 1, setPickup: (p) => { $.clothes_pickup7 = p; } },
  { pos: vec3(158.3, -1275.9, 10.6), clothesId: 9, isCreated: () => $.clothes8_created === 1, setPickup: (p) => { $.clothes_pickup8 = p; } },
  { pos: vec3(-917.4, 885.1, 11.0), clothesId: 10, isCreated: () => $.clothes9_created === 1, setPickup: (p) => { $.clothes_pickup9 = p; } },
  { pos: vec3(465.3, -57.4, 15.7), clothesId: 7, isCreated: () => $.clothes13_created === 1, setPickup: (p) => { $.clothes_pickup13 = p; } },
];

async function playAveryLimoArrival(): Promise<void> {
  let pos: Vec3;

  clearArea(vec3(299.0, -205.0, 10.5), 5.0);
  clearArea(vec3(305.0, -219.5, 10.5), 10.0);
  $.player1.setCoordinates(299.0, -205.0, 10.5);
  $.player1.setHeading(230.0);
  setFixedCamera(vec3(297.0, -204.7, 13.0), vec3(318.5, -219.23, 22.4));
  Streaming.LoadScene(270.0, -218.0, 13.4);
  await loadModels(stretch);

  clearArea(vec3(306.9, -241.65, 12.3), 15.0);
  $.scripted_cut_limo = spawnVehicle(stretch, { x: 306.9, y: -241.65, z: 12.3, heading: 0.0 });
  $.scripted_cut_limo.changeColor(0, 0);

  Camera.DoFade(1500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  if (!Car.IsDead($.scripted_cut_limo)) {
    $.scripted_cut_limo.setForwardSpeed(15.0);
    $.scripted_cut_limo.setTempAction(TempAction.GoForward, 8000);
  }
  TIMERA = 0;
  while (TIMERA < 1000) {
    await asyncWait(0);
  }
  if (!Car.IsDead($.scripted_cut_limo)) {
    Camera.PointAtCar($.scripted_cut_limo, CameraMode.Fixed, SwitchType.Interpolation);
  }
  TIMERA = 0;
  while (TIMERA < 3000) {
    await asyncWait(0);
  }
  if (!Car.IsDead($.scripted_cut_limo)) {
    pos = $.scripted_cut_limo.getCoordinates();
    $.vect_x = pos.x;
    $.vect_y = pos.y;
    $.vect_z = pos.z;
    $.scplayer.setObjGotoCoordOnFoot($.vect_x, $.vect_y);
  }
  Camera.DoFade(1500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  $.scripted_cut_limo.delete();
  releaseModels(stretch);
  Camera.Restore();
  $.scplayer.setObjNoObj();
  $.scplayer.setIdle();
  TIMERA = 0;
}

function removeWorldClothesPickups(): void {
  $.mansion_clothes.remove();
  $.safehouse_clothes2.remove();
  $.clothes_pickup1.remove();
  $.clothes_pickup2.remove();
  $.clothes_pickup3.remove();
  $.clothes_pickup4.remove();
  $.clothes_pickup5.remove();
  $.clothes_pickup6.remove();
  $.clothes_pickup7.remove();
  $.clothes_pickup8.remove();
  $.clothes_pickup9.remove();
  $.clothes_pickup13.remove();
}

async function runGolfClothesChange(): Promise<void> {
  $.clothesblip.remove();
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  setFixedCamera(vec3(322.194458, 201.577209, 14.570996), vec3(322.922852, 202.13298, 14.170328));
  $.scplayer.setObjGotoCoordOnFoot(328.338348, 206.056854);
  await asyncWait(1300);

  Camera.DoFade(1500, Fade.Out);
  await asyncWait(1500);

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress('player4');
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
  }

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'TEX1_3' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'TEX1_4' as any);
  while (
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
  ) {
    await asyncWait(0);
  }

  clearArea(vec3(325.247864, 283.699646, 1.0), 1.0, false);
  clearArea(vec3(324.861084, 203.391327, 1.0), 1.0, false);
  World.ClearAreaOfChars(316.5, 207.966, 9.23, 335.827728, 190.550858, 11.3988);
  $.scplayer.setObjNoObj();
  $.player1.setCoordinates(325.926544, 204.200043, 10.398813);
  $.player1.setHeading(128.112198);
  $.player1.setCurrentWeapon(WeaponType.Unarmed);

  Camera.DoFade(1500, Fade.In);
  setFixedCamera(vec3(324.861084, 203.391327, 11.268425), vec3(325.552673, 203.925049, 10.781707));
  await asyncWait(1000);
  Camera.SetInterpolationParameters(5.0, 3000);
  Camera.SetFixedPosition(324.861, 203.391327, 11.268425, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(325.5336, 203.910339, 11.795979, SwitchType.Interpolation);

  TIMERB = 0;
  while (TIMERB <= 5000) {
    await asyncWait(0);
    if (TIMERB > 450 && $.niceaudio_s1 === 0) {
      Text.PrintNow('TEX1_7', 5000, TextStyle.BottomRight);
      if ($.playingaudiostate1_s1 === 0) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
        $.playingaudiostate1_s1 = 1;
      } else if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
        $.playingaudiostate1_s1 = 0;
        Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
        $.playingaudio1_s1 = 1;
        $.niceaudio_s1 = 1;
      }
    }

    if ($.niceaudio_s1 === 1 && $.isnotme_s1 === 0) {
      Audio.SetMissionAudioPosition(MissionAudioSlot.Slot1, 311.06, 218.27, 11.74);
      Text.PrintNow('TEX1_6', 5000, TextStyle.BottomRight);
      if ($.playingaudiostate2_s1 === 0) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
        $.playingaudiostate2_s1 = 1;
      } else if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
        $.playingaudiostate2_s1 = 0;
        Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
        $.playingaudio2_s1 = 1;
        $.isnotme_s1 = 1;
      }
    }

    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      break;
    }
  }

  if (!$.player1.isWantedLevelGreater(2)) {
    $.player1.clearWantedLevel();
  }
  $.scplayer.setObjNoObj();
  Text.ClearSmallPrints();
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  $.has_player_been_to_clothes_shop = 2;
}

function createGolfBodyguard(spec: BodyguardSpec): Char {
  let guard: Char;

  guard = Char.Create(PedType.Special, spec.specialId, spec.pos.x, spec.pos.y, spec.pos.z);
  guard.giveWeapon(WeaponType.GolfClub, 3000);
  guard.setOnlyDamagedByPlayer(true);
  guard.setHealth(250);
  guard.setHeading(spec.heading);
  return guard;
}

function createGolfCart(t: Transform): Car {
  let cart: Car;

  cart = spawnVehicle(caddy, t);
  cart.setIdle();
  return cart;
}

async function runGolfClubIntro(): Promise<void> {
  let skipped = false;

  Camera.DoFade(1000, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  Game.SetWantedMultiplier(0.1);
  $.player1.alterWantedLevel(0);

  $.bodyguard1_s1 = createGolfBodyguard(BODYGUARD_SPECS[0]);
  $.bodyguard2_s1 = createGolfBodyguard(BODYGUARD_SPECS[1]);
  $.bodyguard3_s1 = createGolfBodyguard(BODYGUARD_SPECS[2]);
  $.bodyguard4_s1 = createGolfBodyguard(BODYGUARD_SPECS[3]);

  $.golfped_target = Char.Create(PedType.CivMale, WMYGO, $.golfped_targetx, $.golfped_targety, $.golfped_targetz);
  $.golfped_target.giveWeapon(WeaponType.GolfClub, 3000);
  $.golfped_target.clearThreatSearch();
  $.golfped_target.setHealth(250);
  $.golfped_target.setOnlyDamagedByPlayer(true);
  $.golfped_target_blip = Blip.AddForChar($.golfped_target);
  $.golfped_target.setHeading(56.6491);

  $.golfcart1_s1 = createGolfCart(GOLFCART_SPAWNS[0]);
  $.golfcart2_s1 = createGolfCart(GOLFCART_SPAWNS[1]);
  $.golfcart3_s1 = createGolfCart(GOLFCART_SPAWNS[2]);
  $.golfcart4_s1 = createGolfCart(GOLFCART_SPAWNS[3]);

  $.bodyguard_golfcart = Car.Create(caddy, $.bodyguard_golfcartx, $.bodyguard_golfcarty, $.bodyguard_golfcartz);
  $.bodyguard5_s1 = Char.CreateInsideCar($.bodyguard_golfcart, PedType.Special, SPECIAL01);
  $.bodyguard5_s1.setPersonality(PedStat.ToughGuy);
  $.bodyguard_golfcart.setIdle();
  $.bodyguard_golfcart.setHeading($.bodyguard_golfcart_heading);
  $.caddy2_s1 = Car.Create(caddy, 96.9997, 301.46, 19.448);

  Streaming.LoadScene(109.957672, 573.540283, 16.592073);
  await asyncWait(500);
  Camera.DoFade(1000, Fade.In);
  setFixedCamera(vec3(108.709763, 563.467224, 16.374695), vec3(107.773109, 563.7945507, 16.250055));

  TIMERA = 0;
  while (TIMERA < 3000) {
    await asyncWait(0);
    Text.PrintNow('TEX1_0', 10000, TextStyle.BottomRight);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross) && TIMERA > 1000) {
      skipped = true;
      break;
    }
  }

  if (!skipped) {
    setFixedCamera(vec3(82.77916, 583.353394, 18.749277), vec3(81.941216, 582.814148, 18.665253));
    TIMERA = 0;
    if (!Char.IsDead($.golfped_target)) {
      $.golfped_target.setWaitState(WaitState.GroundAttack, -1);
    }
    while (TIMERA < 2500) {
      await asyncWait(0);
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        break;
      }
    }
  }

  clearArea(vec3(100.1102, 254.2736, 20.7242), 1.0, false);
  Text.ClearThisPrint('TEX1_0');
  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  if (!Char.IsDead($.golfped_target)) {
    $.golfped_target.setWaitState(WaitState.False, 100);
  }
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  $.player_is_at_golf_club = 2;
}

function updateAudioStage(char: Char, stage: number, audioFile: string, textKey: string, nextLine: number): void {
  if (!Char.IsDead(char)) {
    if ($.playingaudiostate_s1 === 0) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, audioFile as any);
      $.playingaudiostate_s1 = 1;
    } else if ($.playingaudiostate_s1 === 1 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      Text.PrintNow(textKey, 5000, TextStyle.Middle);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      $.playingaudiostate_s1 = 3;
    } else if ($.playingaudiostate_s1 === 3 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      $.playingaudiostate_s1 = 0;
      $.playingaudio_s1 = 0;
      Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
      Text.ClearThisPrint(textKey);
      $.target_said_first_line = nextLine;
    }
  } else if ($.playingaudio_s1 === stage) {
    $.playingaudiostate_s1 = 0;
    $.playingaudio_s1 = 0;
    Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
    Text.ClearThisPrint(textKey);
    $.target_said_first_line = nextLine;
  }
}

function updateBodyguardAudio(): void {
  if ($.player_is_at_golf_club !== 2) {
    return;
  }
  if (!Char.IsDead($.bodyguard1_s1) && $.playingaudio_s1 === 0) {
    if ($.target_said_first_line === 1) {
      $.playingaudio_s1 = 2;
      $.playingaudiostate_s1 = 0;
    } else if ($.target_said_first_line === 2) {
      $.playingaudio_s1 = 3;
      $.playingaudiostate_s1 = 0;
    }
  }
  if ($.playingaudio_s1 === 2) {
    updateAudioStage($.bodyguard1_s1, 2, 'TEX1_5', 'TEX1_9', 2);
  } else if ($.playingaudio_s1 === 3) {
    updateAudioStage($.bodyguard1_s1, 3, 'TEX1_6', 'TEX1_10', 3);
  }
}

function pickACar(): void {
  let carts: Car[];
  let i: number;
  let cart: Car;
  let targetPos: Vec3;
  let cartPos: Vec3;
  let dx: number;
  let dy: number;
  let distSq: number;

  if (Char.IsDead($.golfped_target)) {
    return;
  }

  $.shortest_dist_s1 = 99999.9;
  $.newcar_s1 = -1 as any;
  targetPos = $.golfped_target.getCoordinates();
  carts = [$.golfcart1_s1, $.golfcart2_s1, $.golfcart3_s1, $.golfcart4_s1];

  for (i = 0; i < carts.length; i++) {
    cart = carts[i];
    if (
      !Car.IsDead(cart) &&
      !cart.isInWater() &&
      cart.getDriver() === (-1 as any) &&
      $.golfped_target.locateOnFootCar2D(cart, 35.0, 35.0, false)
    ) {
      cartPos = cart.getCoordinates();
      dx = cartPos.x - targetPos.x;
      dy = cartPos.y - targetPos.y;
      distSq = dx * dx + dy * dy;
      if (distSq < $.shortest_dist_s1) {
        $.shortest_dist_s1 = distSq;
        $.newcar_s1 = cart;
      }
    }
  }

  if ($.newcar_s1 === (-1 as any) || $.no_of_times_picked_a_new_car > 3) {
    $.golfped_target.setObjNoObj();
    $.golfped_target.followPath($.golf_x, $.golf_y, $.golf_z, 15.0, 1);
    $.golfped_target.setRunning(true);
    $.target_state = 4;
    TIMERB = 0;
  } else {
    $.golfped_target.setObjEnterCarAsDriver($.newcar_s1);
    $.golfped_target.setRunning(true);
    $.target_state = 1;
    $.no_of_times_picked_a_new_car++;
  }
}

function updateBodyguardAggro(): void {
  let guards: Char[];
  let flags: number[];
  let ranges: number[];
  let i: number;
  let guard: Char;
  let otherDead: boolean;

  guards = [$.bodyguard1_s1, $.bodyguard2_s1, $.bodyguard3_s1, $.bodyguard4_s1];
  flags = [$.bodyguard1_attack, $.bodyguard2_attack, $.bodyguard3_attack, $.bodyguard4_attack];
  ranges = [10.0, 10.0, 5.0, 5.0];

  for (i = 0; i < guards.length; i++) {
    guard = guards[i];
    if (flags[i] !== 0 || Char.IsDead(guard)) {
      continue;
    }
    otherDead =
      (i !== 0 && Char.IsDead($.bodyguard1_s1)) ||
      (i !== 1 && Char.IsDead($.bodyguard2_s1)) ||
      (i !== 2 && Char.IsDead($.bodyguard3_s1)) ||
      (i !== 3 && Char.IsDead($.bodyguard4_s1));
    if (
      $.player1.locateAnyMeansChar3D(guard, ranges[i], ranges[i], 0.6, false) ||
      $.bodyguard_has_seen_player === 1 ||
      otherDead
    ) {
      guard.setWaitState(WaitState.False, 0);
      guard.setPersonality(PedStat.ToughGuy);
      guard.setThreatSearch(THREAT_PLAYER1);
      guard.setObjKillPlayerOnFoot($.player1);
      if (i >= 2) {
        $.bodyguard_has_seen_player = 1;
      }
      flags[i] = 1;
    }
  }

  $.bodyguard1_attack = flags[0];
  $.bodyguard2_attack = flags[1];
  $.bodyguard3_attack = flags[2];
  $.bodyguard4_attack = flags[3];

  if (
    $.player_is_at_golf_club === 2 &&
    $.player1.isInAngledArea2D(64.8222, 613.6588, 96.7488, 550.3496, 20.0, false) &&
    $.player1.isShooting() &&
    $.player_is_shooting_a1 === 0
  ) {
    $.bodyguard_has_seen_player = 1;
    $.player_is_shooting_a1 = 1;
  }

  if (
    $.bodyguard5_flag === 0 &&
    !Char.IsDead($.golfped_target) &&
    !Char.IsDead($.bodyguard5_s1) &&
    !Car.IsDead($.bodyguard_golfcart)
  ) {
    if ($.bodyguard5_s1.isInCar($.bodyguard_golfcart)) {
      if (
        !$.bodyguard5_s1.locateAnyMeansChar3D($.golfped_target, 30.0, 30.0, 30.0, false) &&
        ($.player1.locateAnyMeansChar3D($.bodyguard5_s1, 25.0, 25.0, 6.0, false) ||
          $.bodyguard_has_seen_player === 1 ||
          !$.bodyguard5_s1.locateAnyMeans2D($.bodyguard_golfcartx, $.bodyguard_golfcarty, 1.5, 1.5, false))
      ) {
        $.bodyguard_golfcart.setCruiseSpeed(24.0);
        $.bodyguard_golfcart.setMission(2);
        $.bodyguard5_flag = 1;
        $.bodyguard_has_seen_player = 1;
      }
    } else {
      $.bodyguard5_s1.setObjKillPlayerOnFoot($.player1);
      $.bodyguard5_flag = 1;
      $.bodyguard_has_seen_player = 1;
    }
  }

  if ($.bodyguard5_flag === 1 && !Char.IsDead($.bodyguard5_s1)) {
    if ($.bodyguard5_s1.locateInCar2D(96.0986, 265.837, 35.0, 35.0, false)) {
      $.bodyguard5_s1.setObjLeaveAnyCar();
    }
    if (!$.bodyguard5_s1.isInAnyCar()) {
      $.bodyguard5_s1.setObjKillPlayerOnFoot($.player1);
      $.bodyguard5_flag = 2;
    }
  }
}

function updateTargetEscape(): void {
  if (!Char.IsDead($.golfped_target) && $.player_is_at_golf_club === 2) {
    if (
      $.char_has_seen_player === 0 &&
      ($.player1.locateAnyMeansChar3D($.golfped_target, 9.5, 9.5, 1.0, false) || $.bodyguard_has_seen_player === 1)
    ) {
      $.golfped_target.setWaitState(WaitState.False, 100);
      $.golfped_target.setObjRunToCoord(86.645, 584.7784);
      $.playingaudio_s1 = 1;
      $.char_has_seen_player = 1;
      $.bodyguard_has_seen_player = 1;
      TIMERB = 0;
      TIMERA = 0;
    }

    if ($.playingaudio_s1 === 1) {
      updateAudioStage($.golfped_target, 1, 'TEX1_1', 'TEX1_3', 1);
    }

    if (
      $.char_has_seen_player === 1 &&
      $.golfped_target.locateOnFoot3D(86.645, 584.7784, 13.3303, 7.0, 7.0, 2.0, false)
    ) {
      $.char_has_seen_player = 2;
      pickACar();
    }

    if ($.char_has_seen_player === 2) {
      if ($.target_state === 1) {
        if ($.golfped_target.isOnFoot()) {
          pickACar();
        } else if (!Car.IsDead($.newcar_s1)) {
          if ($.golfped_target.isSittingInCar($.newcar_s1)) {
            $.newcar_s1.setCruiseSpeed(22.0);
            $.newcar_s1.setDrivingStyle(DrivingMode.AvoidCars);
            $.newcar_s1.wanderRandomly();
            TIMERA = 0;
            $.target_state = 3;
          } else if (
            !$.golfped_target.locateOnFootCar2D($.newcar_s1, 35.0, 35.0, false) ||
            ($.player1.isInCar($.newcar_s1) && !$.golfped_target.locateOnFootCar2D($.newcar_s1, 5.0, 5.0, false))
          ) {
            pickACar();
          }
        }
      }

      if ($.target_state === 3 && !Car.IsDead($.newcar_s1) && !$.golfped_target.isInCar($.newcar_s1)) {
        pickACar();
      }
      if ($.target_state === 4 && TIMERB > 1000) {
        $.golfped_target.followPath($.golf_x, $.golf_y, $.golf_z, 2.0, 1);
        TIMERB = 0;
      }
      if ($.target_state === 4 && $.golfped_target.locateAnyMeans2D(96.0986, 265.837, 27.0, 27.0, false)) {
        $.target_state = 5;
      }
      if (
        $.target_state === 3 &&
        TIMERA > 75000 &&
        !Car.IsDead($.newcar_s1) &&
        $.golfped_target.isSittingInCar($.newcar_s1)
      ) {
        $.newcar_s1.gotoCoordinates(88.973, 280.343994, 21.395437);
      }
      if ($.target_state === 3 && $.golfped_target.locateAnyMeans2D(96.0986, 265.837, 27.0, 27.0, false)) {
        if ($.golfped_target.isInAnyCar()) {
          $.golfped_target.setObjLeaveAnyCar();
          $.golfped_target.setRunning(true);
          $.target_state = 5;
        }
      }
      if ($.target_state === 5) {
        if (!$.golfped_target.isInAnyCar() && TIMERA > 1000) {
          $.golfped_target.followPath($.escapex_s1, $.escapey_s1, $.escapez_s1, 1.0, 1);
          TIMERA = 0;
        }
        if ($.startsecgolf === 0) {
          if (!Char.IsDead($.security_bloke1)) {
            $.security_bloke1.setHealth(89);
          }
          if (!Char.IsDead($.security_bloke2)) {
            $.security_bloke2.setHealth(89);
          }
          $.startsecgolf = 1;
        }
      }
    }
  }

  if ($.create_escape_car === 0 && $.char_has_seen_player > 0) {
    clearArea(vec3(102.908, 246.514, 21.6), 3.0, false);
    $.golfdriver_car_s1 = spawnVehicle(greenwoo, { x: 102.111, y: 248.316, z: 21.5, heading: 290.299 });
    $.golfdriver_s1 = Char.CreateInsideCar($.golfdriver_car_s1, PedType.Special, SPECIAL02);
    $.golfdriver_s1.setPersonality(PedStat.ToughGuy);
    $.golfdriver_car_s1.setIdle();
    $.golfdriver_car_s1.setOnlyDamagedByPlayer(true);
    $.create_escape_car = 1;
  }

  if ($.target_state === 5 && !Char.IsDead($.golfped_target)) {
    if (
      !Car.IsDead($.golfdriver_car_s1) &&
      $.golfped_target.locateOnFoot2D($.escapex_s1, $.escapey_s1, 5.0, 5.0, false)
    ) {
      if ($.golfped_target.locateAnyMeansCar2D($.golfdriver_car_s1, 20.0, 20.0, false)) {
        if (!Char.IsDead($.golfdriver_s1) && $.golfdriver_s1.isSittingInCar($.golfdriver_car_s1)) {
          $.golfped_target.setObjEnterCarAsPassenger($.golfdriver_car_s1);
          $.golfped_in_car_as_passenger = 1;
        } else {
          $.golfped_in_car_as_driver = 1;
        }
      } else {
        $.golfped_target.setObjFleePlayerOnFootAlways($.player1);
      }
      $.target_state = 6;
    } else if (Car.IsDead($.golfdriver_car_s1) && $.golfped_target.locateOnFoot2D($.escapex_s1, $.escapey_s1, 5.0, 5.0, false)) {
      $.golfped_target.setObjFleePlayerOnFootAlways($.player1);
      $.target_state = 6;
    }
  }

  if ($.golfped_in_car_as_passenger === 1 && !Char.IsDead($.golfped_target)) {
    if ($.got_out_of_car_flag_s1_pass === 0 && !Car.IsDead($.golfdriver_car_s1)) {
      if (
        !$.player1.isInCar($.golfdriver_car_s1) &&
        !Char.IsDead($.golfdriver_s1) &&
        $.golfdriver_s1.isSittingInCar($.golfdriver_car_s1) &&
        $.golfped_target.isSittingInCar($.golfdriver_car_s1)
      ) {
        $.golfdriver_car_s1.setCruiseSpeed(26.5);
        $.golfdriver_car_s1.setDrivingStyle(DrivingMode.AvoidCars);
        $.golfdriver_car_s1.gotoCoordinates(18.47, -1420.258, 10.318);
        $.got_out_of_car_flag_s1_pass = 1;
      } else if ($.player1.isInCar($.golfdriver_car_s1)) {
        $.golfped_target.setObjFleePlayerOnFootAlways($.player1);
      }
    }
    if (
      ($.got_out_of_car_flag_s1_pass === 1 || $.got_out_of_car_flag_s1_pass === 2) &&
      !$.golfped_target.isInAnyCar()
    ) {
      $.golfped_target.setObjFleePlayerOnFootAlways($.player1);
    }
    if (
      $.got_out_of_car_flag_s1_pass === 1 &&
      !Car.IsDead($.golfdriver_car_s1) &&
      !Char.IsDead($.golfdriver_s1) &&
      $.golfdriver_s1.isSittingInCar($.golfdriver_car_s1) &&
      $.golfped_target.isSittingInCar($.golfdriver_car_s1) &&
      $.golfdriver_car_s1.locate2D(18.47, -1420.258, 15.0, 15.0, false)
    ) {
      $.golfdriver_car_s1.wanderRandomly();
      $.got_out_of_car_flag_s1_pass = 2;
    }
  }

  if ($.golfped_in_car_as_driver === 1 && !Char.IsDead($.golfped_target)) {
    if ($.got_out_of_car_flag_s1_dr === 0 && !$.golfped_target.isInAnyCar()) {
      if (!Car.IsDead($.golfdriver_car_s1) && !$.player1.isInCar($.golfdriver_car_s1)) {
        $.golfped_target.setObjEnterCarAsDriver($.golfdriver_car_s1);
        $.golfped_target.setRunning(true);
        $.got_out_of_car_flag_s1_dr = 1;
      } else {
        $.golfped_target.setObjFleePlayerOnFootAlways($.player1);
      }
    }
    if ($.got_out_of_car_flag_s1_dr === 1 && !Car.IsDead($.golfdriver_car_s1)) {
      if ($.golfped_target.isInCar($.golfdriver_car_s1)) {
        $.golfdriver_car_s1.setCruiseSpeed(24.0);
        $.golfdriver_car_s1.setDrivingStyle(DrivingMode.AvoidCars);
        $.golfdriver_car_s1.gotoCoordinates(18.47, -1420.258, 10.318);
        $.got_out_of_car_flag_s1_dr = 2;
      } else {
        $.golfped_target.setObjFleePlayerOnFootAlways($.player1);
      }
    }
    if (
      $.got_out_of_car_flag_s1_dr === 2 &&
      !Car.IsDead($.golfdriver_car_s1) &&
      $.golfped_target.isSittingInCar($.golfdriver_car_s1) &&
      $.golfdriver_car_s1.locate2D(18.47, -1420.258, 15.0, 15.0, false)
    ) {
      $.golfdriver_car_s1.wanderRandomly();
      $.got_out_of_car_flag_s1_dr = 3;
    }
    if (
      ($.got_out_of_car_flag_s1_dr === 2 || $.got_out_of_car_flag_s1_dr === 3) &&
      !$.golfped_target.isInAnyCar()
    ) {
      $.golfped_target.setObjFleePlayerOnFootAlways($.player1);
    }
  }

  if (!Char.IsDead($.golfdriver_s1) && !$.golfdriver_s1.isInAnyCar()) {
    $.golfdriver_s1.setObjKillPlayerAnyMeans($.player1);
    $.golfdriver_s1.setRunning(true);
  }
}

async function serg1Body(): Promise<void> {
  await asyncWait(500);

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress('player');
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
  }

  $.has_player_been_to_clothes_shop = 0;
  $.player_is_at_golf_club = 0;
  $.target_in_caddy = 0;
  $.char_is_in_car = 5;
  $.char_is_in_carbg3 = 5;
  $.golfped_targetcheck = 0;
  $.bodyguard3_check = 0;
  $.char_is_in_carbg2 = 5;
  $.bg_is_in_car = 0;
  $.char_outside_golf_club = 0;
  $.char_has_not_been_told = 0;
  $.bodyguard_has_seen_player = 0;
  $.got_out_of_car_flag_s1_dr = 0;
  $.no_of_times_picked_a_new_car = 0;
  $.target_state = 0;
  $.char_has_seen_player = 0;
  $.keep_compiler_happy = 0;
  $.got_out_of_car_flag_s1 = 0;
  $.bodyguard5_flag = 0;
  $.bodyguard1_attack = 0;
  $.bodyguard2_attack = 0;
  $.bodyguard3_attack = 0;
  $.bodyguard4_attack = 0;
  $.create_escape_car = 0;
  $.golfped_in_car_as_passenger = 0;
  $.golfped_in_car_as_driver = 0;
  $.got_out_of_car_flag_s1_pass = 0;
  $.get_next_car = 0;
  $.playingaudio_s1 = 0;
  $.playingaudiostate_s1 = 0;
  $.playingaudio1_s1 = 0;
  $.playingaudiostate1_s1 = 0;
  $.playingaudio2_s1 = 0;
  $.playingaudiostate2_s1 = 0;
  $.niceaudio_s1 = 0;
  $.isnotme_s1 = 0;
  $.startsecgolf = 0;
  $.carwander_randomly_flag = 0;
  $.golfhelptext_s1 = 0;
  $.target_said_first_line = 0;
  $.player_is_shooting_a1 = 0;
  $.remove_guys_a1 = 0;

  $.clothes_shopx = 325.247864;
  $.clothes_shopy = 203.699646;
  $.clothes_shopz = 10.398813;
  $.golf_x = 94.725;
  $.golf_y = 268.87;
  $.golf_z = 21.764;
  $.escapex_s1 = 101.989;
  $.escapey_s1 = 251.821;
  $.escapez_s1 = 21.77;
  $.bodyguard_golfcartx = 83.422;
  $.bodyguard_golfcarty = 596.1174;
  $.bodyguard_golfcartz = 12.965;
  $.bodyguard_golfcart_heading = 231.757;
  $.golfped_targetx = 79.1955;
  $.golfped_targety = 580.3671;
  $.golfped_targetz = 17.4168;

  Clock.SetTimeOfDay(10, 0);
  Weather.ForceNow(WeatherType.ExtraSunny);

  await playAveryLimoArrival();

  await runCutscene({
    name: 'tex_1',
    offset: vec3(305.2, -211.9, 11.3),
    playerPos: { x: 265.129, y: -234.531, z: 11.1013, heading: 78.218376 },
    endTime: 47168,
    postAudio: 'mono_6',
    postAudioWait: false,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSavery', anim: 'CSavery' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'cs_limo', anim: 'cs_limo' },
      { cutObjId: CUTOBJ02, model: 'gpass', anim: 'gpass' },
    ],
    lines: TEX1_LINES,
  });

  Streaming.SetAreaVisible(Interior.MainMap);
  Camera.DoFade(1500, Fade.In);

  removeWorldClothesPickups();

  if ($.has_player_been_to_clothes_shop === 0) {
    $.clothesblip = Blip.AddSpriteForCoord($.clothes_shopx, $.clothes_shopy, $.clothes_shopz, RadarSprite.Tshirt);
    Text.PrintNow('TEX1_1', 7000, TextStyle.BottomRight);
    $.has_player_been_to_clothes_shop = 1;
  }

  await loadModels(...SERG1_MODELS);
  await loadSpecialChars([
    [1, 'BGa'],
    [2, 'BGb'],
  ]);

  $.golf_gates.delete();
  $.golf_gates = createObjectAt(golf_gatesopen, vec3(107.81, 228.072, 20.989), true);
  $.player1.shutUp(true);
  Char.SetEnterCarRangeMultiplier(2.5);

  while (true) {
    await asyncWait(0);

    if (
      $.has_player_been_to_clothes_shop === 1 &&
      $.player1.locateOnFoot3D($.clothes_shopx, $.clothes_shopy, $.clothes_shopz, 1.5, 1.5, 2.0, true)
    ) {
      await runGolfClothesChange();
    }

    if ($.has_player_been_to_clothes_shop === 2 && TIMERA > 4000) {
      $.player1.stopLooking();
      Camera.SetInFrontOfPlayer();
      Camera.RestoreJumpcut();
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      $.golfblip = Blip.AddForCoord(100.5953, 251.247, 20.729);
      Text.PrintNow('TEX1_2', 7000, TextStyle.BottomRight);
      $.has_player_been_to_clothes_shop = 3;
    }

    if (
      $.has_player_been_to_clothes_shop === 3 &&
      $.player_is_at_golf_club === 0 &&
      $.player1.locateAnyMeans3D(100.5953, 251.247, 20.729, 2.0, 2.0, 3.0, true)
    ) {
      $.golfblip.remove();
      Hud.SwitchWidescreen(true);
      $.player1.setControl(false);
      $.player_is_at_golf_club = 1;
    }

    if ($.golfhelptext_s1 === 0 && $.player1.isInModel(caddy)) {
      Text.PrintHelp('TEX1_8');
      Audio.SetRadioChannel(RadioChannel.RadioEspantoso, -1);
      $.golfhelptext_s1 = 1;
    }

    if ($.player_is_at_golf_club === 1) {
      await runGolfClubIntro();
    }

    updateBodyguardAudio();

    if ($.player_is_at_golf_club === 2 && $.char_has_seen_player === 0 && !Char.IsDead($.golfped_target)) {
      if (TIMERA > 1500) {
        $.golfped_target.setWaitState(WaitState.GroundAttack, -1);
      }
      if (TIMERA > 4000) {
        $.golfped_target.setWaitState(WaitState.False, 100);
        TIMERA = 0;
      }
    }

    updateTargetEscape();
    updateBodyguardAggro();

    if ($.target_state === 6 && $.remove_guys_a1 === 0 && !$.player1.isInZone('GOLFC')) {
      $.golfcart1_s1.markAsNoLongerNeeded();
      $.golfcart2_s1.markAsNoLongerNeeded();
      $.golfcart3_s1.markAsNoLongerNeeded();
      $.golfcart4_s1.markAsNoLongerNeeded();
      $.caddy2_s1.markAsNoLongerNeeded();
      $.bodyguard_golfcart.markAsNoLongerNeeded();
      $.bodyguard1_s1.markAsNoLongerNeeded();
      $.bodyguard2_s1.markAsNoLongerNeeded();
      $.bodyguard3_s1.markAsNoLongerNeeded();
      $.bodyguard4_s1.markAsNoLongerNeeded();
      $.bodyguard5_s1.markAsNoLongerNeeded();
      $.remove_guys_a1 = 1;
    }

    if (Char.IsDead($.golfped_target) && $.player_is_at_golf_club > 1) {
      break;
    }

    if (
      $.target_state > 5 &&
      !Char.IsDead($.golfped_target) &&
      !$.player1.locateAnyMeansChar2D($.golfped_target, 210.0, 210.0, false) &&
      !$.golfped_target.isOnScreen()
    ) {
      Text.PrintNow('TEX1_5', 5000, TextStyle.Middle);
      return await Promise.reject(new Error('mission_failed'));
    }
  }

  $.flag_sergio_mission1_passed = 1;
  $.clothes_pickup4 = Pickup.CreateClothes(106.5, 253.0, 21.7, 4);
  $.clothes4_created = 1;
  void cloth3();
}

function serg1Cleanup(): void {
  let i: number;
  let entry: ClothesPickupRestore;

  $.player1.shutUp(false);
  $.player1.setControl(true);
  releaseModels(...SERG1_MODELS);
  unloadSpecialChars(1, 2);
  $.golfped_target_blip.remove();
  $.clothesblip.remove();
  $.golfblip.remove();
  Weather.Release();
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);

  for (i = 0; i < CLOTHES_PICKUP_RESTORES.length; i++) {
    entry = CLOTHES_PICKUP_RESTORES[i];
    if (entry.isCreated()) {
      entry.setPickup(Pickup.CreateClothes(entry.pos.x, entry.pos.y, entry.pos.z, entry.clothesId));
    }
  }
}

export default async function (): Promise<void> {
  await runMission(
    {
      name: 'story/serg1.ts',
      textTable: 'SERG1',
      passedKey: 'TEX_1',
      reward: 500,
      progress: 1,
      dropoff: SERG1_DROPOFF,
    },
    serg1Body,
    serg1Cleanup
  );
}
