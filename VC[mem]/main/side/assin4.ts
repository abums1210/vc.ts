import {
  Button,
  CameraMode,
  CarLock,
  CarMission,
  CounterDisplay,
  DrivingMode,
  Facing,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type Box3, type Transform, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';
import { type PayphoneIntroConfig, playPayphoneIntro } from './assinCommon.mts';

interface BalconyBeat {
  camPos: Vec3;
  pointAtWoman: boolean;
  key: string;
  duration: number;
}

interface ChaseCarSpec {
  spawn: Transform;
  driverModel: number;
  shooterModel: number;
  onlyPlayerDamaged: boolean;
  parkDest?: Vec3;
  parkRadius?: number;
  initialMission: CarMission;
  attachMission: CarMission;
  triggerRadius: number;
  shooterAccuracy?: number;
  endReadyState: number;
  trackFootSwitch: boolean;
}

interface ChaseCarState {
  car: Car;
  driver: Char;
  shooter: Char;
  ready: number;
  killOnFoot: number;
}

const INTRO_MODELS: readonly number[] = [WMORI, HFYBU, UZI, cellphone];
const CHASE_MODELS: readonly number[] = [MAVERICK, ADMIRAL];
const ALL_CLEANUP_MODELS: readonly number[] = [WMORI, HFYBU, ADMIRAL, MAVERICK, UZI];

const WOMAN_POS: Transform = { x: -1421.181, y: -874.6884, z: 19.8471, heading: 289.025 };
const TARGET_POS: Transform = { x: -1388.917725, y: -865.028259, z: 13.877681, heading: 50.33542 };
const TARGET_DEST: Vec3 = { x: -1360.6705, y: -930.4258, z: 19.8531 };
const BODYGUARD_POS: Transform = { x: -1387.584473, y: -865.244819, z: 13.877681, heading: 65.236931 };
const SNIPER_POS: Vec3 = { x: -1484.78, y: -807.7946, z: 14.878 };
const AMMU_DEST: Vec3 = { x: -676.240548, y: 1197.764, z: 10.07 };

const TERMINAL_PED_ROAD_BOXES: readonly Box3[] = [
  { min: { x: -1424.0383, y: -876.6656, z: 10.8537 }, max: { x: -1422.4224, y: -873.6301, z: 29.8434 } },
  { min: { x: -1407.0588, y: -869.3946, z: -5.8549 }, max: { x: -1408.6564, y: -873.5172, z: 23.8402 } },
  { min: { x: -1385.1227, y: -855.1205, z: 10.0263 }, max: { x: -1383.9521, y: -853.1511, z: 28.5218 } },
  { min: { x: -1386.2469, y: -863.7204, z: 8.8377 }, max: { x: -1393.27, y: -859.9062, z: 16.8377 } },
];

const BALCONY_BEATS: readonly BalconyBeat[] = [
  { camPos: { x: -1488.089478, y: -811.891785, z: 16.87549 }, pointAtWoman: false, key: 'ASM4_16', duration: 5000 },
  { camPos: { x: -1419.44557, y: -874.218567, z: 21.14 }, pointAtWoman: true, key: 'ASM4_17', duration: 5000 },
  { camPos: { x: -1407.900635, y: -847.959961, z: 19.56 }, pointAtWoman: true, key: 'ASM4_18', duration: 5000 },
  { camPos: { x: -1443.797119, y: -858.372863, z: 19.361 }, pointAtWoman: true, key: 'ASM4_19', duration: 6000 },
  { camPos: { x: -1443.797119, y: -858.372863, z: 19.361 }, pointAtWoman: true, key: 'ASM4_20', duration: 5000 },
];

const CHASE_CAR_SPECS: readonly ChaseCarSpec[] = [
  {
    spawn: { x: -1152.279, y: -939.467, z: 14.688, heading: 88.806 },
    driverModel: SPECIAL01,
    shooterModel: SPECIAL02,
    onlyPlayerDamaged: true,
    parkDest: { x: -1202.134766, y: -937.37207, z: 14.65 },
    parkRadius: 7.0,
    initialMission: CarMission.BlockPlayerFaraway,
    attachMission: CarMission.BlockPlayerFaraway,
    triggerRadius: 30.0,
    endReadyState: 4,
    trackFootSwitch: true,
  },
  {
    spawn: { x: -1163.085693, y: -948.913147, z: 14.681449, heading: 89.2464 },
    driverModel: SPECIAL02,
    shooterModel: SPECIAL01,
    onlyPlayerDamaged: false,
    parkDest: { x: -1202.935, y: -947.956, z: 14.534 },
    parkRadius: 10.0,
    initialMission: CarMission.RamPlayerFaraway,
    attachMission: CarMission.RamPlayerFaraway,
    triggerRadius: 30.0,
    endReadyState: 4,
    trackFootSwitch: true,
  },
  {
    spawn: { x: -1139.196899, y: -1086.208195, z: 14.716681, heading: 295.401985 },
    driverModel: SPECIAL02,
    shooterModel: SPECIAL01,
    onlyPlayerDamaged: true,
    initialMission: CarMission.RamPlayerFaraway,
    attachMission: CarMission.BlockPlayerFaraway,
    triggerRadius: 25.0,
    shooterAccuracy: 90,
    endReadyState: 3,
    trackFootSwitch: false,
  },
];

const INTRO_CONFIG: PayphoneIntroConfig = {
  playerPos: { x: -1482.1144, y: -825.2285, z: 13.8377, heading: 100.263 },
  camPos: { x: -1479.543823, y: -825.329487, z: 15.017683 },
  clearAreaPos: { x: 38.396473, y: -1023.987854, z: 9.450843 },
  clearAreaRadius: 4.0,
  clearCharsBox: {
    min: { x: -1475.2427, y: -832.872, z: 10.164 },
    max: { x: -1489.9095, y: 819.0943, z: 18.669 },
  },
  fadeMs: 1000,
  fadeInBeforeAudio: false,
  lines: [
    { slot: MissionAudioSlot.Slot1, audio: 'job4_1', key: 'ASM4_A' },
    {
      slot: MissionAudioSlot.Slot2,
      audio: 'job4_2',
      key: 'ASM4_B',
      onBeforePlay: () => {
        World.ClearArea(-1474.53103, -826.005554, 15.007619, 3.0, false);
        Camera.SetFixedPosition(-1475.93103, -826.005554, 15.007619, 0.0, 0.0, 0.0);
        Camera.PointAtPoint(-1476.763478, -825.45166, 14.993659, SwitchType.JumpCut);
      },
    },
    {
      slot: MissionAudioSlot.Slot1,
      audio: 'job4_3',
      key: 'ASM4_C',
      onBeforePlay: () => {
        Camera.SetFixedPosition(-1484.055, -825.312, 16.729959, 0.0, 0.0, 0.0);
        Camera.PointAtPlayer($.player1, CameraMode.Fixed, SwitchType.JumpCut);
      },
    },
  ],
};

function setTerminalPedRoads(enabled: boolean): void {
  let i: number;
  let box: Box3;

  for (i = 0; i < TERMINAL_PED_ROAD_BOXES.length; i++) {
    box = TERMINAL_PED_ROAD_BOXES[i];
    if (enabled) {
      Path.SwitchPedRoadsOn(box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z);
    } else {
      Path.SwitchPedRoadsOff(box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z);
    }
  }
}

async function runBalconyIntroCutscene(): Promise<void> {
  let i: number;
  let beat: BalconyBeat;
  let skipped: boolean;

  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);

  $.woman = Char.Create(PedType.CivMale, HFYBU, WOMAN_POS.x, WOMAN_POS.y, WOMAN_POS.z);
  $.woman.setOnlyDamagedByPlayer(true);
  $.woman.setHeading(WOMAN_POS.heading);
  $.womanblip = Blip.AddForChar($.woman);
  $.woman.clearThreatSearch();
  $.woman.setAsPlayerFriend($.player1, true);
  $.woman.setWaitState(WaitState.LookAbout, 15000);

  $.mantgt = Char.Create(PedType.CivMale, WMORI, TARGET_POS.x, TARGET_POS.y, TARGET_POS.z);
  $.mantgt.setOnlyDamagedByPlayer(true);
  $.mantgt.setHeading(TARGET_POS.heading);
  $.mantgt.setWaitState(WaitState.LookAbout, 50000);
  $.mantgt.clearThreatSearch();
  $.mantgt.setStayInSamePlace(true);

  $.bodyguard1_am4 = Char.Create(PedType.Special, SPECIAL01, BODYGUARD_POS.x, BODYGUARD_POS.y, BODYGUARD_POS.z);
  $.bodyguard1_am4.setHeading(BODYGUARD_POS.heading);
  $.bodyguard1_am4.giveWeapon(WeaponType.Uzi, 300000);
  $.bodyguard1_am4.followChar($.mantgt);
  $.bodyguard1_am4.setPersonality(PedStat.ToughGuy);
  $.bodyguard1_am4.clearThreatSearch();
  $.bodyguard1_am4.setStayInSamePlace(true);
  $.bodyguard1_am4.setOnlyDamagedByPlayer(true);

  Camera.SetFixedPosition(-1488.089478, -811.891785, 16.87549, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1487.585083, -812.754456, 16.912481, SwitchType.JumpCut);
  World.ClearArea(WOMAN_POS.x, WOMAN_POS.y, WOMAN_POS.z, 75.0, false);
  World.ClearArea(TARGET_POS.x, TARGET_POS.y, TARGET_POS.z, 75.0, false);

  skipped = false;
  for (i = 0; i < BALCONY_BEATS.length && !skipped; i++) {
    beat = BALCONY_BEATS[i];
    if (i > 0 && i < 4) {
      Camera.SetFixedPosition(beat.camPos.x, beat.camPos.y, beat.camPos.z, 0.0, 0.0, 0.0);
      if (beat.pointAtWoman && !Char.IsDead($.woman)) {
        Camera.PointAtChar($.woman, CameraMode.Fixed, SwitchType.JumpCut);
      }
    }
    TIMERA = 0;
    while (TIMERA < beat.duration) {
      await asyncWait(0);
      Text.PrintNow(beat.key, beat.duration, 2);
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        skipped = true;
        break;
      }
    }
  }

  Text.ClearPrints();
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Camera.RestoreJumpcut();
  TIMERA = 0;
}

function createChaseCar(spec: ChaseCarSpec): ChaseCarState {
  let car: Car;
  let driver: Char, shooter: Char;

  car = Car.Create(ADMIRAL, spec.spawn.x, spec.spawn.y, spec.spawn.z);
  car.changeColor(0, 0);
  car.setHeading(spec.spawn.heading);
  driver = Char.CreateInsideCar(car, PedType.CivMale, spec.driverModel);
  driver.setCanBeShotInVehicle(false);
  shooter = Char.CreateAsPassenger(car, PedType.CivMale, spec.shooterModel, 0);
  car.setIdle();
  car.lockDoors(CarLock.Locked);
  if (spec.onlyPlayerDamaged) {
    car.setOnlyDamagedByPlayer(true);
  }
  return { car, driver, shooter, ready: 1, killOnFoot: 0 };
}

function updateChaseCar(state: ChaseCarState, spec: ChaseCarSpec): void {
  let coords: Vec3;
  let playerCar: Car;

  if (state.ready === 1 && !Car.IsDead(state.car) && !Char.IsDead(state.driver) && state.driver.isInAnyCar()) {
    if (spec.parkDest) {
      if (
        !Char.IsDead(state.shooter) &&
        state.shooter.isInAnyCar() &&
        ($.player1.isInArea2D(-1212.973, -828.562, -1187.989, -985.38, false) || !state.car.isHealthGreater(998))
      ) {
        state.car.setCruiseSpeed(70.0);
        if (spec.onlyPlayerDamaged) {
          state.car.gotoCoordinatesAccurate(spec.parkDest.x, spec.parkDest.y, spec.parkDest.z);
          state.car.setHeavy(true);
        } else {
          state.car.gotoCoordinates(spec.parkDest.x, spec.parkDest.y, spec.parkDest.z);
        }
        state.ready = 2;
      }
    } else if ($.player1.locateAnyMeansCar2D(state.car, spec.triggerRadius, spec.triggerRadius, false) || !state.car.isHealthGreater(998)) {
      state.car.setCruiseSpeed(70.0);
      state.car.setDrivingStyle(DrivingMode.AvoidCars);
      state.car.setMission(spec.initialMission);
      state.car.setHeavy(true);
      state.ready = 2;
    }
  } else if (
    state.ready === 2 &&
    spec.parkDest &&
    !Car.IsDead(state.car) &&
    !Char.IsDead(state.driver) &&
    !Char.IsDead(state.shooter) &&
    state.driver.isInAnyCar() &&
    state.shooter.isInAnyCar()
  ) {
    if (state.car.locate2D(spec.parkDest.x, spec.parkDest.y, spec.parkRadius ?? 7.0, spec.parkRadius ?? 7.0, false)) {
      state.car.setMission(spec.initialMission);
      state.ready = 3;
    }
  }

  if (
    ((spec.parkDest && state.ready === 3) || (!spec.parkDest && state.ready === 2)) &&
    !Car.IsDead(state.car) &&
    !Char.IsDead(state.driver) &&
    !Char.IsDead(state.shooter) &&
    state.driver.isInAnyCar()
  ) {
    if ($.player1.locateAnyMeansCar2D(state.car, spec.triggerRadius, spec.triggerRadius, false)) {
      coords = state.car.getCoordinates();
      state.shooter.delete();
      state.shooter = Char.Create(PedType.CivMale, SPECIAL01, coords.x, coords.y, coords.z - 20.0);
      state.shooter.attachToCar(state.car, 0.0, -0.3, 0.8, Facing.Forward, 360.0, WeaponType.Uzi);
      state.shooter.addAmmo(WeaponType.Uzi, 3000);
      state.shooter.setPersonality(PedStat.ToughGuy);
      state.shooter.setStayInSamePlace(true);
      if (spec.shooterAccuracy !== undefined) {
        state.shooter.setAccuracy(spec.shooterAccuracy);
      }
      state.shooter.setObjKillPlayerOnFoot($.player1);
      if (spec.onlyPlayerDamaged && spec.parkDest) {
        state.car.setDrivingStyle(DrivingMode.AvoidCars);
      }
      state.car.setMission(spec.attachMission);
      state.ready = spec.endReadyState;
    }
  } else if (spec.trackFootSwitch && state.ready === 4 && !Char.IsDead(state.shooter)) {
    if (state.killOnFoot === 0 && $.player1.isInAnyCar()) {
      playerCar = $.player1.storeCarIsInNoSave();
      state.shooter.setObjDestroyCar(playerCar);
      state.killOnFoot = 1;
    } else if (state.killOnFoot === 1 && !$.player1.isInAnyCar()) {
      state.shooter.setObjKillPlayerOnFoot($.player1);
      state.killOnFoot = 0;
    }
  }

  if (Char.IsDead(state.driver)) {
    state.driver.markAsNoLongerNeeded();
  }
  if (Char.IsDead(state.shooter)) {
    state.shooter.markAsNoLongerNeeded();
  }
  if (Car.IsDead(state.car)) {
    state.car.markAsNoLongerNeeded();
  }
}

function alertBodyguardAndFail(key: string): never {
  Text.PrintNow(key, 5000, TextStyle.Middle);
  if (!Char.IsDead($.bodyguard1_am4)) {
    $.bodyguard1_am4.leaveGroup();
    $.bodyguard1_am4.setObjKillPlayerOnFoot($.player1);
  }
  FAIL('mission_failed');
}

export default async function () {
  let chaseCars: ChaseCarState[];

  chaseCars = [];

  await runMission(
    {
      name: 'JOB_4',
      textTable: 'ASSIN4',
      passedKey: 'JOB_4',
      reward: 8000,
    },
    async () => {
      let stage: number, targetWalk: number, bodyguardStop: number, womanLeave: number;
      let takeCaseStage: number, charNowRun: number, displayBar: number, damagedFlag: number;
      let lastTargetPos: Vec3, playerPos: Vec3, targetPos: Vec3;
      let dist: number, i: number;

      await loadModels(...INTRO_MODELS);
      Streaming.LoadSpecialCharacter(1, 'BGa');
      Streaming.LoadSpecialCharacter(2, 'BGb');
      while (!Streaming.HasSpecialCharacterLoaded(1) || !Streaming.HasSpecialCharacterLoaded(2)) {
        await asyncWait(0);
      }

      await playPayphoneIntro(INTRO_CONFIG);

      stage = 0;
      targetWalk = 0;
      bodyguardStop = 0;
      womanLeave = 0;
      takeCaseStage = 0;
      charNowRun = 0;
      displayBar = 0;
      damagedFlag = 0;
      lastTargetPos = { x: 0, y: 0, z: 0 };
      $.intdistancebar_am4 = 0;

      $.sniperifle = Pickup.CreateWithAmmo(7, PickupType.Once, 10, SNIPER_POS.x, SNIPER_POS.y, SNIPER_POS.z);
      $.sniperifleblip = Blip.AddForPickup($.sniperifle);
      Text.PrintNow('ASM4_15', 5000, 2);

      Zone.SetPedInfo('TERMINL', 1, 50, 0, 0, 0, 0, 25, 0, 0, 0, 0, 10);
      Zone.SetPedInfo('TERMINL', 0, 50, 0, 0, 0, 0, 25, 0, 0, 0, 0, 10);
      setTerminalPedRoads(false);

      while (true) {
        await asyncWait(0);

        if (stage === 0 && $.sniperifle.hasBeenCollected()) {
          await runBalconyIntroCutscene();
          stage = 1;
        } else if (stage === 1 && TIMERA > 15000 && !Char.IsDead($.woman) && !Char.IsDead($.mantgt)) {
          $.woman.setObjWalkToChar($.mantgt);
          TIMERA = 0;
          stage = 2;
        } else if (stage === 2 && !Char.IsDead($.woman) && !Char.IsDead($.mantgt) && !Char.IsDead($.bodyguard1_am4)) {
          if ($.woman.isObjectivePassed() || TIMERA > 120000) {
            $.woman.setObjNoObj();
            $.mantgt.setWaitState(WaitState.False, 100);
            $.bodyguard1_am4.lookAtCharAlways($.woman);
            Game.SetCharsChatting($.woman, $.mantgt, 5000);
            TIMERA = 0;
            stage = 3;
            womanLeave = 1;
            bodyguardStop = 1;
          }
        } else if (stage === 3 && !Char.IsDead($.mantgt) && TIMERA > 4999) {
          $.mantgt.setObjGotoCoordOnFoot(-1389.7546, -859.1885);
          TIMERB = 0;
          stage = 4;
        }

        if (TIMERA > 5000) {
          if (bodyguardStop === 1 && !Char.IsDead($.bodyguard1_am4)) {
            $.bodyguard1_am4.stopLooking();
            $.bodyguard1_am4.setStayInSamePlace(false);
            bodyguardStop = 2;
          }
          if (womanLeave === 1 && !Char.IsDead($.woman)) {
            $.woman.wanderDir(-1);
            $.womanblip.remove();
            womanLeave = 2;
          }
        }

        if (stage > 3 && !Char.IsDead($.mantgt)) {
          if (targetWalk === 0) {
            $.mantgt.setObjGotoCoordOnFoot(-1392.8293, -862.1075);
            targetWalk = 1;
          } else if (targetWalk === 1 && $.mantgt.locateStoppedOnFoot2D(-1392.8293, -862.1075, 1.0, 1.0, false)) {
            $.mantgt.setWaitState(WaitState.CrossRoadLook, 1000);
            TIMERA = 0;
            targetWalk = 2;
          } else if (targetWalk === 2 && TIMERA > 1000) {
            $.mantgt.setWaitState(WaitState.False, 100);
            $.mantgt.setObjGotoCoordOnFoot(-1389.6743, -859.1384);
            targetWalk = 3;
          } else if (targetWalk === 3 && $.mantgt.locateStoppedOnFoot2D(-1389.6743, -859.1384, 1.0, 1.0, false)) {
            $.mantgt.setWaitState(WaitState.CrossRoadLook, 2000);
            TIMERA = 0;
            targetWalk = 4;
          } else if (targetWalk === 4 && TIMERA > 2000) {
            $.mantgt.setWaitState(WaitState.False, 100);
            $.mantgt.setObjGotoCoordOnFoot(-1380.3147, -850.1871);
            targetWalk = 5;
          } else if (targetWalk === 5 && $.mantgt.locateStoppedOnFoot2D(-1380.3147, -850.1871, 1.0, 1.0, false)) {
            targetWalk = 6;
          } else if (targetWalk === 6 && TIMERB > 1000) {
            $.mantgt.followPath(TARGET_DEST.x, TARGET_DEST.y, TARGET_DEST.z, 2.0, charNowRun);
            TIMERB = 0;
          }

          lastTargetPos = $.mantgt.getCoordinates();
        } else if (stage > 3 && Char.IsDead($.mantgt) && takeCaseStage === 0) {
          $.briefcase_playerhastoget = Pickup.Create(BRIEFCASE, PickupType.Once, lastTargetPos.x, lastTargetPos.y, lastTargetPos.z);
          $.briefcase_playerhastogetblip = Blip.AddForPickup($.briefcase_playerhastoget);
          Text.PrintNow('ASM4_21', 5000, 2);
          Hud.ClearCounter($.$id.intdistancebar_am4);
          $.player1.alterWantedLevel(2);
          $.player1.setMood(PlayerMood.Angry, 300000);
          Zone.SetPedInfo('TERMINL', 1, 13, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5);
          Zone.SetPedInfo('TERMINL', 0, 4, 0, 0, 0, 0, 5, 0, 0, 0, 0, 5);
          if (!Char.IsDead($.bodyguard1_am4)) {
            $.bodyguard1_am4.leaveGroup();
            $.bodyguard1_am4.setObjKillPlayerOnFoot($.player1);
          }
          stage = -1;
          takeCaseStage = 1;
        }

        if (stage > 0 && !Char.IsDead($.mantgt)) {
          playerPos = $.player1.getCoordinates();
          targetPos = $.mantgt.getCoordinates();
          dist = Math.GetDistanceBetweenCoords2D(playerPos.x, playerPos.y, targetPos.x, targetPos.z ? targetPos.y : targetPos.y);
          if (dist > 69.0) {
            dist = 70.0;
          }
          if (dist < 36.0) {
            dist = 35.0;
          }
          $.intdistancebar_am4 = Math.trunc((70.0 - dist) / 0.35);
          if (stage === 1 && displayBar === 0) {
            Hud.DisplayCounterWithString($.$id.intdistancebar_am4, CounterDisplay.Bar, 'ASM4_12');
            displayBar = 1;
          }
        }

        if (stage > 3 && !Char.IsDead($.mantgt) && charNowRun === 0) {
          if (
            $.intdistancebar_am4 > 97 ||
            ($.player1.locateAnyMeansChar3D($.mantgt, 40.0, 40.0, 20.0, false) && $.player1.isShooting())
          ) {
            Text.PrintNow('ASM4_23', 5000, 2);
            Hud.ClearCounter($.$id.intdistancebar_am4);
            if (!Char.IsDead($.bodyguard1_am4)) {
              $.bodyguard1_am4.leaveGroup();
              $.bodyguard1_am4.setObjKillPlayerOnFoot($.player1);
            }
            charNowRun = 1;
          }
        }

        if (stage > 3 && damagedFlag === 0) {
          if ($.bodyguard1_am4.hasBeenDamagedByChar($.scplayer) || $.mantgt.hasBeenDamagedByChar($.scplayer)) {
            Text.PrintNow('ASM4_23', 5000, 2);
            if (!Char.IsDead($.bodyguard1_am4)) {
              $.bodyguard1_am4.leaveGroup();
              $.bodyguard1_am4.setObjKillPlayerOnFoot($.player1);
              $.bodyguard1_am4.clearLastDamageEntity();
            }
            if (!Char.IsDead($.mantgt)) {
              $.mantgt.clearLastDamageEntity();
            }
            Hud.ClearCounter($.$id.intdistancebar_am4);
            charNowRun = 1;
            damagedFlag = 1;
          }
        }

        if (takeCaseStage === 1 && $.briefcase_playerhastoget.hasBeenCollected()) {
          Streaming.MarkModelAsNoLongerNeeded(WMORI);
          Streaming.MarkModelAsNoLongerNeeded(HFYBU);
          $.mantgt.markAsNoLongerNeeded();
          await loadModels(...CHASE_MODELS);
          $.heli_am4 = Car.Create(MAVERICK, -1369.432, -1256.7871, 17.3662);
          $.heli_am4.setHeading(308.4397);
          $.briefcase_playerhastogetblip.remove();
          Text.PrintNow('ASM4_22', 5000, 2);
          $.ammunationblip_a4 = Blip.AddForCoord(AMMU_DEST.x, AMMU_DEST.y, AMMU_DEST.z);
          chaseCars = CHASE_CAR_SPECS.map(createChaseCar);
          takeCaseStage = 2;
        } else if (takeCaseStage === 2) {
          for (i = 0; i < chaseCars.length; i++) {
            updateChaseCar(chaseCars[i], CHASE_CAR_SPECS[i]);
          }
          if (Char.IsDead($.bodyguard1_am4)) {
            $.bodyguard1_am4.markAsNoLongerNeeded();
          }
          if ($.player1.locateOnFoot3D(AMMU_DEST.x, AMMU_DEST.y, AMMU_DEST.z, 3.0, 3.0, 3.0, true)) {
            break;
          }
        }

        if ((stage > 0 || stage === -1) && Char.IsDead($.woman)) {
          Text.PrintNow('ASM4_25', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
        if (stage > 0 && stage < 4) {
          if (Char.IsDead($.mantgt)) {
            alertBodyguardAndFail('ASM4_29');
          }
          if (
            (damagedFlag === 0 && ($.bodyguard1_am4.hasBeenDamagedByChar($.scplayer) || $.mantgt.hasBeenDamagedByChar($.scplayer))) ||
            (!Char.IsDead($.mantgt) && $.player1.locateAnyMeansChar3D($.mantgt, 40.0, 40.0, 20.0, false) && $.player1.isShooting())
          ) {
            alertBodyguardAndFail('ASM4_28');
          }
          if ($.intdistancebar_am4 > 97) {
            alertBodyguardAndFail('ASM4_27');
          }
        }
        if (!Char.IsDead($.mantgt) && $.mantgt.locateAnyMeans2D(TARGET_DEST.x, TARGET_DEST.y, 5.0, 5.0, false)) {
          alertBodyguardAndFail('ASM4_26');
        }
      }

      $.flag_assin_mission4_passed = 1;
      Stat.AddNumberOfAssassinations(1);
      $.assasin_contact_blip.remove();
    },
    () => {
      let i: number;

      $.ammunationblip_a4.remove();
      $.briefcase_playerhastogetblip.remove();
      $.sniperifleblip.remove();
      $.womanblip.remove();
      $.briefcase_playerhastoget.remove();
      $.sniperifle.remove();
      releaseModels(...ALL_CLEANUP_MODELS);
      $.bodyguard1_am4.removeElegantly();
      $.mantgt.removeElegantly();
      for (i = 0; i < chaseCars.length; i++) {
        chaseCars[i].driver.removeElegantly();
        chaseCars[i].shooter.removeElegantly();
      }
      Hud.ClearCounter($.$id.intdistancebar_am4);
      Streaming.UnloadSpecialCharacter(1);
      Streaming.UnloadSpecialCharacter(2);
      Zone.SetPedInfo('TERMINL', 1, 13, 0, 0, 0, 0, 50, 0, 0, 0, 0, 20);
      Zone.SetPedInfo('TERMINL', 0, 4, 0, 0, 0, 0, 50, 0, 0, 0, 0, 10);
      setTerminalPedRoads(true);
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
