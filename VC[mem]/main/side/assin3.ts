import {
  BlipColor,
  CarLock,
  CarMission,
  DrivingMode,
  Facing,
  MissionAudioSlot,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  ScriptSound,
  TextStyle,
  TimerDirection,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type Transform, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';
import { type PayphoneIntroConfig, playPayphoneIntro, tryUnstuckOffscreenCar } from './assinCommon.mts';

const MISSION_MODELS: readonly number[] = [
  WMYCW,
  GDa,
  HMYAP,
  JMOTO,
  BOBCAT,
  tropic,
  PCJ600,
  securica,
  buddyshot,
  cellphone,
];

const SNIPER_POS: Vec3 = { x: -42.959793, y: -1049.275269, z: 10.463915 };
const TARGET1_SPAWN: Transform = { x: -52.033546, y: -885.064392, z: 26.449224, heading: 278.496242 };
const TARGET2_SPAWN: Transform = { x: 353.931, y: -729.856, z: 10.426, heading: 336.07 };
const TARGET3_SPAWN: Transform = { x: 406.6844, y: 210.52, z: 10.79, heading: 52.8 };
const TARGET4_SPAWN: Transform = { x: 36.2, y: -668.4, z: 4.95, heading: 131.2 };
const TARGET5_SPAWN: Transform = { x: 31.4084, y: -1388.6462, z: 9.2868, heading: 152.6697 };

const INTRO_CONFIG: PayphoneIntroConfig = {
  playerPos: { x: 38.396473, y: -1023.987854, z: 9.450843, heading: 9.008627 },
  camPos: { x: 38.396473, y: -1026.226807, z: 9.660453 },
  clearAreaPos: { x: 38.396473, y: -1026.226807, z: 9.660453 },
  clearAreaRadius: 4.0,
  clearCharsBox: {
    min: { x: 14.0, y: -1034.703, z: 5.02 },
    max: { x: 69.44, y: -1008.6639, z: 14.0 },
  },
  fadeMs: 1000,
  fadeInBeforeAudio: false,
  lines: [
    { slot: MissionAudioSlot.Slot1, audio: 'job3_1', key: 'ASM3_C' },
    { slot: MissionAudioSlot.Slot2, audio: 'job3_2', key: 'ASM3_D' },
    { slot: MissionAudioSlot.Slot1, audio: 'job3_3', key: 'ASM3_E' },
  ],
};

function checkTimerNotExpired(): void {
  if ($.timer_a3 < 1) {
    Text.PrintNow('ASM3_21', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
}

async function runTarget1Painter(): Promise<void> {
  let missed: number;

  World.ClearArea(TARGET1_SPAWN.x, TARGET1_SPAWN.y, TARGET1_SPAWN.z, 1.0, false);
  $.firstguy_a3 = Char.Create(PedType.CivMale, WMYCW, TARGET1_SPAWN.x, TARGET1_SPAWN.y, TARGET1_SPAWN.z);
  $.firstguy_a3.clearThreatSearch();
  $.firstguy_a3.setHeading(TARGET1_SPAWN.heading);
  $.firstguyblip = Blip.AddForChar($.firstguy_a3);
  $.firstguy_a3.setStayInSamePlace(true);
  Text.PrintNow('ASM3_13', 8000, 2);
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
  $.player1.setMood(PlayerMood.Angry, 350000);

  missed = 0;
  while (!Char.IsDead($.firstguy_a3)) {
    await asyncWait(0);
    checkTimerNotExpired();
    if (World.IsSniperBulletInArea(-30.3157, -896.563, 17.367552, -55.192, -880.0, 37.84)) {
      if (missed !== 2) {
        $.firstguy_a3.setWaitState(WaitState.PlayAnimDuck, 60000);
        missed = 2;
      }
    } else if (missed === 0) {
      $.firstguy_a3.setWaitState(WaitState.UseAtm, 60000);
    }
  }

  $.firstguyblip.remove();
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
}

async function runTarget2Securicar(): Promise<void> {
  let shotStage: number, spottedCount: number, health: number;

  Streaming.MarkModelAsNoLongerNeeded(WMYCW);
  $.firstguy_a3.markAsNoLongerNeeded();
  World.ClearArea(TARGET2_SPAWN.x, TARGET2_SPAWN.y, TARGET2_SPAWN.z, 3.0, false);

  $.secondguyscar = Car.Create(securica, TARGET2_SPAWN.x, TARGET2_SPAWN.y, TARGET2_SPAWN.z);
  $.secondguyscar.setHeading(TARGET2_SPAWN.heading);
  $.secondguy_a3 = Char.CreateInsideCar($.secondguyscar, PedType.CivMale, GDa);
  $.secondguy_a3.clearThreatSearch();
  $.secondguyscar.setIdle();
  $.secondguyblip = Blip.AddForChar($.secondguy_a3);
  $.secondguyscar.lockDoors(CarLock.LockoutPlayerOnly);
  $.secondguyscar.setHealth(2200);
  $.secondguyscar.setOnlyDamagedByPlayer(true);
  $.secondguyscar.setHeavy(true);
  Text.PrintNow('ASM3_14', 8000, 2);
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);

  shotStage = 0;
  spottedCount = 0;
  while (!Char.IsDead($.secondguy_a3)) {
    await asyncWait(0);
    checkTimerNotExpired();

    if (shotStage === 0) {
      if (TIMERA > 799 && $.player1.locateAnyMeansChar3D($.secondguy_a3, 20.0, 20.0, 2.0, false)) {
        if (!Car.IsDead($.secondguyscar) && $.secondguyscar.isOnScreen() && !$.secondguy_a3.isLeavingVehicleToDie()) {
          Text.PrintNow('ASM3_18', 2000, 2);
          TIMERA = 0;
          spottedCount += 1;
        }
      }
      if ($.secondguy_a3.isOnScreen() && $.player1.locateAnyMeansChar3D($.secondguy_a3, 11.0, 11.0, 2.0, false)) {
        if ($.player1.isCurrentWeapon(WeaponType.AnyWeapon) && !Car.IsDead($.secondguyscar) && $.secondguyscar.isOnScreen() && !$.secondguy_a3.isLeavingVehicleToDie()) {
          spottedCount = 20;
        }
      }
      if (!Car.IsDead($.secondguyscar)) {
        if ($.secondguyscar.isTireBurst(4)) {
          spottedCount = 20;
        }
        health = $.secondguyscar.getHealth();
        if ((health < 2200 || spottedCount > 3) && $.secondguy_a3.isInCar($.secondguyscar) && !$.secondguy_a3.isLeavingVehicleToDie()) {
          $.secondguyscar.setCruiseSpeed(38.0);
          $.secondguyscar.wanderRandomly();
          $.secondguyscar.setDrivingStyle(DrivingMode.PloughThrough);
          Text.PrintNow('ASM3_19', 5000, 2);
          StuckCarCheck.Add($.secondguyscar, 0.5, 1000);
          $.secondguyscar.addUpsidedownCheck();
          shotStage = 1;
        }
      }
    } else if (shotStage === 1) {
      if ($.secondguy_a3.isInCar($.secondguyscar)) {
        tryUnstuckOffscreenCar($.secondguyscar, () => {
          $.secondguyscar.setCruiseSpeed(38.0);
          $.secondguyscar.wanderRandomly();
          $.secondguyscar.setDrivingStyle(DrivingMode.PloughThrough);
        });
      }
      if (!Car.IsDead($.secondguyscar) && $.secondguyscar.getHealth() < 450) {
        $.secondguyscar.setIdle();
        $.secondguy_a3.setObjFleePlayerOnFootAlways($.player1);
        shotStage = 2;
      }
    }
  }

  $.secondguyblip.remove();
}

async function runTarget3Jewelry(): Promise<void> {
  let shotStage: number, spottedCount: number, toldDriver: boolean, health: number;

  Streaming.MarkModelAsNoLongerNeeded(GDa);
  $.secondguy_a3.markAsNoLongerNeeded();
  Streaming.MarkModelAsNoLongerNeeded(securica);
  $.secondguyscar.markAsNoLongerNeeded();
  World.ClearArea(TARGET3_SPAWN.x, TARGET3_SPAWN.y, TARGET3_SPAWN.z, 3.0, false);

  $.thirdguyscar = Car.Create(BOBCAT, TARGET3_SPAWN.x, TARGET3_SPAWN.y, TARGET3_SPAWN.z);
  $.thirdguyscar.changeColor(0, 15);
  $.thirdguyscar.setHeading(TARGET3_SPAWN.heading);
  $.thirdguyscar.setHealth(1000);

  $.thirdguy_a3 = Char.CreateInsideCar($.thirdguyscar, PedType.CivMale, HMYAP);
  $.thirdguy_a3.clearThreatSearch();
  $.thirdguyscar.setIdle();
  $.thirdguyblip = Blip.AddForChar($.thirdguy_a3);
  $.thirdguy_a3.setOnlyDamagedByPlayer(true);

  $.thirdguy2_a3 = Char.CreateAsPassenger($.thirdguyscar, PedType.CivMale, HMYAP, 0);
  $.thirdguy2blip = Blip.AddForChar($.thirdguy2_a3);
  $.thirdguy2_a3.giveWeapon(WeaponType.Stubby, 30000);
  $.thirdguy2_a3.setAccuracy(95);
  $.thirdguy2_a3.clearThreatSearch();
  $.thirdguy2_a3.setThreatSearch(1);
  $.thirdguy2_a3.setPersonality(PedStat.ToughGuy);
  $.thirdguy2_a3.setOnlyDamagedByPlayer(true);

  $.thirdguyscar.lockDoors(CarLock.LockoutPlayerOnly);
  $.thirdguyscar.setOnlyDamagedByPlayer(true);
  Text.PrintNow('ASM3_15', 8000, 2);
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);

  shotStage = 0;
  spottedCount = 0;
  toldDriver = false;
  while (!Char.IsDead($.thirdguy_a3) || !Char.IsDead($.thirdguy2_a3)) {
    await asyncWait(0);
    checkTimerNotExpired();

    if (Char.IsDead($.thirdguy_a3)) {
      $.thirdguyblip.remove();
    }
    if (Char.IsDead($.thirdguy2_a3)) {
      $.thirdguy2blip.remove();
    }

    if (shotStage === 0) {
      if (TIMERA > 799 && !Char.IsDead($.thirdguy_a3) && $.player1.locateAnyMeansChar3D($.thirdguy_a3, 36.0, 36.0, 2.0, false)) {
        if (!Car.IsDead($.thirdguyscar) && $.thirdguyscar.isOnScreen() && spottedCount <= 2 && !$.thirdguy_a3.isLeavingVehicleToDie()) {
          Text.PrintNow('ASM3_22', 2000, 2);
          TIMERA = 0;
          spottedCount += 1;
        }
      }
      if (!Char.IsDead($.thirdguy_a3) && $.thirdguy_a3.isOnScreen() && $.player1.locateAnyMeansChar3D($.thirdguy_a3, 20.0, 20.0, 2.0, false)) {
        if ($.player1.isCurrentWeapon(WeaponType.AnyWeapon)) {
          spottedCount = 20;
        }
      }
      if (!Car.IsDead($.thirdguyscar)) {
        if ($.thirdguyscar.isTireBurst(4)) {
          spottedCount = 20;
        }
        health = $.thirdguyscar.getHealth();
        if (health < 1000 || spottedCount > 2 || Char.IsDead($.thirdguy_a3)) {
          Text.PrintNow('ASM3_20', 5000, 2);
          if (!Char.IsDead($.thirdguy2_a3)) {
            $.thirdguy2_a3.setObjLeaveAnyCar();
          }
          shotStage = 1;
        }
      }
    } else if (shotStage === 1) {
      if (Char.IsDead($.thirdguy2_a3) || !$.thirdguy2_a3.isInAnyCar()) {
        if (!Char.IsDead($.thirdguy2_a3)) {
          $.thirdguy2_a3.setObjKillPlayerOnFoot($.player1);
        }
        shotStage = 2;
      }
    }

    if ((shotStage === 2 || Char.IsDead($.thirdguy2_a3)) && !toldDriver) {
      if (!Char.IsDead($.thirdguy_a3) && !Car.IsDead($.thirdguyscar) && $.thirdguy_a3.isInCar($.thirdguyscar) && !$.thirdguy_a3.isLeavingVehicleToDie()) {
        Text.PrintNow('ASM3_20', 5000, 2);
        $.thirdguyscar.setCruiseSpeed(34.0);
        $.thirdguyscar.wanderRandomly();
        $.thirdguyscar.setDrivingStyle(DrivingMode.AvoidCars);
        StuckCarCheck.Add($.thirdguyscar, 0.5, 1000);
        $.thirdguyscar.addUpsidedownCheck();
        shotStage = 3;
        toldDriver = true;
      }
    } else if (shotStage === 3 && !Char.IsDead($.thirdguy_a3) && !Car.IsDead($.thirdguyscar)) {
      if ($.thirdguyscar.getHealth() < 500 && !$.player1.locateAnyMeansCar2D($.thirdguyscar, 40.0, 40.0, false)) {
        $.thirdguyscar.setMission(CarMission.RamPlayerFaraway);
        shotStage = 4;
      }
    }

    if (shotStage > 2 && !Char.IsDead($.thirdguy_a3) && $.thirdguy_a3.isInCar($.thirdguyscar)) {
      tryUnstuckOffscreenCar($.thirdguyscar, () => {
        $.thirdguyscar.setMission(CarMission.RamPlayerFaraway);
        $.thirdguyscar.setCruiseSpeed(35.0);
      });
    }
  }

  $.thirdguyblip.remove();
  $.thirdguy2blip.remove();
}

async function runTarget4Boat(): Promise<void> {
  let shotStage: number, spottedCount: number, missed: boolean;

  Streaming.MarkModelAsNoLongerNeeded(HMYAP);
  Streaming.MarkModelAsNoLongerNeeded(BOBCAT);
  Streaming.MarkModelAsNoLongerNeeded(buddyshot);
  $.thirdguy_a3.markAsNoLongerNeeded();
  $.thirdguy2_a3.markAsNoLongerNeeded();
  $.thirdguyscar.markAsNoLongerNeeded();
  World.ClearArea(TARGET4_SPAWN.x, TARGET4_SPAWN.y, TARGET4_SPAWN.z, 3.0, false);

  $.fourthguyscar = Car.Create(tropic, TARGET4_SPAWN.x, TARGET4_SPAWN.y, TARGET4_SPAWN.z);
  $.fourthguyscar.setHeading(TARGET4_SPAWN.heading);
  $.fourthguy_a3 = Char.Create(PedType.CivMale, JMOTO, 50.916, -640.893, 8.3173);
  $.fourthguy_a3.attachToCar($.fourthguyscar, 0.0, -4.0, 1.2, Facing.Forward, 360.0, WeaponType.Unarmed);
  $.fourthguyblip = Blip.AddForChar($.fourthguy_a3);
  $.fourthguyscar.setOnlyDamagedByPlayer(true);
  $.fourthguy_a3.setStayInSamePlace(true);
  $.fourthguy_a3.setWaitState(WaitState.LookAbout, 800000);
  Text.PrintNow('ASM3_16', 8000, 2);
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
  $.fourthguy_a3.clearThreatSearch();

  shotStage = 0;
  spottedCount = 0;
  missed = false;
  while (!Char.IsDead($.fourthguy_a3)) {
    await asyncWait(0);
    checkTimerNotExpired();

    if (shotStage === 0 && TIMERA > 999 && $.player1.locateAnyMeansChar3D($.fourthguy_a3, 30.0, 30.0, 5.0, false)) {
      if (!Car.IsDead($.fourthguyscar) && $.fourthguyscar.isOnScreen()) {
        Text.PrintNow('ASM3_18', 2000, 2);
        TIMERA = 0;
        spottedCount += 1;
      }
    }
    if (!missed && World.IsSniperBulletInArea(4.66, -711.711, 5.474, 8.897, -684.8, 11.77)) {
      $.fourthguy_a3.setWaitState(WaitState.PlayAnimDuck, 600000);
      missed = true;
    }
    if (shotStage === 0 && !Car.IsDead($.fourthguyscar) && (missed || spottedCount > 10)) {
      if ($.player1.locateAnyMeansChar2D($.fourthguy_a3, 120.0, 120.0, false)) {
        $.fourthguy_a3.setStayInSamePlace(true);
        shotStage = 1;
      }
    }
  }

  $.fourthguyblip.remove();
}

async function runTarget5Biker(): Promise<void> {
  let shotStage: number, spottedCount: number, gotOutFlag: number;

  Streaming.MarkModelAsNoLongerNeeded(tropic);
  Streaming.MarkModelAsNoLongerNeeded(JMOTO);
  $.fourthguy_a3.markAsNoLongerNeeded();
  $.fourthguyscar.markAsNoLongerNeeded();
  World.ClearArea(TARGET5_SPAWN.x, TARGET5_SPAWN.y, TARGET5_SPAWN.z, 10.0, false);

  $.fifthguyscar = Car.Create(PCJ600, TARGET5_SPAWN.x, TARGET5_SPAWN.y, TARGET5_SPAWN.z);
  $.fifthguyscar.changeColor(7, 7);
  $.fifthguyscar.setHeading(TARGET5_SPAWN.heading);
  $.fifthguy_a3 = Char.CreateInsideCar($.fifthguyscar, PedType.Special, SPECIAL01);
  $.fifthguy_a3.clearThreatSearch();
  $.fifthguyblip = Blip.AddForChar($.fifthguy_a3);
  $.fifthguyscar.lockDoors(CarLock.Locked);
  $.fifthguyscar.setOnlyDamagedByPlayer(true);
  $.fifthguy_a3.setOnlyDamagedByPlayer(true);
  $.fifthguyscar.setCruiseSpeed(12.0);
  $.fifthguyscar.wanderRandomly();
  $.fifthguyscar.setDrivingStyle(DrivingMode.SlowDownForCars);
  Text.PrintNow('ASM3_17', 8000, 2);
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);

  shotStage = 0;
  spottedCount = 0;
  gotOutFlag = 0;
  while (!Char.IsDead($.fifthguy_a3)) {
    await asyncWait(0);
    checkTimerNotExpired();

    if (shotStage === 0) {
      if (TIMERA > 999 && $.player1.locateAnyMeansChar3D($.fifthguy_a3, 90.0, 90.0, 5.0, false) && $.fifthguy_a3.isOnScreen()) {
        Text.PrintNow('ASM3_18', 5000, 2);
        TIMERA = 0;
        spottedCount += 1;
      }
      if ($.fifthguy_a3.isOnScreen() && $.player1.locateAnyMeansChar3D($.fifthguy_a3, 70.0, 70.0, 5.0, false)) {
        spottedCount = 20;
      }
      if (!Car.IsDead($.fifthguyscar) && ($.fifthguyscar.getHealth() < 1000 || spottedCount > 1)) {
        gotOutFlag = $.fifthguy_a3.isInAnyCar() ? 1 : 0;
        shotStage = 1;
        Text.PrintNow('ASM3_19', 5000, 2);
      }
    } else if (shotStage === 1) {
      if (gotOutFlag === 0 && !$.fifthguy_a3.isInAnyCar()) {
        if (!Car.IsDead($.fifthguyscar) && !$.player1.isInCar($.fifthguyscar)) {
          $.fifthguy_a3.setObjEnterCarAsDriver($.fifthguyscar);
          $.fifthguy_a3.setRunning(true);
          gotOutFlag = 1;
        } else {
          $.fifthguy_a3.setObjFleePlayerOnFootAlways($.player1);
        }
      } else if (gotOutFlag === 1 && !Car.IsDead($.fifthguyscar)) {
        if ($.fifthguy_a3.isInCar($.fifthguyscar)) {
          $.fifthguyscar.setCruiseSpeed(42.0);
          $.fifthguyscar.setDrivingStyle(DrivingMode.AvoidCars);
          $.fifthguyscar.wanderRandomly();
          gotOutFlag = 0;
        } else {
          $.fifthguy_a3.setObjFleePlayerOnFootAlways($.player1);
        }
      }
    }
  }

  $.fifthguyblip.remove();
}

export default async function () {
  await runMission(
    {
      name: 'JOB_3',
      textTable: 'ASSIN3',
      passedKey: 'JOB_3',
      reward: 4000,
    },
    async () => {
      await loadModels(...MISSION_MODELS);
      Streaming.LoadSpecialCharacter(1, 'MBb');
      while (!Streaming.HasSpecialCharacterLoaded(1)) {
        await asyncWait(0);
      }

      await playPayphoneIntro(INTRO_CONFIG);

      $.timer_a3 = 540000;
      Char.SetEnterCarRangeMultiplier(3.5);
      Hud.DisplayTimerWithString($.$id.timer_a3, TimerDirection.Down, 'ASM3_11');

      $.sniper_a3 = Pickup.CreateWithAmmo(7, PickupType.Once, 12, SNIPER_POS.x, SNIPER_POS.y, SNIPER_POS.z);
      $.uzi_a3 = Pickup.CreateWithAmmo(UZI, PickupType.Once, 180, -43.075539, -1052.055786, 10.471653);
      $.sniper_a3blip = Blip.AddForPickup($.sniper_a3);
      $.sniper_a3blip.changeColor(BlipColor.Cyan);
      World.ClearArea(-41.6449, -1039.3809, 9.4545, 1.5, false);
      $.motorbike_am3 = Car.Create(PCJ600, -41.6449, -1039.3809, 9.4545);
      $.motorbike_am3.changeColor(1, 1);
      $.motorbike_am3.setHeading(79.1594);
      Text.PrintNow('ASM3_12', 8000, 2);
      TIMERA = 0;

      while (TIMERA <= 9999) {
        await asyncWait(0);
        checkTimerNotExpired();
        if ($.sniper_a3.hasBeenCollected() || !$.player1.locateAnyMeans2D(SNIPER_POS.x, SNIPER_POS.y, 130.0, 130.0, false)) {
          $.sniper_a3blip.remove();
          break;
        }
      }

      await runTarget1Painter();
      await runTarget2Securicar();
      await runTarget3Jewelry();
      await runTarget4Boat();
      await runTarget5Biker();

      checkTimerNotExpired();
      $.flag_assin_mission3_passed = 1;
      Stat.AddNumberOfAssassinations(1);
      $.assasin_contact_blip.remove();
    },
    () => {
      $.sniper_a3.remove();
      $.uzi_a3.remove();
      $.firstguyblip.remove();
      $.secondguyblip.remove();
      $.thirdguyblip.remove();
      $.thirdguy2blip.remove();
      $.fourthguyblip.remove();
      $.fifthguyblip.remove();
      $.sniper_a3blip.remove();
      $.fifthguy_a3.removeElegantly();
      releaseModels(...MISSION_MODELS);
      Streaming.UnloadSpecialCharacter(1);
      Hud.ClearTimer($.$id.timer_a3);
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
