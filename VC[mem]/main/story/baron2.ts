import {
  AnnouncementTrack,
  CameraMode,
  Facing,
  Interior,
  PedStat,
  PedType,
  PickupType,
  RadioChannel,
  SwitchType,
  TextStyle,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type Box3,
  type CutsceneLine,
  type Vec2,
  type Vec3,
  loadModels,
  releaseModels,
  runMission,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface SwarmEnemySpec {
  model: number;
  pos: Vec3;
  weapon: number;
  health: number;
}

interface FlightBanterStep {
  waitMs: number;
  audio1: string;
  key1: string;
  delay2Ms: number;
  audio2?: string;
  key2?: string;
}

const THREAT_PLAYER1 = 1;
const CARCOLOUR_CHERRYRED = 3;
const CARCOLOUR_WHITE = 1;

const ALL_CLEANUP_MODELS = [
  sparrow,
  M60,
  tec9,
  ruger,
  bobcat,
  barrel4,
  SGa,
  SGb,
  maverick,
  gangbur,
  marquis,
  rio,
  seaspar,
  caddy,
  WMYGO,
];

const COK2A_LINES: CutsceneLine[] = [
  { time: 4424, key: 'COK2_A' },
  { time: 6836, key: 'COK2_B' },
  { time: 12564, key: 'COK2_C' },
  { time: 13816, key: 'COK2_D' },
  { time: 15862, key: 'COK2_E' },
  { time: 17918, key: 'COK2_F' },
  { time: 20021, key: 'COK2_G' },
  { time: 24585, key: 'COK2_H' },
  { time: 27367, key: 'COK2_I' },
  { time: 32111, key: 'COK2_J' },
  { time: 35328, key: 'COK2_K' },
  { time: 39729, key: 'COK2_L' },
  { time: 41796, key: 'COK2_M' },
  { time: 44036, key: 'COK2_N' },
  { time: 45599, key: 'COK2_O' },
];

const COK2B_LINES: CutsceneLine[] = [
  { time: 130, key: 'COK2_P' },
  { time: 1110, key: 'COK2_Q' },
  { time: 3040, key: 'COK2_R' },
  { time: 5010, key: 'COK2_S' },
  { time: 6070, key: 'COK2_T' },
  { time: 7050, key: 'COK2_U' },
  { time: 10040, key: 'COK2_V' },
];

const FLIGHT_BANTER: FlightBanterStep[] = [
  { waitMs: 0, audio1: 'COK2_1', key1: 'COK2_1', delay2Ms: 500, audio2: 'COK2_2', key2: 'COK2_2' },
  { waitMs: 3000, audio1: 'COK2_3', key1: 'COK2_3', delay2Ms: 500, audio2: 'COK2_4', key2: 'COK2_4' },
  { waitMs: 3000, audio1: 'COK2_8d', key1: 'COK2_13', delay2Ms: 6000, audio2: 'COK2_7b', key2: 'COK2_8' },
  { waitMs: 2000, audio1: 'COK2_7c', key1: 'COK2_9', delay2Ms: 4000, audio2: 'COK2_5', key2: 'COK2_5' },
  { waitMs: 3000, audio1: 'COK2_6', key1: 'COK2_6', delay2Ms: 12000, audio2: 'COK2_9', key2: 'COK2_14' },
  { waitMs: 2000, audio1: 'COK210a', key1: 'COK2_15', delay2Ms: 500, audio2: 'COK210b', key2: 'COK2_16' },
  { waitMs: 2500, audio1: 'COK210c', key1: 'COK2_17', delay2Ms: 0 },
];

const SWARM1_SPECS: SwarmEnemySpec[] = [
  { model: SGa, pos: { x: 70.9, y: 1106.4, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGb, pos: { x: 75.0, y: 1106.9, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: 71.5, y: 1099.0, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGb, pos: { x: 78.4, y: 1101.6, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: 76.0, y: 1095.6, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
];

const SWARM2_SPECS: SwarmEnemySpec[] = [
  { model: SGa, pos: { x: 59.0, y: 1117.7, z: 17.7 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGb, pos: { x: 64.7, y: 1089.8, z: 17.7 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: 61.0, y: 1091.1, z: 24.4 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGb, pos: { x: 58.2, y: 1118.7, z: 24.4 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: 64.9, y: 1119.0, z: 24.4 }, weapon: WeaponType.Tec9, health: 50 },
];

const SWARM2_ROUTES: [Vec2, Vec2][] = [
  [{ x: 89.7, y: 1118.1 }, { x: 94.7, y: 1107.1 }],
  [{ x: 90.1, y: 1090.1 }, { x: 91.1, y: 1097.8 }],
  [{ x: 89.4, y: 1091.0 }, { x: 94.5, y: 1100.5 }],
  [{ x: 90.0, y: 1118.8 }, { x: 94.5, y: 1099.9 }],
  [{ x: 89.1, y: 1117.9 }, { x: 93.0, y: 1110.0 }],
];

const SWARM4_SPECS: SwarmEnemySpec[] = [
  { model: SGb, pos: { x: -41.4, y: 1114.4, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: -59.3, y: 1113.0, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGb, pos: { x: -57.8, y: 1121.4, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: -44.4, y: 1119.6, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGb, pos: { x: -45.0, y: 1123.6, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
];

const SWARM5_SPECS: SwarmEnemySpec[] = [
  { model: SGb, pos: { x: 14.6, y: 1145.4, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: 21.9, y: 1146.7, z: -100.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: 11.3, y: 1147.0, z: 22.5 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: 28.9, y: 1146.3, z: 20.5 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGb, pos: { x: 15.9, y: 1145.5, z: 22.5 }, weapon: WeaponType.Tec9, health: 50 },
];

const SWARM6_SPECS: SwarmEnemySpec[] = [
  { model: SGb, pos: { x: 79.6, y: 1106.4, z: 17.7 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: 70.4, y: 1103.9, z: 17.7 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGb, pos: { x: 67.6, y: 1107.2, z: 24.4 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: 74.9, y: 1112.9, z: 22.2 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGb, pos: { x: 79.0, y: 1111.1, z: 20.0 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGa, pos: { x: 81.6, y: 1105.6, z: 24.6 }, weapon: WeaponType.Tec9, health: 50 },
  { model: SGb, pos: { x: 62.9, y: 1102.1, z: 31.5 }, weapon: WeaponType.Tec9, health: 50 },
];

const MAINLAND_PED_ROADS: Box3[] = [
  { min: { x: 189.8, y: 230.3, z: 0.0 }, max: { x: 248.0, y: 258.5, z: 30.0 } },
  { min: { x: -38.0, y: 84.3, z: 0.0 }, max: { x: -102.3, y: 95.1, z: 30.0 } },
  { min: { x: -214.6, y: -948.8, z: 0.0 }, max: { x: -258.7, y: -920.6, z: 30.0 } },
  { min: { x: -787.8, y: -519.4, z: 10.0 }, max: { x: -657.5, y: -475.2, z: 20.0 } },
  { min: { x: -99.8, y: 1041.9, z: 0.0 }, max: { x: -129.0, y: 1097.4, z: 30.0 } },
];

const MAINLAND_CAR_ROADS: Box3[] = [
  { min: { x: 189.8, y: 230.3, z: 0.0 }, max: { x: 248.0, y: 258.5, z: 30.0 } },
  { min: { x: -38.0, y: 84.3, z: 0.0 }, max: { x: -102.3, y: 95.1, z: 30.0 } },
  { min: { x: 175.0, y: 236.1, z: 0.0 }, max: { x: 161.0, y: 242.4, z: 30.0 } },
  { min: { x: 149.8, y: 231.4, z: 0.0 }, max: { x: 136.0, y: 235.3, z: 30.0 } },
  { min: { x: 63.4, y: 188.6, z: 0.0 }, max: { x: 49.4, y: 189.7, z: 30.0 } },
  { min: { x: -214.6, y: -948.8, z: 0.0 }, max: { x: -258.7, y: -920.6, z: 30.0 } },
  { min: { x: -787.8, y: -519.4, z: 10.0 }, max: { x: -657.5, y: -475.2, z: 20.0 } },
  { min: { x: -99.8, y: 1041.9, z: 0.0 }, max: { x: -129.0, y: 1097.4, z: 30.0 } },
];

function checkBuddyHeliAlive(): void {
  if (Car.IsDead($.buddy_heli)) {
    $.scplayer.detachFromCar();
    $.player1.explodeHead();
    FAIL('mission_failed');
  }
}

function updateHeliHealth(): void {
  if (!Car.IsDead($.buddy_heli)) {
    $.heli_health = $.buddy_heli.getHealth();
    Game.SetMaxWantedLevel(0);
    $.heli_health = $.heli_health / 30;
  }
}

function spawnSwarmEnemy(spec: SwarmEnemySpec, destroyHeli: boolean, killPlayer: boolean): Char {
  let ped: Char;

  ped = Char.Create(PedType.CivMale, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
  if (destroyHeli || killPlayer) {
    ped.setStayInSamePlace(true);
  }
  if (destroyHeli) {
    ped.setObjDestroyCar($.buddy_heli);
  } else if (killPlayer) {
    ped.setObjKillPlayerOnFoot($.player1);
  }
  ped.setThreatSearch(THREAT_PLAYER1);
  ped.lookAtPlayerAlways($.player1);
  ped.giveWeapon(spec.weapon, 30000);
  ped.setHealth(spec.health);
  return ped;
}

function assignSwarmSlots(peds: Char[]): void {
  $.sgang1 = peds[0] ?? (-1 as any);
  $.sgang2 = peds[1] ?? (-1 as any);
  $.sgang3 = peds[2] ?? (-1 as any);
  $.sgang4 = peds[3] ?? (-1 as any);
  $.sgang5 = peds[4] ?? (-1 as any);
  if (peds.length > 5) {
    $.sgang6 = peds[5] ?? (-1 as any);
    $.sgang7 = peds[6] ?? (-1 as any);
    $.sgang8 = peds[7] ?? (-1 as any);
    $.sgang9 = peds[8] ?? (-1 as any);
    $.sgang10 = peds[9] ?? (-1 as any);
  }
}

function deleteSwarmSlots(count: number): void {
  let i: number;
  let list: Char[];

  list = [$.sgang1, $.sgang2, $.sgang3, $.sgang4, $.sgang5, $.sgang6, $.sgang7, $.sgang8, $.sgang9, $.sgang10];
  for (i = 0; i < count; i++) {
    list[i].delete();
  }
}

function countDeadEnemies(deadFlags: boolean[], count: number): number {
  let i: number, kills: number;
  let list: Char[];

  list = [$.sgang1, $.sgang2, $.sgang3, $.sgang4, $.sgang5, $.sgang6, $.sgang7, $.sgang8, $.sgang9, $.sgang10];
  kills = 0;
  for (i = 0; i < count; i++) {
    if (!deadFlags[i] && Char.IsDead(list[i])) {
      deadFlags[i] = true;
    }
    if (deadFlags[i]) {
      kills += 1;
    }
  }
  return kills;
}

async function playOpeningCutscenes(): Promise<void> {
  let csTime: number, lineIdx: number;

  World.SetPedDensityMultiplier(0.0);
  Streaming.SetAreaVisible(Interior.Mansion);
  World.SetExtraColors(8, false);

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSdiaz');
  Streaming.LoadSpecialCharacter(3, 'CSbuddy');
  Streaming.LoadSpecialCharacter(4, 'igbuddy');
  Streaming.RequestModel(maverick);
  Streaming.LoadSpecialModel(CUTOBJ01, 'dzplant');
  Streaming.LoadSpecialModel(CUTOBJ02, 'colphon');
  Streaming.LoadAllModelsNow();
  Streaming.LoadScene(-378.3, -591.9, 25.8);

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasSpecialCharacterLoaded(4) ||
    !Streaming.HasModelLoaded(maverick) ||
    !Streaming.HasModelLoaded(CUTOBJ01) ||
    !Streaming.HasModelLoaded(CUTOBJ02)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('cok_2a');
  World.ClearArea(-378.6, -552.6, 25.5, 15.0, true);
  World.ClearArea(-379.0, -564.6, 19.8, 15.0, true);
  Cutscene.SetOffset(-378.62, -552.676, 18.534);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_diaz = CutsceneObject.Create(SPECIAL02);
  $.cs_diaz.setAnim('csdiaz');
  $.cs_buddy = CutsceneObject.Create(SPECIAL03);
  $.cs_buddy.setAnim('CSbuddy');
  $.cs_plant1 = CutsceneObject.Create(CUTOBJ01);
  $.cs_plant1.setAnim('dzplant');
  $.cs_phoncol = CutsceneObject.Create(CUTOBJ02);
  $.cs_phoncol.setAnim('colphon');

  World.ClearArea(-379.2, -536.4, 16.2, 1.0, true);
  $.player1.setCoordinates(-379.2, -536.4, 16.2);
  $.player1.setHeading(0.0);

  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  csTime = Cutscene.GetTime();
  while (csTime < 49960) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < COK2A_LINES.length && csTime >= COK2A_LINES[lineIdx].time) {
      Text.PrintNow(COK2A_LINES[lineIdx].key, 10000, TextStyle.Middle);
      lineIdx += 1;
    }
    if (csTime >= 48599) {
      Text.ClearPrints();
    }
  }

  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.UnloadSpecialCharacter(3);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ02);
  World.ClearExtraColors(false);
  Camera.DoFade(1500, 0);
  Text.PrintBig('COK_2', 15000, TextStyle.BottomRight);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  Cutscene.Clear();

  World.SetPedDensityMultiplier(0.0);
  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSbuddy');
  Streaming.LoadSpecialModel(CUTOBJ01, 'cschopb');
  Streaming.LoadAllModelsNow();
  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasModelLoaded(CUTOBJ01)
  ) {
    await asyncWait(0);
  }

  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-380.9, -565.7, 40.0);
  Cutscene.Load('cok_2b');
  Cutscene.SetOffset(-390.8, -573.877, 40.1);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_buddy = CutsceneObject.Create(SPECIAL02);
  $.cs_buddy.setAnim('CSbuddy');
  $.cs_chopper = CutsceneObject.Create(CUTOBJ01);
  $.cs_chopper.setAnim('cschopb');

  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  csTime = Cutscene.GetTime();
  while (csTime < 11500) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < COK2B_LINES.length && csTime >= COK2B_LINES[lineIdx].time) {
      Text.PrintNow(COK2B_LINES[lineIdx].key, 10000, TextStyle.Middle);
      lineIdx += 1;
    }
  }

  Text.ClearPrints();
  Camera.DoFade(1500, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  World.SwitchRubbish(true);
  Cutscene.Clear();
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
}

function unlockMainland(): void {
  let i: number;
  let box: Box3;

  Restart.AddHospital(-822.7, 1157.9, 10.1, 4.0);
  Restart.AddPolice(-659.5, 760.4, 10.5, 133.0);
  Restart.AddHospital(-885.2, -470.4, 12.1, 276.0);
  Restart.AddPolice(-871.9, -682.3, 10.2, 328.1);

  for (i = 0; i < MAINLAND_PED_ROADS.length; i++) {
    box = MAINLAND_PED_ROADS[i];
    Path.SwitchPedRoadsOn(box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z);
  }
  for (i = 0; i < MAINLAND_CAR_ROADS.length; i++) {
    box = MAINLAND_CAR_ROADS[i];
    Path.SwitchRoadsOn(box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z);
  }

  $.golf_roadblock.delete();
  $.south_roadblock.delete();
  $.star_gate_1.delete();
  $.star_gate_1 = ScriptObject.CreateNoOffset(comgate1open, -712.524, -489.428, 12.549);
  $.star_gate_1.dontRemove();
  $.pier_closed.delete();
  $.porn_roadblock.delete();
  Audio.PlayAnnouncement(AnnouncementTrack.BridgeOpen);
  $.gen_car15.switch(101);
  $.gen_car38.switch(101);
  $.gen_car13.switch(101);
  $.gen_car14.switch(101);
}

export default async function (): Promise<void> {
  let i: number, banterIdx: number, banterStage: number;
  let createdOtherHeli: number, createdOtherHeli2: number;
  let takingDamageSamp1: number, takingDamageSamp2: number;
  let nearlyAtSiteSamp: number, leavingHeliSamp: number;
  let otherHeli: Car, otherHeli2: Car;
  let heliPilot1: Char, heliPilot2: Char;
  let gangBarrels: ScriptObject[];
  let deadFlags: boolean[];
  let peds: Char[];
  let step: FlightBanterStep;

  otherHeli = -1 as any;
  otherHeli2 = -1 as any;
  heliPilot1 = -1 as any;
  heliPilot2 = -1 as any;
  gangBarrels = [];

  await runMission(
    {
      name: 'story/baron2.ts',
      textTable: 'BARON2',
      passedKey: 'COK_2',
      reward: 2000,
      progress: 1,
      dropoff: { x: -288.2, y: -487.5, z: 9.8, heading: 275.0 },
    },
    async () => {
      createdOtherHeli = 0;
      createdOtherHeli2 = 0;
      takingDamageSamp1 = 0;
      takingDamageSamp2 = 0;
      nearlyAtSiteSamp = 0;
      leavingHeliSamp = 0;
      $.audio_is_loading = 0;
      $.audio_has_loaded = 0;
      $.gang_car_driven = 0;
      $.kill_player_now = 0;
      $.shit_to_shoot = 0;
      $.sgangs_creation = 0;

      await playOpeningCutscenes();

      Streaming.LoadSpecialCharacter(5, 'SGc');
      await loadModels(SGa, SGb, M60, tec9, bobcat, barrel4, ruger, gangbur, sparrow);
      while (!Streaming.HasSpecialCharacterLoaded(5)) {
        await asyncWait(0);
      }

      $.buddy_heli = Car.Create(maverick, -391.0, -573.0, -100.0);
      $.buddy_heli.changeColor(CARCOLOUR_CHERRYRED, CARCOLOUR_WHITE);
      $.buddy_heli.setHealth(3000);

      Streaming.LoadSpecialCharacter(6, 'spandxa');
      Streaming.RequestModel(marquis);
      Streaming.RequestModel(rio);
      Streaming.RequestModel(seaspar);
      Streaming.RequestModel(WMYGO);
      Streaming.RequestModel(caddy);
      Char.SetThreatReactionRangeMultiplier(2.0);

      if (!Car.IsDead($.buddy_heli)) {
        $.heli_health = $.buddy_heli.getHealth();
        Hud.DisplayCounterWithString($.$id.heli_health, 1, 'COK2_24');
        updateHeliHealth();
        $.player1.shutUp(true);
        $.buddy = Char.CreateInsideCar($.buddy_heli, PedType.CivMale, SPECIAL04);
        $.buddy.setSuffersCriticalHits(false);
        $.buddy.setAsPlayerFriend($.player1, true);
        $.buddy_heli.gotoCoords(-375.155, -548.155, 48.266, 20);
        Camera.SetFixedPosition(-386.772, -581.461, 40.134, 0.0, 0.0, 0.0);
        Camera.PointAtPoint(-387.379, -580.692, 40.335, SwitchType.JumpCut);
        $.buddy_heli.setStabiliser(true);
        Audio.SetRadioChannel(RadioChannel.Fever, -1);
      }

      await asyncWait(500);
      Camera.DoFade(1000, 1);
      await asyncWait(6000);

      World.SetCarDensityMultiplier(0.0);
      World.SetPedDensityMultiplier(0.0);
      Camera.SetFadingColor(1, 1, 1);
      Audio.SetMusicDoesFade(false);
      Camera.DoFade(500, 0);
      await asyncWait(500);

      if ($.player1.isInAnyCar()) {
        $.player1.warpFromCarToCoord(-379.2, -536.4, 16.2);
      }
      if (!Car.IsDead($.buddy_heli)) {
        $.scplayer.attachToCar($.buddy_heli, -1.4, 1.0, -0.1, Facing.Left, 90.0, WeaponType.M60);
      }
      Camera.RestoreJumpcut();
      Camera.DoFade(500, 1);

      if (Streaming.HasModelLoaded(marquis)) {
        $.sgang_car1 = Car.Create(marquis, -363.6, -226.7, 5.5);
      }

      banterIdx = 0;
      banterStage = 0;

      while (!$.player1.locateAnyMeans3D(89.1, 1084.0, 39.0, 6.0, 6.0, 6.0, false)) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();

        if ($.player1.locateAnyMeans3D(-375.0, -548.0, 48.266, 6.0, 6.0, 6.0, false)) {
          $.buddy_heli.gotoCoords(-366.0, -346.0, 50.0, 50);
        }
        if ($.player1.locateAnyMeans3D(-366.0, -346.0, 50.0, 6.0, 6.0, 6.0, false)) {
          $.buddy_heli.gotoCoords(-264.0, 46.2, 15.0, 70);
          Camera.SetFadingColor(0, 0, 0);
          if (createdOtherHeli === 0) {
            otherHeli = Car.Create(seaspar, -110.0, 692.4, 70.0);
            otherHeli.setHealth(500);
            heliPilot1 = Char.CreateInsideCar(otherHeli, PedType.CivMale, SGa);
            otherHeli.gotoCoords(-110.0, -48.2, 38.0, 2);
            createdOtherHeli = 1;
          }
          if (createdOtherHeli2 === 0) {
            otherHeli2 = Car.Create(sparrow, -108.0, 720.4, 68.0);
            heliPilot2 = Char.CreateInsideCar(otherHeli2, PedType.CivMale, SGa);
            otherHeli2.gotoCoords(-108.0, -48.2, 40.0, 7);
            createdOtherHeli2 = 1;
          }
        }
        if ($.player1.locateAnyMeans3D(-264.0, 46.2, 15.0, 6.0, 6.0, 6.0, false)) {
          $.buddy_heli.gotoCoords(17.9, 1035.5, 34.2, 40);
          if ($.shit_to_shoot === 0) {
            $.sgang_car1.delete();
            if (Streaming.HasSpecialCharacterLoaded(6)) {
              $.sgang1 = Char.Create(PedType.CivMale, SPECIAL06, -261.6, 62.4, 26.2);
            }
            $.sgang_car1 = Car.Create(marquis, -211.6, 394.1, 5.5);
            $.sgang_car1.setHealth(500);
            $.sgang_car1.setHeading(238.0);
            $.sgang_car2 = Car.Create(rio, -193.1, 384.0, 5.5);
            $.sgang_car2.setHealth(500);
            $.sgang_car2.setHeading(119.0);
            $.sgang_car3 = Car.Create(marquis, -222.9, 363.8, 5.5);
            $.sgang_car3.setHealth(500);
            $.sgang2 = Char.Create(PedType.CivMale, WMYGO, -151.4, 493.2, 15.3);
            $.sgang2.setPersonality(PedStat.Coward);
            $.sgang3 = Char.Create(PedType.CivMale, WMYGO, -150.5, 496.3, 15.4);
            $.sgang3.setPersonality(PedStat.Coward);
            Game.SetCharsChatting($.sgang2, $.sgang3, 999999);
            $.sgang_car4 = Car.Create(caddy, -145.6, 496.0, 14.8);
            $.sgang_car4.setHealth(500);
            $.sgang_car4.setHeading(58.0);
            $.sgang_car5 = Car.Create(caddy, -148.8, 490.1, 14.8);
            $.sgang_car5.setHealth(500);
            $.sgang_car5.setHeading(90.0);
            $.shit_to_shoot = 1;
          }
        }
        if ($.player1.locateAnyMeans3D(17.9, 1035.5, 34.2, 6.0, 6.0, 6.0, false)) {
          $.buddy_heli.gotoCoords(87.0, 1087.6, 38.0, 50);
          if ($.sgangs_creation === 0) {
            otherHeli?.delete();
            otherHeli2?.delete();
            heliPilot1?.delete();
            heliPilot2?.delete();
            $.sgang2.delete();
            $.sgang3.delete();
            $.sgang_car1.delete();
            $.sgang_car2.delete();
            $.sgang_car3.delete();
            $.sgang_car4.delete();
            $.sgang_car5.delete();
            releaseModels(sparrow, marquis, rio, seaspar, caddy, WMYGO);
            Streaming.UnloadSpecialCharacter(6);

            if (!Car.IsDead($.buddy_heli)) {
              peds = [];
              for (i = 0; i < SWARM1_SPECS.length; i++) {
                peds[i] = spawnSwarmEnemy(SWARM1_SPECS[i], true, false);
              }
              assignSwarmSlots(peds);
            }
            $.gang_barrel1 = ScriptObject.Create(barrel4, 65.6, 1104.6, 31.5);
            $.gang_barrel2 = ScriptObject.Create(barrel4, 65.7, 1107.5, 31.5);
            $.gang_barrel3 = ScriptObject.Create(barrel4, 86.7, 1114.3, 31.5);
            $.sgangs_creation = 1;
          }
        }

        if (banterIdx < FLIGHT_BANTER.length) {
          step = FLIGHT_BANTER[banterIdx];
          if (banterStage === 0 && (step.waitMs === 0 || TIMERB > step.waitMs)) {
            Audio.LoadMissionAudio(1, step.audio1 as any);
            if (step.audio2) {
              Audio.LoadMissionAudio(2, step.audio2 as any);
            }
            banterStage = 1;
          } else if (banterStage === 1) {
            if (Audio.HasMissionAudioLoaded(1) && (!step.audio2 || Audio.HasMissionAudioLoaded(2))) {
              Audio.PlayMissionAudio(1);
              Text.PrintNow(step.key1, 5000, TextStyle.BottomRight);
              banterStage = 2;
            }
          } else if (banterStage === 2 && Audio.HasMissionAudioFinished(1)) {
            if (step.audio2 && step.key2) {
              if (step.delay2Ms <= 1000) {
                await asyncWait(step.delay2Ms);
                Audio.PlayMissionAudio(2);
                Text.PrintNow(step.key2, 5000, TextStyle.BottomRight);
                banterIdx += 1;
                banterStage = 0;
                TIMERB = 0;
              } else if (TIMERB > step.delay2Ms) {
                Audio.PlayMissionAudio(2);
                Text.PrintNow(step.key2, 5000, TextStyle.BottomRight);
                banterIdx += 1;
                banterStage = 0;
                TIMERB = 0;
              }
            } else {
              nearlyAtSiteSamp = 1;
              banterIdx += 1;
              banterStage = 0;
              TIMERB = 0;
            }
          }
        }
      }

      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.setOrientation(270.0);
      }

      TIMERB = 0;
      deadFlags = [false, false, false, false, false];
      $.audio_is_loading = 0;
      $.audio_has_loaded = 0;
      while (countDeadEnemies(deadFlags, 5) < 5 && TIMERB <= 50000) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
        if ($.audio_is_loading === 0) {
          Audio.LoadMissionAudio(1, 'COK2_13' as any);
          $.audio_is_loading = 1;
        } else if (Audio.HasMissionAudioLoaded(1)) {
          $.audio_has_loaded = 1;
        }
        if ($.audio_has_loaded === 1) {
          Audio.PlayMissionAudio(1);
          Text.PrintNow('COK2_20', 4000, TextStyle.BottomRight);
        }
      }

      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.clearOrientation();
        $.buddy_heli.gotoCoords(113.0, 1106.9, 30.0, 40);
      }
      while (!$.player1.locateAnyMeans3D(117.0, 1106.9, 30.0, 6.0, 6.0, 6.0, false)) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
      }
      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.setOrientation(1.0);
      }
      deleteSwarmSlots(5);

      if (!Car.IsDead($.buddy_heli)) {
        peds = [];
        for (i = 0; i < SWARM2_SPECS.length; i++) {
          peds[i] = spawnSwarmEnemy(SWARM2_SPECS[i], false, false);
        }
        assignSwarmSlots(peds);
      }

      TIMERB = 0;
      deadFlags = [false, false, false, false, false];
      while (countDeadEnemies(deadFlags, 5) < 5 && TIMERB <= 40000) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
        peds = [$.sgang1, $.sgang2, $.sgang3, $.sgang4, $.sgang5];
        for (i = 0; i < 5; i++) {
          if (!Char.IsDead(peds[i])) {
            if (peds[i].locateAnyMeans3D(SWARM2_SPECS[i].pos.x, SWARM2_SPECS[i].pos.y, SWARM2_SPECS[i].pos.z, 1.0, 1.0, 5.0, false)) {
              peds[i].setObjRunToCoord(SWARM2_ROUTES[i][0].x, SWARM2_ROUTES[i][0].y);
            }
            if (peds[i].locateAnyMeans3D(SWARM2_ROUTES[i][0].x, SWARM2_ROUTES[i][0].y, SWARM2_SPECS[i].pos.z, 1.0, 1.0, 5.0, false)) {
              peds[i].setObjRunToCoord(SWARM2_ROUTES[i][1].x, SWARM2_ROUTES[i][1].y);
            }
            if (peds[i].locateAnyMeans3D(SWARM2_ROUTES[i][1].x, SWARM2_ROUTES[i][1].y, SWARM2_SPECS[i].pos.z, 1.0, 1.0, 5.0, false)) {
              peds[i].setObjDestroyCar($.buddy_heli);
              peds[i].setStayInSamePlace(true);
            }
          }
        }
      }

      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.clearOrientation();
        $.buddy_heli.gotoCoords(90.9, 1196.0, 40.0, 40);
      }
      while (!$.player1.locateAnyMeans3D(90.9, 1196.0, 40.0, 6.0, 6.0, 6.0, false)) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
      }

      $.sgang_car1 = Car.Create(bobcat, 19.8, 1213.4, -100.0);
      $.sgang_car1.setHeading(233.7);
      $.sgang_car2 = Car.Create(bobcat, -12.1, 1207.3, -100.0);
      $.sgang_car2.setHeading(159.6);
      $.sgang_car3 = Car.Create(gangbur, -20.1, 1198.4, -100.0);
      $.sgang_car3.setHeading(34.6);

      gangBarrels = [
        ScriptObject.Create(barrel4, 14.6, 1177.9, 22.5),
        ScriptObject.Create(barrel4, 7.2, 1193.1, 17.8),
        ScriptObject.Create(barrel4, -13.2, 1217.7, 20.4),
        ScriptObject.Create(barrel4, -18.3, 1217.5, 20.4),
      ];
      deleteSwarmSlots(5);

      if (!Car.IsDead($.buddy_heli)) {
        $.sgang1 = spawnSwarmEnemy({ model: SGa, pos: { x: 17.8, y: 1212.0, z: 20.9 }, weapon: WeaponType.Tec9, health: 50 }, true, false);
        $.gang_drive = Car.Create(gangbur, 43.8, 1129.6, 17.9);
        $.gang_drive.setHeading(0.0);
        $.sgang2 = Char.CreateInsideCar($.gang_drive, PedType.CivMale, SGb);
        $.sgang2.giveWeapon(WeaponType.Tec9, 30000);
        $.sgang2.setHealth(50);
        $.sgang2.lookAtPlayerAlways($.player1);
        $.sgang2.setThreatSearch(THREAT_PLAYER1);
        $.gang_drive.gotoCoordinates(38.8, 1198.0, 20.8);
        $.gang_drive.setStraightLineDistance(100);
        $.gang_drive.setForwardSpeed(10.0);
        $.gang_drive.setCruiseSpeed(25.0);

        $.sgang3 = spawnSwarmEnemy({ model: SGa, pos: { x: 19.3, y: 1196.2, z: 19.0 }, weapon: WeaponType.Tec9, health: 50 }, true, false);
        $.sgang4 = spawnSwarmEnemy({ model: SGb, pos: { x: -11.8, y: 1208.5, z: 22.5 }, weapon: WeaponType.Tec9, health: 50 }, true, false);
        $.sgang5 = spawnSwarmEnemy({ model: SGa, pos: { x: -22.9, y: 1198.6, z: 22.1 }, weapon: WeaponType.Tec9, health: 50 }, true, false);
        $.sgang6 = spawnSwarmEnemy({ model: SGb, pos: { x: -34.7, y: 1202.3, z: 20.4 }, weapon: WeaponType.Tec9, health: 50 }, true, false);
        $.sgang7 = spawnSwarmEnemy({ model: SGb, pos: { x: -40.5, y: 1195.1, z: 20.4 }, weapon: WeaponType.Tec9, health: 50 }, true, false);
        $.sgang8 = spawnSwarmEnemy({ model: SGa, pos: { x: -22.3, y: 1218.0, z: 20.4 }, weapon: WeaponType.Tec9, health: 50 }, true, false);
        $.sgang9 = spawnSwarmEnemy({ model: SGa, pos: { x: 27.3, y: 1196.4, z: 19.6 }, weapon: WeaponType.Tec9, health: 50 }, true, false);
        $.sgang10 = spawnSwarmEnemy({ model: SGa, pos: { x: 0.8, y: 1212.9, z: 20.4 }, weapon: WeaponType.Tec9, health: 50 }, true, false);
      }

      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.clearOrientation();
        $.buddy_heli.gotoCoords(28.1, 1224.5, 26.4, 40);
      }

      while (!$.player1.locateAnyMeans3D(28.1, 1224.5, 27.4, 6.0, 6.0, 6.0, false)) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        if ($.gang_car_driven === 0 && !Char.IsDead($.sgang2) && !Car.IsDead($.gang_drive)) {
          if ($.sgang2.locateAnyMeans3D(38.8, 1198.0, 20.8, 4.0, 4.0, 4.0, false)) {
            $.gang_drive.setCruiseSpeed(0.0);
            $.sgang2.setObjLeaveCar($.gang_drive);
            $.gang_car_driven = 1;
          }
        } else if ($.kill_player_now === 0 && !Char.IsDead($.sgang2) && !Car.IsDead($.gang_drive) && !$.sgang2.isInCar($.gang_drive)) {
          $.sgang2.setObjDestroyCar($.buddy_heli);
          $.sgang2.setStayInSamePlace(true);
          $.kill_player_now = 1;
        }
        updateHeliHealth();
      }

      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.setOrientation(90.0);
      }

      TIMERB = 0;
      deadFlags = [false, false, false, false, false, false, false, false, false, false];
      while (countDeadEnemies(deadFlags, 10) < 10 && TIMERB <= 20000) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
        if ($.gang_car_driven === 0 && !Char.IsDead($.sgang2) && !Car.IsDead($.gang_drive)) {
          if ($.sgang2.locateAnyMeans3D(38.8, 1198.0, 20.8, 4.0, 4.0, 4.0, false)) {
            $.gang_drive.setCruiseSpeed(0.0);
            $.sgang2.setObjLeaveCar($.gang_drive);
            $.gang_car_driven = 1;
          }
        } else if ($.kill_player_now === 0 && !Char.IsDead($.sgang2) && !Car.IsDead($.gang_drive) && !$.sgang2.isInCar($.gang_drive)) {
          $.sgang2.setObjDestroyCar($.buddy_heli);
          $.sgang2.setStayInSamePlace(true);
          $.kill_player_now = 1;
        }
        if (!Car.IsDead($.buddy_heli) && takingDamageSamp1 === 0) {
          Audio.LoadMissionAudio(1, 'COK2_14' as any);
          while (!Audio.HasMissionAudioLoaded(1)) {
            await asyncWait(0);
          }
          Audio.PlayMissionAudio(1);
          Text.PrintNow('COK2_21', 5000, TextStyle.BottomRight);
          takingDamageSamp1 = 1;
        }
      }

      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.clearOrientation();
        $.buddy_heli.gotoCoords(-32.4, 1222.5, 30.6, 40);
      }
      while (!$.player1.locateAnyMeans3D(-32.4, 1222.5, 30.6, 6.0, 6.0, 6.0, false)) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
      }
      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.setOrientation(140.0);
      }

      TIMERB = 0;
      while (countDeadEnemies(deadFlags, 10) < 10 && TIMERB <= 20000) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
      }

      await asyncWait(500);
      deleteSwarmSlots(5);

      if (!Car.IsDead($.buddy_heli)) {
        peds = [];
        for (i = 0; i < SWARM4_SPECS.length; i++) {
          peds[i] = spawnSwarmEnemy(SWARM4_SPECS[i], true, false);
        }
        assignSwarmSlots(peds);
      }
      $.gang_barrel4 = ScriptObject.Create(barrel4, -41.1, 1106.3, 29.9);
      $.gang_barrel5 = ScriptObject.Create(barrel4, -60.8, 1102.7, 29.9);
      gangBarrels.push(ScriptObject.Create(barrel4, -46.6, 1118.5, 29.9));

      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.clearOrientation();
        $.buddy_heli.gotoCoords(-49.8, 1144.7, 38.3, 40);
      }
      while (!$.player1.locateAnyMeans3D(-49.8, 1144.7, 38.3, 6.0, 6.0, 6.0, false)) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
      }
      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.setOrientation(90.0);
      }
      $.sgang6.delete();
      $.sgang7.delete();
      $.sgang8.delete();
      $.sgang9.delete();
      $.sgang10.delete();

      TIMERB = 0;
      deadFlags = [false, false, false, false, false];
      while (countDeadEnemies(deadFlags, 5) < 5 && TIMERB <= 40000) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
        if (!Car.IsDead($.buddy_heli) && takingDamageSamp2 === 0) {
          Audio.LoadMissionAudio(1, 'COK2_15' as any);
          while (!Audio.HasMissionAudioLoaded(1)) {
            await asyncWait(0);
          }
          Audio.PlayMissionAudio(1);
          Text.PrintNow('COK2_22', 5000, TextStyle.BottomRight);
          takingDamageSamp2 = 1;
        }
      }

      await asyncWait(1500);
      deleteSwarmSlots(5);

      if (!Car.IsDead($.buddy_heli)) {
        peds = [];
        for (i = 0; i < SWARM5_SPECS.length; i++) {
          peds[i] = spawnSwarmEnemy(SWARM5_SPECS[i], true, false);
        }
        assignSwarmSlots(peds);
        $.buddy_heli.clearOrientation();
        $.buddy_heli.gotoCoords(20.0, 1125.0, 36.0, 20);
      }
      while (!$.player1.locateAnyMeans3D(20.0, 1125.0, 36.0, 6.0, 6.0, 6.0, false)) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
      }
      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.setOrientation(270.0);
      }

      TIMERB = 0;
      deadFlags = [false, false, false, false, false];
      while (countDeadEnemies(deadFlags, 5) < 5 && TIMERB <= 40000) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
      }

      if (!Car.IsDead($.buddy_heli)) {
        $.sgang_boss = spawnSwarmEnemy({ model: SPECIAL05, pos: { x: 68.7, y: 1098.2, z: 31.7 }, weapon: WeaponType.Ruger, health: 100 }, false, false);
        $.sgang_boss.setHeading(90.0);
        $.sgang1 = spawnSwarmEnemy({ model: SGb, pos: { x: 62.8, y: 1098.2, z: 31.7 }, weapon: WeaponType.Ruger, health: 50 }, false, true);
        $.sgang2 = spawnSwarmEnemy({ model: SGb, pos: { x: 66.6, y: 1093.7, z: 31.7 }, weapon: WeaponType.Ruger, health: 50 }, false, true);
        $.buddy_heli.clearOrientation();
        $.buddy_heli.gotoCoords(37.0, 1075.0, 43.0, 20);
        $.buddy_heli.setProofs(true, true, true, true, true);
      }

      Audio.LoadMissionAudio(1, 'COK2_20' as any);
      Audio.LoadMissionAudio(2, 'COK2_21' as any);
      if (!Char.IsDead($.sgang_boss)) {
        await asyncWait(3500);
        if (!Car.IsDead($.buddy_heli)) {
          Camera.SetNearClip(0.5);
          Camera.SetFixedPosition(69.915, 1098.858, 33.058, 0.0, 0.0, 0.0);
          Camera.PointAtCar($.buddy_heli, CameraMode.Fixed, SwitchType.JumpCut);
        }
        await asyncWait(500);
        if (!Char.IsDead($.sgang_boss)) {
          while (!Audio.HasMissionAudioLoaded(1) || !Audio.HasMissionAudioLoaded(2)) {
            await asyncWait(0);
          }
          Audio.PlayMissionAudio(1);
          Text.PrintNow('COK2_27', 2000, TextStyle.BottomRight);
          while (!Audio.HasMissionAudioFinished(1)) {
            await asyncWait(0);
          }
          if (!Car.IsDead($.buddy_heli)) {
            if (!Char.IsDead($.sgang_boss)) {
              $.sgang_boss.setObjDestroyCar($.buddy_heli);
              $.sgang_boss.setThreatSearch(THREAT_PLAYER1);
              $.sgang_boss.setAccuracy(30);
            }
            if (!Char.IsDead($.sgang1)) {
              $.sgang1.setObjDestroyCar($.buddy_heli);
              $.sgang1.setThreatSearch(THREAT_PLAYER1);
              $.sgang1.setAccuracy(20);
            }
            if (!Char.IsDead($.sgang2)) {
              $.sgang2.setObjDestroyCar($.buddy_heli);
              $.sgang2.setThreatSearch(THREAT_PLAYER1);
              $.sgang2.setAccuracy(20);
            }
          }
          Audio.PlayMissionAudio(2);
          Text.PrintNow('COK2_28', 2000, TextStyle.BottomRight);
        }
        await asyncWait(1000);
        Camera.RestoreJumpcut();
        if (!Car.IsDead($.buddy_heli)) {
          $.buddy_heli.setProofs(false, false, false, false, false);
        }
      }

      while (!$.player1.locateAnyMeans3D(37.0, 1075.0, 43.0, 6.0, 6.0, 6.0, false)) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
      }
      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.setOrientation(237.0);
      }

      while (!Char.IsDead($.sgang_boss) || !Char.IsDead($.sgang1) || !Char.IsDead($.sgang2)) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        updateHeliHealth();
      }

      $.briefcase_baron2 = Pickup.Create(briefcase, PickupType.Once, 68.7, 1098.2, 32.5);
      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.clearOrientation();
        $.buddy_heli.gotoCoords(33.7, 1083.0, 15.0, 2);
        $.buddy_heli.setOrientation(180.0);
        Hud.ClearCounter($.$id.heli_health);
        $.buddy_heli.setHealth(1000);
      }
      World.SetCarDensityMultiplier(1.0);
      World.SetPedDensityMultiplier(1.0);

      $.audio_is_loading = 0;
      $.audio_has_loaded = 0;
      while (!$.player1.locateAnyMeans3D(33.7, 1083.0, 15.0, 6.0, 6.0, 4.0, false)) {
        await asyncWait(0);
        checkBuddyHeliAlive();
        if (leavingHeliSamp === 0) {
          if ($.audio_is_loading === 0) {
            Audio.LoadMissionAudio(1, 'COK2_16' as any);
            $.audio_is_loading = 1;
          } else if (Audio.HasMissionAudioLoaded(1)) {
            $.audio_has_loaded = 1;
          }
          if ($.audio_has_loaded === 1) {
            Audio.PlayMissionAudio(1);
            Text.PrintNow('COK2_23', 5000, TextStyle.BottomRight);
            leavingHeliSamp = 1;
          }
        }
      }

      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.setOrientation(180.0);
      }
      await asyncWait(1000);

      $.scplayer.detachFromCar();
      $.player1.giveWeapon(WeaponType.M60, 100);
      $.player1.setCurrentWeapon(WeaponType.M60);
      Game.SetMaxWantedLevel(5);
      $.player1.shutUp(false);

      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.setProofs(false, false, false, false, false);
        $.buddy_heli.gotoCoords(-19.9, 878.0, 45.0, 20);
        $.buddy_heli.setStabiliser(false);
      }

      Text.PrintNow('COK2_25', 8000, TextStyle.Middle);
      deleteSwarmSlots(5);

      peds = [];
      for (i = 0; i < SWARM6_SPECS.length; i++) {
        peds[i] = spawnSwarmEnemy(SWARM6_SPECS[i], false, true);
      }
      assignSwarmSlots(peds);

      $.baron_blip1 = Blip.AddForPickup($.briefcase_baron2);
      while (!$.briefcase_baron2.hasBeenCollected()) {
        await asyncWait(0);
        if (Car.IsDead($.buddy_heli)) {
          Text.PrintNow('COK2_26', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
      }

      await asyncWait(500);
      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);

      $.buddy_heli.delete();
      $.buddy.delete();
      $.buddy_heli = Car.Create(maverick, 31.5, 884.7, 60.0);
      $.buddy = Char.CreateInsideCar($.buddy_heli, PedType.CivMale, SPECIAL04);
      $.buddy_heli.changeColor(CARCOLOUR_CHERRYRED, CARCOLOUR_WHITE);
      $.buddy_heli.setForwardSpeed(30.0);
      $.buddy_heli.gotoCoords(68.9, 1101.6, 35.0, 50);
      $.player1.lookAtCharAlways($.buddy);

      Camera.SetFixedPosition(62.132, 1093.546, 33.835, 0.0, 0.0, 0.0);
      Camera.PointAtCar($.buddy_heli, CameraMode.Fixed, SwitchType.JumpCut);
      World.ClearArea(62.132, 1093.546, 33.835, 1.0, true);
      await asyncWait(9000);

      Camera.DoFade(600, 0);
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }

      if (!Car.IsDead($.buddy_heli)) {
        Camera.SetFixedPosition(39.867, 1057.5, 42.034, 0.0, 0.0, 0.0);
        Camera.PointAtCar($.buddy_heli, CameraMode.Fixed, SwitchType.JumpCut);
        $.buddy_heli.setHeading(180.0);
      }
      $.player1.setCoordinates(76.7, 1119.8, 25.4);
      $.player1.stopLooking();
      Camera.DoFade(600, 1);

      if (!Car.IsDead($.buddy_heli)) {
        $.buddy_heli.gotoCoords(-19.9, 878.0, 45.0, 50);
        $.stunt_double2 = Char.CreateAsPassenger($.buddy_heli, PedType.CivFemale, null as any, 0);
      }
      await asyncWait(6000);

      Camera.DoFade(1000, 0);
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }
      if (!Car.IsDead($.buddy_heli)) {
        Streaming.LoadScene(-375.7, -543.5, 16.6);
        $.player1.setCoordinates(-375.7, -543.5, 16.2);
        $.player1.setHeading(0.0);
      }
      await asyncWait(300);
      Camera.DoFade(1000, 1);
      Camera.RestoreJumpcut();
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);

      $.flag_baron_mission2_passed = 1;
      $.sniper_in_stock = 1;
      Weather.SetAllowHurricanes(false);
      unlockMainland();
    },
    () => {
      $.timer_mobile_start = Clock.GetGameTimer();
      releaseModels(...ALL_CLEANUP_MODELS);
      $.gang_barrel1.markAsNoLongerNeeded();
      $.gang_barrel2.markAsNoLongerNeeded();
      $.gang_barrel3.markAsNoLongerNeeded();
      $.gang_barrel4.markAsNoLongerNeeded();
      $.gang_barrel5.markAsNoLongerNeeded();
      for (i = 0; i < gangBarrels.length; i++) {
        gangBarrels[i]?.markAsNoLongerNeeded();
      }
      Char.SetThreatReactionRangeMultiplier(0.0);
      World.SetPedDensityMultiplier(1.0);
      World.SetCarDensityMultiplier(1.0);
      Streaming.UnloadSpecialCharacter(4);
      Streaming.UnloadSpecialCharacter(5);
      Streaming.UnloadSpecialCharacter(6);
      Audio.SetMusicDoesFade(true);
      Audio.ClearMissionAudio(1);
      Audio.ClearMissionAudio(2);
      deleteSwarmSlots(10);
      $.stunt_double2.delete();
      $.sgang_car4.delete();
      $.sgang_car5.delete();
      otherHeli?.delete();
      $.player1.shutUp(false);
      $.baron_blip1.remove();
      $.briefcase_baron2.remove();
      Hud.ClearCounter($.$id.heli_health);
      $.buddy.delete();
      $.scplayer.detachFromCar();
      Game.SetMaxWantedLevel(5);
    }
  );
}
