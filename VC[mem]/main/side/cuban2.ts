import {
  CameraMode,
  CarLock,
  Fade,
  Interior,
  MissionAudioSlot,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  SwitchType,
  TempAction,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Transform, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface DefenderPost {
  x: number;
  y: number;
  heading: number;
}

interface Cuban2State {
  defenders: Char[];
  defenderBlips: Blip[];
  headingSet: boolean[];
  doubledHaitians: Char[];
  pickups1: Char[];
  pickups2: Char[];
  attackers: Char[];
  carryCar: Car;
  carryCarOld: Car;
  targetCar: Car;
  escapeCar: Car;
  sniper: Char;
  numberHaitiansDead: number;
  completedGoal: boolean;
  fireCarFlag: boolean;
  cubanFlag1: number;
  notInCarFlag: boolean;
  carUpsidedown: boolean;
  pedDensityOff: boolean;
}

const MISSION_MODELS: readonly number[] = [
  CBa,
  HNa,
  CBb,
  HNb,
  WMOCA,
  cellphone,
  STINGER,
  uzi,
  pony,
  7,
  m4,
  TAXI,
];

const CUB2_CUTSCENE_LINES: readonly CutsceneLine[] = [
  { time: 33, key: 'CUB2_A' },
  { time: 1457, key: 'CUB2_N' },
  { time: 2467, key: 'CUB2_B' },
  { time: 4466, key: 'CUB2_O' },
  { time: 5642, key: 'CUB2_C' },
  { time: 9437, key: 'CUB2_D' },
  { time: 11602, key: 'CUB2_E' },
  { time: 13786, key: 'CUB2_F' },
  { time: 15750, key: 'CUB2_G' },
  { time: 18171, key: 'CUB2_H' },
  { time: 19840, key: 'CUB2_I' },
  { time: 21118, key: 'CUB2_J' },
  { time: 22511, key: 'CUB2_K' },
  { time: 24770, key: 'CUB2_L' },
  { time: 27856, key: 'CUB2_M' },
];

const WAVE1_SPAWNS: readonly Transform[] = [
  { x: -1115.8, y: 61.7, z: 10.1, heading: 270.0 },
  { x: -1115.7, y: 61.7, z: 10.1, heading: 272.0 },
  { x: -1115.8, y: 77.2, z: 10.1, heading: 272.2 },
  { x: -1139.3, y: 74.6, z: 10.1, heading: 298.0 },
  { x: -1139.3, y: 67.0, z: 10.1, heading: 263.6 },
];

const WAVE2_SPAWNS: readonly Transform[] = [
  { x: -1137.8, y: 66.7, z: 10.1, heading: 5.2 },
  { x: -1138.2, y: 75.5, z: 10.1, heading: 175.4 },
  { x: -1158.2, y: 67.2, z: 10.1, heading: 5.2 },
  { x: -1158.1, y: 75.6, z: 10.1, heading: 175.4 },
  { x: -1163.5, y: 75.8, z: 10.1, heading: 226.7 },
];

const FINAL_CUTSCENE_SPAWNS: readonly Transform[] = [
  { x: -1183.9, y: 101.7, z: 10.1, heading: 230.8 },
  { x: -1182.1, y: 103.2, z: 10.1, heading: 215.1 },
  { x: -1180.8, y: 105.9, z: 10.1, heading: 215.1 },
  { x: -1182.3, y: 106.9, z: 10.1, heading: 215.1 },
  { x: -1184.9, y: 104.5, z: 10.1, heading: 227.6 },
];

const FINAL_POUR_SPAWNS: readonly Transform[] = [
  { x: -1198.9, y: 96.7, z: 10.1, heading: 255.8 },
  { x: -1198.9, y: 96.7, z: 10.1, heading: 255.8 },
  { x: -1198.9, y: 96.7, z: 10.1, heading: 255.8 },
  { x: -1198.9, y: 96.7, z: 10.1, heading: 255.8 },
  { x: -1198.9, y: 96.7, z: 10.1, heading: 255.8 },
];

const DOUBLED_GATE_SPAWNS: readonly Transform[] = [
  { x: -1166.5, y: 104.2, z: 10.2, heading: 187.5 },
  { x: -1169.0, y: 103.5, z: 10.2, heading: 199.5 },
  { x: -1170.5, y: 103.2, z: 10.2, heading: 187.5 },
  { x: -1164.5, y: 106.2, z: 10.2, heading: 187.5 },
  { x: -1168.5, y: 106.2, z: 10.2, heading: 187.5 },
];

const WAVE1_POSTS: readonly DefenderPost[] = [
  { x: -1115.8, y: 67.7, heading: 272.8 },
  { x: -1115.8, y: 69.7, heading: 257.4 },
  { x: -1115.8, y: 71.7, heading: 285.1 },
  { x: -1128.9, y: 67.6, heading: 257.5 },
  { x: -1128.9, y: 74.1, heading: 274.5 },
];

const WAVE2_POSTS_NEAR: readonly DefenderPost[] = [
  { x: -1138.1, y: 68.6, heading: 272.8 },
  { x: -1138.1, y: 72.9, heading: 257.4 },
  { x: -1158.3, y: 68.9, heading: 285.1 },
  { x: -1158.4, y: 72.5, heading: 257.5 },
  { x: -1161.2, y: 71.4, heading: 274.5 },
];

const WAVE2_POSTS_FAR: readonly DefenderPost[] = [
  { x: -1137.8, y: 66.7, heading: 5.2 },
  { x: -1138.2, y: 75.5, heading: 175.4 },
  { x: -1158.2, y: 67.2, heading: 5.2 },
  { x: -1158.1, y: 75.6, heading: 175.4 },
  { x: -1163.5, y: 75.8, heading: 226.7 },
];

async function playCub2Cutscene(): Promise<void> {
  let i: number;
  let csTime: number;

  Streaming.SetAreaVisible(Interior.CoffeeShop);
  World.ClearAreaOfChars(-1174.8, -609.0, 10.4, -116.3, -632.5, 15.3);
  World.SetCarDensityMultiplier(0.0);
  World.SetPedDensityMultiplier(0.0);

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSpablo');
  Streaming.LoadSpecialCharacter(3, 'CSpapa');
  Streaming.LoadSpecialCharacter(4, 'CSpepe');
  Streaming.LoadSpecialCharacter(5, 'CSumbto');
  Streaming.LoadSpecialModel(CUTOBJ01, 'ccfan');
  Streaming.LoadScene(-1169.0, -620.0, 10.791);
  World.ClearArea(-1170.708, -608.327, 10.791, 5.0, true);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasSpecialCharacterLoaded(4) ||
    !Streaming.HasSpecialCharacterLoaded(5) ||
    !Streaming.HasModelLoaded(CUTOBJ01)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('cub_2');
  Cutscene.SetOffset(-1170.708, -608.327, 10.791);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_pablo = CutsceneObject.Create(SPECIAL02);
  $.cs_pablo.setAnim('CSpablo');
  $.cs_papa = CutsceneObject.Create(SPECIAL03);
  $.cs_papa.setAnim('CSpapa');
  $.cs_pepe = CutsceneObject.Create(SPECIAL04);
  $.cs_pepe.setAnim('CSpepe');
  $.cs_umbto = CutsceneObject.Create(SPECIAL05);
  $.cs_umbto.setAnim('CSumbto');
  $.cc_fan1 = CutsceneObject.Create(CUTOBJ01);
  Cutscene.SetAnimToLoop('ccfan');
  $.cc_fan1.setAnim('ccfan');

  World.ClearArea(-1170.9, -603.7, 10.6, 1.0, true);
  $.player1.setCoordinates(-1170.9, -603.7, 10.6);
  $.player1.setHeading(15.3);
  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  csTime = Cutscene.GetTime();
  for (i = 0; i < CUB2_CUTSCENE_LINES.length; i++) {
    while (csTime < CUB2_CUTSCENE_LINES[i].time) {
      await asyncWait(0);
      csTime = Cutscene.GetTime();
    }
    Text.PrintNow(CUB2_CUTSCENE_LINES[i].key, 10000, TextStyle.Middle);
  }
  while (csTime < 32000) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
  }

  Camera.DoFade(1500, Fade.Out);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.SwitchRubbish(true);
  Cutscene.Clear();
  for (i = 1; i <= 5; i++) {
    Streaming.UnloadSpecialCharacter(i);
  }
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);

  $.free_scope = Pickup.CreateWithAmmo(laser, PickupType.Once, 6, -1129.9, 66.3, 11.0);
  Streaming.SetAreaVisible(Interior.MainMap);
  $.flag_player_in_cafe = 0;
}

function configureCubanPassenger(ped: Char, forTaxi: boolean): void {
  ped.setAsPlayerFriend($.player1, true);
  ped.giveWeapon(WeaponType.Uzi, 30000);
  ped.addArmor(100);
  ped.clearThreatSearch();
  if (!forTaxi) {
    ped.setStopShootDontSeekEntity(true);
    ped.setStayInCarWhenJacked(true);
  }
  ped.setOnlyDamagedByPlayer(true);
  ped.setCantBeDraggedOut(true);
  ped.setHeedThreats(true);
  ped.setNeverTargeted(true);
}

function turnAllCubansHostile(state: Cuban2State): void {
  let i: number;

  for (i = 0; i < state.pickups1.length; i++) {
    if (!Char.IsDead(state.pickups1[i])) {
      state.pickups1[i].markAsNoLongerNeeded();
      state.pickups1[i].setObjKillPlayerOnFoot($.player1);
    }
  }
  for (i = 0; i < state.pickups2.length; i++) {
    if (!Char.IsDead(state.pickups2[i])) {
      state.pickups2[i].markAsNoLongerNeeded();
      state.pickups2[i].setObjKillPlayerOnFoot($.player1);
    }
  }
  for (i = 0; i < state.attackers.length; i++) {
    if (!Char.IsDead(state.attackers[i])) {
      state.attackers[i].markAsNoLongerNeeded();
      state.attackers[i].setObjKillPlayerOnFoot($.player1);
    }
  }
}

function checkCubansKilledByPlayer(): boolean {
  return Player.GetNumOfModelsKilled(CBa) + Player.GetNumOfModelsKilled(CBb) === 1;
}

function respawnHaitianWave(
  state: Cuban2State,
  spawns: readonly Transform[],
  doubledMode: number
): void {
  let i: number;
  let ped: Char;
  let sp: Transform;

  for (i = 0; i < 5; i++) {
    sp = spawns[i];
    if (Char.IsDead(state.defenders[i])) {
      state.defenders[i].markAsNoLongerNeeded();
      ped = Char.Create(PedType.Gang2, HNa, sp.x, sp.y, sp.z);
      ped.setHeading(sp.heading);
      ped.clearThreatSearch();
      ped.setPersonality(PedStat.ToughGuy);
      if (i !== 0 && i !== 4) {
        ped.setThreatSearch(128);
        ped.setThreatSearch(64);
      }
      ped.setThreatSearch(1);
      ped.setStopShootDontSeekEntity(true);
      ped.setHeedThreats(true);
      if (i === 4 && state.cubanFlag1 !== 0) {
        ped.giveWeapon(WeaponType.M4, 30000);
        ped.addArmor(100);
        ped.setAccuracy(80);
      } else {
        ped.giveWeapon(WeaponType.Uzi, 30000);
        if (i === 0 || i === 1 || i === 3 || i === 4) {
          ped.setAccuracy(80);
        }
      }
      if (state.cubanFlag1 === 0) {
        state.defenderBlips[i].remove();
        state.defenderBlips[i] = Blip.AddForChar(ped);
      }
      state.defenders[i] = ped;
      state.numberHaitiansDead += 1;
    } else if (doubledMode !== 0) {
      if (i === 2) {
        state.defenders[i].setObjRunToCoord(-1173.1, 79.6);
        state.defenders[i].setAccuracy(80);
      } else if (i === 4) {
        state.defenders[i].setObjRunToCoord(-1172.6, 91.6);
      } else {
        if (i === 0) {
          state.defenders[i].setStopShootDontSeekEntity(false);
        }
        state.defenders[i].setObjKillPlayerOnFoot($.player1);
      }
    }
  }

  if (doubledMode !== 0) {
    for (i = 0; i < 5; i++) {
      if (Char.IsDead(state.doubledHaitians[i])) {
        sp = doubledMode === 1 ? DOUBLED_GATE_SPAWNS[i] : { x: -1186.5, y: 104.0, z: 10.2, heading: DOUBLED_GATE_SPAWNS[i].heading };
        ped = Char.Create(PedType.Gang2, HNa, sp.x, sp.y, sp.z);
        ped.setHeading(sp.heading);
        ped.giveWeapon(WeaponType.Uzi, 30000);
        ped.clearThreatSearch();
        ped.setPersonality(PedStat.ToughGuy);
        ped.setThreatSearch(128);
        ped.setThreatSearch(1);
        ped.setThreatSearch(64);
        ped.setObjKillPlayerOnFoot($.player1);
        ped.setHeedThreats(true);
        state.doubledHaitians[i] = ped;
      }
    }
  }
}

function updateHaitianHoldPosts(state: Cuban2State, posts: readonly DefenderPost[], stopShoot: boolean): void {
  let i: number;
  let ped: Char;
  let post: DefenderPost;

  for (i = 0; i < 5; i++) {
    ped = state.defenders[i];
    post = posts[i];
    if (!Char.IsDead(ped)) {
      if (!ped.locateOnFoot2D(post.x, post.y, 1.0, 1.0, false)) {
        ped.setObjRunToCoord(post.x, post.y);
        state.headingSet[i] = false;
      } else if (!state.headingSet[i] && ped.isObjectivePassed()) {
        if (stopShoot) {
          ped.setStopShootDontSeekEntity(true);
        }
        ped.setHeading(post.heading);
        state.headingSet[i] = true;
      }
    }
  }
}

function updateCubanCoverPost(ped: Char, x: number, y: number, heading: number, crouch?: boolean): void {
  if (Char.IsDead(ped)) {
    return;
  }
  if (!ped.locateOnFoot2D(x, y, 2.0, 2.0, false)) {
    if (crouch !== undefined) {
      ped.setCrouch(false, 1);
    }
    ped.setObjRunToCoord(x, y);
  } else if (ped.isObjectivePassed()) {
    ped.setHeading(heading);
    if (crouch) {
      ped.setCrouch(true, 86400000);
    }
    ped.setStopShootDontSeekEntity(true);
  }
}

function updateCubansPart1(state: Cuban2State): void {
  let inDanger: boolean;

  if (Char.IsDead(state.attackers[0]) || Char.IsDead(state.attackers[1]) || Char.IsDead(state.attackers[2])) {
    return;
  }
  inDanger = $.player1.isInArea3D(-1086.0, 74.6, 17.8, -1112.8, 64.7, 7.0, false);
  if (inDanger) {
    if (!state.pedDensityOff) {
      World.SetPedDensityMultiplier(0.0);
      state.pedDensityOff = true;
    }
    updateCubanCoverPost(state.attackers[0], -1096.3, 67.8, 91.5, true);
    if (!state.attackers[1].locateOnFoot2D(-1081.2, 69.9, 2.0, 2.0, false)) {
      state.attackers[1].setObjRunToCoord(-1079.3, 69.9);
    } else if (state.attackers[1].isObjectivePassed()) {
      state.attackers[1].setStopShootDontSeekEntity(true);
      state.attackers[1].setHeading(89.9);
    }
    updateCubanCoverPost(state.attackers[2], -1096.8, 72.6, 91.5, true);
  } else {
    if (state.pedDensityOff) {
      World.SetPedDensityMultiplier(1.0);
      state.pedDensityOff = false;
    }
    updateCubanCoverPost(state.attackers[0], -1079.5, 72.6, 91.5, false);
    updateCubanCoverPost(state.attackers[1], -1079.6, 73.9, 270.9);
    updateCubanCoverPost(state.attackers[2], -1079.3, 68.6, 82.1, false);
  }

  if (!state.fireCarFlag && $.player1.isInAnyCar() && $.player1.isInArea3D(-1095.2, 57.9, 17.8, -1122.8, 90.7, 7.0, false)) {
    $.death_car = $.player1.storeCarIsIn();
    $.death_car.setHealth(250);
    state.fireCarFlag = true;
  }
  if ($.player1.isInAnyCar() && $.player1.isInArea3D(-1113.0, 57.9, 17.8, -1122.8, 90.7, 7.0, false)) {
    $.death_car = $.player1.storeCarIsIn();
    $.death_car.explode();
  }
}

function updatePickedUpCubans(state: Cuban2State): void {
  if ($.player1.isInArea3D(-1086.0, 74.6, 17.8, -1112.8, 64.7, 7.0, false)) {
    updateCubanCoverPost(state.pickups1[0], -1089.9, 68.1, 89.9);
    updateCubanCoverPost(state.pickups1[1], -1090.2, 72.6, 89.9);
    updateCubanCoverPost(state.pickups1[2], -1089.6, 69.1, 89.9);
  } else {
    updateCubanCoverPost(state.pickups1[0], -1076.5, 69.8, 91.5);
    updateCubanCoverPost(state.pickups1[1], -1075.2, 71.0, 91.5);
    updateCubanCoverPost(state.pickups1[2], -1075.2, 67.5, 91.5);
  }
}

function checkCarryCarStatus(state: Cuban2State): void {
  if (Car.IsDead(state.carryCar)) {
    return;
  }
  if (state.carryCar.isUpsidedown() && state.carryCar.isStopped()) {
    state.carUpsidedown = true;
  }
  if (!$.player1.isInCar(state.carryCar) && !state.notInCarFlag && !state.carUpsidedown) {
    Text.PrintNow('IN_VEH', 5000, TextStyle.Middle);
    $.drop_off_point1.remove();
    $.radar_blip_cuban_carry_car = Blip.AddForCar(state.carryCar);
    state.notInCarFlag = true;
  }
  if ($.player1.isInCar(state.carryCar) && state.notInCarFlag) {
    $.radar_blip_cuban_carry_car.remove();
    $.drop_off_point1 = Blip.AddForCoord(-1072.6, 70.3, 11.2);
    Text.ClearPrints();
    state.notInCarFlag = false;
  }
}

async function playRicoSpeech(slot: MissionAudioSlot, key: string, ped: Char): Promise<void> {
  if (!Char.IsDead(ped)) {
    ped.setWaitState(WaitState.PlayAnimChat, 10000);
  }
  Text.PrintNow(key, 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && !Char.IsDead(ped)) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(slot);
  Text.ClearThisPrint(key);
}

async function runFirstCubanPickup(state: Cuban2State): Promise<void> {
  let i: number, inCount: number;
  let inCarFlags: boolean[];
  let playAudio: boolean;

  state.pickups1 = [
    Char.Create(PedType.Gang1, CBa, -1171.2, -608.7, 10.8),
    Char.Create(PedType.Gang1, CBa, -1169.9, -609.0, 10.8),
    Char.Create(PedType.Gang1, CBa, -1169.9, -610.0, 10.8),
  ];
  state.pickups1[0].setHeading(181.1);
  state.pickups1[1].setHeading(181.1);
  for (i = 0; i < 3; i++) {
    configureCubanPassenger(state.pickups1[i], false);
  }
  Game.SetCharsChatting(state.pickups1[1], state.pickups1[2], 86400000);
  $.crappy_car = Car.Create(pony, -1071.3, -608.4, 9.7);
  $.cuban_pickup_blip = Blip.AddForCoord(-1168.5, -599.6, 10.6);
  TIMERA = 0;

  while (true) {
    while (!$.player1.locateStoppedInCar3D(-1168.5, -599.6, 10.6, 5.0, 5.0, 10.0, true) || !$.player1.isSittingInAnyCar()) {
      await asyncWait(0);
      if (Char.IsDead(state.pickups1[0]) || Char.IsDead(state.pickups1[1]) || Char.IsDead(state.pickups1[2])) {
        turnAllCubansHostile(state);
        Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
        FAIL('mission_failed');
      }
      if (TIMERA > 6000 && $.player1.locateOnFoot3D(-1168.5, -599.6, 10.6, 5.0, 5.0, 10.0, false)) {
        Text.PrintNow('CUB2_18', 5000, TextStyle.Middle);
      } else {
        Text.ClearThisPrint('CUB2_18');
      }
    }

    $.crappy_car.markAsNoLongerNeeded();
    state.carryCar = $.player1.storeCarIsIn();
    playAudio = state.carryCar !== state.carryCarOld;
    state.carryCarOld = state.carryCar;

    if (state.carryCar.getMaximumNumberOfPassengers() > 2) {
      break;
    }

    Text.PrintNow('CUB2_01', 5000, TextStyle.Middle);
    if (!Char.IsDead(state.pickups1[1])) {
      state.pickups1[1].setHeading(0.0);
    }
    if (playAudio) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB2_1' as unknown as number);
      while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
        await asyncWait(0);
      }
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && !Char.IsDead(state.pickups1[1])) {
        await asyncWait(0);
      }
      Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
      Text.ClearThisPrint('CUB2_01');
    }
    if (!Char.IsDead(state.pickups1[1])) {
      state.pickups1[1].setHeading(181.0);
    }
    await asyncWait(0);
  }

  $.cuban_pickup_blip.remove();
  if (!Car.IsDead(state.carryCar)) {
    state.carryCar.lockDoors(CarLock.LockedPlayerInside);
  }
  await asyncWait(500);

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Camera.SetFixedPosition(-1175.9, -608.1, 11.4, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1147.9, -583.11, 16.1, SwitchType.JumpCut);
  TIMERB = 0;

  if (!Car.IsDead(state.carryCar)) {
    state.carryCar.lockDoors(CarLock.Unlocked);
  }

  inCount = 0;
  inCarFlags = [false, false, false];
  while (inCount < 3) {
    await asyncWait(0);
    for (i = 0; i < 3; i++) {
      if (!Car.IsDead(state.carryCar) && !Char.IsDead(state.pickups1[i])) {
        if (!inCarFlags[i]) {
          state.pickups1[i].setCoordinates(-1169.9, -608.0, 10.8);
          inCarFlags[i] = true;
        }
        state.pickups1[i].setObjEnterCarAsPassenger(state.carryCar);
        state.pickups1[i].setRunning(true);
        if (state.pickups1[i].isInCar(state.carryCar)) {
          inCount += 1;
        }
      }
      if (i < 2) {
        await asyncWait(800);
      }
    }

    if (TIMERB > 2000) {
      if (!Car.IsDead(state.carryCar)) {
        for (i = 0; i < 3; i++) {
          if (!Char.IsDead(state.pickups1[i])) {
            if (state.pickups1[i].isInCar(state.carryCar)) {
              state.pickups1[i].warpFromCarToCoord(-862.0, -607.4 + i * 3.0, 11.1);
            } else {
              state.pickups1[i].setCoordinates(-862.0, -607.7 + i * 3.0, 11.1);
            }
            state.pickups1[i].markAsNoLongerNeeded();
          }
          state.pickups1[i] = Char.CreateAsPassenger(state.carryCar, PedType.Gang1, CBa, i);
          configureCubanPassenger(state.pickups1[i], false);
          state.pickups1[i].setStopShootDontSeekEntity(false);
        }
        state.carryCar.closeAllDoors();
      }
      inCount = 3;
    }
  }

  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);

  $.drop_off_point1 = Blip.AddForCoord(-1072.6, 70.3, 11.2);
  Text.PrintNow('CUB2_19', 5000, TextStyle.Middle);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) && !Char.IsDead(state.pickups1[0])) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  Text.ClearThisPrint('CUB2_19');
  Text.Print('CUB2_04', 5000, TextStyle.Middle);
  Text.Print('CUB2_23', 5000, TextStyle.Middle);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB2_3a' as unknown as number);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB2_3b' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }
}

async function runDriveToFight(state: Cuban2State): Promise<void> {
  let i: number;
  let spawned: boolean;
  let ped: Char;

  spawned = false;
  while (true) {
    await asyncWait(0);

    if (!spawned && $.player1.locateInCar3D(-1072.6, 70.3, 11.2, 180.0, 180.0, 180.0, false)) {
      respawnHaitianWave(state, WAVE1_SPAWNS, 0);
      Char.SetThreatReactionRangeMultiplier(3.0);

      for (i = 0; i < 3; i++) {
        ped = Char.Create(
          PedType.Gang1,
          i === 1 ? CBb : CBa,
          i === 0 ? -1079.5 : i === 1 ? -1079.6 : -1079.3,
          i === 0 ? 72.6 : i === 1 ? 73.9 : 68.6,
          10.2
        );
        ped.setAsPlayerFriend($.player1, true);
        ped.setHeading(i === 0 ? 91.5 : i === 1 ? 270.9 : 82.1);
        ped.clearThreatSearch();
        ped.setPersonality(PedStat.ToughGuy);
        ped.setOnlyDamagedByPlayer(true);
        ped.setHeedThreats(true);
        ped.setStopShootDontSeekEntity(true);
        ped.setNeverTargeted(true);
        if (i === 1) {
          ped.setAccuracy(90);
          ped.setStayInCarWhenJacked(true);
          ped.setCantBeDraggedOut(true);
        } else {
          ped.giveWeapon(WeaponType.Uzi, 30000);
          ped.setThreatSearch(256);
          ped.setThreatSearch(64);
          ped.setThreatSearch(65536);
        }
        state.attackers.push(ped);
      }
      spawned = true;
    }

    if (
      Char.IsDead(state.pickups1[0]) ||
      Char.IsDead(state.pickups1[1]) ||
      Char.IsDead(state.pickups1[2]) ||
      (spawned && (Char.IsDead(state.attackers[0]) || Char.IsDead(state.attackers[1]) || Char.IsDead(state.attackers[2])))
    ) {
      turnAllCubansHostile(state);
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if (Car.IsDead(state.carryCar)) {
      turnAllCubansHostile(state);
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if (!spawned) {
      checkCarryCarStatus(state);
    } else {
      if (!$.player1.locateInCar3D(-1072.6, 70.3, 10.2, 4.0, 4.0, 4.0, true)) {
        checkCarryCarStatus(state);
      } else if ($.player1.isInCar(state.carryCar)) {
        break;
      }
      updateCubansPart1(state);
      respawnHaitianWave(state, WAVE1_SPAWNS, 0);
      updateHaitianHoldPosts(state, WAVE1_POSTS, true);
    }
  }
}

async function runFirstGoal(state: Cuban2State): Promise<void> {
  let i: number;

  $.drop_off_point1.remove();
  $.radar_blip_cuban_carry_car.remove();

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  World.ClearArea(-1079.6, 73.9, 10.2, 50.0, true);
  World.SetCarDensityMultiplier(0.0);

  state.targetCar = Car.Create(STINGER, -1113.2, 70.2, 10.0);
  state.targetCar.setHeading(358.19);
  state.targetCar.setOnlyDamagedByPlayer(true);

  Camera.SetFixedPosition(-1064.5, 64.8, 15.7, 0.0, 0.0, 0.0);
  Camera.PointAtCar(state.carryCar, CameraMode.Fixed, SwitchType.JumpCut);
  state.carryCar.setTempAction(TempAction.HandbrakeStraight, 10000);
  while (!Car.IsDead(state.carryCar) && !state.carryCar.isStopped()) {
    await asyncWait(0);
  }

  if (!Car.IsDead(state.carryCar)) {
    for (i = 0; i < 3; i++) {
      if (!Char.IsDead(state.pickups1[i])) {
        state.pickups1[i].setPersonality(PedStat.ToughGuy);
        state.pickups1[i].setObjLeaveCar(state.carryCar);
        state.pickups1[i].setObjRunToCoord(i === 1 ? -1075.6 : -1075.8, i === 0 ? 71.4 : i === 1 ? 70.0 : 68.6);
      }
    }
  }
  $.scplayer.setObjLeaveCar(state.carryCar);
  $.scplayer.setObjRunToCoord(-1077.2, 73.3);
  state.carryCar.markAsNoLongerNeeded();
  await asyncWait(2000);

  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].setWaitState(WaitState.PlayAnimTaxi, 800);
  }
  Camera.SetFixedPosition(-1073.46, 72.77, 12.32, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1074.44, 72.62, 12.21, SwitchType.JumpCut);
  await asyncWait(900);

  for (i = 0; i < 3; i++) {
    if (!Char.IsDead(state.pickups1[i])) {
      state.pickups1[i].setHeading(i === 0 ? 91.5 : i === 1 ? 89.5 : 90.5);
      state.pickups1[i].setStopShootDontSeekEntity(true);
      state.pickups1[i].setThreatSearch(256);
      state.pickups1[i].setThreatSearch(64);
      state.pickups1[i].setThreatSearch(65536);
    }
  }
  TIMERA = 0;
  while (!$.scplayer.isObjectivePassed() && TIMERA <= 5000) {
    await asyncWait(0);
  }

  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].turnToFacePlayer($.player1);
    $.scplayer.turnToFaceChar(state.attackers[1]);
    state.attackers[1].setWaitState(WaitState.False, 100);
  }
  await playRicoSpeech(MissionAudioSlot.Slot1, 'CUB2_12', state.attackers[1]);
  await playRicoSpeech(MissionAudioSlot.Slot2, 'CUB2_13', state.attackers[1]);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB2_3c' as unknown as number);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB2_9' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }
  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].setWaitState(WaitState.False, 100);
  }
  for (i = 0; i < 3; i++) {
    if (!Char.IsDead(state.pickups1[i])) {
      state.pickups1[i].setOnlyDamagedByPlayer(false);
    }
  }

  state.numberHaitiansDead = 0;
  $.player1.stopLooking();
  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].stopLooking();
    state.attackers[1].setThreatSearch(256);
    state.attackers[1].setThreatSearch(64);
    state.attackers[1].setThreatSearch(65536);
    state.attackers[1].giveWeapon(WeaponType.M4, 99999);
  }
  World.SetCarDensityMultiplier(1.0);
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);

  await playRicoSpeech(MissionAudioSlot.Slot1, 'CUB2_14', state.attackers[1]);
  Text.Print('CUB2_25', 5000, TextStyle.Middle);
  for (i = 0; i < 5; i++) {
    if (!Char.IsDead(state.defenders[i])) {
      state.defenderBlips[i] = Blip.AddForChar(state.defenders[i]);
    }
  }
  state.cubanFlag1 = 0;
  Player.ResetNumOfModelsKilled();

  while (true) {
    await asyncWait(0);
    if (
      Char.IsDead(state.attackers[0]) ||
      Char.IsDead(state.attackers[1]) ||
      Char.IsDead(state.attackers[2]) ||
      checkCubansKilledByPlayer()
    ) {
      turnAllCubansHostile(state);
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    updateCubansPart1(state);
    updatePickedUpCubans(state);
    updateHaitianHoldPosts(state, WAVE1_POSTS, true);

    if (
      Car.IsDead(state.targetCar) ||
      state.numberHaitiansDead > 9 ||
      $.player1.isInArea2D(-1114.3, 61.6, -1131.2, 95.9, false)
    ) {
      state.completedGoal = true;
    }

    for (i = 0; i < 5; i++) {
      if (Char.IsDead(state.defenders[i])) {
        state.defenderBlips[i].remove();
      }
    }

    if (!state.completedGoal) {
      respawnHaitianWave(state, WAVE1_SPAWNS, 0);
    } else if (
      Char.IsDead(state.defenders[0]) &&
      Char.IsDead(state.defenders[1]) &&
      Char.IsDead(state.defenders[2]) &&
      Char.IsDead(state.defenders[3]) &&
      Char.IsDead(state.defenders[4])
    ) {
      Char.SetThreatReactionRangeMultiplier(1.0);
      for (i = 0; i < 5; i++) {
        state.defenderBlips[i].remove();
      }
      state.cubanFlag1 = 1;
      break;
    }
  }
}

async function snipeKillPed(ped: Char, slot: MissionAudioSlot, shotPlayed: { value: boolean }): Promise<void> {
  if (shotPlayed.value && slot === MissionAudioSlot.Slot1) {
    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'sniper' as unknown as number);
    while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      await asyncWait(0);
    }
  }
  Audio.PlayMissionAudio(slot);
  if (slot === MissionAudioSlot.Slot1) {
    shotPlayed.value = true;
  }
  if (!Char.IsDead(ped)) {
    ped.explodeHead();
  }
  while (!Audio.HasMissionAudioFinished(slot)) {
    await asyncWait(0);
  }
}

async function runSniperAmbushAndReinforcements(state: Cuban2State): Promise<void> {
  let i: number;
  let shotPlayed: { value: boolean };
  let stage1: number, stage2: number, stage3: number;

  await asyncWait(1000);
  World.ClearArea(-1079.6, 73.9, 10.2, 25.0, true);
  World.SetCarDensityMultiplier(0.0);
  World.SetPedDensityMultiplier(0.0);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);

  await playRicoSpeech(MissionAudioSlot.Slot2, 'CUB2_15', state.attackers[1]);

  state.carryCar = Car.Create(TAXI, -1037.2, 24.6, 9.9);
  $.taxi_dude = Char.CreateInsideCar(state.carryCar, PedType.CivMale, WMOCA);
  state.carryCar.setCruiseSpeed(0.0);

  for (i = 0; i < 3; i++) {
    state.pickups2[i] = Char.CreateAsPassenger(state.carryCar, PedType.Gang1, CBa, i);
    configureCubanPassenger(state.pickups2[i], true);
  }

  World.ClearAreaOfCars(-1108.2, 65.2, 5.0, -1118.2, 75.2, 15.0);
  state.targetCar.delete();
  respawnHaitianWave(state, WAVE2_SPAWNS, 0);
  $.scplayer.setObjRunToCoord(-1103.1, 71.9);

  state.sniper = Char.Create(PedType.Gang2, HNb, -1189.8, 69.2, 23.9);
  state.sniper.shutUp(true);
  state.sniper.setHeading(270.0);
  state.sniper.giveWeapon(WeaponType.Sniper, 30000);
  state.sniper.clearThreatSearch();
  state.sniper.setPersonality(PedStat.ToughGuy);
  state.sniper.setThreatSearch(128);
  state.sniper.setThreatSearch(1);
  state.sniper.setThreatSearch(64);
  state.sniper.setAccuracy(100);
  state.sniper.setObjRunToCoord(-1173.4, 71.3);

  Camera.SetFixedPosition(-1074.47, 70.88, 14.36, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1075.44, 70.9, 14.11, SwitchType.JumpCut);
  if (!Char.IsDead(state.attackers[2])) {
    state.attackers[2].clearThreatSearch();
    state.attackers[2].setObjRunToCoord(-1117.2, 68.5);
  }
  if (!Char.IsDead(state.pickups1[0])) {
    state.pickups1[0].clearThreatSearch();
    state.pickups1[0].setObjRunToCoord(-1130.2, 70.5);
  }
  if (!Char.IsDead(state.pickups1[1])) {
    state.pickups1[1].clearThreatSearch();
    state.pickups1[1].setObjRunToCoord(-1130.2, 70.5);
  }
  await asyncWait(2000);

  Camera.SetFixedPosition(-1105.68, 70.95, 13.95, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1106.66, 70.91, 13.74, SwitchType.JumpCut);
  $.scplayer.setObjNoObj();
  $.player1.setCoordinates(-1103.1, 71.9, 10.27);
  if (!Char.IsDead(state.attackers[2])) {
    state.attackers[2].setCoordinates(-1106.7, 69.9, 10.4);
    state.attackers[2].setObjRunToCoord(-1117.2, 68.5);
  }
  if (!Char.IsDead(state.pickups1[0])) {
    state.pickups1[0].setCoordinates(-1106.7, 70.9, 10.4);
    state.pickups1[0].setObjRunToCoord(-1130.2, 70.5);
  }
  if (!Char.IsDead(state.pickups1[1])) {
    state.pickups1[1].setCoordinates(-1106.7, 71.9, 10.4);
    state.pickups1[1].setObjRunToCoord(-1130.2, 70.5);
  }

  TIMERA = 0;
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'snipsh' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'snipsh' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }

  shotPlayed = { value: false };
  while (TIMERA <= 12000) {
    await asyncWait(0);
    if (!Char.IsDead(state.attackers[2]) && state.attackers[2].isInArea2D(-1130.4, 59.9, -1114.1, 82.1, false)) {
      await snipeKillPed(state.attackers[2], MissionAudioSlot.Slot1, shotPlayed);
    }
    if (!Char.IsDead(state.pickups1[0]) && state.pickups1[0].isInArea2D(-1130.4, 59.9, -1119.1, 82.1, false)) {
      await snipeKillPed(state.pickups1[0], MissionAudioSlot.Slot2, shotPlayed);
    }
    if (!Char.IsDead(state.pickups1[1]) && state.pickups1[1].isInArea2D(-1130.4, 59.9, -1125.1, 82.1, false)) {
      await snipeKillPed(state.pickups1[1], MissionAudioSlot.Slot1, shotPlayed);
    }
    if (Char.IsDead(state.attackers[2]) && Char.IsDead(state.pickups1[0]) && Char.IsDead(state.pickups1[1])) {
      state.attackers[2].markAsNoLongerNeeded();
      state.pickups1[1].markAsNoLongerNeeded();
      state.pickups1[0].markAsNoLongerNeeded();
      break;
    }
  }

  if (!Char.IsDead(state.sniper)) {
    state.sniper.setCoordinates(-1173.4, 71.3, 23.0);
    state.sniper.setObjAimGunAtChar($.scplayer);
  }

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB2_5' as unknown as number);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB2_6' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }
  await asyncWait(1000);

  Camera.SetFixedPosition(-1175.9, 70.3, 24.3, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1135.9, 66.3, 18.6, SwitchType.JumpCut);
  await playRicoSpeech(MissionAudioSlot.Slot1, 'CUB2_09', state.attackers[1]);
  await playRicoSpeech(MissionAudioSlot.Slot2, 'CUB2_07', state.attackers[1]);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB2_7' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }

  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].clearThreatSearch();
    state.attackers[1].setCoordinates(-1112.98, 66.92, 10.4);
  }
  if (!Char.IsDead(state.attackers[0])) {
    state.attackers[0].clearThreatSearch();
    state.attackers[0].setCoordinates(-1112.2, 74.5, 10.4);
    state.attackers[0].setHeading(302.4);
  }
  if (!Char.IsDead(state.pickups1[2])) {
    state.pickups1[2].clearThreatSearch();
    state.pickups1[2].setCoordinates(-1112.5, 65.2, 10.4);
    state.pickups1[2].setHeading(357.4);
  }
  $.scplayer.setCoordinates(-1110.95, 67.38, 10.4);
  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].turnToFacePlayer($.player1);
    $.player1.turnToFaceChar(state.attackers[1]);
    state.attackers[1].removeAllWeapons();
  }
  await asyncWait(1000);

  Camera.SetFixedPosition(-1110.3, 64.24, 11.6, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1114.0, 71.1, 10.25, SwitchType.JumpCut);
  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].setAnsweringMobile(true);
  }
  await asyncWait(1000);

  await playRicoSpeech(MissionAudioSlot.Slot1, 'CUB2_02', state.attackers[1]);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB2_8' as unknown as number);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB2_4a' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }
  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].setAnsweringMobile(false);
  }
  await asyncWait(1000);

  World.ClearAreaOfCars(-1063.6, 11.9, 0.6, -1080.9, 102.8, 20.4);
  Camera.SetFixedPosition(-1079.0, 73.4, 14.0, 0.0, 0.0, 0.0);
  if (!Car.IsDead(state.carryCar)) {
    Camera.PointAtCar(state.carryCar, CameraMode.Fixed, SwitchType.JumpCut);
    state.carryCar.setForwardSpeed(40.0);
    state.carryCar.setCruiseSpeed(40.0);
    state.carryCar.gotoCoordinates(-1068.1, 77.11, 10.5);
  }
  while (!state.carryCar.locate2D(-1068.1, 77.11, 10.0, 10.0, false)) {
    await asyncWait(0);
  }

  if (!Car.IsDead(state.carryCar)) {
    state.carryCar.setTempAction(TempAction.HandbrakeTurnLeft, 10000);
  }
  for (i = 0; i < 3; i++) {
    if (!Char.IsDead(state.pickups2[i])) {
      state.pickups2[i].setObjLeaveCar(state.carryCar);
    }
  }

  while (true) {
    await asyncWait(0);
    if (!Car.IsDead(state.carryCar) && state.carryCar.getNumberOfPassengers() === 0) {
      for (i = 0; i < 3; i++) {
        if (!Char.IsDead(state.pickups2[i]) && !state.pickups2[i].isInAnyCar()) {
          state.pickups2[i].setObjNoObj();
          state.pickups2[i].setObjRunToCoord(-1079.8 + i, 70.0);
        }
      }
      break;
    }
  }

  Camera.SetFixedPosition(-1070.4, 69.9, 15.7, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1086.4, 69.7, 9.76, SwitchType.JumpCut);
  stage1 = 2;
  stage2 = 2;
  stage3 = 2;
  while (!state.pickups2[2].locateOnFoot3D(-1112.9, 66.7, 10.4, 2.0, 2.0, 2.0, false)) {
    await asyncWait(0);
    if (!Char.IsDead(state.pickups2[0])) {
      if (stage1 === 2) {
        if (!state.pickups2[0].locateOnFoot3D(-1079.8, 71.0, 10.4, 1.0, 1.0, 1.0, false)) {
          state.pickups2[0].setObjRunToCoord(-1079.8, 71.0);
        } else {
          stage1 = 0;
          state.pickups2[0].setObjNoObj();
        }
      } else if (state.pickups2[0].locateOnFoot3D(-1112.0, 73.0, 10.4, 1.0, 1.0, 1.0, false)) {
        state.pickups2[0].setObjNoObj();
        state.pickups2[0].setHeading(78.5);
        stage1 = 1;
      } else if (stage1 === 0) {
        state.pickups2[0].setObjRunToCoord(-1112.0, 73.0);
      }
    }

    if (!Char.IsDead(state.pickups2[1])) {
      if (stage2 === 2) {
        if (!state.pickups2[1].locateOnFoot3D(-1078.8, 70.0, 10.4, 1.0, 1.0, 1.0, false)) {
          state.pickups2[1].setObjRunToCoord(-1078.8, 70.0);
        } else {
          stage2 = 0;
          state.pickups2[1].setObjNoObj();
        }
      } else if (state.pickups2[1].locateOnFoot3D(-1112.9, 73.3, 10.4, 1.0, 1.0, 1.0, false)) {
        state.pickups2[1].setObjNoObj();
        state.pickups2[1].setHeading(274.5);
        stage2 = 1;
      } else if (stage2 === 0) {
        state.pickups2[1].setObjRunToCoord(-1112.9, 73.3);
      }
    }

    if (!Char.IsDead(state.pickups2[2])) {
      if (stage3 === 2) {
        if (!state.pickups2[2].locateOnFoot3D(-1077.8, 69.0, 10.4, 1.0, 1.0, 1.0, false)) {
          state.pickups2[2].setObjRunToCoord(-1077.8, 69.0);
        } else {
          stage3 = 0;
          state.pickups2[2].setObjNoObj();
        }
      } else if (state.pickups2[2].locateOnFoot3D(-1112.9, 66.7, 10.4, 1.0, 1.0, 1.0, false)) {
        state.pickups2[2].setObjNoObj();
        state.pickups2[2].setHeading(27.6);
        stage3 = 1;
      } else if (stage3 === 0) {
        state.pickups2[2].setObjRunToCoord(-1112.9, 66.7);
      }
    }
  }

  Camera.SetFixedPosition(-1110.3, 64.24, 11.6, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1114.0, 71.1, 10.25, SwitchType.JumpCut);
  await asyncWait(1000);
  await playRicoSpeech(MissionAudioSlot.Slot1, 'CUB2_05', state.attackers[1]);
  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].setWaitState(WaitState.False, 100);
  }

  Char.SetThreatReactionRangeMultiplier(3.0);
  for (i = 0; i < 3; i++) {
    if (!Char.IsDead(state.pickups2[i])) {
      state.pickups2[i].setPersonality(PedStat.ToughGuy);
      state.pickups2[i].setOnlyDamagedByPlayer(false);
      state.pickups2[i].setThreatSearch(256);
      state.pickups2[i].setThreatSearch(64);
    }
  }
  if (!Char.IsDead(state.sniper)) {
    $.sniper_blip = Blip.AddForChar(state.sniper);
  }
  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].setWaitState(WaitState.PlayAnimChat, 10);
    state.attackers[1].stopLooking();
    state.attackers[1].setThreatSearch(256);
    state.attackers[1].setThreatSearch(64);
    state.attackers[1].setThreatSearch(65536);
    state.attackers[1].giveWeapon(WeaponType.M4, 99999);
    state.attackers[1].setObjRunToCoord(-1119.0, 74.0);
  }
  if (!Char.IsDead(state.attackers[0])) {
    state.attackers[0].setThreatSearch(256);
    state.attackers[0].setThreatSearch(64);
    state.attackers[0].setThreatSearch(65536);
    state.attackers[0].setObjRunToCoord(-1120.0, 68.0);
  }
  if (!Char.IsDead(state.pickups1[2])) {
    state.pickups1[2].setThreatSearch(256);
    state.pickups1[2].setThreatSearch(64);
    state.pickups1[2].setThreatSearch(65536);
  }

  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);
  TIMERB = 0;
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
}

async function snipeKillWithSlot(ped: Char, slot: MissionAudioSlot): Promise<void> {
  Audio.LoadMissionAudio(slot, 'sniper' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(slot)) {
    await asyncWait(0);
  }
  Audio.PlayMissionAudio(slot);
  if (!Char.IsDead(ped)) {
    ped.explodeHead();
  }
  while (!Audio.HasMissionAudioFinished(slot)) {
    await asyncWait(0);
  }
}

async function runSecondGoal(state: Cuban2State): Promise<void> {
  let i: number;
  let movedGuys: boolean;
  let nearAlley: boolean;

  movedGuys = false;
  while (true) {
    await asyncWait(0);

    if (!movedGuys && TIMERB > 7000) {
      if (!Char.IsDead(state.pickups1[2])) state.pickups1[2].setObjRunToCoord(-1138.0, 71.0);
      for (i = 0; i < 3; i++) {
        if (!Char.IsDead(state.pickups2[i])) state.pickups2[i].setObjRunToCoord(-1138.0, 71.0);
      }
      movedGuys = true;
    }

    if (Char.IsDead(state.attackers[0]) || Char.IsDead(state.attackers[1]) || checkCubansKilledByPlayer()) {
      turnAllCubansHostile(state);
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if (!state.fireCarFlag && $.player1.isInAnyCar() && $.player1.isInArea3D(-1095.2, 57.9, 17.8, -1122.8, 90.7, 7.0, false)) {
      $.death_car = $.player1.storeCarIsIn();
      $.death_car.setHealth(250);
      state.fireCarFlag = true;
    }
    if ($.player1.isInAnyCar() && $.player1.isInArea3D(-1137.0, 84.5, 5.8, -1179.9, 60.7, 15.0, false)) {
      $.death_car = $.player1.storeCarIsIn();
      $.death_car.explode();
    }

    nearAlley = $.player1.isInArea3D(-1118.5, 92.1, 5.8, -1179.9, 53.3, 15.0, false);
    updateHaitianHoldPosts(state, nearAlley ? WAVE2_POSTS_NEAR : WAVE2_POSTS_FAR, !nearAlley);

    if (!Char.IsDead(state.sniper)) {
      if (!$.player1.isInAnyCar() && $.player1.isInArea2D(-1136.4, 61.1, -1158.1, 78.6, false)) {
        await snipeKillWithSlot($.scplayer, MissionAudioSlot.Slot2);
      }
      if (!Char.IsDead(state.pickups1[2]) && state.pickups1[2].isInArea2D(-1131.4, 59.9, -1158.1, 78.6, false)) {
        await snipeKillWithSlot(state.pickups1[2], MissionAudioSlot.Slot1);
      }
      for (i = 0; i < 3; i++) {
        if (!Char.IsDead(state.pickups2[i]) && state.pickups2[i].isInArea2D(-1133.4 - i * 2.0, 59.9, -1158.1, 78.6, false)) {
          await snipeKillWithSlot(state.pickups2[i], MissionAudioSlot.Slot1);
        }
      }
      respawnHaitianWave(state, WAVE2_SPAWNS, 0);
    } else {
      if (state.cubanFlag1 === 1) {
        Text.PrintNow('CUB2_22', 5000, TextStyle.Middle);
        for (i = 0; i < 5; i++) {
          if (!Char.IsDead(state.defenders[i])) {
            state.defenderBlips[i] = Blip.AddForChar(state.defenders[i]);
          }
        }
        state.cubanFlag1 = 2;
      }
      $.sniper_blip.remove();
      if (
        Char.IsDead(state.defenders[0]) &&
        Char.IsDead(state.defenders[1]) &&
        Char.IsDead(state.defenders[2]) &&
        Char.IsDead(state.defenders[3]) &&
        Char.IsDead(state.defenders[4])
      ) {
        for (i = 0; i < 5; i++) {
          state.defenderBlips[i].remove();
        }
        Text.ClearPrints();
        await asyncWait(1000);
        break;
      }
    }

    for (i = 0; i < 5; i++) {
      if (Char.IsDead(state.defenders[i])) {
        state.defenderBlips[i].remove();
      }
    }
  }
}

async function runFinalWaveAndEscape(state: Cuban2State): Promise<void> {
  let i: number;
  let blobFlag: number;
  let ped: Char;

  state.sniper.markAsNoLongerNeeded();
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Camera.SetFixedPosition(-1161.2, 71.5, 12.6, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1152.3, 71.9, 10.8, SwitchType.JumpCut);

  state.escapeCar = Car.Create(pony, -1161.5, 76.5, 10.2);
  state.escapeCar.setHealth(1500);
  state.escapeCar.setHeading(90.7);
  state.escapeCar.setOnlyDamagedByPlayer(true);
  $.escape_car_drugs = ScriptObject.Create(gunbox, -1161.5, 76.5, 11.2);
  $.escape_car_drugs.setCollision(false);
  $.escape_car_drugs.placeRelativeToCar(state.escapeCar, 0.0, -1.0, -0.8);

  respawnHaitianWave(state, FINAL_CUTSCENE_SPAWNS, 1);
  respawnHaitianWave(state, FINAL_CUTSCENE_SPAWNS, 2);
  await asyncWait(2000);

  if (!$.player1.isInAnyCar()) {
    $.player1.setCoordinates(-1149.2, 71.3, 11.2);
  } else {
    $.player1.warpFromCarToCoord(-1149.2, 71.3, 11.2);
  }
  Camera.SetFixedPosition(-1149.2, 71.3, 13.7, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1163.7, 73.3, 10.7, SwitchType.JumpCut);

  if (!Char.IsDead(state.attackers[0])) state.attackers[0].setCoordinates(-1149.2, 72.3, 10.2);
  if (!Char.IsDead(state.attackers[1])) state.attackers[1].setCoordinates(-1149.2, 73.3, 10.2);
  if (!Char.IsDead(state.pickups1[2])) state.pickups1[2].setCoordinates(-1151.2, 73.3, 10.2);
  if (!Char.IsDead(state.pickups2[0])) state.pickups2[0].setCoordinates(-1151.2, 72.3, 10.2);
  if (!Char.IsDead(state.pickups2[1])) state.pickups2[1].setCoordinates(-1153.2, 73.3, 10.2);
  if (!Char.IsDead(state.pickups2[2])) state.pickups2[2].setCoordinates(-1153.2, 72.3, 10.2);

  Text.PrintNow('CUB2_21', 5000, TextStyle.Middle);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) && !Char.IsDead(state.attackers[1])) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  Text.ClearThisPrint('CUB2_21');

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB2_10' as unknown as number);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB2_11' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }

  if (!Char.IsDead(state.attackers[1])) {
    state.attackers[1].setHeedThreats(false);
    state.attackers[1].setObjNoObj();
    state.attackers[1].clearThreatSearch();
    state.attackers[1].setObjRunToCoord(-1167.7, 73.3);
    state.attackers[1].setOnlyDamagedByPlayer(false);
  }
  await asyncWait(300);
  if (!Char.IsDead(state.attackers[0])) {
    state.attackers[0].setHeedThreats(false);
    state.attackers[0].setObjNoObj();
    state.attackers[0].clearThreatSearch();
    state.attackers[0].setObjRunToCoord(-1165.1, 68.0);
  }
  await asyncWait(300);
  if (!Char.IsDead(state.pickups1[2])) {
    state.pickups1[2].setHeedThreats(false);
    state.pickups1[2].setObjNoObj();
    state.pickups1[2].clearThreatSearch();
    state.pickups1[2].setObjRunToCoord(-1166.7, 73.3);
  }
  await asyncWait(300);
  for (i = 0; i < 3; i++) {
    if (!Char.IsDead(state.pickups2[i])) {
      state.pickups2[i].setHeedThreats(false);
      state.pickups2[i].setObjNoObj();
      state.pickups2[i].clearThreatSearch();
      state.pickups2[i].setObjRunToCoord(-1165.7 + i, i === 2 ? 70.3 : 73.3);
    }
    await asyncWait(300);
  }

  if (!Char.IsDead(state.attackers[0])) state.attackers[0].turnToFaceCoord(-1173.8, 102.5, 11.2);
  if (!Char.IsDead(state.attackers[1])) state.attackers[1].turnToFaceCoord(-1173.8, 102.5, 11.2);
  if (!Char.IsDead(state.pickups1[2])) state.pickups1[2].turnToFaceCoord(-1173.8, 102.5, 11.2);
  for (i = 0; i < 3; i++) {
    if (!Char.IsDead(state.pickups2[i])) state.pickups2[i].turnToFaceCoord(-1173.8, 102.5, 11.2);
  }
  $.scplayer.setObjRunToCoord(-1161.7, 73.3);
  await asyncWait(2000);
  TIMERA = 0;

  while (!Char.IsDead(state.attackers[1])) {
    await asyncWait(0);
    if (state.attackers[1].locateAnyMeans2D(-1167.7, 73.3, 4.0, 4.0, false) || TIMERA > 5000) {
      Camera.SetFixedPosition(-1163.2, 64.2, 16.5, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-1163.7, 73.3, 12.2, SwitchType.JumpCut);
      if (!Char.IsDead(state.attackers[0])) {
        state.attackers[0].setThreatSearch(256);
        state.attackers[0].setThreatSearch(64);
        state.attackers[0].setThreatSearch(65536);
        state.attackers[0].setHeedThreats(true);
      }
      if (!Char.IsDead(state.pickups1[2])) {
        state.pickups1[2].setThreatSearch(256);
        state.pickups1[2].setThreatSearch(64);
        state.pickups1[2].setThreatSearch(65536);
        state.pickups1[2].setHeedThreats(true);
      }
      for (i = 0; i < 3; i++) {
        if (!Char.IsDead(state.pickups2[i])) {
          state.pickups2[i].setThreatSearch(256);
          state.pickups2[i].setThreatSearch(64);
          state.pickups2[i].setThreatSearch(65536);
          state.pickups2[i].setHeedThreats(true);
        }
      }
      await asyncWait(2000);
      if (!Char.IsDead(state.attackers[1]) && !Car.IsDead(state.escapeCar)) {
        state.attackers[1].setObjEnterCarAsPassenger(state.escapeCar);
        state.attackers[1].setCantBeDraggedOut(true);
      }
      break;
    }
  }

  for (i = 0; i < 3; i++) {
    ped = Char.Create(
      PedType.Gang2,
      i === 2 ? HNb : HNa,
      -1115.6,
      i === 0 ? 69.6 : i === 1 ? 73.7 : 71.0,
      10.1
    );
    ped.setHeading(105.9);
    ped.giveWeapon(WeaponType.Uzi, 30000);
    ped.clearThreatSearch();
    ped.setPersonality(PedStat.ToughGuy);
    ped.setThreatSearch(128);
    ped.setThreatSearch(1);
    ped.setThreatSearch(64);
    ped.setStopShootDontSeekEntity(true);
    ped.setHeedThreats(true);
  }

  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  TIMERA = 0;
  Text.Print('CUB2_16', 5000, TextStyle.Middle);
  if (!Char.IsDead(state.attackers[1])) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
    while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && !Char.IsDead(state.attackers[1])) {
      await asyncWait(0);
      if (!Car.IsDead(state.escapeCar)) {
        $.escape_car_drugs.placeRelativeToCar(state.escapeCar, 0.0, -1.0, -0.8);
      }
    }
  }
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Text.ClearThisPrint('CUB2_16');

  Text.Print('CUB2_17', 10000, TextStyle.Middle);
  if (!Char.IsDead(state.attackers[1])) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
    while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) && !Char.IsDead(state.attackers[1])) {
      await asyncWait(0);
      if (!Car.IsDead(state.escapeCar)) {
        $.escape_car_drugs.placeRelativeToCar(state.escapeCar, 0.0, -1.0, -0.8);
      }
    }
  }
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  $.player1.alterWantedLevelNoDrop(2);

  blobFlag = 0;
  while (true) {
    await asyncWait(0);
    if (Car.IsDead(state.escapeCar)) {
      Text.PrintNow('CUB2_11', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    $.escape_car_drugs.placeRelativeToCar(state.escapeCar, 0.0, -1.0, -0.8);
    if (blobFlag === 0) {
      $.escape_car_blip = Blip.AddForCar(state.escapeCar);
      blobFlag = 1;
    }
    if ($.player1.isInCar(state.escapeCar)) {
      if (TIMERA < 15000) {
        Text.ClearPrints();
        Text.Print('CUB2_16', 5000, TextStyle.Middle);
      }
      $.escape_car_blip.remove();
      $.home_blip = Blip.AddForCoord(-1160.0, -605.9, 10.7);
      Text.PrintNow('CUB2_24', 5000, TextStyle.Middle);
      state.escapeCar.setOnlyDamagedByPlayer(false);
      break;
    }
    respawnHaitianWave(state, FINAL_POUR_SPAWNS, 2);
  }

  blobFlag = 0;
  while (true) {
    await asyncWait(0);
    if (Car.IsDead(state.escapeCar)) {
      Text.PrintNow('CUB2_11', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    $.escape_car_drugs.placeRelativeToCar(state.escapeCar, 0.0, -1.0, -0.8);
    if ($.player1.isInCar(state.escapeCar)) {
      if ($.player1.locateStoppedInCar3D(-1160.0, -605.9, 10.7, 10.0, 10.0, 10.0, true)) {
        $.scplayer.setObjLeaveCar(state.escapeCar);
        state.escapeCar.lockDoors(CarLock.LockoutPlayerOnly);
        break;
      }
      if (blobFlag === 0) {
        $.home_blip.remove();
        $.escape_car_blip.remove();
        $.home_blip = Blip.AddForCoord(-1160.0, -605.9, 10.7);
        blobFlag = 1;
      }
    } else if (blobFlag === 1) {
      Text.PrintNow('IN_VEH', 5000, TextStyle.Middle);
      $.home_blip.remove();
      $.escape_car_blip.remove();
      $.escape_car_blip = Blip.AddForCar(state.escapeCar);
      blobFlag = 0;
    }

    respawnHaitianWave(state, FINAL_POUR_SPAWNS, 2);
    if (Char.IsDead(state.attackers[1])) state.attackers[1].markAsNoLongerNeeded();
    if (Char.IsDead(state.attackers[0])) state.attackers[0].markAsNoLongerNeeded();
    if (Char.IsDead(state.pickups1[2])) state.pickups1[2].markAsNoLongerNeeded();
    for (i = 0; i < 3; i++) {
      if (Char.IsDead(state.pickups2[i])) state.pickups2[i].markAsNoLongerNeeded();
    }
    if (checkCubansKilledByPlayer()) {
      turnAllCubansHostile(state);
    }
  }
}

export default async function () {
  let state: Cuban2State;
  let i: number;

  state = {
    defenders: new Array(5).fill(-1 as unknown as Char),
    defenderBlips: new Array(5).fill(-1 as unknown as Blip),
    headingSet: [false, false, false, false, false],
    doubledHaitians: new Array(5).fill(-1 as unknown as Char),
    pickups1: [],
    pickups2: new Array(3).fill(-1 as unknown as Char),
    attackers: [],
    carryCar: -1 as unknown as Car,
    carryCarOld: -1 as unknown as Car,
    targetCar: -1 as unknown as Car,
    escapeCar: -1 as unknown as Car,
    sniper: -1 as unknown as Char,
    numberHaitiansDead: 0,
    completedGoal: false,
    fireCarFlag: false,
    cubanFlag1: 1,
    notInCarFlag: false,
    carUpsidedown: false,
    pedDensityOff: false,
  };

  await runMission(
    {
      name: 'CUB_2',
      textTable: 'CUBAN2',
      passedKey: 'CUB_2',
      reward: 2000,
      dropoff: { x: -1173.5, y: -599.6, z: 10.2, heading: 277.1 },
    },
    async () => {
      Text.ClearThisPrint('M_FAIL');
      await playCub2Cutscene();

      Camera.SetFadingColor(0, 0, 0);
      await asyncWait(500);
      Camera.SetBehindPlayer();
      $.player1.setMood(PlayerMood.PissedOff, 60000);
      Game.SetWantedMultiplier(0.2);
      Game.SetThreatForPedType(PedType.Gang2, 1);

      await loadModels(...MISSION_MODELS);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB2_1' as unknown as number);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB2_2' as unknown as number);
      while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
        await asyncWait(0);
      }

      Camera.DoFade(1500, Fade.In);
      while (!$.haitian_gate.slide(-1114.5, 73.0, 10.1, 10.0, 10.0, 0.0, false)) {
        await asyncWait(0);
      }
      Text.PrintNow('CUB2_03', 5000, TextStyle.Middle);

      await runFirstCubanPickup(state);
      await runDriveToFight(state);
      await runFirstGoal(state);
      await runSniperAmbushAndReinforcements(state);
      await runSecondGoal(state);
      await runFinalWaveAndEscape(state);

      Text.ClearPrints();
      $.flag_cuban_mission2_passed = 1;
    },
    async () => {
      Game.ClearThreatForPedType(PedType.Gang2, 1);
      $.player1.setControl(true);
      while (!$.haitian_gate.slide(-1114.5, 67.0, 10.1, 10.0, 10.0, 0.0, false)) {
        await asyncWait(0);
      }
      releaseModels(...MISSION_MODELS);
      if (!$.free_scope.hasBeenCollected()) {
        $.free_scope.remove();
      }
      $.escape_car_drugs.delete();
      $.cuban_pickup_blip.remove();
      $.drop_off_point1.remove();
      $.radar_blip_cuban_carry_car.remove();
      $.escape_car_blip.remove();
      $.home_blip.remove();
      for (i = 0; i < 5; i++) {
        state.defenderBlips[i].remove();
      }
      $.sniper_blip.remove();
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
