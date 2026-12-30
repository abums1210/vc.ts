import {
  Interior,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  ScriptSound,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  clearMissionAudio,
  loadMissionAudio,
  loadModels,
  loadSpecialChars,
  releaseModels,
  runCutscene,
  runMission,
  setFixedCamera,
  type Transform,
  unloadSpecialChars,
  type Vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface AngledArea {
  x1: number;
  y1: number;
  z1: number;
  x2: number;
  y2: number;
  z2: number;
  width: number;
}

interface StationCopSpec {
  pos: Vec3;
  heading: number;
  stayInPlace: boolean;
  initWait?: WaitState;
  idleWait?: WaitState;
  clearWaitOnAlert?: boolean;
  guardSpot?: boolean;
  isDuckingCop: boolean;
  duckCooldown?: number;
  areaGroup?: 'lobby' | 'upstairs' | 'cells';
}

interface StationCopState {
  spec: StationCopSpec;
  ped: Char;
  dead: boolean;
  sitting: boolean;
  gotGun: boolean;
  ducking: boolean;
  duckTimer: number;
  shootTimer: number;
  startShootTimer: boolean;
  gunTimer: number;
  startGunTimer: boolean;
  timesDoneGun: number;
}

interface AlarmCopSlot {
  ped: Char | null;
  state: number;
}

const DROPOFF: Transform = { x: 512.591, y: -74.900, z: 9.573, heading: 189.24 };

const LOBBY_AREAS: AngledArea[] = [
  { x1: 393.174, y1: -470.686, z1: 10.0, x2: 386.992, y2: -478.052, z2: 15.0, width: 8.2 },
  { x1: 389.12, y1: -478.56, z1: 10.34, x2: 379.5, y2: -489.4, z2: 14.0, width: 4.0 },
  { x1: 397.983, y1: -479.156, z1: 10.0, x2: 394.546, y2: -483.252, z2: 15.0, width: 3.3 },
  { x1: 401.651, y1: -480.614, z1: 10.0, x2: 397.416, y2: -485.66, z2: 15.0, width: 9.4 },
  { x1: 407.682, y1: -480.576, z1: 10.0, x2: 405.289, y2: -483.392, z2: 15.0, width: 4.8 },
];

const RESTRICTED_AREAS: AngledArea[] = [
  { x1: 387.811, y1: -486.137, z1: 10.0, x2: 386.424, y2: -487.79, z2: 15.0, width: 4.2 },
  { x1: 393.073, y1: -495.966, z1: 8.0, x2: 390.441, y2: -499.103, z2: 15.0, width: 2.2 },
  { x1: 378.554, y1: -485.414, z1: 11.0, x2: 377.167, y2: -487.068, z2: 15.0, width: 4.2 },
  { x1: 395.032, y1: -484.093, z1: 8.0, x2: 388.44, y2: -491.948, z2: 15.0, width: 11.6 },
  { x1: 396.233, y1: -504.359, z1: 7.0, x2: 386.533, y2: -496.22, z2: 15.0, width: 12.7 },
  { x1: 368.888, y1: -465.922, z1: 11.0, x2: 353.713, y2: -484.155, z2: 20.0, width: 19.8 },
];

const UPSTAIRS_AREAS: AngledArea[] = [
  { x1: 368.888, y1: -465.922, z1: 11.0, x2: 353.713, y2: -484.155, z2: 20.0, width: 19.8 },
  { x1: 378.554, y1: -485.414, z1: 11.0, x2: 377.167, y2: -487.068, z2: 15.0, width: 4.2 },
];

const CELLS_AREAS: AngledArea[] = [
  { x1: 387.811, y1: -486.137, z1: 10.0, x2: 386.424, y2: -487.79, z2: 15.0, width: 4.2 },
  { x1: 395.032, y1: -484.093, z1: 8.0, x2: 388.44, y2: -491.948, z2: 15.0, width: 11.6 },
  { x1: 396.233, y1: -504.359, z1: 7.0, x2: 386.533, y2: -496.22, z2: 15.0, width: 12.7 },
  { x1: 393.073, y1: -495.966, z1: 8.0, x2: 390.441, y2: -499.103, z2: 15.0, width: 2.2 },
  { x1: 389.12, y1: -478.56, z1: 10.34, x2: 379.5, y2: -489.4, z2: 14.0, width: 4.0 },
];

const STATION_COP_SPECS: StationCopSpec[] = [
  { pos: { x: 388.3, y: -473.9, z: 11.34 }, heading: 217.58, stayInPlace: true, guardSpot: true, isDuckingCop: true, duckCooldown: 100, areaGroup: 'lobby' },
  { pos: { x: 387.58, y: -471.051, z: 11.35 }, heading: 352.371, stayInPlace: true, initWait: WaitState.SitDown, idleWait: WaitState.SitIdle, isDuckingCop: true, duckCooldown: 100, areaGroup: 'lobby' },
  { pos: { x: 384.196, y: -472.554, z: 11.35 }, heading: 105.497, stayInPlace: true, initWait: WaitState.SitDown, idleWait: WaitState.SitIdle, isDuckingCop: true, duckCooldown: 50, areaGroup: 'lobby' },
  { pos: { x: 363.709, y: -475.485, z: 12.83 }, heading: 11.32, stayInPlace: true, initWait: WaitState.SitDown, idleWait: WaitState.SitIdle, isDuckingCop: true, duckCooldown: 80, areaGroup: 'upstairs' },
  { pos: { x: 362.483, y: -485.782, z: 12.83 }, heading: 137.47, stayInPlace: true, initWait: WaitState.PlayAnimChat, isDuckingCop: false },
  { pos: { x: 400.053, y: -493.559, z: 9.87 }, heading: 326.965, stayInPlace: true, initWait: WaitState.SitDown, idleWait: WaitState.SitIdle, isDuckingCop: true, duckCooldown: 80, areaGroup: 'cells' },
  { pos: { x: 371.0, y: -482.2, z: 12.8 }, heading: 47.54, stayInPlace: false, initWait: WaitState.UseAtm, idleWait: WaitState.UseAtm, clearWaitOnAlert: true, isDuckingCop: false },
  { pos: { x: 360.686, y: -487.4, z: 12.8 }, heading: 289.756, stayInPlace: true, initWait: WaitState.SitDown, idleWait: WaitState.SitIdle, isDuckingCop: false },
  { pos: { x: 369.358, y: -477.192, z: 12.83 }, heading: 168.022, stayInPlace: false, initWait: WaitState.SitDown, idleWait: WaitState.SitIdle, isDuckingCop: false },
  { pos: { x: 373.331, y: -477.744, z: 12.8 }, heading: 177.095, stayInPlace: false, initWait: WaitState.SitDown, idleWait: WaitState.SitIdle, isDuckingCop: false },
  { pos: { x: 372.118, y: -490.603, z: 12.831 }, heading: 232.192, stayInPlace: false, initWait: WaitState.UseAtm, idleWait: WaitState.UseAtm, clearWaitOnAlert: true, isDuckingCop: false },
];

let stationCops: StationCopState[] = [];
let alarmSlots: AlarmCopSlot[] = [];

/** Check whether the player is inside any of the given angled 3D boxes. */
function isPlayerInAreas(areas: AngledArea[], mode: 'onFoot' | 'inCar' | 'any'): boolean {
  let i: number, a: AngledArea;

  for (i = 0; i < areas.length; i++) {
    a = areas[i];
    if (mode === 'onFoot' && $.player1.isInAngledAreaOnFoot3D(a.x1, a.y1, a.z1, a.x2, a.y2, a.z2, a.width, false)) {
      return true;
    }
    if (mode === 'inCar' && $.player1.isInAngledAreaInCar3D(a.x1, a.y1, a.z1, a.x2, a.y2, a.z2, a.width, false)) {
      return true;
    }
    if (mode === 'any' && $.player1.isInAngledArea3D(a.x1, a.y1, a.z1, a.x2, a.y2, a.z2, a.width, false)) {
      return true;
    }
  }
  return false;
}

/** Play the Malibu Club intro cutscene (bank_1) and stream police station assets. */
async function playMalibuIntroCutscene(): Promise<void> {
  $.mansion_clothes.remove();
  $.safehouse_clothes2.remove();
  $.clothes_pickup1.remove();
  $.clothes_pickup2.remove();
  $.clothes_pickup3.remove();
  $.clothes_pickup4.remove();
  $.clothes_pickup5.remove();
  $.clothes_pickup6.remove();
  $.clothes_pickup7.remove();
  $.clothes_pickup8.remove();
  $.clothes_pickup9.remove();
  $.clothes_pickup13.remove();
  $.gun_beach11.remove();

  Path.SwitchPedRoadsOff(371.0, -503.0, -10.0, 403.0, -490.0, 30.0);
  Path.SwitchPedRoadsOff(357.0, -506.0, -10.0, 384.0, -475.0, 30.0);
  Path.SwitchPedRoadsOff(363.0, -476.0, -10.0, 378.0, -468.0, 30.0);
  Path.SwitchPedRoadsOff(383.0, -488.0, -10.0, 398.3, -470.5, 30.0);
  Path.SwitchPedRoadsOff(376.66, -453.85, -10.0, 328.91, -504.02, 30.0);

  $.door_sliding_bankjob1 = Sound.AddContinuous(385.49, -509.0, 9.6, ScriptSound.SoundBankAlarmLoop);
  $.door_sliding_bankjob1.remove();

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress('player');
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
  }

  await runCutscene({
    name: 'bank_1',
    offset: { x: 476.972, y: -65.499, z: 8.943 },
    areaVisible: Interior.MalibuClub,
    sceneLoadPos: { x: 481.03, y: -64.21, z: 8.98 },
    playerPos: { x: 493.1, y: -82.4, z: 9.8, heading: 220.0 },
    fadeInMs: 2000,
    fadeOutMs: 2000,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSken', anim: 'CSken' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'gcfan', anim: 'gcfan', loop: true },
      { cutObjId: CUTOBJ02, model: 'clchr', anim: 'clchr' },
    ],
    lines: [
      { time: 9500, key: 'BJM1_A' },
      { time: 13934, key: 'BJM1_B' },
      { time: 17483, key: 'BJM1_C' },
      { time: 20276, key: 'BJM1_D' },
      { time: 25517, key: 'BJM1_E' },
      { time: 27000, key: 'BJM1_F' },
      { time: 33662, key: 'BJM1_G' },
      { time: 36542, key: 'BJM1_H' },
      { time: 38100, key: 'BJM1_I' },
      { time: 40677, key: 'BJM1_J' },
    ],
    endTime: 47316,
  });

  Text.PrintBig('BEACH3', 3000, TextStyle.BottomRight);
  World.ClearExtraColors(false);
  World.SetCarDensityMultiplier(1.0);
  Camera.SetBehindPlayer();
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(493.1, -82.4, 9.8);
  $.flag_player_in_malibu = 0;
  $.player1.setMood(PlayerMood.Calm, 60000);

  if (!$.cams_celldoor.hasBeenDamaged()) {
    $.cams_celldoor.setCoordinates(384.098, -505.893, 9.68);
  }
  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(2000, 1);

  await loadModels(COP, UZI, SENTINEL);
  await loadSpecialChars([[3, 'IGMIKE']]);
}

/** Spawn Cam Jones, all 11 station cops, the keycard, and locker room marker. */
function spawnStationEntities(): void {
  let i: number, spec: StationCopSpec, ped: Char;

  $.health_bankjob1 = Pickup.Create(health, PickupType.Once, 366.9, -491.8, 13.5);

  $.safecracker_bankjob1 = Char.Create(PedType.CivMale, SPECIAL03, 381.528, -504.34, 8.4);
  $.safecracker_bankjob1.clearThreatSearch();
  $.safecracker_bankjob1.setHeading(132.535);
  $.safecracker_bankjob1.setAsPlayerFriend($.player1, true);
  $.safecracker_bankjob1.setSuffersCriticalHits(false);
  $.safecracker_bankjob1.setNeverTargeted(true);
  $.safecracker_bankjob1.setWaitState(WaitState.SitDown, 1000000);

  Text.PrintNow('BJM1_1', 4000, TextStyle.Middle);
  $.radar_blip_ped1_bankjob1 = Blip.AddForChar($.safecracker_bankjob1);

  stationCops = [];
  for (i = 0; i < STATION_COP_SPECS.length; i++) {
    spec = STATION_COP_SPECS[i];
    ped = Char.Create(PedType.CivMale, COP, spec.pos.x, spec.pos.y, spec.pos.z);
    $.counter_blokes_alive_bankjob1++;
    ped.setPersonality(PedStat.ToughGuy);
    ped.clearThreatSearch();
    ped.setHeading(spec.heading);
    if (spec.stayInPlace) {
      ped.setStayInSamePlace(true);
    }
    if (spec.guardSpot) {
      ped.setObjGuardSpot(spec.pos.x, spec.pos.y, spec.pos.z);
    }
    if (spec.initWait !== undefined) {
      ped.setWaitState(spec.initWait, spec.initWait === WaitState.UseAtm ? 1000 : 1000000);
    }
    stationCops.push({
      spec,
      ped,
      dead: false,
      sitting: spec.initWait !== undefined,
      gotGun: false,
      ducking: false,
      duckTimer: 0,
      shootTimer: 0,
      startShootTimer: false,
      gunTimer: 0,
      startGunTimer: false,
      timesDoneGun: 0,
    });
  }

  alarmSlots = [];
  for (i = 0; i < 8; i++) {
    alarmSlots.push({ ped: null, state: 0 });
  }

  $.key_bankjob1 = Pickup.Create(keycard, PickupType.Once, 364.99, -472.46, 14.1);
  $.sphere_bankjob1 = Sphere.Create(407.9, -486.35, 11.35, 1.0);
  $.snore_bank1 = Sound.AddContinuous(405.565, -488.547, 12.69, ScriptSound.SoundSnoringLoop);
  $.blob_flag = 1;
}

/** Check whether the player is in the area watched by a ducking cop. */
function isPlayerInCopArea(group: 'lobby' | 'upstairs' | 'cells' | undefined): boolean {
  if (group === 'lobby') {
    return isPlayerInAreas(LOBBY_AREAS, 'onFoot');
  }
  if (group === 'upstairs') {
    return isPlayerInAreas(UPSTAIRS_AREAS, 'any');
  }
  if (group === 'cells') {
    return isPlayerInAreas(CELLS_AREAS, 'any');
  }
  return false;
}

/** Update all 11 station cops: idle states, damage/aiming alerts, ducking, and pursuit. */
function tickStationCops(): void {
  let i: number, cop: StationCopState, health: number, cooldown: number;

  for (i = 0; i < stationCops.length; i++) {
    cop = stationCops[i];
    if (cop.dead) {
      continue;
    }
    if (Char.IsDead(cop.ped)) {
      $.counter_blokes_alive_bankjob1--;
      $.kill_player_flag_bankjob1 = 1;
      cop.dead = true;
      continue;
    }

    health = cop.ped.getHealth();
    if ($.kill_player_flag_bankjob1 === 0) {
      if (cop.sitting && cop.spec.idleWait !== undefined) {
        cop.ped.setWaitState(cop.spec.idleWait, 1000);
      }
      if ($.player1.isTargetingChar(cop.ped) || health <= 95) {
        $.kill_player_flag_bankjob1 = 1;
      }
    } else if (cop.sitting) {
      cop.ped.setWaitState(WaitState.False, 1);
      if (cop.spec.clearWaitOnAlert) {
        cop.ped.clearWaitState();
      }
      cop.sitting = false;
    }

    if ($.kill_player_flag_bankjob1 !== 1) {
      continue;
    }

    if (!cop.spec.isDuckingCop) {
      if (!cop.gotGun) {
        cop.ped.giveWeapon(WeaponType.Uzi, 30000);
        cop.ped.followPath($.player_x_bankjob1, $.player_y_bankjob1, $.player_z_bankjob1, 0.5, 1);
        cop.ped.setObjKillPlayerOnFoot($.player1);
        cop.gotGun = true;
      } else if ($.timer_guards_react_bank1 === 2) {
        cop.ped.followPath($.player_x_bankjob1, $.player_y_bankjob1, $.player_z_bankjob1, 0.5, 1);
        cop.ped.setObjKillPlayerOnFoot($.player1);
      }
      continue;
    }

    if (cop.ducking) {
      cop.duckTimer++;
    }
    cooldown = cop.spec.duckCooldown ?? 100;
    if (cop.duckTimer >= cooldown) {
      cop.ducking = false;
    }
    if (cop.startShootTimer) {
      cop.shootTimer++;
    }

    if (!isPlayerInCopArea(cop.spec.areaGroup)) {
      continue;
    }

    if ($.player1.isShooting() && !$.player1.locateOnFootChar2D(cop.ped, 2.0, 2.0, false)) {
      cop.startGunTimer = false;
      if (cop.gotGun) {
        cop.ped.setObjNoObj();
        cop.ped.clearThreatSearch();
        cop.ped.giveWeapon(WeaponType.Uzi, 0);
        cop.gotGun = false;
      }
      if (!cop.ducking) {
        cop.ped.setObjNoObj();
        cop.ped.clearThreatSearch();
        cop.ped.setWaitState(WaitState.PlayAnimDuck, 3000);
        cop.duckTimer = 0;
        cop.shootTimer = 0;
        cop.startShootTimer = true;
        cop.ducking = true;
      }
      if (cop.ducking && cop.shootTimer >= 30) {
        cop.ped.setWaitState(WaitState.False, 0);
        if (!cop.gotGun) {
          cop.ped.turnToFaceCoord($.player_x_bankjob1, $.player_y_bankjob1, $.player_z_bankjob1);
          cop.ped.giveWeapon(WeaponType.Uzi, 30000);
          cop.gotGun = true;
        }
        cop.ped.setThreatSearch(1);
        cop.ped.setStayInSamePlace(true);
        cop.ped.setObjKillPlayerOnFoot($.player1);
      }
    } else {
      if (cop.timesDoneGun === 0) {
        cop.ped.turnToFaceCoord($.player_x_bankjob1, $.player_y_bankjob1, $.player_z_bankjob1);
        cop.ped.giveWeapon(WeaponType.Uzi, 30000);
        cop.ped.setThreatSearch(1);
        cop.ped.setStayInSamePlace(true);
        cop.ped.setObjKillPlayerOnFoot($.player1);
        cop.timesDoneGun = 1;
      }
      if (!cop.ducking) {
        cop.startShootTimer = false;
      }
      if (!cop.startGunTimer) {
        cop.gunTimer = 0;
        cop.startGunTimer = true;
      } else {
        cop.gunTimer++;
      }
      if (cop.gunTimer >= 20 && !cop.gotGun) {
        cop.ped.turnToFaceCoord($.player_x_bankjob1, $.player_y_bankjob1, $.player_z_bankjob1);
        cop.ped.giveWeapon(WeaponType.Uzi, 30000);
        cop.ped.setThreatSearch(1);
        cop.ped.setStayInSamePlace(true);
        cop.ped.setObjKillPlayerOnFoot($.player1);
        cop.gotGun = true;
      }
    }
  }

  if ($.timer_guards_react_bank1 === 2) {
    $.timer_guards_react_bank1 = 0;
  }
}

/** Spawn reinforcement cops when the alarm is active and manage their AI. */
function tickAlarmReinforcements(): void {
  let i: number, slot: AlarmCopSlot;

  if ($.player_gone_out_bank1 !== 0) {
    return;
  }

  if ($.total_guards_created_bankjob1 <= 20 && $.counter_blokes_alive_bankjob1 < 6) {
    if ($.flag_created_bloke_in_area_bankjob1 === 2) {
      TIMERB = 0;
      $.flag_created_bloke_in_area_bankjob1 = 0;
    }
    if (
      !World.IsAreaOccupied(380.0, -491.64, 8.0, 375.62, -493.57, 16.0, false, true, true, false, false) &&
      TIMERB >= 5000 &&
      $.flag_created_bloke_in_area_bankjob1 === 0
    ) {
      $.guard_number_bankjob1 = -1 as any;
      for (i = 0; i < alarmSlots.length; i++) {
        if (alarmSlots[i].state === 0 || alarmSlots[i].state === 2) {
          World.ClearArea(379.88, -493.05, 11.34, 4.0, false);
          alarmSlots[i].ped = Char.Create(PedType.CivMale, COP, 379.88, -493.05, 11.34);
          alarmSlots[i].state = 1;
          $.guard_number_bankjob1 = alarmSlots[i].ped as Char;
          break;
        }
      }
      if (!Char.IsDead($.guard_number_bankjob1) && +$.guard_number_bankjob1 !== -1) {
        $.guard_number_bankjob1.setPersonality(PedStat.ToughGuy);
        $.guard_number_bankjob1.setHeading(180.0);
        $.guard_number_bankjob1.setObjRunToCoord(381.53, -490.91);
        $.counter_blokes_alive_bankjob1++;
        $.total_guards_created_bankjob1++;
        $.flag_created_bloke_in_area_bankjob1 = 1;
      }
    }
  }

  if ($.flag_created_bloke_in_area_bankjob1 === 1) {
    if (Char.IsDead($.guard_number_bankjob1)) {
      $.flag_created_bloke_in_area_bankjob1 = 2;
    } else if ($.guard_number_bankjob1.locateOnFoot3D(381.53, -490.91, 11.35, 1.0, 1.0, 2.0, false)) {
      $.guard_number_bankjob1.giveWeapon(WeaponType.Uzi, 30000);
      $.guard_number_bankjob1.followPath($.player_x_bankjob1, $.player_y_bankjob1, $.player_z_bankjob1, 0.5, 1);
      $.guard_number_bankjob1.setObjKillPlayerOnFoot($.player1);
      $.flag_created_bloke_in_area_bankjob1 = 2;
    }
  }

  for (i = 0; i < alarmSlots.length; i++) {
    slot = alarmSlots[i];
    if (slot.state !== 1 || !slot.ped) {
      continue;
    }
    if (Char.IsDead(slot.ped)) {
      slot.ped.removeElegantly();
      $.counter_blokes_alive_bankjob1--;
      slot.state = 2;
    } else if ($.timer_alarm_guards_react_bank1 === 2) {
      slot.ped.followPath($.player_x_bankjob1, $.player_y_bankjob1, $.player_z_bankjob1, 0.5, 1);
      slot.ped.setObjKillPlayerOnFoot($.player1);
    }
  }

  if ($.timer_alarm_guards_react_bank1 === 2) {
    $.timer_alarm_guards_react_bank1 = 0;
  }
}

/** Check stealth violations (shooting, weapons, restricted rooms, counter, vehicles). */
function tickStealthChecks(): void {
  let inLobby: boolean, inRestricted: boolean;

  inLobby = isPlayerInAreas(LOBBY_AREAS, 'onFoot');
  inRestricted = isPlayerInAreas(RESTRICTED_AREAS, 'onFoot');

  if ($.player1.isShooting() && (inLobby || inRestricted)) {
    $.kill_player_flag_bankjob1 = 1;
  }

  if (isPlayerInAreas(LOBBY_AREAS, 'inCar') || isPlayerInAreas(RESTRICTED_AREAS, 'inCar')) {
    $.kill_player_flag_bankjob1 = 1;
  }

  if ($.uniform_pickedup_bankjob1 !== 0) {
    return;
  }

  if (inLobby || inRestricted) {
    if (!$.player1.isCurrentWeapon(WeaponType.Unarmed) && (inRestricted || !$.player1.isCurrentWeapon(WeaponType.BrassKnuckles))) {
      if ($.player_had_gun_warning_bank1 === 0) {
        Audio.LoadMissionAudio(1, 'bjm1_20' as any);
        $.player_had_gun_warning_bank1 = 1;
      } else if ($.player_had_gun_warning_bank1 === 1 && Audio.HasMissionAudioLoaded(1)) {
        $.player_had_gun_warning_bank1 = 2;
      } else if ($.player_had_gun_warning_bank1 === 2) {
        Audio.PlayMissionAudio(1);
        Text.PrintNow('BJM1_20', 5000, TextStyle.Middle);
        $.player_had_gun_warning_bank1 = 3;
      } else if ($.player_had_gun_warning_bank1 === 3 && Audio.HasMissionAudioFinished(1)) {
        Text.ClearThisPrint('BJM1_20');
        TIMERB = 0;
        $.player_had_gun_warning_bank1 = 5;
      } else if ($.player_had_gun_warning_bank1 === 5 && TIMERB >= 4000 && $.flag_player_gun_message_bankjob1 === 0) {
        Audio.LoadMissionAudio(2, 'bjm1_4' as any);
        $.flag_player_gun_message_bankjob1 = 1;
      }

      if ($.flag_player_gun_message_bankjob1 === 1 && Audio.HasMissionAudioLoaded(2)) {
        $.flag_player_gun_message_bankjob1 = 2;
      } else if ($.flag_player_gun_message_bankjob1 === 2) {
        Audio.PlayMissionAudio(2);
        Text.PrintNow('BJM1_4', 5000, TextStyle.Middle);
        $.flag_player_gun_message_bankjob1 = 3;
      } else if ($.flag_player_gun_message_bankjob1 === 3 && Audio.HasMissionAudioFinished(2)) {
        Text.ClearThisPrint('BJM1_4');
        $.flag_player_armed_bankjob1 = 1;
        $.flag_player_gun_message_bankjob1 = 5;
      }
    } else {
      $.flag_player_gun_message_bankjob1 = 0;
      $.player_had_gun_warning_bank1 = 0;
      $.flag_player_armed_bankjob1 = 0;
    }
  }

  if ($.player1.isInAngledAreaOnFoot3D(389.12, -478.56, 10.34, 379.5, -489.4, 14.0, 4.0, false) || inRestricted) {
    if ($.flag_had_area_message_bankjob1 === 0) {
      $.flag_had_area_message_bankjob1 = 1;
    }
  }
  if ($.flag_had_area_message_bankjob1 === 1) {
    Audio.LoadMissionAudio(2, 'bjm1_5' as any);
    $.flag_had_area_message_bankjob1 = 2;
  } else if ($.flag_had_area_message_bankjob1 === 2 && Audio.HasMissionAudioLoaded(2)) {
    $.flag_had_area_message_bankjob1 = 3;
  } else if ($.flag_had_area_message_bankjob1 === 3) {
    Audio.PlayMissionAudio(2);
    Text.PrintNow('BJM1_5', 5000, TextStyle.Middle);
    $.flag_had_area_message_bankjob1 = 4;
  } else if ($.flag_had_area_message_bankjob1 === 4 && Audio.HasMissionAudioFinished(2)) {
    Text.ClearThisPrint('BJM1_5');
    $.flag_player_in_station_bankjob1 = 1;
    $.flag_had_area_message_bankjob1 = 6;
  }

  if (
    $.player1.isInAngledAreaOnFoot3D(393.174, -470.686, 8.0, 386.992, -478.052, 15.0, 8.2, false) &&
    $.player1.isWantedLevelGreater(0)
  ) {
    $.kill_player_flag_bankjob1 = 1;
  }
  if ($.player1.isInAngledArea3D(390.82, -471.0, 10.0, 385.0, -468.27, 15.0, 10.0, false) && $.had_area2_message_bankjob1 === 0) {
    $.had_area2_message_bankjob1 = 1;
  }
  if ($.had_area2_message_bankjob1 === 1) {
    Audio.LoadMissionAudio(2, 'bjm1_5' as any);
    $.had_area2_message_bankjob1 = 2;
  } else if ($.had_area2_message_bankjob1 === 2 && Audio.HasMissionAudioLoaded(2)) {
    $.had_area2_message_bankjob1 = 3;
  } else if ($.had_area2_message_bankjob1 === 3) {
    Audio.PlayMissionAudio(2);
    Text.PrintNow('BJM1_5', 5000, TextStyle.Middle);
    $.had_area2_message_bankjob1 = 4;
  } else if ($.had_area2_message_bankjob1 === 4 && Audio.HasMissionAudioFinished(2)) {
    Text.ClearThisPrint('BJM1_5');
    $.kill_player_flag_bankjob1 = 1;
    $.had_area2_message_bankjob1 = 5;
  }
}

/** Walk the player into the locker room, change into the police uniform, and exit. */
async function playUniformChangeCutscene(): Promise<void> {
  $.sphere_bankjob1.remove();
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.scplayer = $.player1.getChar();

  setFixedCamera({ x: 399.925, y: -485.48, z: 14.542 }, { x: 400.831, y: -485.674, z: 14.162 }, SwitchType.JumpCut);
  $.scplayer.setObjGotoCoordOnFoot(409.56, -484.36);
  TIMERA = 0;
  while (!$.scplayer.locateOnFoot2D(409.56, -484.36, 1.0, 1.0, false)) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      $.cam_died_in_subscript_bankjob1 = 1;
    }
    if (TIMERA > 8000 && !Char.IsDead($.scplayer)) {
      $.scplayer.setCoordinates(409.56, -484.36, 11.35);
      break;
    }
  }

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress('player6');
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
  }

  $.scplayer.setObjGotoCoordOnFoot(407.77, -487.13);
  TIMERA = 0;
  while (!$.scplayer.locateOnFoot2D(407.77, -487.13, 0.5, 0.5, false)) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      $.cam_died_in_subscript_bankjob1 = 1;
    }
    if (TIMERA > 8000 && !Char.IsDead($.scplayer)) {
      $.scplayer.setCoordinates(407.77, -487.13, 11.35);
      break;
    }
  }

  $.scplayer.setObjGotoCoordOnFoot(406.16, -487.14);
  while (!$.scplayer.locateOnFoot2D(406.16, -487.14, 0.5, 0.5, false)) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      $.cam_died_in_subscript_bankjob1 = 1;
    }
    if (TIMERA > 8000 && !Char.IsDead($.scplayer)) {
      $.scplayer.setCoordinates(406.16, -487.14, 11.35);
      break;
    }
  }

  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Camera.SetInFrontOfPlayer();
  Camera.RestoreJumpcut();
  $.uniform_pickedup_bankjob1 = 1;
}

/** Play a mission audio line during a cutscene while checking if Cam died. */
async function playCamDialogue(slot: number, gxt: string, speaker?: Char): Promise<void> {
  Audio.PlayMissionAudio(slot);
  Text.PrintNow(gxt, 10000, TextStyle.Middle);
  if (speaker && !Char.IsDead(speaker)) {
    speaker.setWaitState(WaitState.PlayAnimChat, 1000000);
  }
  while (!Audio.HasMissionAudioFinished(slot)) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      $.cam_died_in_subscript_bankjob1 = 1;
    }
  }
  Text.ClearThisPrint(gxt);
  if (speaker && !Char.IsDead(speaker)) {
    speaker.setWaitState(WaitState.False, 1);
  }
}

/** Handle keycard pickup, cell swipe cutscene, and freeing Cam Jones. */
async function tickKeyAndCellDoor(): Promise<void> {
  if ($.flag_key_collected_bankjob1 === 0) {
    if ($.player1.locateOnFoot3D(385.13, -509.0, 8.0, 0.5, 0.5, 3.0, false)) {
      if ($.player_no_key_message_bank1 === 0) {
        Text.PrintNow('BJM1_23', 5000, TextStyle.Middle);
        $.player_no_key_message_bank1 = 1;
      }
    } else {
      $.player_no_key_message_bank1 = 0;
    }

    if ($.key_bankjob1.hasBeenCollected()) {
      $.key_blip_bank1.remove();
      $.sphere2_bankjob1 = Sphere.Create(385.13, -509.0, 8.0, 1.0);
      $.flag_key_collected_bankjob1 = 1;
    }
    return;
  }

  if ($.flag_cell_door_open_bankjob1 !== 0 || !$.player1.locateStoppedOnFoot3D(385.13, -509.0, 8.0, 0.5, 0.5, 3.0, false)) {
    return;
  }

  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.stored_current_weapon_bank1 = $.scplayer.getCurrentWeapon();
  $.scplayer.setCurrentWeapon(WeaponType.Unarmed);
  $.sphere2_bankjob1.remove();

  World.ClearArea(387.22, -506.517, 9.194, 1.0, false);
  setFixedCamera({ x: 387.22, y: -506.517, z: 9.194 }, { x: 386.633, y: -507.287, z: 9.43 }, SwitchType.JumpCut);
  $.scplayer.turnToFaceCoord(384.932, -510.077, 9.848);
  $.scplayer.setWaitState(WaitState.UseAtm, 100000);

  TIMERA = 0;
  while (TIMERA < 3000) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      $.cam_died_in_subscript_bankjob1 = 1;
    }
    if (TIMERA >= 2000 && $.flag_played_card_beep_bank1 === 0) {
      Sound.AddOneOffSound(384.932, -510.077, 9.848, ScriptSound.SoundWillieCardSwipe);
      $.flag_played_card_beep_bank1 = 1;
    }
  }

  $.scplayer.clearWaitState();
  Camera.PointAtPoint(386.25, -506.384, 9.373, SwitchType.JumpCut);
  Audio.LoadMissionAudio(1, 'BNK1_7' as any);
  Audio.LoadMissionAudio(2, 'BNK1_10' as any);

  if ($.flag_doors_moved_bankjob1 === 0) {
    while (!$.cams_celldoor.slide(383.252, -506.903, 9.68, 0.01, 0.01, 0.0, false) || !Audio.HasMissionAudioLoaded(1) || !Audio.HasMissionAudioLoaded(2)) {
      await asyncWait(0);
      if ($.door_sfx1_bankjob1 === 0) {
        Sound.AddOneOffSound(383.252, -506.903, 9.68, ScriptSound.SoundPoliceCellDoorClunk);
        $.door_sfx1_bankjob1 = 1;
      } else if ($.door_sfx1_bankjob1 === 1) {
        $.door_sliding_bankjob1 = Sound.AddContinuous(383.252, -506.903, 9.68, ScriptSound.SoundPoliceCellDoorSlidingLoop);
        $.door_sfx1_bankjob1 = 2;
      }
      if (Char.IsDead($.safecracker_bankjob1)) {
        $.cam_died_in_subscript_bankjob1 = 1;
      }
    }
    $.door_sliding_bankjob1.remove();
    if ($.door_sfx1_bankjob1 === 2) {
      Sound.AddOneOffSound(383.252, -506.903, 9.68, ScriptSound.SoundPoliceCellDoorClunk);
      $.door_sfx1_bankjob1 = 3;
    }
    $.flag_doors_moved_bankjob1 = 1;
  }

  $.scplayer.setObjGotoCoordOnFoot(384.12, -507.38);
  if (!Char.IsDead($.safecracker_bankjob1)) {
    $.safecracker_bankjob1.setWaitState(WaitState.False, 1);
    $.safecracker_bankjob1.setObjGotoCoordOnFoot(383.523, -505.34);
  } else {
    $.cam_died_in_subscript_bankjob1 = 1;
  }

  TIMERA = 0;
  while (!$.scplayer.locateOnFoot2D(384.12, -507.38, 0.5, 0.5, false)) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      $.cam_died_in_subscript_bankjob1 = 1;
    }
    if (TIMERA > 8000) {
      $.scplayer.setCoordinates(384.12, -507.38, 8.4);
      break;
    }
  }
  TIMERB = 0;
  while (!$.safecracker_bankjob1.locateOnFoot2D(383.523, -505.34, 0.5, 0.5, false)) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      $.cam_died_in_subscript_bankjob1 = 1;
      break;
    }
    if (TIMERB > 8000) {
      $.safecracker_bankjob1.setCoordinates(383.523, -505.34, 8.4);
      break;
    }
  }

  $.scplayer.turnToFaceChar($.safecracker_bankjob1);
  Audio.LoadMissionAudio(1, 'BNK1_8' as any);
  await playCamDialogue(1, 'BNK1_7', $.scplayer);
  while (!Audio.HasMissionAudioLoaded(1)) {
    await asyncWait(0);
  }
  Audio.LoadMissionAudio(2, 'BNK1_11' as any);
  await playCamDialogue(2, 'BNK1_10', $.safecracker_bankjob1);
  while (!Audio.HasMissionAudioLoaded(2)) {
    await asyncWait(0);
  }
  await playCamDialogue(1, 'BNK1_8', $.scplayer);
  await playCamDialogue(2, 'BNK1_11', $.safecracker_bankjob1);

  World.ClearArea(389.95, -503.077, 9.114, 1.0, false);
  setFixedCamera({ x: 389.95, y: -503.077, z: 9.114 }, { x: 389.151, y: -503.666, z: 9.229 }, SwitchType.JumpCut);
  $.scplayer.setObjGotoCoordOnFoot(387.64, -505.7);
  TIMERB = 0;
  while (TIMERB < 750) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      $.cam_died_in_subscript_bankjob1 = 1;
    }
  }
  if (!Char.IsDead($.safecracker_bankjob1)) {
    $.safecracker_bankjob1.setObjGotoCoordOnFoot(385.48, -506.76);
  }

  TIMERA = 0;
  while (!$.scplayer.locateOnFoot2D(387.64, -505.7, 0.5, 0.5, false)) {
    await asyncWait(0);
    if (TIMERA > 5000) {
      $.scplayer.setCoordinates(387.64, -505.7, 8.41);
      break;
    }
  }
  TIMERB = 0;
  while (!$.safecracker_bankjob1.locateOnFoot2D(385.48, -506.76, 0.5, 0.5, false)) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      $.cam_died_in_subscript_bankjob1 = 1;
      break;
    }
    if (TIMERB > 5000) {
      $.safecracker_bankjob1.setCoordinates(385.48, -506.76, 8.41);
      break;
    }
  }

  $.scplayer.setHeading(333.85);
  if (!Char.IsDead($.safecracker_bankjob1)) {
    $.safecracker_bankjob1.setHeading(333.85);
  } else {
    $.cam_died_in_subscript_bankjob1 = 1;
  }

  $.scplayer.setCurrentWeapon($.stored_current_weapon_bank1);
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Camera.SetInFrontOfPlayer();
  Camera.RestoreJumpcut();
  $.flag_cell_door_open_bankjob1 = 1;
}

/** Release all station cops and alarm reinforcements once outside. */
function releaseStationGuards(): void {
  let i: number;

  for (i = 0; i < stationCops.length; i++) {
    stationCops[i].ped.markAsNoLongerNeeded();
  }
  for (i = 0; i < alarmSlots.length; i++) {
    alarmSlots[i].ped?.markAsNoLongerNeeded();
  }
  $.player_gone_out_bank1 = 2;
}

/** Break Cam Jones out of the police station, lose the wanted level, and escort him home. */
async function rescueAndEscortCam(): Promise<void> {
  let pos: Vec3;

  TIMERA = 0;
  while (!$.safecracker_bankjob1.locateStoppedAnyMeans3D(-829.62, -898.8, 10.11, 3.0, 3.0, 6.0, Boolean($.blob_flag)) || $.player1.isWantedLevelGreater(0)) {
    await asyncWait(0);

    if ($.escape_car_created_bank1 === 0 && $.flag_safecracker_in_group_bankjob1 === 1) {
      World.ClearArea(381.942, -449.662, 9.078, 4.0, false);
      $.escape_car_bank1 = Car.Create(SENTINEL, 381.942, -449.662, 9.078);
      $.escape_car_bank1.setHeading(123.277);
      $.escape_car_created_bank1 = 1;
    }

    if ($.player1.isInAngledAreaOnFoot3D(393.174, -470.686, 10.0, 386.992, -478.052, 15.0, 8.2, false) && $.start_timer_for_message_bank1 === 0) {
      TIMERB = 0;
      $.start_timer_for_message_bank1 = 1;
    }

    if ($.kill_player_flag_bankjob1 === 0 && (isPlayerInAreas(LOBBY_AREAS, 'onFoot') || isPlayerInAreas(RESTRICTED_AREAS, 'onFoot'))) {
      if (TIMERB >= 3000) {
        if ($.uniform_pickedup_bankjob1 === 0 && $.player_had_locker_message_bank1 === 0) {
          Text.PrintNow('BJM1_3', 6000, TextStyle.Middle);
          $.player_had_locker_message_bank1 = 1;
        } else if ($.uniform_pickedup_bankjob1 === 1 && $.flag_key_collected_bankjob1 === 0 && $.player_has_key_message_bank1 === 0 && TIMERA >= 6000) {
          Text.PrintNow('BJM1_21', 5000, TextStyle.Middle);
          $.key_blip_bank1 = Blip.AddForPickup($.key_bankjob1);
          $.player_has_key_message_bank1 = 1;
        }
      }
    }

    $.game_time_bank1 = Clock.GetGameTimer();
    if ($.kill_player_flag_bankjob1 === 1) {
      if ($.timer_guards_react_bank1 === 0) {
        $.timer_started_bank1 = $.game_time_bank1;
        $.timer_guards_react_bank1 = 1;
      } else if ($.timer_guards_react_bank1 === 1 && $.game_time_bank1 - $.timer_started_bank1 >= 2000) {
        $.timer_guards_react_bank1 = 2;
      }
      if ($.timer_alarm_guards_react_bank1 === 0) {
        $.timer_started_alarm_bank1 = $.game_time_bank1;
        $.timer_alarm_guards_react_bank1 = 1;
      } else if ($.timer_alarm_guards_react_bank1 === 1 && $.game_time_bank1 - $.timer_started_alarm_bank1 >= 2000) {
        $.timer_alarm_guards_react_bank1 = 2;
      }
    }

    if ($.alarm_triggered_bankjob1 === 0) {
      TIMERB = 0;
      $.alarm_triggered_bankjob1 = 1;
    } else if (TIMERB >= 1000 && $.kill_player_flag_bankjob1 === 1 && $.alarm_sound_added_bankjob1 === 0) {
      $.alarm_bankjob1 = Sound.AddContinuous(385.49, -509.0, 9.6, ScriptSound.SoundBankAlarmLoop);
      $.player1.alterWantedLevelNoDrop(4);
      $.alarm_sound_added_bankjob1 = 1;
    }

    pos = $.player1.getCoordinates();
    $.player_x_bankjob1 = pos.x;
    $.player_y_bankjob1 = pos.y;
    $.player_z_bankjob1 = pos.z;

    if ($.kill_player_flag_bankjob1 === 0 && $.uniform_pickedup_bankjob1 === 0 && $.player1.locateStoppedOnFoot2D(407.9, -486.35, 1.0, 1.0, false)) {
      await playUniformChangeCutscene();
    }
    if ($.flag_cell_door_open_bankjob1 === 0) {
      await tickKeyAndCellDoor();
    }
    if ($.kill_player_flag_bankjob1 === 0) {
      tickStealthChecks();
    } else {
      $.sphere_bankjob1.remove();
    }

    tickStationCops();

    if (Char.IsDead($.safecracker_bankjob1) || $.cam_died_in_subscript_bankjob1 === 1) {
      clearMissionAudio(1, 2);
      Text.PrintNow('BJM1_2', 5000, TextStyle.Middle);
      $.radar_blip_ped1_bankjob1.remove();
      if ($.player1.isInAngledAreaOnFoot3D(376.66, -453.85, 9.0, 328.91, -504.02, 20.0, 50.0, false)) {
        $.player1.alterWantedLevelNoDrop(4);
      }
      return FAIL('mission_failed');
    }

    if ($.flag_safecracker_in_group_bankjob1 === 0) {
      if ($.flag_cell_door_open_bankjob1 === 1 && $.player1.locateOnFootChar3D($.safecracker_bankjob1, 4.0, 4.0, 4.0, false)) {
        $.safecracker_bankjob1.followPlayer($.player1);
        $.safecracker_bankjob1.giveWeapon(WeaponType.Uzi, 30000);
        $.safecracker_bankjob1.setRunning(true);
        $.radar_blip_ped1_bankjob1.remove();
        $.kill_player_flag_bankjob1 = 1;
        await loadMissionAudio(1, 'BNK1_12');
        Audio.PlayMissionAudio(1);
        Text.PrintNow('BNK1_12', 100000, TextStyle.Middle);
        while (!Audio.HasMissionAudioFinished(1)) {
          await asyncWait(0);
          if (Char.IsDead($.safecracker_bankjob1)) {
            return FAIL('mission_failed');
          }
        }
        Text.ClearThisPrint('BNK1_12');
        $.flag_safecracker_in_group_bankjob1 = 1;
        $.spray_shop_blip_bank1 = Blip.AddForCoord(-3.8, -1265.8, 12.0);
        $.flag_had_cops_message_bankjob1 = 1;
        $.had_cop_audio_1sttime_bankjob1 = 1;
        $.flag_bloke_in_group_bankjob1 = 1;
      } else if ($.flag_cell_door_open_bankjob1 === 0) {
        $.safecracker_bankjob1.setWaitState(WaitState.SitIdle, 1000000);
      }
    } else {
      if ($.flag_bloke_in_group_bankjob1 === 1) {
        if ($.player1.isWantedLevelGreater(0)) {
          if ($.flag_had_cops_message_bankjob1 === 0) {
            Text.PrintNow('WANTED1', 5000, TextStyle.Middle);
            $.spray_shop_blip_bank1 = Blip.AddForCoord(-3.8, -1265.8, 12.0);
            $.blob_flag = 0;
            $.flag_had_cops_message_bankjob1 = 1;
          }
          if ($.flag_cams_blip_on_bankjob1 === 1) {
            $.blob_flag = 0;
            $.radar_blip_coord1_bankjob1.remove();
            $.flag_cams_blip_on_bankjob1 = 0;
          }
        } else {
          if ($.flag_had_cops_message_bankjob1 === 1) {
            $.spray_shop_blip_bank1.remove();
            $.flag_had_cops_message_bankjob1 = 0;
          }
          if ($.flag_cams_blip_on_bankjob1 === 0) {
            $.blob_flag = 1;
            $.radar_blip_coord1_bankjob1 = Blip.AddForCoord(-848.02, -901.72, 10.1);
            Text.PrintNow('BJM1_22', 5000, TextStyle.Middle);
            $.flag_cams_blip_on_bankjob1 = 1;
          }
        }
        if (!$.safecracker_bankjob1.isInPlayersGroup($.player1)) {
          $.radar_blip_ped1_bankjob1 = Blip.AddForChar($.safecracker_bankjob1);
          Text.PrintNow('HEY', 5000, TextStyle.Middle);
          $.blob_flag = 0;
          if ($.flag_cams_blip_on_bankjob1 === 1) {
            $.radar_blip_coord1_bankjob1.remove();
            $.flag_cams_blip_on_bankjob1 = 0;
          }
          if ($.flag_had_cops_message_bankjob1 === 1) {
            $.spray_shop_blip_bank1.remove();
            $.flag_had_cops_message_bankjob1 = 0;
          }
          $.flag_bloke_in_group_bankjob1 = 0;
        }
      } else if ($.player1.locateAnyMeansChar3D($.safecracker_bankjob1, 8.0, 8.0, 8.0, false)) {
        $.safecracker_bankjob1.followPlayer($.player1);
        $.radar_blip_ped1_bankjob1.remove();
        $.flag_bloke_in_group_bankjob1 = 1;
      }
    }

    if ($.kill_player_flag_bankjob1 === 0) {
      if ($.flag_player_armed_bankjob1 === 1 || $.flag_player_in_station_bankjob1 === 1) {
        $.kill_player_flag_bankjob1 = 1;
      }
    } else {
      if ($.flag_timer_started_bankjob1 === 0) {
        TIMERB = 0;
        $.flag_timer_started_bankjob1 = 1;
      }
      tickAlarmReinforcements();
    }

    if (
      $.flag_safecracker_in_group_bankjob1 === 1 &&
      $.player_gone_out_bank1 === 0 &&
      !$.player1.isInAngledAreaOnFoot3D(376.66, -453.85, 9.0, 328.91, -504.02, 20.0, 50.0, false)
    ) {
      $.player_gone_out_bank1 = 1;
      releaseStationGuards();
    }
  }
}

/** Play the dropoff cutscene at Cam Jones's house. */
async function playCamHouseDropoffCutscene(): Promise<void> {
  $.radar_blip_coord1_bankjob1.remove();
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  setFixedCamera({ x: -833.312, y: -904.83, z: 12.62 }, { x: -832.709, y: -904.049, z: 12.49 }, SwitchType.JumpCut);

  await Promise.all([loadMissionAudio(1, 'BNK1_13'), loadMissionAudio(2, 'BNK1_14')]);
  if (Char.IsDead($.safecracker_bankjob1)) {
    Text.PrintNow('BJM1_2', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }

  $.stored_current_weapon_bank1 = $.scplayer.getCurrentWeapon();
  $.scplayer.setCurrentWeapon(WeaponType.Unarmed);
  $.safecracker_bankjob1.setCurrentWeapon(WeaponType.Unarmed);

  if (!$.scplayer.isInAnyCar()) {
    $.scplayer.turnToFaceChar($.safecracker_bankjob1);
    $.scplayer.setWaitState(WaitState.PlayAnimChat, 1000000);
  }
  Audio.PlayMissionAudio(1);
  Text.PrintNow('BNK1_13', 5000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(1)) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      Text.PrintNow('BJM1_2', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
  }
  Text.ClearThisPrint('BNK1_13');
  $.scplayer.setWaitState(WaitState.False, 1);

  if (!$.safecracker_bankjob1.isInAnyCar()) {
    $.safecracker_bankjob1.setWaitState(WaitState.PlayAnimChat, 1000000);
  }
  Audio.PlayMissionAudio(2);
  Text.PrintNow('BNK1_14', 5000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(2)) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      clearMissionAudio(2);
      Text.ClearPrints();
      Text.PrintNow('BJM1_2', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
  }
  Text.ClearThisPrint('BNK1_14');
  $.safecracker_bankjob1.setWaitState(WaitState.False, 1);
  $.safecracker_bankjob1.leaveGroup();

  if ($.safecracker_bankjob1.isInAnyCar()) {
    $.cam_car_bankjob1 = $.safecracker_bankjob1.storeCarIsIn();
    $.safecracker_bankjob1.setObjLeaveCar($.cam_car_bankjob1);
    while ($.safecracker_bankjob1.isInAnyCar()) {
      await asyncWait(0);
      if (Char.IsDead($.safecracker_bankjob1) || Car.IsDead($.cam_car_bankjob1)) {
        Text.PrintNow('BJM1_2', 5000, TextStyle.Middle);
        return FAIL('mission_failed');
      }
    }
  }

  $.safecracker_bankjob1.setCoordinates(-832.446, -902.456, 10.11);
  $.safecracker_bankjob1.setHeading(165.972);
  setFixedCamera({ x: -833.797, y: -908.45, z: 12.06 }, { x: -833.34, y: -907.569, z: 11.94 }, SwitchType.JumpCut);
  $.safecracker_bankjob1.setObjGotoCoordOnFoot(-833.613, -908.439);

  TIMERA = 0;
  while (TIMERA < 3000) {
    await asyncWait(0);
    if (Char.IsDead($.safecracker_bankjob1)) {
      Text.PrintNow('BJM1_2', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
  }

  $.safecracker_bankjob1.delete();
  $.scplayer.setCurrentWeapon($.stored_current_weapon_bank1);
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Camera.RestoreJumpcut();
  $.flag_bankjob_mission1_passed = 1;
}

async function body(): Promise<void> {
  $.flag_player_in_malibu = 0;
  $.flag_player_on_bank1_mission = 1;
  $.flag_safecracker_dead_bankjob1 = 0;
  $.flag_safecracker_in_group_bankjob1 = 0;
  $.flag_cams_blip_on_bankjob1 = 0;
  $.flag_had_cops_message_bankjob1 = 0;
  $.kill_player_flag_bankjob1 = 0;
  $.flag_bloke_in_group_bankjob1 = 0;
  $.flag_key_collected_bankjob1 = 0;
  $.flag_doors_moved_bankjob1 = 0;
  $.flag_cell_door_open_bankjob1 = 0;
  $.uniform_pickedup_bankjob1 = 0;
  $.flag_player_armed_bankjob1 = 0;
  $.flag_player_gun_message_bankjob1 = 0;
  $.flag_player_in_station_bankjob1 = 0;
  $.flag_had_area_message_bankjob1 = 0;
  $.total_guards_created_bankjob1 = 0;
  $.counter_blokes_alive_bankjob1 = 0;
  $.flag_created_bloke_in_area_bankjob1 = 0;
  $.flag_timer_started_bankjob1 = 0;
  $.guard_number_bankjob1 = -1 as any;
  $.cam_died_in_subscript_bankjob1 = 0;
  $.alarm_sound_added_bankjob1 = 0;
  $.player_had_gun_warning_bank1 = 0;
  $.door_sfx1_bankjob1 = 0;
  $.had_cop_audio_1sttime_bankjob1 = 0;
  $.had_cop_audio_bankjob1 = 0;
  $.alarm_triggered_bankjob1 = 0;
  $.had_area2_message_bankjob1 = 0;
  $.timer_guards_react_bank1 = 0;
  $.timer_alarm_guards_react_bank1 = 0;
  $.player_has_key_message_bank1 = 0;
  $.player_no_key_message_bank1 = 0;
  $.player_had_locker_message_bank1 = 0;
  $.flag_played_card_beep_bank1 = 0;
  $.start_timer_for_message_bank1 = 0;
  $.player_gone_out_bank1 = 0;
  $.escape_car_created_bank1 = 0;

  await playMalibuIntroCutscene();
  spawnStationEntities();
  await rescueAndEscortCam();
  await playCamHouseDropoffCutscene();
}

function cleanup(): void {
  $.flag_player_on_bank1_mission = 0;
  $.safecracker_bankjob1?.removeElegantly();
  $.gun_beach11 = Pickup.Create(nitestick, PickupType.OnStreetSlow, 402.4, -488.3, 12.4);
  $.health_bankjob1?.remove();
  World.SetCarDensityMultiplier(1.0);
  $.door_sliding_bankjob1?.remove();
  $.snore_bank1?.remove();
  $.key_bankjob1?.remove();
  $.alarm_bankjob1?.remove();
  releaseModels(COP, UZI, SENTINEL);
  unloadSpecialChars(3);
  $.sphere_bankjob1?.remove();
  $.sphere2_bankjob1?.remove();
  $.radar_blip_ped1_bankjob1?.remove();
  $.radar_blip_coord1_bankjob1?.remove();
  $.key_blip_bank1?.remove();
  $.spray_shop_blip_bank1?.remove();
  $.timer_mobile_start = Clock.GetGameTimer();

  if ($.mansion_clothes_created === 1) {
    $.mansion_clothes = Pickup.CreateClothes(-384.5, -591.9, 25.3, 1);
  }
  if ($.safehouse_created2 === 1) {
    $.safehouse_clothes2 = Pickup.CreateClothes(-820.2, 1364.1, 66.4, 1);
  }
  if ($.hotel_clothes_created === 1) {
    $.clothes_pickup1 = Pickup.CreateClothes(226.4, -1265.6, 20.1, 1);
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
  if ($.clothes6_created === 1) {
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
  await runMission(
    {
      name: 'assets/bankj1.ts',
      textTable: 'BANKJ1',
      dropoff: DROPOFF,
      reward: 1000,
      passedKey: 'BANK_1',
      progress: 1,
    },
    body,
    cleanup
  );
}
