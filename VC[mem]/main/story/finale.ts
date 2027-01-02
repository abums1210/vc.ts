import {
  BlipColor,
  Button,
  Fade,
  GangType,
  Interior,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  RadarSprite,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Vec3,
  loadModels,
  releaseModels,
  runMission,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface SafeRaider {
  ped: Char;
  post: Vec3;
  timer: number;
  cash: number;
  flag: number;
  stuckTimer: number;
  stuckPos: Vec3;
}

interface RoofGuardSpec {
  pos: Vec3;
  model: number;
  stayInPlace: boolean;
  crouch: boolean;
}

interface RoofBarrelSpec {
  model: number;
  pos: Vec3;
  targetable?: boolean;
}

interface BossGuardSpec {
  spawnPos: Vec3;
  model: number;
  prereqIdx: number;
  prereqMinFlag: number;
  checkObscured: boolean;
  waypoints: readonly [number, number][];
  crouchAfterStop: boolean;
  initialDelay: number;
}

interface BossGuardState {
  ped: Char;
  flag: number;
  timer: number;
}

interface CreditsShot {
  camPos: Vec3;
  lookAt: Vec3;
  hour: number;
  min: number;
  pedPos: Vec3;
}

interface FinaleState {
  raiders: SafeRaider[];
  bossGuards: BossGuardState[];
  limos: Car[];
  crouchTimer: number;
  inScriptedCutscene: number;
  holdOffShootingTimer: number;
  storedScore: number;
  vanceFlag: number;
  vanceTimer: number;
  sonniFlag: number;
  sonniTimer: number;
  audioBitFlag: number;
  avoidCrashCount: number;
  playerHeading: number;
  healthMsg: number;
  atSafeMsg: number;
  healthBlipAdded: number;
  playerAtMansion: number;
}

const SAFE_POS: Vec3 = { x: -373.2288, y: -597.0028, z: 24.7818 };
const MANSION_OFFSET: Vec3 = { x: -378.62, y: -552.676, z: 18.534 };
const MISSION_MODELS: readonly number[] = [STRETCH, RUGER, TEC9, COLT45];

const FIN1_LINES: readonly CutsceneLine[] = [
  { time: 1085, key: 'FIN1_01' },
  { time: 1924, key: 'FIN1_02' },
  { time: 5027, key: 'FIN1_03' },
  { time: 7525, key: 'FIN1_04' },
  { time: 10739, key: 'FIN1_05' },
  { time: 13469, key: 'FIN1_06' },
  { time: 19005, key: 'FIN1_07' },
  { time: 24137, key: 'FIN1_08' },
  { time: 26080, key: 'FIN1_09' },
  { time: 30104, key: 'FIN1_10' },
  { time: 32108, key: 'FIN1_11' },
  { time: 34187, key: 'FIN1_12' },
  { time: 39927, key: 'FIN1_13' },
  { time: 45104, key: 'FIN1_14' },
];

const FIN2_LINES: readonly CutsceneLine[] = [
  { time: 3853, key: 'FIN2_01' },
  { time: 6297, key: 'FIN2_02' },
  { time: 8417, key: 'FIN2_03' },
  { time: 10472, key: 'FIN2_04' },
  { time: 12387, key: 'FIN2_05' },
  { time: 13627, key: 'FIN2_06' },
  { time: 16943, key: 'FIN2_07' },
  { time: 18730, key: 'FIN2_08' },
  { time: 22330, key: 'FIN2_09' },
  { time: 25267, key: 'FIN2_10' },
  { time: 30987, key: 'FIN2_11' },
  { time: 32780, key: 'FIN2_12' },
  { time: 36617, key: 'FIN2_13' },
  { time: 37728, key: 'FIN2_14' },
  { time: 40994, key: 'FIN2_15' },
  { time: 45718, key: 'FIN2_16' },
  { time: 49615, key: 'FIN2_17' },
  { time: 53574, key: 'FIN2_18' },
  { time: 58188, key: 'FIN2_19' },
  { time: 60272, key: 'FIN2_20' },
  { time: 66249, key: 'FIN2_21' },
  { time: 68133, key: 'FIN2_22' },
  { time: 73431, key: 'FIN2_23' },
  { time: 76741, key: 'FIN2_24' },
  { time: 78116, key: 'FIN2_25' },
  { time: 80094, key: 'FIN2_26' },
  { time: 83916, key: 'FIN2_27' },
  { time: 84910, key: 'FIN2_28' },
];

const FIN3_LINES: readonly CutsceneLine[] = [
  { time: 12797, key: 'FIN3_01' },
  { time: 14715, key: 'FIN3_02' },
  { time: 17875, key: 'FIN3_03' },
  { time: 19401, key: 'FIN3_04' },
  { time: 21176, key: 'FIN3_05' },
  { time: 26212, key: 'FIN3_06' },
  { time: 29463, key: 'FIN3_07' },
  { time: 32477, key: 'FIN3_08' },
  { time: 36719, key: 'FIN3_09' },
  { time: 39025, key: 'FIN3_10' },
  { time: 41031, key: 'FIN3_11' },
  { time: 43337, key: 'FIN3_12' },
  { time: 47738, key: 'FIN3_13' },
  { time: 49016, key: 'FIN3_14' },
  { time: 54048, key: 'FIN3_15' },
  { time: 57610, key: 'FIN3_16' },
  { time: 59960, key: 'FIN3_17' },
  { time: 62722, key: 'FIN3_18' },
  { time: 64406, key: 'FIN3_19' },
  { time: 69535, key: 'FIN3_20' },
  { time: 74550, key: 'FIN3_21' },
  { time: 77761, key: 'FIN3_22' },
  { time: 81486, key: 'FIN3_23' },
];

const RAIDER_POSTS: readonly Vec3[] = [
  { x: -373.7542, y: -590.6248, z: 24.2896 },
  { x: -381.0802, y: -595.4677, z: 24.7818 },
  { x: -378.687, y: -597.9142, z: 24.7818 },
  { x: -382.3163, y: -589.9626, z: 24.2934 },
  { x: -379.9821, y: -591.7104, z: 24.5318 },
  { x: -380.1006, y: -586.4345, z: 24.2804 },
  { x: -374.6616, y: -586.1156, z: 24.2952 },
  { x: -376.7446, y: -586.6362, z: 24.2921 },
  { x: -378.8374, y: -591.7079, z: 24.5318 },
];

const RAIDER_FOOT_SPAWNS: readonly { pos: Vec3; model: number }[] = [
  { pos: { x: -354.0382, y: -527.9669, z: 11.7155 }, model: SPECIAL04 },
  { pos: { x: -390.1438, y: -541.0243, z: 16.2431 }, model: SPECIAL03 },
  { pos: { x: -458.3071, y: -606.5378, z: 11.7988 }, model: SPECIAL04 },
  { pos: { x: -455.4113, y: -561.619, z: 11.762 }, model: SPECIAL03 },
  { pos: { x: -412.1893, y: -605.7213, z: 16.2433 }, model: SPECIAL04 },
  { pos: { x: -370.0882, y: -615.1937, z: 9.3386 }, model: SPECIAL03 },
  { pos: { x: -335.9248, y: -579.002, z: 18.5231 }, model: SPECIAL03 },
  { pos: { x: -329.9831, y: -582.3398, z: 34.5103 }, model: SPECIAL04 },
];

const ROOF_GUARD_SPECS: readonly RoofGuardSpec[] = [
  { pos: { x: -358.986, y: -573.551, z: 35.9023 }, model: SPECIAL03, stayInPlace: false, crouch: false },
  { pos: { x: -360.4153, y: -581.7871, z: 35.9036 }, model: SPECIAL04, stayInPlace: true, crouch: false },
  { pos: { x: -358.8662, y: -572.5509, z: 35.9024 }, model: SPECIAL04, stayInPlace: true, crouch: true },
  { pos: { x: -360.1348, y: -576.5894, z: 35.9036 }, model: SPECIAL03, stayInPlace: true, crouch: false },
  { pos: { x: -359.1239, y: -578.4683, z: 35.9022 }, model: SPECIAL04, stayInPlace: false, crouch: false },
  { pos: { x: -357.0746, y: -575.2473, z: 35.9037 }, model: SPECIAL03, stayInPlace: true, crouch: false },
];

const ROOF_BARRELS: readonly RoofBarrelSpec[] = [
  { model: barrel2, pos: { x: -359.73, y: -580.773, z: 36.291 } },
  { model: barrel2, pos: { x: -358.514, y: -581.288, z: 36.291 } },
  { model: barrel2, pos: { x: -358.991, y: -582.344, z: 36.291 } },
  { model: barrel2, pos: { x: -360.921, y: -573.17, z: 37.412 } },
  { model: barrel2, pos: { x: -361.612, y: -573.052, z: 36.291 } },
  { model: barrel2, pos: { x: -360.718, y: -573.451, z: 36.291 } },
  { model: barrel2, pos: { x: -361.612, y: -573.947, z: 36.291 } },
  { model: barrel2, pos: { x: -360.917, y: -572.457, z: 36.291 } },
  { model: barrel2, pos: { x: -360.024, y: -571.964, z: 36.291 } },
  { model: barrel2, pos: { x: -360.917, y: -571.564, z: 36.291 } },
  { model: barrel4, pos: { x: -365.268, y: -581.761, z: 36.281 }, targetable: true },
  { model: barrel2, pos: { x: -344.03, y: -574.41, z: 36.291 } },
  { model: barrel2, pos: { x: -344.646, y: -575.077, z: 36.291 } },
  { model: barrel2, pos: { x: -344.081, y: -575.753, z: 36.291 } },
  { model: barrel2, pos: { x: -343.878, y: -576.62, z: 36.291 } },
  { model: barrel2, pos: { x: -344.491, y: -577.278, z: 36.291 } },
  { model: barrel2, pos: { x: -344.317, y: -576.168, z: 37.412 } },
  { model: barrel2, pos: { x: -344.691, y: -576.371, z: 36.291 } },
];

const BOSS_GUARD_SPECS: readonly BossGuardSpec[] = [
  {
    spawnPos: { x: -377.4021, y: -556.0059, z: 18.6338 },
    model: SPECIAL03,
    prereqIdx: -1,
    prereqMinFlag: 0,
    checkObscured: false,
    waypoints: [[-376.9825, -559.1848]],
    crouchAfterStop: true,
    initialDelay: 1500,
  },
  {
    spawnPos: { x: -379.5223, y: -556.0323, z: 18.6338 },
    model: SPECIAL04,
    prereqIdx: -1,
    prereqMinFlag: 0,
    checkObscured: false,
    waypoints: [[-382.3959, -563.701]],
    crouchAfterStop: false,
    initialDelay: 2000,
  },
  {
    spawnPos: { x: -384.182, y: -553.5216, z: 18.5431 },
    model: SPECIAL04,
    prereqIdx: 1,
    prereqMinFlag: 2,
    checkObscured: false,
    waypoints: [
      [-379.5186, -553.2346],
      [-379.5223, -556.0323],
      [-383.4772, -558.1151],
    ],
    crouchAfterStop: false,
    initialDelay: 0,
  },
  {
    spawnPos: { x: -373.98, y: -553.4843, z: 18.5448 },
    model: SPECIAL03,
    prereqIdx: 0,
    prereqMinFlag: 2,
    checkObscured: false,
    waypoints: [
      [-377.2835, -553.6105],
      [-377.4021, -556.0059],
      [-373.7734, -558.1152],
    ],
    crouchAfterStop: false,
    initialDelay: 0,
  },
  {
    spawnPos: { x: -373.98, y: -553.4843, z: 18.5448 },
    model: SPECIAL04,
    prereqIdx: 3,
    prereqMinFlag: 2,
    checkObscured: false,
    waypoints: [
      [-377.2835, -553.6105],
      [-377.4021, -556.0059],
    ],
    crouchAfterStop: false,
    initialDelay: 0,
  },
  {
    spawnPos: { x: -384.182, y: -553.5216, z: 18.5431 },
    model: SPECIAL04,
    prereqIdx: 2,
    prereqMinFlag: 2,
    checkObscured: false,
    waypoints: [
      [-379.5186, -553.2346],
      [-379.5223, -556.0323],
    ],
    crouchAfterStop: false,
    initialDelay: 0,
  },
  {
    spawnPos: { x: -357.9117, y: -560.4049, z: 18.5529 },
    model: SPECIAL03,
    prereqIdx: 3,
    prereqMinFlag: 3,
    checkObscured: false,
    waypoints: [[-370.8983, -561.2952]],
    crouchAfterStop: true,
    initialDelay: 0,
  },
  {
    spawnPos: { x: -357.9117, y: -560.4049, z: 18.5529 },
    model: SPECIAL03,
    prereqIdx: 6,
    prereqMinFlag: 2,
    checkObscured: false,
    waypoints: [[-365.2909, -557.8369]],
    crouchAfterStop: false,
    initialDelay: 0,
  },
  {
    spawnPos: { x: -358.561, y: -560.1335, z: 26.5396 },
    model: SPECIAL04,
    prereqIdx: 6,
    prereqMinFlag: 2,
    checkObscured: false,
    waypoints: [[-380.1727, -560.6678]],
    crouchAfterStop: false,
    initialDelay: 0,
  },
  {
    spawnPos: { x: -358.561, y: -560.1335, z: 26.5396 },
    model: SPECIAL03,
    prereqIdx: 8,
    prereqMinFlag: 1,
    checkObscured: true,
    waypoints: [[-375.5527, -560.7495]],
    crouchAfterStop: false,
    initialDelay: 0,
  },
  {
    spawnPos: { x: -358.561, y: -560.1335, z: 26.5396 },
    model: SPECIAL04,
    prereqIdx: 9,
    prereqMinFlag: 2,
    checkObscured: false,
    waypoints: [[-365.4941, -560.3325]],
    crouchAfterStop: true,
    initialDelay: 0,
  },
];

const CREDITS_SHOTS: readonly CreditsShot[] = [
  { camPos: { x: 315.4413, y: -606.3295, z: 10.9994 }, lookAt: { x: 315.8044, y: -605.4032, z: 11.1004 }, hour: 18, min: 0, pedPos: { x: 315.4413, y: -606.3295, z: 10.9994 } },
  { camPos: { x: -57.009, y: -1579.4728, z: 11.6604 }, lookAt: { x: -57.1214, y: -1578.4846, z: 11.765 }, hour: 14, min: 0, pedPos: { x: -57.009, y: -1579.4728, z: 11.6604 } },
  { camPos: { x: -31.4477, y: -942.5128, z: 11.2897 }, lookAt: { x: -30.4814, y: -942.2845, z: 11.4088 }, hour: 15, min: 0, pedPos: { x: -31.4477, y: -942.5128, z: 11.2897 } },
  { camPos: { x: 527.1948, y: -1101.6581, z: 12.3979 }, lookAt: { x: 526.1959, y: -1101.6124, z: 12.4088 }, hour: 12, min: 0, pedPos: { x: 527.1948, y: -1101.6581, z: 12.3979 } },
  { camPos: { x: 329.8244, y: -1123.4187, z: 29.418 }, lookAt: { x: 329.5483, y: -1122.4576, z: 29.4027 }, hour: 2, min: 0, pedPos: { x: 329.8244, y: -1123.4187, z: 29.418 } },
  { camPos: { x: 420.3749, y: -179.7319, z: 12.2077 }, lookAt: { x: 420.3214, y: -178.7335, z: 12.193 }, hour: 11, min: 0, pedPos: { x: 420.3749, y: -179.7319, z: 12.2077 } },
  { camPos: { x: -397.3825, y: 22.9746, z: 47.9553 }, lookAt: { x: -396.5451, y: 23.4814, z: 47.7505 }, hour: 5, min: 45, pedPos: { x: -391.2471, y: 26.5135, z: 25.2721 } },
];

async function runTimedCutsceneLines(lines: readonly CutsceneLine[], fadeOutAt: number): Promise<void> {
  let i: number;
  let csTime: number;

  csTime = Cutscene.GetTime();
  for (i = 0; i < lines.length; i++) {
    while (csTime < lines[i].time) {
      await asyncWait(0);
      csTime = Cutscene.GetTime();
    }
    Text.PrintNow(lines[i].key, 10000, TextStyle.Middle);
  }
  while (csTime < fadeOutAt) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
  }
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.Out);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  while (!Cutscene.HasFinished()) {
    await asyncWait(0);
  }
  World.SwitchRubbish(true);
  Cutscene.Clear();
}

async function playOpeningCutscenes(): Promise<void> {
  let i: number;

  Streaming.LoadSpecialCharacter(1, 'csplay');
  Streaming.LoadSpecialCharacter(2, 'csken');
  Streaming.LoadSpecialCharacter(3, 'csbuddy');
  Streaming.LoadScene(-378.466, -596.1799, 24.7818);
  Streaming.LoadAllModelsNow();
  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3)
  ) {
    await asyncWait(0);
  }

  Cutscene.LoadUncompressedAnim('csplay');
  Cutscene.LoadUncompressedAnim('csken');
  Cutscene.LoadUncompressedAnim('csbuddy');
  Cutscene.Load('FIN');
  Camera.SetNearClip(0.1);
  Cutscene.SetOffset(MANSION_OFFSET.x, MANSION_OFFSET.y, MANSION_OFFSET.z);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('csplay');
  $.cs_ken = CutsceneObject.Create(SPECIAL02);
  $.cs_ken.setAnim('csken');
  $.cs_buddy = CutsceneObject.Create(SPECIAL03);
  $.cs_buddy.setAnim('csbuddy');

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();
  await runTimedCutsceneLines(FIN1_LINES, 52998);

  Streaming.LoadSpecialCharacter(1, 'csplay');
  Streaming.LoadSpecialCharacter(2, 'csken');
  Streaming.LoadSpecialCharacter(3, 'csbuddy');
  Streaming.LoadSpecialCharacter(4, 'cssonny');
  Streaming.LoadSpecialCharacter(5, 'sfrenda');
  Streaming.LoadSpecialCharacter(6, 'sgoona');
  Streaming.LoadSpecialCharacter(7, 'sgoonb');
  Streaming.LoadSpecialModel(CUTOBJ01, 'delcase');
  Streaming.LoadScene(-378.466, -596.1799, 24.7818);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasSpecialCharacterLoaded(4) ||
    !Streaming.HasSpecialCharacterLoaded(5) ||
    !Streaming.HasSpecialCharacterLoaded(6) ||
    !Streaming.HasSpecialCharacterLoaded(7) ||
    !Streaming.HasModelLoaded(CUTOBJ01)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('FIN_2');
  Camera.SetNearClip(0.1);
  Cutscene.SetOffset(MANSION_OFFSET.x, MANSION_OFFSET.y, MANSION_OFFSET.z);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('csplay');
  $.cs_ken = CutsceneObject.Create(SPECIAL02);
  $.cs_ken.setAnim('csken');
  $.cs_buddy = CutsceneObject.Create(SPECIAL03);
  $.cs_buddy.setAnim('csbuddy');
  $.cs_sonny = CutsceneObject.Create(SPECIAL04);
  $.cs_sonny.setAnim('cssonny');
  $.cs_sfrenda = CutsceneObject.Create(SPECIAL05);
  $.cs_sfrenda.setAnim('sfrenda');
  $.cs_sgoona = CutsceneObject.Create(SPECIAL06);
  $.cs_sgoona.setAnim('sgoona');
  $.cs_sgoonb = CutsceneObject.Create(SPECIAL07);
  $.cs_sgoonb.setAnim('sgoonb');
  $.cs_lwchara = CutsceneObject.Create(CUTOBJ01);
  $.cs_lwchara.setAnim('delcase');

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();
  await runTimedCutsceneLines(FIN2_LINES, 86980);

  for (i = 1; i <= 7; i++) {
    Streaming.UnloadSpecialCharacter(i);
  }
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  World.SetPedDensityMultiplier(1.0);
  World.ClearArea(-354.419, -569.529, 30.0, 200.0, false);
}

function configureVance(ped: Char): void {
  ped.shutUp(true);
  ped.clearThreatSearch();
  ped.setPersonality(PedStat.ToughGuy);
  ped.setThreatSearch(1);
  ped.giveWeapon(WeaponType.Ruger, 9999);
  ped.setHealth(1000);
  ped.setAccuracy(85);
  ped.setStayInSamePlace(true);
  ped.setOnlyDamagedByPlayer(true);
  ped.setCanBeDamagedByMembersOfGang(GangType.Player, false);
  ped.setCanBeDamagedByMembersOfGang(GangType.Street, false);
  ped.setSuffersCriticalHits(false);
  ped.setCanBeShotInVehicle(false);
}

function configureRoofGoon(ped: Char): void {
  ped.setStayInSamePlace(true);
  ped.giveWeapon(WeaponType.Pistol, 9999);
  ped.clearThreatSearch();
  ped.setThreatSearch(1);
  ped.setHeedThreats(true);
  ped.setPersonality(PedStat.ToughGuy);
  ped.turnToFaceChar($.scplayer);
}

function createBossGuardPed(model: number, pos: Vec3): Char {
  let ped: Char;

  ped = Char.Create(PedType.Gang3, model, pos.x, pos.y, pos.z);
  ped.setStayInSamePlace(true);
  ped.giveWeapon(WeaponType.Tec9, 9999);
  ped.setAccuracy(75);
  ped.clearThreatSearch();
  ped.setThreatSearch(1);
  ped.setHeedThreats(true);
  ped.setPersonality(PedStat.ToughGuy);
  return ped;
}

function deleteAllCombatants(state: FinaleState): void {
  let i: number;

  for (i = 0; i < state.raiders.length; i++) {
    state.raiders[i].ped.delete();
  }
  for (i = 0; i < state.bossGuards.length; i++) {
    state.bossGuards[i].ped.delete();
  }
}

function markRoofGuardsNoLongerNeeded(state: FinaleState): void {
  let i: number;

  for (i = 0; i < 7; i++) {
    state.bossGuards[i].ped.markAsNoLongerNeeded();
  }
}

function spawnRandomRaider(limos: Car[]): Char {
  let idx: number;
  let coords: Vec3;
  let limoIdx: number;
  let limoModel: number;
  let footSpec: { pos: Vec3; model: number };
  let ped: Char;

  idx = Math.RandomIntInRange(0, 11);
  ped = -1 as unknown as Char;

  if (idx <= 2) {
    limoIdx = idx;
    limoModel = idx === 1 ? SPECIAL04 : SPECIAL03;
    if (!Car.IsDead(limos[limoIdx]) && limos[limoIdx].isPassengerSeatFree(1)) {
      coords = limos[limoIdx].getCoordinates();
      if (!Camera.IsPointOnScreen(coords.x, coords.y, coords.z, 4.0)) {
        ped = Char.CreateAsPassenger(limos[limoIdx], PedType.Gang3, limoModel, 1);
      }
    }
  } else {
    footSpec = RAIDER_FOOT_SPAWNS[idx - 3];
    if (!World.IsPointObscuredByAMissionEntity(footSpec.pos.x, footSpec.pos.y, footSpec.pos.z, 1.0, 1.0, 2.0)) {
      if (!Camera.IsPointOnScreen(footSpec.pos.x, footSpec.pos.y, footSpec.pos.z, 2.0)) {
        ped = Char.Create(PedType.Gang3, footSpec.model, footSpec.pos.x, footSpec.pos.y, footSpec.pos.z);
      }
    }
  }

  if (+ped !== -1) {
    ped.setStayInSamePlace(true);
    ped.giveWeapon(WeaponType.Tec9, 9999);
    ped.clearThreatSearch();
    ped.setThreatSearch(1);
    ped.setCeaseAttackTimer(1500);
    ped.setHeedThreats(true);
    ped.setPersonality(PedStat.ToughGuy);
    ped.setAccuracy(75);
  }
  return ped;
}

function updateSafeRaider(raider: SafeRaider, state: FinaleState, gameTimer: number): void {
  let i: number;
  let someoneTaxing: boolean;
  let score: number;
  let coords: Vec3;

  if (raider.flag === 0 && raider.ped.locateOnFoot3D(SAFE_POS.x, SAFE_POS.y, SAFE_POS.z, 1.0, 1.0, 2.0, false)) {
    if (raider.ped.isObjNoObj()) {
      raider.ped.setHeading(226.1973);
      raider.ped.setMoney(raider.cash);
      raider.ped.clearFollowPath();
      raider.ped.setIdle();
      raider.ped.setObjNoObj();
      raider.ped.setCrouch(true, 999999999);
      state.crouchTimer = gameTimer + 1000;
      raider.flag = 2;
    }
  }

  if (raider.flag === 0) {
    if (gameTimer > raider.timer) {
      if (!raider.ped.isInAnyCar()) {
        someoneTaxing = false;
        for (i = 0; i < state.raiders.length; i++) {
          if (state.raiders[i].flag === 2) {
            someoneTaxing = true;
            break;
          }
        }
        if (!someoneTaxing) {
          raider.ped.followPath(SAFE_POS.x, SAFE_POS.y, SAFE_POS.z, 4.0, 1);
        } else {
          raider.ped.followPath(raider.post.x, raider.post.y, raider.post.z, 3.0, 1);
        }
        raider.timer = gameTimer + 1000;
      } else {
        raider.ped.setObjLeaveAnyCar();
      }
    }
    if (raider.ped.locateOnFoot3D(raider.post.x, raider.post.y, raider.post.z, 1.0, 1.0, 2.0, false)) {
      raider.ped.setObjNoObj();
      raider.ped.clearFollowPath();
      raider.ped.setIdle();
      if (!$.player1.isInArea3D(-386.123, -599.355, 24.786, -370.926, -584.437, 31.667, false)) {
        raider.ped.turnToFaceCoord(-378.4397, -582.1611, 24.2722);
      } else {
        raider.ped.setObjKillPlayerOnFoot($.player1);
      }
      raider.timer = gameTimer + 3000;
      raider.flag = 3;
    }
  }

  if (raider.flag === 2) {
    if (raider.ped.locateOnFoot3D(SAFE_POS.x, SAFE_POS.y, SAFE_POS.z, 1.0, 1.0, 2.0, false) && raider.ped.isObjNoObj()) {
      if (state.crouchTimer < gameTimer) {
        raider.ped.setCrouch(true, 999999999);
      }
      score = $.player1.storeScore();
      if (score < 1) {
        Text.PrintNow('FIN_B7', 5000, TextStyle.Middle);
        FAIL('mission_failed');
      }
      $.player1.addScore(-1);
      raider.cash += 1;
      raider.ped.setMoney(raider.cash);
    }
  } else if (!raider.ped.isInArea3D(-386.507, -600.089, 24.286, -370.542, -583.413, 31.667, false)) {
    if (raider.ped.locateOnFoot3D(raider.stuckPos.x, raider.stuckPos.y, raider.stuckPos.z, 2.0, 2.0, 2.0, false)) {
      if (raider.stuckTimer > gameTimer) {
        raider.ped.markAsNoLongerNeeded();
      }
    } else {
      raider.stuckTimer = gameTimer + 5000;
      coords = raider.ped.getCoordinates();
      raider.stuckPos.x = coords.x;
      raider.stuckPos.y = coords.y;
      raider.stuckPos.z = coords.z;
    }
  }
}

function updateLancePhase(state: FinaleState, gameTimer: number): void {
  let i: number;
  let spec: RoofGuardSpec;
  let barrel: ScriptObject;
  let coords: Vec3;
  let onStairsOrLower: boolean;

  if (state.vanceFlag === -1) {
    if (gameTimer > state.vanceTimer) {
      if ($.player1.locateAnyMeans3D(-378.523, -579.67, 27.284, 6.0, 4.0, 3.0, false)) {
        state.vanceFlag = 0;
      } else if ($.player1.locateAnyMeans3D(-378.551, -591.784, 28.232, 8.114, 8.0, 3.44, false)) {
        Text.PrintNow('FIN_B1', 200, TextStyle.Middle);
      } else {
        Text.PrintNow('DEFSAFE', 200, TextStyle.Middle);
      }
    }
    return;
  }

  if (state.vanceFlag === 0) {
    deleteAllCombatants(state);
    $.vance = Char.Create(PedType.Special, SPECIAL01, -357.6711, -559.5632, 26.5411);
    configureVance($.vance);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'FIN_3' as unknown as number);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'FIN_1b' as unknown as number);
    $.vance.setObjRunToCoord(-362.1062, -559.4869);
    $.vance.setUsePednodeSeek(false);
    $.player1.setControl(false);
    Game.SetEveryoneIgnorePlayer($.player1, true);
    Hud.SwitchWidescreen(true);
    Game.SetAllCarsCanBeDamaged(false);
    state.inScriptedCutscene = 1;
    World.ClearArea(-378.0434, -579.1422, 18.5385, 2.0, true);
    $.player1.setCoordinates(-378.0434, -579.1422, 18.5385);
    $.dummy_player = Char.Create(PedType.CivMale, 0, -378.4288, -582.1033, 24.2735);
    $.dummy_player.giveWeapon(WeaponType.Python, 9);
    $.dummy_player.turnToFaceChar($.vance);
    $.dummy_player.clearThreatSearch();
    $.dummy_player.shutUp(true);
    Camera.SetFixedPosition(-379.238, -583.7946, 26.1261, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-378.7026, -582.9524, 26.0619, SwitchType.JumpCut);
    state.vanceFlag = 1;
    return;
  }

  if (Char.IsDead($.vance)) {
    if (state.vanceFlag !== -11) {
      if (state.audioBitFlag === 6 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
        Text.PrintNow('FIN_5', 5000, TextStyle.Middle);
        state.audioBitFlag = 7;
      }
      $.vance.markAsNoLongerNeeded();
      markRoofGuardsNoLongerNeeded(state);
      state.vanceTimer = gameTimer + 3000;
      state.vanceFlag = -11;
    }
    return;
  }

  if (state.vanceFlag > 4 && state.vanceFlag < 12 && state.vanceTimer < gameTimer) {
    Text.PrintNow('FIN_B1', 5000, TextStyle.Middle);
    state.vanceTimer = gameTimer + 10000;
  }

  onStairsOrLower =
    $.player1.locateAnyMeans3D(-330.993, -578.541, 20.332, 3.134, 1.732, 1.81, false) ||
    $.player1.locateAnyMeans3D(-330.8983, -578.8625, 11.6069, 2.0, 2.0, 2.0, false);

  if (state.vanceFlag === 1) {
    if ($.vance.locateStoppedOnFoot2D(-362.1062, -559.4869, 1.0, 1.0, false) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      if (!Char.IsDead($.dummy_player)) {
        $.vance.setObjAimGunAtChar($.dummy_player);
      }
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Text.PrintNow('FIN_3', 5000, TextStyle.Middle);
      state.vanceTimer = gameTimer + 500;
      state.vanceFlag = 2;
    }
  } else if (state.vanceFlag === 2) {
    if (state.vanceTimer < gameTimer) {
      if (!Char.IsDead($.dummy_player)) {
        state.playerHeading = $.dummy_player.getHeading();
      }
      state.playerHeading += 12.0;
      if (state.playerHeading > 325.2151) {
        state.playerHeading = 325.2151;
        if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
          Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
          Text.PrintNow('FIN_1B', 5000, TextStyle.Middle);
          if (!Char.IsDead($.dummy_player)) {
            $.dummy_player.setObjAimGunAtChar($.vance);
          }
          Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'FIN_2b' as unknown as number);
          state.vanceFlag = 3;
        }
      }
      if (!Char.IsDead($.dummy_player)) {
        $.dummy_player.setHeading(state.playerHeading);
        $.dummy_player.stopLooking();
        $.dummy_player.lookAtCharAlways($.vance);
      }
    }
  } else if (state.vanceFlag === 3) {
    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      Camera.SetFixedPosition(-362.8571, -557.6577, 28.198, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-362.9028, -558.6328, 27.9812, SwitchType.JumpCut);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Text.PrintNow('FIN_2B', 5000, TextStyle.Middle);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'FIN_1a' as unknown as number);
      if (!Char.IsDead($.dummy_player)) {
        $.dummy_player.stopLooking();
      }
      state.vanceTimer = gameTimer + 1100;
      state.vanceFlag = 4;
    }
  } else if (state.vanceFlag === 4) {
    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && state.vanceTimer < gameTimer) {
      $.scplayer.setObjNoObj();
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'FIN_4' as unknown as number);
      state.vanceFlag = 5;
    }
  } else if (state.vanceFlag === 5) {
    if (state.avoidCrashCount === 2) {
      $.dummy_player.delete();
      World.ClearArea(-378.4288, -582.1033, 24.2735, 2.0, true);
      $.player1.setCoordinates(-378.4288, -582.1033, 24.2735);
      $.player1.setHeading(state.playerHeading);
      $.player1.setControl(true);
      $.player1.setHealth(200);
      $.player1.addArmour(200);
      Game.SetEveryoneIgnorePlayer($.player1, false);
      Hud.SwitchWidescreen(false);
      Game.SetAllCarsCanBeDamaged(true);
      Camera.SetBehindPlayer();
      Camera.RestoreJumpcut();
      state.holdOffShootingTimer = gameTimer + 400;
      state.inScriptedCutscene = 0;
      Text.PrintNow('FIN_B1', 10000, TextStyle.Middle);
    }
    state.avoidCrashCount += 1;
    if (state.avoidCrashCount > 2) {
      if ($.vance.hasBeenDamagedByWeapon(WeaponType.AnyWeapon) || $.player1.locateAnyMeans3D(-378.523, -561.41, 29.034, 18.0, 6.0, 2.5, false)) {
        $.vance.setObjSprintToCoord(-335.4508, -560.4796);
        $.vance.setUsePednodeSeek(false);
        state.vanceFlag = 6;
      } else if (state.holdOffShootingTimer < gameTimer) {
        $.vance.setObjKillPlayerOnFoot($.player1);
      }
    }
  } else if (state.vanceFlag === 6) {
    if ($.vance.locateOnFoot2D(-347.6153, -559.3744, 2.0, 2.0, false)) {
      $.vance.delete();
      $.vance = Char.Create(PedType.Special, SPECIAL01, -335.4508, -560.4796, 26.538);
      configureVance($.vance);
      $.vance.setObjKillPlayerOnFoot($.player1);
      state.vanceFlag = 7;
    }
  } else if (state.vanceFlag === 7) {
    if ($.vance.isShooting() || $.player1.locateAnyMeans3D(-347.4754, -559.3594, 27.5816, 2.0, 2.0, 2.0, false) || $.vance.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      state.vanceFlag = 8;
    }
    if (onStairsOrLower) {
      state.vanceTimer = -9999;
      state.vanceFlag = 12;
    }
  } else if (state.vanceFlag === 8) {
    if ($.player1.locateAnyMeans3D(-347.4754, -559.3594, 27.5816, 2.0, 2.0, 2.0, false) || $.vance.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      $.vance.setObjSprintToCoord(-334.3681, -579.2608);
      $.vance.setUsePednodeSeek(false);
      state.vanceFlag = 9;
    }
    if (onStairsOrLower) {
      state.vanceTimer = -9999;
      state.vanceFlag = 12;
    }
  } else if (state.vanceFlag === 9) {
    if ($.vance.locateOnFoot2D(-336.135, -567.6742, 2.0, 2.0, false)) {
      $.vance.delete();
      $.vance = Char.Create(PedType.Special, SPECIAL01, -334.3681, -579.2608, 26.5109);
      configureVance($.vance);
      $.vance.setObjKillPlayerOnFoot($.player1);
      state.vanceFlag = 10;
    }
  } else if (state.vanceFlag === 10) {
    if ($.vance.isShooting() || $.player1.locateAnyMeans3D(-336.1548, -565.9336, 27.5698, 2.0, 2.0, 2.0, false) || $.vance.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      state.vanceFlag = 11;
    }
    if (onStairsOrLower) {
      state.vanceTimer = -9999;
      state.vanceFlag = 12;
    }
  } else if (state.vanceFlag === 11) {
    if ($.player1.locateAnyMeans3D(-336.1548, -565.9336, 27.5698, 2.0, 2.0, 2.0, false) || $.vance.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      $.vance.setObjSprintToCoord(-325.5564, -578.9694);
      $.vance.setUsePednodeSeek(false);
      state.vanceFlag = 12;
    }
    if (onStairsOrLower) {
      state.vanceTimer = -9999;
      state.vanceFlag = 12;
    }
  } else if (state.vanceFlag === 12) {
    if ($.vance.locateOnFoot2D(-330.0031, -578.982, 2.0, 2.0, false) || state.vanceTimer === -9999) {
      $.vance.delete();
      $.vance = Char.Create(PedType.Special, SPECIAL01, -317.6072, -580.8336, 32.5255);
      $.vance.setHeading(80.6458);
      $.vance.setCrouch(true, 999999);
      configureVance($.vance);
      $.vance.setObjKillPlayerOnFoot($.player1);
      state.vanceFlag = 13;
    }
  } else if (state.vanceFlag === 13) {
    if ($.player1.locateAnyMeans3D(-323.0355, -573.3547, 28.5367, 2.0, 2.0, 2.0, false) || onStairsOrLower || $.vance.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      $.vance.setCrouch(false, 200);
      state.vanceTimer = gameTimer - 1000;
      state.vanceFlag = 14;
      if (state.audioBitFlag === 0) {
        state.audioBitFlag = 1;
      }
    }
  } else if (state.vanceFlag === 14) {
    if ($.player1.locateAnyMeans3D(-323.0355, -573.3547, 28.5367, 2.0, 2.0, 2.0, false) || onStairsOrLower || $.vance.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      $.vance.setCrouch(false, 200);
      $.vance.setObjSprintToCoord(-318.4535, -583.2459);
      $.vance.setUsePednodeSeek(false);
      if (state.audioBitFlag === 0) {
        state.audioBitFlag = 1;
      }
      state.vanceFlag = 15;
    }
  } else if (state.vanceFlag === 15) {
    if ($.vance.locateOnFoot2D(-318.4535, -583.2459, 1.0, 1.0, false)) {
      $.vance.setObjSprintToCoord(-330.377, -582.4593);
      $.vance.setUsePednodeSeek(false);
      state.vanceFlag = 16;
    }
  } else if (state.vanceFlag === 16) {
    if ($.vance.locateOnFoot2D(-330.377, -582.4593, 1.0, 1.0, false)) {
      $.vance.setObjSprintToCoord(-330.2176, -576.3726);
      $.vance.setUsePednodeSeek(false);
      state.vanceFlag = 17;
    }
  }

  if (state.vanceFlag > 4 && state.vanceFlag < 18) {
    coords = $.player1.getCoordinates();
    if (coords.z > 35.9013) {
      state.vanceTimer = -9999;
      state.vanceFlag = 17;
    }
  }

  if (state.vanceFlag === 17) {
    if ($.vance.locateOnFoot2D(-330.2176, -576.3726, 2.0, 2.0, false) || state.vanceTimer === -9999) {
      for (i = 0; i < state.bossGuards.length; i++) {
        state.bossGuards[i].ped.delete();
      }
      $.vance.delete();
      $.vance = Char.Create(PedType.Special, SPECIAL01, -361.9369, -571.6255, 35.9036);
      configureVance($.vance);
      $.vance.setHealth(500);
      $.vance.setObjKillPlayerOnFoot($.player1);

      for (i = 0; i < ROOF_GUARD_SPECS.length; i++) {
        spec = ROOF_GUARD_SPECS[i];
        state.bossGuards[i].ped = Char.Create(PedType.Gang3, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
        configureRoofGoon(state.bossGuards[i].ped);
        if (!spec.stayInPlace) {
          state.bossGuards[i].ped.setStayInSamePlace(false);
        }
        if (spec.crouch) {
          state.bossGuards[i].ped.setCrouch(true, 99999999);
        }
        state.bossGuards[i].ped.setObjKillPlayerOnFoot($.player1);
      }

      for (i = 0; i < ROOF_BARRELS.length; i++) {
        barrel = ScriptObject.CreateNoOffset(ROOF_BARRELS[i].model, ROOF_BARRELS[i].pos.x, ROOF_BARRELS[i].pos.y, ROOF_BARRELS[i].pos.z);
        barrel.setDynamic(false);
        if (ROOF_BARRELS[i].targetable) {
          barrel.makeTargetable();
        }
      }

      $.health_pickup_on_roof.remove();
      $.health_pickup_on_roof = Pickup.Create(HEALTH, PickupType.OnStreet, -408.2314, -586.6186, 38.5);
      state.vanceFlag = 18;
    }
  } else if (state.vanceFlag === 18) {
    if ($.vance.hasBeenDamagedByWeapon(WeaponType.AnyWeapon) && state.audioBitFlag === 3) {
      state.audioBitFlag = 4;
    }
  }

  if (state.vanceFlag > 17) {
    for (i = 0; i < 7; i++) {
      if (Char.IsDead(state.bossGuards[i].ped)) {
        state.bossGuards[i].ped.markAsNoLongerNeeded();
      }
    }
  }

  if (state.audioBitFlag === 1 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
    Text.PrintNow('FIN_1A', 5000, TextStyle.Middle);
    state.audioBitFlag = 2;
  } else if (state.audioBitFlag === 2 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
    Text.PrintNow('FIN_4', 5000, TextStyle.Middle);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'FIN_1c' as unknown as number);
    state.audioBitFlag = 3;
  } else if (state.audioBitFlag === 4 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
    Text.PrintNow('FIN_1C', 5000, TextStyle.Middle);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'FIN_2c' as unknown as number);
    state.audioBitFlag = 5;
  } else if (state.audioBitFlag === 5 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
    Text.PrintNow('FIN_2C', 5000, TextStyle.Middle);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'FIN_5' as unknown as number);
    state.audioBitFlag = 6;
  }

  $.vance.clearLastWeaponDamage();
}

function updateBossGuards(state: FinaleState, gameTimer: number): void {
  let i: number;
  let spec: BossGuardSpec;
  let guard: BossGuardState;
  let prereqFlag: number;
  let wpCount: number;
  let lastWp: readonly [number, number];

  for (i = 0; i < BOSS_GUARD_SPECS.length; i++) {
    spec = BOSS_GUARD_SPECS[i];
    guard = state.bossGuards[i];

    if (spec.prereqIdx >= 0 && guard.flag === 0) {
      prereqFlag = state.bossGuards[spec.prereqIdx].flag;
      if (prereqFlag >= spec.prereqMinFlag || prereqFlag === -1) {
        if (!spec.checkObscured || !World.IsPointObscuredByAMissionEntity(spec.spawnPos.x, spec.spawnPos.y, spec.spawnPos.z, 1.0, 1.0, 2.0)) {
          guard.ped = createBossGuardPed(spec.model, spec.spawnPos);
          guard.ped.setObjRunToCoord(spec.waypoints[0][0], spec.waypoints[0][1]);
          guard.ped.setUsePednodeSeek(false);
          guard.flag = 1;
        }
      }
    }

    if (guard.flag <= 0) {
      continue;
    }

    if (Char.IsDead(guard.ped)) {
      guard.ped.markAsNoLongerNeeded();
      guard.flag = -1;
      continue;
    }

    if (guard.flag === 10) {
      guard.ped.setObjKillPlayerOnFoot($.player1);
      continue;
    }

    wpCount = spec.waypoints.length;
    if (i < 2) {
      if (guard.flag === 1 && guard.timer < gameTimer) {
        guard.ped.setObjRunToCoord(spec.waypoints[0][0], spec.waypoints[0][1]);
        guard.ped.setUsePednodeSeek(false);
        guard.flag = 2;
      } else if (guard.flag === 2 && guard.ped.locateStoppedOnFoot2D(spec.waypoints[0][0], spec.waypoints[0][1], 1.0, 1.0, false)) {
        if (spec.crouchAfterStop) {
          guard.ped.setCrouch(true, 15000);
          guard.timer = gameTimer + 800;
          guard.flag = 3;
        } else {
          if (!Char.IsDead($.dummy_player)) {
            guard.ped.setObjAimGunAtChar($.dummy_player);
          }
          guard.flag = 3;
        }
      } else if (guard.flag === 3 && spec.crouchAfterStop && guard.timer < gameTimer) {
        if (!Char.IsDead($.dummy_player)) {
          guard.ped.setObjAimGunAtChar($.dummy_player);
        }
        guard.flag = 4;
      }
    } else {
      if (guard.flag >= 1 && guard.flag < wpCount) {
        if (guard.ped.locateOnFoot2D(spec.waypoints[guard.flag - 1][0], spec.waypoints[guard.flag - 1][1], 1.0, 1.0, false)) {
          guard.ped.setObjRunToCoord(spec.waypoints[guard.flag][0], spec.waypoints[guard.flag][1]);
          guard.ped.setUsePednodeSeek(false);
          guard.flag += 1;
        }
      } else if (guard.flag === wpCount) {
        lastWp = spec.waypoints[wpCount - 1];
        if (guard.ped.locateStoppedOnFoot2D(lastWp[0], lastWp[1], 1.0, 1.0, false)) {
          if (spec.crouchAfterStop) {
            guard.ped.setCrouch(true, 15000);
            guard.timer = gameTimer + 800;
            guard.flag = wpCount + 1;
          } else {
            if (!Char.IsDead($.dummy_player)) {
              guard.ped.setObjAimGunAtChar($.dummy_player);
            }
            guard.flag = wpCount + 1;
          }
        }
      } else if (guard.flag === wpCount + 1 && spec.crouchAfterStop && guard.timer < gameTimer) {
        if (!Char.IsDead($.dummy_player)) {
          guard.ped.setObjAimGunAtChar($.dummy_player);
        }
        guard.flag = wpCount + 2;
      }
    }
  }
}

function updateSonniPhase(state: FinaleState, gameTimer: number): void {
  let i: number;

  if (state.sonniFlag === 0 && state.vanceFlag === -11) {
    if (gameTimer > state.sonniTimer && $.player1.locateAnyMeans3D(-378.671, -588.595, 28.17, 8.5, 13.0, 4.0, false)) {
      deleteAllCombatants(state);
      state.inScriptedCutscene = 1;
      $.sonni = Char.Create(PedType.Special, SPECIAL02, -378.4445, -556.8553, 18.5385);
      $.sonni.setHeading(180.0);
      $.sonni.clearThreatSearch();
      $.sonni.setPersonality(PedStat.ToughGuy);
      $.sonni.giveWeapon(WeaponType.Ruger, 9999);
      $.sonni.setStayInSamePlace(true);
      $.sonni.setHealth(1000);
      $.sonni.setAccuracy(100);
      $.sonni.setOnlyDamagedByPlayer(true);
      $.sonni.setHeedThreats(true);
      $.sonni.setAsPlayerFriend($.player1, true);
      $.sonni.setSuffersCriticalHits(false);
      $.sonni.setCanBeShotInVehicle(false);
      $.sonni.setCanBeDamagedByMembersOfGang(GangType.Player, false);
      $.sonni.setCanBeDamagedByMembersOfGang(GangType.Street, false);

      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'FIN_11a' as unknown as number);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'FIN_11b' as unknown as number);
      $.player1.setControl(false);
      Game.SetEveryoneIgnorePlayer($.player1, true);
      Hud.SwitchWidescreen(true);
      Game.SetAllCarsCanBeDamaged(false);
      World.SetPedDensityMultiplier(0.0);
      World.ClearArea(-354.419, -569.529, 30.0, 200.0, false);
      World.ClearArea(-378.0434, -579.1422, 18.5385, 2.0, true);
      $.player1.setCoordinates(-378.0434, -579.1422, 18.5385);

      $.dummy_player = Char.Create(PedType.CivMale, 0, -378.7225, -581.9664, 24.2737);
      $.dummy_player.giveWeapon(WeaponType.Python, 9);
      $.dummy_player.clearThreatSearch();
      $.dummy_player.setObjGotoCoordOnFoot(-378.7615, -578.0532);
      $.dummy_player.setUsePednodeSeek(false);
      $.dummy_player.shutUp(true);

      for (i = 0; i < state.bossGuards.length; i++) {
        state.bossGuards[i].flag = 0;
        state.bossGuards[i].timer = 0;
      }

      state.bossGuards[0].ped = createBossGuardPed(BOSS_GUARD_SPECS[0].model, BOSS_GUARD_SPECS[0].spawnPos);
      state.bossGuards[0].ped.setObjAimGunAtChar($.dummy_player);
      state.bossGuards[0].flag = 1;
      state.bossGuards[0].timer = gameTimer + BOSS_GUARD_SPECS[0].initialDelay;

      state.bossGuards[1].ped = createBossGuardPed(BOSS_GUARD_SPECS[1].model, BOSS_GUARD_SPECS[1].spawnPos);
      state.bossGuards[1].ped.setObjAimGunAtChar($.dummy_player);
      state.bossGuards[1].flag = 1;
      state.bossGuards[1].timer = gameTimer + BOSS_GUARD_SPECS[1].initialDelay;

      Camera.SetFixedPosition(-380.8234, -580.5767, 26.8352, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-380.5664, -579.6381, 26.6052, SwitchType.JumpCut);
      $.sonni.setObjKillPlayerOnFoot($.player1);
      state.sonniFlag = 1;
    }
    return;
  }

  if (state.sonniFlag <= 0) {
    return;
  }

  if (Char.IsDead($.sonni)) {
    if (state.sonniFlag !== -11) {
      $.sonni.markAsNoLongerNeeded();
      for (i = 0; i < state.bossGuards.length; i++) {
        state.bossGuards[i].ped.markAsNoLongerNeeded();
      }
      state.sonniTimer = gameTimer + 3000;
      state.sonniFlag = -11;
    }
    return;
  }

  if (state.sonniFlag === 1) {
    if (!Char.IsDead($.dummy_player) && $.dummy_player.locateOnFoot2D(-378.7615, -578.0532, 1.0, 1.0, false)) {
      state.sonniFlag = 2;
    }
  } else if (state.sonniFlag === 2) {
    if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Text.PrintNow('FIN_11A', 5000, TextStyle.Middle);
      state.sonniFlag = 3;
    }
  } else if (state.sonniFlag === 3) {
    if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2) && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
      Text.PrintNow('FIN_11B', 5000, TextStyle.Middle);
      if (!Char.IsDead($.dummy_player)) {
        $.dummy_player.setObjAimGunAtChar($.sonni);
      }
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'FIN_12a' as unknown as number);
      state.sonniFlag = 4;
    }
  } else if (state.sonniFlag === 4) {
    if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
      Camera.SetFixedPosition(-382.2642, -559.3823, 20.6255, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-381.31, -559.3243, 20.3318, SwitchType.JumpCut);
      $.sonni.setObjGotoCoordOnFoot(-378.5504, -558.9965);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Text.PrintNow('FIN_12A', 5000, TextStyle.Middle);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'FIN_12b' as unknown as number);
      state.sonniFlag = 5;
    }
  } else if (state.sonniFlag === 5) {
    if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2) && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
      Text.PrintNow('FIN_12B', 5000, TextStyle.Middle);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'FIN_12c' as unknown as number);
      state.sonniFlag = 6;
    }
  } else if (state.sonniFlag === 6) {
    if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
      $.sonni.setObjGotoCoordOnFoot(-378.5504, -558.9965);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Camera.SetFixedPosition(-381.7876, -555.27, 20.6022, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-381.1512, -556.0339, 20.4956, SwitchType.JumpCut);
      Text.PrintNow('FIN_12C', 5000, TextStyle.Middle);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'FIN_13' as unknown as number);
      state.sonniFlag = 7;
    }
  } else if (state.sonniFlag === 7) {
    if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2) && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      state.sonniTimer = gameTimer + 2000;
      $.sonni.setWaitState(WaitState.CrossRoadLook, 2000);
      state.sonniFlag = 8;
    }
  } else if (state.sonniFlag === 8) {
    if (state.sonniTimer < gameTimer) {
      Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
      Text.PrintNow('FIN_13', 5000, TextStyle.Middle);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'FINKILL' as unknown as number);
      state.holdOffShootingTimer = gameTimer + 500;
      $.dummy_player.delete();
      World.ClearArea(-378.7374, -578.8705, 24.2774, 2.0, true);
      $.player1.setCoordinates(-378.7374, -578.8705, 24.2774);
      $.player1.setHeading(0.0);
      $.player1.setHealth(200);
      $.player1.addArmour(200);
      $.player1.setControl(true);
      Game.SetEveryoneIgnorePlayer($.player1, false);
      Hud.SwitchWidescreen(false);
      Game.SetAllCarsCanBeDamaged(true);
      Camera.SetBehindPlayer();
      Camera.RestoreJumpcut();
      for (i = 0; i < state.bossGuards.length; i++) {
        if (!Char.IsDead(state.bossGuards[i].ped)) {
          state.bossGuards[i].ped.setObjNoObj();
        }
      }
      state.inScriptedCutscene = 0;
      $.health_pickup2.remove();
      $.health_pickup2 = Pickup.Create(HEALTH, PickupType.OnStreet, -378.568, -598.7501, 25.4);
      $.python_pickup2.remove();
      $.python_pickup2 = Pickup.CreateWithAmmo(SHOTGSPA, PickupType.Once, 400, -374.4366, -587.5957, 25.3355);
      Text.Print('FIN_B2', 5000, TextStyle.Middle);
      state.sonniFlag = 9;
    }
  } else if (state.sonniFlag === 9 && state.holdOffShootingTimer < gameTimer) {
    for (i = 0; i < state.bossGuards.length; i++) {
      state.bossGuards[i].flag = 10;
    }
    $.sonni.setObjKillPlayerOnFoot($.player1);
    state.sonniFlag = 10;
  }
}

async function playEndingCutsceneAndCredits(state: FinaleState): Promise<void> {
  let i: number;
  let gameTimer: number;
  let shotIdx: number;
  let shotPhase: number;
  let shotTimer: number;
  let buttonPressed: boolean;
  let shot: CreditsShot;
  let dummyPed: Char;

  $.player1.makeSafeForCutscene();
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.Out);
  World.SwitchRubbish(false);
  Streaming.Switch(false);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.SetPedDensityMultiplier(0.0);
  World.ClearArea(-354.419, -569.529, 30.0, 200.0, false);

  deleteAllCombatants(state);
  $.sonni.delete();
  $.vance.delete();

  for (i = 1; i <= 4; i++) {
    Streaming.UnloadSpecialCharacter(i);
  }

  Streaming.LoadSpecialCharacter(1, 'csplay');
  Streaming.LoadSpecialCharacter(2, 'csken');
  Streaming.LoadSpecialModel(CUTOBJ01, 'mfour');
  Streaming.LoadAllModelsNow();
  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasModelLoaded(CUTOBJ01)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('FINALE');
  Audio.LoadEndOfGameTune();
  Camera.SetNearClip(0.1);
  Cutscene.SetOffset(MANSION_OFFSET.x, MANSION_OFFSET.y, MANSION_OFFSET.z);
  Streaming.SetAreaVisible(Interior.Mansion);
  $.flag_player_in_mansion = 1;
  World.SwitchRubbish(false);
  World.SetExtraColors(7, false);
  Streaming.LoadScene(-378.466, -596.1799, 24.7818);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('csplay');
  $.cs_ken = CutsceneObject.Create(SPECIAL02);
  $.cs_ken.setAnim('csken');
  $.cs_lwchara = CutsceneObject.Create(CUTOBJ01);
  $.cs_lwchara.setAnim('mfour01');
  $.player1.setHeading(270.0);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();
  Audio.PlayEndOfGameTune();
  Audio.SetMusicDoesFade(false);

  await runTimedCutsceneLines(FIN3_LINES, 86784);
  Camera.SetBehindPlayer();
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetAllCarsCanBeDamaged(false);
  Streaming.SetAreaVisible(Interior.MainMap);
  $.flag_player_in_mansion = 0;
  World.SwitchRubbish(true);
  World.ClearExtraColors(false);
  $.player1.setCoordinates(198.4252, -434.6284, 9.5332);

  Credits.Start();
  buttonPressed = false;
  Camera.SetGenerateCarsAround(true);
  await asyncWait(0);
  await asyncWait(0);
  Hud.SwitchWidescreen(true);
  shotIdx = 0;
  shotPhase = 0;
  shotTimer = Clock.GetGameTimer();
  dummyPed = -1 as unknown as Char;
  Weather.ForceNow(WeatherType.Sunny);

  while (!Credits.AreFinished()) {
    await asyncWait(0);
    gameTimer = Clock.GetGameTimer();
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      if (buttonPressed) {
        Credits.Stop();
      }
    } else {
      buttonPressed = true;
    }

    if (shotIdx < CREDITS_SHOTS.length && shotTimer < gameTimer) {
      shot = CREDITS_SHOTS[shotIdx];
      if (shotPhase === 0) {
        Camera.SetFixedPosition(shot.camPos.x, shot.camPos.y, shot.camPos.z, 0.0, 0.0, 0.0);
        Camera.PointAtPoint(shot.lookAt.x, shot.lookAt.y, shot.lookAt.z, SwitchType.JumpCut);
        Clock.SetTimeOfDay(shot.hour, shot.min);
        dummyPed.delete();
        dummyPed = Char.Create(PedType.CivMale, MALE01, shot.pedPos.x, shot.pedPos.y, shot.pedPos.z);
        shotTimer = gameTimer + 20000;
        shotPhase = 1;
      } else if (shotPhase === 1) {
        Camera.SetFadingColor(0, 0, 1);
        Camera.DoFade(3000, Fade.In);
        shotTimer = gameTimer + 20000;
        shotPhase = 2;
      } else {
        Camera.SetFadingColor(0, 0, 1);
        Camera.DoFade(3000, Fade.Out);
        shotTimer = gameTimer + 3500;
        shotPhase = 0;
        shotIdx += 1;
      }
    }
  }

  Audio.SetMusicDoesFade(true);
  Audio.StopEndOfGameTune();
  dummyPed.delete();
  Hud.SwitchWidescreen(false);
  Camera.SetGenerateCarsAround(false);
  Weather.Release();

  World.ClearArea(-379.2, -536.4, 16.2, 1.0, true);
  $.player1.setCoordinates(-379.2, -536.4, 16.2);
  $.player1.setHeading(0.0);
  Camera.SetBehindPlayer();
  Streaming.SetAreaVisible(Interior.MainMap);
  $.flag_player_in_mansion = 0;
  World.SwitchRubbish(true);
  World.ClearExtraColors(false);
  Streaming.LoadScene(-379.2, -536.4, 16.2);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.In);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetAllCarsCanBeDamaged(true);
  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  World.SetPedDensityMultiplier(1.0);
  World.ClearArea(-354.419, -569.529, 30.0, 200.0, false);
  $.player1.setMood(PlayerMood.Calm, 60000);
}

export default async function () {
  let state: FinaleState;
  let missionPassed: boolean;
  let i: number;
  let gameTimer: number;
  let anyStealing: boolean;
  let newPed: Char;
  let score: number;

  state = {
    raiders: RAIDER_POSTS.map((post) => ({
      ped: -1 as unknown as Char,
      post,
      timer: 0,
      cash: 0,
      flag: 0,
      stuckTimer: 0,
      stuckPos: { x: 0, y: 0, z: 0 },
    })),
    bossGuards: BOSS_GUARD_SPECS.map(() => ({
      ped: -1 as unknown as Char,
      flag: 0,
      timer: 0,
    })),
    limos: [],
    crouchTimer: 0,
    inScriptedCutscene: 0,
    holdOffShootingTimer: 0,
    storedScore: 0,
    vanceFlag: -1,
    vanceTimer: 0,
    sonniFlag: 0,
    sonniTimer: 0,
    audioBitFlag: 0,
    avoidCrashCount: 0,
    playerHeading: 0,
    healthMsg: 0,
    atSafeMsg: 0,
    healthBlipAdded: 0,
    playerAtMansion: 0,
  };
  missionPassed = false;

  await runMission(
    {
      name: 'FIN_1',
      textTable: 'FINALE',
      reward: 30000,
      dropoff: { x: -288.2, y: -487.5, z: 9.8, heading: 275.0 },
    },
    async () => {
      $.mansion_closed.delete();
      state.storedScore = $.player1.storeScore();

      Streaming.SetAreaVisible(Interior.Mansion);
      $.flag_player_in_mansion = 1;
      Path.SwitchPedRoadsOff(-522.414, -662.451, -9.357, -222.414, -502.451, 90.643);
      World.SwitchRubbish(false);
      World.SetExtraColors(7, false);
      World.SetPedDensityMultiplier(0.0);
      World.ClearArea(-354.419, -569.529, 30.0, 200.0, false);

      await playOpeningCutscenes();

      await loadModels(...MISSION_MODELS);
      Streaming.LoadSpecialCharacter(1, 'IGBUDDY');
      Streaming.LoadSpecialCharacter(2, 'IGSONNY');
      Streaming.LoadSpecialCharacter(3, 'MBA');
      Streaming.LoadSpecialCharacter(4, 'MBB');
      while (
        !Streaming.HasSpecialCharacterLoaded(1) ||
        !Streaming.HasSpecialCharacterLoaded(2) ||
        !Streaming.HasSpecialCharacterLoaded(3) ||
        !Streaming.HasSpecialCharacterLoaded(4)
      ) {
        await asyncWait(0);
      }

      Zone.SetPedInfo('GANG1', 1, 14, 0, 0, 300, 0, 0, 0, 700, 0, 0, 0);
      Zone.SetPedInfo('GANG1', 0, 14, 0, 0, 300, 0, 0, 0, 700, 0, 0, 0);
      Game.SetThreatForPedType(PedType.Gang7, 512);
      Game.SetThreatForPedType(PedType.Gang3, 8192);
      Game.SetThreatForPedType(PedType.Gang3, 1);
      Gang.SetWeapons(GangType.Player, WeaponType.Pistol, WeaponType.Pistol);
      Gang.SetWeapons(GangType.Street, WeaponType.Pistol, WeaponType.Pistol);
      Gang.SetPedModels(GangType.Street, SPECIAL03, SPECIAL04);
      $.scplayer.setCanBeDamagedByMembersOfGang(GangType.Player, false);

      Streaming.SetAreaVisible(Interior.Mansion);
      $.flag_player_in_mansion = 1;
      World.SwitchRubbish(false);
      World.SetExtraColors(7, false);
      Streaming.LoadScene(-378.466, -596.1799, 24.7818);
      Char.SetThreatReactionRangeMultiplier(2.0);
      World.ClearArea(-378.466, -596.1799, 24.7818, 1.0, true);
      $.player1.setCoordinates(-378.466, -596.1799, 24.7818);
      $.player1.setHeading(0.0);
      Camera.SetBehindPlayer();
      if (!$.player1.isHealthGreater(100)) {
        $.player1.setHealth(100);
      }
      $.player1.addArmour(200);

      state.limos = [
        Car.Create(STRETCH, -386.1734, -515.6445, 11.7682),
        Car.Create(STRETCH, -375.7929, -514.4023, 11.7776),
        Car.Create(STRETCH, -366.1754, -517.2399, 11.7561),
      ];
      state.limos[0].setHeading(123.5502);
      state.limos[1].setHeading(75.6302);
      state.limos[2].setHeading(60.5286);
      for (i = 0; i < state.limos.length; i++) {
        state.limos[i].setOnlyDamagedByPlayer(true);
        state.limos[i].setIdle();
        state.limos[i].setMission(11);
      }

      Camera.SetFadingColor(0, 0, 1);
      Camera.DoFade(1500, Fade.In);

      $.health_pickup.remove();
      $.armour_pickup.remove();
      $.python_pickup.remove();
      $.python_pickup2.remove();
      $.health_pickup = Pickup.Create(HEALTH, PickupType.OnStreet, -406.2503, -566.4947, 19.5804);
      $.armour_pickup = Pickup.Create(BODYARMOUR, PickupType.OnStreet, -406.2992, -564.582, 19.5804);
      $.python_pickup = Pickup.CreateWithAmmo(PYTHON, PickupType.OnStreet, 120, -401.7512, -566.0168, 19.5804);
      $.python_pickup2 = Pickup.CreateWithAmmo(PYTHON, PickupType.Once, 120, -374.4366, -587.5957, 25.3355);

      gameTimer = Clock.GetGameTimer();
      state.vanceTimer = gameTimer + 60000;
      state.sonniTimer = gameTimer + 120000;
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }

      Text.PrintNow('FIN_B3', 5000, TextStyle.Middle);
      state.storedScore = $.player1.storeScore();
      $.player1.setMood(PlayerMood.Angry, 60000);

      while (true) {
        await asyncWait(0);
        gameTimer = Clock.GetGameTimer();
        $.game_timer = gameTimer;

        if ($.player1.locateAnyMeans3D(-354.419, -569.529, 30.0, 200.0, 120.0, 30.0, false)) {
          $.player1.alterWantedLevel(0);
          state.playerAtMansion = 1;
        } else {
          state.playerAtMansion = 0;
        }

        if (!$.player1.isHealthGreater(70)) {
          if (state.healthMsg === 1) {
            Text.PrintNow('FIN_B4', 6000, TextStyle.Middle);
            if (state.healthBlipAdded === 0) {
              $.health_blip = Blip.AddForCoord(-406.2503, -566.4947, 19.5804);
              $.health_blip.changeColor(BlipColor.Gray);
              $.health_blip2 = Blip.AddForCoord(-335.625, -571.77, 11.0);
              $.health_blip2.changeColor(BlipColor.Gray);
              state.healthBlipAdded = 1;
            }
            state.healthMsg = 0;
          }
        } else {
          state.healthMsg = 1;
        }

        anyStealing = false;
        for (i = 0; i < state.raiders.length; i++) {
          if (state.raiders[i].flag === 2) {
            anyStealing = true;
            break;
          }
        }
        if (anyStealing) {
          if (state.atSafeMsg === 1) {
            Text.PrintNow('FIN_B5', 5000, TextStyle.Middle);
            $.safe_blip = Blip.AddForCoord(SAFE_POS.x, SAFE_POS.y, SAFE_POS.z);
            $.safe_blip.changeColor(BlipColor.Cyan);
            state.atSafeMsg = 0;
          }
        } else if (state.atSafeMsg === 0) {
          $.safe_blip.remove();
          state.atSafeMsg = 1;
        }

        updateLancePhase(state, gameTimer);
        updateSonniPhase(state, gameTimer);
        updateBossGuards(state, gameTimer);

        if (state.sonniFlag === -11 && state.vanceFlag === -11) {
          if (gameTimer > state.sonniTimer && gameTimer > state.vanceTimer) {
            break;
          }
        }

        if (state.inScriptedCutscene === 0) {
          for (i = 0; i < state.raiders.length; i++) {
            if (!Char.IsDead(state.raiders[i].ped)) {
              updateSafeRaider(state.raiders[i], state, gameTimer);
            } else {
              state.raiders[i].ped.markAsNoLongerNeeded();
              state.raiders[i].ped = -1 as unknown as Char;
              state.raiders[i].timer = 0;
              state.raiders[i].cash = 0;
              state.raiders[i].flag = 0;
              newPed = spawnRandomRaider(state.limos);
              state.raiders[i].ped = newPed;
            }
          }
        }
      }

      await playEndingCutsceneAndCredits(state);

      missionPassed = true;
      $.flag_finale_mission2_passed = 1;
      Game.ClearThreatForPedType(PedType.Gang7, 512);
      Game.ClearThreatForPedType(PedType.Gang3, 8192);
      Game.ClearThreatForPedType(PedType.Gang3, 1);
      Gang.SetWeapons(GangType.Player, WeaponType.Uzi, WeaponType.Unarmed);
      Gang.SetWeapons(GangType.Street, WeaponType.Pistol, WeaponType.Unarmed);
      Gang.SetPedModels(GangType.Street, SGA, SGB);
      $.scplayer.setCanBeDamagedByMembersOfGang(GangType.Player, true);
      Weather.SetAllowHurricanes(true);

      $.baron_contact_blip.remove();
      $.protect_contact_blip.remove();
      $.protect_contact_blip = Blip.AddShortRangeSpriteForCoord(-378.3, -579.8, 24.5, RadarSprite.Tommy);
      World.SetPedDensityMultiplier(1.0);

      if ($.hunter_created === 0) {
        Text.PrintHelp('PICK10');
        $.gen_car150.switch(101);
        $.hunter_created = 1;
      } else {
        Text.PrintHelp('APACHE');
        $.south_beach_hunter.switch(101);
      }
    },
    () => {
      let idx: number;

      if (!missionPassed) {
        Game.ClearThreatForPedType(PedType.Gang7, 512);
        Game.ClearThreatForPedType(PedType.Gang3, 8192);
        Game.ClearThreatForPedType(PedType.Gang3, 1);
        Gang.SetWeapons(GangType.Player, WeaponType.Tec9, WeaponType.Unarmed);
        Gang.SetWeapons(GangType.Street, WeaponType.Pistol, WeaponType.Unarmed);
        Gang.SetPedModels(GangType.Street, SGA, SGB);
        $.scplayer.setCanBeDamagedByMembersOfGang(GangType.Player, true);
        score = $.player1.storeScore();
        $.player1.addScore(-score);
        $.player1.addScore(state.storedScore);
      }

      $.health_blip.remove();
      $.safe_blip.remove();
      $.health_blip2.remove();
      Zone.SetPedInfo('GANG1', 1, 12, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
      Zone.SetPedInfo('GANG1', 0, 12, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
      Path.SwitchPedRoadsOn(-522.414, -662.451, -9.357, -222.414, -502.451, 90.643);
      releaseModels(...MISSION_MODELS);

      for (idx = 0; idx < state.raiders.length; idx++) {
        state.raiders[idx].ped.removeElegantly();
      }
      $.sonni.removeElegantly();
      $.vance.removeElegantly();
      for (idx = 0; idx < state.bossGuards.length; idx++) {
        state.bossGuards[idx].ped.removeElegantly();
      }
      for (idx = 1; idx <= 4; idx++) {
        Streaming.UnloadSpecialCharacter(idx);
      }

      $.health_pickup_on_roof.remove();
      $.health_pickup2.remove();
      $.python_pickup2.remove();
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
