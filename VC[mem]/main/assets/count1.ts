import {
  FollowRoute,
  Interior,
  PedStat,
  PedType,
  PlayerMood,
  ScriptSound,
  SwitchType,
  TextStyle,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  loadModels,
  releaseModels,
  runCutscene,
  runMission,
  setFixedCamera,
  type Transform,
  type Vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface ShipGuardSpec {
  model: number;
  pos: Vec3;
  heading?: number;
  weapon: WeaponType;
  routeId?: number;
  route?: Vec3[];
  stayInPlace?: boolean;
  pursuesPlayer: boolean;
  runsForAlarm?: boolean;
  stayAlertOnce?: boolean;
  frameSlot: number;
}

interface ShipGuardState {
  spec: ShipGuardSpec;
  ped: Char;
  dead: boolean;
  shouted: boolean;
  alerted: boolean;
  goForAlert: number;
  inAlertPos: number;
}

interface AlarmGuardSlot {
  ped: Char | null;
  state: number;
}

const DROPOFF: Transform = { x: -1045.726, y: -292.454, z: 9.758, heading: 97.607 };
const ALARM_POS: Vec3 = { x: -692.33, y: -1258.94, z: 15.25 };
const CABIN_TARGET: Vec3 = { x: -686.85, y: -1245.43, z: 30.14 };
const ESCAPE_DROPOFF: Vec3 = { x: -1052.579, y: -282.013, z: 10.279 };
const ALARM_SPAWN_POS: Vec3 = { x: -689.73, y: -1259.37, z: 15.24 };

const LOUD_WEAPONS: WeaponType[] = [
  WeaponType.Grenade,
  WeaponType.DetonatorGrenade,
  WeaponType.Molotov,
  WeaponType.Rocket,
  WeaponType.Pistol,
  WeaponType.Python,
  WeaponType.Shotgun,
  WeaponType.Spas12,
  WeaponType.Stubby,
  WeaponType.Ruger,
  WeaponType.Tec9,
  WeaponType.M4,
  WeaponType.Mp5,
  WeaponType.Uzi,
  WeaponType.UziDriveby,
  WeaponType.Flamethrower,
  WeaponType.M60,
  WeaponType.Minigun,
  WeaponType.Chainsaw,
];

const SHIP_GUARD_SPECS: ShipGuardSpec[] = [
  {
    model: GDa,
    pos: { x: -662.12, y: -1326.81, z: 15.26 },
    weapon: WeaponType.Mp5,
    routeId: 0,
    route: [
      { x: -666.06, y: -1318.48, z: 15.26 },
      { x: -673.80, y: -1302.02, z: 15.26 },
      { x: -683.28, y: -1282.11, z: 15.26 },
      { x: -693.41, y: -1258.63, z: 15.24 },
      { x: -699.76, y: -1245.01, z: 15.26 },
      { x: -693.41, y: -1258.63, z: 15.24 },
      { x: -683.28, y: -1282.11, z: 15.26 },
      { x: -673.80, y: -1302.02, z: 15.26 },
      { x: -666.06, y: -1318.48, z: 15.26 },
      { x: -662.12, y: -1326.81, z: 15.26 },
    ],
    pursuesPlayer: true,
    runsForAlarm: true,
    frameSlot: 0,
  },
  {
    model: GDb,
    pos: { x: -659.26, y: -1330.93, z: 15.26 },
    weapon: WeaponType.Mp5,
    routeId: 1,
    route: [
      { x: -653.93, y: -1342.18, z: 15.26 },
      { x: -647.19, y: -1355.40, z: 15.27 },
      { x: -632.47, y: -1382.57, z: 15.29 },
      { x: -647.19, y: -1355.40, z: 15.27 },
      { x: -653.93, y: -1342.18, z: 15.26 },
      { x: -659.26, y: -1330.93, z: 15.26 },
    ],
    pursuesPlayer: true,
    frameSlot: 1,
  },
  {
    model: GDa,
    pos: { x: -609.85, y: -1381.29, z: 15.25 },
    weapon: WeaponType.Mp5,
    routeId: 2,
    route: [
      { x: -615.43, y: -1367.41, z: 15.28 },
      { x: -620.06, y: -1355.03, z: 15.28 },
      { x: -635.64, y: -1363.45, z: 15.28 },
      { x: -620.06, y: -1355.03, z: 15.28 },
      { x: -615.43, y: -1367.41, z: 15.28 },
      { x: -609.85, y: -1381.29, z: 15.25 },
    ],
    pursuesPlayer: true,
    frameSlot: 2,
  },
  {
    model: GDb,
    pos: { x: -627.04, y: -1339.79, z: 15.27 },
    weapon: WeaponType.Mp5,
    routeId: 3,
    route: [
      { x: -630.43, y: -1333.91, z: 15.27 },
      { x: -634.26, y: -1322.39, z: 15.27 },
      { x: -639.33, y: -1307.99, z: 15.26 },
      { x: -642.71, y: -1303.60, z: 15.26 },
      { x: -639.33, y: -1307.99, z: 15.26 },
      { x: -634.26, y: -1322.39, z: 15.27 },
      { x: -630.43, y: -1333.91, z: 15.27 },
      { x: -627.04, y: -1339.79, z: 15.27 },
    ],
    pursuesPlayer: true,
    frameSlot: 3,
  },
  {
    model: GDa,
    pos: { x: -653.46, y: -1279.55, z: 15.26 },
    weapon: WeaponType.Mp5,
    routeId: 4,
    route: [
      { x: -656.61, y: -1271.76, z: 15.26 },
      { x: -660.34, y: -1262.76, z: 15.26 },
      { x: -664.83, y: -1254.11, z: 15.26 },
      { x: -660.34, y: -1262.76, z: 15.26 },
      { x: -656.61, y: -1271.76, z: 15.26 },
      { x: -653.46, y: -1279.55, z: 15.26 },
    ],
    pursuesPlayer: true,
    frameSlot: 4,
  },
  {
    model: GDb,
    pos: { x: -691.13, y: -1260.50, z: 31.93 },
    heading: 180.0,
    weapon: WeaponType.M4,
    stayInPlace: true,
    pursuesPlayer: false,
    stayAlertOnce: true,
    frameSlot: 5,
  },
  {
    model: GDa,
    pos: { x: -667.68, y: -1249.14, z: 31.93 },
    heading: 180.0,
    weapon: WeaponType.M4,
    stayInPlace: true,
    pursuesPlayer: false,
    stayAlertOnce: true,
    frameSlot: 6,
  },
  {
    model: GDb,
    pos: { x: -690.94, y: -1218.18, z: 15.28 },
    weapon: WeaponType.Mp5,
    routeId: 5,
    route: [
      { x: -698.00, y: -1221.23, z: 15.28 },
      { x: -690.94, y: -1218.18, z: 15.28 },
    ],
    pursuesPlayer: true,
    frameSlot: 7,
  },
  {
    model: GDb,
    pos: { x: -690.69, y: -1229.06, z: 22.46 },
    heading: 33.0,
    weapon: WeaponType.Mp5,
    stayInPlace: true,
    pursuesPlayer: false,
    stayAlertOnce: true,
    frameSlot: 8,
  },
  {
    model: GDb,
    pos: { x: -689.14, y: -1242.03, z: 30.14 },
    heading: 100.0,
    weapon: WeaponType.Mp5,
    stayInPlace: true,
    pursuesPlayer: false,
    stayAlertOnce: true,
    frameSlot: 9,
  },
  {
    model: GDa,
    pos: { x: -670.709, y: -1296.564, z: 18.940 },
    heading: 146.102,
    weapon: WeaponType.M4,
    stayInPlace: true,
    pursuesPlayer: false,
    stayAlertOnce: false,
    frameSlot: -1,
  },
];

let shipGuards: ShipGuardState[] = [];
let alarmSlots: AlarmGuardSlot[] = [];

/** Check whether the player is currently aboard the cargo ship. */
function isPlayerOnShip(): boolean {
  return (
    $.player1.isInAngledArea3D(-716.95, -1218.89, 2.0, -697.73, -1266.50, 50.0, 60.0, false) ||
    $.player1.isInAngledArea3D(-697.73, -1266.50, 2.0, -616.29, -1430.59, 50.0, 60.0, false)
  );
}

/** Sound the ship's alarm loop and alert all guards. */
function raiseShipAlarm(): void {
  if ($.alarm_raised_count1 !== 0) {
    return;
  }
  $.alarm_count1 = Sound.AddContinuous(ALARM_POS.x, ALARM_POS.y, ALARM_POS.z, ScriptSound.SoundBankAlarmLoop);
  $.flag_all_guards_react_count1 = 1;
  $.alarm_raised_count1 = 1;
}

/** Return true if a ped was damaged by any loud firearm or explosive. */
function wasDamagedByLoudWeapon(ped: Char): boolean {
  let i: number;

  for (i = 0; i < LOUD_WEAPONS.length; i++) {
    if (ped.hasBeenDamagedByWeapon(LOUD_WEAPONS[i])) {
      return true;
    }
  }
  return false;
}

/** Play the Printworks intro cutscene (cnt_1a) and optional taxi shortcut tutorial. */
async function playPrintworksIntroCutscene(): Promise<void> {
  await runCutscene({
    name: 'cnt_1a',
    offset: { x: -1064.103, y: -276.39, z: 11.066 },
    areaVisible: Interior.PrintWorks,
    sceneLoadPos: { x: -1070.05, y: -280.06, z: 11.09 },
    playerPos: { x: -1059.8411, y: -278.7214, z: 10.4044, heading: 272.2088 },
    fadeInMs: 2000,
    fadeOutMs: 2000,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSkelly', anim: 'CSkelly' },
    ],
    lines: [
      { time: 11104, key: 'CM1_A' },
      { time: 15668, key: 'CM1_B' },
      { time: 18152, key: 'CM1_N' },
      { time: 21286, key: 'CM1_C' },
      { time: 25141, key: 'CM1_D' },
      { time: 28808, key: 'CM1_E' },
      { time: 31680, key: 'CM1_F' },
      { time: 37694, key: 'CM1_G' },
      { time: 40520, key: 'CM1_H' },
      { time: 41862, key: 'CM1_I' },
      { time: 46771, key: 'CM1_J' },
      { time: 51081, key: 'CM1_K' },
      { time: 51973, key: 'CM1_L' },
      { time: 54422, key: 'CM1_M' },
    ],
    endTime: 57968,
  });

  Streaming.SetAreaVisible(Interior.MainMap);
  Camera.SetBehindPlayer();
  Streaming.LoadScene(-1059.8411, -278.7214, 10.4044);
  $.player1.setMood(PlayerMood.Calm, 60000);
  Shortcut.SetUpTaxi(-1047.664, -298.188, 11.0, 266.280, 512.591, -74.900, 9.573, 189.24);

  if ($.flag_had_taxi_jump_help === 0) {
    $.player1.setControl(false);
    Game.SetPoliceIgnorePlayer($.player1, true);
    Game.SetEveryoneIgnorePlayer($.player1, true);
  }

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, 1);

  Audio.LoadMissionAudio(2, 'CNT1_1' as any);
  await loadModels(GDa, GDb, mp5lng, M4);
  while (!Audio.HasMissionAudioLoaded(2)) {
    await asyncWait(0);
  }
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  if ($.flag_had_taxi_jump_help === 0) {
    await asyncWait(100);
    World.ClearArea(-1042.921, -304.553, 12.463, 1.0, false);
    setFixedCamera({ x: -1042.921, y: -304.553, z: 12.463 }, { x: -1043.434, y: -303.718, z: 12.266 }, SwitchType.JumpCut);
    Text.PrintNow('TAXSHRT', 10000, TextStyle.Middle);
    TIMERA = 0;
    while (TIMERA < 6000) {
      await asyncWait(0);
    }
    Text.ClearThisPrint('TAXSHRT');
    Hud.SwitchWidescreen(false);
    $.player1.setControl(true);
    Game.SetPoliceIgnorePlayer($.player1, false);
    Game.SetEveryoneIgnorePlayer($.player1, false);
    Camera.SetBehindPlayer();
    Camera.RestoreJumpcut();
    $.flag_had_taxi_jump_help = 1;
  }
}

/** Drive to the Malibu Club and play the Kent Paul cutscene (cnt_1b). */
async function goToMalibuAndPlayCutscene(): Promise<void> {
  let startTimer: number;

  Text.PrintNow('CM1_5', 5000, TextStyle.Middle);
  $.radar_blip_malibu_count1 = Blip.AddForCoord(491.0, -77.7, 10.4);

  $.malibu_doors.delete();
  $.malibu_doors = ScriptObject.CreateNoOffset(od_clbdr_open, 490.34, -77.017, 11.598);
  $.flag_malibu_doors_open = 1;
  $.flag_malibu_doors_closed = 0;

  while (!$.player1.locateAnyMeans3D(491.0, -77.7, 10.4, 3.0, 3.0, 3.0, true)) {
    await asyncWait(0);
  }

  $.player1.setControl(false);
  $.radar_blip_malibu_count1.remove();
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1500, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  startTimer = Clock.GetGameTimer();
  while (!$.player1.canStartMission() && Clock.GetGameTimer() - startTimer < 5000) {
    await asyncWait(0);
  }

  $.player1.makeSafeForCutscene();
  World.SwitchRubbish(false);
  Streaming.Switch(false);
  World.SetExtraColors(1, false);

  World.ClearArea(493.1, -82.4, 9.8, 1.0, true);
  if ($.player1.isInAnyCar()) {
    $.car2_count1 = $.scplayer.storeCarIsIn();
    if (!Car.IsDead($.car2_count1)) {
      $.car2_count1.setCoordinates(496.3, -82.8, 9.0);
      $.car2_count1.setHeading(116.6);
    }
    $.scplayer.warpFromCarToCoord(493.1, -82.4, 9.8);
  } else {
    $.player1.setCoordinates(493.1, -82.4, 9.8);
  }
  $.player1.setHeading(220.0);

  await runCutscene({
    name: 'cnt_1b',
    offset: { x: 476.972, y: -65.499, z: 8.943 },
    areaVisible: Interior.MalibuClub,
    sceneLoadPos: { x: 470.495, y: -57.014, z: 10.04 },
    fadeInMs: 2000,
    fadeOutMs: 2000,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSkent', anim: 'CSkent' },
      { slot: 3, specialId: SPECIAL03, model: 'floozya', anim: 'floozya' },
    ],
    lines: [
      { time: 7872, key: 'CM1_2A' },
      { time: 12284, key: 'CM1_2B' },
      { time: 14399, key: 'CM1_2C' },
      { time: 17102, key: 'CM1_2D' },
      { time: 18528, key: 'CM1_2E' },
      { time: 20285, key: 'CM1_2F' },
      { time: 21336, key: 'CM1_2G' },
      { time: 24945, key: 'CM1_2H' },
      { time: 31191, key: 'CM1_2I' },
      { time: 33488, key: 'CM1_2J' },
      { time: 37791, key: 'CM1_2K' },
      { time: 40783, key: 'CM1_2L' },
      { time: 43496, key: 'CM1_2M' },
    ],
    endTime: 47160,
  });

  $.malibu_doors.delete();
  $.malibu_doors = ScriptObject.CreateNoOffset(od_clbdr_close, 490.34, -77.017, 11.598);
  $.malibu_doors.dontRemove();
  $.flag_malibu_doors_closed = 1;
  $.flag_malibu_doors_open = 0;
  $.flag_player_on_counter_1 = 0;
  $.flag_player_in_malibu = 0;

  Text.PrintBig('BEACH3', 3000, TextStyle.BottomRight);
  Streaming.SetAreaVisible(Interior.MainMap);
  World.ClearExtraColors(false);
  Camera.SetBehindPlayer();
  Streaming.LoadScene(493.1, -82.4, 9.8);
  $.player1.setMood(PlayerMood.Angry, 60000);

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, 1);
}

/** Stream ship collision and spawn all 11 security guards and patrol routes. */
async function spawnShipGuards(): Promise<void> {
  let i: number, j: number, spec: ShipGuardSpec, ped: Char, pt: Vec3;

  Text.PrintNow('CM1_1', 5000, TextStyle.Middle);
  Text.Print('CM1_2', 5000, TextStyle.Middle);
  $.radar_blip_target_count1 = Blip.AddForCoord(CABIN_TARGET.x, CABIN_TARGET.y, CABIN_TARGET.z);
  $.sphere_count1 = Sphere.Create(CABIN_TARGET.x, CABIN_TARGET.y, CABIN_TARGET.z, 1.5);

  $.ground_z = 0.0;
  while ($.ground_z < 10.0) {
    await asyncWait(0);
    $.ground_z = World.GetGroundZFor3DCoord(CABIN_TARGET.x, CABIN_TARGET.y, CABIN_TARGET.z);
  }

  shipGuards = [];
  for (i = 0; i < SHIP_GUARD_SPECS.length; i++) {
    spec = SHIP_GUARD_SPECS[i];
    ped = Char.Create(PedType.Gang5, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
    $.counter_blokes_alive_count1++;
    if (spec.heading !== undefined) {
      ped.setHeading(spec.heading);
    }
    ped.clearThreatSearch();
    ped.giveWeapon(spec.weapon, 30000);
    ped.setThreatSearch(1);
    if (spec.stayInPlace) {
      ped.setStayInSamePlace(true);
    }
    if (spec.route && spec.routeId !== undefined) {
      for (j = 0; j < spec.route.length; j++) {
        pt = spec.route[j];
        Path.AddRoutePoint(spec.routeId, pt.x, pt.y, pt.z);
      }
      ped.setObjFollowRoute(spec.routeId, FollowRoute.Loop);
    }
    shipGuards.push({
      spec,
      ped,
      dead: false,
      shouted: false,
      alerted: false,
      goForAlert: 0,
      inAlertPos: 0,
    });
  }

  alarmSlots = [];
  for (i = 0; i < 8; i++) {
    alarmSlots.push({ ped: null, state: 0 });
  }
}

/** Update a single ship guard's death, loud-weapon detection, and alert reaction. */
function tickSingleShipGuard(guard: ShipGuardState): void {
  if (guard.dead) {
    return;
  }

  if (Char.IsDead(guard.ped)) {
    $.counter_blokes_alive_count1--;
    if ($.timer_shooting_started_count1 === 0 && wasDamagedByLoudWeapon(guard.ped)) {
      $.timer_shooting_started_count1 = 1;
    }
    guard.ped.markAsNoLongerNeeded();
    guard.dead = true;
    return;
  }

  if ($.flag_player_been_on_boat_count1 !== 1) {
    return;
  }
  if (
    !guard.ped.hasSpottedPlayer($.player1) &&
    !guard.ped.canSeeDeadChar(PedType.Gang5) &&
    $.alarm_raised_count1 !== 1 &&
    $.flag_all_guards_react_count1 !== 1
  ) {
    return;
  }

  if ($.alarm_raised_count1 === 0) {
    if (!guard.shouted) {
      Text.PrintNow('CM1_3', 5000, TextStyle.Middle);
      if (!guard.spec.runsForAlarm) {
        $.guard1_alarm_run_count1 = 1;
      }
      $.flag_all_guards_react_count1 = 1;
      guard.shouted = true;
    }

    if (guard.spec.runsForAlarm) {
      if (guard.inAlertPos === 0 || $.guard1_alarm_run_count1 === 1) {
        if (guard.goForAlert === 0) {
          guard.ped.followPath(-697.39, -1250.62, 15.24, 0.5, 1);
          guard.goForAlert = 1;
        }
        if (guard.goForAlert === 1 && guard.ped.locateOnFoot2D(-697.39, -1250.62, 1.0, 1.0, false)) {
          raiseShipAlarm();
          guard.ped.followPath($.player_x_count1, $.player_y_count1, $.player_z_count1, 0.5, 1);
          guard.ped.setThreatSearch(1);
          guard.ped.setObjKillPlayerOnFoot($.player1);
          $.flag_all_guards_react_count1 = 1;
          guard.inAlertPos = 1;
          guard.goForAlert = 2;
        }
      }
      return;
    }
  }

  if (guard.spec.pursuesPlayer) {
    guard.ped.followPath($.player_x_count1, $.player_y_count1, $.player_z_count1, 0.5, 1);
    guard.ped.setObjKillPlayerOnFoot($.player1);
  } else if (guard.spec.stayAlertOnce && !guard.alerted) {
    guard.ped.setObjKillPlayerOnFoot($.player1);
    guard.alerted = true;
  }
}

/** Spawn reinforcement guards from the ship's interior and manage their AI. */
function tickAlarmReinforcements(): void {
  let i: number, slotIdx: number, guard: AlarmGuardSlot;

  if ($.alarm_raised_count1 !== 1) {
    return;
  }
  if ($.flag_timer_started_count1 === 0) {
    TIMERB = 0;
    $.flag_timer_started_count1 = 1;
  }

  if ($.total_guards_created_count1 <= 40 && $.counter_blokes_alive_count1 < 6) {
    if ($.flag_created_bloke_in_area_count1 === 2) {
      TIMERB = 0;
      $.flag_created_bloke_in_area_count1 = 0;
    }
    if (
      !World.IsAreaOccupied(-693.25, -1257.23, 14.0, -685.06, -1261.67, 17.0, false, true, true, false, false) &&
      TIMERB >= 3000 &&
      $.flag_created_bloke_in_area_count1 === 0
    ) {
      $.guard_number_count1 = -1 as any;
      for (i = 0; i < alarmSlots.length; i++) {
        if (alarmSlots[i].state === 0 || alarmSlots[i].state === 2) {
          World.ClearArea(ALARM_SPAWN_POS.x, ALARM_SPAWN_POS.y, ALARM_SPAWN_POS.z, 1.0, false);
          alarmSlots[i].ped = Char.Create(PedType.Gang5, GDa, ALARM_SPAWN_POS.x, ALARM_SPAWN_POS.y, ALARM_SPAWN_POS.z);
          alarmSlots[i].state = 1;
          $.guard_number_count1 = alarmSlots[i].ped as Char;
          break;
        }
      }
      if (!Char.IsDead($.guard_number_count1) && +$.guard_number_count1 !== -1) {
        $.guard_number_count1.setPersonality(PedStat.ToughGuy);
        $.guard_number_count1.setHeading(204.71);
        $.guard_number_count1.setObjRunToCoord(-688.40, -1262.07);
        $.counter_blokes_alive_count1++;
        $.total_guards_created_count1++;
        $.flag_created_bloke_in_area_count1 = 1;
      }
    }
  }

  if ($.flag_created_bloke_in_area_count1 === 1) {
    if (Char.IsDead($.guard_number_count1)) {
      $.flag_created_bloke_in_area_count1 = 2;
    } else if ($.guard_number_count1.locateOnFoot2D(-688.40, -1262.07, 1.0, 1.0, false)) {
      $.guard_number_count1.giveWeapon(WeaponType.Mp5, 30000);
      $.guard_number_count1.followPath($.player_x_count1, $.player_y_count1, $.player_z_count1, 0.5, 1);
      $.guard_number_count1.setObjKillPlayerOnFoot($.player1);
      $.flag_created_bloke_in_area_count1 = 2;
    }
  }

  slotIdx = $.frame_counter_count1 - 10;
  if (slotIdx >= 0 && slotIdx < alarmSlots.length) {
    guard = alarmSlots[slotIdx];
    if (guard.state === 1 && guard.ped) {
      if (Char.IsDead(guard.ped)) {
        guard.ped.removeElegantly();
        $.counter_blokes_alive_count1--;
        guard.state = 2;
      } else {
        guard.ped.followPath($.player_x_count1, $.player_y_count1, $.player_z_count1, 0.5, 1);
        guard.ped.setObjKillPlayerOnFoot($.player1);
      }
    }
  }
}

/** Run per-frame guard checks and alarm reinforcement ticks. */
function tickGuardsAndAlarm(): void {
  let i: number;

  for (i = 0; i < shipGuards.length; i++) {
    if (shipGuards[i].spec.frameSlot === $.frame_counter_count1 || shipGuards[i].spec.frameSlot === -1) {
      tickSingleShipGuard(shipGuards[i]);
    }
  }
  tickAlarmReinforcements();
}

/** Keep guard timers and reinforcement AI ticking during the cabin interrogation cutscene. */
function tickDuringMiniCut(): void {
  $.game_time_count1 = Clock.GetGameTimer();
  if ($.flag_all_guards_react_count1 === 1) {
    if ($.timer_guards_react_count1 === 0) {
      $.timer_started_count1 = $.game_time_count1;
      $.timer_guards_react_count1 = 1;
    }
    if ($.timer_guards_react_count1 === 1 && $.game_time_count1 - $.timer_started_count1 >= 1000) {
      $.timer_guards_react_count1 = 2;
    }
    if ($.timer_alarm_guards_react_count1 === 0) {
      $.timer_started_alarm_count1 = $.game_time_count1;
      $.timer_guards_react_count1 = 1;
    }
    if ($.timer_alarm_guards_react_count1 === 1 && $.game_time_count1 - $.timer_started_alarm_count1 >= 1000) {
      $.timer_alarm_guards_react_count1 = 2;
    }
  }
  tickGuardsAndAlarm();
}

/** Play the brief cabin interrogation cutscene once the player reaches the officer's room. */
async function playCabinInterrogationCutscene(): Promise<void> {
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetPoliceIgnorePlayer($.player1, true);
  $.scplayer = $.player1.getChar();

  World.ClearArea(-684.90, -1248.98, 30.14, 2.0, false);
  World.ClearArea(CABIN_TARGET.x, CABIN_TARGET.y, CABIN_TARGET.z, 2.0, false);
  setFixedCamera({ x: -691.09, y: -1242.906, z: 31.45 }, { x: -690.182, y: -1243.30, z: 31.46 }, SwitchType.JumpCut);

  $.scplayer.setObjGotoCoordOnFoot(-684.90, -1248.98);
  TIMERA = 0;
  while (!$.scplayer.locateOnFoot2D(-684.90, -1248.98, 0.5, 0.5, false)) {
    await asyncWait(0);
    tickDuringMiniCut();
    if (TIMERA >= 6000 && !$.scplayer.locateOnFoot2D(-684.90, -1248.98, 0.5, 0.5, false)) {
      $.scplayer.setCoordinates(-684.90, -1248.98, 30.14);
    }
  }

  Audio.PlayMissionAudio(2);
  Text.PrintNow('CNT1_1', 5000, TextStyle.Middle);
  Audio.LoadMissionAudio(1, 'CNT1_2' as any);
  while (!Audio.HasMissionAudioFinished(2)) {
    await asyncWait(0);
    tickDuringMiniCut();
  }
  Text.ClearThisPrint('CNT1_1');

  while (!Audio.HasMissionAudioLoaded(1)) {
    await asyncWait(0);
    tickDuringMiniCut();
  }
  Audio.PlayMissionAudio(1);
  Text.PrintNow('CNT1_2', 5000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(1)) {
    await asyncWait(0);
    tickDuringMiniCut();
  }
  Text.ClearThisPrint('CNT1_2');

  $.scplayer.setCoordinates(-685.59, -1247.87, 30.14);
  $.scplayer.setHeading(32.24);
  World.ClearArea(CABIN_TARGET.x, CABIN_TARGET.y, CABIN_TARGET.z, 2.0, false);
  World.ClearArea(-684.90, -1248.98, 30.14, 2.0, false);
  $.scplayer.setObjGotoCoordOnFoot(CABIN_TARGET.x, CABIN_TARGET.y);

  TIMERB = 0;
  while (!$.scplayer.locateOnFoot2D(CABIN_TARGET.x, CABIN_TARGET.y, 0.5, 0.5, false)) {
    await asyncWait(0);
    tickDuringMiniCut();
    if (TIMERB >= 4000 && !$.scplayer.locateOnFoot2D(CABIN_TARGET.x, CABIN_TARGET.y, 0.5, 0.5, false)) {
      $.scplayer.setCoordinates(CABIN_TARGET.x, CABIN_TARGET.y, 30.14);
    }
  }

  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Camera.SetInFrontOfPlayer();
  Camera.RestoreJumpcut();
  $.flag_had_mini_cut_count1 = 1;
}

/** Release all ship and alarm guards once the player leaves the dockyard. */
function releaseShipGuards(): void {
  let i: number;

  $.alarm_count1?.remove();
  for (i = 0; i < shipGuards.length; i++) {
    shipGuards[i].ped.markAsNoLongerNeeded();
  }
  for (i = 0; i < alarmSlots.length; i++) {
    alarmSlots[i].ped?.markAsNoLongerNeeded();
  }
  $.done_mini_cleanup_count1 = 1;
}

/** Infiltrate the ship, interrogate the officer, and escape off the boat. */
async function infiltrateShipAndEscape(): Promise<void> {
  let pos: Vec3;

  while ($.flag_had_escape_message_count1 < 2) {
    await asyncWait(0);
    $.frame_counter_count1 = ($.frame_counter_count1 + 1) % 18;

    if ($.flag_had_escape_message_count1 >= 1 && !isPlayerOnShip()) {
      if ($.done_mini_cleanup_count1 === 0) {
        releaseShipGuards();
      }
      $.flag_had_escape_message_count1 = 2;
    }

    $.game_time_count1 = Clock.GetGameTimer();
    pos = $.player1.getCoordinates();
    $.player_x_count1 = pos.x;
    $.player_y_count1 = pos.y;
    $.player_z_count1 = pos.z;

    if (isPlayerOnShip()) {
      $.flag_player_been_on_boat_count1 = 1;
    }

    if ($.flag_player_got_info_count1 === 0 && $.player1.locateOnFoot2D(CABIN_TARGET.x, CABIN_TARGET.y, 0.5, 0.5, false)) {
      $.sphere_count1.remove();
      $.radar_blip_target_count1.remove();
      $.flag_player_got_info_count1 = 1;
    }

    if ($.flag_player_got_info_count1 === 1) {
      if ($.flag_had_mini_cut_count1 === 0) {
        await playCabinInterrogationCutscene();
      } else if ($.flag_had_escape_message_count1 === 0) {
        Text.PrintNow('CM1_6', 5000, TextStyle.Middle);
        $.player1.alterWantedLevelNoDrop(2);
        $.radar_blip_escape_count1 = Blip.AddForCoord(ESCAPE_DROPOFF.x, ESCAPE_DROPOFF.y, ESCAPE_DROPOFF.z);
        raiseShipAlarm();
        $.flag_had_escape_message_count1 = 1;
      }
    }

    tickGuardsAndAlarm();

    if ($.timer_shooting_started_count1 === 1) {
      TIMERA = 0;
      $.timer_shooting_started_count1 = 2;
    } else if ($.timer_shooting_started_count1 === 2 && TIMERA >= 30000) {
      raiseShipAlarm();
    }
  }
}

/** Return to the Printworks and play the arrival cutscene. */
async function deliverInfoToPrintworks(): Promise<void> {
  $.blob_flag = 1;
  while (!$.player1.locateStoppedAnyMeans3D(ESCAPE_DROPOFF.x, ESCAPE_DROPOFF.y, ESCAPE_DROPOFF.z, 3.0, 3.0, 3.0, Boolean($.blob_flag))) {
    await asyncWait(0);
  }
  $.radar_blip_escape_count1.remove();

  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);

  World.ClearArea(-1063.095, -286.610, 14.163, 1.0, false);
  setFixedCamera({ x: -1063.095, y: -286.610, z: 14.163 }, { x: -1062.265, y: -286.498, z: 13.616 }, SwitchType.JumpCut);

  if ($.player1.isInAnyCar()) {
    $.car_count1 = $.player1.storeCarIsIn();
    $.scplayer.setObjLeaveCar($.car_count1);
    while ($.player1.isInCar($.car_count1)) {
      await asyncWait(0);
      if (Car.IsDead($.car_count1)) {
        return FAIL('mission_failed');
      }
    }
  }

  $.scplayer.setObjGotoCoordOnFoot(-1061.465, -287.322);
  TIMERA = 0;
  TIMERB = 0;
  while (TIMERA < 4000) {
    await asyncWait(0);
  }

  Camera.RestoreJumpcut();
  $.scplayer.setIdle();
  $.player1.setCoordinates(-1059.214, -285.815, 10.22);
  $.player1.setHeading(289.0);
  Camera.SetInFrontOfPlayer();
  Hud.SwitchWidescreen(false);
  await asyncWait(300);

  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  $.flag_counter_mission1_passed = 1;
}

async function body(): Promise<void> {
  $.flag_player_on_counter_1 = 1;
  $.flag_player_got_info_count1 = 0;
  $.alarm_raised_count1 = 0;
  $.flag_all_guards_react_count1 = 0;
  $.flag_player_been_on_boat_count1 = 0;
  $.total_guards_created_count1 = 0;
  $.counter_blokes_alive_count1 = 0;
  $.flag_created_bloke_in_area_count1 = 0;
  $.flag_timer_started_count1 = 0;
  $.flag_had_mini_cut_count1 = 0;
  $.flag_had_escape_message_count1 = 0;
  $.timer_guards_react_count1 = 0;
  $.timer_alarm_guards_react_count1 = 0;
  $.frame_counter_count1 = 0;
  $.done_mini_cleanup_count1 = 0;
  $.timer_shooting_started_count1 = 0;
  $.guard1_alarm_run_count1 = 0;
  shipGuards = [];
  alarmSlots = [];

  await playPrintworksIntroCutscene();
  await goToMalibuAndPlayCutscene();
  await spawnShipGuards();
  await infiltrateShipAndEscape();
  await deliverInfoToPrintworks();
}

function cleanup(): void {
  let i: number;

  for (i = 0; i < 6; i++) {
    Path.RemoveRoute(i);
  }
  $.malibu_doors?.delete();
  $.malibu_doors = ScriptObject.CreateNoOffset(od_clbdr_close, 490.34, -77.017, 11.598);
  $.malibu_doors.dontRemove();
  $.flag_malibu_doors_closed = 1;
  $.flag_malibu_doors_open = 0;
  $.flag_player_on_counter_1 = 0;
  $.flag_player_in_malibu = 0;

  Shortcut.ClearTaxi();
  releaseModels(GDa, GDb, mp5lng, M4);
  $.radar_blip_escape_count1?.remove();
  $.sphere_count1?.remove();
  $.alarm_count1?.remove();
  $.radar_blip_target_count1?.remove();
  $.radar_blip_malibu_count1?.remove();
  $.timer_mobile_start = Clock.GetGameTimer();
}

export default async function (): Promise<void> {
  await runMission(
    {
      name: 'assets/count1.ts',
      textTable: 'COUNT1',
      dropoff: DROPOFF,
      reward: 2000,
      passedKey: 'CNT_1',
      progress: 1,
    },
    body,
    cleanup
  );
}
