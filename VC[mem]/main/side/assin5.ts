import {
  CameraMode,
  Fade,
  MissionAudioSlot,
  PedStat,
  PedType,
  PickupType,
  SwitchType,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type Transform, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $ } from '../../utils';
import { type PayphoneIntroConfig, playPayphoneIntro } from './assinCommon.mts';

type GoonBehavior = 'crouch' | 'startCrouch' | 'accuracyOnly' | 'passive';
type RushAction = 'rush' | 'accuracy90' | 'accuracy95';

interface CompoundGoonSpec {
  spawn: Transform;
  model: number;
  behavior: GoonBehavior;
  stayInPlace: boolean;
  accuracy?: number;
  crouchRadius?: number;
  getupMs?: number;
  rushRadius?: number;
  rushAction?: RushAction;
  requireShooting?: boolean;
  checkHeavyWeapons?: boolean;
  markDead?: boolean;
}

interface CompoundGoonState {
  ped: Char;
  started: boolean;
  rushed: boolean;
  crouchTimerInit: number;
}

const MISSION_MODELS: readonly number[] = [SGa, SGb, mp5lng, cellphone, ADMIRAL, pony, MAVERICK, barrel4];
const CLEANUP_MODELS: readonly number[] = [SGa, SGb, mp5lng, ADMIRAL, pony, MAVERICK, barrel4];

const COMPOUND_GOONS: readonly CompoundGoonSpec[] = [
  { spawn: { x: -939.6057, y: -512.2731, z: 9.9113, heading: 90.5315 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 2500, rushRadius: 5, rushAction: 'rush', checkHeavyWeapons: true, markDead: true },
  { spawn: { x: -939.5907, y: -516.5395, z: 9.9532, heading: 90.1574 }, model: SPECIAL02, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 2000, rushRadius: 5, rushAction: 'rush', markDead: true },
  { spawn: { x: -905.3917, y: -512.3774, z: 16.9633, heading: 119.0373 }, model: SPECIAL02, behavior: 'accuracyOnly', stayInPlace: false, rushRadius: 30, rushAction: 'accuracy95', requireShooting: true, checkHeavyWeapons: true },
  { spawn: { x: -900.4265, y: -545.6013, z: 21.4256, heading: 81.1633 }, model: SPECIAL01, behavior: 'passive', stayInPlace: false },
  { spawn: { x: -919.222, y: -544.302, z: 10.49, heading: 8.948461 }, model: SPECIAL02, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 2500, rushRadius: 7, rushAction: 'rush', markDead: true },
  { spawn: { x: -910.9335, y: -549.9265, z: 10.5692, heading: 357.5166 }, model: SPECIAL02, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 3500, rushRadius: 7, rushAction: 'rush', requireShooting: true, checkHeavyWeapons: true, markDead: true },
  { spawn: { x: -919.4705, y: -564.1069, z: 10.1924, heading: 11.053 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 2500, rushRadius: 7, rushAction: 'accuracy90', checkHeavyWeapons: true, markDead: true },
  { spawn: { x: -907.8641, y: -562.6886, z: 10.3168, heading: 354.8635 }, model: SPECIAL02, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 3500, rushRadius: 10, rushAction: 'rush' },
  { spawn: { x: -898.9297, y: -605.6819, z: 11.8547, heading: 182.2136 }, model: SPECIAL02, behavior: 'startCrouch', stayInPlace: true, rushRadius: 5 },
  { spawn: { x: -909.2119, y: -602.8759, z: 9.5246, heading: 12.6305 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 3000, rushRadius: 10, rushAction: 'rush', requireShooting: true, markDead: true },
  { spawn: { x: -916.5301, y: -562.2043, z: 12.0173, heading: 137.803 }, model: SPECIAL01, behavior: 'startCrouch', stayInPlace: true, rushRadius: 5, markDead: true },
  { spawn: { x: -881.8743, y: -584.6597, z: 18.6255, heading: 192.3254 }, model: SPECIAL02, behavior: 'passive', stayInPlace: false },
  { spawn: { x: -931.1354, y: -585.5306, z: 9.1849, heading: 18.2377 }, model: SPECIAL01, behavior: 'accuracyOnly', stayInPlace: false, rushRadius: 20, rushAction: 'accuracy90', requireShooting: true, checkHeavyWeapons: true },
  { spawn: { x: -925.1932, y: -615.1325, z: 12.7716, heading: 18.3567 }, model: SPECIAL02, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 2000, rushRadius: 10, rushAction: 'rush', requireShooting: true, markDead: true },
  { spawn: { x: -929.0777, y: -614.6532, z: 14.9469, heading: 17.6835 }, model: SPECIAL02, behavior: 'crouch', stayInPlace: false, crouchRadius: 5, getupMs: 4000, rushRadius: 10, rushAction: 'accuracy90', requireShooting: true, checkHeavyWeapons: true, markDead: true },
  { spawn: { x: -927.3255, y: -620.7064, z: 14.9642, heading: 1.3416 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 3500, rushRadius: 7, rushAction: 'accuracy90', requireShooting: true, checkHeavyWeapons: true, markDead: true },
  { spawn: { x: -897.9171, y: -632.6987, z: 15.5191, heading: 102.1576 }, model: SPECIAL02, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 4000, rushRadius: 10, rushAction: 'accuracy90', requireShooting: true, checkHeavyWeapons: true, markDead: true },
  { spawn: { x: -878.5259, y: -624.2981, z: 14.7945, heading: 346.1281 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 4000, rushRadius: 10, rushAction: 'rush' },
  { spawn: { x: -867.262, y: -608.2192, z: 23.1638, heading: 138.8068 }, model: SPECIAL02, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 3000, rushRadius: 10, rushAction: 'rush' },
  { spawn: { x: -874.3932, y: -605.0528, z: 14.7369, heading: 101.475 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 2000, rushRadius: 2, rushAction: 'rush', requireShooting: true, checkHeavyWeapons: true },
  { spawn: { x: -924.4441, y: -575.0138, z: 9.2581, heading: 1.4189 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 3000, rushRadius: 3, rushAction: 'rush' },
  { spawn: { x: -867.9724, y: -601.2151, z: 23.1638, heading: 127.6761 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 2000, rushRadius: 10, rushAction: 'rush', requireShooting: true, checkHeavyWeapons: true },
  { spawn: { x: -896.634, y: -565.709, z: 12.025, heading: 37.43 }, model: SPECIAL02, behavior: 'crouch', stayInPlace: true, accuracy: 90, crouchRadius: 5, getupMs: 2500, rushRadius: 5, rushAction: 'accuracy90', requireShooting: true, checkHeavyWeapons: true },
  { spawn: { x: -878.1485, y: -571.4688, z: 18.6207, heading: 138.079 }, model: SPECIAL02, behavior: 'crouch', stayInPlace: true, crouchRadius: 5, getupMs: 4000, rushRadius: 7, rushAction: 'rush' },
  { spawn: { x: -892.1982, y: -552.9963, z: 23.8094, heading: 190.8916 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 3, getupMs: 3000, rushRadius: 3, rushAction: 'rush' },
  { spawn: { x: -929.842, y: -637.3516, z: 14.9582, heading: 10.5009 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 3, getupMs: 3000, rushRadius: 3, rushAction: 'accuracy95', requireShooting: true, checkHeavyWeapons: true },
  { spawn: { x: -914.1021, y: -530.2435, z: 10.1809, heading: 45.0281 }, model: SPECIAL01, behavior: 'crouch', stayInPlace: true, crouchRadius: 3, getupMs: 3000, rushRadius: 3, rushAction: 'rush' },
];

const DEAL_GOON_SPECS: readonly { pedType: PedType; model: number; spawn: Transform }[] = [
  { pedType: PedType.Special, model: SPECIAL01, spawn: { x: -888.0087, y: -516.6854, z: 28.1699, heading: 112.8337 } },
  { pedType: PedType.Special, model: SPECIAL02, spawn: { x: -886.0616, y: -514.7507, z: 28.1699, heading: 105.293 } },
  { pedType: PedType.Special, model: SPECIAL01, spawn: { x: -886.1217, y: -518.1573, z: 28.16999, heading: 104.0362 } },
  { pedType: PedType.CivMale, model: SGa, spawn: { x: -893.7256, y: -517.13, z: 28.1754, heading: 279.891 } },
  { pedType: PedType.CivMale, model: SGb, spawn: { x: -894.7341, y: -515.9601, z: 28.1754, heading: 285.984 } },
];

const INTRO_CONFIG: PayphoneIntroConfig = {
  playerPos: { x: -977.4625, y: -530.668, z: 9.9113, heading: 284.6051 },
  camPos: { x: -981.493103, y: -531.183716, z: 11.496208 },
  clearAreaPos: { x: -977.4625, y: -530.668, z: 9.9113 },
  clearAreaRadius: 4.0,
  extraClearPos: { x: -989.81897, y: -524.6922, z: 11.399216 },
  clearCharsBox: {
    min: { x: -1475.2427, y: -832.872, z: 10.164 },
    max: { x: -1489.9095, y: 819.0943, z: 18.669 },
  },
  fadeMs: 500,
  fadeOutMs: 1000,
  fadeInBeforeAudio: false,
  skipEndFadeIn: true,
  onBeforeAudioLoad: async () => {
    while (!$.ice_gate.slide(-973.664, -516.25, 10.092, 0.0, 0.1, 0.0, false)) {
      await asyncWait(0);
    }
  },
  lines: [
    { slot: MissionAudioSlot.Slot1, audio: 'job5_1', key: 'ASM5_A' },
    { slot: MissionAudioSlot.Slot2, audio: 'job5_2', key: 'ASM5_B' },
    {
      slot: MissionAudioSlot.Slot1,
      audio: 'job5_3',
      key: 'ASM5_C',
      onBeforePlay: () => {
        Camera.SetFixedPosition(-988.175354, -532.674316, 11.893312, 0.0, 0.0, 0.0);
        Camera.PointAtPoint(-987.38794, -532.058655, 11.845509, SwitchType.JumpCut);
      },
    },
  ],
};

function setupMp5Goon(ped: Char, stayInPlace: boolean, accuracy?: number): void {
  ped.giveWeapon(WeaponType.Mp5, 300000);
  ped.clearThreatSearch();
  ped.setThreatSearch(1);
  ped.setPersonality(PedStat.ToughGuy);
  ped.setOnlyDamagedByPlayer(true);
  if (stayInPlace) {
    ped.setStayInSamePlace(true);
  }
  if (accuracy !== undefined) {
    ped.setAccuracy(accuracy);
  }
}

function isUsingHeavyWeapon(): boolean {
  return (
    $.player1.isCurrentWeapon(WeaponType.RocketLauncher) ||
    $.player1.isCurrentWeapon(WeaponType.Sniper) ||
    $.player1.isCurrentWeapon(WeaponType.Laserscope)
  );
}

function updateCompoundGoon(state: CompoundGoonState, spec: CompoundGoonSpec, gameTimer: number): void {
  let nearRush: boolean, triggerRush: boolean;
  let crouchRad: number, rushRad: number;

  if (Char.IsDead(state.ped)) {
    if (spec.markDead) {
      state.ped.markAsNoLongerNeeded();
    }
    return;
  }

  if (spec.behavior === 'passive') {
    return;
  }

  if (spec.behavior === 'accuracyOnly') {
    if (!state.rushed && state.ped.isOnScreen() && $.player1.isShooting()) {
      rushRad = spec.rushRadius ?? 20;
      if ($.player1.locateAnyMeansChar2D(state.ped, rushRad, rushRad, false) || (spec.checkHeavyWeapons && isUsingHeavyWeapon())) {
        state.ped.setAccuracy(spec.rushAction === 'accuracy95' ? 95 : 90);
        state.rushed = true;
      }
    }
    return;
  }

  if (!state.started) {
    state.ped.setObjKillPlayerOnFoot($.player1);
    if (spec.behavior === 'startCrouch') {
      state.ped.setCrouch(true, 800000);
    }
    state.started = true;
  }

  if (spec.behavior === 'crouch' && !state.rushed) {
    crouchRad = spec.crouchRadius ?? 5;
    if ($.player1.isShooting()) {
      if (!$.player1.locateAnyMeansChar2D(state.ped, crouchRad, crouchRad, false)) {
        state.crouchTimerInit = gameTimer;
        state.ped.setCrouch(true, 300000);
      }
    } else if (gameTimer - state.crouchTimerInit > (spec.getupMs ?? 2500)) {
      state.ped.setCrouch(false, 100);
    }
  }

  if (!state.rushed) {
    rushRad = spec.rushRadius ?? 5;
    nearRush = $.player1.locateAnyMeansChar2D(state.ped, rushRad, rushRad, false);
    if (spec.requireShooting) {
      triggerRush = $.player1.isShooting() && (nearRush || Boolean(spec.checkHeavyWeapons && isUsingHeavyWeapon()));
    } else {
      triggerRush = nearRush || Boolean(spec.checkHeavyWeapons && isUsingHeavyWeapon());
    }

    if (triggerRush) {
      if (spec.rushAction === 'accuracy90') {
        state.ped.setAccuracy(90);
      } else if (spec.rushAction === 'accuracy95') {
        state.ped.setAccuracy(95);
      } else {
        state.ped.setCrouch(false, 100);
        state.ped.setStayInSamePlace(false);
        state.ped.setObjKillPlayerOnFoot($.player1);
      }
      state.rushed = true;
    }
  }
}

export default async function () {
  let missionPassed: boolean;
  let dealGoons: Char[];
  let vanGoons: Char[];
  let compoundStates: CompoundGoonState[];

  missionPassed = false;
  dealGoons = [];
  vanGoons = [];
  compoundStates = [];

  await runMission(
    {
      name: 'JOB_5',
      textTable: 'ASSIN5',
      passedKey: 'JOB_5',
      reward: 16000,
    },
    async () => {
      let i: number, gameTimer: number;
      let vanExited: boolean, roofPrinted: boolean, gotBriefcase: boolean;
      let ped: Char;

      await loadModels(...MISSION_MODELS);
      Streaming.LoadSpecialCharacter(1, 'BGa');
      Streaming.LoadSpecialCharacter(2, 'BGb');
      while (!Streaming.HasSpecialCharacterLoaded(1) || !Streaming.HasSpecialCharacterLoaded(2)) {
        await asyncWait(0);
      }

      await playPayphoneIntro(INTRO_CONFIG);

      Char.SetThreatReactionRangeMultiplier(2.0);
      Game.SetWantedMultiplier(0.1);

      for (i = 0; i < DEAL_GOON_SPECS.length; i++) {
        ped = Char.Create(
          DEAL_GOON_SPECS[i].pedType,
          DEAL_GOON_SPECS[i].model,
          DEAL_GOON_SPECS[i].spawn.x,
          DEAL_GOON_SPECS[i].spawn.y,
          DEAL_GOON_SPECS[i].spawn.z
        );
        ped.setHeading(DEAL_GOON_SPECS[i].spawn.heading);
        setupMp5Goon(ped, false);
        dealGoons.push(ped);
      }
      Game.SetCharsChatting(dealGoons[3], dealGoons[0], 800000);

      $.barrel3_a5 = ScriptObject.Create(barrel4, -927.3963, -528.213, 10.134);
      $.barrel3_a5.makeTargetable();
      $.barrel4_a5 = ScriptObject.Create(barrel4, -904.3218, -566.7883, 9.7807);

      $.helicopter_a5 = Car.Create(MAVERICK, -870.6392, -516.396, 28.1699);
      $.helicopter_a5.changeColor(7, 1);
      $.helicopter_a5.setHeading(183.0478);
      $.helicopter_a5.setIdle();

      $.car1_a5 = Car.Create(ADMIRAL, -941.5502, -513.9277, 9.9197);
      $.car1_a5.changeColor(0, 0);
      $.car1_a5.setIdle();
      $.car1_a5.setHeading(5.3408);

      $.car3_a5 = Car.Create(pony, -925.0329, -530.9766, 10.1511);
      $.car3_a5.changeColor(0, 0);
      $.car3_a5.setHeading(100.691);
      $.car3_a5.setOnlyDamagedByPlayer(true);

      vanGoons = [
        Char.CreateInsideCar($.car3_a5, PedType.Special, SPECIAL01),
        Char.CreateAsPassenger($.car3_a5, PedType.Special, SPECIAL02, 0),
        Char.CreateAsPassenger($.car3_a5, PedType.Special, SPECIAL01, 1),
        Char.CreateAsPassenger($.car3_a5, PedType.Special, SPECIAL01, 2),
      ];
      for (i = 0; i < vanGoons.length; i++) {
        setupMp5Goon(vanGoons[i], false, 10);
      }
      $.car3_a5.setIdle();

      $.car2_a5 = Car.Create(ADMIRAL, -923.2911, -534.3985, 10.1921);
      $.car2_a5.setHeading(95.827);
      $.car2_a5.changeColor(0, 0);
      $.car2_a5.setOnlyDamagedByPlayer(true);

      compoundStates = COMPOUND_GOONS.map((spec) => {
        ped = Char.Create(PedType.Special, spec.model, spec.spawn.x, spec.spawn.y, spec.spawn.z);
        ped.setHeading(spec.spawn.heading);
        setupMp5Goon(ped, spec.stayInPlace, spec.accuracy);
        return { ped, started: false, rushed: false, crouchTimerInit: 0 };
      });

      Camera.DoFade(500, Fade.In);
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }

      $.bodyarmour_am5 = Pickup.Create(bodyarmour, PickupType.Once, -883.108, -615.856, 11.134);
      $.health_am5 = Pickup.Create(health, PickupType.Once, -867.2684, -615.3924, 15.7369);
      $.briefcase_am5 = Pickup.Create(briefcase, PickupType.Once, -891.4261, -516.9407, 29.1699);
      $.briefcase_am5blip = Blip.AddForPickup($.briefcase_am5);
      $.m4_a5 = Pickup.CreateWithAmmo(M4, PickupType.Once, 130, -973.5544, -518.9319, 10.926);
      $.sg_a5 = Pickup.CreateWithAmmo(shotgspa, PickupType.Once, 50, -898.9763, -549.0946, 22.432);
      Text.PrintNow('ASM5_1', 7000, 2);

      vanExited = false;
      roofPrinted = false;
      gotBriefcase = false;

      while (true) {
        await asyncWait(0);
        gameTimer = Clock.GetGameTimer();

        if (!vanExited && !Car.IsDead($.car2_a5) && !Car.IsDead($.car3_a5)) {
          if (
            $.player1.locateAnyMeans2D(-914.0022, -533.3141, 12.0, 12.0, false) ||
            $.car2_a5.getHealth() < 990 ||
            $.car3_a5.getHealth() < 990
          ) {
            for (i = 0; i < vanGoons.length; i++) {
              if (!Char.IsDead(vanGoons[i])) {
                vanGoons[i].setObjKillPlayerOnFoot($.player1);
              }
            }
            $.car2_a5.setOnlyDamagedByPlayer(false);
            $.car3_a5.setOnlyDamagedByPlayer(false);
            vanExited = true;
          }
        }

        for (i = 0; i < compoundStates.length; i++) {
          updateCompoundGoon(compoundStates[i], COMPOUND_GOONS[i], gameTimer);
        }

        for (i = 0; i < vanGoons.length; i++) {
          if (Char.IsDead(vanGoons[i])) {
            vanGoons[i].markAsNoLongerNeeded();
          }
        }
        if (Car.IsDead($.car3_a5)) {
          $.car3_a5.markAsNoLongerNeeded();
          Streaming.MarkModelAsNoLongerNeeded(pony);
        }
        if (Car.IsDead($.car1_a5)) {
          $.car1_a5.markAsNoLongerNeeded();
        }
        if (Car.IsDead($.car2_a5)) {
          $.car2_a5.markAsNoLongerNeeded();
        }

        if (!roofPrinted && $.player1.isInArea2D(-896.5784, -551.9854, -879.3575, -504.746, false)) {
          Text.PrintNow('ASM5_2', 7000, 2);
          roofPrinted = true;
        }

        if (!gotBriefcase && $.briefcase_am5.hasBeenCollected()) {
          $.briefcase_am5blip.remove();
          Text.PrintNow('ASM5_3', 7000, 2);
          $.goto_am5blip = Blip.AddForCoord(-1368.395, -1255.998, 17.2);
          gotBriefcase = true;
        }
        if (gotBriefcase && $.player1.locateAnyMeans3D(-1368.395, -1255.998, 17.2, 5.0, 5.0, 4.0, true)) {
          $.goto_am5blip.remove();
          break;
        }
      }

      missionPassed = true;
      $.flag_assin_mission5_passed = 1;
      $.ice_gate.markAsNoLongerNeeded();
      Stat.AddNumberOfAssassinations(1);
      $.assasin_contact_blip.remove();
    },
    async () => {
      let i: number;

      if (!missionPassed) {
        while (!$.ice_gate.slide(-973.664, -519.65, 10.092, 0.0, 1.0, 0.0, false)) {
          await asyncWait(0);
        }
      }

      $.bodyarmour_am5.remove();
      $.m4_a5.remove();
      $.sg_a5.remove();
      $.health_am5.remove();
      $.briefcase_am5.remove();
      $.briefcase_am5blip.remove();
      $.goto_am5blip.remove();

      releaseModels(...CLEANUP_MODELS);
      Streaming.UnloadSpecialCharacter(1);
      Streaming.UnloadSpecialCharacter(2);

      for (i = 0; i < vanGoons.length; i++) {
        vanGoons[i].removeElegantly();
      }
      for (i = 0; i < compoundStates.length; i++) {
        compoundStates[i].ped.removeElegantly();
      }

      $.barrel3_a5.delete();
      $.barrel4_a5.delete();
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
