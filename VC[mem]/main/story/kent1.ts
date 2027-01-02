import {
  BlipColor,
  BlipDisplay,
  CarMission,
  CounterDisplay,
  FollowRoute,
  Interior,
  MissionAudioSlot,
  PedStat,
  PedType,
  PlayerMood,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  clearArea,
  loadModels,
  loadSpecialChars,
  releaseModels,
  runCutscene,
  setFixedCamera,
  unloadSpecialChars,
  vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

const THREAT_PLAYER1 = 1;
const KENT1_DROPOFF: Transform = { x: 512.591, y: -74.9, z: 9.573, heading: 189.24 };
const HOSPITAL_POS = vec3(-823.45, 1162.13, 10.06);
const BUDDY_START: Transform = { x: -1310.325, y: 165.808, z: 10.59, heading: 285.31 };
const KENT1_MODELS = [CLa, CLb, UZI, SENTINEL, COMET, RUGER];

const RESC1A_LINES: CutsceneLine[] = [
  { time: 798, key: 'KPM1_A' },
  { time: 3079, key: 'KPM1_B' },
  { time: 4603, key: 'KPM1_C' },
  { time: 6776, key: 'KPM1_D' },
  { time: 9460, key: 'KPM1_E' },
  { time: 11736, key: 'KPM1_F' },
  { time: 14992, key: 'KPM1_G' },
  { time: 20583, key: 'KPM1_H' },
];

interface GuardSpec {
  pedType: PedType;
  pos: Vec3;
  heading?: number;
  weapon: WeaponType;
  accuracy?: number;
  stayInSamePlace?: boolean;
  routeId?: number;
  routePoints?: readonly Vec3[];
  followFrame?: number;
  chaseOnJoin?: boolean;
  chaseOnYardOrJoin?: boolean;
  killAnyMeansOnChase?: boolean;
  checkSpot?: boolean;
}

interface GuardState {
  spec: GuardSpec;
  char: Char;
  dead: boolean;
  aiInitialized: boolean;
  chasing: boolean;
}

interface SecondWaveSpec {
  model: number;
  pos: Vec3;
  followFrame: number;
}

interface AmbushSpawn {
  model: number;
  spawn: Transform;
}

interface AmbushPursuer {
  car: Car;
  char: Char;
  dead: boolean;
  inCar: boolean;
  doStuff: boolean;
  carMissionSet: boolean;
}

const ROUTE0_POINTS: readonly Vec3[] = [
  vec3(-1255.89, 12.26, 10.45),
  vec3(-1255.72, 19.11, 10.45),
  vec3(-1255.89, 12.26, 10.45),
  vec3(-1256.36, 2.86, 10.45),
];

const ROUTE1_POINTS: readonly Vec3[] = [
  vec3(-1260.03, 95.52, 10.45),
  vec3(-1260.07, 80.4, 10.45),
  vec3(-1259.79, 60.42, 10.26),
  vec3(-1259.66, 49.85, 10.21),
  vec3(-1259.79, 60.42, 10.26),
  vec3(-1260.07, 80.4, 10.45),
  vec3(-1260.03, 95.52, 10.45),
  vec3(-1259.0, 104.09, 10.45),
];

const ROUTE2_POINTS: readonly Vec3[] = [
  vec3(-1303.89, 75.11, 10.46),
  vec3(-1306.49, 61.84, 10.46),
  vec3(-1302.17, 82.09, 10.46),
];

const JUNKYARD_GUARDS: readonly GuardSpec[] = [
  {
    pedType: PedType.Gang4,
    pos: vec3(-1308.51, 162.002, 10.56),
    heading: 196.45,
    weapon: WeaponType.Uzi,
    accuracy: 80,
    stayInSamePlace: true,
    chaseOnJoin: true,
    killAnyMeansOnChase: true,
  },
  {
    pedType: PedType.Gang4,
    pos: vec3(-1256.36, 2.86, 10.45),
    weapon: WeaponType.Uzi,
    routeId: 0,
    routePoints: ROUTE0_POINTS,
    followFrame: 0,
    checkSpot: true,
  },
  {
    pedType: PedType.Gang4,
    pos: vec3(-1310.29, 155.36, 10.56),
    heading: 180.0,
    weapon: WeaponType.Uzi,
    stayInSamePlace: true,
    chaseOnJoin: true,
    checkSpot: true,
  },
  {
    pedType: PedType.Gang4,
    pos: vec3(-1303.69, 155.36, 10.56),
    heading: 180.0,
    weapon: WeaponType.Uzi,
    stayInSamePlace: true,
    chaseOnJoin: true,
    checkSpot: true,
  },
  {
    pedType: PedType.Gang4,
    pos: vec3(-1259.0, 104.09, 10.45),
    weapon: WeaponType.Uzi,
    routeId: 1,
    routePoints: ROUTE1_POINTS,
    followFrame: 30,
    checkSpot: true,
  },
  {
    pedType: PedType.Gang4,
    pos: vec3(-1302.17, 82.09, 10.46),
    weapon: WeaponType.Uzi,
    routeId: 2,
    routePoints: ROUTE2_POINTS,
    followFrame: 60,
    checkSpot: true,
  },
  {
    pedType: PedType.CivMale,
    pos: vec3(-1293.67, 142.31, 16.94),
    weapon: WeaponType.Ruger,
    accuracy: 80,
    stayInSamePlace: true,
  },
  {
    pedType: PedType.CivMale,
    pos: vec3(-1243.05, 10.0, 10.46),
    heading: 289.74,
    weapon: WeaponType.Ruger,
    accuracy: 80,
    stayInSamePlace: true,
    chaseOnYardOrJoin: true,
    checkSpot: true,
  },
  {
    pedType: PedType.CivMale,
    pos: vec3(-1242.57, 4.5, 10.45),
    heading: 289.74,
    weapon: WeaponType.Ruger,
    accuracy: 80,
    stayInSamePlace: true,
    chaseOnYardOrJoin: true,
    checkSpot: true,
  },
  {
    pedType: PedType.Gang4,
    pos: vec3(-1252.871, 42.226, 12.313),
    heading: 87.55,
    weapon: WeaponType.Ruger,
    stayInSamePlace: true,
    chaseOnYardOrJoin: true,
    killAnyMeansOnChase: true,
    followFrame: 90,
    checkSpot: true,
  },
  {
    pedType: PedType.Gang4,
    pos: vec3(-1257.927, 79.62, 10.45),
    heading: 128.477,
    weapon: WeaponType.Uzi,
    stayInSamePlace: true,
    chaseOnYardOrJoin: true,
    killAnyMeansOnChase: true,
    followFrame: 120,
    checkSpot: true,
  },
  {
    pedType: PedType.Gang4,
    pos: vec3(-1257.345, 85.37, 10.45),
    heading: 98.364,
    weapon: WeaponType.Uzi,
    stayInSamePlace: true,
    chaseOnYardOrJoin: true,
    killAnyMeansOnChase: true,
    followFrame: 150,
    checkSpot: true,
  },
];

const SECOND_WAVE_SPECS: readonly SecondWaveSpec[] = [
  { model: CLa, pos: vec3(-1307.682, 147.943, 10.45), followFrame: 180 },
  { model: CLb, pos: vec3(-1305.706, 149.732, 10.44), followFrame: 210 },
  { model: CLa, pos: vec3(-1305.314, 145.067, 10.45), followFrame: 240 },
  { model: CLb, pos: vec3(-1302.267, 146.64, 10.45), followFrame: 270 },
];

const AMBUSH_SPAWNS: readonly AmbushSpawn[] = [
  { model: CLb, spawn: { x: -1066.072, y: -55.111, z: 10.262, heading: 355.752 } },
  { model: CLa, spawn: { x: -1066.714, y: -28.923, z: 10.246, heading: 5.6 } },
  { model: CLa, spawn: { x: -1073.399, y: 77.886, z: 10.239, heading: 186.085 } },
  { model: CLa, spawn: { x: -1072.822, y: 41.816, z: 10.27, heading: 178.162 } },
];

const DUMMY_COMET_COORDS: readonly Vec3[] = [
  vec3(-1066.072, -55.111, 10.262),
  vec3(-1066.714, -28.923, 10.246),
  vec3(-1073.399, 77.886, 10.239),
  vec3(-1072.822, 41.816, 10.27),
];

let buddyKent1: Char | undefined;
let radarBlipBuddy: Blip | undefined;
let junkyardGuards: GuardState[] = [];
let secondWaveGuards: GuardState[] = [];
let ambushPursuers: AmbushPursuer[] = [];

let buddyHealth = 100;
let buddyHome = false;
let buddyInGroup = false;
let buddyVulnerable = false;
let buddyJoinedPlayer = false;
let hadBuddyMessage = false;
let buddyGotAi = false;

function failBuddyDead(): never {
  radarBlipBuddy?.remove();
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  Text.ClearPrints();
  Text.PrintNow('KPM1_2', 5000, TextStyle.Middle);
  return FAIL('mission_failed');
}

function assertBuddyAlive(): Char {
  if (!buddyKent1 || Char.IsDead(buddyKent1)) {
    return failBuddyDead();
  }
  return buddyKent1;
}

function isPlayerInJunkyard(): boolean {
  return $.player1.isInArea2D(-1234.15, -1.0, -1367.51, 250.33, false);
}

function spawnGuard(spec: GuardSpec): GuardState {
  let guard: Char;

  guard = Char.Create(spec.pedType, CLa, spec.pos.x, spec.pos.y, spec.pos.z);
  guard.clearThreatSearch();
  guard.setMoney(200);
  return { spec, char: guard, dead: false, aiInitialized: false, chasing: false };
}

function spawnSecondWave(): void {
  let i: number;
  let entry: SecondWaveSpec;
  let guard: Char;

  for (i = 0; i < SECOND_WAVE_SPECS.length; i++) {
    entry = SECOND_WAVE_SPECS[i];
    guard = Char.Create(PedType.Gang4, entry.model, entry.pos.x, entry.pos.y, entry.pos.z);
    guard.clearThreatSearch();
    guard.setPersonality(PedStat.ToughGuy);
    guard.setThreatSearch(THREAT_PLAYER1);
    guard.giveWeapon(WeaponType.Uzi, 30000);
    guard.setObjKillPlayerOnFoot($.player1);
    secondWaveGuards.push({
      spec: {
        pedType: PedType.Gang4,
        pos: entry.pos,
        weapon: WeaponType.Uzi,
        followFrame: entry.followFrame,
      },
      char: guard,
      dead: false,
      aiInitialized: true,
      chasing: true,
    });
  }
  $.flag_second_wave_created_kent1 = 1;
}

function initGuardsAI(): void {
  let i: number;
  let j: number;
  let guard: GuardState;
  let pt: Vec3;

  if (!buddyGotAi && buddyKent1 && !Char.IsDead(buddyKent1) && !buddyKent1.isWaitingForWorldCollision()) {
    buddyKent1.clearThreatSearch();
    buddyKent1.setOnlyDamagedByPlayer(true);
    buddyKent1.setWaitState(WaitState.LanceSitting, 1000000);
    buddyKent1.setBleeding(true);
    buddyKent1.freezePosition(true);
    buddyKent1.setAsPlayerFriend($.player1, true);
    $.counter_guards_got_ai_kent1++;
    buddyGotAi = true;
  }

  for (i = 0; i < junkyardGuards.length; i++) {
    guard = junkyardGuards[i];
    if (guard.aiInitialized || Char.IsDead(guard.char) || guard.char.isWaitingForWorldCollision()) {
      continue;
    }

    guard.char.clearThreatSearch();
    guard.char.setThreatSearch(THREAT_PLAYER1);
    if (guard.spec.heading !== undefined) {
      guard.char.setHeading(guard.spec.heading);
    }
    if (i > 0) {
      guard.char.setPersonality(PedStat.ToughGuy);
    }
    guard.char.giveWeapon(guard.spec.weapon, 30000);
    if (guard.spec.accuracy !== undefined) {
      guard.char.setAccuracy(guard.spec.accuracy);
    }
    if (guard.spec.stayInSamePlace) {
      guard.char.setStayInSamePlace(true);
      guard.char.setObjKillPlayerOnFoot($.player1);
    } else if (guard.spec.routeId !== undefined && guard.spec.routePoints) {
      for (j = 0; j < guard.spec.routePoints.length; j++) {
        pt = guard.spec.routePoints[j];
        Path.AddRoutePoint(guard.spec.routeId, pt.x, pt.y, pt.z);
      }
      guard.char.setObjFollowRoute(guard.spec.routeId, FollowRoute.Loop);
    }

    $.counter_guards_got_ai_kent1++;
    guard.aiInitialized = true;
  }
}

function updateGuardDeathAndChase(): void {
  let i: number;
  let guard: GuardState;
  let inYard: boolean;
  let shouldChase: boolean;

  inYard = isPlayerInJunkyard();

  for (i = 0; i < junkyardGuards.length; i++) {
    guard = junkyardGuards[i];
    if (guard.dead) {
      continue;
    }
    if (Char.IsDead(guard.char)) {
      $.counter_no_of_guys_dead_kent1++;
      guard.dead = true;
      if (i === 0) {
        $.flag_executioner_dead_kent1 = 1;
      }
      continue;
    }

    if (guard.spec.checkSpot && $.flag_player_been_spotted_kent1 === 0 && guard.char.hasSpottedPlayer($.player1)) {
      $.flag_player_been_spotted_kent1 = 1;
    }

    if (guard.spec.routeId !== undefined) {
      if ($.flag_player_been_spotted_kent1 === 1) {
        if (
          (!guard.chasing && i !== 1) ||
          (guard.spec.followFrame !== undefined && $.frame_counter_kent1 === guard.spec.followFrame)
        ) {
          guard.char.followPath($.player_x, $.player_y, $.player_z, 0.5, 1);
          guard.char.setObjKillPlayerOnFoot($.player1);
          guard.chasing = true;
        }
      }
      continue;
    }

    shouldChase =
      (guard.spec.chaseOnJoin && buddyJoinedPlayer) ||
      (guard.spec.chaseOnYardOrJoin && (buddyJoinedPlayer || inYard));
    if (shouldChase && !guard.chasing) {
      guard.char.setStayInSamePlace(false);
      if (guard.spec.killAnyMeansOnChase) {
        guard.char.setObjKillPlayerAnyMeans($.player1);
      } else {
        guard.char.setObjKillPlayerOnFoot($.player1);
      }
      guard.chasing = true;
    }
    if (
      guard.spec.chaseOnYardOrJoin &&
      shouldChase &&
      guard.spec.followFrame !== undefined &&
      $.frame_counter_kent1 === guard.spec.followFrame
    ) {
      guard.char.followPath($.player_x, $.player_y, $.player_z, 1.0, 1);
      guard.char.setObjKillPlayerOnFoot($.player1);
    }
  }

  if ($.flag_second_wave_created_kent1 === 1) {
    for (i = 0; i < secondWaveGuards.length; i++) {
      guard = secondWaveGuards[i];
      if (guard.dead) {
        continue;
      }
      if (Char.IsDead(guard.char)) {
        $.counter_no_of_guys_dead_kent1++;
        guard.dead = true;
      } else if (
        (buddyJoinedPlayer || inYard) &&
        guard.spec.followFrame !== undefined &&
        $.frame_counter_kent1 === guard.spec.followFrame
      ) {
        guard.char.followPath($.player_x, $.player_y, $.player_z, 1.0, 1);
        guard.char.setObjKillPlayerOnFoot($.player1);
      }
    }
  }
}

function updateBuddyGroup(buddy: Char): void {
  if (!buddyJoinedPlayer) {
    return;
  }

  if (buddyInGroup) {
    if (!buddy.isInPlayersGroup($.player1) && !hadBuddyMessage) {
      Text.PrintNow('HEY', 5000, TextStyle.Middle);
      radarBlipBuddy = Blip.AddForChar(buddy);
      $.radar_blip_coord1_kent1.remove();
      $.blob_flag = 0;
      buddyInGroup = false;
      hadBuddyMessage = true;
    }
  } else if (hadBuddyMessage && $.player1.locateAnyMeansChar3D(buddy, 8.0, 8.0, 8.0, false)) {
    buddy.followPlayer($.player1);
    buddy.setRunning(true);
    Text.PrintNow('KPM1_4', 5000, TextStyle.Middle);
    radarBlipBuddy?.remove();
    $.radar_blip_coord1_kent1 = Blip.AddForCoord(HOSPITAL_POS.x, HOSPITAL_POS.y, HOSPITAL_POS.z);
    $.blob_flag = 1;
    buddyInGroup = true;
    hadBuddyMessage = false;
  }
}

async function playDialogueTurn(
  slot: MissionAudioSlot,
  key: string,
  speaker: Char
): Promise<void> {
  Audio.PlayMissionAudio(slot);
  Text.PrintNow(key, 5000, TextStyle.Middle);
  speaker.setWaitState(WaitState.PlayAnimChat, 1000000);
  while (!Audio.HasMissionAudioFinished(slot)) {
    await asyncWait(0);
    assertBuddyAlive();
  }
  Text.ClearThisPrint(key);
  speaker.setWaitState(WaitState.False, 1);
}

async function runBuddyRescueCutscene(buddy: Char): Promise<void> {
  $.flag_buddy_free_kent1 = 1;
  $.radar_blip_cheat_kent1.remove();
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetPoliceIgnorePlayer($.player1, true);

  $.stored_current_weapon_kent1 = $.scplayer.getCurrentWeapon();
  $.scplayer.setCurrentWeapon(WeaponType.Unarmed);
  clearArea(vec3(-1312.775, 170.233, 12.036), 1.0, false);
  setFixedCamera(vec3(-1312.775, 170.233, 12.036), vec3(-1312.312, 169.349, 11.982));

  buddyHealth = $.buddy_life_guage_kent1;
  buddy.setHealth(buddyHealth);
  buddy.setStayInSamePlace(false);
  buddy.freezePosition(false);
  buddy.setWaitState(WaitState.False, 1);
  $.scplayer.turnToFaceChar(buddy);
  buddy.turnToFaceChar($.scplayer);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'RESC_4' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'RESC_5' as any);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
    assertBuddyAlive();
  }
  await playDialogueTurn(MissionAudioSlot.Slot1, 'RESC_4', $.scplayer);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'RESC_6' as any);
  await playDialogueTurn(MissionAudioSlot.Slot2, 'RESC_5', buddy);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    assertBuddyAlive();
  }

  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'RESC_1' as any);
  await playDialogueTurn(MissionAudioSlot.Slot1, 'RESC_6', $.scplayer);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
    assertBuddyAlive();
  }

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'RESC_2' as any);
  await playDialogueTurn(MissionAudioSlot.Slot2, 'RESC_1', $.scplayer);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    assertBuddyAlive();
  }

  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'RESC_3' as any);
  await playDialogueTurn(MissionAudioSlot.Slot1, 'RESC_2', buddy);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
    assertBuddyAlive();
  }
  await playDialogueTurn(MissionAudioSlot.Slot2, 'RESC_3', $.scplayer);

  buddy.followPlayer($.player1);
  buddy.setRunning(true);
  assertBuddyAlive();
  buddy.setBleeding(false);
  buddy.giveWeapon(WeaponType.Uzi, 30000);

  radarBlipBuddy?.remove();
  Text.PrintNow('KPM1_4', 5000, TextStyle.Middle);
  $.radar_blip_coord1_kent1 = Blip.AddForCoord(HOSPITAL_POS.x, HOSPITAL_POS.y, HOSPITAL_POS.z);
  $.blob_flag = 1;
  Hud.ClearCounter($.$id.buddy_life_guage_kent1);
  $.scplayer.setCurrentWeapon($.stored_current_weapon_kent1);
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Camera.RestoreJumpcut();
  buddyInGroup = true;
  buddyJoinedPlayer = true;
}

function createAmbushPursuers(): void {
  let i: number;
  let spawn: AmbushSpawn;
  let car: Car;
  let char: Char;

  ambushPursuers = [];
  for (i = 0; i < AMBUSH_SPAWNS.length; i++) {
    spawn = AMBUSH_SPAWNS[i];
    car = Car.Create(COMET, spawn.spawn.x, spawn.spawn.y, spawn.spawn.z);
    car.setHeading(spawn.spawn.heading);
    char = Char.CreateInsideCar(car, PedType.Gang4, spawn.model);
    char.clearThreatSearch();
    char.setMoney(200);
    char.setThreatSearch(THREAT_PLAYER1);
    char.setPersonality(PedStat.ToughGuy);
    char.giveWeapon(WeaponType.Uzi, 30000);
    car.setForwardSpeed(20.0);
    car.setCruiseSpeed(100.0);
    car.addUpsidedownCheck();
    StuckCarCheck.Add(car, 0.5, 3000);
    ambushPursuers.push({
      car,
      char,
      dead: false,
      inCar: true,
      doStuff: false,
      carMissionSet: false,
    });
  }
  $.flag_created_ambush_kent1 = 1;
}

function updateAmbushPursuers(): void {
  let i: number;
  let pursuer: AmbushPursuer;
  let pos: Vec3;
  let node: { nodeX: number; nodeY: number; nodeZ: number };

  for (i = 0; i < ambushPursuers.length; i++) {
    pursuer = ambushPursuers[i];
    if (pursuer.dead) {
      continue;
    }
    if (Char.IsDead(pursuer.char)) {
      pursuer.dead = true;
      continue;
    }

    if ($.chase_message_kent1 === 0 && pursuer.char.isOnScreen()) {
      Text.PrintNow('KPM1_5', 5000, TextStyle.Middle);
      $.chase_message_kent1 = 1;
    }

    if (!pursuer.inCar) {
      if (pursuer.char.isOnScreen()) {
        if (!pursuer.doStuff) {
          pursuer.char.clearThreatSearch();
          pursuer.char.setThreatSearch(THREAT_PLAYER1);
          pursuer.char.setObjKillPlayerAnyMeans($.player1);
          pursuer.doStuff = true;
        }
      } else {
        pursuer.doStuff = false;
        if (!$.player1.locateAnyMeansChar2D(pursuer.char, 20.0, 20.0, false)) {
          pos = pursuer.char.getCoordinates();
          node = Path.GetClosestCarNode(pos.x, pos.y, pos.z);
          if (
            !World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 4.0, 4.0, 3.0) &&
            !Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 4.0)
          ) {
            StuckCarCheck.Remove(pursuer.car);
            pursuer.car.removeUpsidedownCheck();
            pursuer.car.markAsNoLongerNeeded();
            pursuer.car = Car.Create(COMET, node.nodeX, node.nodeY, node.nodeZ);
            pursuer.char.setObjNoObj();
            pursuer.char.warpIntoCar(pursuer.car);
            pursuer.carMissionSet = false;
            pursuer.doStuff = true;
          }
        }
      }

      if (pursuer.char.isInAnyCar()) {
        pursuer.car = pursuer.char.storeCarIsIn();
        pursuer.car.setCruiseSpeed(100.0);
        pursuer.car.addUpsidedownCheck();
        StuckCarCheck.Add(pursuer.car, 0.5, 3000);
        pursuer.car.setForwardSpeed(30.0);
        pursuer.doStuff = false;
        pursuer.inCar = true;
      }
    } else {
      if (!Car.IsDead(pursuer.car)) {
        if (!pursuer.carMissionSet) {
          pursuer.car.setMission(CarMission.RamPlayerFaraway);
          pursuer.carMissionSet = true;
        }
        if (pursuer.car.isUpsidedown() || pursuer.car.isOnFire() || StuckCarCheck.IsCarStuck(pursuer.car)) {
          pursuer.char.setObjLeaveCar(pursuer.car);
        }
      }
      if (!pursuer.char.isInAnyCar()) {
        StuckCarCheck.Remove(pursuer.car);
        pursuer.car.removeUpsidedownCheck();
        pursuer.car.markAsNoLongerNeeded();
        pursuer.carMissionSet = false;
        pursuer.doStuff = false;
        pursuer.inCar = false;
      }
    }
  }
}

async function runHospitalDropoffCutscene(): Promise<void> {
  let buddy: Char;

  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetPoliceIgnorePlayer($.player1, true);

  clearArea(vec3(-830.107, 1157.09, 12.98), 1.0, false);
  setFixedCamera(vec3(-830.107, 1157.09, 12.98), vec3(-829.292, 1157.611, 12.74));

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'RESC_7' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'RESC_8' as any);

  buddy = assertBuddyAlive();
  buddy.leaveGroup();

  while (
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
  ) {
    await asyncWait(0);
    assertBuddyAlive();
  }

  buddy = assertBuddyAlive();
  if (!$.scplayer.isInAnyCar()) {
    $.scplayer.turnToFaceChar(buddy);
    $.stored_current_weapon_kent1 = $.scplayer.getCurrentWeapon();
    $.scplayer.setCurrentWeapon(WeaponType.Unarmed);
    $.scplayer.setWaitState(WaitState.PlayAnimChat, 1000000);
  }
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  Text.PrintNow('RESC_7', 5000, TextStyle.Middle);

  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    assertBuddyAlive();
  }
  Text.ClearThisPrint('RESC_7');
  $.scplayer.setWaitState(WaitState.False, 1);

  buddy = assertBuddyAlive();
  if (!buddy.isInAnyCar()) {
    buddy.setCurrentWeapon(WeaponType.Unarmed);
    buddy.setWaitState(WaitState.PlayAnimChat, 1000000);
  }
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow('RESC_8', 5000, TextStyle.Middle);

  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
    assertBuddyAlive();
  }
  Text.ClearThisPrint('RESC_8');

  buddy = assertBuddyAlive();
  buddy.setWaitState(WaitState.False, 1);

  if (buddy.isInAnyCar()) {
    $.buddy_car_kent1 = buddy.storeCarIsIn();
    buddy.setObjLeaveCar($.buddy_car_kent1);
    while (buddy.isInAnyCar()) {
      await asyncWait(0);
      assertBuddyAlive();
      if (Car.IsDead($.buddy_car_kent1)) {
        FAIL('mission_failed');
      }
    }
  }

  buddy = assertBuddyAlive();
  buddy.setCoordinates(-822.71, 1158.16, 10.07);
  buddy.setHeading(202.594);

  setFixedCamera(vec3(-826.493, 1154.238, 11.78), vec3(-825.78, 1154.921, 11.62));
  buddy.setObjGotoCoordOnFoot(-822.856, 1153.668);

  TIMERA = 0;
  while (TIMERA < 3000) {
    await asyncWait(0);
    assertBuddyAlive();
  }

  Camera.RestoreJumpcut();
  buddyKent1?.delete();
  buddyKent1 = undefined;

  if (!$.player1.isInAnyCar()) {
    $.scplayer.setCurrentWeapon($.stored_current_weapon_kent1);
  }
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetPoliceIgnorePlayer($.player1, false);
}

async function kent1Body(): Promise<void> {
  let i: number;
  let dummyPos: Vec3;
  let dummyCar: Car;
  let buddy: Char;
  let pos: Vec3;
  let drainInterval: number;

  Stat.RegisterMissionGiven();
  ONMISSION = 1;

  $.player_x = 0.0;
  $.player_y = 0.0;
  $.player_z = 0.0;
  $.flag_player_been_spotted_kent1 = 0;
  $.buddy_life_guage_kent1 = 100;
  $.flag_executioner_dead_kent1 = 0;
  $.flag_create_2nd_guards_kent1 = 0;
  $.flag_created_ambush_kent1 = 0;
  $.counter_guards_got_ai_kent1 = 0;
  $.flag_buddy_free_kent1 = 0;
  $.stored_current_weapon_kent1 = 0;
  $.chase_message_kent1 = 0;
  $.frame_counter_kent1 = 0;
  $.flag_cheat_blip_on_kent1 = 0;
  $.counter_no_of_guys_dead_kent1 = 0;
  $.flag_second_wave_created_kent1 = 0;
  $.blob_flag = 0;

  buddyKent1 = undefined;
  radarBlipBuddy = undefined;
  junkyardGuards = [];
  secondWaveGuards = [];
  ambushPursuers = [];
  buddyHealth = 100;
  buddyHome = false;
  buddyInGroup = false;
  buddyVulnerable = false;
  buddyJoinedPlayer = false;
  hadBuddyMessage = false;
  buddyGotAi = false;

  await asyncWait(0);
  Text.LoadMissionText('KENT1');
  Shortcut.SetDropoffPointForMission(
    KENT1_DROPOFF.x,
    KENT1_DROPOFF.y,
    KENT1_DROPOFF.z,
    KENT1_DROPOFF.heading
  );

  $.flag_malibu_doors_closed = 1;
  World.SetExtraColors(1, false);
  await runCutscene({
    name: 'resc_1a',
    offset: vec3(477.687, -58.001, 8.943),
    sceneLoadPos: vec3(476.12, -63.377, 10.0),
    areaVisible: Interior.MalibuClub,
    playerPos: { x: 495.74, y: -82.79, z: 9.03, heading: 211.2 },
    endTime: 23352,
    fadeInMs: 2000,
    fadeOutMs: 2000,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSkent', anim: 'CSkent' },
    ],
    lines: RESC1A_LINES,
  });
  World.ClearExtraColors(false);

  Text.PrintBig('BEACH3', 3000, TextStyle.BottomRight);
  $.flag_malibu_doors_closed = 0;
  $.flag_player_in_malibu = 0;
  $.player1.setMood(PlayerMood.Angry, 60000);

  $.radar_blip_cheat_kent1 = Blip.AddForCoordOld(-1219.969, 8.543, 10.44, BlipColor.Green, BlipDisplay.Both);
  $.radar_blip_cheat_kent1.changeScale(3);
  $.flag_cheat_blip_on_kent1 = 1;

  Hud.DisplayCounterWithString($.$id.buddy_life_guage_kent1, CounterDisplay.Bar, 'KPM1_3');
  Text.PrintNow('KPM1_1', 7000, TextStyle.Middle);
  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, 1);

  Streaming.RequestAnimation('LANCE');
  await loadSpecialChars([[3, 'IGBUDDY']]);
  await loadModels(...KENT1_MODELS);
  while (!Streaming.HasAnimationLoaded('LANCE')) {
    await asyncWait(0);
  }

  for (i = 0; i < DUMMY_COMET_COORDS.length; i++) {
    dummyPos = DUMMY_COMET_COORDS[i];
    dummyCar = Car.Create(COMET, dummyPos.x, dummyPos.y, dummyPos.z);
    dummyCar.delete();
  }

  $.car7_kent1 = Car.Create(SENTINEL, -1292.08, 155.609, 10.45);
  $.car7_kent1.setHeading(176.706);
  $.car2_kent1 = Car.Create(SENTINEL, -1240.28, 7.5, 10.46);
  $.car2_kent1.setHeading(180.0);

  buddyKent1 = Char.Create(PedType.CivMale, SPECIAL03, BUDDY_START.x, BUDDY_START.y, BUDDY_START.z);
  buddyKent1.setSuffersCriticalHits(false);
  buddyKent1.clearThreatSearch();
  buddyKent1.setAsPlayerFriend($.player1, true);
  buddyKent1.setNeverTargeted(true);
  buddyKent1.setHeading(BUDDY_START.heading);

  for (i = 0; i < JUNKYARD_GUARDS.length; i++) {
    junkyardGuards.push(spawnGuard(JUNKYARD_GUARDS[i]));
  }

  TIMERA = 0;

  while (!buddyHome) {
    await asyncWait(0);

    if (isPlayerInJunkyard() && !buddyJoinedPlayer) {
      $.player1.clearWantedLevel();
    }

    if (
      $.counter_no_of_guys_dead_kent1 >= 4 &&
      $.flag_second_wave_created_kent1 === 0 &&
      ($.player1.isInArea3D(-1236.888, 15.474, 8.0, -1288.145, 122.99, 20.0, false) ||
        $.player1.isInArea3D(-1301.625, 59.126, 8.0, -1236.84, 15.482, 20.0, false))
    ) {
      spawnSecondWave();
    }

    if ($.flag_cheat_blip_on_kent1 === 1 && (isPlayerInJunkyard() || $.flag_player_been_spotted_kent1 === 1)) {
      buddy = assertBuddyAlive();
      $.radar_blip_cheat_kent1.remove();
      radarBlipBuddy = Blip.AddForChar(buddy);
      $.flag_cheat_blip_on_kent1 = 0;
    }

    if ($.counter_guards_got_ai_kent1 < 13) {
      initGuardsAI();
    } else {
      $.frame_counter_kent1++;
      if ($.frame_counter_kent1 > ($.flag_second_wave_created_kent1 === 1 ? 270 : 150)) {
        $.frame_counter_kent1 = 0;
      }
      pos = $.player1.getCoordinates();
      $.player_x = pos.x;
      $.player_y = pos.y;
      $.player_z = pos.z;
      updateGuardDeathAndChase();
    }

    buddy = assertBuddyAlive();
    if ($.flag_buddy_free_kent1 === 0) {
      buddy.setHealth($.buddy_life_guage_kent1);
    }
    buddyHealth = buddy.getHealth();

    if ($.flag_create_2nd_guards_kent1 === 0 && !buddy.isInArea2D(-1234.15, -1.0, -1367.51, 250.33, false)) {
      for (i = 0; i < junkyardGuards.length; i++) {
        junkyardGuards[i].char.markAsNoLongerNeeded();
      }
      $.flag_create_2nd_guards_kent1 = 1;
    }

    if (buddyJoinedPlayer) {
      updateBuddyGroup(buddy);
      if (buddy.locateStoppedAnyMeans3D(HOSPITAL_POS.x, HOSPITAL_POS.y, HOSPITAL_POS.z, 3.0, 3.0, 3.0, Boolean($.blob_flag))) {
        buddyHome = true;
      }
    }

    if (!buddyVulnerable && buddyJoinedPlayer) {
      buddy.setOnlyDamagedByPlayer(false);
      buddy.freezePosition(false);
      buddy.setWaitState(WaitState.False, 1);
      buddyVulnerable = true;
    }

    if (
      $.flag_executioner_dead_kent1 === 1 &&
      !buddyJoinedPlayer &&
      $.player1.locateStoppedOnFoot3D(BUDDY_START.x, BUDDY_START.y, BUDDY_START.z, 2.0, 2.0, 4.0, false)
    ) {
      await runBuddyRescueCutscene(buddy);
    }

    if ($.flag_buddy_free_kent1 === 0) {
      drainInterval = $.flag_player_been_spotted_kent1 === 1 ? 1500 : 3000;
      if (TIMERA >= drainInterval) {
        if ($.buddy_life_guage_kent1 > 0) {
          --$.buddy_life_guage_kent1;
          TIMERA = 0;
        } else {
          $.buddy_life_guage_kent1 = 0;
          TIMERA = 0;
          if (!Char.IsDead(buddy)) {
            buddy.explodeHead();
          }
        }
      }
      if (buddyHealth < $.buddy_life_guage_kent1) {
        $.buddy_life_guage_kent1 = buddyHealth;
      } else {
        buddyHealth = $.buddy_life_guage_kent1;
      }
    }

    if ($.flag_create_2nd_guards_kent1 === 1) {
      if ($.flag_created_ambush_kent1 === 0) {
        createAmbushPursuers();
      } else {
        updateAmbushPursuers();
      }
    }
  }

  await runHospitalDropoffCutscene();

  $.flag_kent_mission1_passed = 1;
  $.flag_kent_mission_active = 0;
  Stat.RegisterMissionPassed('KENT_1');
  Audio.PlayMissionPassedTune(1);
  Stat.PlayerMadeProgress(1);
  Text.PrintBig('M_PASSN', 5000, TextStyle.Middle);
  $.player1.clearWantedLevel();
  $.kent_contact_blip.remove();
  $.baron_contact_blip.remove();
  $.baron_contact_blip = Blip.AddSpriteForContactPoint(
    $.baron2x,
    $.baron2y,
    $.baron2z,
    $.the_baron_blip
  );
}

function kent1Failed(): void {
  Text.PrintBig('M_FAIL', 5000, TextStyle.Middle);
}

function kent1Cleanup(): void {
  let i: number;
  let pursuer: AmbushPursuer;

  Path.RemoveRoute(0);
  Path.RemoveRoute(1);
  Path.RemoveRoute(2);

  ONMISSION = 0;
  buddyKent1?.removeElegantly();
  Streaming.RemoveAnimation('LANCE');
  Path.SwitchRoadsOn(-1208.09, 1.78, 6.0, -1172.68, 18.66, 20.0);
  radarBlipBuddy?.remove();
  $.radar_blip_coord1_kent1.remove();
  $.radar_blip_cheat_kent1.remove();
  unloadSpecialChars(3);

  for (i = 0; i < ambushPursuers.length; i++) {
    pursuer = ambushPursuers[i];
    if (!Car.IsDead(pursuer.car)) {
      pursuer.car.setMission(CarMission.None);
    }
  }

  releaseModels(...KENT1_MODELS);
  Hud.ClearCounter($.$id.buddy_life_guage_kent1);
  $.timer_mobile_start = Clock.GetGameTimer();
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await kent1Body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in story/kent1.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    kent1Failed();
  } finally {
    kent1Cleanup();
  }
}
