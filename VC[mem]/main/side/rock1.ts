import {
  AnimGroup,
  CarLock,
  DrivingMode,
  Fade,
  Interior,
  MissionAudioSlot,
  PedType,
  PickupType,
  PlayerMood,
  SwitchType,
  TextStyle,
  TimerDirection,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Transform, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

const ROCK1_MODELS = [BMYBB, BUDDYSHOT, STINGER, PCJ600, cellphone];

const DEAL_POS: Vec3 = { x: -513.988, y: 1133.143, z: 10.08 };
const MERCEDES_SPAWN: Transform = { x: 297.849, y: 289.728, z: 16.64, heading: 270.0 };
const MERCEDES_PICKUP_POS: Vec3 = { x: 304.747, y: 291.581, z: 15.238 };
const STUDIO_DROPOFF_POS: Vec3 = { x: -867.8, y: 1165.7, z: 10.2 };

const ROCK1_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 1056, key: 'RBM1_A' },
  { time: 5224, key: 'RBM1_B' },
  { time: 7304, key: 'RBM1_C' },
  { time: 9427, key: 'RBM1_D' },
  { time: 11052, key: 'RBM1_E' },
  { time: 12782, key: 'RBM1_F' },
  { time: 14396, key: 'RBM1_G' },
  { time: 18961, key: 'RBM1_H' },
  { time: 21292, key: 'RBM1_I' },
  { time: 22918, key: 'RBM1_J' },
  { time: 24055, key: 'RBM1_K' },
  { time: 26610, key: 'RBM1_L' },
  { time: 28351, key: 'RBM1_M' },
  { time: 29855, key: 'RBM1_N' },
  { time: 34583, key: 'RBM1_O' },
  { time: 38289, key: 'RBM1_P' },
  { time: 41099, key: 'RBM1_Q' },
  { time: 43119, key: 'RBM1_R' },
  { time: 46114, key: 'RBM1_S' },
  { time: 48332, key: 'RBM1_U' },
  { time: 49782, key: 'RBM1_T' },
  { time: 52122, key: 'RBM1_V' },
  { time: 53173, key: 'RBM1_W' },
  { time: 58523, key: 'RBM1_X' },
  { time: 59953, key: 'RBM1_Y' },
  { time: 61300, key: 'RBM1_Z' },
];

function initRock1State(): void {
  $.flag_merc_in_group_rock1 = 0;
  $.flag_merc_dead_rock1 = 0;
  $.flag_dealer1_dead_rock1 = 0;
  $.deal_local_x_rock1 = DEAL_POS.x;
  $.deal_local_y_rock1 = DEAL_POS.y;
  $.deal_local_z_rock1 = DEAL_POS.z;
  $.flag_had_horn_mess_rock1 = 0;
  $.flag_done_cutscene_rock1 = 0;
  $.flag_dealer1_created_rock1 = 0;
  $.flag_dealer1_in_car_rock1 = 0;
  $.flag_drug1_collected_rock1 = 0;
  $.drug1_x_rock1 = 0.0;
  $.drug1_y_rock1 = 0.0;
  $.drug1_z_rock1 = 0.0;
  $.flag_drug1_created_rock1 = 0;
  $.counter_number_drugs_collected = 0;
  $.timer_rock1 = 91000;
  $.flag_had_car_message_rock1 = 0;
  $.flag_had_car2_message_rock1 = 0;
  $.player_in_correct_vehicle_rock1 = 0;
  $.flag_dealer_car_rock1 = 0;
  $.flag_dealer_foot_rock1 = 0;
  $.dealer_doing_stuff_rock1 = 0;
}

async function playRock1Cutscene(): Promise<void> {
  let lineIdx;
  let line;

  Streaming.LoadSpecialCharacter(1, 'CSdick');
  Streaming.LoadSpecialCharacter(2, 'CSjezz');
  Streaming.LoadSpecialCharacter(3, 'CSkent');
  Streaming.LoadSpecialCharacter(4, 'CSpercy');
  Streaming.LoadSpecialCharacter(5, 'CSplay');
  Streaming.SetAreaVisible(Interior.Studio);
  Streaming.LoadScene(-879.75, 1157.77, 17.81);
  World.SetExtraColors(17, false);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasSpecialCharacterLoaded(4) ||
    !Streaming.HasSpecialCharacterLoaded(5)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('rok_1');
  Cutscene.SetOffset(-879.823, 1158.479, 16.776);
  Camera.SetNearClip(0.1);

  $.cs_dick = CutsceneObject.Create(SPECIAL01);
  $.cs_dick.setAnim('CSdick');
  $.cs_jezz = CutsceneObject.Create(SPECIAL02);
  $.cs_jezz.setAnim('CSjezz');
  $.cs_kent = CutsceneObject.Create(SPECIAL03);
  $.cs_kent.setAnim('CSkent');
  $.cs_percy = CutsceneObject.Create(SPECIAL04);
  $.cs_percy.setAnim('CSpercy');
  $.cs_player = CutsceneObject.Create(SPECIAL05);
  $.cs_player.setAnim('CSplay');

  World.ClearArea(-871.9, 1159.46, 10.07, 1.0, true);
  $.player1.setCoordinates(-871.9, 1159.46, 10.07);
  $.player1.setHeading(270.0);

  Camera.DoFade(2000, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  for (lineIdx = 0; lineIdx < ROCK1_CUTSCENE_LINES.length; lineIdx++) {
    line = ROCK1_CUTSCENE_LINES[lineIdx];
    while ($.cs_time < line.time) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
  }

  while ($.cs_time < 62839) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  Text.ClearPrints();
  Camera.DoFade(2000, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Streaming.SetAreaVisible(Interior.MainMap);
  World.ClearExtraColors(false);
  World.SwitchRubbish(true);
  Cutscene.Clear();
  Camera.SetBehindPlayer();

  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.UnloadSpecialCharacter(3);
  Streaming.UnloadSpecialCharacter(4);
  Streaming.UnloadSpecialCharacter(5);

  Streaming.LoadScene(-871.9, 1159.46, 10.07);
  $.player1.setMood(PlayerMood.Wisecracking, 60000);
}

async function runDealerCutscene(): Promise<void> {
  let dest;

  Hud.SwitchWidescreen(true);
  $.cutcar_rock1 = $.player1.storeCarIsIn();
  Text.ClearThisPrint('HORN');
  $.scplayer = $.player1.getChar();
  Hud.FreezeTimer(true);
  $.radar_blip_deal_rock1.remove();

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'ROK1_9' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'ROK1_1a' as any);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }

  $.player1.setControl(false);
  Camera.SetFixedPosition(-504.261, 1131.601, 14.157, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-505.183, 1131.776, 13.81, SwitchType.JumpCut);

  World.ClearArea(-517.476, 1121.888, 10.05, 1.0, false);
  $.dealer1_rock1 = Char.Create(PedType.CivMale, BMYBB, -517.476, 1121.888, 10.05);
  $.dealer1_rock1.clearThreatSearch();
  $.dealer1_rock1.setOnlyDamagedByPlayer(true);
  $.dealer1_rock1.setMoney(1000);

  $.flag_dealer1_created_rock1 = 1;
  TIMERA = 0;
  $.dealer1_in_position_rock1 = 1;

  while ($.dealer1_in_position_rock1 !== 8) {
    await asyncWait(0);
    if ($.flag_dealer1_dead_rock1 === 0) {
      if (Char.IsDead($.dealer1_rock1)) {
        $.flag_dealer1_dead_rock1 = 1;
      } else {
        if ($.dealer1_in_position_rock1 === 1) {
          if (!Car.IsDead($.cutcar_rock1)) {
            dest = $.cutcar_rock1.getOffsetInWorldCoords(-1.7267, 0.1686, -0.0662);
            $.dealer1_dest_x_rock1 = dest.x;
            $.dealer1_dest_y_rock1 = dest.y;
            $.dealer1_dest_z_rock1 = dest.z;
          }
          World.ClearArea($.dealer1_dest_x_rock1, $.dealer1_dest_y_rock1, $.dealer1_dest_z_rock1, 1.0, false);
          $.dealer1_rock1.setObjRunToCoord($.dealer1_dest_x_rock1, $.dealer1_dest_y_rock1);
          TIMERA = 0;
          $.dealer1_in_position_rock1 = 2;
        } else if ($.dealer1_in_position_rock1 === 2) {
          if (TIMERA >= 5000) {
            $.dealer1_rock1.setCoordinates($.dealer1_dest_x_rock1, $.dealer1_dest_y_rock1, $.dealer1_dest_z_rock1);
          }
          if ($.dealer1_rock1.locateOnFoot2D($.dealer1_dest_x_rock1, $.dealer1_dest_y_rock1, 0.5, 0.5, false)) {
            $.dealer1_rock1.turnToFacePlayer($.player1);
            $.dealer1_rock1.setObjNoObj();
            $.dealer1_rock1.setWaitState(WaitState.PlayAnimChat, 3000);
            Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
            Text.PrintNow('ROK1_1A', 3000, TextStyle.Middle);
            $.player1.addScore(-500);
            TIMERA = 0;
            $.dealer1_in_position_rock1 = 3;
          }
        } else if ($.dealer1_in_position_rock1 === 3) {
          if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
            Text.ClearThisPrint('ROK1_1A');
            $.dealer1_in_position_rock1 = 4;
          }
        } else if ($.dealer1_in_position_rock1 === 4) {
          if (TIMERA >= 3000) {
            Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
            Text.PrintNow('ROK1_9', 5000, TextStyle.Middle);
            $.dealer1_rock1.giveWeapon(WeaponType.Stubby, 30000);
            $.dealer1_in_position_rock1 = 5;
          }
        } else if ($.dealer1_in_position_rock1 === 5) {
          if (!Char.IsDead($.dealer1_rock1)) {
            World.ClearArea(-523.372, 1117.609, 9.91, 1.0, false);
            $.bike_rock1 = Car.Create(PCJ600, -523.372, 1117.609, 9.91);
            $.bike_rock1.setHeading(55.96);
            $.dealer1_rock1.setOnlyDamagedByPlayer(false);
            if (!Car.IsDead($.bike_rock1)) {
              $.dealer1_rock1.setObjEnterCarAsDriver($.bike_rock1);
              $.flag_dealer_car_rock1 = 1;
            } else {
              $.dealer1_rock1.setObjFleePlayerOnFootAlways($.player1);
              $.flag_dealer_foot_rock1 = 1;
            }
            TIMERA = 0;
            $.dealer1_in_position_rock1 = 6;
          }
        } else if ($.dealer1_in_position_rock1 === 6) {
          if ($.flag_dealer_foot_rock1 === 1) {
            $.dealer1_in_position_rock1 = 8;
          } else if ($.flag_dealer_car_rock1 === 1 && TIMERA > 3000) {
            World.ClearArea(-518.031, 1126.795, 11.975, 1.0, false);
            Camera.SetFixedPosition(-518.031, 1126.795, 11.975, 0.0, 0.0, 0.0);
            Camera.PointAtPoint(-518.735, 1126.094, 11.86, SwitchType.JumpCut);
            if ($.dealer1_rock1.isInAnyCar() && !Car.IsDead($.bike_rock1)) {
              TIMERB = 0;
              $.radar_blip_dealer1_rock1 = Blip.AddForChar($.dealer1_rock1);
              Text.PrintNow('RBM1_17', 5000, TextStyle.Middle);
              $.bike_rock1.setDrivingStyle(DrivingMode.AvoidCars);
              $.bike_rock1.setCruiseSpeed(40.0);
              $.bike_rock1.wanderRandomly();
              $.flag_dealer1_in_car_rock1 = 1;
              $.dealer1_in_position_rock1 = 7;
            }
          }
        } else if ($.dealer1_in_position_rock1 === 7 && TIMERB > 1500) {
          $.dealer1_in_position_rock1 = 8;
        }
      }
    }

    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      Text.ClearThisPrint('ROK1_9');
    }
    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
      Text.ClearThisPrint('ROK1_1A');
    }
  }

  if (!Car.IsDead($.bike_rock1)) {
    $.bike_rock1.setDrivingStyle(DrivingMode.AvoidCars);
    $.bike_rock1.setCruiseSpeed(40.0);
    $.bike_rock1.wanderRandomly();
  }
  if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    Text.ClearThisPrint('ROK1_9');
  }
  if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
    Text.ClearThisPrint('ROK1_1A');
  }

  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  if (!Car.IsDead($.cutcar_rock1)) {
    $.cutcar_rock1.lockDoors(CarLock.Unlocked);
  }
  World.SetCarDensityMultiplier(0.5);
  Camera.SetBehindPlayer();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Hud.FreezeTimer(false);
  Camera.RestoreJumpcut();
  $.flag_done_cutscene_rock1 = 1;
}

async function runDealerChaseLoop(): Promise<void> {
  let dropCoords;

  Text.PrintNow('RBM1_12', 4000, TextStyle.Middle);
  $.radar_blip_deal_rock1 = Blip.AddForCoord($.deal_local_x_rock1, $.deal_local_y_rock1, $.deal_local_z_rock1);

  while ($.counter_number_drugs_collected !== 1) {
    await asyncWait(0);

    if ($.flag_dealer1_created_rock1 === 0 && $.flag_done_cutscene_rock1 === 0) {
      if ($.player1.locateAnyMeans3D($.deal_local_x_rock1, $.deal_local_y_rock1, $.deal_local_z_rock1, 2.0, 2.0, 2.0, false)) {
        if (
          $.player1.isInFlyingVehicle() ||
          $.player1.isInAnyBoat() ||
          $.player1.locateStoppedOnFoot3D($.deal_local_x_rock1, $.deal_local_y_rock1, $.deal_local_z_rock1, 2.0, 2.0, 2.0, false)
        ) {
          if ($.flag_had_car_message_rock1 === 0) {
            Text.PrintNow('RBM1_14', 5000, TextStyle.Middle);
            $.flag_had_car_message_rock1 = 1;
          }
        }
      } else {
        $.flag_had_car_message_rock1 = 0;
      }

      if (
        $.player1.locateStoppedInCar3D($.deal_local_x_rock1, $.deal_local_y_rock1, $.deal_local_z_rock1, 2.0, 2.0, 2.0, true) &&
        !$.player1.isInFlyingVehicle() &&
        !$.player1.isInAnyBoat()
      ) {
        if ($.flag_had_horn_mess_rock1 === 0) {
          Text.PrintNow('HORN', 5000, TextStyle.Middle);
          $.flag_had_horn_mess_rock1 = 1;
        }
        if ($.player1.isSittingInAnyCar() && $.player1.isPressingHorn()) {
          $.cutcar_rock1 = $.player1.storeCarIsIn();
          if (!Car.IsDead($.cutcar_rock1)) {
            $.cutcar_rock1.lockDoors(CarLock.LockedPlayerInside);
          }
          $.player1.setControl(false);
          Game.SetPoliceIgnorePlayer($.player1, true);
          Game.SetEveryoneIgnorePlayer($.player1, true);
          await asyncWait(500);
          await runDealerCutscene();
        }
      } else {
        $.flag_had_horn_mess_rock1 = 0;
      }
    }

    if ($.flag_drug1_created_rock1 === 1 && $.flag_drug1_collected_rock1 === 0 && $.drug1_rock1.hasBeenCollected()) {
      $.radar_blip_drug1_rock1.remove();
      ++$.counter_number_drugs_collected;
      $.flag_drug1_collected_rock1 = 1;
    }

    if ($.flag_dealer1_created_rock1 === 1 && $.flag_dealer1_dead_rock1 === 0) {
      if (Char.IsDead($.dealer1_rock1)) {
        if ($.radar_blip_dealer1_rock1) {
          $.radar_blip_dealer1_rock1.remove();
        }
        if (
          $.flag_done_cutscene_rock1 === 0 ||
          $.dealer1_rock1.hasBeenDamagedByWeapon(WeaponType.Molotov) ||
          $.dealer1_rock1.hasBeenDamagedByWeapon(WeaponType.Flamethrower) ||
          $.dealer1_rock1.hasBeenDamagedByWeapon(WeaponType.Explosion) ||
          !Char.DoesExist($.dealer1_rock1)
        ) {
          Text.PrintNow('RBM1_10', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
        dropCoords = World.GetDeadCharPickupCoords($.dealer1_rock1);
        $.drug1_x_rock1 = dropCoords.x;
        $.drug1_y_rock1 = dropCoords.y;
        $.drug1_z_rock1 = dropCoords.z;
        $.drug1_rock1 = Pickup.Create(briefcase, PickupType.Once, $.drug1_x_rock1, $.drug1_y_rock1, $.drug1_z_rock1);
        $.radar_blip_drug1_rock1 = Blip.AddForPickup($.drug1_rock1);
        $.flag_drug1_created_rock1 = 1;
        $.flag_dealer1_dead_rock1 = 1;
      } else {
        if ($.flag_drug1_created_rock1 === 0 && $.dealer1_rock1.isInWater()) {
          Text.PrintNow('RBM1_10', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
        if ($.flag_done_cutscene_rock1 === 1) {
          if (!$.dealer1_rock1.isOnScreen() && !$.player1.locateAnyMeansChar3D($.dealer1_rock1, 180.0, 180.0, 180.0, false)) {
            if ($.radar_blip_dealer1_rock1) {
              $.radar_blip_dealer1_rock1.remove();
            }
            Text.PrintNow('RBM1_15', 5000, TextStyle.Middle);
            FAIL('mission_failed');
          }
          if ($.dealer_doing_stuff_rock1 === 0 && !$.dealer1_rock1.isInAnyCar() && $.dealer1_rock1.isOnScreen()) {
            $.dealer1_rock1.setObjKillPlayerAnyMeans($.player1);
            $.dealer_doing_stuff_rock1 = 1;
          }
          if ($.flag_dealer1_in_car_rock1 === 0 && $.dealer1_rock1.isInAnyCar()) {
            $.dealer1_rock1.setObjNoObj();
            $.car3_rock1 = $.dealer1_rock1.storeCarIsIn();
            $.car3_rock1.addUpsidedownCheck();
            StuckCarCheck.Add($.car3_rock1, 0.1, 2000);
            $.car3_rock1.setCruiseSpeed(40.0);
            $.car3_rock1.setDrivingStyle(DrivingMode.AvoidCars);
            $.car3_rock1.wanderRandomly();
            $.dealer_doing_stuff_rock1 = 0;
            $.flag_dealer1_in_car_rock1 = 1;
          }
          if ($.flag_dealer1_in_car_rock1 === 1) {
            if (
              !Car.IsDead($.car3_rock1) &&
              ($.car3_rock1.isStuckOnRoof() || StuckCarCheck.IsCarStuck($.car3_rock1) || $.car3_rock1.isOnFire())
            ) {
              $.dealer1_rock1.setObjLeaveCar($.car3_rock1);
              $.dealer_doing_stuff_rock1 = 0;
            }
            if (!$.dealer1_rock1.isInAnyCar()) {
              $.car3_rock1.removeUpsidedownCheck();
              StuckCarCheck.Remove($.car3_rock1);
              $.car3_rock1.markAsNoLongerNeeded();
              $.dealer_doing_stuff_rock1 = 0;
              $.flag_dealer1_in_car_rock1 = 0;
            }
          }
        }
      }
    }
  }
}

async function runKentPaulPhoneCall(): Promise<void> {
  if ($.car3_rock1) {
    $.car3_rock1.markAsNoLongerNeeded();
  }
  $.dealer1_rock1.markAsNoLongerNeeded();

  TIMERA = 0;
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'mobring' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'mob_07a' as any);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }
  while (TIMERA < 3000) {
    await asyncWait(0);
  }

  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }

  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  if ($.scplayer.isOnFoot()) {
    $.scplayer.setAnsweringMobile(true);
    await asyncWait(1250);
  }

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'mob_07b' as any);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow('MOB_07A', 10000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }
  Text.ClearThisPrint('MOB_07A');

  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  Text.PrintNow('MOB_07B', 5000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }
  Text.ClearThisPrint('MOB_07B');

  if ($.scplayer.isOnFoot()) {
    $.scplayer.setAnsweringMobile(false);
  }
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
}

function failIfMercedesOrCarDead(checkCar: boolean): void {
  if (Char.IsDead($.mercedes_rock1)) {
    Text.PrintNow('RBM1_8', 5000, TextStyle.Middle);
    $.flag_merc_dead_rock1 = 1;
    FAIL('mission_failed');
  }
  if (checkCar && Car.IsDead($.car_rock1)) {
    FAIL('mission_failed');
  }
}

async function runMercedesPickupAndCutscene(): Promise<void> {
  Text.PrintNow('RBM1_1', 5000, TextStyle.Middle);
  $.mercedes_rock1 = Char.Create(PedType.CivFemale, SPECIAL06, MERCEDES_SPAWN.x, MERCEDES_SPAWN.y, MERCEDES_SPAWN.z);
  $.mercedes_rock1.clearThreatSearch();
  $.mercedes_rock1.setHeading(MERCEDES_SPAWN.heading);
  $.mercedes_rock1.setAnimGroup(AnimGroup.SexyWoman);
  $.mercedes_rock1.setSuffersCriticalHits(false);
  $.mercedes_rock1.setAsPlayerFriend($.player1, true);
  $.mercedes_rock1.setNeverTargeted(true);

  $.radar_blip_coord2_rock1 = Blip.AddForCoord(MERCEDES_PICKUP_POS.x, MERCEDES_PICKUP_POS.y, MERCEDES_PICKUP_POS.z);
  $.blob_flag = 1;

  while (
    !$.player1.locateStoppedInCar3D(
      MERCEDES_PICKUP_POS.x,
      MERCEDES_PICKUP_POS.y,
      MERCEDES_PICKUP_POS.z,
      3.0,
      3.0,
      4.0,
      Boolean($.blob_flag)
    ) ||
    !$.player1.isSittingInAnyCar() ||
    $.player_in_correct_vehicle_rock1 === 0
  ) {
    await asyncWait(0);
    if (Char.IsDead($.mercedes_rock1)) {
      $.blob_flag = 0;
    }
    failIfMercedesOrCarDead(false);

    $.player_in_correct_vehicle_rock1 = $.player1.isInAnyBoat() || $.player1.isInModel(HUNTER) ? 0 : 1;
    if ($.player1.locateAnyMeans3D(MERCEDES_PICKUP_POS.x, MERCEDES_PICKUP_POS.y, MERCEDES_PICKUP_POS.z, 3.0, 3.0, 4.0, false)) {
      if (
        $.player1.isInAnyBoat() ||
        $.player1.isInModel(HUNTER) ||
        $.player1.locateOnFoot3D(MERCEDES_PICKUP_POS.x, MERCEDES_PICKUP_POS.y, MERCEDES_PICKUP_POS.z, 3.0, 3.0, 4.0, false)
      ) {
        if ($.flag_had_car2_message_rock1 === 0) {
          Text.PrintNow('RBM1_14', 5000, TextStyle.Middle);
          $.flag_had_car2_message_rock1 = 1;
        }
      }
    } else {
      $.flag_had_car2_message_rock1 = 0;
    }
  }

  $.radar_blip_coord2_rock1.remove();
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);

  $.car_rock1 = $.player1.storeCarIsIn();
  $.scplayer.setCantBeDraggedOut(true);
  World.ClearArea(297.02, 299.427, 17.47, 1.0, false);
  Camera.SetFixedPosition(297.02, 299.427, 17.47, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(297.473, 298.532, 17.43, SwitchType.JumpCut);

  failIfMercedesOrCarDead(true);
  $.mercedes_rock1.setObjEnterCarAsPassenger($.car_rock1);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'ROK1_5' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'ROK1_6' as any);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
    failIfMercedesOrCarDead(true);
  }

  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  Text.PrintNow('ROK1_5', 5000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    failIfMercedesOrCarDead(true);
  }
  Text.ClearThisPrint('ROK1_5');

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'ROK1_7' as any);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow('ROK1_6', 5000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    failIfMercedesOrCarDead(true);
  }
  Text.ClearThisPrint('ROK1_6');

  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'ROK1_8' as any);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  Text.PrintNow('ROK1_7', 5000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
    failIfMercedesOrCarDead(true);
  }
  Text.ClearThisPrint('ROK1_7');

  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow('ROK1_8', 5000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
    failIfMercedesOrCarDead(true);
  }
  Text.ClearThisPrint('ROK1_8');

  while (!$.mercedes_rock1.isInCar($.car_rock1)) {
    await asyncWait(0);
    failIfMercedesOrCarDead(true);
  }

  failIfMercedesOrCarDead(false);
  $.mercedes_rock1.followPlayer($.player1);
  $.mercedes_rock1.setRunning(true);
  $.flag_merc_in_group_rock1 = 1;

  Hud.SwitchWidescreen(false);
  $.scplayer.setCantBeDraggedOut(false);
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
}

async function runStudioDeliveryAndEndCutscene(): Promise<void> {
  Text.PrintNow('RBM1_13', 7000, TextStyle.Middle);
  $.radar_blip_studio_rock1 = Blip.AddForCoord(STUDIO_DROPOFF_POS.x, STUDIO_DROPOFF_POS.y, STUDIO_DROPOFF_POS.z);
  Hud.DisplayTimer($.$id.timer_rock1, TimerDirection.Down);
  $.blob_flag = 1;

  while (
    !$.mercedes_rock1.locateStoppedAnyMeans3D(
      STUDIO_DROPOFF_POS.x,
      STUDIO_DROPOFF_POS.y,
      STUDIO_DROPOFF_POS.z,
      4.0,
      4.0,
      4.0,
      Boolean($.blob_flag)
    )
  ) {
    await asyncWait(0);
    if ($.flag_merc_dead_rock1 === 0) {
      failIfMercedesOrCarDead(false);
      if ($.flag_merc_in_group_rock1 === 1 && !$.mercedes_rock1.isInPlayersGroup($.player1)) {
        $.radar_blip_studio_rock1.remove();
        $.radar_blip_merc_rock1 = Blip.AddForChar($.mercedes_rock1);
        Text.PrintNow('HEY', 5000, TextStyle.Middle);
        $.blob_flag = 0;
        $.flag_merc_in_group_rock1 = 0;
      } else if ($.flag_merc_in_group_rock1 === 0 && $.player1.locateAnyMeansChar2D($.mercedes_rock1, 8.0, 8.0, false)) {
        $.radar_blip_merc_rock1.remove();
        Text.PrintNow('RBM1_13', 7000, TextStyle.Middle);
        $.mercedes_rock1.followPlayer($.player1);
        $.radar_blip_studio_rock1 = Blip.AddForCoord(STUDIO_DROPOFF_POS.x, STUDIO_DROPOFF_POS.y, STUDIO_DROPOFF_POS.z);
        $.blob_flag = 1;
        $.flag_merc_in_group_rock1 = 1;
      }
    }
    if ($.timer_rock1 === 0) {
      Text.PrintNow('RBM1_7', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }

  Hud.ClearTimer($.$id.timer_rock1);
  $.radar_blip_studio_rock1.remove();
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetPoliceIgnorePlayer($.player1, true);

  failIfMercedesOrCarDead(false);
  $.mercedes_rock1.leaveGroup();
  $.mercedes_rock1.setAnimGroup(AnimGroup.SexyWoman);

  Camera.SetFixedPosition(-874.13, 1153.04, 14.37, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-873.68, 1153.89, 14.1, SwitchType.JumpCut);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'merc_39' as any);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    failIfMercedesOrCarDead(false);
  }

  failIfMercedesOrCarDead(false);
  if (!$.mercedes_rock1.isInAnyCar()) {
    $.mercedes_rock1.turnToFacePlayer($.player1);
  }

  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  Text.PrintNow('MERC_39', 5000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    failIfMercedesOrCarDead(false);
  }
  Text.ClearThisPrint('MERC_39');

  if ($.mercedes_rock1.isInAnyCar()) {
    $.cutcar2_rock1 = $.mercedes_rock1.storeCarIsIn();
    $.mercedes_rock1.setObjLeaveCar($.cutcar2_rock1);
    while ($.mercedes_rock1.isInAnyCar()) {
      await asyncWait(0);
      failIfMercedesOrCarDead(false);
    }
  }

  $.mercedes_rock1.setObjGotoCoordOnFoot(-873.33, 1161.28);
  TIMERA = 0;
  while (TIMERA < 3000) {
    await asyncWait(0);
    failIfMercedesOrCarDead(false);
  }

  World.ClearArea(-872.9, 1153.53, 11.72, 1.0, false);
  Camera.SetFixedPosition(-872.9, 1153.53, 11.72, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-873.31, 1154.47, 11.48, SwitchType.JumpCut);

  failIfMercedesOrCarDead(false);
  $.mercedes_rock1.setIdle();
  $.mercedes_rock1.setCoordinates(-872.4, 1159.86, 10.09);
  $.mercedes_rock1.setObjNoObj();
  $.mercedes_rock1.setObjGotoCoordOnFoot(-883.26, 1159.3);

  TIMERB = 0;
  while (TIMERB < 2500) {
    await asyncWait(0);
    failIfMercedesOrCarDead(false);
  }

  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Camera.RestoreJumpcut();
  $.mercedes_rock1.delete();
  $.flag_rock_mission1_passed = 1;
}

async function runRock1Body(): Promise<void> {
  initRock1State();
  await playRock1Cutscene();

  Streaming.LoadSpecialCharacter(6, 'igmerc');
  await loadModels(...ROCK1_MODELS);
  while (!Streaming.HasSpecialCharacterLoaded(6)) {
    await asyncWait(0);
  }

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, Fade.In);

  await runDealerChaseLoop();
  await runKentPaulPhoneCall();
  await runMercedesPickupAndCutscene();
  await runStudioDeliveryAndEndCutscene();
}

function cleanupRock1(): void {
  World.SetCarDensityMultiplier(1.0);

  if ($.car3_rock1 && !Car.IsDead($.car3_rock1)) {
    $.car3_rock1.removeUpsidedownCheck();
    StuckCarCheck.Remove($.car3_rock1);
  }
  if ($.mercedes_rock1 && !Char.IsDead($.mercedes_rock1)) {
    $.mercedes_rock1.removeElegantly();
  }
  if ($.player1.isPlaying() && !$.player1.isInAnyCar()) {
    $.scplayer.setAnsweringMobile(false);
  }

  if ($.radar_blip_merc_rock1) $.radar_blip_merc_rock1.remove();
  if ($.radar_blip_deal_rock1) $.radar_blip_deal_rock1.remove();
  if ($.radar_blip_coord2_rock1) $.radar_blip_coord2_rock1.remove();
  if ($.radar_blip_studio_rock1) $.radar_blip_studio_rock1.remove();
  if ($.radar_blip_drug1_rock1) $.radar_blip_drug1_rock1.remove();
  if ($.radar_blip_dealer1_rock1) $.radar_blip_dealer1_rock1.remove();

  Hud.ClearTimer($.$id.timer_rock1);
  if ($.drug1_rock1) {
    $.drug1_rock1.remove();
  }

  releaseModels(...ROCK1_MODELS);
  Streaming.UnloadSpecialCharacter(6);
  $.timer_mobile_start = Clock.GetGameTimer();
}

export default async function () {
  await runMission(
    {
      name: 'side/rock1.ts',
      textTable: 'ROCK1',
      passedKey: 'ROCK_1',
      reward: 2000,
      progress: 1,
      dropoff: { x: -860.688, y: 1169.914, z: 9.997, heading: 185.46 },
    },
    runRock1Body,
    cleanupRock1
  );
}
