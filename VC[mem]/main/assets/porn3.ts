import {
  AnimGroup,
  Button,
  CarLock,
  CounterDisplay,
  DrivingMode,
  PadId,
  PedStat,
  PedType,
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
  setFixedCamera,
  unloadSpecialChars,
  type Vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface PatrolLookoutSpec {
  pos: Vec3;
  routeId: number;
  waypoints: Vec3[];
}

interface HotelRelocationSpec {
  pos: Vec3;
  heading: number;
}

interface FbiGuardSpec {
  pos: Vec3;
  heading: number;
}

interface FbiCarSpec {
  pos: Vec3;
  heading: number;
}

const PATROL_LOOKOUTS: PatrolLookoutSpec[] = [
  { pos: { x: 458.8, y: 18.1, z: 32.0 }, routeId: 1, waypoints: [{ x: 458.8, y: 18.1, z: 32.0 }, { x: 472.0, y: 18.1, z: 32.0 }, { x: 458.8, y: 18.1, z: 32.0 }] },
  { pos: { x: 458.4, y: 42.9, z: 32.0 }, routeId: 2, waypoints: [{ x: 458.4, y: 42.9, z: 32.0 }, { x: 472.0, y: 42.9, z: 32.0 }, { x: 458.4, y: 42.9, z: 32.0 }] },
  { pos: { x: 455.0, y: 37.6, z: 33.8 }, routeId: 3, waypoints: [{ x: 455.0, y: 37.6, z: 33.8 }, { x: 455.0, y: 23.8, z: 33.8 }, { x: 455.0, y: 37.6, z: 33.8 }] },
];

const HOTEL_RELOCATIONS: HotelRelocationSpec[] = [
  { pos: { x: 562.4, y: 29.6, z: 16.7 }, heading: 271.4 },
  { pos: { x: 561.7, y: 27.4, z: 16.7 }, heading: 302.4 },
  { pos: { x: 574.2, y: 24.2, z: 11.7 }, heading: 89.0 },
  { pos: { x: 574.8, y: 26.3, z: 11.7 }, heading: 107.0 },
];

const STUDIO_FBI_GUARDS: FbiGuardSpec[] = [
  { pos: { x: 14.3, y: 966.0, z: 9.9 }, heading: 327.1 },
  { pos: { x: 13.2, y: 960.4, z: 9.9 }, heading: 191.9 },
  { pos: { x: 10.1, y: 965.7, z: 9.9 }, heading: 121.8 },
  { pos: { x: -6.9, y: 883.8, z: 9.7 }, heading: 254.8 },
  { pos: { x: -12.6, y: 877.7, z: 9.8 }, heading: 222.4 },
];

const STUDIO_FBI_CARS: FbiCarSpec[] = [
  { pos: { x: 15.5, y: 962.7, z: 10.0 }, heading: 352.8 },
  { pos: { x: -5.8, y: 887.2, z: 9.8 }, heading: 187.0 },
  { pos: { x: -8.5, y: 880.2, z: 9.8 }, heading: 311.2 },
];

const CAM_HELP_GXT: string[][] = [
  ['POR3_08', 'POR3_08', 'POR3_08', 'POR3_09'],
  ['POR3_10', 'POR3_10', 'POR3_11', 'POR3_10'],
  ['POR3_12', 'POR3_12', 'POR3_13', 'POR3_14'],
];

/** Load and play a mission audio clip with subtitle, then clear both. */
async function playDialogueLine(slot: number, clip: string, gxt: string, speaker?: Char): Promise<void> {
  await loadMissionAudio(slot, clip);
  Text.PrintNow(gxt, 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && (!speaker || !Char.IsDead(speaker))) {
    await asyncWait(0);
  }
  clearMissionAudio(slot);
  Text.ClearThisPrint(gxt);
}

/** Play the Film Studio intro cutscene (porn_3) and spawn initial mission actors. */
async function playStudioIntroCutscene(): Promise<void> {
  let i: number, j: number, spec: PatrolLookoutSpec, ped: Char;

  await runCutscene({
    name: 'porn_3',
    offset: { x: -69.128, y: 920.965, z: 9.764 },
    sceneLoadPos: { x: -86.0, y: 929.0, z: 9.764 },
    playerPos: { x: -66.0, y: 933.04, z: 10.2, heading: 275.6 },
    fadeInMs: 1500,
    fadeOutMs: 1500,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSdirec', anim: 'CSdirec' },
      { slot: 3, specialId: SPECIAL03, model: 'CSCandy', anim: 'CSCandy' },
      { slot: 4, specialId: SPECIAL04, model: 'mporna', anim: 'mporna' },
      { slot: 5, specialId: SPECIAL05, model: 'cmraman', anim: 'cmraman' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'cs_cam', anim: 'cs_cam' },
      { cutObjId: CUTOBJ02, model: 'drchair', anim: 'drchair' },
    ],
    lines: [
      { time: 5363, key: 'POR3_A' },
      { time: 7267, key: 'POR3_B' },
      { time: 8405, key: 'POR3_C' },
      { time: 11940, key: 'POR3_D' },
      { time: 17623, key: 'POR3_E' },
      { time: 20572, key: 'POR3_F' },
      { time: 23405, key: 'POR3_G' },
      { time: 25472, key: 'POR3_I' },
      { time: 29817, key: 'POR3_J' },
      { time: 35410, key: 'POR3_K' },
      { time: 38788, key: 'POR3_L' },
      { time: 44773, key: 'POR3_M' },
      { time: 47875, key: 'POR3_N' },
      { time: 50039, key: 'POR3_O' },
      { time: 53487, key: 'POR3_P' },
      { time: 62879, key: 'POR3_Q' },
      { time: 64505, key: 'POR3_R' },
      { time: 66734, key: 'POR3_S' },
      { time: 69061, key: 'POR3_T' },
      { time: 72018, key: 'POR3_U' },
      { time: 74686, key: 'POR3_V' },
      { time: 76802, key: 'POR3_X' },
    ],
    endTime: 78976,
  });

  World.SetCarDensityMultiplier(0.75);
  World.SetPedDensityMultiplier(1.0);
  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Streaming.LoadScene(-67.0, 939.297, 10.94);
  Camera.SetBehindPlayer();
  $.player1.setMood(PlayerMood.Calm, 60000);

  await loadSpecialChars([
    [1, 'IGCandy'],
    [2, 'IGalscb'],
  ]);
  Streaming.LoadAllModelsNow();
  await loadModels(HMYRI, 46, fbi, GDa, uzi, SPARROW, STRETCH, RANCHER, m4);

  $.middle_sexpad_doors.delete();
  $.middle_sexpad_doors_open2 = ScriptObject.CreateNoOffset(spad_dr_open2, 461.961, 31.436, 31.24);
  $.middle_sexpad_doors_open2.dontRemove();

  $.photobuilding_closed.delete();
  $.photobuilding_open = ScriptObject.CreateNoOffset(ph_build_dr_open, 569.33, 52.737, 14.616);
  $.photobuilding_open.dontRemove();
  $.photobuilding_open.rotate(350.0, 350.0, false);

  Path.SwitchPedRoadsOff(479.9, -1.4, 11.0, 450.3, 59.5, 40.0);

  $.player1.giveWeapon(WeaponType.Camera, 12);
  $.camera_film = 12;

  $.slut = Char.Create(PedType.CivFemale, SPECIAL01, -40.4, 945.0, 9.9);
  $.slut.setAsPlayerFriend($.player1, true);
  $.slut.setAnimGroup(AnimGroup.SexyWoman);
  $.slut.clearThreatSearch();
  $.slut.setHeading(296.8);
  $.slut.setOnlyDamagedByPlayer(true);
  $.slut.setObjGotoCoordOnFoot(9.2, 964.4);
  $.slut_blip = Blip.AddForChar($.slut);
  $.slut.setNeverTargeted(true);

  $.stretch_limo = Car.Create(STRETCH, 18.8, 961.6, 10.6);
  $.stretch_limo.setHeading(360.1);
  $.stretch_limo.changeColor(34, 34);
  $.stretch_limo.setDrivingStyle(DrivingMode.AvoidCars);
  $.limo_driver = Char.CreateInsideCar($.stretch_limo, PedType.CivMale, HMYRI);
  $.stretch_limo.lockDoors(CarLock.LockoutPlayerOnly);
  $.stretch_limo.setIdle();
  $.stretch_limo.setOnlyDamagedByPlayer(true);

  $.fake_heli = Car.Create(SPARROW, -61.7, 1019.0, 9.9);
  $.fake_heli.setHeading(356.2);
  $.fake_heli_blip = Blip.AddForCar($.fake_heli);

  Camera.DoFade(1500, 1);

  $.congressman = Char.Create(PedType.CivMale, SPECIAL02, 471.3, 27.0, 29.6);
  $.congressman.clearThreatSearch();
  $.congressman.setStayInSamePlace(true);
  $.congressman.setHeading(90.5);

  $.lookoutleader = Char.Create(PedType.CivMale, fbi, 477.6, 30.1, 29.9);
  $.lookoutleader.setHeading(286.6);
  $.lookoutleader.giveWeapon(WeaponType.Uzi, 30000);
  $.lookoutleader.clearThreatSearch();
  $.lookoutleader.setPersonality(PedStat.ToughGuy);
  $.lookoutleader.setHeedThreats(true);
  $.lookoutleader.setStayInSamePlace(true);
  $.lookoutleader.setOnlyDamagedByPlayer(true);

  for (i = 0; i < PATROL_LOOKOUTS.length; i++) {
    spec = PATROL_LOOKOUTS[i];
    ped = Char.Create(PedType.CivMale, fbi, spec.pos.x, spec.pos.y, spec.pos.z);
    ped.giveWeapon(WeaponType.Uzi, 30000);
    ped.clearThreatSearch();
    ped.setPersonality(PedStat.ToughGuy);
    ped.setHeedThreats(true);
    for (j = 0; j < spec.waypoints.length; j++) {
      Path.AddRoutePoint(spec.routeId, spec.waypoints[j].x, spec.waypoints[j].y, spec.waypoints[j].z);
    }
    ped.setObjFollowRoute(spec.routeId, 3);
    ped.setOnlyDamagedByPlayer(true);
    if (i === 0) {
      $.lookout_1 = ped;
    } else if (i === 1) {
      $.lookout_2 = ped;
    } else {
      $.lookout_3 = ped;
    }
  }

  $.doorman_1 = Char.Create(PedType.CivMale, GDa, 474.9, 31.9, 11.0);
  $.doorman_1.setHeading(269.6);
  $.doorman_1.giveWeapon(WeaponType.Uzi, 30000);
  $.doorman_1.clearThreatSearch();
  $.doorman_1.setPersonality(PedStat.ToughGuy);
  $.doorman_1.setHeedThreats(true);
  $.doorman_1.setStayInSamePlace(true);
  $.doorman_1.setOnlyDamagedByPlayer(true);

  $.doorman_2 = Char.Create(PedType.CivMale, GDa, 474.9, 28.9, 11.0);
  $.doorman_2.setHeading(269.6);
  $.doorman_2.giveWeapon(WeaponType.Uzi, 30000);
  $.doorman_2.clearThreatSearch();
  $.doorman_2.setPersonality(PedStat.ToughGuy);
  $.doorman_2.setHeedThreats(true);
  $.doorman_2.setStayInSamePlace(true);
  $.doorman_2.setOnlyDamagedByPlayer(true);

  TIMERA = 0;
  $.controlmode = Pad.GetControllerMode();
}

/** Swap the WK Chariot hotel sign LOD when climbing to/from the sniper vantage point. */
function tickHotelSignSwap(): void {
  if ($.hotel_california_flag === 0 && $.player1.locateAnyMeans3D(563.4, 26.8, 47.6, 7.0, 7.0, 7.0, false)) {
    if (!$.player1.isDead()) {
      World.SwapNearestBuildingModel(568.54, -4.801, 13.264, 80.0, od_chariot, od_wtsign);
      World.SwapNearestBuildingModel(568.54, -4.801, 13.264, 80.0, lodchariot, lodd_buildnew);
    }
    $.hotel_california_flag = 1;
  } else if ($.hotel_california_flag === 1 && $.player1.locateAnyMeans3D(561.9, 26.4, 18.1, 7.0, 7.0, 7.0, false)) {
    if (!$.player1.isDead()) {
      World.SwapNearestBuildingModel(568.54, -4.801, 13.264, 80.0, od_wtsign, od_chariot);
      World.SwapNearestBuildingModel(568.54, -4.801, 13.264, 80.0, lodd_buildnew, lodchariot);
    }
    $.hotel_california_flag = 0;
  }
}

/** Check camera film remaining and play shutter audio on shot. */
async function tickCameraAudioAndFilm(): Promise<void> {
  $.camera_film = $.player1.getAmmoInWeapon(WeaponType.Camera);
  if ($.camera_film === 0) {
    $.deadslut = 4;
  }

  if (
    TIMERB > 280 &&
    $.cam_audio1 === 1 &&
    $.cam_audio2 === 1 &&
    $.player1.isCurrentWeapon(WeaponType.Camera) &&
    Pad.IsButtonPressed(PadId.Pad1, Button.RightShoulder1) &&
    Pad.IsButtonPressed(PadId.Pad1, Button.Start)
  ) {
    Audio.PlayMissionAudio(1);
    $.cam_audio1 = 0;
    Audio.PlayMissionAudio(2);
    $.cam_audio2 = 0;
    TIMERB = 0;
    if ($.deadslut === 4) {
      while (!Audio.HasMissionAudioFinished(1) || !Audio.HasMissionAudioFinished(2)) {
        await asyncWait(0);
      }
    }
  }

  if ($.cam_audio1 === 0) {
    await loadMissionAudio(1, 'caml');
    $.cam_audio1 = 1;
  }
  if ($.cam_audio2 === 0) {
    await loadMissionAudio(2, 'camr');
    $.cam_audio2 = 1;
  }
}

/** Fail if Candy, Congressman Shrub, or any protection guard is killed/alerted. */
function checkGuardsAndHealth(): void {
  let guards: Char[], i: number;

  if (Char.IsDead($.slut)) {
    $.deadslut = 1;
  }
  if (Char.IsDead($.congressman)) {
    $.deadslut = 2;
  }
  guards = [$.doorman_1, $.doorman_2, $.lookoutleader, $.lookout_1, $.lookout_2, $.lookout_3];
  for (i = 0; i < guards.length; i++) {
    if (Char.IsDead(guards[i])) {
      $.deadslut = 3;
    }
  }

  if ($.player1.isInArea3D(477.3, 14.8, 29.4, 448.6, 45.5, 38.2, false)) {
    for (i = 0; i < guards.length; i++) {
      if (!Char.IsDead(guards[i])) {
        guards[i].setObjKillPlayerAnyMeans($.player1);
      }
    }
    $.deadslut = 3;
  }

  if ($.deadslut === 1) {
    Text.PrintNow('POR1_03', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
  if ($.deadslut === 2) {
    Text.PrintNow('POR3_02', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
  if ($.deadslut === 3) {
    Text.PrintNow('POR3_03', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
  if ($.deadslut === 4) {
    Text.PrintNow('POR3_19', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
}

/** Follow Candy's Stretch limo from the studio to Congressman Shrub's hotel. */
async function followLimoToHotel(): Promise<void> {
  while (true) {
    await asyncWait(0);

    if ($.help_cam < 3) {
      if (TIMERA < 7000) {
        if ($.help_cam_msg === 0) {
          Text.PrintHelp(CAM_HELP_GXT[$.help_cam][$.controlmode] ?? CAM_HELP_GXT[$.help_cam][0]);
          $.help_cam_msg = 1;
        }
      } else {
        $.controlmode = Pad.GetControllerMode();
        $.help_cam++;
        TIMERA = 0;
        $.help_cam_msg = 0;
      }
    } else if ($.help_cam === 3 && TIMERA > 1000) {
      Text.PrintNow('POR3_01', 7000, TextStyle.Middle);
      Text.Print('POR3_20', 5000, TextStyle.Middle);
      $.help_cam = 4;
    }

    if (Car.IsDead($.fake_heli) || $.player1.isInAnyCar()) {
      $.fake_heli_blip.remove();
      Text.ClearThisPrint('POR3_20');
    }

    if (Char.IsDead($.slut)) {
      Text.PrintNow('POR1_03', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if (Car.IsDead($.stretch_limo) || Char.IsDead($.limo_driver)) {
      Text.PrintNow('POR3_15', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }

    if ($.slut_in_car === 0) {
      if ($.slut.isInCar($.stretch_limo)) {
        $.slut.warpFromCarToCoord(-862.0, -607.4, 11.1);
        $.slut.delete();
        $.slut = Char.CreateAsPassenger($.stretch_limo, PedType.CivFemale, SPECIAL01, 2);
        $.slut.setAsPlayerFriend($.player1, true);
        $.slut.setAnimGroup(AnimGroup.SexyWoman);
        $.slut.clearThreatSearch();
        $.slut.setOnlyDamagedByPlayer(true);
        $.stretch_limo.gotoCoordinates(485.9, 31.3, 10.7);
        $.stretch_limo.setCruiseSpeed(20.0);
        $.slut_blip.remove();
        $.slut_blip = Blip.AddForChar($.slut);
        TIMERA = 0;
        $.slut_in_car = 1;
      } else if ($.slut.locateOnFoot2D(9.2, 964.4, 1.0, 1.0, false)) {
        $.slut.setObjEnterCarAsPassenger($.stretch_limo);
        $.slut.setRunning(true);
      }
    } else {
      if (!$.stretch_limo.isOnScreen() && !$.player1.locateAnyMeansCar2D($.stretch_limo, 170.0, 170.0, false)) {
        Text.PrintNow('POR3_21', 5000, TextStyle.Middle);
        return FAIL('mission_failed');
      }
      if ($.stretch_limo.locate2D(485.9, 31.3, 15.0, 15.0, false)) {
        return;
      }
    }

    checkGuardsAndHealth();
    tickHotelSignSwap();
    await tickCameraAudioAndFilm();
    checkGuardsAndHealth();
  }
}

/** Play the cutscene of Candy arriving and meeting Congressman Shrub on the balcony. */
async function playBalconyMeetingCutscene(): Promise<void> {
  let pos: Vec3;

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  if (!Car.IsDead($.stretch_limo)) {
    $.stretch_limo.setCoordinates(485.9, 31.3, 9.8);
    $.stretch_limo.setHeading(196.8);
  }
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.cam_audio1 = 0;
  $.cam_audio2 = 0;

  if (!Car.IsDead($.fake_heli) && $.player1.isInCar($.fake_heli)) {
    $.fake_heli.freezePosition(true);
  }

  Streaming.LoadScene(478.4, 30.4, 11.0);
  World.ClearAreaOfCars(487.5, 24.2, 0.0, 479.3, 36.11, 15.0);
  Camera.DoFade(500, 1);
  setFixedCamera({ x: 473.99, y: 27.96, z: 13.03 }, { x: 484.0, y: 31.4, z: 10.1 }, SwitchType.JumpCut);
  await asyncWait(500);

  if (!Char.IsDead($.slut) && !Car.IsDead($.stretch_limo)) {
    $.slut.setObjLeaveCar($.stretch_limo);
  }
  while (!Car.IsDead($.stretch_limo) && $.stretch_limo.getNumberOfPassengers() !== 0) {
    await asyncWait(0);
  }

  if (!Char.IsDead($.slut)) {
    if (!Car.IsDead($.stretch_limo)) {
      $.stretch_limo.gotoCoordinates(479.0, -174.4, 9.0);
      $.stretch_limo.setCruiseSpeed(20.0);
    }
    $.slut.setRunning(false);
    $.slut.setObjGotoCoordOnFoot(475.9, 30.2);
    TIMERA = 0;
    while (!$.slut.locateAnyMeans2D(475.9, 30.2, 1.0, 1.0, false) && TIMERA <= 7000) {
      await asyncWait(0);
    }
    $.slut.setObjWaitOnFoot();
  }

  $.slut.setCoordinates(457.6, 30.6, 30.1);
  $.slut.setHeading(270.0);
  setFixedCamera({ x: 471.75, y: 25.95, z: 30.53 }, { x: 429.69, y: 57.30, z: 24.51 }, SwitchType.JumpCut);

  TIMERA = 0;
  while (TIMERA <= 12000) {
    await asyncWait(0);
    if (Char.IsDead($.slut) || Char.IsDead($.congressman)) {
      continue;
    }
    if ($.where_candy === 0) {
      if ($.slut.locateAnyMeans2D(463.8, 31.4, 1.0, 1.0, false)) {
        $.slut.setObjWalkToChar($.congressman);
        await playDialogueLine(1, 'PRN1_12', 'POR1_19', $.slut);
        $.where_candy = 1;
      } else {
        $.slut.setObjGotoCoordOnFoot(463.8, 31.4);
      }
    } else if ($.where_candy === 1) {
      if ($.slut.locateAnyMeansChar2D($.congressman, 2.0, 2.0, false)) {
        $.slut.setObjWaitOnFoot();
        break;
      }
      $.slut.setObjWalkToChar($.congressman);
    }
  }

  if (!Char.IsDead($.congressman)) {
    $.congressman.setWaitState(WaitState.PlayAnimChat, 10000);
  }
  await playDialogueLine(1, 'PORN3_1', 'POR3_04', $.congressman);
  if (!Char.IsDead($.congressman)) {
    $.congressman.setWaitState(WaitState.False, 10);
  }

  if (!Char.IsDead($.slut)) {
    $.slut.setWaitState(WaitState.PlayAnimChat, 10000);
  }
  await playDialogueLine(2, 'PORN3_2', 'POR3_05', $.slut);
  if (!Char.IsDead($.slut)) {
    $.slut.setWaitState(WaitState.False, 10);
  }

  await asyncWait(1000);
  if ($.cam_audio1 === 0) {
    await loadMissionAudio(1, 'caml');
    $.cam_audio1 = 1;
  }
  if ($.cam_audio2 === 0) {
    await loadMissionAudio(2, 'camr');
    $.cam_audio2 = 1;
  }

  pos = $.player1.getCoordinates();
  Streaming.LoadScene(pos.x, pos.y, pos.z);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  if (!Car.IsDead($.fake_heli) && $.player1.isInCar($.fake_heli)) {
    $.fake_heli.freezePosition(false);
  }
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.DoFade(500, 1);

  if (!Char.IsDead($.congressman)) {
    $.congressman.setCoordinates(463.3, 31.7, 29.9);
    $.congressman.setHeading(245.8);
    if (!Char.IsDead($.slut)) {
      $.slut.setCoordinates(463.9, 30.3, 29.9);
      $.slut.setHeading(44.8);
    }
  }
  $.congressman.setObjNoObj();
  $.slut.setObjNoObj();
  Game.SetCharsChatting($.congressman, $.slut, 86400000);

  $.pic_blip = Blip.AddForCoord(559.0, 17.6, 51.7);
  Text.PrintNow('POR3_16', 7000, TextStyle.Middle);
  Text.Print('POR3_22', 7000, TextStyle.Middle);
  Text.Print('POR3_23', 7000, TextStyle.Middle);
  Hud.DisplayCounterWithString($.$id.pictures_taken, CounterDisplay.Number, 'POR3_24');
  World.SetCarDensityMultiplier(1.0);
}

/** Position a doorman or lookout inside the WK Chariot hotel to ambush the player. */
function deployHotelGuard(ped: Char, pos: Vec3, heading: number): void {
  if (Char.IsDead(ped)) {
    return;
  }
  ped.setStayInSamePlace(true);
  ped.setCoordinates(pos.x, pos.y, pos.z);
  ped.setHeading(heading);
  ped.setThreatSearch(1);
  ped.setObjKillPlayerOnFoot($.player1);
  ped.setAccuracy(90);
  ped.setHealth(150);
}

/** Take 3 blackmail photographs of Congressman Shrub from across the street. */
async function runPhotoStage(): Promise<void> {
  while (true) {
    await asyncWait(0);
    if (!Char.IsDead($.congressman)) {
      if ($.congressman.hasBeenPhotographed()) {
        Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
        $.pictures_taken++;
      }
      if ($.pictures_taken > 2) {
        Hud.ClearCounter($.$id.pictures_taken);
        deployHotelGuard($.doorman_1, { x: 571.4, y: 49.3, z: 13.3 }, 185.6);
        deployHotelGuard($.doorman_2, { x: 569.9, y: 49.0, z: 13.3 }, 185.6);
        if ($.speech_played_porn3 === 0) {
          $.cam_audio1 = 0;
          await playDialogueLine(1, 'PORN3_3', 'POR3_06', $.slut);
          await loadMissionAudio(1, 'caml');
          $.cam_audio1 = 1;
          $.pic_blip.remove();
          $.speech_played_porn3 = 1;
        }
        $.slut_blip.remove();
        $.porn_studio = Blip.AddForCoord(-52.5, 941.9, 9.9);
        $.player1.alterWantedLevelNoDrop(5);
        Text.PrintNow('POR3_17', 7000, TextStyle.Middle);
        $.where_candy = 0;
        return;
      }
    }

    checkGuardsAndHealth();
    await tickCameraAudioAndFilm();
    checkGuardsAndHealth();
    tickHotelSignSwap();
  }
}

/** Escape back to InterGlobal Films past FBI roadblocks. */
async function runEscapeToStudio(): Promise<void> {
  let i: number, agent: Char, car: Car;

  while (true) {
    await asyncWait(0);

    if ($.player1.locateAnyMeans3D(-52.5, 941.9, 9.9, 5.0, 5.0, 5.0, true)) {
      return;
    }

    if ($.porn_fbi_created === 0 && $.player1.isInZone('PORNI')) {
      $.lookoutleader.markAsNoLongerNeeded();
      $.lookout_1.markAsNoLongerNeeded();
      $.lookout_2.markAsNoLongerNeeded();
      $.lookout_3.markAsNoLongerNeeded();
      $.doorman_1.markAsNoLongerNeeded();
      $.doorman_2.markAsNoLongerNeeded();

      for (i = 0; i < STUDIO_FBI_GUARDS.length; i++) {
        agent = Char.Create(
          PedType.CivMale,
          fbi,
          STUDIO_FBI_GUARDS[i].pos.x,
          STUDIO_FBI_GUARDS[i].pos.y,
          STUDIO_FBI_GUARDS[i].pos.z
        );
        agent.setHeading(STUDIO_FBI_GUARDS[i].heading);
        agent.giveWeapon(WeaponType.M4, 30000);
        agent.clearThreatSearch();
        agent.setPersonality(PedStat.ToughGuy);
        agent.setHeedThreats(true);
        agent.setStayInSamePlace(true);
        agent.setThreatSearch(1);
        agent.setObjKillPlayerOnFoot($.player1);
        agent.setAccuracy(90);
        agent.setHealth(150);
      }
      for (i = 0; i < STUDIO_FBI_CARS.length; i++) {
        car = Car.Create(RANCHER, STUDIO_FBI_CARS[i].pos.x, STUDIO_FBI_CARS[i].pos.y, STUDIO_FBI_CARS[i].pos.z);
        car.setHeading(STUDIO_FBI_CARS[i].heading);
      }
      $.porn_fbi_created = 1;
    }

    if (!Char.IsDead($.lookoutleader)) {
      if ($.lookoutleader_moved === 0 && !$.lookoutleader.isOnScreen()) {
        deployHotelGuard($.lookoutleader, HOTEL_RELOCATIONS[0].pos, HOTEL_RELOCATIONS[0].heading);
        $.lookoutleader_moved = 1;
      } else if ($.lookoutleader_moved === 1 && $.lookoutleader.isOnScreen() && $.speech_played_porn3 === 1) {
        $.cam_audio1 = 0;
        await playDialogueLine(1, 'PORN3_4', 'POR3_07', $.lookoutleader);
        await loadMissionAudio(1, 'caml');
        $.cam_audio1 = 1;
        $.speech_played_porn3 = 2;
      }
    }

    if (!Char.IsDead($.lookout_1) && $.lookout_1_moved === 0 && !$.lookout_1.isOnScreen()) {
      deployHotelGuard($.lookout_1, HOTEL_RELOCATIONS[1].pos, HOTEL_RELOCATIONS[1].heading);
      $.lookout_1_moved = 1;
    }
    if (!Char.IsDead($.lookout_2) && $.lookout_2_moved === 0 && !$.lookout_2.isOnScreen()) {
      deployHotelGuard($.lookout_2, HOTEL_RELOCATIONS[2].pos, HOTEL_RELOCATIONS[2].heading);
      $.lookout_2_moved = 1;
    }
    if (!Char.IsDead($.lookout_3) && $.lookout_3_moved === 0 && !$.lookout_3.isOnScreen()) {
      deployHotelGuard($.lookout_3, HOTEL_RELOCATIONS[3].pos, HOTEL_RELOCATIONS[3].heading);
      $.lookout_3_moved = 1;
    }

    if (!Char.IsDead($.slut)) {
      if ($.where_candy === 0) {
        if ($.slut.locateAnyMeans2D(463.8, 31.4, 1.0, 1.0, false)) {
          $.slut.setObjGotoCoordOnFoot(457.6, 30.6);
          $.where_candy = 1;
        } else {
          $.slut.setObjGotoCoordOnFoot(463.8, 31.4);
        }
      } else if ($.where_candy === 1 && $.slut.locateAnyMeans2D(457.6, 30.6, 1.0, 1.0, false)) {
        $.slut.delete();
        $.where_candy = 2;
      }
    }

    if (!Char.IsDead($.congressman)) {
      if ($.where_alex === 0) {
        if ($.congressman.locateAnyMeans2D(463.8, 31.4, 1.0, 1.0, false)) {
          $.congressman.setObjGotoCoordOnFoot(457.6, 30.6);
          $.where_alex = 1;
        } else {
          $.congressman.setObjGotoCoordOnFoot(463.8, 31.4);
        }
      } else if ($.where_alex === 1 && $.congressman.locateAnyMeans2D(457.6, 30.6, 1.0, 1.0, false)) {
        $.congressman.delete();
        $.where_alex = 2;
      }
    }

    tickHotelSignSwap();
    await tickCameraAudioAndFilm();

    if ($.where_candy !== 2 && Char.IsDead($.slut)) {
      Text.PrintNow('POR1_03', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if ($.where_alex !== 2 && Char.IsDead($.congressman)) {
      Text.PrintNow('POR3_02', 5000, TextStyle.Middle);
      $.player1.alterWantedLevelNoDrop(5);
      return FAIL('mission_failed');
    }
  }
}

async function body(): Promise<void> {
  Text.ClearThisPrint('M_FAIL');
  ONMISSION = 1;
  Stat.RegisterMissionGiven();
  await asyncWait(0);
  Text.LoadMissionText('PORN3');
  Shortcut.SetDropoffPointForMission(21.489, 966.28, 9.5, 172.7);

  $.locator_flag = 0;
  $.slut_in_car = 0;
  $.deadslut = 0;
  $.lookoutleader_moved = 0;
  $.lookout_1_moved = 0;
  $.lookout_2_moved = 0;
  $.lookout_3_moved = 0;
  $.candy_out_count = 0;
  $.hotel_california_flag = 0;
  $.speech_played_porn3 = 0;
  $.where_candy = 0;
  $.where_alex = 0;
  $.cam_audio1 = 0;
  $.cam_audio2 = 0;
  $.porn_fbi_created = 0;
  $.pictures_taken = 0;

  await playStudioIntroCutscene();
  await followLimoToHotel();
  await playBalconyMeetingCutscene();
  await runPhotoStage();
  await runEscapeToStudio();

  Text.ClearPrints();
  Text.PrintWithNumberBig('M_PASS', 4000, 5000, TextStyle.Middle);
  Audio.PlayMissionPassedTune(1);
  $.player1.clearWantedLevel();
  $.player1.addScore(4000);
  Stat.PlayerMadeProgress(1);
  Stat.RegisterMissionPassed('PORN_3');
  $.flag_porn_mission3_passed = 1;
}

function cleanup(): void {
  ONMISSION = 0;
  $.player1.setControl(true);
  $.help_cam = 3;
  $.slut?.removeElegantly();
  $.congressman?.removeElegantly();
  unloadSpecialChars(1, 2);
  releaseModels(HMYRI, STRETCH, 46, fbi, GDa, uzi, SPARROW, RANCHER, m4);
  Hud.ClearCounter($.$id.pictures_taken);
  Path.RemoveRoute(1);
  Path.RemoveRoute(2);
  Path.RemoveRoute(3);
  Path.SwitchPedRoadsOn(479.9, -1.4, 11.0, 450.3, 59.5, 40.0);
  $.player1.setAmmo(WeaponType.Camera, 0);

  if ($.player1.isInArea2D(585.7, 52.8, 555.9, 8.1, false)) {
    Camera.DoFade(400, 0);
    $.player1.setCoordinates(568.7, 55.2, 13.3);
    if ($.hotel_california_flag === 1) {
      World.SwapNearestBuildingModel(568.54, -4.801, 13.264, 80.0, od_wtsign, od_chariot);
      World.SwapNearestBuildingModel(568.54, -4.801, 13.264, 80.0, lodd_buildnew, lodchariot);
    }
    $.photobuilding_open?.delete();
    $.photobuilding_closed = ScriptObject.CreateNoOffset(ph_build_dr_closed, 569.925, 52.00, 14.616);
    $.photobuilding_closed.dontRemove();
    $.photobuilding_closed.rotate(270.0, 270.0, false);
    Camera.DoFade(400, 1);
  } else if ($.flag_porn_mission3_passed !== 1) {
    $.photobuilding_open?.delete();
    $.photobuilding_closed = ScriptObject.CreateNoOffset(ph_build_dr_closed, 569.925, 52.00, 14.616);
    $.photobuilding_closed.dontRemove();
    $.photobuilding_closed.rotate(270.0, 270.0, false);
  } else {
    $.photobuilding_closed?.delete();
    $.photobuilding_open = ScriptObject.CreateNoOffset(ph_build_dr_open, 569.33, 52.737, 14.616);
    $.photobuilding_open.dontRemove();
    $.photobuilding_open.rotate(350.0, 350.0, false);
  }

  if ($.player1.isInArea3D(465.1, 32.8, 29.9, 454.5, 27.2, 32.6, false)) {
    Camera.DoFade(400, 0);
    $.player1.setCoordinates(463.4, 29.5, 30.1);
  }
  $.middle_sexpad_doors_open2?.delete();
  $.middle_sexpad_doors?.delete();
  $.middle_sexpad_doors = ScriptObject.CreateNoOffset(spad_dr_closed2, 465.375, 30.336, 33.181);
  $.middle_sexpad_doors.dontRemove();
  if ($.player1.isInArea3D(465.1, 32.8, 29.9, 454.5, 27.2, 32.6, false)) {
    Camera.DoFade(400, 1);
  }

  $.timer_mobile_start = Clock.GetGameTimer();
  $.slut_blip?.remove();
  $.porn_studio?.remove();
  $.pic_blip?.remove();
  $.fake_heli_blip?.remove();
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in assets/porn3.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    Text.PrintBig('M_FAIL', 5000, TextStyle.Middle);
    if ($.deadslut === 2) {
      $.player1.alterWantedLevelNoDrop(5);
    }
  } finally {
    cleanup();
  }
}
