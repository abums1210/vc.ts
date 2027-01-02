import {
  AnimGroup,
  Button,
  DayOrNight,
  DrivingMode,
  Fade,
  HudObject,
  Interior,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  RadarSprite,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type CutscenePauseState,
  type Transform,
  type Vec3,
  addCoordBlip,
  clearArea,
  createObjectAt,
  fadeIn,
  fadeOut,
  loadModels,
  loadSpecialChars,
  locatePlayerAnyMeans,
  locatePlayerOnFoot,
  releaseModels,
  resetCutscenePause,
  runCutscene,
  runMission,
  setFixedCamera,
  setMissionCheckpoint,
  setPlayerTransform,
  spawnPed,
  spawnVehicle,
  unloadSpecialChars,
  vec3,
  waitCutsceneFrame,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';
import { cloth1 } from '../ambient/pickups.ts';

interface PartyCarSpec {
  model: number;
  pos: Transform;
}

interface ZoneCarInfoSpec {
  zone: string;
  day: number;
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
  g: number;
  h: number;
  i: number;
  j: number;
  k: number;
}

const LAW1A_LINES: CutsceneLine[] = [
  { time: 520, key: 'LAW1_A' },
  { time: 2808, key: 'LAW1_B' },
  { time: 8465, key: 'LAW1_C' },
  { time: 12636, key: 'LAW1_D' },
  { time: 18310, key: 'LAW1_E' },
  { time: 23141, key: 'LAW1_F' },
  { time: 29472, key: 'LAW1_G' },
  { time: 34436, key: 'LAW1_H' },
  { time: 38414, key: 'LAW1_I' },
  { time: 43502, key: 'LAW1_J' },
  { time: 45330, key: 'LAW1_K' },
  { time: 48666, key: 'LAW1_L' },
  { time: 52276, key: 'LAW1_M' },
  { time: 54976, key: 'LAW1_N' },
  { time: 57081, key: 'LAW1_O' },
  { time: 60482, key: 'LAW1_P' },
  { time: 63363, key: 'LAW1_Q' },
  { time: 69392, key: 'LAW1_R' },
  { time: 73341, key: 'LAW1_S' },
  { time: 74197, key: 'LAW1_T' },
  { time: 80061, key: 'LAW1_U' },
];

const YACHT_PARTY_LINES: CutsceneLine[] = [
  { time: 11329, key: 'LAWP_1' },
  { time: 13188, key: 'LAWP_2' },
  { time: 16708, key: 'LAWP_3' },
  { time: 20045, key: 'LAWP_4' },
  { time: 22161, key: 'LAWP_5' },
  { time: 26685, key: 'LAWP_6' },
  { time: 28985, key: 'LAWP_7' },
  { time: 30685, key: 'LAWP_8' },
  { time: 35229, key: 'LAWP_9' },
  { time: 38229, key: 'LAWP_10' },
  { time: 40853, key: 'LAWP_11' },
  { time: 42509, key: 'LAWP_12' },
  { time: 44583, key: 'LAWP_13' },
  { time: 47037, key: 'LAWP_14' },
  { time: 52149, key: 'LAWP_15' },
  { time: 53893, key: 'LAWP_16' },
  { time: 55613, key: 'LAWP_17' },
  { time: 56697, key: 'LAWP_18' },
  { time: 59025, key: 'LAWP_19' },
  { time: 62885, key: 'LAWP_20' },
  { time: 68309, key: 'LAWP_21' },
  { time: 70783, key: 'LAWP_22' },
  { time: 73163, key: 'LAWP_23' },
  { time: 77173, key: 'LAWP_24' },
  { time: 79309, key: 'LAWP_25' },
  { time: 82073, key: 'LAWP_26' },
  { time: 84485, key: 'LAWP_27' },
  { time: 86381, key: 'LAWP_28' },
  { time: 89181, key: 'LAWP_29' },
  { time: 90941, key: 'LAWP_30' },
  { time: 95519, key: 'LAWP_31' },
  { time: 96827, key: 'LAWP_32' },
  { time: 99557, key: 'LAWP_33' },
  { time: 100981, key: 'LAWP_34' },
  { time: 102213, key: 'LAWP_35' },
  { time: 106309, key: 'LAWP_36' },
  { time: 108929, key: 'LAWP_37' },
  { time: 112581, key: 'LAWP_38' },
  { time: 114053, key: 'LAWP_39' },
  { time: 115737, key: 'LAWP_40' },
  { time: 117845, key: 'LAWP_41' },
  { time: 119447, key: 'LAWP_42' },
  { time: 120817, key: 'LAWP_43' },
  { time: 125301, key: 'LAWP_44' },
  { time: 128354, key: 'LAWP_45' },
  { time: 130562, key: 'LAWP_46' },
  { time: 134137, key: 'LAWP_47' },
  { time: 139457, key: 'LAWP_48' },
  { time: 140909, key: 'LAWP_49' },
  { time: 143688, key: 'LAWP_50' },
  { time: 144983, key: 'LAWP_51' },
  { time: 147884, key: 'LAWP_52' },
  { time: 150069, key: 'LAWP_53' },
  { time: 151669, key: 'LAWP_54' },
];

const PARTY_CARS: PartyCarSpec[] = [
  { model: cheetah, pos: { x: -236.6, y: -1374.6, z: -100.0, heading: 280.3 } },
  { model: infernus, pos: { x: -240.8, y: -1355.3, z: -100.0, heading: 99.8 } },
  { model: stretch, pos: { x: -244.2, y: -1339.2, z: -100.0, heading: 103.8 } },
  { model: banshee, pos: { x: -233.3, y: -1386.0, z: -100.0, heading: 96.8 } },
];

const CARGO_SHIP_LODS: number[] = [
  lodcargoshp03,
  lodcargoshp04,
  lodcargoshp05,
  lodcargoshp24,
  lodcargoshp25,
  lodcargoshp28,
  lodcargoshp32,
  lodcargoshp35,
  lodcargoshp41,
  lodcargoshp47,
  lodcargoshp50,
  lodcargoshp51,
  lodcargoshp64,
  lodcargoshp70,
  lodcargoshp71,
  lodcargoshp72,
  lodcargoshp73,
  lodargohull2,
];

const YACHT_ACTOR_SPECS: [number, string, string][] = [
  [1, 'csplay2', 'csplay'],
  [2, 'csdiaz', 'CSdiaz'],
  [3, 'csmerc2', 'csmerc'],
  [4, 'cscandy', 'cscandy'],
  [5, 'csgonz', 'csgonz'],
  [6, 'csjezz', 'csjezz'],
  [7, 'csbj', 'csbj'],
  [8, 'cservra', 'cservra'],
  [9, 'csrich', 'csrich'],
  [10, 'csdirec', 'csdirec'],
  [11, 'cgona', 'cgona'],
  [12, 'dgoona', 'dgoona'],
  [13, 'dgoonb', 'dgoonb'],
  [14, 'csavery', 'csavery'],
  [15, 'csdlove', 'csdlove'],
  [16, 'cskent', 'cskent'],
  [17, 'csalsb2', 'csalsb'],
  [18, 'cscolo', 'cscolo'],
];

const ZONE_CAR_INFO: ZoneCarInfoSpec[] = [
  { zone: 'OCEAND1', day: DayOrNight.Day, a: 200, b: 0, c: 200, d: 300, e: 0, f: 0, g: 100, h: 100, i: 100, j: 500, k: 500 },
  { zone: 'OCEAND1', day: DayOrNight.Night, a: 200, b: 0, c: 250, d: 300, e: 0, f: 0, g: 100, h: 50, i: 100, j: 500, k: 500 },
  { zone: 'OCEAND2', day: DayOrNight.Day, a: 200, b: 0, c: 200, d: 300, e: 0, f: 0, g: 100, h: 100, i: 100, j: 500, k: 500 },
  { zone: 'OCEAND2', day: DayOrNight.Night, a: 200, b: 0, c: 250, d: 300, e: 0, f: 0, g: 100, h: 50, i: 100, j: 500, k: 500 },
  { zone: 'BEACH1', day: DayOrNight.Day, a: 300, b: 0, c: 250, d: 250, e: 0, f: 0, g: 100, h: 100, i: 0, j: 500, k: 500 },
  { zone: 'BEACH1', day: DayOrNight.Night, a: 300, b: 0, c: 250, d: 250, e: 0, f: 0, g: 100, h: 0, i: 100, j: 500, k: 500 },
  { zone: 'BEACH2', day: DayOrNight.Day, a: 260, b: 0, c: 240, d: 250, e: 0, f: 0, g: 100, h: 50, i: 100, j: 500, k: 500 },
  { zone: 'BEACH2', day: DayOrNight.Night, a: 200, b: 0, c: 300, d: 300, e: 0, f: 0, g: 100, h: 0, i: 100, j: 500, k: 500 },
  { zone: 'STREET3', day: DayOrNight.Day, a: 300, b: 0, c: 350, d: 200, e: 0, f: 0, g: 100, h: 0, i: 50, j: 500, k: 500 },
  { zone: 'STREET3', day: DayOrNight.Night, a: 250, b: 0, c: 300, d: 250, e: 0, f: 0, g: 150, h: 0, i: 50, j: 500, k: 500 },
  { zone: 'CLUB2', day: DayOrNight.Day, a: 300, b: 0, c: 350, d: 200, e: 0, f: 0, g: 100, h: 0, i: 50, j: 500, k: 500 },
  { zone: 'CLUB2', day: DayOrNight.Night, a: 250, b: 0, c: 300, d: 250, e: 0, f: 0, g: 150, h: 0, i: 50, j: 500, k: 500 },
  { zone: 'SHOP2', day: DayOrNight.Day, a: 300, b: 0, c: 350, d: 200, e: 0, f: 0, g: 100, h: 0, i: 50, j: 500, k: 500 },
  { zone: 'SHOP2', day: DayOrNight.Night, a: 250, b: 0, c: 300, d: 250, e: 0, f: 0, g: 100, h: 0, i: 100, j: 500, k: 500 },
];

function setCargoShipLodVisibility(visible: boolean): void {
  let i: number;

  for (i = 0; i < CARGO_SHIP_LODS.length; i++) {
    World.SetVisibilityOfClosestObjectOfType(-647.0, -1323.0, 19.9, 100.0, CARGO_SHIP_LODS[i], visible);
  }
}

function spawnPartyCars(): void {
  let i: number;
  let car: Car;

  for (i = 0; i < PARTY_CARS.length; i++) {
    car = spawnVehicle(PARTY_CARS[i].model, PARTY_CARS[i].pos);
    if (i === 0) $.party_car1 = car;
    else if (i === 1) $.party_car2 = car;
    else if (i === 2) $.party_car3 = car;
    else $.party_car4 = car;
  }
}

async function waitTimerOrCross(ms: number): Promise<boolean> {
  TIMERB = 0;
  while (TIMERB <= ms) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return true;
    }
  }
  return false;
}

async function runClothesAndBikeScene(): Promise<{ bike: Car; biker: Char }> {
  let bike: Car, biker: Char;
  let skipped: boolean, needFadeSkip: boolean;

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Streaming.RequestModel(freeway);
  setFixedCamera(vec3(91.813, -1131.116, 17.251), vec3(92.390, -1131.740, 16.724), SwitchType.JumpCut);
  $.scplayer.setObjGotoCoordOnFoot(96.4, -1136.7);
  await asyncWait(1300);
  await fadeOut(1000);
  while (!Streaming.HasModelLoaded(freeway)) {
    await asyncWait(0);
  }

  if (!$.player1.isWantedLevelGreater(2)) {
    $.player1.clearWantedLevel();
  }
  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress('player2');
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
  }

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW1_7' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW1_8' as any);
  World.ClearArea(94.9, -1135.0, 9.4, 1.0, false);
  $.scplayer.setObjNoObj();
  setPlayerTransform($.player1, { x: 94.9, y: -1135.0, z: 9.4, heading: 57.9 });
  $.player1.setCurrentWeapon(WeaponType.Unarmed);

  World.ClearArea(78.3, -1130.1, 9.8, 8.0, false);
  bike = spawnVehicle(freeway, { x: 78.3, y: -1130.1, z: -100.0, heading: 180.0 });
  biker = Char.CreateInsideCar(bike, PedType.CivMale, HMYST);
  biker.setPersonality(PedStat.ToughGuy);
  biker.clearThreatSearch();
  bike.setCruiseSpeed(0.0);

  Camera.DoFade(1500, Fade.In);
  setFixedCamera(vec3(94.027, -1134.133, 10.002), vec3(94.724, -1134.820, 9.797), SwitchType.JumpCut);
  await asyncWait(1000);
  Camera.SetInterpolationParameters(5.0, 3000);
  setFixedCamera(vec3(94.027, -1134.133, 10.002), vec3(94.656, -1134.754, 10.469), SwitchType.Interpolation);

  await waitTimerOrCross(5000);

  if (!Car.IsDead(bike)) {
    World.ClearArea(78.3, -1130.1, 9.8, 8.0, false);
    bike.gotoCoordinates(78.0, -1141.3, 9.8);
    bike.setCruiseSpeed(6.0);
    bike.setDrivingStyle(DrivingMode.PloughThrough);
  }
  if (!Char.IsDead(biker)) {
    $.player1.lookAtCharAlways(biker);
  }

  World.ClearArea(78.3, -1130.1, 9.8, 10.0, false);
  World.ClearArea(78.0, -1143.3, 9.8, 10.0, false);
  setFixedCamera(vec3(76.009, -1140.519, 9.861), vec3(76.830, -1139.953, 9.938), SwitchType.JumpCut);
  await asyncWait(500);

  if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
    Text.PrintNow('LAW1_12', 1200, 1);
  }

  needFadeSkip = false;
  skipped = await waitTimerOrCross(3500);
  if (skipped) {
    needFadeSkip = true;
  } else {
    if (!Char.IsDead(biker) && !Car.IsDead(bike) && biker.isInCar(bike)) {
      biker.setObjLeaveCar(bike);
    }
    needFadeSkip = await waitTimerOrCross(1000);
  }

  if (needFadeSkip) {
    await fadeOut(1000);
    if (!Char.IsDead(biker) && !Car.IsDead(bike) && biker.isInCar(bike)) {
      biker.warpFromCarToCoord(77.1, -1140.6, 9.4);
      World.ClearArea(77.1, -1140.6, 9.4, 1.0, false);
      bike.setCoordinates(78.0, -1138.6, -100.0);
      bike.setHeading(180.0);
    }
    Camera.DoFade(1000, Fade.In);
  }

  $.player1.stopLooking();
  Camera.SetInFrontOfPlayer();
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  $.scplayer.setObjNoObj();
  if (!Car.IsDead(bike)) {
    bike.markAsNoLongerNeeded();
    releaseModels(freeway);
  }
  return { bike, biker };
}

function dressPlayerOutfit(outfit: string): void {
  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress(outfit);
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
  }
}

function warpPlayerOnFoot(pos: Transform): void {
  if ($.player1.isInAnyCar()) {
    $.player1.warpFromCarToCoord(pos.x, pos.y, pos.z);
  } else {
    $.player1.setCoordinates(pos.x, pos.y, pos.z);
  }
  $.player1.setHeading(pos.heading);
}

async function runYachtPartyCutscene(biker: Char | null): Promise<{ savedCarModel: number; savedPos: Transform; color1: number; color2: number }> {
  let i: number, savedCarModel: number, color1: number, color2: number, lineIdx: number;
  let savedPos: Transform, yachtPos: Vec3;
  let carCoords: Vec3;
  let pauseState: CutscenePauseState;

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  setFixedCamera(vec3(-229.438, -1364.204, 12.607), vec3(-230.424, -1364.068, 12.511), SwitchType.JumpCut);
  await asyncWait(1000);
  Camera.DoFade(1500, Fade.Out);
  Text.PrintBig('LAW_1', 20000, TextStyle.BottomRight);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  setCargoShipLodVisibility(false);
  savedCarModel = 0;
  color1 = 0;
  color2 = 0;
  savedPos = { x: 0, y: 0, z: 0, heading: 0 };

  if ($.player1.isInAnyCar()) {
    $.any_vehicle = $.player1.storeCarIsIn();
    carCoords = $.any_vehicle.getCoordinates();
    savedPos = { x: carCoords.x, y: carCoords.y, z: carCoords.z, heading: $.any_vehicle.getHeading() };
    ({ color1, color2 } = $.any_vehicle.getColors());
    savedCarModel = $.any_vehicle.getModel();
    $.player1.warpFromCarToCoord(-246.5, -1360.5, 7.1);
    $.any_vehicle.delete();
    $.stored_any_vehicle = 1;
  } else {
    $.player1.setCoordinates(-246.5, -1360.5, 7.1);
  }

  $.party_car1.delete();
  $.party_car2.delete();
  $.party_car3.delete();
  $.party_car4.delete();
  if (biker && !Char.IsDead(biker)) {
    biker.markAsNoLongerNeeded();
  }
  releaseModels(freeway, HMYST, cheetah, infernus, stretch, banshee);

  $.breakout_timer_start = Clock.GetGameTimer();
  while (!$.player1.canStartMission() && Clock.GetGameTimer() - $.breakout_timer_start < 5000) {
    await asyncWait(0);
  }
  $.player1.makeSafeForCutscene();

  World.SwitchRubbish(false);
  World.SwitchProcessing(false);
  Streaming.Switch(false);
  Cutscene.DisableShadows();
  World.RemoveEverythingForHugeCutscene();

  for (i = 0; i < YACHT_ACTOR_SPECS.length; i++) {
    Streaming.LoadSpecialCharacter(YACHT_ACTOR_SPECS[i][0], YACHT_ACTOR_SPECS[i][1]);
  }
  Streaming.RequestModel(WFYG1);
  Streaming.RequestModel(WFYG2);
  Streaming.RequestModel(yt_main_body);
  Streaming.RequestModel(yt_main_body2);
  Streaming.RequestModel(big_poly_tings_b);
  Streaming.LoadAllModelsNow();

  await loadSpecialChars(YACHT_ACTOR_SPECS.map((s) => [s[0], s[1]]));
  await loadModels(WFYG1, WFYG2, yt_main_body, yt_main_body2, big_poly_tings_b);

  Cutscene.Load('law_1b');
  yachtPos = $.the_yacht.getCoordinates();
  Cutscene.SetOffset(yachtPos.x + 0.003, yachtPos.y - 1.381, yachtPos.z + 3.149);
  Camera.SetNearClip(0.1);

  for (i = 0; i < YACHT_ACTOR_SPECS.length; i++) {
    CutsceneObject.Create(SPECIAL01 + i).setAnim(YACHT_ACTOR_SPECS[i][2]);
  }
  CutsceneObject.Create(WFYG1).setAnim('WFYG1');
  CutsceneObject.Create(WFYG2).setAnim('WFYG2');
  $.boat_scene = createObjectAt(big_poly_tings_b, yachtPos);

  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Cutscene.Start();

  lineIdx = 0;
  pauseState = { wasPDown: false };
  $.cs_time = Cutscene.GetTime();
  Text.ClearPrints();
  while ($.cs_time < 152669) {
    while (lineIdx < YACHT_PARTY_LINES.length && $.cs_time >= YACHT_PARTY_LINES[lineIdx].time) {
      Text.PrintNow(YACHT_PARTY_LINES[lineIdx].key, 10000, 1);
      lineIdx++;
    }
    await waitCutsceneFrame(pauseState);
    $.cs_time = Cutscene.GetTime();
  }

  resetCutscenePause();

  Text.ClearPrints();
  Text.PrintBig('BEACH1', 3000, TextStyle.BottomRight);
  await fadeOut(1500);
  Text.ClearPrints();

  World.SwitchRubbish(true);
  Cutscene.Clear();
  for (i = 1; i <= 18; i++) {
    Streaming.UnloadSpecialCharacter(i);
  }
  $.boat_scene.delete();
  releaseModels(WFYG1, WFYG2, yt_main_body, yt_main_body2, big_poly_tings_b);
  setCargoShipLodVisibility(true);

  return { savedCarModel, savedPos, color1, color2 };
}

async function escortMercedesToClub(saved: { savedCarModel: number; savedPos: Transform; color1: number; color2: number }): Promise<void> {
  let mercBlipActive: boolean;
  let mercBlip: Blip;
  let dialogueStage: number, audioLoading: boolean;

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW1_1' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW1_2' as any);
  await loadSpecialChars([[3, 'igmerc2']]);
  Streaming.RequestCollision(-246.5, -1360.5);
  await loadModels(freeway, cheetah, infernus, stretch, banshee);
  Streaming.Switch(true);
  World.SwitchProcessing(true);

  clearArea(vec3(-246.5, -1360.5, 7.1), 1.0, true);
  clearArea(vec3(-249.1, -1362.1, 7.1), 1.0, true);
  clearArea(vec3(-236.6, -1374.6, 7.1), 1.0, true);
  clearArea(vec3(-240.8, -1355.3, 7.1), 1.0, true);
  clearArea(vec3(-244.2, -1339.2, 7.1), 1.0, true);
  clearArea(vec3(-233.3, -1386.0, 7.1), 1.0, true);

  spawnPartyCars();
  if ($.stored_any_vehicle === 1) {
    await loadModels(saved.savedCarModel);
    $.any_vehicle = spawnVehicle(saved.savedCarModel, saved.savedPos);
    $.any_vehicle.changeColor(saved.color1, saved.color2);
  }

  Streaming.LoadScene(-245.8, -1360.7, 7.1);
  warpPlayerOnFoot({ x: -245.8, y: -1360.7, z: 7.1, heading: 276.0 });

  $.cols_daughter = spawnPed(PedType.CivFemale, SPECIAL03, { x: -244.5, y: -1362.1, z: 7.1, heading: 276.0 });
  $.cols_daughter.setCantBeDraggedOut(true);
  $.cols_daughter.setStayInCarWhenJacked(true);
  $.cols_daughter.setAnimGroup(AnimGroup.SexyWoman);
  $.cols_daughter.setRunning(true);
  $.cols_daughter.followPlayer($.player1);

  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  await asyncWait(500);
  Camera.DoFade(1500, Fade.In);

  if (Char.IsDead($.cols_daughter)) {
    Text.PrintNow('LAW1_4', 5000, 1);
    FAIL('mission_failed');
  }

  Text.PrintNow('LAW1_3', 5000, 1);
  $.lawyer_blip1 = addCoordBlip(vec3(101.8, -1479.1, 10.4));

  $.party_car1.markAsNoLongerNeeded();
  $.party_car2.markAsNoLongerNeeded();
  $.party_car3.markAsNoLongerNeeded();
  $.party_car4.markAsNoLongerNeeded();
  releaseModels(cheetah, infernus, stretch, banshee);
  if ($.stored_any_vehicle === 1) {
    releaseModels(saved.savedCarModel);
  }

  mercBlipActive = false;
  mercBlip = Blip.AddForChar($.cols_daughter);
  mercBlip.remove();
  dialogueStage = 0;
  audioLoading = false;
  TIMERB = 0;

  while (
    !$.cols_daughter.locateAnyMeans3D(101.8, -1479.1, 10.4, 2.5, 2.5, 3.0, true) ||
    !$.player1.locateStoppedAnyMeans3D(101.8, -1479.1, 10.4, 2.5, 2.5, 3.0, true)
  ) {
    await asyncWait(0);
    if (Char.IsDead($.cols_daughter)) {
      Text.PrintNow('LAW1_4', 5000, 1);
      FAIL('mission_failed');
    }

    if (!$.player1.locateAnyMeansChar3D($.cols_daughter, 30.0, 30.0, 10.0, false)) {
      if (!mercBlipActive) {
        mercBlip = Blip.AddForChar($.cols_daughter);
        mercBlipActive = true;
      }
    } else if (mercBlipActive) {
      if (!$.cols_daughter.isInPlayersGroup($.player1)) {
        $.cols_daughter.leaveGroup();
        $.cols_daughter.followPlayer($.player1);
        mercBlip.remove();
        mercBlipActive = false;
      }
    }

    if ($.cols_daughter.isInAnyCar()) {
      if (dialogueStage === 0) {
        if (
          Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) &&
          Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
        ) {
          Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
          Text.PrintNow('LAW1_5', 5000, 1);
          await asyncWait(0);
          while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
            await asyncWait(0);
            if (Char.IsDead($.cols_daughter)) {
              Text.PrintNow('LAW1_4', 5000, 1);
              FAIL('mission_failed');
            }
          }
          await asyncWait(500);
          Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
          Text.PrintNow('LAW1_6', 5000, 1);
          await asyncWait(0);
          while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
            await asyncWait(0);
            if (Char.IsDead($.cols_daughter)) {
              Text.PrintNow('LAW1_4', 5000, 1);
              FAIL('mission_failed');
            }
          }
          dialogueStage = 1;
          TIMERB = 0;
        }
      } else if (dialogueStage === 1 && TIMERB > 500) {
        if ($.cols_daughter.isOnAnyBike()) {
          dialogueStage = 2;
          TIMERB = 0;
        } else if (!audioLoading) {
          Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW1_3' as any);
          Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW1_2' as any);
          audioLoading = true;
        } else if (
          Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) &&
          Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
        ) {
          Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
          Text.PrintNow('LAW1_7', 5000, 1);
          await asyncWait(0);
          while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
            await asyncWait(0);
            if (Char.IsDead($.cols_daughter)) {
              Text.PrintNow('LAW1_4', 5000, 1);
              FAIL('mission_failed');
            }
          }
          await asyncWait(1000);
          Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
          Text.PrintNow('LAW1_8', 5000, 1);
          await asyncWait(0);
          while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
            await asyncWait(0);
            if (Char.IsDead($.cols_daughter)) {
              Text.PrintNow('LAW1_4', 5000, 1);
              FAIL('mission_failed');
            }
          }
          dialogueStage = 2;
          audioLoading = false;
          TIMERB = 0;
        }
      } else if (dialogueStage === 2 && TIMERB > 1000) {
        if (!audioLoading) {
          Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW1_4' as any);
          audioLoading = true;
        } else if (
          Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) &&
          Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)
        ) {
          await asyncWait(500);
          Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
          Text.PrintNow('LAW1_9', 5000, 1);
          dialogueStage = 3;
          audioLoading = false;
        }
      }
    }
  }

  mercBlip.remove();
  $.lawyer_blip1.remove();
}

async function playClubWalkInCutscene(): Promise<void> {
  let skipped: boolean, playedSlot2: boolean;

  playedSlot2 = false;

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW1_5' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW1_6' as any);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  if (!Char.IsDead($.cols_daughter)) {
    $.player1.lookAtCharAlways($.cols_daughter);
  }
  Audio.SetMusicDoesFade(false);
  await fadeOut(1000);
  $.strip_doors.delete();

  if (!Char.IsDead($.cols_daughter)) {
    clearArea(vec3(98.1, -1475.3, 9.4), 1.0, true);
    if ($.cols_daughter.isInAnyCar()) {
      $.cols_daughter.warpFromCarToCoord(98.1, -1475.3, 9.4);
    } else {
      $.cols_daughter.setCoordinates(98.1, -1475.3, 9.4);
    }
    $.cols_daughter.setHeading(33.0);
    $.cols_daughter.leaveGroup();
    $.cols_daughter.setRunning(false);
    $.cols_daughter.setObjNoObj();
    $.cols_daughter.setObjGotoCoordOnFoot(97.0, -1471.4);
  }

  await asyncWait(0);
  Camera.DoFade(1000, Fade.In);
  setFixedCamera(vec3(93.918, -1480.097, 10.341), vec3(94.234, -1479.158, 10.476), SwitchType.JumpCut);
  if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
    Text.PrintNow('LAW1_10', 5000, 1);
  }

  skipped = false;
  TIMERB = 0;
  while (!$.cols_daughter.locateOnFoot2D(97.0, -1471.4, 0.4, 0.4, false)) {
    await asyncWait(0);
    if (Char.IsDead($.cols_daughter)) {
      Text.PrintNow('LAW1_4', 5000, 1);
      FAIL('mission_failed');
    }
    $.cols_daughter.setObjGotoCoordOnFoot(97.0, -1471.4);
    if (TIMERB > 10000) {
      $.cols_daughter.delete();
      Camera.RestoreJumpcut();
      Audio.SetMusicDoesFade(true);
      Text.ClearPrints();
      return;
    }
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      skipped = true;
      break;
    }
  }

  if (!skipped && !Char.IsDead($.cols_daughter)) {
    $.cols_daughter.setObjNoObj();
    $.cols_daughter.setObjGotoCoordOnFoot(93.5, -1464.9);
    setFixedCamera(vec3(98.558, -1472.228, 9.790), vec3(97.862, -1471.546, 10.0), SwitchType.JumpCut);
    TIMERB = 0;
    while (!$.cols_daughter.locateOnFoot2D(93.5, -1464.9, 1.5, 1.5, false)) {
      await asyncWait(0);
      if (Char.IsDead($.cols_daughter)) {
        Text.PrintNow('LAW1_4', 5000, 1);
        FAIL('mission_failed');
      }
      $.cols_daughter.setObjGotoCoordOnFoot(93.5, -1464.9);
      if (TIMERB > 10000) {
        break;
      }
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        skipped = true;
        break;
      }
      if (!playedSlot2 && TIMERB > 500 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
        Text.PrintNow('LAW1_11', 2000, 1);
        playedSlot2 = true;
      }
    }
  }

  if (skipped) {
    await fadeOut(1000);
    Camera.DoFade(1000, Fade.In);
  }
  $.cols_daughter.delete();
  Camera.RestoreJumpcut();
  Audio.SetMusicDoesFade(true);
  Text.ClearPrints();
}

export default async function (checkpoint: number = 0): Promise<void> {
  await runMission(
    {
      name: 'story/lawyer1.ts',
      textTable: 'LAWYER1',
      dropoff: { x: 110.6, y: -824.2, z: 9.6, heading: 327.9 },
      reward: 100,
      passedKey: 'LAW_1',
      progress: 1,
    },
    async () => {
      let i: number, bikeStealReacted: boolean, partyCarsCreated: boolean;
      let bikeScene: { bike: Car | null; biker: Char | null };
      let saved: { savedCarModel: number; savedPos: Transform; color1: number; color2: number };
      let zone: ZoneCarInfoSpec;

      $.party_cars_created = 0;
      $.stored_any_vehicle = 0;
      bikeScene = { bike: null, biker: null };
      saved = { savedCarModel: 0, savedPos: { x: 0, y: 0, z: 0, heading: 0 }, color1: 0, color2: 0 };
      Text.ClearHelp();

      if (checkpoint === 0) {
        dressPlayerOutfit('player');
        await runCutscene({
          name: 'law_1a',
          postAudio: 'mono_1',
          postAudioWait: true,
          areaVisible: Interior.Lawyers,
          offset: vec3(141.441, -1366.722, 12.163),
          sceneLoadPos: vec3(140.6, -1367.4, 13.1),
          playerPos: { x: 119.0, y: -826.8, z: 9.8, heading: 60.0 },
          actors: [
            { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
            { slot: 2, specialId: SPECIAL02, model: 'CSken', anim: 'CSken' },
          ],
          objects: [
            { cutObjId: CUTOBJ01, model: 'lwchara', anim: 'lwchara' },
            { cutObjId: CUTOBJ02, model: 'lwcharb', anim: 'lwcharb' },
            { cutObjId: CUTOBJ03, model: 'lcfan', anim: 'lcfan', loop: true },
            { cutObjId: CUTOBJ04, model: 'invite', anim: 'invite' },
            { cutObjId: CUTOBJ05, model: 'lawdoor', anim: 'lawdoor' },
          ],
          lines: LAW1A_LINES,
          endTime: 83692,
          fadeInMs: 1500,
          fadeOutMs: 1500,
        });
      }

      if (checkpoint <= 1) {
        setMissionCheckpoint(1);
        if (checkpoint === 1) {
          await fadeOut(300);
          dressPlayerOutfit('player');
          warpPlayerOnFoot({ x: 117.1, y: -825.6, z: 9.8, heading: 60.0 });
        }

        Streaming.SetAreaVisible(Interior.MainMap);
        Streaming.LoadScene(117.1, -825.6, 9.8);
        Streaming.RequestModel(HMYST);
        Streaming.RequestModel(cheetah);
        Streaming.RequestModel(infernus);
        Streaming.RequestModel(stretch);
        Streaming.RequestModel(banshee);
        await asyncWait(500);
        Camera.SetBehindPlayer();
        Camera.RestoreJumpcut();
        Camera.DoFade(1500, Fade.In);
        $.player1.setControl(true);
        await loadModels(HMYST, cheetah, infernus, stretch, banshee);

        Weather.Force(WeatherType.Sunny);
        $.gen_car120.switch(0);
        Text.PrintNow('LAW1_1', 10000, 1);
        $.colar_cuffs_blip = Blip.AddSpriteForCoord(95.4, -1135.5, 9.4, RadarSprite.Tshirt);
        await asyncWait(3500);
        Text.PrintHelp('HELP20');
        Hud.FlashObject(HudObject.Radar);
        await asyncWait(2000);
        Hud.FlashObject(-1);

        while (!locatePlayerOnFoot($.player1, vec3(95.4, -1135.5, 9.4), vec3(1.5, 1.5, 3.0), true)) {
          await asyncWait(0);
        }
        $.colar_cuffs_blip.remove();

        bikeScene = await runClothesAndBikeScene();
      }

      if (checkpoint <= 2) {
        setMissionCheckpoint(2);
        if (checkpoint === 2) {
          await fadeOut(300);
          Streaming.SetAreaVisible(Interior.MainMap);
          dressPlayerOutfit('player2');
          Streaming.LoadScene(94.9, -1135.0, 9.4);
          warpPlayerOnFoot({ x: 94.9, y: -1135.0, z: 9.4, heading: 57.9 });
          await loadModels(freeway, HMYST, cheetah, infernus, stretch, banshee);
          World.ClearArea(78.0, -1138.6, 9.8, 4.0, false);
          bikeScene.bike = spawnVehicle(freeway, { x: 78.0, y: -1138.6, z: 9.8, heading: 180.0 });
          bikeScene.bike.markAsNoLongerNeeded();
          releaseModels(freeway);
          Weather.Force(WeatherType.Sunny);
          $.gen_car120.switch(0);
          Camera.SetBehindPlayer();
          Camera.RestoreJumpcut();
          Camera.DoFade(1000, Fade.In);
          $.player1.setControl(true);
        }

        Text.PrintNow('LAW1_2', 10000, 1);
        $.lawyer_blip1 = addCoordBlip(vec3(-237.0, -1360.1, 7.07));
        bikeStealReacted = false;
        partyCarsCreated = false;
        $.biker_out_of_bike = 0;

        while (
          !$.player1.locateStoppedInCar3D(-237.0, -1360.1, 7.07, 4.0, 4.0, 4.0, true) &&
          !locatePlayerOnFoot($.player1, vec3(-237.0, -1360.1, 7.07), vec3(4.0, 4.0, 4.0), false)
        ) {
          await asyncWait(0);
          if (
            $.biker_out_of_bike === 0 &&
            bikeScene.biker &&
            bikeScene.bike &&
            !Char.IsDead(bikeScene.biker) &&
            !Car.IsDead(bikeScene.bike)
          ) {
            if (!bikeScene.biker.isInCar(bikeScene.bike)) {
              bikeScene.biker.setObjGotoCoordOnFoot(74.9, -1177.6);
              $.biker_out_of_bike = 1;
            }
          }

          if (bikeScene.biker && bikeScene.bike && !Char.IsDead(bikeScene.biker) && !Car.IsDead(bikeScene.bike)) {
            if (!bikeStealReacted) {
              if (
                $.player1.locateAnyMeansChar3D(bikeScene.biker, 20.0, 20.0, 10.0, false) &&
                $.player1.isInCar(bikeScene.bike)
              ) {
                bikeScene.biker.setRunning(true);
                bikeScene.biker.setThreatSearch(1);
                bikeStealReacted = true;
                if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
                  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
                  Text.PrintNow('LAW1_13', 1000, 1);
                  TIMERA = 0;
                  TIMERB = 0;
                }
              }
            } else if (!bikeScene.biker.isInCar(bikeScene.bike)) {
              if (bikeScene.biker.isHealthGreater(99) && TIMERA <= 3000) {
                bikeScene.biker.setWaitState(WaitState.PlayAnimTaxi, 1000);
                bikeScene.biker.turnToFacePlayer($.player1);
              } else if (bikeScene.biker.isHealthGreater(99) || TIMERB > 2000) {
                bikeScene.biker.setObjEnterCarAsDriver(bikeScene.bike);
              }
            } else {
              bikeScene.bike.setCruiseSpeed(15.0);
              bikeScene.bike.gotoCoordinates(505.9, 61.0, 11.0);
              bikeScene.bike.setDrivingStyle(DrivingMode.AvoidCars);
            }
          }

          if (!partyCarsCreated && locatePlayerAnyMeans($.player1, vec3(-237.0, -1360.1, 7.07), vec3(80.0, 150.0, 40.0), false)) {
            spawnPartyCars();
            partyCarsCreated = true;
          }
        }

        $.lawyer_blip1.remove();
        saved = await runYachtPartyCutscene(bikeScene.biker);
      }

      if (checkpoint <= 3) {
        setMissionCheckpoint(3);
        if (checkpoint === 3) {
          await fadeOut(300);
          Streaming.SetAreaVisible(Interior.MainMap);
          dressPlayerOutfit('player2');
          Weather.Force(WeatherType.Sunny);
          $.gen_car120.switch(0);
          if ($.cols_daughter && Char.IsDead($.cols_daughter)) {
            $.cols_daughter.delete();
          }
          clearArea(vec3(-245.8, -1360.7, 7.1), 40.0, true);
          $.party_cars_created = 1;
        }
        await escortMercedesToClub(saved);
      }

      await playClubWalkInCutscene();

      $.flag_lawyer_mission1_passed = 1;
      for (i = 0; i < ZONE_CAR_INFO.length; i++) {
        zone = ZONE_CAR_INFO[i];
        Zone.SetCivilianCarInfo(zone.zone, zone.day, zone.a, zone.b, zone.c, zone.d, zone.e, zone.f, zone.g, zone.h, zone.i, zone.j, zone.k);
      }
      $.clothes_pickup1 = Pickup.CreateClothes(226.4, -1265.6, 20.1, 1);
      $.hotel_clothes_created = 1;
      $.clothes_pickup2 = Pickup.CreateClothes(97.5, -1133.6, 10.4, 2);
      $.clothes2_created = 1;
      void cloth1();
    },
    () => {
      $.timer_mobile_start = Clock.GetGameTimer();
      $.lawyer_blip1.remove();
      $.colar_cuffs_blip.remove();
      $.strip_doors.delete();
      $.strip_doors = createObjectAt(stripclbdrclsd, vec3(97.203, -1469.731, 10.578), true);
      releaseModels(freeway, HMYST, cheetah, infernus, stretch, banshee);
      $.gen_car120.switch(101);
      unloadSpecialChars(3);
      Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
      Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
      Weather.Release();
    }
  );
}
