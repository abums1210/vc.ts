import { PedStat, PedType, PickupType, SwitchType, WeaponType } from '../../../.config/vc.enums.mts';
import { $ } from '../../utils';
import { type Transform, type Vec3, loadModels, locatePlayerAnyMeans, releaseModels, setFixedCamera, spawnPed, transform, vec3 } from '../../core/index.mts';

const GOLF_DETECTOR_POS: Vec3 = vec3(95.0, 267.7, 21.0);
const GOLF_CAM_1: Vec3 = vec3(99.0, 257.0, 24.4);
const GOLF_CAM_2: Vec3 = vec3(90.3, 277.6, 24.5);
const GOLF_GUARD_1: Transform = transform(91.1, 270.0, 21.8, 300.0);
const GOLF_GUARD_2: Transform = transform(95.8, 271.5, 21.8, 130.0);

const AIRPORT_GATE_1: Vec3 = vec3(-1464.1, -830.6, 13.9);
const AIRPORT_GATE_2: Vec3 = vec3(-1408.3, -831.5, 13.9);

const SLOT_PICKUP_VARS: (keyof typeof $)[] = [
  'slot1_pickup_security',
  'slot2_pickup_security',
  'slot3_pickup_security',
  'slot4_pickup_security',
  'slot5_pickup_security',
  'slot6_pickup_security',
  'slot7_pickup_security',
  'slot8_pickup_security',
  'slot9_pickup_security',
];

const SLOT_AMMO_VARS: (keyof typeof $)[] = [
  'ammo_slot_1',
  'ammo_slot_2',
  'ammo_slot_3',
  'ammo_slot_4',
  'ammo_slot_5',
  'ammo_slot_6',
  'ammo_slot_7',
  'ammo_slot_8',
  'ammo_slot_9',
];

const SLOT_MODEL_VARS: (keyof typeof $)[] = [
  'weapon_model_slot_1',
  'weapon_model_slot_2',
  'weapon_model_slot_3',
  'weapon_model_slot_4',
  'weapon_model_slot_5',
  'weapon_model_slot_6',
  'weapon_model_slot_7',
  'weapon_model_slot_8',
  'weapon_model_slot_9',
];

function stripPlayerWeapons(): void {
  let slot: number;
  let info: { weaponType: number; weaponAmmo: number; weaponModel: number };

  for (slot = 1; slot <= 9; slot++) {
    info = $.scplayer.getWeaponInSlot(slot);
    if (slot === 1) $.bollox_1 = info.weaponType;
    else if (slot === 2) $.bollox_2 = info.weaponType;
    else $.bollox_3 = info.weaponType;
    $[SLOT_AMMO_VARS[slot - 1]] = info.weaponAmmo as any;
    $[SLOT_MODEL_VARS[slot - 1]] = info.weaponModel as any;
  }

  $.player1.removeAllWeapons();

  if ($.flag_zone == 1) {
    if ($.weapon_model_slot_1 > 0) $.player1.giveWeapon($.bollox_1, $.ammo_slot_1);
    if ($.weapon_model_slot_2 > 0) $.player1.giveWeapon($.bollox_2, $.ammo_slot_2);
  }

  $.outer_switch_quickstep = 0;
  $.counter_quickstep = 0;
}

function spawnSecurityPickups(): void {
  let slot: number, startSlot: number, modelId: number, ammo: number;
  startSlot = $.flag_zone == 2 ? 1 : 3;

  for (slot = startSlot; slot <= 9; slot++) {
    modelId = $[SLOT_MODEL_VARS[slot - 1]] as number;
    ammo = $[SLOT_AMMO_VARS[slot - 1]] as number;
    if (modelId > 0) {
      ($[SLOT_PICKUP_VARS[slot - 1]] as Pickup).remove();
      $[SLOT_PICKUP_VARS[slot - 1]] = Pickup.CreateWithAmmo(
        modelId,
        PickupType.Once,
        ammo,
        $.pickup_x,
        $.pickup_y,
        $.pickup_z
      ) as any;
    }
  }
}

function cleanupSecurityZone(): void {
  if ($.flag_cam_switch > 0) {
    Camera.RestoreJumpcut();
  }
  Camera.SwitchSecurity(false);
  $.flag_player_on_bike = 0;
  $.flag_player_been_frisked = 0;
}

function attackPlayerWithGuard(guard: Char, armedVar: keyof typeof $, requireModelCheck: boolean): void {
  if (Char.IsDead(guard) || !$.player1.isPlaying()) {
    return;
  }
  guard.setObjKillPlayerAnyMeans($.player1);
  if ($[armedVar] == 0 && (!requireModelCheck || Streaming.HasModelLoaded(nitestick))) {
    guard.giveWeapon(WeaponType.NightStick, 0);
    $[armedVar] = 1 as any;
  }
}

function alertBothGuards(): void {
  attackPlayerWithGuard($.security_bloke1, 'flag_1_tooled', true);
  attackPlayerWithGuard($.security_bloke2, 'flag_2_tooled', false);
}

function restoreGolfCamIfNeeded(): void {
  if ($.flag_cam_switch == 0) {
    return;
  }
  $.player_heading = $.player1.getHeading();
  Camera.RestoreJumpcut();
  Camera.SwitchSecurity(false);
  if (
    ($.flag_cam_switch == 1 && $.player_heading > 155.0 && $.player_heading < 245.0) ||
    ($.flag_cam_switch == 2 && ($.player_heading > 290.0 || $.player_heading < 110.0))
  ) {
    Camera.SetInFrontOfPlayer();
  }
  $.flag_cam_switch = 0;
}

async function handleGolfSecurity(): Promise<void> {
  let pos: { x: number; y: number; z: number }, modelWasLoaded: boolean;

  $.flag_zone = 1;
  $.metal_detector_x = GOLF_DETECTOR_POS.x;
  $.metal_detector_y = GOLF_DETECTOR_POS.y;
  $.metal_detector_z = GOLF_DETECTOR_POS.z;
  $.pickup_x = GOLF_DETECTOR_POS.x;
  $.pickup_y = GOLF_DETECTOR_POS.y;
  $.pickup_z = GOLF_DETECTOR_POS.z + 1.0;

  if (locatePlayerAnyMeans($.player1, GOLF_DETECTOR_POS, vec3(8.0, 8.0, 3.0))) {
    pos = $.player1.getCoordinates();
    if ($.flag_cam_switch == 0) {
      if (pos.y < GOLF_DETECTOR_POS.y) {
        setFixedCamera(GOLF_CAM_1, GOLF_DETECTOR_POS, SwitchType.JumpCut);
        Camera.SwitchSecurity(true);
        $.flag_cam_switch = 1;
      } else if (pos.y > GOLF_DETECTOR_POS.y) {
        setFixedCamera(GOLF_CAM_2, GOLF_DETECTOR_POS, SwitchType.JumpCut);
        Camera.SwitchSecurity(true);
        $.flag_cam_switch = 2;
      }
    }

    if (locatePlayerAnyMeans($.player1, GOLF_DETECTOR_POS, vec3(1.0, 1.0, 1.5))) {
      stripPlayerWeapons();
      spawnSecurityPickups();
      if ($.player1.isPlaying() && $.player1.isOnAnyBike()) {
        $.flag_player_on_bike = 1;
      }
    }
  } else {
    restoreGolfCamIfNeeded();
  }

  if ($.flag_goons_created == 1) {
    if (!Char.IsDead($.security_bloke1)) {
      if (!$.security_bloke1.isHealthGreater(90)) alertBothGuards();
    } else {
      $.security_bloke1.markAsNoLongerNeeded();
      attackPlayerWithGuard($.security_bloke2, 'flag_2_tooled', false);
    }

    if (!Char.IsDead($.security_bloke2)) {
      if (!$.security_bloke2.isHealthGreater(90)) alertBothGuards();
    } else {
      $.security_bloke2.markAsNoLongerNeeded();
      attackPlayerWithGuard($.security_bloke1, 'flag_1_tooled', true);
    }

    if ($.flag_player_on_bike == 1) {
      alertBothGuards();
    }
  }

  if ($.flag_goons_created == 0) {
    $.ground_z = World.GetGroundZFor3DCoord(GOLF_GUARD_1.x, GOLF_GUARD_1.y, 50.0);
    if ($.ground_z != 0.0) {
      modelWasLoaded = Streaming.HasModelLoaded(GDa);
      if (!modelWasLoaded) {
        await loadModels(GDa);
      }
      $.security_bloke1 = spawnPed(PedType.CivMale, GDa, GOLF_GUARD_1);
      $.security_bloke1.setPersonality(PedStat.ToughGuy);
      $.security_bloke1.setIdle();
      $.security_bloke2 = spawnPed(PedType.CivMale, GDa, GOLF_GUARD_2);
      $.security_bloke2.setPersonality(PedStat.ToughGuy);
      $.security_bloke2.setIdle();
      if (!modelWasLoaded) {
        releaseModels(GDa);
      }
      $.flag_goons_created = 1;
    }
  }
}

function handleAirportGate(gatePos: Vec3, gateNum: number, prevGateNum: number): void {
  $.metal_detector_x = gatePos.x;
  $.metal_detector_y = gatePos.y;
  $.metal_detector_z = gatePos.z;
  $.pickup_x = gatePos.x;
  $.pickup_y = gatePos.y;
  $.pickup_z = gatePos.z + 1.0;

  if (locatePlayerAnyMeans($.player1, gatePos, vec3(1.0, 1.0, 1.5))) {
    if ($.flag_gate == prevGateNum) {
      $.outer_switch_quickstep = 0;
    }
    $.flag_gate = gateNum;
    stripPlayerWeapons();
    spawnSecurityPickups();
    if ($.player1.isPlaying() && $.player1.isOnAnyBike()) {
      $.flag_player_on_bike = 1;
    }
  }
}

async function runSecurityLoop(): Promise<void> {
  while (true) {
    await asyncWait(0);
    ++$.sec_counter;

    if (!$.player1.isPlaying()) {
      cleanupSecurityZone();
      if ($.sec_counter > 1) $.sec_counter = 0;
      continue;
    }

    $.var_rampage_check = KillFrenzy.ReadStatus();
    if ($.var_rampage_check != 1) {
      if ($.sec_counter == 1) {
        if ($.player1.isInZone('GOLFC')) {
          await handleGolfSecurity();
        } else {
          if ($.flag_zone == 1) {
            if ($.flag_goons_created == 1) {
              if (!Char.IsDead($.security_bloke1)) $.security_bloke1.markAsNoLongerNeeded();
              if (!Char.IsDead($.security_bloke2)) $.security_bloke2.markAsNoLongerNeeded();
              $.flag_goons_created = 0;
              $.flag_1_tooled = 0;
              $.flag_2_tooled = 0;
            }
            cleanupSecurityZone();
            $.flag_zone = 0;
          }
          $.outer_switch_quickstep = 0;
        }
      } else if ($.sec_counter == 2) {
        if ($.player1.isInZone('A_PORT')) {
          $.flag_zone = 2;
          handleAirportGate(AIRPORT_GATE_1, 1, 2);
          handleAirportGate(AIRPORT_GATE_2, 2, 1);
          if ($.flag_player_on_bike == 1) {
            Game.SetThreatForPedType(PedType.Gang5, 1);
          }
        } else {
          if ($.flag_zone == 2) {
            cleanupSecurityZone();
            Game.ClearThreatForPedType(PedType.Gang5, 1);
            $.flag_player_on_bike = 0;
            $.theta_security = 0.0;
            $.flag_gate = 0;
            $.flag_zone = 0;
          }
          $.outer_switch_quickstep = 0;
        }
      }
    }

    // Police HQ restricted area
    if (ONMISSION == 0 && $.player1.isInZone('BEACH2') && $.flag_player_in_cop_shop == 1) {
      if (!$.player1.isWearing('player6') && !locatePlayerAnyMeans($.player1, vec3(392.0, -478.5, 12.4), vec3(5.0, 5.0, 5.0))) {
        $.player1.alterWantedLevelNoDrop(2);
      }
    }

    // Golf course road nodes
    if ($.player1.isInInfoZone('GOLF1') || $.player1.isInInfoZone('GOLF2')) {
      if ($.flag_golf_course_nodes == 0) {
        Path.SwitchRoadsOn(-291.0, -287.0, 0.0, 208.0, 648.0, 35.0);
        Path.SwitchRoadsOn(-283.0, 372.0, 0.0, -137.0, 608.0, 35.0);
        if ($.flag_baron_mission2_passed == 0) {
          Path.SwitchRoadsOff(189.8, 230.3, 0.0, 248.0, 258.5, 30.0);
          Path.SwitchRoadsOff(-38.0, 84.3, 0.0, -102.3, 95.1, 30.0);
        }
        $.flag_golf_course_nodes = 1;
      }
    } else if ($.flag_golf_course_nodes == 1) {
      Path.SwitchRoadsOff(-291.0, -287.0, 0.0, 208.0, 648.0, 35.0);
      Path.SwitchRoadsOff(-283.0, 372.0, 0.0, -137.0, 608.0, 35.0);
      $.flag_golf_course_nodes = 0;
    }

    if ($.sec_counter > 1) {
      $.sec_counter = 0;
    }
  }
}

export async function startSecurity(): Promise<void> {
  $.flag_create_doorman = 0;
  return await runSecurityLoop();
}
