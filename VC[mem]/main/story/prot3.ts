import {
  CarLock,
  ExplosionType,
  GangType,
  ParticleObject,
  PedStat,
  PedType,
  PlayerMood,
  RadarSprite,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Vec3,
  loadModels,
  releaseModels,
  runMission,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';
import { cloth5 } from '../ambient/pickups.ts';

interface FbiDoorSpec {
  pos: Vec3;
  heading: number;
  weapon: number;
}

const THREAT_PLAYER1 = 1;
const DAY = 1;
const NIGHT = 0;

const MISSION_MODELS = [
  dynamite,
  cop,
  army,
  nitestick,
  buddyshot,
  m4,
  sentinel,
  police,
  colt45,
];

const BUD3_LINES: CutsceneLine[] = [
  { time: 640, key: 'PRO3_A' },
  { time: 3260, key: 'PRO3_B' },
  { time: 5037, key: 'PRO3_C' },
  { time: 6257, key: 'PRO3_D' },
  { time: 8063, key: 'PRO3_E' },
  { time: 10576, key: 'PRO3_F' },
  { time: 12294, key: 'PRO3_G' },
  { time: 13350, key: 'PRO3_H' },
  { time: 15890, key: 'PRO3_I' },
  { time: 19687, key: 'PRO3_J' },
  { time: 21037, key: 'PRO3_K' },
  { time: 23717, key: 'PRO3_L' },
  { time: 29837, key: 'PRO3_M' },
  { time: 33146, key: 'PRO3_N' },
  { time: 34850, key: 'PRO3_O' },
  { time: 36855, key: 'PRO3_P' },
  { time: 37233, key: 'PRO3_Q' },
  { time: 39659, key: 'PRO3_R' },
  { time: 41424, key: 'PRO3_S' },
  { time: 44643, key: 'PRO3_T' },
  { time: 45615, key: 'PRO3_U' },
  { time: 46434, key: 'PRO3_V' },
  { time: 48010, key: 'PRO3_W' },
  { time: 50758, key: 'PRO3_X' },
  { time: 52122, key: 'PRO3_Y' },
  { time: 52864, key: 'PRO3_Z' },
  { time: 54506, key: 'PRO3_A1' },
];

const DYNAMITE_POS: Vec3[] = [
  { x: 467.9, y: 1004.8, z: 18.9 },
  { x: 468.5, y: 1004.4, z: 18.9 },
  { x: 468.1, y: 1004.8, z: 18.9 },
  { x: 468.3, y: 1004.5, z: 18.9 },
  { x: 468.4, y: 1004.3, z: 18.9 },
];

const FBI_DOOR_SPECS: FbiDoorSpec[] = [
  { pos: { x: 452.1, y: 994.0, z: 17.2 }, heading: 171.9, weapon: WeaponType.M4 },
  { pos: { x: 377.3, y: 993.8, z: 17.2 }, heading: 172.1, weapon: WeaponType.M4 },
  { pos: { x: 348.9, y: 1122.3, z: 17.2 }, heading: 86.1, weapon: WeaponType.Pistol },
  { pos: { x: 478.9, y: 1125.5, z: 17.5 }, heading: 259.1, weapon: WeaponType.Pistol },
  { pos: { x: 368.9, y: 1208.5, z: 24.5 }, heading: 90.1, weapon: WeaponType.Pistol },
  { pos: { x: 380.5, y: 1257.9, z: 16.4 }, heading: 353.1, weapon: WeaponType.Pistol },
  { pos: { x: 447.7, y: 1257.1, z: 17.3 }, heading: 2.6, weapon: WeaponType.Pistol },
];

const MALL_FIRE_POS: Vec3[] = [
  { x: 471.5, y: 1009.5, z: 18.1 },
  { x: 468.5, y: 1010.1, z: 18.1 },
  { x: 465.3, y: 1005.6, z: 18.1 },
  { x: 461.7, y: 1002.3, z: 18.1 },
  { x: 463.9, y: 1008.0, z: 18.1 },
];

async function playBud3Cutscene(): Promise<void> {
  let csTime: number, lineIdx: number;

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSbuddy');
  Streaming.LoadSpecialCharacter(3, 'dgoona');
  Streaming.LoadScene(-378.62, -552.676, 18.534);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('bud_3');
  Cutscene.SetOffset(-378.62, -552.676, 18.534);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_buddy = CutsceneObject.Create(SPECIAL02);
  $.cs_buddy.setAnim('CSbuddy');
  $.cs_dgoona = CutsceneObject.Create(SPECIAL03);
  $.cs_dgoona.setAnim('dgoona');

  World.ClearArea(-379.0, -539.6, 19.8, 60.0, true);
  World.SetPedDensityMultiplier(0.0);
  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  csTime = Cutscene.GetTime();
  while (csTime < 56320) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < BUD3_LINES.length && csTime >= BUD3_LINES[lineIdx].time) {
      Text.PrintNow(BUD3_LINES[lineIdx].key, 10000, TextStyle.Middle);
      lineIdx += 1;
    }
    if (csTime >= 55506) {
      Text.ClearPrints();
    }
  }

  Camera.DoFade(1500, 0);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.SwitchRubbish(true);
  Cutscene.Clear();
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.UnloadSpecialCharacter(3);
  World.SetPedDensityMultiplier(1.0);
  World.SetCarDensityMultiplier(1.0);
  $.flag_player_in_mansion = 0;
}

async function playMissionAudioLine(slot: number, key: string, checkBuddyAlive: boolean): Promise<void> {
  Text.PrintNow(key, 5000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && (!checkBuddyAlive || !Char.IsDead($.buddy))) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(slot);
  Text.ClearThisPrint(key);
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

function spawnBuddyFollower(pedType: number, specialId: number, x: number, y: number, z: number): Char {
  let ped: Char;

  ped = Char.Create(pedType, specialId, x, y, z);
  ped.setAsPlayerFriend($.player1, true);
  ped.clearThreatSearch();
  ped.setPersonality(PedStat.ToughGuy);
  ped.setOnlyDamagedByPlayer(true);
  ped.setCantBeDraggedOut(true);
  ped.giveWeapon(WeaponType.Stubby, 30000);
  ped.setRunning(true);
  ped.followPlayer($.player1);
  return ped;
}

function setMallZoneTraffic(pedGrpShopDay: number, pedGrpShopNight: number, gunRich: number, gunShop: number): void {
  Zone.SetPedInfo('RICH1', DAY, 13, 0, 0, 0, 0, 0, 0, 0, 0, 0, gunRich);
  Zone.SetPedInfo('RICH1', NIGHT, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, gunRich === 1000 ? 1000 : 10);
  Zone.SetCarInfo('RICH1', DAY, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, gunRich === 1000 ? 1000 : 10);
  Zone.SetCarInfo('RICH1', NIGHT, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, gunRich === 1000 ? 1000 : 10);
  Zone.SetCivilianCarInfo('RICH1', DAY, 90, 0, 400, 400, 0, 0, 100, 0, 10, 500, 500);
  Zone.SetCivilianCarInfo('RICH1', NIGHT, 90, 0, 400, 400, 0, 0, 100, 0, 10, 500, 500);
  Zone.SetGroup('RICH1', DAY, 25);
  Zone.SetGroup('RICH1', NIGHT, 26);

  Zone.SetPedInfo('SHOP1', DAY, 30, 0, 0, gunShop, 0, gunShop, 0, 0, 0, 0, gunRich === 1000 ? 1000 : 10);
  Zone.SetPedInfo('SHOP1', NIGHT, 20, 0, 0, gunShop, 0, gunShop, 0, 0, 0, 0, gunRich === 1000 ? 1000 : 10);
  Zone.SetCarInfo('SHOP1', DAY, 15, 0, 0, gunShop, 0, 0, 0, 0, 0, 0, gunRich === 1000 ? 1000 : 10);
  Zone.SetCarInfo('SHOP1', NIGHT, 13, 0, 0, gunShop, 0, 0, 0, 0, 0, 0, gunRich === 1000 ? 1000 : 10);
  Zone.SetCivilianCarInfo('SHOP1', DAY, 250, 250, 200, 0, 100, 0, 200, 0, 0, 500, 500);
  Zone.SetCivilianCarInfo('SHOP1', NIGHT, 250, 250, 200, 0, 100, 0, 200, 0, 0, 500, 500);
  Zone.SetGroup('SHOP1', DAY, pedGrpShopDay);
  Zone.SetGroup('SHOP1', NIGHT, pedGrpShopNight);
}

function restoreClothesPickups(): void {
  if ($.mansion_clothes_created === 1) {
    $.mansion_clothes = Pickup.CreateClothes(-384.5, -591.9, 25.3, 1);
  }
  if ($.hotel_clothes_created === 1) {
    $.clothes_pickup1 = Pickup.CreateClothes(226.4, -1265.6, 20.1, 1);
  }
  if ($.safehouse_created2 === 1) {
    $.safehouse_clothes2 = Pickup.CreateClothes(-820.2, 1364.1, 66.4, 1);
  }
  if ($.clothes2_created === 1) {
    $.clothes_pickup2 = Pickup.CreateClothes(97.5, -1133.6, 10.4, 2);
  }
  if ($.clothes3_created === 1) {
    $.clothes_pickup3 = Pickup.CreateClothes(364.2, 1086.1, 19.0, 3);
  }
  if ($.clothes4_created === 1) {
    $.clothes_pickup4 = Pickup.CreateClothes(106.5, 253.0, 21.7, 4);
  }
  if ($.clothes5_created === 1) {
    $.clothes_pickup5 = Pickup.CreateClothes(-1024.5, -433.9, 10.9, 5);
  }
  if ($.flag_protect_mission3_passed === 0 && $.clothes6_created === 1) {
    $.clothes_pickup6 = Pickup.CreateClothes(405.7, -485.6, 12.3, 6);
  }
  if ($.clothes7_created === 1) {
    $.clothes_pickup7 = Pickup.CreateClothes(414.3, 1042.0, 25.4, 8);
  }
  if ($.clothes8_created === 1) {
    $.clothes_pickup8 = Pickup.CreateClothes(158.3, -1275.9, 10.6, 9);
  }
  if ($.clothes9_created === 1) {
    $.clothes_pickup9 = Pickup.CreateClothes(-917.4, 885.1, 11.0, 10);
  }
  if ($.clothes13_created === 1) {
    $.clothes_pickup13 = Pickup.CreateClothes(465.3, -57.4, 15.7, 7);
  }
}

export default async function (): Promise<void> {
  let i: number;
  let missionPassed: boolean;
  let dyns: ScriptObject[];
  let fbiDoors: Char[];
  let playerPos: Vec3;
  let carSpeed: number;
  let spec: FbiDoorSpec;

  missionPassed = false;
  dyns = [];
  fbiDoors = [];

  await runMission(
    {
      name: 'story/prot3.ts',
      textTable: 'PROT3',
      passedKey: 'BUD_3',
      reward: 10000,
      progress: 1,
      dropoff: { x: -288.2, y: -487.5, z: 9.8, heading: 275.0 },
    },
    async () => {
      Text.ClearThisPrint('M_FAIL');
      $.player1.clearWantedLevel();
      $.flag_player_on_army_ped_mission = 1;
      dressPlayerOutfit('player');

      $.disguise_goals = 0;
      $.gotpolice = 0;
      $.flag_buddy_in_group_prot3 = 1;
      $.timer_flag = 0;
      $.flag_cops_alerted = 0;
      $.speech_played = 0;
      $.speech_played2 = 0;
      $.speech_played3 = 0;
      $.player_in_coffee_shop = 0;
      $.prot3_print_flag = 0;
      $.cop3_flag = 0;
      $.cop4_flag = 0;
      $.cop1_in_garage = 0;
      $.cop2_in_garage = 0;
      $.cop3_in_garage = 0;
      $.cop4_in_garage = 0;
      $.counted_once3 = 0;
      $.counted_once4 = 0;

      await playBud3Cutscene();

      Camera.SetFadingColor(0, 0, 0);
      await asyncWait(500);
      Camera.SetBehindPlayer();
      $.player1.setCoordinates(-353.1, -526.4, 11.7);
      Streaming.LoadScene(-353.1, -510.4, 11.7);
      $.player1.setHeading(304.3);
      $.player1.setControl(true);
      $.player1.setMood(PlayerMood.Calm, 60000);

      for (const p of [
        $.mansion_clothes, $.safehouse_clothes2, $.clothes_pickup1, $.clothes_pickup2,
        $.clothes_pickup3, $.clothes_pickup4, $.clothes_pickup5, $.clothes_pickup6,
        $.clothes_pickup7, $.clothes_pickup8, $.clothes_pickup9, $.clothes_pickup13,
      ]) {
        p.remove();
      }

      await loadModels(...MISSION_MODELS);
      Streaming.LoadSpecialCharacter(1, 'igbuddy');
      Streaming.LoadSpecialCharacter(2, 'IGBudy2');
      Streaming.LoadSpecialCharacter(3, 'player6');
      Streaming.LoadAllModelsNow();
      while (
        !Streaming.HasSpecialCharacterLoaded(1) ||
        !Streaming.HasSpecialCharacterLoaded(2) ||
        !Streaming.HasSpecialCharacterLoaded(3)
      ) {
        await asyncWait(0);
      }

      Audio.LoadMissionAudio(1, 'BUD3_1a' as any);
      Audio.LoadMissionAudio(2, 'BUD3_1b' as any);
      while (!Audio.HasMissionAudioLoaded(1) || !Audio.HasMissionAudioLoaded(2)) {
        await asyncWait(0);
      }

      setMallZoneTraffic(31, 32, 1000, 0);

      $.buddy = spawnBuddyFollower(PedType.Gang7, SPECIAL01, -351.3, -525.1, 11.7);
      $.buddy.setHeading(124.3);

      $.waitingarmy1 = Char.Create(PedType.CivMale, army, 464.3, 1010.9, 17.2);
      $.waitingarmy1.setHeading(37.9);
      $.waitingarmy1.setOnlyDamagedByPlayer(true);
      $.waitingarmy1.giveWeapon(WeaponType.M4, 30000);
      $.waitingarmy1.setAccuracy(90);
      $.waitingarmy1.setStayInSamePlace(true);

      $.waitingarmy2 = Char.Create(PedType.CivMale, army, 462.5, 1009.0, 17.2);
      $.waitingarmy2.setHeading(54.3);
      $.waitingarmy2.setOnlyDamagedByPlayer(true);
      $.waitingarmy2.giveWeapon(WeaponType.M4, 30000);
      $.waitingarmy2.setStayInSamePlace(true);

      for (i = 0; i < DYNAMITE_POS.length; i++) {
        dyns[i] = ScriptObject.Create(dynamite, DYNAMITE_POS[i].x, DYNAMITE_POS[i].y, DYNAMITE_POS[i].z);
        dyns[i].setCollision(false);
        dyns[i].setDynamic(false);
      }
      $.dyn1 = dyns[0];
      $.dyn2 = dyns[1];
      $.dyn3 = dyns[2];
      $.dyn4 = dyns[3];
      $.dyn5 = dyns[4];

      $.buddy.setCanBeDamagedByMembersOfGang(GangType.Player, false);
      $.scplayer.setCanBeDamagedByMembersOfGang(GangType.Player, false);
      $.bud3_garage.open();
      $.bud3_garage.noSpecialCameraForThisGarage();
      $.free_sentinel_car = Car.Create(sentinel, -345.3, -524.6, 11.5);
      $.free_cop_car = Car.Create(police, 469.6, 336.6, 11.4);
      $.free_cop_car.lockDoors(CarLock.Unlocked);

      Camera.DoFade(1500, 1);
      await asyncWait(1000);
      await playMissionAudioLine(1, 'PRO3_01', false);
      Text.Print('PRO3_21', 5000, TextStyle.Middle);
      $.cop_garage = Blip.AddForCoord(459.1, 332.5, 9.4);
      TIMERA = 0;

      while (true) {
        await asyncWait(0);

        if ($.disguise_goals === 0) {
          if (!Char.IsDead($.buddy)) {
            if ($.player1.isWantedLevelGreater(0) && $.speech_played === 0 && $.buddy.isInPlayersGroup($.player1)) {
              Text.PrintNow('PRO3_19', 5000, TextStyle.Middle);
              Text.Print('PRO3_20', 5000, TextStyle.Middle);
              Audio.PlayMissionAudio(2);
              while (!Audio.HasMissionAudioFinished(2) && !Char.IsDead($.buddy)) {
                await asyncWait(0);
              }
              Audio.ClearMissionAudio(2);
              Text.ClearThisPrint('PRO3_19');
              $.speech_played = 1;
            }

            if ($.player1.isInArea2D(466.1, 325.5, 448.1, 335.2, false)) {
              if ($.gotpolice !== 2 && $.player1.isWantedLevelGreater(1)) {
                if ($.cop3_flag === 0 && !Camera.IsPointOnScreen(444.6, 348.4, 10.7, 2.0)) {
                  $.cop3 = Char.Create(PedType.CivMale, cop, 444.6, 348.4, 10.7);
                  $.cop3.setObjKillPlayerOnFoot($.player1);
                  $.cop3.setThreatSearch(THREAT_PLAYER1);
                  $.cop3.giveWeapon(WeaponType.NightStick, 1);
                  $.cop3_flag = 1;
                }
                if ($.cop4_flag === 0 && !Camera.IsPointOnScreen(472.1, 347.8, 10.6, 2.0)) {
                  $.cop4 = Char.Create(PedType.CivMale, cop, 472.1, 347.8, 10.6);
                  $.cop4.setObjKillPlayerOnFoot($.player1);
                  $.cop4.setThreatSearch(THREAT_PLAYER1);
                  $.cop4.giveWeapon(WeaponType.NightStick, 1);
                  $.cop4_flag = 1;
                }
              }

              if ($.buddy.isInArea2D(466.1, 325.5, 448.1, 339.2, false)) {
                if ($.gotpolice === 0) {
                  if ($.cop3_flag === 1) {
                    if (!Char.IsDead($.cop3)) {
                      if ($.cop3.isInArea2D(466.1, 325.5, 448.1, 337.2, false) && $.cop3_in_garage === 0 && $.cop4_in_garage === 0) {
                        $.gotpolice += 1;
                        $.cop3_in_garage = 1;
                        $.counted_once3 = 1;
                      }
                    } else {
                      $.cop3.markAsNoLongerNeeded();
                      $.cop3_flag = 0;
                      $.counted_once3 = 0;
                    }
                  }
                  if ($.cop4_flag === 1) {
                    if (!Char.IsDead($.cop4)) {
                      if ($.cop4.isInArea2D(466.1, 325.5, 448.1, 337.2, false) && $.cop3_in_garage === 0 && $.cop4_in_garage === 0) {
                        $.gotpolice += 1;
                        $.cop4_in_garage = 1;
                        $.counted_once4 = 1;
                      }
                    } else {
                      $.cop4.markAsNoLongerNeeded();
                      $.cop4_flag = 0;
                      $.counted_once4 = 0;
                    }
                  }
                  $.cop1 = World.GetRandomCopInArea(466.1, 325.5, 448.1, 339.2, true, false, false, false, false);
                  if (+$.cop1 !== -1) {
                    if (!Char.IsDead($.cop1)) {
                      if ($.cop1.isModel(cop)) {
                        if ($.cop1_in_garage === 0) {
                          $.gotpolice += 1;
                          $.cop1_in_garage = 1;
                        }
                        if ($.cop1.isInAnyCar()) {
                          $.cop1.setObjLeaveAnyCar();
                        }
                      }
                    } else {
                      $.cop1.markAsNoLongerNeeded();
                      $.cop2.markAsNoLongerNeeded();
                      $.gotpolice = 0;
                    }
                  }
                }

                if ($.gotpolice === 1) {
                  if ($.cop3_flag === 1) {
                    if (!Char.IsDead($.cop3)) {
                      if ($.cop3.isInArea2D(466.1, 325.5, 448.1, 337.2, false) && $.counted_once3 === 0 && $.cop3_in_garage < 2 && $.cop4_in_garage < 2) {
                        $.gotpolice += 1;
                        $.cop3_in_garage = 2;
                      }
                    } else {
                      $.cop3.markAsNoLongerNeeded();
                      $.cop3_flag = 0;
                      $.counted_once3 = 0;
                    }
                  }
                  if ($.cop4_flag === 1) {
                    if (!Char.IsDead($.cop4)) {
                      if ($.cop4.isInArea2D(466.1, 325.5, 448.1, 337.2, false) && $.counted_once4 === 0 && $.cop3_in_garage < 2 && $.cop4_in_garage < 2) {
                        $.gotpolice += 1;
                        $.cop4_in_garage = 2;
                      }
                    } else {
                      $.cop4.markAsNoLongerNeeded();
                      $.cop4_flag = 0;
                      $.counted_once4 = 0;
                    }
                  }
                  $.cop2 = World.GetRandomCopInArea(466.1, 325.5, 448.1, 339.2, true, false, false, false, false);
                  if (+$.cop2 !== -1) {
                    if (!Char.IsDead($.cop2)) {
                      if (Char.IsDead($.buddy)) {
                        Text.PrintNow('PRO3_05', 5000, TextStyle.Middle);
                        FAIL('mission_failed');
                      }
                      if ($.cop2.isModel(cop)) {
                        if ($.cop2_in_garage === 0) {
                          $.gotpolice += 1;
                          $.cop2_in_garage = 1;
                        }
                        if ($.cop2.isInAnyCar()) {
                          $.cop2.setObjLeaveAnyCar();
                        }
                      }
                    } else {
                      $.cop1.markAsNoLongerNeeded();
                      $.cop2.markAsNoLongerNeeded();
                      $.gotpolice = 0;
                    }
                  }
                }
              } else {
                $.cop1.markAsNoLongerNeeded();
                $.cop2.markAsNoLongerNeeded();
                $.gotpolice = 0;
                $.cop1_in_garage = 0;
                $.cop2_in_garage = 0;
                $.cop3_in_garage = 0;
                $.cop4_in_garage = 0;
                $.counted_once3 = 0;
                $.counted_once4 = 0;
              }
            } else {
              $.cop1.markAsNoLongerNeeded();
              $.cop2.markAsNoLongerNeeded();
              $.gotpolice = 0;
              $.cop1_in_garage = 0;
              $.cop2_in_garage = 0;
              $.cop3_in_garage = 0;
              $.cop4_in_garage = 0;
              $.counted_once3 = 0;
              $.counted_once4 = 0;
            }
          }

          if ($.gotpolice === 2) {
            if (!World.IsAreaOccupied(465.2, 339.8, 5.0, 451.5, 341.0, 15.5, false, true, false, false, false)) {
              for (const copPed of [$.cop1, $.cop2, $.cop3, $.cop4]) {
                if (!Char.IsDead(copPed)) {
                  copPed.clearThreatSearch();
                  copPed.setObjGotoPlayerOnFoot($.player1);
                }
              }
              Text.ClearPrints();
              $.player1.clearWantedLevel();
              Game.SetPoliceIgnorePlayer($.player1, true);
              Game.SetMaxWantedLevel(0);
              $.player1.setControl(false);
              Hud.SwitchWidescreen(true);
              Camera.SetFixedPosition(460.0, 350.5, 14.1, 0.0, 0.0, 0.0);
              Camera.PointAtPoint(458.85, 342.56, 11.7, SwitchType.JumpCut);
              $.bud3_garage.close();
              while (!$.bud3_garage.isClosed()) {
                await asyncWait(0);
              }
              if ($.cop1_in_garage > 0 && !Char.IsDead($.cop1)) {
                $.cop1.explodeHead();
              }
              if ($.cop2_in_garage > 0 && !Char.IsDead($.cop2)) {
                $.cop2.explodeHead();
              }
              if ($.cop3_in_garage > 0 && !Char.IsDead($.cop3)) {
                $.cop3.explodeHead();
              }
              if ($.cop4_in_garage > 0 && !Char.IsDead($.cop4)) {
                $.cop4.explodeHead();
              }
              World.UnlockAllCarDoorsInArea(466.1, 325.5, 448.1, 339.2);
              World.ClearAreaOfChars(466.1, 325.5, 5.0, 448.0, 340.1, 15.0);
              Audio.LoadMissionAudio(1, 'BUD3_1' as any);
              Audio.LoadMissionAudio(2, 'BUD3_2' as any);
              while (!Audio.HasMissionAudioLoaded(1) || !Audio.HasMissionAudioLoaded(2)) {
                await asyncWait(0);
              }
              $.cop_garage.remove();
              await asyncWait(2000);
              await playMissionAudioLine(1, 'PRO3_09', false);
              await playMissionAudioLine(2, 'PRO3_10', true);

              $.buddy.delete();
              $.buddy = spawnBuddyFollower(PedType.CivMale, SPECIAL02, 456.4, 338.7, 10.8);
              if ($.player1.isInAnyCar()) {
                $.scplayer.warpFromCarToCoord(458.5, 338.9, 10.8);
              } else {
                $.player1.setCoordinates(458.5, 338.9, 10.8);
              }
              dressPlayerOutfit('player6');

              Audio.LoadMissionAudio(1, 'BUD3_3' as any);
              Audio.LoadMissionAudio(2, 'BUD3_4' as any);
              while (!Audio.HasMissionAudioLoaded(1) || !Audio.HasMissionAudioLoaded(2)) {
                await asyncWait(0);
              }
              await playMissionAudioLine(1, 'PRO3_11', false);
              await playMissionAudioLine(2, 'PRO3_12', true);

              Audio.LoadMissionAudio(1, 'BUD3_1c' as any);
              Audio.LoadMissionAudio(2, 'BUD3_5' as any);
              while (!Audio.HasMissionAudioLoaded(1) || !Audio.HasMissionAudioLoaded(2)) {
                await asyncWait(0);
              }
              $.cop1.delete();
              $.cop2.delete();
              $.cop3.delete();
              $.cop4.delete();
              await asyncWait(2000);
              $.bud3_garage.open();
              while (!$.bud3_garage.isOpen()) {
                await asyncWait(0);
              }
              Camera.RestoreJumpcut();
              $.player1.setControl(true);
              Hud.SwitchWidescreen(false);
              $.bombplace.remove();
              $.speech_played = 0;
              $.disguise_goals = 1;
            } else {
              $.cop1.markAsNoLongerNeeded();
              $.cop2.markAsNoLongerNeeded();
              Text.PrintNow('PRO3_22', 5000, TextStyle.Middle);
            }
          }

          if ($.flag_player_in_mall === 1) {
            $.player1.alterWantedLevelNoDrop(5);
            if (!Char.IsDead($.waitingarmy1)) {
              $.waitingarmy1.setPersonality(PedStat.ToughGuy);
              $.waitingarmy1.setObjKillPlayerAnyMeans($.player1);
            }
            if (!Char.IsDead($.waitingarmy2)) {
              $.waitingarmy2.setPersonality(PedStat.ToughGuy);
              $.waitingarmy2.setObjKillPlayerAnyMeans($.player1);
            }
          }
        }

        if ($.disguise_goals === 1) {
          for (i = 0; i < FBI_DOOR_SPECS.length; i++) {
            spec = FBI_DOOR_SPECS[i];
            fbiDoors[i] = Char.Create(PedType.CivMale, cop, spec.pos.x, spec.pos.y, spec.pos.z);
            fbiDoors[i].setHeading(spec.heading);
            fbiDoors[i].setOnlyDamagedByPlayer(true);
            fbiDoors[i].giveWeapon(spec.weapon, 30000);
          }
          $.fbidoor1 = fbiDoors[0];
          $.fbidoor2 = fbiDoors[1];
          $.fbidoor3 = fbiDoors[2];
          $.fbidoor4 = fbiDoors[3];
          $.fbidoor5 = fbiDoors[4];
          $.fbidoor6 = fbiDoors[5];
          $.fbidoor7 = fbiDoors[6];

          World.CreateScriptRoadblock(556.5, 763.3, 10.2, 538.5, 763.3, 10.2);
          World.CreateScriptRoadblock(306.3, 881.2, 10.2, 325.5, 881.2, 10.2);
          $.bombplace = Blip.AddForCoord(468.0, 1005.9, 18.1);
          Text.Print('PRO3_02', 7000, TextStyle.Middle);
          $.disguise_goals = 2;
        }

        if ($.disguise_goals === 2) {
          if ($.flag_player_in_mall === 1 && $.prot3_print_flag === 0) {
            Text.PrintNow('PRO3_23', 5000, TextStyle.Middle);
            $.prot3_print_flag = 1;
          }

          if (
            !Char.IsDead($.buddy) &&
            $.speech_played === 0 &&
            $.buddy.isInPlayersGroup($.player1) &&
            $.player1.isInAnyCar() &&
            ($.player1.locateAnyMeans3D(556.5, 763.3, 10.2, 20.0, 20.0, 20.0, false) ||
              $.player1.locateAnyMeans3D(306.3, 881.2, 10.2, 20.0, 20.0, 20.0, false))
          ) {
            $.player_buddy_car = $.player1.storeCarIsIn();
            carSpeed = $.player_buddy_car.getSpeed();
            if (carSpeed > 10.0) {
              await playMissionAudioLine(1, 'PRO3_13', true);
              $.speech_played = 1;
            }
          }

          if (
            !$.player1.isWantedLevelGreater(0) &&
            !$.player1.isInAnyCar() &&
            !Char.IsDead($.buddy) &&
            $.buddy.isInPlayersGroup($.player1) &&
            ($.player1.isInArea3D(436.2, 995.1, 17.3, 468.7, 988.7, 19.7, false) ||
              $.player1.locateAnyMeans3D(377.3, 993.8, 18.2, 15.0, 15.0, 15.0, false) ||
              $.player1.locateAnyMeans3D(348.9, 1122.3, 18.2, 15.0, 15.0, 15.0, false) ||
              $.player1.locateAnyMeans3D(478.9, 1125.5, 17.5, 15.0, 15.0, 15.0, false) ||
              $.player1.locateAnyMeans3D(368.9, 1208.5, 25.5, 15.0, 15.0, 15.0, false))
          ) {
            if ($.speech_played2 === 0) {
              await playMissionAudioLine(2, 'PRO3_14', false);
              $.speech_played2 = 1;
            }
            if ($.speech_played2 === 1) {
              Audio.LoadMissionAudio(1, 'BUD3_6' as any);
              Audio.LoadMissionAudio(2, 'BUD3_7' as any);
              while (!Audio.HasMissionAudioLoaded(1) || !Audio.HasMissionAudioLoaded(2)) {
                await asyncWait(0);
              }
              if (!Char.IsDead($.buddy) && $.buddy.isInPlayersGroup($.player1) && !$.player1.isInAnyCar()) {
                await playMissionAudioLine(1, 'PRO3_15', true);
                $.speech_played2 = 2;
              }
            }
            if ($.speech_played2 === 2 && !Char.IsDead($.buddy) && $.buddy.isInPlayersGroup($.player1) && !$.player1.isInAnyCar()) {
              await playMissionAudioLine(2, 'PRO3_16', false);
              $.speech_played2 = 3;
            }
          }

          if ($.flag_cops_alerted === 0) {
            if ((!$.player1.isWearing('player6') && $.flag_player_in_mall === 1) || Char.IsDead($.waitingarmy1) || Char.IsDead($.waitingarmy2)) {
              $.flag_cops_alerted = 1;
            }
          } else {
            Text.Print('PRO3_07', 5000, TextStyle.Middle);
            if ($.timer_flag === 0) {
              Game.SetMaxWantedLevel(6);
              $.player1.alterWantedLevel(4);
            }
            for (const ped of [...fbiDoors, $.waitingarmy1, $.waitingarmy2]) {
              if (!Char.IsDead(ped)) {
                ped.setPersonality(PedStat.ToughGuy);
                ped.setObjKillPlayerAnyMeans($.player1);
              }
            }
          }

          if ($.timer_flag === 0 && $.player1.locateOnFoot3D(468.0, 1005.9, 18.1, 1.0, 1.0, 2.0, true)) {
            $.bombplace.remove();
            $.player1.setControl(false);
            Audio.LoadMissionAudio(1, 'BUD3_8a' as any);
            Audio.LoadMissionAudio(2, 'BUD3_9a' as any);
            while (!Audio.HasMissionAudioLoaded(1) || !Audio.HasMissionAudioLoaded(2)) {
              await asyncWait(0);
            }
            Game.SetEveryoneIgnorePlayer($.player1, true);
            $.scplayer = $.player1.getChar();
            $.scplayer.setHeading(232.0);
            $.scplayer.setWaitState(WaitState.Bomber, 1000);
            Camera.SetBehindPlayer();
            await asyncWait(1000);
            if (!Char.IsDead($.scplayer)) {
              $.scplayer.setWaitState(WaitState.False, 1);
            }
            $.player1.setControl(true);
            Game.SetEveryoneIgnorePlayer($.player1, false);
            if (!Char.IsDead($.scplayer)) {
              $.scplayer.setWaitState(WaitState.False, 1);
            }
            TIMERB = 0;
            $.timer_flag = 1;
          }

          if ($.timer_flag === 1) {
            if ($.speech_played3 === 0) {
              bombAudio: {
                Text.PrintNow('PRO3_17', 5000, TextStyle.Middle);
                Audio.PlayMissionAudio(1);
                while (!Audio.HasMissionAudioFinished(1)) {
                  await asyncWait(0);
                  if ($.player1.locateAnyMeans3D(448.65, 1003.0, 18.4, 5.0, 5.0, 5.0, false)) {
                    $.speech_played3 = 1;
                    break bombAudio;
                  }
                }
                Audio.ClearMissionAudio(1);
                Text.ClearThisPrint('PRO3_17');
                TIMERB = 0;
                if (!Char.IsDead($.buddy) && $.buddy.isInPlayersGroup($.player1)) {
                  Text.PrintNow('PRO3_18', 5000, TextStyle.Middle);
                  Text.Print('PRO3_24', 5000, TextStyle.Middle);
                  Audio.PlayMissionAudio(2);
                }
                $.speech_played3 = 1;
              }
            }

            if (TIMERB > 6000 || $.player1.locateAnyMeans3D(448.65, 1003.0, 18.4, 5.0, 5.0, 5.0, false)) {
              if ($.player1.locateAnyMeans3D(448.65, 1003.0, 18.4, 5.0, 5.0, 5.0, false)) {
                if (!$.player1.isOnAnyBike()) {
                  $.scplayer.clearAllAnims();
                }
                $.player1.setCoordinates(449.4, 1007.1, 18.1);
                $.player1.setHeading(182.3);
              }
              if (!$.player1.isInArea3D(458.7, 1002.1, 25.0, 398.2, 1095.3, 15.7, false)) {
                if (!$.player1.isOnAnyBike()) {
                  $.scplayer.clearAllAnims();
                }
                $.player1.setCoordinates(435.1, 1030.4, 18.1);
              }
              playerPos = $.player1.getCoordinates();
              if (!Char.IsDead($.buddy)) {
                $.buddy.setCoordinates(playerPos.x, playerPos.y + 1.0, playerPos.z);
              }
              Text.ClearPrints();
              $.player1.setControl(false);
              Hud.SwitchWidescreen(true);
              $.player1.setVisible(false);
              if (!Char.IsDead($.buddy)) {
                $.buddy.setProofs(true, true, true, true, true);
              }
              Camera.SetFixedPosition(450.5358, 1023.1326, 22.5928, 0.0, 0.0, 0.0);
              Camera.PointAtPoint(451.2465, 1022.4432, 22.4529, SwitchType.JumpCut);

              for (const expType of [ExplosionType.Rocket, ExplosionType.HeliBomb, ExplosionType.Molotov, ExplosionType.Heli]) {
                Fx.AddExplosion(471.5, 1009.5, 18.1, expType);
              }
              Camera.Shake(900);
              await asyncWait(1000);

              for (const expType of [ExplosionType.Rocket, ExplosionType.HeliBomb, ExplosionType.Molotov, ExplosionType.Heli]) {
                Fx.AddExplosion(468.5, 1010.1, 18.1, expType);
              }
              Fx.AddMovingParticleEffect(ParticleObject.FireballAndSmoke, 468.5, 1010.1, 18.1, 0.1, 0.0, 0.2, 0.6, 5, 156, 165, 11000);
              for (const expType of [ExplosionType.Rocket, ExplosionType.HeliBomb, ExplosionType.Molotov]) {
                Fx.AddExplosion(466.5, 1012.5, 18.1, expType);
              }
              Camera.Shake(900);
              await asyncWait(1000);

              for (const expType of [ExplosionType.Rocket, ExplosionType.HeliBomb, ExplosionType.Molotov]) {
                Fx.AddExplosion(465.3, 1005.6, 18.1, expType);
              }
              for (const expType of [ExplosionType.Rocket, ExplosionType.HeliBomb, ExplosionType.Molotov, ExplosionType.Heli]) {
                Fx.AddExplosion(461.7, 1002.3, 18.1, expType);
              }
              Fx.AddMovingParticleEffect(ParticleObject.FireballAndSmoke, 461.7, 1002.3, 18.1, 0.1, 0.0, 0.2, 0.8, 0, 0, 0, 11000);
              Camera.Shake(1800);
              await asyncWait(2000);

              for (const x of [463.9, 464.3, 464.9, 465.3, 465.9]) {
                Fx.AddExplosion(x, 1008.0, 18.1, ExplosionType.Heli);
              }
              Fx.AddMovingParticleEffect(ParticleObject.DarkSmoke, 463.9, 1008.0, 18.1, 0.2, 0.0, 0.1, 3.0, 0, 0, 0, 11000);
              Fx.AddExplosion(452.5358, 1023.1326, 22.5928, ExplosionType.Heli);
              Camera.Shake(1000);
              Camera.SetFadingColor(255, 255, 255);
              Camera.DoFade(400, 0);
              if (!$.player1.isDead() && !Char.IsDead($.buddy)) {
                World.SwapNearestBuildingModel(468.882, 1006.67, 20.681, 80.0, ml_tarbrush, ml_tarbrushdamage);
                $.player_in_coffee_shop = 1;
              }
              Camera.DoFade(400, 1);

              $.mall_fire1 = ScriptFire.Create(MALL_FIRE_POS[0].x, MALL_FIRE_POS[0].y, MALL_FIRE_POS[0].z);
              $.mall_fire2 = ScriptFire.Create(MALL_FIRE_POS[1].x, MALL_FIRE_POS[1].y, MALL_FIRE_POS[1].z);
              $.mall_fire3 = ScriptFire.Create(MALL_FIRE_POS[2].x, MALL_FIRE_POS[2].y, MALL_FIRE_POS[2].z);
              $.mall_fire4 = ScriptFire.Create(MALL_FIRE_POS[3].x, MALL_FIRE_POS[3].y, MALL_FIRE_POS[3].z);
              $.mall_fire5 = ScriptFire.Create(MALL_FIRE_POS[4].x, MALL_FIRE_POS[4].y, MALL_FIRE_POS[4].z);

              await asyncWait(3000);
              Camera.RestoreJumpcut();
              $.player1.setControl(true);
              Hud.SwitchWidescreen(false);
              $.player1.setVisible(true);
              Game.SetMaxWantedLevel(6);
              $.player1.alterWantedLevel(5);
              Game.SetPoliceIgnorePlayer($.player1, false);
              if (!Char.IsDead($.buddy)) {
                $.buddy.setProofs(false, false, false, false, false);
              }
              $.flag_cops_alerted = 1;
              Text.PrintNow('PRO3_08', 5000, TextStyle.Middle);
              $.boutique1 = Blip.AddForCoord(-378.2, -549.8, 17.6);
              World.ClearAllScriptRoadblocks();
              $.disguise_goals = 3;
            }
          }
        }

        if (
          $.disguise_goals === 3 &&
          $.player1.locateStoppedOnFoot3D(-378.2, -549.8, 17.6, 3.0, 3.0, 3.0, true) &&
          !Char.IsDead($.buddy) &&
          $.buddy.isInPlayersGroup($.player1)
        ) {
          $.player1.setControl(false);
          Hud.SwitchWidescreen(true);
          $.player1.setCoordinates(-381.4, -532.3, 16.1);
          $.cop1 = Char.Create(PedType.CivMale, SPECIAL03, -378.2, -549.8, 17.6);
          $.cop1.setHeading(184.6);
          if (!Char.IsDead($.cop1)) {
            $.cop1.setObjRunToCoord(-378.4, -561.1);
          }
          if (!Char.IsDead($.buddy)) {
            $.buddy.setCoordinates(-377.4, -547.9, 16.7);
            $.buddy.setHeading(184.6);
            $.buddy.leaveGroup();
            $.buddy.setObjRunToCoord(-378.4, -561.1);
          }
          Camera.SetFixedPosition(-378.5, -546.1, 21.2, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-378.7, -553.7, 19.6, SwitchType.JumpCut);
          await asyncWait(1000);
          if (!Char.IsDead($.cop1)) {
            $.cop1.setObjRunToCoord(-378.4, -561.1);
          }
          TIMERA = 0;
          while (!$.cop1.locateOnFoot2D(-378.4, -561.1, 1.0, 1.0, false) && TIMERA <= 7000) {
            await asyncWait(0);
          }
          if (!Char.IsDead($.cop1)) {
            $.cop1.delete();
          }
          dressPlayerOutfit('player');
          if (!Char.IsDead($.buddy)) {
            $.buddy.delete();
          }
          $.cop1 = Char.Create(PedType.CivMale, 0, -378.4, -561.1, 18.5);
          if (!Char.IsDead($.cop1)) {
            $.cop1.setObjRunToCoord(-378.2, -549.8);
          }
          TIMERA = 0;
          while (!$.cop1.locateOnFoot2D(-378.2, -549.8, 1.0, 1.0, false) && TIMERA <= 7000) {
            await asyncWait(0);
          }
          await asyncWait(2000);
          $.cop1.delete();
          $.player1.setCoordinates(-378.2, -549.8, 17.6);
          $.player1.setHeading(9.3);
          Camera.SetBehindPlayer();
          $.boutique1.remove();

          Camera.DoFade(500, 0);
          while (Camera.GetFadingStatus()) {
            await asyncWait(0);
          }
          $.prot_cash_pickup = Pickup.CreateProtection(-378.4, -536.9, 17.2, $.taxifirm_revenue, $.taxifirm_revenue);
          Camera.SetFixedPosition(-369.1, -467.9, 22.7, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-370.6, -533.8, 18.0, SwitchType.JumpCut);
          Camera.DoFade(500, 1);
          while (Camera.GetFadingStatus()) {
            await asyncWait(0);
          }
          Audio.PlayMissionPassedTune(1);
          Text.PrintBig('PRO_AS1', 5000, 6);
          await asyncWait(5000);
          Camera.SetFixedPosition(-377.1, -526.9, 19.4, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-377.6, -536.6, 17.5, SwitchType.JumpCut);
          Text.PrintWithNumberNow('PRO_AS2', $.taxifirm_revenue, 6000, TextStyle.Middle);
          await asyncWait(6000);
          Camera.DoFade(500, 0);
          while (Camera.GetFadingStatus()) {
            await asyncWait(0);
          }
          playerPos = $.player1.getCoordinates();
          Streaming.LoadScene(playerPos.x, playerPos.y, playerPos.z);
          Camera.DoFade(500, 1);
          Camera.RestoreJumpcut();
          $.player1.setControl(true);
          Hud.SwitchWidescreen(false);
          break;
        }

        if (!Char.IsDead($.buddy)) {
          if ($.flag_buddy_in_group_prot3 === 1 && !$.buddy.isInPlayersGroup($.player1)) {
            if (TIMERA > 3000) {
              Text.PrintNow('PRO3_03', 5000, TextStyle.Middle);
            }
            $.cop_garage.remove();
            $.bombplace.remove();
            $.boutique1.remove();
            $.radar_blip_buddy = Blip.AddForChar($.buddy);
            $.flag_buddy_in_group_prot3 = 0;
          }
          if ($.flag_buddy_in_group_prot3 === 0 && $.player1.locateAnyMeansChar3D($.buddy, 8.0, 8.0, 8.0, false)) {
            $.buddy.followPlayer($.player1);
            if (TIMERA > 3000) {
              Text.PrintNow('PRO3_04', 5000, TextStyle.Middle);
            }
            $.radar_blip_buddy.remove();
            $.cop_garage.remove();
            $.bombplace.remove();
            $.boutique1.remove();
            if ($.disguise_goals === 0) {
              $.cop_garage = Blip.AddForCoord(457.4, 335.28, 9.4);
            } else if ($.disguise_goals === 2) {
              $.bombplace = Blip.AddForCoord(471.5, 1009.5, 18.1);
            } else if ($.disguise_goals === 3) {
              $.boutique1 = Blip.AddForCoord(-378.2, -549.8, 17.6);
            }
            $.flag_buddy_in_group_prot3 = 1;
          }
        } else {
          Text.PrintNow('PRO3_05', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
      }

      missionPassed = true;
      Text.ClearPrints();
      $.clothes_pickup6 = Pickup.CreateClothes(405.7, -485.6, 12.3, 6);
      $.clothes6_created = 1;
      void cloth5();
      $.protect_contact_blip.remove();
      $.baron_contact_blip.remove();
      $.baron_contact_blip = Blip.AddShortRangeSpriteForCoord(-378.4, -536.9, 17.2, RadarSprite.Tommy);
      $.counter_60_percent += 1;
      $.flag_protect_mission3_passed = 1;
    },
    () => {
      if (!missionPassed && $.player_in_coffee_shop === 1) {
        World.SwapNearestBuildingModel(468.882, 1006.67, 20.681, 80.0, ml_tarbrushdamage, ml_tarbrush);
      }
      $.player1.setControl(true);
      Game.SetMaxWantedLevel(6);
      $.buddy.removeElegantly();
      Streaming.UnloadSpecialCharacter(1);
      Streaming.UnloadSpecialCharacter(2);
      Streaming.UnloadSpecialCharacter(3);
      releaseModels(...MISSION_MODELS);
      for (i = 0; i < dyns.length; i++) {
        dyns[i].delete();
      }
      $.boutique1.remove();
      $.cop_garage.remove();
      $.bombplace.remove();
      $.radar_blip_buddy.remove();
      setMallZoneTraffic(31, 32, 20, 50);
      restoreClothesPickups();
      World.RemoveParticleEffectsInArea(466.0, 1023.0, 14.1, 476.0, 1033.0, 24.1);
      World.RemoveAllScriptFires();
      $.timer_mobile_start = Clock.GetGameTimer();
      $.flag_player_on_army_ped_mission = 0;
    }
  );
}
