import {
  BlipColor,
  BlipDisplay,
  CarLock,
  CoronaType,
  DrivingMode,
  FlareType,
  Interior,
  PedType,
  PlayerMood,
  ScriptSound,
  SwitchType,
  TextStyle,
  TimerDirection,
} from '../../../.config/vc.enums.mts';
import {
  clearMissionAudio,
  loadMissionAudio,
  loadModels,
  loadSpecialChars,
  releaseModels,
  runCutscene,
  setFixedCamera,
  unloadSpecialChars,
  type Vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

const RACE_CHECKPOINTS: Vec3[] = [
  { x: 479.06, y: -174.68, z: 9.0 },
  { x: 477.68, y: -213.29, z: 10.77 },
  { x: 458.74, y: -315.75, z: 9.08 },
  { x: 418.92, y: -397.27, z: 8.95 },
  { x: 230.78, y: -697.36, z: 9.28 },
  { x: 71.23, y: -1006.72, z: 9.31 },
  { x: 171.8, y: -1132.57, z: 9.28 },
  { x: 160.03, y: -1331.92, z: 9.28 },
  { x: 38.84, y: -1473.71, z: 9.3 },
  { x: -54.79, y: -1560.57, z: 9.28 },
  { x: -190.29, y: -1215.46, z: 9.31 },
  { x: -88.78, y: -936.21, z: 9.31 },
  { x: 124.88, y: -800.59, z: 9.31 },
  { x: 183.11, y: -496.49, z: 9.9 },
  { x: 277.36, y: -176.64, z: 10.3 },
  { x: 446.8, y: 68.27, z: 10.16 },
  { x: 489.63, y: 67.13, z: 10.0 },
  { x: 517.55, y: -74.78, z: 9.59 },
];

const PLAYER_START: Vec3 = { x: 483.19, y: -149.436, z: 9.0 };
const HILARY_START: Vec3 = { x: 479.09, y: -149.436, z: 9.0 };

/** Play the Malibu Club planning cutscene (bank_3a) and Hilary's challenge (bank_3b). */
async function playMalibuAndHilaryCutscenes(): Promise<void> {
  await runCutscene({
    name: 'bank_3a',
    offset: { x: 476.972, y: -65.499, z: 8.943 },
    areaVisible: Interior.MalibuClub,
    sceneLoadPos: { x: 481.03, y: -64.21, z: 8.98 },
    playerPos: { x: 493.1, y: -82.4, z: 9.8, heading: 220.0 },
    fadeInMs: 3000,
    fadeOutMs: 2000,
    postAudio: 'mono13',
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSken', anim: 'CSken' },
      { slot: 3, specialId: SPECIAL03, model: 'CSphil', anim: 'CSphil' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'gcfan', anim: 'gcfan', loop: true },
      { cutObjId: CUTOBJ02, model: 'clchr', anim: 'clchr' },
      { cutObjId: CUTOBJ03, model: 'colphon', anim: 'colphon' },
    ],
    lines: [
      { time: 2827, key: 'BJM3_A' },
      { time: 4964, key: 'BJM3_B' },
      { time: 7438, key: 'BJM3_C' },
      { time: 12291, key: 'BJM3_D' },
      { time: 14893, key: 'BJM3_E' },
      { time: 19162, key: 'BJM3_F' },
      { time: 26056, key: 'BJM3_G' },
      { time: 34674, key: 'BJM3_H' },
      { time: 40799, key: 'BJM3_I' },
      { time: 46343, key: 'BJM3_J' },
      { time: 47448, key: 'BJM3_K' },
      { time: 52709, key: 'BJM3_L' },
      { time: 56624, key: 'BJM3_M' },
    ],
    endTime: 59809,
  });

  Text.PrintBig('BEACH3', 3000, TextStyle.BottomRight);
  World.SetCarDensityMultiplier(1.0);
  Camera.SetBehindPlayer();
  Streaming.SetAreaVisible(Interior.MainMap);
  World.ClearExtraColors(false);
  Streaming.LoadScene(449.89, -116.18, 9.74);
  $.flag_player_in_malibu = 0;

  Path.SwitchRoadsOff(439.691, -319.016, 8.0, 533.378, 139.155, 14.0);
  World.ClearAreaOfCars(439.691, -319.016, 8.0, 533.378, 139.155, 14.0);
  World.ClearAreaOfChars(439.691, -319.016, 8.0, 533.378, 139.155, 14.0);

  await runCutscene({
    name: 'bank_3b',
    offset: HILARY_START,
    sceneLoadPos: HILARY_START,
    playerPos: { x: 449.89, y: -116.18, z: 9.74, heading: 310.41 },
    fadeInMs: 2000,
    fadeOutMs: 2000,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CShlary', anim: 'CShlary' },
    ],
    objects: [{ cutObjId: CUTOBJ01, model: 'hlrycar', anim: 'hlrycar' }],
    lines: [
      { time: 4501, key: 'BJM3_2A' },
      { time: 7978, key: 'BJM3_2B' },
      { time: 9549, key: 'BJM3_2C' },
      { time: 11840, key: 'BJM3_2D' },
      { time: 17081, key: 'BJM3_2E' },
    ],
    endTime: 24056,
  });

  Camera.SetBehindPlayer();
  $.player1.setMood(PlayerMood.PissedOff, 60000);
}

/** Check Hilary/Sabre survival and jump-start condition on the grid. */
function checkGridStatus(): boolean {
  if (Car.IsDead($.racer1_bankjob3) || Car.IsDead($.player_race_car_bank3)) {
    return FAIL('mission_failed');
  }
  if (Char.IsDead($.driver_bankjob3)) {
    Text.PrintNow('BJM3_2', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
  $.car_health_bankjob3 = $.racer1_bankjob3.getHealth();
  if ($.car_health_bankjob3 < 1000 || $.racer1_bankjob3.isTireBurst(4)) {
    $.car_health_bankjob3 = 9;
    return true;
  }
  return false;
}

/** Spawn Hilary's Sabre Turbo and player's Sentinel on the starting grid. */
async function setupStartingGrid(): Promise<void> {
  World.SetCarDensityMultiplier(0.3);
  await Promise.all([
    loadModels(SABRETUR, SENTINEL),
    loadSpecialChars([[3, 'ighlary']]),
    loadMissionAudio(1, 'carrev'),
    loadMissionAudio(2, 'BNK3_3a'),
  ]);

  World.ClearArea(526.2, -76.85, 10.78, 5.0, true);
  $.racer1_bankjob3 = Car.Create(SABRETUR, HILARY_START.x, HILARY_START.y, HILARY_START.z);
  $.racer1_bankjob3.lockDoors(CarLock.Locked);
  $.racer1_bankjob3.setProofs(true, true, true, false, true);
  $.racer1_bankjob3.setWatertight(true);
  $.racer1_bankjob3.setStrong(true);
  $.racer1_bankjob3.setTraction(1.5);
  $.racer1_bankjob3.setUpsidedownNotDamaged(true);
  $.racer1_bankjob3.setStraightLineDistance(200);

  $.driver_bankjob3 = Char.CreateInsideCar($.racer1_bankjob3, PedType.CivMale, SPECIAL03);
  $.driver_bankjob3.clearThreatSearch();
  $.driver_bankjob3.setCantBeDraggedOut(true);

  $.racer1_bankjob3.setHeading(185.022);
  $.racer1_bankjob3.setIdle();
  $.racer1_bankjob3.setDrivingStyle(DrivingMode.AvoidCars);
  $.racer1_bankjob3.setCruiseSpeed(45.0);
  $.racer1_bankjob3.setOnlyDamagedByPlayer(true);

  $.player_race_car_bank3 = Car.Create(SENTINEL, PLAYER_START.x, PLAYER_START.y, PLAYER_START.z);
  $.player_race_car_bank3.setHeading(185.022);
  $.scplayer.warpIntoCar($.player_race_car_bank3);

  World.ClearArea(473.713, -149.895, 10.546, 1.0, false);
  setFixedCamera({ x: 473.713, y: -149.895, z: 10.546 }, { x: 474.708, y: -149.824, z: 10.479 }, SwitchType.JumpCut);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetPoliceIgnorePlayer($.player1, true);

  if (!Char.IsDead($.driver_bankjob3)) {
    $.driver_bankjob3.lookAtCharAlways($.scplayer);
    $.scplayer.lookAtCharAlways($.driver_bankjob3);
  } else {
    Text.PrintNow('BJM3_2', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, 1);

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (checkGridStatus()) {
      return;
    }
  }

  while (!$.player1.locateStoppedInCar3D(PLAYER_START.x, PLAYER_START.y, PLAYER_START.z, 2.0, 2.0, 2.0, true) || $.player1.isInAnyBoat() || $.player1.isInFlyingVehicle()) {
    await asyncWait(0);
    if ($.player1.locateAnyMeans3D(PLAYER_START.x, PLAYER_START.y, PLAYER_START.z, 2.0, 2.0, 2.0, false)) {
      if ($.player1.isInAnyBoat() || $.player1.isInFlyingVehicle() || $.player1.locateStoppedOnFoot3D(PLAYER_START.x, PLAYER_START.y, PLAYER_START.z, 2.0, 2.0, 2.0, false)) {
        if ($.flag_had_car_message_bank3 === 0) {
          Text.PrintNow('BJM3_4', 5000, TextStyle.Middle);
          $.flag_had_car_message_bank3 = 1;
        }
      }
    } else {
      $.flag_had_car_message_bank3 = 0;
    }
    if (checkGridStatus()) {
      return;
    }
  }
}

/** Play the 3-2-1-GO countdown or instant start if Hilary's car was hit. */
async function playCountdown(): Promise<void> {
  Audio.PlayMissionAudio(1);
  if ($.car_health_bankjob3 === 9) {
    Text.PrintBig('RACE1', 1200, TextStyle.MiddleSmaller);
    Camera.RestoreJumpcut();
  } else {
    $.player1.setControl(false);
    Game.SetEveryoneIgnorePlayer($.player1, true);
    Game.SetPoliceIgnorePlayer($.player1, true);

    Text.PrintBig('RACE2', 1500, TextStyle.MiddleSmaller);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundRaceStart3);
    await asyncWait(1500);

    World.ClearArea(481.704, -155.509, 10.9, 1.0, false);
    setFixedCamera({ x: 481.704, y: -155.509, z: 10.9 }, { x: 481.675, y: -154.522, z: 10.741 }, SwitchType.JumpCut);
    Text.PrintBig('RACE3', 1500, TextStyle.MiddleSmaller);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundRaceStart2);
    await asyncWait(1500);

    World.ClearArea(487.907, -148.861, 11.167, 1.0, false);
    setFixedCamera({ x: 487.907, y: -148.861, z: 11.167 }, { x: 486.924, y: -148.899, z: 10.98 }, SwitchType.JumpCut);
    Text.PrintBig('RACE4', 1500, TextStyle.MiddleSmaller);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundRaceStart1);
    await asyncWait(1500);

    Camera.SetBehindPlayer();
    Camera.RestoreJumpcut();
    $.scplayer.stopLooking();
    if (!Char.IsDead($.driver_bankjob3)) {
      $.driver_bankjob3.stopLooking();
    } else {
      Text.PrintNow('BJM3_2', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }

    Text.PrintBig('RACE5', 800, TextStyle.MiddleSmaller);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundRaceStartGo);
    Camera.SetBehindPlayer();
    Camera.RestoreJumpcut();
    $.player1.setControl(true);
    Game.SetEveryoneIgnorePlayer($.player1, false);
    Game.SetPoliceIgnorePlayer($.player1, false);
  }

  if (Car.IsDead($.racer1_bankjob3)) {
    Text.PrintNow('BJM3_2', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
}

/** Update the police radio chatter and wanted level after checkpoint 4. */
function tickPoliceRadio(): void {
  if ($.flag_car_rev_cleared_bankjob3 === 0) {
    clearMissionAudio(1);
    $.flag_car_rev_cleared_bankjob3 = 1;
  }
  if ($.gosub_cpcounter_bankjob3 < 4) {
    return;
  }

  if ($.flag_had_cops_message_bankjob3 === 0 && Audio.HasMissionAudioLoaded(2)) {
    $.flag_had_cops_message_bankjob3 = 1;
  } else if ($.flag_had_cops_message_bankjob3 === 1) {
    Audio.PlayMissionAudio(2);
    Text.PrintNow('BNK3_3A', 5000, TextStyle.Middle);
    $.player1.alterWantedLevelNoDrop(2);
    $.flag_had_cops_message_bankjob3 = 2;
  } else if ($.flag_had_cops_message_bankjob3 === 2 && Audio.HasMissionAudioFinished(2)) {
    Text.ClearThisPrint('BNK3_3A');
    Audio.LoadMissionAudio(1, 'BNK3_3b' as any);
    Audio.LoadMissionAudio(2, 'BNK3_3c' as any);
    $.flag_had_cops_message_bankjob3 = 4;
  } else if ($.flag_had_cops_message_bankjob3 === 4 && Audio.HasMissionAudioLoaded(1)) {
    Audio.PlayMissionAudio(1);
    Text.PrintNow('BNK3_3B', 5000, TextStyle.Middle);
    $.flag_had_cops_message_bankjob3 = 6;
  } else if ($.flag_had_cops_message_bankjob3 === 6 && Audio.HasMissionAudioFinished(1)) {
    Text.ClearThisPrint('BNK3_3B');
    $.flag_had_cops_message_bankjob3 = 7;
  } else if ($.flag_had_cops_message_bankjob3 === 7 && Audio.HasMissionAudioLoaded(2)) {
    Audio.PlayMissionAudio(2);
    Text.PrintNow('BNK3_3C', 5000, TextStyle.Middle);
    $.flag_had_cops_message_bankjob3 = 9;
  } else if ($.flag_had_cops_message_bankjob3 === 9 && Audio.HasMissionAudioFinished(2)) {
    Text.ClearThisPrint('BNK3_3C');
    Path.SwitchRoadsOn(439.691, -319.016, 8.0, 533.378, 139.155, 14.0);
    $.flag_had_cops_message_bankjob3 = 10;
  }
}

/** Recover a stuck or flipped racer car onto an offscreen road node. */
function relocateRacerToNode(car: Car, target: Vec3, clearArea: boolean): void {
  let pos: Vec3, node: { nodeX: number; nodeY: number; nodeZ: number }, altNode: { x: number; y: number; z: number };

  if (car.isOnScreen() || $.player1.locateAnyMeansCar3D(car, 30.0, 30.0, 30.0, false)) {
    return;
  }
  pos = car.getCoordinates();
  node = Path.GetClosestCarNode(pos.x, pos.y, pos.z);
  if (clearArea) {
    World.ClearArea(node.nodeX, node.nodeY, node.nodeZ, 4.0, false);
  }

  if (!World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 4.0, 4.0, 3.0) && !Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 4.0)) {
    car.setCoordinates(node.nodeX, node.nodeY, node.nodeZ);
  } else {
    altNode = Path.GetNthClosestCarNode(node.nodeX, node.nodeY, node.nodeZ, 2);
    if (World.IsPointObscuredByAMissionEntity(altNode.x, altNode.y, altNode.z, 4.0, 4.0, 3.0) || Camera.IsPointOnScreen(altNode.x, altNode.y, altNode.z, 4.0)) {
      return;
    }
    car.setCoordinates(altNode.x, altNode.y, altNode.z);
  }

  car.turnToFaceCoord(target.x, target.y);
  car.setDrivingStyle(DrivingMode.AvoidCars);
  car.setCruiseSpeed(45.0);
  if ($.racer1_locate_size_bankjob3 === 7.0) {
    car.gotoCoordinates(target.x, target.y, target.z);
  } else {
    car.gotoCoordinatesAccurate(target.x, target.y, target.z);
  }
}

/** Update Hilary's car AI, rubber-banding, stuck recovery, and race position. */
function tickHilaryAI(): void {
  let target: Vec3, carPos: Vec3, pPos: Vec3, rDist: number, pDist: number, node: { nodeX: number; nodeY: number; nodeZ: number };

  if (Char.IsDead($.driver_bankjob3)) {
    Text.PrintNow('BJM3_2', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
  if (Car.IsDead($.racer1_bankjob3)) {
    if (!$.racer1_bankjob3.isInWater()) {
      $.racer1_cpcounter_bankjob3 = 0;
    }
    return;
  }

  target = RACE_CHECKPOINTS[$.racer1_cpcounter_bankjob3];
  if ($.racer1_bankjob3.getHealth() < 500) {
    $.racer1_bankjob3.setHealth(1000);
  }

  if ($.player1_cpcounter_bankjob3 === $.racer1_cpcounter_bankjob3) {
    carPos = $.racer1_bankjob3.getCoordinates();
    pPos = $.player1.getCoordinates();
    rDist = Math.hypot(carPos.x - RACE_CHECKPOINTS[$.player1_cpcounter_bankjob3].x, carPos.y - RACE_CHECKPOINTS[$.player1_cpcounter_bankjob3].y);
    pDist = Math.hypot(pPos.x - RACE_CHECKPOINTS[$.player1_cpcounter_bankjob3].x, pPos.y - RACE_CHECKPOINTS[$.player1_cpcounter_bankjob3].y);
    if (pDist > rDist) {
      $.position_bankjob3++;
    }
  } else if ($.player1_cpcounter_bankjob3 < $.racer1_cpcounter_bankjob3) {
    $.position_bankjob3++;
  }

  if (StuckCarCheck.IsCarStuck($.racer1_bankjob3)) {
    relocateRacerToNode($.racer1_bankjob3, target, false);
  }
  if ($.racer1_bankjob3.isUpsidedown()) {
    relocateRacerToNode($.racer1_bankjob3, target, true);
  }

  if (
    $.racer1_cpcounter_bankjob3 < $.player1_cpcounter_bankjob3 - 3 &&
    !$.racer1_bankjob3.isOnScreen() &&
    !World.IsPointObscuredByAMissionEntity(target.x, target.y, target.z, 4.0, 4.0, 3.0) &&
    !Camera.IsPointOnScreen(target.x, target.y, target.z, 4.0)
  ) {
    $.racer1_bankjob3.setCoordinates(target.x, target.y, target.z);
    $.racer1_bankjob3.turnToFaceCoord(RACE_CHECKPOINTS[$.player1_cpcounter_bankjob3].x, RACE_CHECKPOINTS[$.player1_cpcounter_bankjob3].y);
    $.racer1_bankjob3.setForwardSpeed(30.0);
  }

  $.racer1_bankjob3.setCruiseSpeed($.racer1_cpcounter_bankjob3 > $.player1_cpcounter_bankjob3 + 2 ? 35.0 : 45.0);

  if ($.racer1_bankjob3.locate3D(target.x, target.y, target.z, $.racer1_locate_size_bankjob3, $.racer1_locate_size_bankjob3, $.racer1_locate_size_bankjob3, false)) {
    $.racer1_cpcounter_bankjob3++;
    if ($.flag_car_line_dist_bankjob3 === 0) {
      $.racer1_bankjob3.setStraightLineDistance(20);
      $.flag_car_line_dist_bankjob3 = 1;
    }
    if ($.racer1_cpcounter_bankjob3 === RACE_CHECKPOINTS.length) {
      Text.PrintNow('RACEFA', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if ($.racer1_cpcounter_bankjob3 === RACE_CHECKPOINTS.length - 1) {
      $.racer1_locate_size_bankjob3 = 6.0;
    }
    target = RACE_CHECKPOINTS[$.racer1_cpcounter_bankjob3];
    if ($.racer1_locate_size_bankjob3 === 7.0) {
      $.racer1_bankjob3.gotoCoordinates(target.x, target.y, target.z);
    } else {
      $.racer1_bankjob3.gotoCoordinatesAccurate(target.x, target.y, target.z);
    }
  }

  if ($.racer1_bankjob3.isInWater() && !$.racer1_bankjob3.isOnScreen()) {
    carPos = $.racer1_bankjob3.getCoordinates();
    node = Path.GetClosestCarNode(carPos.x, carPos.y, carPos.z);
    if (!World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 4.0, 4.0, 4.0) && !Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 3.0)) {
      $.racer1_bankjob3.setCoordinates(node.nodeX, node.nodeY, node.nodeZ);
      $.racer1_bankjob3.turnToFaceCoord(target.x, target.y);
    }
  }
}

/** Run the 18-checkpoint Vice Point street race against Hilary. */
async function runStreetRace(): Promise<void> {
  let cp: Vec3, nextCp: Vec3;

  $.blip_racer1_bankjob3 = Blip.AddForCarOld($.racer1_bankjob3, BlipColor.Red, BlipDisplay.MarkerOnly);
  StuckCarCheck.Add($.racer1_bankjob3, 0.1, 1000);

  cp = RACE_CHECKPOINTS[0];
  nextCp = RACE_CHECKPOINTS[1];
  $.blip_chase_bankjob3 = Blip.AddForCoord(cp.x, cp.y, cp.z);
  $.second_blip_chase_bankjob3 = Blip.AddForCoordOld(nextCp.x, nextCp.y, nextCp.z, BlipColor.Magenta, BlipDisplay.BlipOnly);
  $.second_blip_chase_bankjob3.changeScale(2);
  $.second_blip_chase_bankjob3.dim(true);
  $.racer1_bankjob3.gotoCoordinates(cp.x, cp.y, cp.z);

  Hud.DisplayTimerWithString($.$id.race_timer_bankjob3, TimerDirection.Up, 'R_TIME');

  while ($.player1_cpcounter_bankjob3 < RACE_CHECKPOINTS.length) {
    await asyncWait(0);
    tickPoliceRadio();
    $.position_bankjob3 = 0;

    cp = RACE_CHECKPOINTS[$.player1_cpcounter_bankjob3];
    if ($.player1.locateInCar3D(cp.x, cp.y, cp.z, 6.0, 6.0, 6.0, false) && !$.player1.isInAnyBoat() && !$.player1.isInFlyingVehicle()) {
      $.player1_cpcounter_bankjob3++;
      $.gosub_cpcounter_bankjob3 = $.player1_cpcounter_bankjob3;
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      $.blip_chase_bankjob3.remove();
      $.second_blip_chase_bankjob3.remove();
      if ($.player1_cpcounter_bankjob3 === RACE_CHECKPOINTS.length) {
        break;
      }
      cp = RACE_CHECKPOINTS[$.player1_cpcounter_bankjob3];
      $.blip_chase_bankjob3 = Blip.AddForCoord(cp.x, cp.y, cp.z);
      if ($.player1_cpcounter_bankjob3 < 17) {
        nextCp = RACE_CHECKPOINTS[$.player1_cpcounter_bankjob3 + 1];
        $.second_blip_chase_bankjob3 = Blip.AddForCoordOld(nextCp.x, nextCp.y, nextCp.z, BlipColor.Magenta, BlipDisplay.BlipOnly);
        $.second_blip_chase_bankjob3.dim(true);
        $.second_blip_chase_bankjob3.changeScale(2);
      }
    }

    tickHilaryAI();

    Text.Print($.position_bankjob3 === 0 ? 'FIRST' : 'SECOND', 100, TextStyle.Middle);
    if ($.player1_cpcounter_bankjob3 === 17) {
      Fx.DrawCorona(cp.x, cp.y, cp.z, 5.5, CoronaType.Circle, FlareType.None, 255, 0, 0);
    } else {
      Fx.DrawCorona(cp.x, cp.y, cp.z, 5.5, CoronaType.Circle, FlareType.None, 255, 137, 205);
    }
  }

  Hud.ClearTimer($.$id.race_timer_bankjob3);
}

/** Play the post-race cutscene outside Malibu and award fastest-time stats. */
async function playFinishCutsceneAndPass(): Promise<void> {
  $.player1.clearWantedLevel();
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  if ($.player1.isInAnyCar()) {
    $.player1.applyBrakesToCar(true);
    $.player_car_bank3 = $.player1.storeCarIsIn();
  }

  Camera.SetFadingColor(1, 1, 1);
  Camera.DoFade(1500, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (Car.IsDead($.racer1_bankjob3) || Car.IsDead($.player_car_bank3)) {
      if (Car.IsDead($.racer1_bankjob3)) {
        Text.PrintNow('BJM3_2', 5000, TextStyle.Middle);
      }
      return FAIL('mission_failed');
    }
  }

  setFixedCamera({ x: 515.93, y: -82.24, z: 12.87 }, { x: 515.92, y: -81.38, z: 12.55 }, SwitchType.JumpCut);
  World.ClearArea(513.7, -74.3, 9.58, 4.0, true);
  World.ClearAreaOfCars(528.63, 64.64, 8.0, 376.19, -320.62, 16.0);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);

  $.player_car_bank3.setCoordinates(513.7, -74.3, 9.58);
  $.player_car_bank3.setHeading(180.0);
  $.racer1_bankjob3.setCoordinates(517.19, -74.3, 9.58);
  $.racer1_bankjob3.setHeading(180.0);
  $.blip_racer1_bankjob3.remove();
  $.racer1_bankjob3.setCruiseSpeed(0.0);
  $.racer1_bankjob3.setIdle();

  await loadMissionAudio(1, 'BNK3_1');
  Camera.SetFadingColor(1, 1, 1);
  Camera.DoFade(1500, 1);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (Car.IsDead($.racer1_bankjob3) || Car.IsDead($.player_car_bank3)) {
      return FAIL('mission_failed');
    }
  }

  if (!Char.IsDead($.driver_bankjob3)) {
    $.player1.lookAtCharAlways($.driver_bankjob3);
    $.driver_bankjob3.lookAtPlayerAlways($.player1);
  } else {
    Text.PrintNow('BJM3_2', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }

  Audio.PlayMissionAudio(1);
  Text.PrintNow('BNK3_1', 6000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished(1)) {
    await asyncWait(0);
    if (Char.IsDead($.driver_bankjob3) || Car.IsDead($.player_car_bank3)) {
      return FAIL('mission_failed');
    }
  }
  clearMissionAudio(1);
  Text.ClearThisPrint('BNK3_1');

  if (!Char.IsDead($.driver_bankjob3)) {
    $.player1.stopLooking();
    $.driver_bankjob3.stopLooking();
  }
  if (!Car.IsDead($.racer1_bankjob3)) {
    StuckCarCheck.Remove($.racer1_bankjob3);
    $.racer1_bankjob3.setCruiseSpeed(30.0);
    $.racer1_bankjob3.gotoCoordinates(478.26, -129.32, 9.01);
  }

  TIMERA = 0;
  while ($.driver_bankjob3.isOnScreen() && TIMERA < 3000) {
    await asyncWait(0);
    if (Char.IsDead($.driver_bankjob3) || Car.IsDead($.player_car_bank3)) {
      return FAIL('mission_failed');
    }
  }

  $.racer1_bankjob3.setIdle();
  $.driver_bankjob3.delete();
  $.racer1_bankjob3.delete();
  if (Car.IsDead($.player_car_bank3)) {
    return FAIL('mission_failed');
  }
  $.player1.applyBrakesToCar(false);

  Hud.SwitchWidescreen(false);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  $.player1.setControl(true);
  Camera.RestoreJumpcut();

  $.flag_bankjob_mission3_passed = 1;
  Stat.RegisterMissionPassed('BANK_3');
  Stat.PlayerMadeProgress(1);
  Audio.PlayMissionPassedTune(1);
  $.player1.clearWantedLevel();

  $.race_timer_seconds_bankjob3 = $.race_timer_bankjob3 / 1000;
  Stat.RegisterFastestTime(1, $.race_timer_seconds_bankjob3);
  $.race_timer_mins_bankjob3 = $.race_timer_seconds_bankjob3 / 60;
  $.race_timer_seconds2_bankjob3 = $.race_timer_mins_bankjob3 * 60;
  $.race_timer_seconds_bankjob3 -= $.race_timer_seconds2_bankjob3;

  $.player1.addScore(3000);
  Text.PrintWithNumberBig('M_PASS', 3000, 5000, TextStyle.Middle);
  Text.PrintWith2NumbersNow(
    $.race_timer_seconds_bankjob3 >= 10 ? 'RACETM' : 'RACETM2',
    $.race_timer_mins_bankjob3,
    $.race_timer_seconds_bankjob3,
    5000,
    TextStyle.Middle
  );
}

async function body(): Promise<void> {
  Stat.RegisterMissionGiven();
  ONMISSION = 1;
  $.flag_player_in_malibu = 0;
  $.gosub_cpcounter_bankjob3 = 0;
  $.player1_cpcounter_bankjob3 = 0;
  $.racer1_cpcounter_bankjob3 = 0;
  $.racer1_locate_size_bankjob3 = 7.0;
  $.flag_had_cops_message_bankjob3 = 0;
  $.flag_load_audio_bankjob3 = 0;
  $.flag_car_rev_cleared_bankjob3 = 0;
  $.flag_had_car_message_bank3 = 0;
  $.race_timer_bankjob3 = 0;
  $.flag_car_line_dist_bankjob3 = 0;
  await asyncWait(0);

  Text.LoadMissionText('BANKJ3');
  Shortcut.SetDropoffPointForMission(512.591, -74.9, 9.573, 189.24);

  await playMalibuAndHilaryCutscenes();
  await setupStartingGrid();
  await playCountdown();
  await runStreetRace();
  await playFinishCutsceneAndPass();
}

function cleanup(): void {
  $.driver_bankjob3?.removeElegantly();
  if (!Car.IsDead($.racer1_bankjob3)) {
    $.racer1_bankjob3.setProofs(false, false, false, false, false);
    $.racer1_bankjob3.setWatertight(false);
    $.racer1_bankjob3.setStrong(false);
    $.racer1_bankjob3.setUpsidedownNotDamaged(false);
  }
  Path.SwitchRoadsOn(439.691, -319.016, 8.0, 533.378, 139.155, 14.0);
  Path.SwitchRoadsOn(444.9, -203.82, 8.0, 572.14, 133.77, 20.0);
  World.SetCarDensityMultiplier(1.0);
  ONMISSION = 0;
  unloadSpecialChars(3);
  releaseModels(SABRETUR, SENTINEL);
  $.blip_racer1_bankjob3?.remove();
  $.blip_chase_bankjob3?.remove();
  $.second_blip_chase_bankjob3?.remove();
  Hud.ClearTimer($.$id.race_timer_bankjob3);
  $.timer_mobile_start = Clock.GetGameTimer();
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in assets/bankj3.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    Text.ClearThisPrint('FIRST');
    Text.ClearThisPrint('SECOND');
    Text.PrintBig('M_FAIL', 5000, TextStyle.Middle);
    if (!Car.IsDead($.racer1_bankjob3)) {
      $.racer1_bankjob3.setCruiseSpeed(0.0);
      $.racer1_bankjob3.setIdle();
    }
  } finally {
    cleanup();
  }
}
