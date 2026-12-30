import {
  BlipColor,
  Button,
  CarLock,
  Fade,
  FollowRoute,
  Interior,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  RadioChannel,
  ScriptSound,
  SwitchType,
  TempAction,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  addCoordBlip,
  clearArea,
  createObjectAt,
  createPickupAt,
  fadeIn,
  fadeOut,
  loadMissionAudio,
  loadModels,
  loadSpecialChars,
  locatePlayerAnyMeans,
  locatePlayerOnFoot,
  releaseModels,
  restoreCameraBehindPlayer,
  runCutscene,
  setFixedCamera,
  setPlayerTransform,
  spawnPed,
  spawnVehicle,
  unloadSpecialChars,
  vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';
import { cloth9 } from '../ambient/pickups.ts';

const PARTICLE_TEARGAS = 23;
const THREAT_PLAYER1 = 1;
const THREAT_COP = 64;
const THREAT_GANG_SECURITY = 2048;
const THREAT_SPECIAL = 524288;

interface BankPedSpawn {
  pedType: number;
  model: number;
  pos: Transform;
  stat: number;
  cornerPos: Vec3;
  cornerHeading: number;
  isCop?: boolean;
}

interface CameraShot {
  pos: Vec3;
  lookAt: Vec3;
}

interface AudioLine {
  audio: string;
  gxt: string;
  clearAfter?: boolean;
}

const INTRO_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 3659, key: 'BNK4_A' },
  { time: 7265, key: 'BNK4_B' },
  { time: 11744, key: 'BNK4_C' },
  { time: 16951, key: 'BNK4_D' },
  { time: 18806, key: 'BNK4_E' },
  { time: 24030, key: 'BNK4_F' },
  { time: 28243, key: 'BNK4_G' },
  { time: 34410, key: 'BNK4_H' },
  { time: 39555, key: 'BNK4_I' },
  { time: 46880, key: 'BNK4_J' },
  { time: 49700, key: 'BNK4_K' },
  { time: 52105, key: 'BNK4_L' },
];

const CONV1_CAR_LINES: AudioLine[] = [
  { audio: 'BNK4_3B', gxt: 'BNK4_3B' },
  { audio: 'BNK4_3C', gxt: 'BNK4_3C' },
  { audio: 'BNK4_3D', gxt: 'BNK4_3D' },
  { audio: 'BNK4_3E', gxt: 'BNK4_3E' },
  { audio: 'BNK4_3F', gxt: 'BNK4_3F', clearAfter: true },
];

const CONV2_CAR_LINES: AudioLine[] = [
  { audio: 'BNK4_3I', gxt: 'BNK4_3I', clearAfter: true },
  { audio: 'BNK4_3J', gxt: 'BNK4_3J' },
];

const CONV3_DAMAGE_LINES: AudioLine[] = [
  { audio: 'BNK4_3M', gxt: 'BNK4_3M' },
  { audio: 'BNK4_3O', gxt: 'BNK4_3O' },
  { audio: 'BNK4_3P', gxt: 'BNK4_3P' },
  { audio: 'BNK4_3Q', gxt: 'BNK4_3Q' },
  { audio: 'BNK4_3R', gxt: 'BNK4_3R' },
  { audio: 'BNK4_3S', gxt: 'BNK4_3S', clearAfter: true },
  { audio: 'BNK4_3T', gxt: 'BNK4_3T' },
  { audio: 'BNK4_3U', gxt: 'BNK4_3U' },
];

const BANK_HOSTAGE_SPAWNS: BankPedSpawn[] = [
  { pedType: PedType.CivFemale, model: WFYBU, pos: { x: -904.7, y: -328.6, z: 12.49, heading: 190.0 }, stat: PedStat.GeekGirl, cornerPos: vec3(-923.4, -336.6, 12.4), cornerHeading: 88.0 },
  { pedType: PedType.CivFemale, model: HFYBU, pos: { x: -910.1, y: -328.6, z: 12.49, heading: 190.0 }, stat: PedStat.GeekGirl, cornerPos: vec3(-923.0, -335.6, 12.4), cornerHeading: 98.0 },
  { pedType: PedType.CivFemale, model: HFYBU, pos: { x: -912.5, y: -328.6, z: 12.49, heading: 190.0 }, stat: PedStat.SensibleGirl, cornerPos: vec3(-923.8, -334.3, 12.4), cornerHeading: 90.0 },
  { pedType: PedType.CivFemale, model: WFYBU, pos: { x: -907.5, y: -353.6, z: 12.49, heading: 10.0 }, stat: PedStat.GeekGirl, cornerPos: vec3(-918.2, -342.0, 12.4), cornerHeading: 82.0 },
  { pedType: PedType.CivFemale, model: WFYBU, pos: { x: -910.2, y: -353.6, z: 12.49, heading: 10.0 }, stat: PedStat.SensibleGirl, cornerPos: vec3(-918.0, -344.0, 12.4), cornerHeading: 90.0 },
  { pedType: PedType.CivFemale, model: HFYBU, pos: { x: -915.3, y: -353.6, z: 12.49, heading: 10.0 }, stat: PedStat.GeekGirl, cornerPos: vec3(-917.8, -346.0, 12.4), cornerHeading: 93.0 },
  { pedType: PedType.CivFemale, model: WFYBU, pos: { x: -920.36, y: -343.7, z: 14.6, heading: 65.0 }, stat: PedStat.SensibleGirl, cornerPos: vec3(-917.0, -345.0, 12.4), cornerHeading: 93.0 },
  { pedType: PedType.CivMale, model: WMORI, pos: { x: -921.76, y: -345.15, z: 12.49, heading: 310.0 }, stat: PedStat.SensibleGuy, cornerPos: vec3(-917.0, -343.0, 12.4), cornerHeading: 93.0 },
  { pedType: PedType.CivMale, model: GDa, pos: { x: -917.3, y: -340.0, z: 12.49, heading: 270.0 }, stat: PedStat.StdMission, cornerPos: vec3(-923.0, -337.7, 12.4), cornerHeading: 90.0, isCop: true },
  { pedType: PedType.CivMale, model: GDb, pos: { x: -908.0, y: -347.77, z: 12.49, heading: 270.0 }, stat: PedStat.StdMission, cornerPos: vec3(-923.5, -338.6, 12.4), cornerHeading: 93.0, isCop: true },
  { pedType: PedType.CivMale, model: GDa, pos: { x: -919.14, y: -336.0, z: 12.49, heading: 130.0 }, stat: PedStat.StdMission, cornerPos: vec3(-924.0, -339.6, 12.4), cornerHeading: 84.0, isCop: true },
];

const SURVEILLANCE_SHOTS: CameraShot[] = [
  { pos: vec3(-916.4, -330.55, 15.86), lookAt: vec3(-922.5, -338.75, 13.44) },
  { pos: vec3(-910.7, -351.9, 16.0), lookAt: vec3(-901.5, -342.45, 13.7) },
  { pos: vec3(-926.3, -339.6, 20.5), lookAt: vec3(-931.0, -345.9, 17.47) },
  { pos: vec3(-959.0, -328.4, 17.85), lookAt: vec3(-963.5, -334.6, 15.6) },
  { pos: vec3(-933.4, -340.23, 9.5), lookAt: vec3(-936.67, -344.34, 7.8) },
  { pos: vec3(-936.8, -343.7, 9.1), lookAt: vec3(-942.15, -343.74, 7.4) },
];

const GAS_CANISTER_SPAWNS: { pos: Vec3; velX: number }[] = [
  { pos: vec3(-900.7, -333.88, 14.73), velX: -0.5 },
  { pos: vec3(-900.7, -348.4, 14.73), velX: -0.5 },
  { pos: vec3(-907.307, -336.618, 18.0), velX: 0.0 },
  { pos: vec3(-907.307, -345.504, 18.0), velX: 0.0 },
  { pos: vec3(-915.401, -336.6184, 18.0), velX: 0.0 },
  { pos: vec3(-915.401, -345.50, 18.0), velX: 0.0 },
];

const OUTSIDE_SWAT_SPAWNS: { pos: Transform; crouch: boolean; killPlayer: boolean }[] = [
  { pos: { x: -875.9, y: -334.0, z: 10.3, heading: 137.0 }, crouch: true, killPlayer: true },
  { pos: { x: -876.39, y: -347.45, z: 10.3, heading: 130.0 }, crouch: true, killPlayer: true },
  { pos: { x: -864.6, y: -341.0, z: 9.9, heading: 95.0 }, crouch: false, killPlayer: true },
  { pos: { x: -868.4, y: -339.98, z: 9.9, heading: 90.0 }, crouch: true, killPlayer: true },
  { pos: { x: -856.3, y: -294.7, z: 10.1, heading: 167.0 }, crouch: true, killPlayer: false },
  { pos: { x: -852.1, y: -304.3, z: 10.1, heading: 140.0 }, crouch: true, killPlayer: false },
];

const MALIBU_SHOWCASE_MODELS: number[] = [
  od_clubout_dy,
  od_clubout_nt,
  od_clubneon,
  od_clubdoors,
  od_clbdr_close,
  od_clbdr_open,
  veg_palmkbb11,
  odnroad01_nt,
  odnroad01_dy,
  od_clubback,
  miamiodnroadxa,
  lodd_build2,
  spad_buildnew,
  veg_palmbig14,
];

const CLEANUP_MODELS: number[] = [
  GDa,
  GDb,
  swat,
  gasgrenade,
  m4,
  mp5lng,
  TAXI,
  python,
  ENFORCER,
  WFYBU,
  HFYBU,
  WMORI,
  ...MALIBU_SHOWCASE_MODELS,
];

let hostageCasualties = 0;
let hostageDeadFlags: boolean[] = [];

function getTimerElapsed(): number {
  $.timer_intro_now = Clock.GetGameTimer();
  $.intro_time_lapsed = $.timer_intro_now - $.timer_intro_start;
  return $.intro_time_lapsed;
}

async function playLine(audioName: string, gxtKey: string, slot: number = MissionAudioSlot.Slot1, clearAfter = true): Promise<void> {
  await loadMissionAudio(slot, audioName);
  Audio.PlayMissionAudio(slot);
  Text.PrintNow(gxtKey, 10000, 1);
  while (!Audio.HasMissionAudioFinished(slot)) {
    await asyncWait(0);
  }
  if (clearAfter) {
    Text.ClearPrints();
  }
}

function getHostages(): Char[] {
  return [
    $.cashier1,
    $.cashier2,
    $.cashier3,
    $.cashier4,
    $.cashier5,
    $.cashier6,
    $.cashier7,
    $.cashier8,
    $.bank_cop_1,
    $.bank_cop_2,
    $.bank_cop_3,
  ];
}

function setHostageWaitStates(ws1: number, ws2: number, ws3: number): void {
  let i: number;
  let cashiers: Char[], cops: Char[];

  cashiers = [$.cashier1, $.cashier2, $.cashier3, $.cashier4, $.cashier5, $.cashier6, $.cashier7, $.cashier8];
  cops = [$.bank_cop_1, $.bank_cop_2, $.bank_cop_3];

  for (i = 0; i < cashiers.length; i++) {
    if (!Char.IsDead(cashiers[i])) {
      cashiers[i].setWaitState(WaitState.False, 0);
      cashiers[i].setWaitState(i === 0 || i === 2 || i === 5 || i === 7 ? ws1 : ws2, 999999);
    }
  }
  for (i = 0; i < cops.length; i++) {
    if (!Char.IsDead(cops[i])) {
      cops[i].setWaitState(WaitState.False, 0);
      cops[i].setWaitState(ws3, 999999);
    }
  }
  if (!Char.IsDead($.bank_manager)) {
    if ($.flag_cop_6 === 1) {
      $.bank_manager.setCrouch(true, 999999);
    } else {
      $.bank_manager.setCrouch(false, 0);
    }
  }
}

function checkHostages(): void {
  let i: number, targetPick: number;
  let hostages: Char[], ped: Char;

  hostages = getHostages();
  for (i = 0; i < hostages.length; i++) {
    if (Char.IsDead(hostages[i]) && !hostageDeadFlags[i]) {
      hostageCasualties++;
      hostageDeadFlags[i] = true;
    }
  }

  if (hostageCasualties > 2 && $.flag_launch_hostage_attack === 0) {
    for (i = 0; i < hostages.length; i++) {
      ped = hostages[i];
      if (!Char.IsDead(ped)) {
        targetPick = Math.floor(Math.random() * 2);
        if (targetPick === 0 && !Char.IsDead($.phil)) {
          ped.setWaitState(WaitState.False, 0);
          ped.setObjKillCharAnyMeans($.phil);
          ped.setStayInSamePlace(false);
        } else if (!Char.IsDead($.cam)) {
          ped.setWaitState(WaitState.False, 0);
          ped.setObjKillCharAnyMeans($.cam);
          ped.setStayInSamePlace(false);
        }
      }
    }
    if (!Char.IsDead($.phil)) {
      $.phil.setThreatSearch(THREAT_GANG_SECURITY);
      $.phil.setThreatSearch(THREAT_COP);
      $.phil.setHeedThreats(true);
      $.phil.followPlayer($.player1);
    }
    if (!Char.IsDead($.cam) && $.flag_cam_downstairs === 0) {
      $.cam.setThreatSearch(THREAT_GANG_SECURITY);
      $.cam.setThreatSearch(THREAT_COP);
      $.cam.setHeedThreats(true);
      $.cam.followPlayer($.player1);
    }
    $.player1.alterWantedLevelNoDrop(3);
    Path.SwitchPedRoadsOn(-414.0, -597.0, 12.0, -332.0, -555.0, 30.0);
    $.flag_launch_hostage_attack = 1;
  }
}

function checkWantedStatus(): void {
  if ($.flag_launch_hostage_attack === 0) {
    $.player1.clearWantedLevel();
  }
}

function checkDeadOrFail(ped: Char, deadGxt: string): void {
  if (Char.IsDead(ped)) {
    Text.PrintNow(deadGxt, 5000, 1);
    FAIL('mission_failed');
  }
}

function checkCarHealthAndCrew(
  ped: Char,
  deadGxt: string,
  leftBehindGxt: string,
  isInCar: boolean,
  leaderFlag: number,
  blipFlag: number,
  blipRef: { blip: Blip }
): { failed: boolean; leaderFlag: number; blipFlag: number } {
  let playerPos: Vec3;

  if (Char.IsDead(ped)) {
    Text.PrintNow(deadGxt, 5000, 1);
    return { failed: true, leaderFlag, blipFlag };
  }

  playerPos = $.player1.getCoordinates();
  if (isInCar) {
    if (!ped.isInCar($.getaway_car)) {
      ped.setObjEnterCarAsPassenger($.getaway_car);
      if (ped.locateAnyMeansCar3D($.getaway_car, 2.5, 2.5, 2.5, false) && !$.player1.isWantedLevelGreater(0)) {
        ped.setRunning(false);
      } else {
        ped.setRunning(true);
      }
    }
  } else {
    if ($.player1.locateAnyMeansChar2D(ped, 4.0, 4.0, false)) {
      if (leaderFlag === 0) {
        ped.setObjNoObj();
        ped.followPlayer($.player1);
        leaderFlag = 1;
      }
    } else {
      ped.leaveGroup();
      ped.setObjRunToCoord(playerPos.x, playerPos.y);
      leaderFlag = 0;
    }
  }

  if (!$.player1.locateAnyMeansChar2D(ped, 20.0, 20.0, false)) {
    if (blipFlag === 0) {
      Text.PrintNow(leftBehindGxt, 5000, 1);
      $.mission_blip.remove();
      blipRef.blip = Blip.AddForChar(ped);
      blipFlag = 1;
    }
  } else if (blipFlag === 1) {
    blipRef.blip.remove();
    blipFlag = 0;
  }

  return { failed: false, leaderFlag, blipFlag };
}

async function exitBankInterior(): Promise<void> {
  await fadeOut(1500);
  World.ClearExtraColors(false);
  World.SetCarDensityMultiplier(1.0);
  World.SwitchRubbish(true);
  Streaming.SetAreaVisible(Interior.MainMap);
  Path.SwitchPedRoadsOff(-956.0, -355.0, 5.0, -898.0, -328.0, 25.0);
  clearArea(vec3(-893.0, -341.0, 13.5), 1.0, false);
  Streaming.LoadScene(-893.0, -341.0, 13.5);
  setPlayerTransform($.player1, { x: -893.0, y: -341.0, z: 12.0, heading: 270.0 });
  $.flag_player_in_bank = 0;
  Camera.SetInFrontOfPlayer();
}

async function useLift(direction: 'up' | 'down', onHidden?: () => void): Promise<void> {
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    $.lift_door_1.slide(-936.964, -350.688, 3.235, 0.0, 0.025, 0.0, false);
    $.lift_door_2.slide(-936.964, -352.169, 3.235, 0.0, 0.025, 0.0, false);
  }

  if (direction === 'up') {
    setPlayerTransform($.player1, { x: -938.56, y: -351.5, z: 16.8, heading: 280.0 });
  } else {
    setPlayerTransform($.player1, { x: -937.84, y: -351.73, z: 6.23, heading: 280.0 });
  }
  Camera.SetInFrontOfPlayer();
  if (onHidden) {
    onHidden();
  }

  Camera.DoFade(1500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    $.lift_door_1.slide(-936.964, -349.488, 3.235, 0.0, 0.025, 0.0, false);
    $.lift_door_2.slide(-936.964, -353.369, 3.235, 0.0, 0.025, 0.0, false);
  }

  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
}

async function waitForEscort(
  ped: Char,
  target: Vec3,
  fallback: Transform,
  deadGxt: string,
  timeoutMs: number,
  usePath: boolean
): Promise<void> {
  if (Char.IsDead(ped)) {
    Text.PrintNow(deadGxt, 5000, 1);
    FAIL('mission_failed');
  }
  TIMERA = 0;
  while (!ped.locateOnFoot3D(target.x, target.y, target.z, 1.5, 1.5, 3.0, false)) {
    await asyncWait(0);
    if (Char.IsDead(ped)) {
      Text.PrintNow(deadGxt, 5000, 1);
      FAIL('mission_failed');
    }
    if (TIMERA > timeoutMs) {
      ped.setCoordinates(fallback.x, fallback.y, fallback.z);
      ped.setHeading(fallback.heading);
      if (usePath) {
        ped.followPath(target.x, target.y, target.z, 0.5, 1);
      } else {
        ped.setObjRunToCoord(target.x, target.y);
      }
      TIMERA = 0;
    }
  }
}

async function checkSurveillanceCameras(): Promise<void> {
  let shotIdx: number;

  if (!locatePlayerOnFoot($.player1, vec3(-954.5, -341.87, 14.6), vec3(1.5, 1.5, 2.0), false)) {
    $.flag_surveilance_trigger = 0;
    return;
  }
  if ($.flag_surveilance_trigger !== 0) {
    return;
  }

  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Hud.SwitchWidescreen(true);
  Camera.SetFadingColor(0, 0, 1);
  await fadeOut(250);

  $.timer_intro_start = Clock.GetGameTimer();
  shotIdx = 0;
  setFixedCamera(SURVEILLANCE_SHOTS[0].pos, SURVEILLANCE_SHOTS[0].lookAt, SwitchType.JumpCut);
  Camera.SwitchSecurity(true);
  await fadeIn(250);
  Text.PrintNow('EXIT_1', 5000, 1);

  while (!Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
    await asyncWait(0);
    getTimerElapsed();
    if ($.intro_time_lapsed > 2000 * (shotIdx + 1)) {
      shotIdx = (shotIdx + 1) % SURVEILLANCE_SHOTS.length;
      if (shotIdx === 0) {
        $.timer_intro_start = Clock.GetGameTimer();
      }
      setFixedCamera(SURVEILLANCE_SHOTS[shotIdx].pos, SURVEILLANCE_SHOTS[shotIdx].lookAt, SwitchType.JumpCut);
    }
  }
  while (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
    await asyncWait(0);
  }

  await fadeOut(250);
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Hud.SwitchWidescreen(false);
  Camera.SwitchSecurity(false);
  $.flag_surveilance_trigger = 1;
  await fadeIn(250);
}

function checkStairsTrigger(): void {
  if (!$.player1.isInArea3D(-926.3, -330.0, 12.4, -929.0, -327.67, 15.0, false)) {
    return;
  }
  if ($.flag_cop_6 === 0) {
    $.bank_cop_6 = spawnPed(PedType.CivMale, GDa, { x: -918.7, y: -353.3, z: 16.8, heading: 60.0 });
    $.bank_cop_6.clearThreatSearch();
    $.bank_cop_6.setThreatSearch(THREAT_PLAYER1);
    $.bank_cop_6.setCrouch(true, 300000);
    $.bank_cop_6.giveWeapon(WeaponType.Mp5, 9999);
    $.timer_intro_start = Clock.GetGameTimer();

    if (!Char.IsDead($.phil)) {
      Path.AddRoutePoint(2, -921.0, -340.0, 13.4);
      Path.AddRoutePoint(2, -921.0, -333.0, 13.4);
      $.phil.setCoordinates(-921.0, -340.0, 12.4);
      $.phil.setObjFollowRoute(2, FollowRoute.Loop);
      $.phil.setUsePednodeSeek(false);
      $.phil.setThreatSearch(THREAT_COP);
    }

    $.bank_manager = spawnPed(PedType.CivMale, WMORI, { x: -963.8, y: -336.43, z: 14.6, heading: 205.0 });
    $.bank_manager.shutUp(true);
    $.bank_manager.clearThreatSearch();
    $.bank_manager.setCrouch(true, 300000);
    $.bank_manager.setPersonality(PedStat.SensibleGuy);
    $.flag_cop_6 = 1;
  }
  setHostageWaitStates(25, 19, 21);
}

function setupCrewPed(ped: Char, stat: number, health = 100, neverTargeted = false): void {
  ped.clearThreatSearch();
  ped.setPersonality(stat);
  ped.setAsPlayerFriend($.player1, true);
  ped.setSuffersCriticalHits(false);
  ped.setHealth(health);
  if (neverTargeted) {
    ped.setNeverTargeted(true);
  }
}

async function driveCrewToBank(): Promise<void> {
  let res: { failed: boolean; leaderFlag: number; blipFlag: number };
  let philBlipRef: { blip: Blip }, camBlipRef: { blip: Blip }, hilaryBlipRef: { blip: Blip };
  let conv1Line: AudioLine, conv2Line: AudioLine, conv3Line: AudioLine;

  Streaming.SetAreaVisible(Interior.MainMap);
  World.ClearExtraColors(false);
  $.flag_player_in_malibu = 0;
  Path.SwitchPedRoadsOff(468.0, -77.0, 0.0, 490.0, -54.0, 30.0);
  Clock.SetTimeOfDay(8, 30);
  World.SetCarDensityMultiplier(1.0);

  Streaming.LoadScene(496.5, -84.0, 9.8);
  await loadModels(m4, mp5lng, TAXI, python);

  clearArea(vec3(496.5, -84.0, 9.8), 10.0, true);
  $.getaway_car = spawnVehicle(TAXI, { x: 496.5, y: -84.0, z: 9.8, heading: 137.0 });
  $.getaway_car.addUpsidedownCheck();

  await loadSpecialChars([
    [1, 'igphil'],
    [2, 'ighlary'],
    [3, 'igmike'],
  ]);

  $.player1.setControl(false);
  Camera.SetInFrontOfPlayer();
  setPlayerTransform($.player1, { x: 491.6465, y: -80.4476, z: 10.4539, heading: 225.0 });

  $.phil = spawnPed(PedType.CivMale, SPECIAL01, { x: 490.6913, y: -79.4378, z: 10.4539, heading: 225.0 });
  setupCrewPed($.phil, PedStat.ToughGuy);
  $.hilary = spawnPed(PedType.CivMale, SPECIAL02, { x: 490.0092, y: -80.1343, z: 10.4539, heading: 225.0 });
  setupCrewPed($.hilary, PedStat.ToughGuy);
  $.cam = spawnPed(PedType.CivMale, SPECIAL03, { x: 491.3710, y: -78.7345, z: 10.4539, heading: 225.0 });
  setupCrewPed($.cam, PedStat.ToughGuy);

  $.mission_blip = addCoordBlip(vec3(-833.0, -348.0, 11.0));
  $.locate_dome_flag = 1;
  $.flag_area_check_1 = 1;

  await fadeIn(750);
  $.player1.setControl(true);
  Audio.SetRadioChannel(RadioChannel.RadioEspantoso, -1);
  Text.PrintBig('BEACH3', 3000, TextStyle.BottomRight);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'BNK4_3A' as any);
  $.timer_intro_start = Clock.GetGameTimer();

  philBlipRef = { blip: $.phil_blip };
  camBlipRef = { blip: $.cam_blip };
  hilaryBlipRef = { blip: $.hilary_blip };

  while (true) {
    await asyncWait(0);

    if (Car.IsDead($.getaway_car)) {
      Text.PrintNow('TRASHED', 5000, 1);
      FAIL('mission_failed');
    }
    if ($.getaway_car.isUpsidedown() && $.getaway_car.isStopped()) {
      FAIL('mission_failed');
    }

    if (!$.player1.isInCar($.getaway_car)) {
      $.flag_player_in_car = 0;
      if ($.flag_blip_on_getaway_car === 0) {
        $.blip_getaway_car = Blip.AddForCar($.getaway_car);
        $.flag_blip_on_getaway_car = 1;
      }
      if ($.locate_dome_flag === 1) {
        $.mission_blip.remove();
        $.locate_dome_flag = 0;
      }
    } else {
      $.flag_player_in_car = 1;
      if ($.flag_blip_on_getaway_car === 1) {
        $.blip_getaway_car.remove();
        $.flag_blip_on_getaway_car = 0;
      }
    }

    res = checkCarHealthAndCrew($.phil, 'P_DEAD', 'P_HIND', $.flag_player_in_car === 1, $.flag_player_leader_phil, $.flag_blip_on_phil, philBlipRef);
    $.phil_blip = philBlipRef.blip;
    $.flag_player_leader_phil = res.leaderFlag;
    $.flag_blip_on_phil = res.blipFlag;
    if (res.failed) {
      FAIL('mission_failed');
    }

    res = checkCarHealthAndCrew($.cam, 'C_DEAD', 'C_HIND', $.flag_player_in_car === 1, $.flag_player_leader_cam, $.flag_blip_on_cam, camBlipRef);
    $.cam_blip = camBlipRef.blip;
    $.flag_player_leader_cam = res.leaderFlag;
    $.flag_blip_on_cam = res.blipFlag;
    if (res.failed) {
      FAIL('mission_failed');
    }

    res = checkCarHealthAndCrew($.hilary, 'H_DEAD', 'H_HIND', $.flag_player_in_car === 1, $.flag_player_leader_hilary, $.flag_blip_on_hilary, hilaryBlipRef);
    $.hilary_blip = hilaryBlipRef.blip;
    $.flag_player_leader_hilary = res.leaderFlag;
    $.flag_blip_on_hilary = res.blipFlag;
    if (res.failed) {
      FAIL('mission_failed');
    }

    getTimerElapsed();

    if ($.counter_conv1 === 0) {
      await playLine('BNK4_1', 'BNK4_1', MissionAudioSlot.Slot1, false);
      await playLine('BNK4_2', 'BNK4_2', MissionAudioSlot.Slot1, true);
      $.counter_conv1 = 1;
    } else if (
      $.counter_conv1 < 7 &&
      $.intro_time_lapsed > 20000 &&
      !Car.IsDead($.getaway_car) &&
      !Char.IsDead($.phil) &&
      !Char.IsDead($.hilary) &&
      !Char.IsDead($.cam)
    ) {
      if (
        $.player1.isInCar($.getaway_car) &&
        $.phil.isInCar($.getaway_car) &&
        $.hilary.isInCar($.getaway_car) &&
        $.cam.isInCar($.getaway_car)
      ) {
        if ($.counter_conv1 === 6) {
          if ($.counter_conv2 < 1) {
            $.counter_conv2 = 1;
          }
          $.counter_conv1 = 7;
          $.timer_intro_start = Clock.GetGameTimer();
        } else if ($.counter_conv1 >= 1 && $.counter_conv1 <= 5) {
          conv1Line = CONV1_CAR_LINES[$.counter_conv1 - 1];
          await playLine(conv1Line.audio, conv1Line.gxt, MissionAudioSlot.Slot1, Boolean(conv1Line.clearAfter));
          $.counter_conv1++;
        }
      } else if ($.counter_conv1 > 1 && $.counter_conv1 < 6) {
        $.counter_conv1 = 7;
        if ($.counter_conv2 < 1) {
          $.counter_conv2 = 1;
          $.timer_intro_start = Clock.GetGameTimer();
        }
      }
    }

    if (
      $.counter_conv2 >= 1 &&
      $.counter_conv2 <= 2 &&
      $.intro_time_lapsed > 40000 &&
      !Car.IsDead($.getaway_car) &&
      !Char.IsDead($.phil) &&
      !Char.IsDead($.hilary) &&
      !Char.IsDead($.cam) &&
      $.player1.isInCar($.getaway_car) &&
      $.phil.isInCar($.getaway_car) &&
      $.hilary.isInCar($.getaway_car) &&
      $.cam.isInCar($.getaway_car)
    ) {
      conv2Line = CONV2_CAR_LINES[$.counter_conv2 - 1];
      await playLine(conv2Line.audio, conv2Line.gxt, MissionAudioSlot.Slot1, Boolean(conv2Line.clearAfter));
      $.counter_conv2++;
    }

    if (!Car.IsDead($.getaway_car) && !$.player1.isInCar($.getaway_car) && $.flag_switcharoo === 1) {
      if ($.flag_stopped === 0) {
        await playLine('BNK4_3V', 'BNK4_3V', MissionAudioSlot.Slot1, true);
        Text.PrintNow('GETCAR', 4000, 1);
        $.flag_stopped = 1;
      }
    } else {
      $.flag_stopped = 0;
    }

    if (!Car.IsDead($.getaway_car) && $.flag_conv3 === 0 && !$.getaway_car.isHealthGreater(800)) {
      while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
        await asyncWait(0);
      }
      Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
      Text.PrintNow('BNK4_3A', 10000, 1);
      while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
        await asyncWait(0);
      }
      Text.ClearPrints();
      $.flag_conv3 = 1;
    } else if (!Car.IsDead($.getaway_car) && $.flag_conv3 === 1 && !$.getaway_car.isHealthGreater(650)) {
      if ($.counter_conv3 < CONV3_DAMAGE_LINES.length) {
        conv3Line = CONV3_DAMAGE_LINES[$.counter_conv3];
        await playLine(conv3Line.audio, conv3Line.gxt, MissionAudioSlot.Slot1, Boolean(conv3Line.clearAfter));
        $.counter_conv3++;
      }
    }

    if ($.flag_blip_on_phil === 1 || $.flag_blip_on_hilary === 1 || $.flag_blip_on_cam === 1) {
      $.locate_dome_flag = 0;
    } else if ($.flag_player_in_car === 1) {
      if (
        $.flag_switcharoo === 0 &&
        !Char.IsDead($.phil) &&
        !Char.IsDead($.cam) &&
        !Char.IsDead($.hilary) &&
        $.phil.isInCar($.getaway_car) &&
        $.cam.isInCar($.getaway_car) &&
        $.hilary.isInCar($.getaway_car)
      ) {
        $.phil.delete();
        $.cam.delete();
        $.hilary.delete();
        $.phil = Char.CreateAsPassenger($.getaway_car, PedType.CivMale, SPECIAL01, 1);
        setupCrewPed($.phil, PedStat.ToughGuy);
        $.hilary = Char.CreateAsPassenger($.getaway_car, PedType.CivMale, SPECIAL02, 0);
        setupCrewPed($.hilary, PedStat.ToughGuy);
        $.cam = Char.CreateAsPassenger($.getaway_car, PedType.CivMale, SPECIAL03, 2);
        setupCrewPed($.cam, PedStat.ToughGuy);
        $.flag_switcharoo = 1;
      }
      if ($.locate_dome_flag === 0) {
        $.mission_blip = addCoordBlip(vec3(-833.0, -348.0, 10.0));
        $.locate_dome_flag = 1;
      }
      if (
        $.flag_switcharoo === 1 &&
        $.getaway_car.locate3D(-833.0, -348.0, 10.0, 4.0, 4.0, 4.0, true) &&
        $.getaway_car.isStopped() &&
        !$.getaway_car.isUpsidedown()
      ) {
        return;
      }
    } else if (
      $.flag_switcharoo === 1 &&
      !Char.IsDead($.phil) &&
      !Char.IsDead($.cam) &&
      !Char.IsDead($.hilary) &&
      !$.phil.isInCar($.getaway_car) &&
      !$.cam.isInCar($.getaway_car) &&
      !$.hilary.isInCar($.getaway_car)
    ) {
      $.flag_switcharoo = 0;
    }
  }
}

async function arriveAtBankAndChangeClothes(): Promise<void> {
  let carCoords: Vec3, playerOff: Vec3, philOff: Vec3, camOff: Vec3, snapPos: Vec3, camLookPos: Vec3;
  let carHeading: number;

  $.flag_area_check_1 = 0;
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Game.SetEveryoneIgnorePlayer($.player1, true);

  if (!Car.IsDead($.getaway_car)) {
    $.getaway_car.setHealth(1000);
    carCoords = $.getaway_car.getCoordinates();
    Camera.SetFixedPosition(carCoords.x + 7.0, carCoords.y, carCoords.z + 2.5, 0.0, 0.0, 0.0);
  }
  if (!Char.IsDead($.hilary)) {
    $.hilary.leaveGroup();
  }

  playerOff = $.getaway_car.getOffsetInWorldCoords(0.0, -3.5, 0.0);
  philOff = $.getaway_car.getOffsetInWorldCoords(-1.0, -4.5, 0.0);
  camOff = $.getaway_car.getOffsetInWorldCoords(1.0, -4.5, 0.0);
  snapPos = $.getaway_car.getCoordinates();
  carHeading = $.getaway_car.getHeading();

  if (!Car.IsDead($.getaway_car)) {
    Camera.PointAtCar($.getaway_car, 15, SwitchType.JumpCut);
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.setObjLeaveCar($.getaway_car);
    }
    await asyncWait(500);
    if (!Char.IsDead($.phil)) {
      $.phil.setObjLeaveCar($.getaway_car);
    }
    await asyncWait(150);
    if (!Char.IsDead($.cam)) {
      $.cam.setObjLeaveCar($.getaway_car);
    }
    await asyncWait(500);
    if (!Char.IsDead($.hilary)) {
      $.hilary.setObjLeaveCar($.getaway_car);
    }
  }

  while (!Char.IsDead($.hilary) && $.hilary.isInAnyCar()) {
    await asyncWait(0);
  }

  await playLine('BNK4_4a', 'BNK4_4A', MissionAudioSlot.Slot1, false);
  await asyncWait(2000);

  if (!Char.IsDead($.hilary) && !Car.IsDead($.getaway_car)) {
    $.hilary.setObjEnterCarAsDriver($.getaway_car);
  }
  if (!Char.IsDead($.scplayer)) {
    $.scplayer.setObjGotoCoordOnFoot(playerOff.x, playerOff.y);
  }
  if (!Char.IsDead($.phil)) {
    $.phil.setObjGotoCoordOnFoot(philOff.x, philOff.y);
  }
  if (!Char.IsDead($.cam)) {
    $.cam.setObjGotoCoordOnFoot(camOff.x, camOff.y);
  }
  await playLine('BNK4_5', 'BNK4_5', MissionAudioSlot.Slot1, true);

  while (!Char.IsDead($.scplayer) && !$.scplayer.locateOnFoot2D(playerOff.x, playerOff.y, 3.0, 3.0, false)) {
    await asyncWait(0);
  }

  Camera.SetFixedPosition(snapPos.x, snapPos.y, snapPos.z + 0.25, 0.0, 0.0, 0.0);
  $.scplayer.setObjNoObj();
  $.scplayer.setCoordinates(playerOff.x, playerOff.y, -100.0);
  $.scplayer.setHeading(carHeading);
  Camera.PointAtChar($.scplayer, 15, SwitchType.JumpCut);
  if (!Char.IsDead($.phil)) {
    $.phil.setObjNoObj();
    $.phil.setCoordinates(philOff.x, philOff.y, -100.0);
    $.phil.setHeading(carHeading + 70.0);
  }
  if (!Char.IsDead($.cam)) {
    $.cam.setObjNoObj();
    $.cam.setCoordinates(camOff.x, camOff.y, -100.0);
    $.cam.setHeading(carHeading - 70.0);
  }

  await asyncWait(2000);
  if (!Car.IsDead($.getaway_car)) {
    $.getaway_car.popBootUsingPhysics();
  }
  await asyncWait(3000);

  if (!Car.IsDead($.getaway_car)) {
    camLookPos = $.getaway_car.getOffsetInWorldCoords(-6.0, -3.0, 1.0);
    Camera.SetFixedPosition(camLookPos.x, camLookPos.y, camLookPos.z, 0.0, 0.0, 0.0);
  }
  if (!Char.IsDead($.scplayer)) {
    Camera.PointAtChar($.scplayer, 15, SwitchType.JumpCut);
  }
  await asyncWait(2000);

  if (!Car.IsDead($.getaway_car) && !Char.IsDead($.hilary)) {
    if (!$.hilary.isInCar($.getaway_car)) {
      $.hilary.warpIntoCar($.getaway_car);
    }
    $.hilary.setCantBeDraggedOut(true);
    $.getaway_car.wanderRandomly();
    $.getaway_car.setCruiseSpeed(15.0);
    $.getaway_car.lockDoors(CarLock.Locked);
  }
  await asyncWait(1000);

  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  $.flag_hilary_gone = 1;
  $.flag_player_in_car = 0;

  $.mission_blip.remove();
  $.mission_blip = addCoordBlip(vec3(-894.0, -331.2, 12.45));
  if (!Char.IsDead($.cam)) {
    $.cam.followPlayer($.player1);
  }
  if (!Char.IsDead($.phil)) {
    $.phil.followPlayer($.player1);
  }

  while (!locatePlayerOnFoot($.player1, vec3(-894.0, -331.2, 12.45), vec3(2.0, 2.0, 3.0), true)) {
    await asyncWait(0);
    checkDeadOrFail($.phil, 'P_DEAD');
    checkDeadOrFail($.cam, 'C_DEAD');
    checkDeadOrFail($.hilary, 'H_DEAD');
    if (Car.IsDead($.getaway_car)) {
      Text.PrintNow('TRASHED', 5000, 1);
      FAIL('mission_failed');
    }
  }

  Text.ClearPrints();
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.scplayer.setObjGotoCoordOnFoot(-893.9, -324.6);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(750, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (!Car.IsDead($.getaway_car) && $.flag_car_warp === 0 && !$.getaway_car.isOnScreen()) {
      $.getaway_car.disarmBomb();
      $.getaway_car.setCoordinates(-903.6, -376.6, 56.7);
      $.getaway_car.setHeading(270.0);
      $.getaway_car.setCruiseSpeed(0.0);
      $.getaway_car.setHealth(1000);
      $.getaway_car.freezePosition(true);
      $.flag_car_warp = 1;
    }
  }

  clearArea(vec3(-894.0, -331.2, 12.45), 10.0, true);
  $.scplayer.setCoordinates(-893.9, -327.2, 12.45);
  $.scplayer.setHeading(175.0);
  $.phil.delete();
  $.cam.delete();
  unloadSpecialChars(1, 3);

  await loadSpecialChars([
    [1, 'igphil3'],
    [3, 'igmike2'],
  ]);
  Streaming.LoadAllModelsNow();

  $.phil = spawnPed(PedType.CivMale, SPECIAL01, { x: -894.1, y: -325.0, z: 12.45, heading: 175.0 });
  setupCrewPed($.phil, PedStat.Psycho, 200, true);
  $.phil.giveWeapon(WeaponType.M4, 9999);

  $.cam = spawnPed(PedType.CivMale, SPECIAL03, { x: -894.1, y: -324.5, z: 12.45, heading: 175.0 });
  setupCrewPed($.cam, PedStat.ToughGuy, 200, true);
  $.cam.giveWeapon(WeaponType.Mp5, 9999);

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress('player7');
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
    $.scplayer.giveWeapon(WeaponType.Sniper ? 18 : 18, 24);
  }

  await playLine('BNK4_94', 'BNK4_94', MissionAudioSlot.Slot1, true);

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.setObjGotoCoordOnFoot(-894.2, -330.25);
  }
  camLookPos = $.player1.getCoordinates();
  setFixedCamera(vec3(-894.05, -331.06, 13.3), vec3(camLookPos.x, camLookPos.y, camLookPos.z + 0.8), SwitchType.JumpCut);
  Camera.DoFade(750, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    camLookPos = $.player1.getCoordinates();
    Camera.PointAtPoint(camLookPos.x, camLookPos.y, camLookPos.z + 0.8, SwitchType.JumpCut);
  }

  if (!Char.IsDead($.cam)) {
    $.cam.setObjGotoCoordOnFoot(-894.7, -328.0);
  }
  if (!Char.IsDead($.phil)) {
    $.phil.setObjGotoCoordOnFoot(-893.25, -329.5);
  }

  $.timer_intro_start = Clock.GetGameTimer();
  while (getTimerElapsed() < 7000) {
    await asyncWait(0);
    camLookPos = $.player1.getCoordinates();
    Camera.PointAtPoint(camLookPos.x, camLookPos.y, camLookPos.z + 0.8, SwitchType.JumpCut);
  }

  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  if (!Char.IsDead($.phil)) {
    $.phil.followPlayer($.player1);
  }
  if (!Char.IsDead($.cam)) {
    $.cam.followPlayer($.player1);
  }

  while (!locatePlayerOnFoot($.player1, vec3(-896.0, -341.0, 12.5), vec3(2.0, 2.0, 3.0), true)) {
    await asyncWait(0);
    checkDeadOrFail($.cam, 'C_DEAD');
    checkDeadOrFail($.phil, 'P_DEAD');
    if (!locatePlayerAnyMeans($.player1, vec3(-906.0, -341.0, 12.5), vec3(30.0, 30.0, 10.0), false)) {
      $.player1.alterWantedLevelNoDrop(4);
      Text.PrintNow('IDIOT', 5000, 1);
      FAIL('mission_failed');
    }
  }
}

async function enterBankAndRaid(): Promise<void> {
  let i: number;
  let spawn: BankPedSpawn, ped: Char, hostages: Char[];

  await fadeOut(1000);
  await loadModels(WFYBU, HFYBU, WMORI, GDa, GDb);

  hostages = [];
  for (i = 0; i < BANK_HOSTAGE_SPAWNS.length; i++) {
    spawn = BANK_HOSTAGE_SPAWNS[i];
    ped = spawnPed(spawn.pedType, spawn.model, spawn.pos);
    ped.clearThreatSearch();
    ped.setNeverTargeted(true);
    if (spawn.isCop) {
      if (i === 10) {
        ped.setStayInSamePlace(true);
      } else {
        ped.setIdle();
      }
    } else {
      ped.setPersonality(spawn.stat);
    }
    hostages.push(ped);
  }
  $.cashier1 = hostages[0];
  $.cashier2 = hostages[1];
  $.cashier3 = hostages[2];
  $.cashier4 = hostages[3];
  $.cashier5 = hostages[4];
  $.cashier6 = hostages[5];
  $.cashier7 = hostages[6];
  $.cashier8 = hostages[7];
  $.bank_cop_1 = hostages[8];
  $.bank_cop_2 = hostages[9];
  $.bank_cop_3 = hostages[10];

  $.mission_blip.remove();
  $.mission_blip = addCoordBlip(vec3(-896.5, -341.0, 12.5));
  Streaming.SetAreaVisible(Interior.Bank);
  World.SwitchRubbish(false);
  Streaming.LoadScene(-903.0, -341.0, 13.4);
  $.flag_player_in_bank = 1;
  World.SetExtraColors(4, false);
  Text.ClearPrints();

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.player1.giveWeapon(18, 24);
  $.player1.setCurrentWeapon(18);
  clearArea(vec3(-890.0, -340.0, 11.0), 10.0, false);
  Camera.SetNearClip(0.1);
  if (!Char.IsDead($.phil)) {
    $.phil.leaveGroup();
  }
  if (!Char.IsDead($.cam)) {
    $.cam.leaveGroup();
  }
  $.phil_blip.remove();
  $.cam_blip.remove();

  setHostageWaitStates(25, 19, 21);
  $.timer_intro_start = Clock.GetGameTimer();
  if (!Char.IsDead($.scplayer)) {
    $.scplayer.setCoordinates(-911.8, -341.0, 12.5);
    $.scplayer.setHeading(90.0);
  }
  if (!Char.IsDead($.phil)) {
    $.phil.setCoordinates(-909.8, -339.0, 12.5);
    $.phil.setHealth(100);
    $.phil.setIdle();
  }
  if (!Char.IsDead($.cam)) {
    $.cam.setCoordinates(-909.55, -341.6, 12.5);
    $.cam.setHealth(100);
    $.cam.setIdle();
  }
  Camera.SetFixedPosition(-914.5, -341.1, 12.7, 0.0, 0.0, 0.0);
  Camera.PointAtPlayer($.player1, 15, SwitchType.JumpCut);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'BNK4_6' as any);

  while (getTimerElapsed() <= 1000) {
    await asyncWait(0);
    checkDeadOrFail($.phil, 'P_DEAD');
    checkDeadOrFail($.cam, 'C_DEAD');
  }

  if (!Char.IsDead($.bank_cop_3) && !Char.IsDead($.phil)) {
    $.bank_cop_3.turnToFaceChar($.phil);
    $.phil.turnToFaceChar($.bank_cop_3);
  }
  if (!Char.IsDead($.bank_cop_2) && !Char.IsDead($.cam)) {
    $.bank_cop_2.turnToFaceChar($.cam);
    $.cam.turnToFaceChar($.bank_cop_2);
  }
  await fadeIn(1000);

  while (getTimerElapsed() <= 2000) {
    await asyncWait(0);
  }
  if (!Char.IsDead($.bank_cop_1)) {
    $.scplayer.setObjAimGunAtChar($.bank_cop_1);
  }
  await playLine('BNK4_6', 'BNK4_6', MissionAudioSlot.Slot1, true);

  while (getTimerElapsed() <= 3000) {
    await asyncWait(0);
  }
  setHostageWaitStates(0, 0, 0);
  setHostageWaitStates(35, 35, 35);
  if (!Char.IsDead($.phil) && !Char.IsDead($.bank_cop_3)) {
    $.phil.setObjAimGunAtChar($.bank_cop_3);
  }
  if (!Char.IsDead($.cam) && !Char.IsDead($.bank_cop_2)) {
    $.cam.setObjAimGunAtChar($.bank_cop_2);
  }
  await playLine('BNK4_7', 'BNK4_7', MissionAudioSlot.Slot1, true);

  while (getTimerElapsed() <= 5000) {
    await asyncWait(0);
  }
  Camera.SetFixedPosition(-908.8, -340.2, 14.0, 0.0, 0.0, 0.0);
  if (!Char.IsDead($.bank_cop_1)) {
    Camera.PointAtChar($.bank_cop_1, 15, SwitchType.JumpCut);
  }
  await playLine('BNK4_8', 'BNK4_8', MissionAudioSlot.Slot1, true);

  while (getTimerElapsed() <= 6500) {
    await asyncWait(0);
  }
  Camera.SetFixedPosition(-919.2, -330.0, 18.75, 0.0, 0.0, 0.0);
  if (!Char.IsDead($.scplayer)) {
    Camera.PointAtChar($.scplayer, 15, SwitchType.JumpCut);
  }
  while (getTimerElapsed() <= 7000) {
    await asyncWait(0);
  }

  for (i = 0; i < hostages.length; i++) {
    if (!Char.IsDead(hostages[i])) {
      if (i >= 3 && i <= 7) {
        hostages[i].setObjRunToCoord(BANK_HOSTAGE_SPAWNS[i].cornerPos.x, BANK_HOSTAGE_SPAWNS[i].cornerPos.y);
      } else {
        hostages[i].setObjRunToCoord(-923.0, -335.8);
      }
    }
  }
  while (getTimerElapsed() <= 9000) {
    await asyncWait(0);
  }

  for (i = 0; i < hostages.length; i++) {
    ped = hostages[i];
    spawn = BANK_HOSTAGE_SPAWNS[i];
    if (!Char.IsDead(ped)) {
      ped.setObjNoObj();
      ped.setHeading(spawn.cornerHeading);
      ped.setIdle();
      ped.setStayInSamePlace(true);
      ped.setCoordinates(spawn.cornerPos.x, spawn.cornerPos.y, spawn.cornerPos.z);
    }
  }
  if (!Char.IsDead($.bank_cop_3) && !Char.IsDead($.phil)) {
    $.phil.setCoordinates(-918.87, -336.2, 12.4);
    $.phil.setHeading(146.0);
    $.phil.setObjAimGunAtChar($.bank_cop_3);
  }
  if (!Char.IsDead($.cashier8) && !Char.IsDead($.cam)) {
    $.cam.setCoordinates(-916.0, -340.0, 12.4);
    $.cam.setHeading(120.0);
    $.cam.setObjAimGunAtChar($.cashier8);
  }
  if (!Char.IsDead($.scplayer)) {
    $.scplayer.setCoordinates(-918.55, -337.8, 13.5);
    $.scplayer.setHeading(80.0);
  }
  setFixedCamera(vec3(-911.5, -344.0, 15.0), vec3(-922.0, -344.295, 13.94), SwitchType.JumpCut);
  setHostageWaitStates(35, 35, 35);

  while (getTimerElapsed() <= 11500) {
    await asyncWait(0);
  }
  Camera.SetFixedPosition(-917.8, -329.8, 15.8, 0.0, 0.0, 0.0);
  Camera.PointAtChar($.scplayer, 15, SwitchType.JumpCut);
  await playLine('BNK4_9', 'BNK4_9', MissionAudioSlot.Slot1, true);

  while (getTimerElapsed() <= 12000) {
    await asyncWait(0);
  }
  await playLine('BNK4_10', 'BNK4_10', MissionAudioSlot.Slot1, true);

  while (getTimerElapsed() <= 14000) {
    await asyncWait(0);
  }
  await playLine('BNK4_11', 'BNK4_11', MissionAudioSlot.Slot1, true);

  $.scplayer.setObjNoObj();
  $.scplayer.stopLooking();
  $.scplayer.setIdle();
  $.scplayer.clearWaitState();
  $.player1.setControl(true);
  Camera.RestoreJumpcut();
  Hud.SwitchWidescreen(false);
  if (!Char.IsDead($.phil)) {
    $.phil.leaveGroup();
    $.phil.setRunning(false);
    $.phil.setObjNoObj();
  }
  if (!Char.IsDead($.cam)) {
    $.cam.setObjNoObj();
    $.cam.stopLooking();
    $.cam.followPlayer($.player1);
  }
}

async function vaultAndManagerSequence(): Promise<void> {
  let scPos: Vec3;

  $.mission_blip.remove();
  $.mission_blip = addCoordBlip(vec3(-938.56, -351.5, 16.8));

  $.bank_cop_4 = spawnPed(PedType.CivMale, GDa, { x: -961.75, y: -329.1, z: 14.6, heading: 240.0 });
  $.bank_cop_4.clearThreatSearch();
  $.bank_cop_4.setThreatSearch(THREAT_PLAYER1);
  $.bank_cop_4.giveWeapon(WeaponType.Mp5, 9999);

  $.bank_cop_5 = spawnPed(PedType.CivMale, GDb, { x: -956.75, y: -340.4, z: 14.6, heading: 10.0 });
  $.bank_cop_5.clearThreatSearch();
  $.bank_cop_5.setThreatSearch(THREAT_PLAYER1);
  $.bank_cop_5.giveWeapon(WeaponType.Mp5, 9999);

  $.bank_cop_7 = spawnPed(PedType.CivMale, GDa, { x: -935.73, y: -348.3, z: 16.8, heading: 266.0 });
  $.bank_cop_7.clearThreatSearch();
  $.bank_cop_7.setThreatSearch(THREAT_PLAYER1);
  $.bank_cop_7.setCrouch(true, 300000);
  $.bank_cop_7.giveWeapon(WeaponType.Mp5, 9999);

  $.bank_cop_8 = spawnPed(PedType.CivMale, GDb, { x: -943.0, y: -343.9, z: 6.3, heading: 270.0 });
  $.bank_cop_8.clearThreatSearch();
  $.bank_cop_8.setThreatSearch(THREAT_PLAYER1);
  $.bank_cop_8.setThreatSearch(THREAT_SPECIAL);
  $.bank_cop_8.setHeedThreats(true);
  $.bank_cop_8.giveWeapon(WeaponType.Mp5, 9999);
  Path.AddRoutePoint(1, -943.0, -343.9, 6.3);
  Path.AddRoutePoint(1, -934.8, -343.9, 6.3);
  $.bank_cop_8.setObjFollowRoute(1, FollowRoute.Loop);

  $.lift_door_1 = ScriptObject.Create(bnk_lft_door1, -936.964, -349.488, 3.235);
  $.lift_door_2 = ScriptObject.Create(bnk_lft_door2, -936.964, -353.369, 3.235);
  $.bank_health = createPickupAt(health, PickupType.Once, vec3(-959.3, -335.97, 15.59));
  $.bank_armour = createPickupAt(bodyarmour, PickupType.Once, vec3(-956.7, -337.64, 15.6));

  while (!locatePlayerOnFoot($.player1, vec3(-938.56, -351.5, 16.8), vec3(1.5, 1.5, 1.5), true)) {
    await asyncWait(0);
    checkStairsTrigger();
    checkDeadOrFail($.cam, 'C_DEAD');
    checkDeadOrFail($.phil, 'P_DEAD');
    await checkSurveillanceCameras();
    checkWantedStatus();
    checkHostages();
    if ($.flag_cop_6 === 1) {
      checkDeadOrFail($.bank_manager, 'BM_DEAD');
    }

    if (locatePlayerOnFoot($.player1, vec3(-942.5, -331.3, 14.6), vec3(3.0, 3.0, 3.0), false)) {
      setHostageWaitStates(25, 19, 21);
      if (!Char.IsDead($.bank_cop_5)) {
        if ($.flag_cop_5 === 0) {
          $.bank_cop_5.setObjRunToCoord(-952.8, -334.6);
          $.flag_cop_5 = 1;
        }
      } else {
        $.bank_cop_5.markAsNoLongerNeeded();
      }
      if (!Char.IsDead($.bank_cop_4)) {
        if ($.flag_cop_4 === 0) {
          $.bank_cop_4.setObjRunToCoord(-956.8, -331.3);
          $.flag_cop_4 = 1;
        }
      } else {
        $.bank_cop_4.markAsNoLongerNeeded();
      }
    }
    if (
      !Char.IsDead($.bank_cop_4) &&
      $.flag_cop_4 === 1 &&
      $.bank_cop_4.locateOnFoot3D(-956.8, -331.3, 15.6, 2.0, 2.0, 2.0, false)
    ) {
      $.bank_cop_4.setStayInSamePlace(true);
      $.bank_cop_4.setObjKillPlayerOnFoot($.player1);
      $.flag_cop_4 = 2;
    }

    if ($.flag_cop_6 === 1 && locatePlayerOnFoot($.player1, vec3(-922.3, -333.0, 17.8), vec3(3.0, 3.0, 1.5), false)) {
      getTimerElapsed();
      if ($.intro_time_lapsed > $.rand_crouch_time && !Char.IsDead($.bank_cop_6)) {
        $.bank_cop_6.setCrouch(false, 0);
        $.bank_cop_6.setStayInSamePlace(true);
        $.bank_cop_6.setObjKillPlayerOnFoot($.player1);
      }
      if ($.intro_time_lapsed > 4000 && !Char.IsDead($.bank_cop_6)) {
        $.bank_cop_6.setCrouch(true, 2000);
        $.timer_intro_start = Clock.GetGameTimer();
        $.rand_crouch_time = Math.floor(Math.random() * 4000);
      }
      if ($.flag_cop_7 === 0 && !Char.IsDead($.bank_cop_7)) {
        $.bank_cop_7.setObjRunToCoord(-923.7, -348.25);
        $.flag_cop_7 = 1;
      }
    }
    if (
      !Char.IsDead($.bank_cop_7) &&
      $.flag_cop_7 === 1 &&
      $.bank_cop_7.locateOnFoot3D(-923.7, -348.25, 16.8, 2.0, 2.0, 2.0, false)
    ) {
      $.bank_cop_7.setStayInSamePlace(true);
      $.bank_cop_7.setObjKillPlayerOnFoot($.player1);
      $.flag_cop_7 = 2;
    }
  }

  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  if (!Char.IsDead($.cam)) {
    $.cam.leaveGroup();
    $.cam.followPath(-938.56, -351.5, 16.8, 0.5, 1);
  }
  await waitForEscort(
    $.cam,
    vec3(-938.56, -351.5, 16.8),
    { x: -932.9, y: -351.3, z: 16.8, heading: 90.0 },
    'C_DEAD',
    2500,
    true
  );
  if (!Char.IsDead($.cam)) {
    $.cam.setStayInSamePlace(true);
    $.cam.setObjNoObj();
  }

  await useLift('down', () => {
    if (!Char.IsDead($.cam)) {
      $.cam.setCoordinates(-939.1, -351.12, 6.23);
      $.cam.setHeading(260.0);
      $.cam.followPlayer($.player1);
    }
    if (!Char.IsDead($.bank_cop_8)) {
      $.bank_cop_8.setCoordinates(-943.0, -343.9, 6.3);
      $.bank_cop_8.setObjFollowRoute(1, FollowRoute.Loop);
      $.bank_cop_8.setThreatSearch(THREAT_PLAYER1);
    }
  });
  if (!Char.IsDead($.cam)) {
    $.cam.setStayInSamePlace(false);
  }

  $.mission_blip.remove();
  $.mission_blip = addCoordBlip(vec3(-944.5, -341.58, 6.3));
  $.flag_cam_downstairs = 1;

  while (!Char.IsDead($.bank_cop_8)) {
    await asyncWait(0);
    checkDeadOrFail($.cam, 'C_DEAD');
    checkDeadOrFail($.bank_manager, 'BM_DEAD');
    checkWantedStatus();
    checkHostages();
  }
  while (!locatePlayerOnFoot($.player1, vec3(-944.5, -341.58, 6.3), vec3(1.0, 1.0, 1.5), true)) {
    await asyncWait(0);
    checkDeadOrFail($.cam, 'C_DEAD');
    checkDeadOrFail($.bank_manager, 'BM_DEAD');
    checkWantedStatus();
    checkHostages();
  }

  $.mission_blip.remove();
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Hud.SwitchWidescreen(true);
  $.scplayer.turnToFaceCoord(-944.5, -344.12, 8.0);
  setFixedCamera(vec3(-940.2, -343.6, 8.6), vec3(-944.5, -343.8, 7.45), SwitchType.JumpCut);
  if (!Char.IsDead($.cam)) {
    $.cam.leaveGroup();
    $.cam.setObjRunToCoord(-944.5, -344.12);
  }
  await waitForEscort(
    $.cam,
    vec3(-944.5, -344.12, 7.0),
    { x: -937.0, y: -343.6, z: 7.0, heading: 90.0 },
    'C_DEAD',
    2000,
    false
  );
  if (!Char.IsDead($.cam)) {
    $.cam.setHeading(90.0);
    $.cam.setCrouch(true, 300000);
    $.scplayer.turnToFaceChar($.cam);
  }

  await playLine('BK4_12a', 'BK4_12A');
  await playLine('BK4_12b', 'BK4_12B');
  await playLine('BK4_12c', 'BK4_12C');
  if (!Char.IsDead($.cam)) {
    $.cam.setCrouch(false, 0);
  }
  await playLine('BNK4_13', 'BNK4_13');

  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();

  $.mission_blip.remove();
  $.mission_blip = addCoordBlip(vec3(-964.0, -335.0, 14.6));
  while (!locatePlayerOnFoot($.player1, vec3(-939.84, -351.73, 6.23), vec3(1.5, 1.5, 1.5), false)) {
    await asyncWait(0);
    checkDeadOrFail($.cam, 'C_DEAD');
    checkWantedStatus();
    checkHostages();
  }

  await useLift('up');
  setHostageWaitStates(25, 19, 21);

  $.flag_dialogue = 0;
  while (!locatePlayerOnFoot($.player1, vec3(-964.0, -337.0, 14.6), vec3(3.0, 3.0, 3.0), false)) {
    await asyncWait(0);
    checkStairsTrigger();
    checkDeadOrFail($.cam, 'C_DEAD');
    checkDeadOrFail($.phil, 'P_DEAD');
    checkDeadOrFail($.bank_manager, 'BM_DEAD');
    await checkSurveillanceCameras();
    checkWantedStatus();
    checkHostages();
    if ($.flag_dialogue === 0 && locatePlayerOnFoot($.player1, vec3(-922.3, -348.2, 16.6), vec3(3.0, 3.0, 3.0), false)) {
      await playLine('BK4_14b', 'BK4_14A');
      await playLine('BNK4_15', 'BNK4_15');
      $.flag_dialogue = 1;
    }
  }
  $.flag_dialogue = 0;

  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Hud.SwitchWidescreen(true);
  if (!Char.IsDead($.bank_manager)) {
    $.scplayer.setObjAimGunAtChar($.bank_manager);
    Camera.SetFixedPosition(-961.3, -330.8, 16.6, 0.0, 0.0, 0.0);
    Camera.PointAtChar($.bank_manager, 15, SwitchType.Interpolation);
  }
  await playLine('BNK4_16', 'BNK4_16');
  if (!Char.IsDead($.bank_manager)) {
    $.bank_manager.setCrouch(false, 0);
    $.bank_manager.clearThreatSearch();
    $.bank_manager.turnToFaceChar($.scplayer);
    $.bank_manager.setWaitState(17, 300000);
  }
  await playLine('BNK4_17', 'BNK4_17');
  if (!Char.IsDead($.bank_manager)) {
    $.bank_manager.setWaitState(WaitState.False, 0);
    $.bank_manager.followPlayer($.player1);
  }
  $.scplayer.setObjNoObj();
  $.scplayer.stopLooking();
  $.scplayer.setIdle();
  $.scplayer.clearWaitState();
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Hud.SwitchWidescreen(false);
  Camera.Restore();

  $.mission_blip.remove();
  $.mission_blip = addCoordBlip(vec3(-944.36, -342.0, 6.3));
  while (!locatePlayerOnFoot($.player1, vec3(-938.56, -351.5, 16.8), vec3(1.5, 1.5, 1.5), true)) {
    await asyncWait(0);
    checkStairsTrigger();
    await checkSurveillanceCameras();
    checkWantedStatus();
    checkDeadOrFail($.cam, 'C_DEAD');
    checkDeadOrFail($.phil, 'P_DEAD');
    checkDeadOrFail($.bank_manager, 'BM_DEAD');
    checkHostages();
    if ($.flag_dialogue === 0 && locatePlayerOnFoot($.player1, vec3(-922.3, -348.3, 17.8), vec3(3.0, 3.0, 3.0), false)) {
      await playLine('BNK4_18', 'BNK4_18', MissionAudioSlot.Slot1, false);
      $.flag_dialogue = 1;
    }
  }

  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  if (!Char.IsDead($.bank_manager)) {
    $.bank_manager.leaveGroup();
    $.bank_manager.followPath(-938.56, -351.5, 16.8, 0.5, 1);
  }
  await waitForEscort(
    $.bank_manager,
    vec3(-938.56, -351.5, 16.8),
    { x: -932.9, y: -351.3, z: 16.8, heading: 90.0 },
    'BM_DEAD',
    2500,
    true
  );
  if (!Char.IsDead($.bank_manager)) {
    $.bank_manager.setStayInSamePlace(true);
    $.bank_manager.setObjNoObj();
  }

  await useLift('down', () => {
    if (!Char.IsDead($.bank_manager)) {
      $.bank_manager.setCoordinates(-939.1, -351.12, 6.23);
      $.bank_manager.setHeading(260.0);
      $.bank_manager.followPlayer($.player1);
    }
  });
  if (!Char.IsDead($.bank_manager)) {
    $.bank_manager.setStayInSamePlace(false);
  }

  while (!locatePlayerOnFoot($.player1, vec3(-944.5, -341.58, 6.3), vec3(1.0, 1.0, 1.5), true)) {
    await asyncWait(0);
    checkDeadOrFail($.cam, 'C_DEAD');
    checkDeadOrFail($.bank_manager, 'BM_DEAD');
    checkWantedStatus();
    checkHostages();
  }

  $.mission_blip.remove();
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Hud.SwitchWidescreen(true);
  setFixedCamera(vec3(-940.2, -343.6, 8.6), vec3(-944.5, -343.8, 7.45), SwitchType.JumpCut);
  if (!Char.IsDead($.cam) && !Char.IsDead($.bank_manager)) {
    $.cam.turnToFaceChar($.bank_manager);
    $.cam.lookAtCharAlways($.bank_manager);
  }
  if (!Char.IsDead($.bank_manager)) {
    $.bank_manager.leaveGroup();
    $.bank_manager.clearThreatSearch();
    $.bank_manager.setObjRunToCoord(-943.68, -343.47);
  }
  await waitForEscort(
    $.bank_manager,
    vec3(-943.5, -343.5, 6.2),
    { x: -937.0, y: -343.5, z: 6.2, heading: 90.0 },
    'BM_DEAD',
    2500,
    false
  );
  if (!Char.IsDead($.bank_manager)) {
    $.bank_manager.setStayInSamePlace(true);
    $.bank_manager.setHeading(90.0);
    $.scplayer.turnToFaceChar($.bank_manager);
    $.scplayer.setObjAimGunAtChar($.bank_manager);
  }

  await playLine('BK4_19a', 'BK4_19A');
  await playLine('BK4_19b', 'BK4_19B');

  if (!Char.IsDead($.cam) && !Char.IsDead($.scplayer) && !Char.IsDead($.bank_manager)) {
    $.cam.turnToFaceChar($.scplayer);
    $.bank_manager.setCoordinates(-941.0, -345.2, 6.23);
    scPos = $.cam.getCoordinates();
    setFixedCamera(vec3(-943.0, -343.6, 7.9), vec3(scPos.x, scPos.y, scPos.z + 0.6), SwitchType.JumpCut);
    Camera.SetNearClip(0.02);
  }
  await playLine('BK4_20a', 'BK4_20A');

  if (!Char.IsDead($.cam) && !Char.IsDead($.bank_manager)) {
    $.cam.stopLooking();
    $.bank_manager.setCoordinates(-941.8, -342.9, 6.23);
    $.cam.turnToFaceChar($.bank_manager);
    $.cam.lookAtCharAlways($.bank_manager);
  }
  await playLine('BK4_20b', 'BK4_20B');

  if (!Char.IsDead($.cam)) {
    $.cam.stopLooking();
    $.cam.setWaitState(WaitState.False, 0);
  }
  if (!Char.IsDead($.bank_manager)) {
    $.bank_manager.setCoordinates(-942.37, -345.2, 6.23);
  }
  if (!Char.IsDead($.scplayer)) {
    scPos = $.scplayer.getCoordinates();
    Camera.PointAtPoint(scPos.x, scPos.y, scPos.z + 0.6, SwitchType.Interpolation);
  }
  await playLine('BNK4_21', 'BNK4_21');
  await playLine('BK4_24a', 'BK4_24A');

  $.scplayer.setObjNoObj();
  $.scplayer.stopLooking();
  $.scplayer.setIdle();
  $.scplayer.clearWaitState();
  if (!Char.IsDead($.bank_manager)) {
    $.bank_manager.setCoordinates(-943.0, -343.6, 6.23);
  }
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Hud.SwitchWidescreen(false);
  $.mission_blip.remove();

  while (!locatePlayerOnFoot($.player1, vec3(-939.84, -351.73, 6.23), vec3(1.5, 1.5, 1.5), false)) {
    await asyncWait(0);
    checkDeadOrFail($.cam, 'C_DEAD');
    checkDeadOrFail($.bank_manager, 'BM_DEAD');
    checkWantedStatus();
    checkHostages();
  }

  await useLift('up');
  setHostageWaitStates(25, 19, 21);

  while (!locatePlayerOnFoot($.player1, vec3(-922.3, -348.3, 17.8), vec3(3.0, 3.0, 3.0), false)) {
    await asyncWait(0);
    checkDeadOrFail($.phil, 'P_DEAD');
    checkStairsTrigger();
    await checkSurveillanceCameras();
    checkWantedStatus();
    checkHostages();
  }

  $.player1.alterWantedLevelNoDrop(3);
  $.bank_alarm = Sound.AddContinuous(-916.0, -340.0, 15.0, ScriptSound.SoundBankAlarmLoop);
  await playLine('BK4_24b', 'BK4_24B');

  $.target_ped = spawnPed(PedType.CivMale, GDa, { x: -920.6, y: -340.0, z: 13.4, heading: 270.0 });
  $.target_ped.setHealth(50);
  $.target_ped.setObjRunToCoord(-902.0, -340.0);
  if (!Char.IsDead($.phil)) {
    $.phil.setObjKillCharOnFoot($.target_ped);
    $.phil.setAccuracy(80);
  }

  while (!Char.IsDead($.target_ped)) {
    await asyncWait(0);
    checkDeadOrFail($.phil, 'P_DEAD');
    checkStairsTrigger();
    await checkSurveillanceCameras();
    checkHostages();
  }

  await playLine('BNK4_25', 'BNK4_25');
  await playLine('BNK4_27', 'BNK4_27');

  $.mission_blip.remove();
  $.mission_blip = addCoordBlip(vec3(-907.8, -345.87, 12.4));
  while (!locatePlayerOnFoot($.player1, vec3(-907.8, -345.87, 12.4), vec3(1.5, 1.5, 1.5), true)) {
    await asyncWait(0);
    checkStairsTrigger();
    await checkSurveillanceCameras();
    checkDeadOrFail($.phil, 'P_DEAD');
    checkHostages();
    if (
      !Char.IsDead($.phil) &&
      !$.phil.isOnScreen() &&
      $.flag_phil_warp === 0 &&
      !Camera.IsPointOnScreen(-917.6, -337.57, 13.46, 2.0)
    ) {
      $.phil.setCoordinates(-917.6, -337.57, 13.46);
      $.phil.setHeading(272.0);
      $.phil.setCrouch(true, 999999);
      $.phil.setStayInSamePlace(true);
      $.flag_phil_warp = 1;
    }
  }

  if (!Char.IsDead($.phil)) {
    $.phil.leaveGroup();
  }
  $.mission_blip.remove();
  $.target_ped = spawnPed(PedType.CivMale, GDa, { x: -897.0, y: -341.1, z: 12.4, heading: 0.0 });
  $.target_ped.setStayInSamePlace(true);
  if (!Char.IsDead($.scplayer)) {
    $.scplayer.setObjAimGunAtChar($.target_ped);
  }

  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Hud.SwitchWidescreen(true);

  setFixedCamera(vec3(-914.5, -347.25, 15.0), vec3(-902.2, -341.9, 12.69), SwitchType.JumpCut);
  await playLine('BNK4_28', 'BNK4_28');

  if (!Char.IsDead($.phil)) {
    Camera.SetFixedPosition(-915.8, -335.0, 13.8, 0.0, 0.0, 0.0);
    Camera.PointAtChar($.phil, 15, SwitchType.JumpCut);
  }
  await playLine('BNK4_29', 'BNK4_29');

  await loadMissionAudio(MissionAudioSlot.Slot1, 'BNK4_30');
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  Text.PrintNow('BNK4_30', 10000, 1);
  if (!Char.IsDead($.phil) && !Char.IsDead($.target_ped)) {
    $.phil.setObjAimGunAtChar($.target_ped);
  }
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }
  Text.ClearPrints();

  if (!Char.IsDead($.cam)) {
    $.cam.setCoordinates(-920.0, -347.0, 16.8);
    $.cam.setHeading(290.0);
    Camera.SetFixedPosition(-914.3, -345.25, 15.8, 0.0, 0.0, 0.0);
    Camera.PointAtChar($.cam, 15, SwitchType.JumpCut);
    $.flag_cam_downstairs = 0;
  }
  await playLine('BK4_31b', 'BK4_31A');

  Camera.SetFixedPosition(-905.76, -345.84, 14.0, 0.0, 0.0, 0.0);
  Camera.PointAtChar($.scplayer, 15, SwitchType.JumpCut);
  await playLine('BK4_34a', 'BK4_34A');

  setFixedCamera(vec3(-914.5, -347.25, 15.0), vec3(-902.2, -341.9, 12.69), SwitchType.JumpCut);
  await playLine('BK4_34b', 'BK4_34B');

  if (!Char.IsDead($.phil)) {
    Camera.SetFixedPosition(-915.8, -335.0, 13.8, 0.0, 0.0, 0.0);
    Camera.PointAtChar($.phil, 15, SwitchType.JumpCut);
  }
  await playLine('BK4_35a', 'BK4_35A');
  await playLine('BK4_35b', 'BK4_35B');

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.setObjNoObj();
    Camera.SetBehindPlayer();
  }
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  if (!Char.IsDead($.phil)) {
    $.phil.setObjNoObj();
    $.phil.setThreatSearch(THREAT_COP);
  }
  $.target_ped.delete();
  $.bank_manager.delete();
}

function emitTearGas(canister: ScriptObject): void {
  let pos: Vec3, upPos: Vec3;

  pos = canister.getCoordinates();
  upPos = canister.getOffsetInWorldCoords(0.0, 0.0, 0.2);
  Fx.CreateSingleParticle(
    PARTICLE_TEARGAS,
    pos.x,
    pos.y,
    pos.z,
    upPos.x - pos.x,
    upPos.y - pos.y,
    upPos.z - pos.z,
    0.3
  );
}

async function swatStormBank(): Promise<void> {
  let i: number;
  let grills: ScriptObject[], gasObjects: ScriptObject[], philTargets: Char[];
  let camPos: Vec3, playerPos: Vec3;

  $.flag_phil_warp = 0;
  if (!Char.IsDead($.phil)) {
    $.phil.setObjNoObj();
    $.phil.setStayInSamePlace(true);
    $.phil.setHealth(200);
    $.phil.setThreatSearch(THREAT_COP);
    $.phil.setHeedThreats(true);
  }

  await loadModels(swat, gasgrenade);
  setHostageWaitStates(0, 0, 0);
  setHostageWaitStates(15, 15, 15);

  grills = [$.grill_1, $.grill_2, $.grill_3, $.grill_4, $.grill_5, $.grill_6];
  for (i = 0; i < grills.length; i++) {
    grills[i].setDynamic(true);
    grills[i].setCollision(true);
  }

  await loadMissionAudio(MissionAudioSlot.Slot2, 'bloroof');
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }

  Path.RemoveRoute(1);
  Path.RemoveRoute(2);
  TIMERA = 0;
  gasObjects = [];
  philTargets = [];
  camPos = vec3(-916.0, -340.0, 12.4);

  while ($.player1.isPlaying()) {
    await asyncWait(0);
    checkDeadOrFail($.phil, 'P_DEAD');
    await checkSurveillanceCameras();
    checkHostages();

    if (!Char.IsDead($.phil) && $.flag_swat_rope > 1) {
      if ($.phils_target === 0) {
        philTargets = [
          World.GetRandomCopInArea(-919.5, -329.8, -901.5, -351.45, false, true, false, false, false),
          World.GetRandomCopInArea(-919.5, -329.8, -901.5, -351.45, false, true, false, false, false),
          World.GetRandomCopInArea(-919.5, -329.8, -901.5, -351.45, false, true, false, false, false),
          World.GetRandomCopInArea(-919.5, -329.8, -901.5, -351.45, false, true, false, false, false),
        ];
        $.target_ped1 = philTargets[0];
        $.target_ped2 = philTargets[1];
        $.target_ped3 = philTargets[2];
        $.target_ped4 = philTargets[3];
        $.phils_target = 1;
      } else if ($.phils_target >= 1 && $.phils_target <= 4) {
        if (!Char.IsDead(philTargets[$.phils_target - 1])) {
          $.phil.setObjKillCharOnFoot(philTargets[$.phils_target - 1]);
        } else {
          philTargets[$.phils_target - 1].markAsNoLongerNeeded();
          $.phils_target = $.phils_target < 4 ? $.phils_target + 1 : 6;
        }
      }
    }

    if ($.flag_grill_collision === 0 && TIMERA > 2000) {
      $.bank_windows.delete();
      $.bank_windows = createObjectAt(rocketed_win1, vec3(-899.851, -341.061, 14.318), true);
      for (i = 0; i < GAS_CANISTER_SPAWNS.length; i++) {
        gasObjects.push(createObjectAt(gasgrenade, GAS_CANISTER_SPAWNS[i].pos));
        gasObjects[i].setDynamic(true);
        gasObjects[i].setCollision(true);
        if (GAS_CANISTER_SPAWNS[i].velX !== 0.0) {
          gasObjects[i].addToVelocity(GAS_CANISTER_SPAWNS[i].velX, 0.0, 0.0);
        }
      }
      $.gas_1 = gasObjects[0];
      $.gas_2 = gasObjects[1];
      $.gas_3 = gasObjects[2];
      $.gas_4 = gasObjects[3];
      $.gas_5 = gasObjects[4];
      $.gas_6 = gasObjects[5];
      $.flag_grill_collision = 1;
      TIMERB = 0;
    }

    if ($.flag_grill_collision === 1 && TIMERB > 50) {
      TIMERB = 0;
      for (i = 0; i < gasObjects.length; i++) {
        emitTearGas(gasObjects[i]);
      }
    }

    if ($.flag_swat_rope === 0 && TIMERA > 2000) {
      World.CreateSwatRope(-907.307, -336.618, 26.0);
      World.CreateSwatRope(-907.307, -345.504, 26.0);
      World.CreateSwatRope(-915.401, -336.6184, 26.0);
      World.CreateSwatRope(-915.401, -345.50, 26.0);
      $.flag_swat_rope = 1;
    }
    if (TIMERA > 4000 && $.flag_swat_rope === 1) {
      $.flag_swat_rope = 2;
    }
    if (TIMERA > 5000 && $.flag_swat_rope === 2) {
      $.swat_1 = spawnPed(PedType.Cop, swat, { x: -899.214, y: -333.656, z: 23.0, heading: 0.0 });
      $.swat_1.giveWeapon(WeaponType.Mp5, 9999);
      $.swat_2 = spawnPed(PedType.Cop, swat, { x: -899.214, y: -348.466, z: 23.0, heading: 180.0 });
      $.swat_2.giveWeapon(WeaponType.Mp5, 9999);
      if (!Char.IsDead($.cam)) {
        $.swat_1.setObjKillCharOnFoot($.cam);
        $.swat_2.setObjKillCharOnFoot($.cam);
        Path.AddRoutePoint(1, -921.5, -347.1, 17.0);
        Path.AddRoutePoint(1, -923.0, -334.3, 17.0);
        Path.AddRoutePoint(1, -937.2, -333.8, 15.0);
        Path.AddRoutePoint(1, -935.0, -329.6, 15.0);
        Path.AddRoutePoint(1, -927.3, -328.5, 13.0);
        Path.AddRoutePoint(1, -921.1, -326.5, 13.0);
        Path.AddRoutePoint(1, -920.7, -339.0, 13.0);
        Path.AddRoutePoint(1, -910.6, -346.6, 13.0);
        $.cam.setObjFollowRoute(1, FollowRoute.Once);
        $.cam.setUsePednodeSeek(false);
        $.cam.setThreatSearch(THREAT_COP);
      }
      $.flag_swat_rope = 3;
    }

    if (!Char.IsDead($.cam)) {
      camPos = $.cam.getCoordinates();
      playerPos = $.player1.getCoordinates();
      if (
        $.flag_cam_at_target === 0 &&
        ($.cam.locateOnFoot3D(playerPos.x, playerPos.y, playerPos.z, 5.0, 5.0, 2.0, false) ||
          $.cam.locateOnFoot3D(-910.6, -346.6, 13.0, 10.0, 10.0, 2.0, false))
      ) {
        $.cam.setObjNoObj();
        $.cam.setThreatSearch(THREAT_COP);
        $.cam.setHeedThreats(true);
        $.cam.followPlayer($.player1);
        $.flag_cam_at_target = 1;
      }
    } else if ($.flag_cam_dead === 0) {
      $.cam.markAsNoLongerNeeded();
      Text.PrintNow('C_DEAD', 5000, 1);
      $.retirement = createPickupAt(briefcase, PickupType.Once, camPos);
      $.mission_blip.remove();
      $.mission_blip = Blip.AddForPickup($.retirement);
      $.flag_cam_dead = 1;
      $.flag_cam_at_target = 0;
    }

    if ($.flag_cam_dead === 1 && $.retirement.hasBeenCollected() && $.flag_cam_at_target < 2) {
      $.flag_cam_at_target = 1;
    }

    if ($.flag_cam_at_target === 1 && $.phils_target === 6) {
      await playLine('BNK4_38', 'BNK4_38', MissionAudioSlot.Slot1, false);
      if (!Char.IsDead($.phil)) {
        $.phil.setCrouch(false, 0);
        $.phil.followPlayer($.player1);
      }
      $.mission_blip.remove();
      $.mission_blip = addCoordBlip(vec3(-900.0, -341.0, 13.4));
      $.flag_cam_at_target = 2;
    }

    if ($.flag_cam_at_target === 2 && locatePlayerAnyMeans($.player1, vec3(-900.0, -341.0, 13.4), vec3(1.4, 1.4, 3.0), true)) {
      return;
    }
  }
}

function deleteInteriorObjects(): void {
  let i: number;
  let objs: ScriptObject[], peds: Char[];

  objs = [$.bank_windows, $.grill_1, $.grill_2, $.grill_3, $.grill_4, $.grill_5, $.grill_6, $.lift_door_1, $.lift_door_2];
  for (i = 0; i < objs.length; i++) {
    objs[i].delete();
  }
  peds = [
    ...getHostages(),
    $.bank_cop_4,
    $.bank_cop_5,
    $.bank_cop_6,
    $.bank_cop_7,
    $.bank_cop_8,
    $.target_ped1,
    $.target_ped2,
    $.target_ped3,
    $.target_ped4,
  ];
  for (i = 0; i < peds.length; i++) {
    peds[i].delete();
  }
  $.bank_health.remove();
  $.bank_armour.remove();
}

function updatePhilGetawayBlip(): void {
  if (Char.IsDead($.phil)) {
    Text.PrintNow('P_DEAD', 5000, 1);
    FAIL('mission_failed');
  }
  if ($.player1.locateAnyMeansChar3D($.phil, 10.0, 10.0, 10.0, false)) {
    if ($.flag_blip_on_phil === 1) {
      $.phil_blip.remove();
      $.flag_blip_on_phil = 0;
    }
  } else if ($.flag_blip_on_phil === 0) {
    $.phil_blip.remove();
    $.phil_blip = Blip.AddForChar($.phil);
    Text.PrintNow('P_HIND', 5000, 1);
    $.flag_blip_on_phil = 1;
  }
  if (Char.IsDead($.cam)) {
    $.flag_cam_dead = 1;
  }
}

async function outsideBankAndGetaway(): Promise<void> {
  let i: number, stage: 'wanted' | 'drive' | 'inside';
  let cops: Char[], copSpawn: { pos: Transform; crouch: boolean; killPlayer: boolean }, camPos: Vec3;

  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Hud.SwitchWidescreen(true);
  await exitBankInterior();

  Path.SwitchPedRoadsOff(-956.0, -355.0, 5.0, -898.0, -328.0, 25.0);
  Path.SwitchPedRoadsOff(-877.0, -368.0, 5.0, -832.0, -317.0, 25.0);
  $.mission_blip.remove();
  clearArea(vec3(-863.0, -340.9, 12.19), 30.0, true);
  deleteInteriorObjects();

  setFixedCamera(vec3(-889.57, -341.42, 15.0), vec3(-894.3, -346.0, 13.4), SwitchType.JumpCut);
  $.scplayer.setCoordinates(-892.1, -349.47, 12.0);
  $.scplayer.setHeading(12.0);
  $.scplayer.setCrouch(true, 999999);
  $.flag_player_in_bank = 0;

  if (!Char.IsDead($.phil)) {
    $.phil.setObjNoObj();
    $.phil.setCoordinates(-892.8, -349.37, 12.7);
    $.phil.setHeading(317.0);
    $.phil.setCrouch(true, 999999);
  }
  if (!Char.IsDead($.cam)) {
    $.cam.setObjNoObj();
    $.cam.setCoordinates(-894.3, -349.5, 12.5);
    $.cam.setHeading(330.0);
    $.cam.setCrouch(true, 999999);
  } else {
    $.cam.markAsNoLongerNeeded();
    $.flag_cam_dead = 1;
  }

  await loadModels(ENFORCER);
  if (!Char.IsDead($.phil)) {
    Camera.PointAtChar($.phil, 15, SwitchType.JumpCut);
  }

  cops = [];
  for (i = 0; i < OUTSIDE_SWAT_SPAWNS.length; i++) {
    copSpawn = OUTSIDE_SWAT_SPAWNS[i];
    cops.push(spawnPed(PedType.CivMale, swat, copSpawn.pos));
    cops[i].clearThreatSearch();
    cops[i].giveWeapon(WeaponType.Mp5, 9999);
    if (copSpawn.crouch) {
      cops[i].setCrouch(true, 9999);
    }
    if (copSpawn.killPlayer) {
      cops[i].setObjKillPlayerAnyMeans($.player1);
      cops[i].setStayInSamePlace(true);
    } else {
      cops[i].setThreatSearch(THREAT_PLAYER1);
      cops[i].setHeedThreats(true);
    }
  }
  $.bank_cop_1 = cops[0];
  $.bank_cop_2 = cops[1];
  $.bank_cop_3 = cops[2];
  $.bank_cop_4 = cops[3];
  $.bank_cop_5 = cops[4];
  $.bank_cop_6 = cops[5];

  $.cop_car1 = spawnVehicle(ENFORCER, { x: -870.0, y: -344.5, z: 10.2, heading: 124.0 });
  $.cop_car1.lockDoors(CarLock.Unlocked);
  $.cop_car2 = spawnVehicle(ENFORCER, { x: -869.43, y: -336.3, z: 10.2, heading: 43.0 });
  $.cop_car2.lockDoors(CarLock.Unlocked);
  $.cop_car3 = spawnVehicle(ENFORCER, { x: -852.73, y: -298.3, z: 10.2, heading: 30.0 });
  $.cop_car3.lockDoors(CarLock.Unlocked);

  Camera.SetFadingColor(0, 0, 1);
  await fadeIn(1500);

  if ($.flag_cam_dead === 1) {
    await playLine('BNK4_36', 'BNK4_36');
    Camera.PointAtChar($.scplayer, 15, SwitchType.JumpCut);
    await playLine('BNK4_37', 'BNK4_37');
  }
  await playLine('BNK_39', 'BNK_39');
  setFixedCamera(vec3(-888.25, -341.4, 13.9), vec3(-863.0, -340.9, 12.19), SwitchType.JumpCut);
  await playLine('BK4_40a', 'BK4_40A');

  if (!Car.IsDead($.getaway_car)) {
    $.getaway_car.setCoordinates(-884.1, -311.3, 10.8);
    $.getaway_car.setHeading(180.0);
    $.getaway_car.setHealth(1000);
    $.getaway_car.lockDoors(CarLock.Unlocked);
  }
  $.hilary.delete();
  unloadSpecialChars(2);
  await loadSpecialChars([[2, 'ighlry2']]);
  Streaming.LoadAllModelsNow();

  if (!Car.IsDead($.getaway_car)) {
    $.hilary = Char.CreateInsideCar($.getaway_car, PedType.CivMale, SPECIAL02);
    setupCrewPed($.hilary, PedStat.Psycho);
    $.hilary.giveWeapon(WeaponType.Mp5, 9999);
    $.getaway_car.freezePosition(false);
    $.getaway_car.setTempAction(TempAction.GoForward, 3000);
    $.getaway_car.setForwardSpeed(30.0);
  }

  setFixedCamera(vec3(-873.12, -348.1, 13.96), vec3(-879.4, -341.7, 10.75), SwitchType.JumpCut);
  while (!Car.IsDead($.getaway_car) && !$.getaway_car.locate3D(-884.8, -334.2, 10.0, 3.0, 3.0, 3.0, false)) {
    await asyncWait(0);
  }

  $.getaway_car.setTempAction(TempAction.None, 0);
  $.getaway_car.setTempAction(TempAction.HandbrakeTurnLeft, 3000);
  await asyncWait(1000);

  if (!Char.IsDead($.hilary) && !Car.IsDead($.getaway_car)) {
    $.hilary.setObjLeaveCar($.getaway_car);
    while (!Char.IsDead($.hilary) && !$.hilary.isOnFoot()) {
      await asyncWait(0);
    }
    if (!Char.IsDead($.hilary)) {
      $.hilary.setHeading(280.0);
      $.hilary.setThreatSearch(THREAT_COP);
      $.hilary.setHeedThreats(true);
    }
  }

  if (!Car.IsDead($.getaway_car)) {
    camPos = $.getaway_car.getOffsetInWorldCoords(-2.0, 3.5, -0.2);
    Camera.SetFixedPosition(camPos.x, camPos.y, camPos.z, 0.0, 0.0, 0.0);
  }
  if (!Char.IsDead($.hilary)) {
    Camera.PointAtChar($.hilary, 15, SwitchType.JumpCut);
  }
  await playLine('BNK4_42', 'BNK4_42');

  if (!Char.IsDead($.bank_cop_1) && !Char.IsDead($.hilary)) {
    $.hilary.setHealth(100);
    $.bank_cop_1.setObjKillCharAnyMeans($.hilary);
    $.hilary.setObjKillCharAnyMeans($.bank_cop_1);
  }
  await asyncWait(2000);
  if (!Char.IsDead($.hilary)) {
    $.hilary.explodeHead();
  }
  await asyncWait(1000);

  $.scplayer.setCrouch(false, 0);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  Camera.SetInFrontOfPlayer();
  Audio.SetRadioChannel(RadioChannel.RadioEspantoso, -1);

  if (!Char.IsDead($.phil)) {
    $.phil.setCrouch(false, 0);
    $.phil.followPlayer($.player1);
    $.phil.setThreatSearch(THREAT_COP);
    $.phil.setHeedThreats(true);
    $.phil.setRunning(true);
  }
  if (!Char.IsDead($.hilary)) {
    $.hilary.setObjNoObj();
    $.hilary.setThreatSearch(THREAT_COP);
    $.hilary.setHeedThreats(true);
    $.hilary.followPlayer($.player1);
  }
  if (!Char.IsDead($.cam)) {
    $.cam.setObjNoObj();
    $.cam.setThreatSearch(THREAT_COP);
    $.cam.setHeedThreats(true);
    $.cam.followPlayer($.player1);
    $.cam.setRunning(true);
  }

  $.flag_blip_on_phil = 0;
  for (i = 0; i < 4; i++) {
    if (!Char.IsDead(cops[i])) {
      cops[i].setStayInSamePlace(false);
    }
  }
  if (!Char.IsDead($.bank_cop_1)) {
    $.bank_cop_1.setObjKillPlayerAnyMeans($.player1);
  }
  $.getaway_car.markAsNoLongerNeeded();

  stage = $.player1.isWantedLevelGreater(0) ? 'wanted' : 'drive';
  if (stage === 'wanted') {
    $.mission_blip.remove();
    $.mission_blip = addCoordBlip(vec3(-871.57, -118.5, 10.0));
  } else {
    $.mission_blip.remove();
    $.mission_blip = addCoordBlip(vec3(-832.2, -901.0, 10.0));
  }

  while ($.player1.isPlaying()) {
    await asyncWait(0);
    updatePhilGetawayBlip();

    if ($.flag_blip_on_phil === 1) {
      continue;
    }

    if (stage === 'wanted') {
      if (!$.player1.isWantedLevelGreater(0)) {
        stage = 'drive';
        $.mission_blip.remove();
        $.mission_blip = addCoordBlip(vec3(-832.2, -901.0, 10.0));
        continue;
      }
      if (!locatePlayerAnyMeans($.player1, vec3(-844.95, -901.0, 10.0), vec3(15.0, 15.0, 15.0), false)) {
        $.cams_door.slide(-837.134, -901.672, 12.03, 0.0, 0.0, 0.025, false);
      }
    } else if (stage === 'drive') {
      if ($.player1.isWantedLevelGreater(0)) {
        stage = 'wanted';
        $.mission_blip.remove();
        $.mission_blip = addCoordBlip(vec3(-871.57, -118.5, 10.0));
        continue;
      }
      if (
        locatePlayerAnyMeans($.player1, vec3(-832.2, -901.0, 10.0), vec3(3.0, 3.0, 2.0), true) &&
        $.phil.locateAnyMeans3D(-832.2, -901.0, 10.0, 3.0, 3.0, 2.0, false)
      ) {
        stage = 'inside';
        continue;
      }
      if (!locatePlayerAnyMeans($.player1, vec3(-844.95, -901.0, 10.0), vec3(15.0, 15.0, 15.0), false)) {
        $.cams_door.slide(-837.134, -901.672, 12.03, 0.0, 0.0, 0.025, false);
      }
    } else {
      $.cams_door.slide(-837.134, -901.672, 15.03, 0.0, 0.0, 0.025, false);
      if ($.player1.isWantedLevelGreater(0)) {
        stage = 'wanted';
        $.mission_blip.remove();
        $.mission_blip = addCoordBlip(vec3(-871.57, -118.5, 10.0));
        continue;
      }
      if (locatePlayerAnyMeans($.player1, vec3(-844.95, -901.0, 10.0), vec3(3.5, 3.5, 3.5), true)) {
        $.mission_blip.remove();
        return;
      }
      if (!locatePlayerAnyMeans($.player1, vec3(-844.95, -901.0, 10.0), vec3(15.0, 15.0, 15.0), false)) {
        stage = 'drive';
        $.mission_blip.remove();
        $.mission_blip = addCoordBlip(vec3(-832.2, -901.0, 10.0));
      }
    }
  }
}

async function onMissionPassed(): Promise<void> {
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Hud.SwitchWidescreen(true);
  if ($.player1.isInAnyCar() && !Car.IsDead($.getaway_car)) {
    $.scplayer.setObjLeaveCar($.getaway_car);
  }

  Audio.SetRadioChannel(RadioChannel.Fever, -1);
  Audio.SetMusicDoesFade(false);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    $.cams_door.slide(-837.134, -901.672, 12.03, 0.0, 0.0, 0.025, false);
  }

  setFixedCamera(vec3(-827.5, -894.2, 22.5), vec3(-833.15, -899.4, 17.6), SwitchType.JumpCut);
  await fadeIn(500);
  $.phil.delete();
  $.cam.delete();

  Text.PrintWithNumberBig('M_PASS', 50000, 5000, TextStyle.Middle);
  $.player1.addScore(50000);
  Audio.PlayMissionPassedTune(1);

  await playLine('BNK4_44', 'BNK4_44');
  if ($.flag_cam_dead === 1) {
    await playLine('BNK4_45', 'BNK4_45');
    await playLine('BNK4_46', 'BNK4_46');
    await playLine('BNK4_47', 'BNK4_47');
  }
  await playLine('BNK4_48', 'BNK4_48');
  await playLine('BNK4_49', 'BNK4_49');
  await playLine('BNK450A', 'BNK450A');
  await playLine('BNK450B', 'BNK450B');

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.Out);
  await loadModels(...MALIBU_SHOWCASE_MODELS);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  setFixedCamera(vec3(513.5, -44.5, 22.0), vec3(502.0, -60.5, 14.0), SwitchType.JumpCut);
  $.bankjob_contact_blip.remove();
  $.bankjob_contact_blip = Blip.AddShortRangeSpriteForCoord($.bankbuyx, $.bankbuyy, $.bankbuyz, $.the_bankjob_blip);
  $.malibu_cash_pickup = Pickup.CreateProtection($.bankbuyx, $.bankbuyy, $.bankbuyz, $.malibu_revenue, $.malibu_revenue);
  Clock.SetTimeOfDay(21, 30);
  await fadeIn(1000);

  await asyncWait(2000);
  Text.PrintBig('ASSET_A', 10000, TextStyle.BlueMiddleSmaller);
  Text.PrintWithNumberNow('ASSET_B', $.malibu_revenue, 10000, 1);
  setFixedCamera(vec3(493.6, -87.0, 10.8), vec3(492.6, -77.4, 13.2), SwitchType.JumpCut);
  await asyncWait(1500);
  Camera.PointAtPoint($.bankbuyx, $.bankbuyy, $.bankbuyz, SwitchType.Interpolation);
  await asyncWait(6000);

  await fadeOut(500);
  Streaming.LoadScene(-833.6, -908.5, 11.11);
  clearArea(vec3(-833.6, -908.5, 11.11), 2.0, true);
  if ($.player1.isInAnyCar()) {
    $.player1.warpFromCarToCoord(-833.6, -908.5, 11.11);
  } else {
    $.player1.setCoordinates(-833.6, -908.5, 11.11);
  }
  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress('player2');
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
  }
  $.player1.setHeading(345.0);
  $.cams_door.setCoordinates(-837.134, -901.672, 12.03);
  Camera.RestoreJumpcut();
  Text.ClearPrints();
  await fadeIn(1500);

  Audio.SetMusicDoesFade(true);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  $.player1.setMood(PlayerMood.Wisecracking, 60000);
  Hud.SwitchWidescreen(false);

  Stat.RegisterMissionPassed('BANK_4');
  $.malibu_asset_acquired = 1;
  ++$.counter_60_percent;
  $.flag_bankjob_mission4_passed = 1;
  $.player1.clearWantedLevel();
  Stat.PlayerMadeProgress(1);

  $.clothes_pickup13 = Pickup.CreateClothes(465.3, -57.4, 15.7, 7);
  $.jason_knife = createPickupAt(knifecur, PickupType.OnStreet, vec3(468.5, -54.2, 15.7));
  $.clothes13_created = 1;
  void cloth9();
}

async function onMissionFailed(): Promise<void> {
  Text.PrintBig('M_FAIL', 5000, TextStyle.Middle);
  Camera.SetFadingColor(0, 0, 1);
  Path.SwitchPedRoadsOff(-414.0, -597.0, 12.0, -332.0, -555.0, 30.0);

  while ($.player1.isInArea3D(-852.8, -915.0, 10.0, -837.5, -897.2, 13.0, false)) {
    await asyncWait(0);
  }
  if ($.player1.isPlaying() && $.flag_player_in_bank === 1) {
    await exitBankInterior();
    await fadeIn(1500);
  }
}

async function cleanupBankJob4(): Promise<void> {
  let i: number;
  let grillCoords: { pos: Vec3 }[];
  let grill: ScriptObject;

  $.timer_mobile_start = Clock.GetGameTimer();
  await asyncWait(5);

  $.mission_blip.remove();
  $.phil_blip.remove();
  $.cam_blip.remove();
  $.hilary_blip.remove();
  $.blip_getaway_car.remove();
  Path.RemoveRoute(1);
  Path.RemoveRoute(2);
  $.bank_alarm.remove();

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.setObjNoObj();
  }
  if ($.player1.isPlaying()) {
    $.player1.setControl(true);
    Game.SetEveryoneIgnorePlayer($.player1, false);
  }
  Camera.RestoreJumpcut();
  $.cams_door.setCoordinates(-837.134, -901.672, 12.03);
  Path.SwitchPedRoadsOn(-877.0, -368.0, 5.0, -832.0, -317.0, 25.0);
  Audio.SetMusicDoesFade(true);
  World.ClearExtraColors(false);

  releaseModels(...CLEANUP_MODELS);
  $.phil.removeElegantly();
  $.cam.removeElegantly();
  $.hilary.removeElegantly();
  $.bank_manager.removeElegantly();
  $.retirement.remove();

  $.bank_cop_1.markAsNoLongerNeeded();
  $.bank_cop_2.markAsNoLongerNeeded();
  $.bank_cop_3.markAsNoLongerNeeded();
  $.bank_cop_4.markAsNoLongerNeeded();
  $.bank_cop_5.markAsNoLongerNeeded();
  $.bank_cop_6.markAsNoLongerNeeded();
  $.cop_car1.markAsNoLongerNeeded();
  $.cop_car2.markAsNoLongerNeeded();
  $.cop_car3.markAsNoLongerNeeded();
  $.getaway_car.markAsNoLongerNeeded();
  unloadSpecialChars(1, 2, 3);

  deleteInteriorObjects();
  $.bank_windows = createObjectAt(unrocketed_win1, vec3(-899.851, -341.061, 14.318), true);

  grillCoords = [
    { pos: vec3(-899.214, -333.656, 21.0) },
    { pos: vec3(-899.214, -348.466, 21.03) },
    { pos: vec3(-907.307, -336.618, 23.7) },
    { pos: vec3(-907.307, -345.504, 23.7) },
    { pos: vec3(-915.401, -336.6184, 23.7) },
    { pos: vec3(-915.401, -345.50, 23.7) },
  ];
  for (i = 0; i < grillCoords.length; i++) {
    grill = createObjectAt(BNK_GRILL01, grillCoords[i].pos, true);
    grill.setDynamic(false);
    grill.setAreaVisible(Interior.Bank);
    if (i === 0) $.grill_1 = grill;
    if (i === 1) $.grill_2 = grill;
    if (i === 2) $.grill_3 = grill;
    if (i === 3) $.grill_4 = grill;
    if (i === 4) $.grill_5 = grill;
    if (i === 5) $.grill_6 = grill;
  }

  ONMISSION = 0;
  Mission.Finish();
}

function resetBankJob4State(): void {
  $.flag_player_in_malibu = 0;
  $.audio_slot = 1;
  $.flag_player_in_car = 0;
  $.flag_arrived_in_car = 0;
  $.flag_intro = 0;
  $.flag_hilary_gone = 0;
  $.flag_player_gun = 0;
  $.flag_bank_mission_failed = 0;
  $.flag_player_leader_phil = 0;
  $.flag_player_leader_hilary = 0;
  $.flag_player_leader_cam = 0;
  $.bank_job_counter = 0;
  $.flag_blip_on_phil = 0;
  $.flag_blip_on_hilary = 0;
  $.flag_blip_on_cam = 0;
  $.flag_blip_on_getaway_car = 0;
  $.locate_dome_flag = 0;
  $.flag_area_check_1 = 0;
  $.flag_phil_at_bank = 0;
  $.flag_hilary_at_bank = 0;
  $.flag_cam_at_bank = 0;
  $.flag_this_is_a_raid = 0;
  $.flag_change_waitstate = 0;
  $.flag_cop_4 = 0;
  $.flag_cop_5 = 0;
  $.flag_cop_6 = 0;
  $.flag_cop_7 = 0;
  $.flag_surveilance = 0;
  $.flag_surv_cam = 0;
  $.flag_surveilance_trigger = 0;
  $.flag_switcharoo = 0;
  $.counter_conv1 = 0;
  $.counter_conv2 = 0;
  $.counter_conv3 = 0;
  $.counter_temp1 = 0;
  $.counter_temp2 = 0;
  $.counter_temp3 = 0;
  $.counter_temp4 = 0;
  $.flag_dialogue = 0;
  $.flag_conv3 = 0;
  $.flag_watch_the_car = 0;
  $.flag_stopped = 0;
  $.flag_phil_warp = 0;
  $.flag_swat_rope = 0;
  $.flag_grill_collision = 0;
  $.flag_cam_at_target = 0;
  $.flag_flee = 0;
  $.flag_cam_dead = 0;
  $.phils_target = 0;
  hostageCasualties = 0;
  hostageDeadFlags = [false, false, false, false, false, false, false, false, false, false, false];
  $.flag_launch_hostage_attack = 0;
  $.flag_cam_downstairs = 0;
  $.flag_car_warp = 0;
}

export default async function (): Promise<void> {
  try {
    ONMISSION = 1;
    Text.LoadMissionText('BANKJ4');
    Shortcut.SetDropoffPointForMission(512.591, -74.900, 9.573, 189.24);
    Stat.RegisterMissionGiven();
    await asyncWait(0);
    resetBankJob4State();

    await runCutscene({
      name: 'bank_4',
      areaVisible: Interior.MalibuClub,
      offset: vec3(476.972, -65.499, 8.943),
      sceneLoadPos: vec3(481.03, -64.21, 8.98),
      playerPos: { x: 495.12, y: -83.39, z: 9.02, heading: 223.21 },
      actors: [
        { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
        { slot: 2, specialId: SPECIAL02, model: 'CSken', anim: 'CSken' },
        { slot: 3, specialId: SPECIAL03, model: 'CSphil', anim: 'CSphil' },
        { slot: 4, specialId: SPECIAL04, model: 'CShlary', anim: 'CShlary' },
        { slot: 5, specialId: SPECIAL05, model: 'CScamj', anim: 'CScamj' },
      ],
      objects: [
        { cutObjId: CUTOBJ01, model: 'gcfan', anim: 'gcfan', loop: true },
        { cutObjId: CUTOBJ02, model: 'clchr', anim: 'clchr' },
      ],
      lines: INTRO_CUTSCENE_LINES,
      endTime: 59584,
      fadeInMs: 1500,
      fadeOutMs: 1500,
    });

    await driveCrewToBank();
    await arriveAtBankAndChangeClothes();
    await enterBankAndRaid();
    await vaultAndManagerSequence();
    await swatStormBank();
    await outsideBankAndGetaway();
    await onMissionPassed();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in assets/bankj4.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    await onMissionFailed();
  } finally {
    await cleanupBankJob4();
  }
}
