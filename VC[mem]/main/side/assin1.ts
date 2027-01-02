import {
  CounterDisplay,
  DrivingMode,
  MissionAudioSlot,
  PedType,
  PlayerMood,
  TextStyle,
} from '../../../.config/vc.enums.mts';
import { type Transform, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';
import { type PayphoneIntroConfig, playPayphoneIntro } from './assinCommon.mts';

const MISSION_MODELS: readonly number[] = [PIZZABOY, HMYRI, pizzabox, cellphone];
const DELVAN_SPAWN: Transform = { x: 121.0519, y: -1443.547, z: 9.845, heading: 150.0 };

const INTRO_CONFIG: PayphoneIntroConfig = {
  playerPos: { x: 36.8778, y: -1023.988, z: 9.4108, heading: -0.01 },
  camPos: { x: 36.868168, y: -1027.186523, z: 10.417089 },
  clearAreaPos: { x: 37.6088, y: -1023.9865, z: 9.4108 },
  clearAreaRadius: 1.0,
  extraClearPos: { x: 36.868168, y: -1027.186523, z: 10.417089 },
  clearCharsBox: {
    min: { x: 14.0, y: -1034.703, z: 5.02 },
    max: { x: 69.44, y: -1008.6639, z: 14.0 },
  },
  fadeMs: 1500,
  fadeInBeforeAudio: true,
  lines: [
    { slot: MissionAudioSlot.Slot1, audio: 'job1_1b', key: 'ASM1_D' },
    { slot: MissionAudioSlot.Slot2, audio: 'job1_1c', key: 'ASM1_C' },
    { slot: MissionAudioSlot.Slot1, audio: 'job1_1d', key: 'ASM1_B' },
  ],
};

function updateCarlVehicleState(gotOutFlag: number): number {
  if (gotOutFlag < 2) {
    if (Car.IsDead($.delvan) || $.player1.isInCar($.delvan) || $.delvan.isInWater()) {
      gotOutFlag = 2;
    }
  }

  if (gotOutFlag === 0) {
    if (!$.carlpearson.isInAnyCar()) {
      $.carlpearson.setObjEnterCarAsDriver($.delvan);
      $.carlpearson.setRunning(true);
      return 1;
    }
  } else if (gotOutFlag === 1) {
    if ($.carlpearson.isSittingInCar($.delvan)) {
      $.delvan.setCruiseSpeed(32.0);
      $.delvan.setDrivingStyle(DrivingMode.AvoidCars);
      $.delvan.wanderRandomly();
      return 0;
    }
  } else if (gotOutFlag === 2) {
    if ($.carlpearson.isOnFoot() || Car.IsDead($.delvan)) {
      $.carlpearson.setObjNoObj();
      $.carlpearson.setObjFleePlayerOnFootAlways($.player1);
      return 3;
    }
    if ($.carlpearson.isSittingInAnyCar()) {
      $.carlpearson.setObjLeaveAnyCar();
    }
  }
  return gotOutFlag;
}

export default async function () {
  await runMission(
    {
      name: 'JOB_1',
      textTable: 'ASSIN1',
      passedKey: 'JOB_1',
      reward: 500,
    },
    async () => {
      let gotOutFlag: number, pizzaThrown: number;
      let speed: number, facing: number, vx: number, vy: number;

      await loadModels(...MISSION_MODELS);
      await playPayphoneIntro(INTRO_CONFIG);

      gotOutFlag = 0;
      pizzaThrown = 0;
      $.delivery_status = 50;
      Char.SetEnterCarRangeMultiplier(3.0);

      Text.PrintNow('ASM1_7', 10000, 2);
      $.player1.setMood(PlayerMood.Angry, 350000);
      Hud.DisplayCounterWithString($.$id.delivery_status, CounterDisplay.Number, 'ASM1_6');
      World.ClearArea(DELVAN_SPAWN.x, DELVAN_SPAWN.y, DELVAN_SPAWN.z, 5.0, false);

      $.delvan = Car.Create(PIZZABOY, DELVAN_SPAWN.x, DELVAN_SPAWN.y, DELVAN_SPAWN.z);
      $.delvan.setHeading(DELVAN_SPAWN.heading);
      $.carlpearson = Char.CreateInsideCar($.delvan, PedType.CivMale, HMYRI);
      $.carlpearson.setOnlyDamagedByPlayer(true);
      $.carlpearson.addArmor(50);
      $.delvan.wanderRandomly();
      $.delvan.setCruiseSpeed(32.0);
      $.delvan.setDrivingStyle(DrivingMode.AvoidCars);
      $.delvan.setOnlyDamagedByPlayer(true);
      $.carlblip = Blip.AddForChar($.carlpearson);

      while (true) {
        await asyncWait(0);
        if (Char.IsDead($.carlpearson)) {
          break;
        }
        if ($.delivery_status === 0) {
          Hud.ClearCounter($.$id.delivery_status);
          Text.PrintNow('ASM1_5', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }

        gotOutFlag = updateCarlVehicleState(gotOutFlag);

        if (pizzaThrown === 0 && !Car.IsDead($.delvan) && $.carlpearson.isSittingInCar($.delvan)) {
          speed = $.delvan.getSpeed();
          if (speed > 10.0) {
            $.pizza_box_var_a1 = ScriptObject.CreateNoOffset(pizzabox, 0.0, 0.0, 100.0);
            $.pizza_box_var_a1.placeRelativeToCar($.delvan, 0.5, 0.0, 0.7);
            $.pizza_box_var_a1.setCollision(true);
            $.pizza_box_var_a1.setDynamic(true);
            facing = $.carlpearson.getHeading();
            vx = Math.cos((facing * Math.PI) / 180.0) * 11.0;
            vy = Math.sin((facing * Math.PI) / 180.0) * 11.0;
            $.pizza_box_var_a1.addToVelocity(vx, vy, 6.0);
            pizzaThrown = 1;
            TIMERA = 0;
          }
        } else if (pizzaThrown === 1 && TIMERA > 5000) {
          $.pizza_box_var_a1.delete();
          $.delivery_status -= 1;
          pizzaThrown = 0;
        }
      }

      $.flag_assin_mission1_passed = 1;
      Stat.AddNumberOfAssassinations(1);
      $.assasin_contact_blip.remove();
    },
    () => {
      releaseModels(...MISSION_MODELS);
      Hud.ClearCounter($.$id.delivery_status);
      $.timer_mobile_start = Clock.GetGameTimer();
      $.carlblip.remove();
    }
  );
}
