import {
  CarLock,
  CarMission,
  DrivingMode,
  PedStat,
  PedType,
  SwitchType,
  TextStyle,
  TimerDirection,
} from '../../../.config/vc.enums.mts';
import {
  clearMissionAudio,
  loadMissionAudio,
  loadModels,
  releaseModels,
  runMission,
  setFixedCamera,
  type Transform,
  type Vec3,
  waitSkippable,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

const DROPOFF: Transform = { x: -1020.8, y: 191.1, z: 10.5, heading: 350.0 };
const MANSION_PICKUP: Vec3 = { x: -576.7, y: -480.1, z: 10.5 };
const AIRPORT_DROPOFF: Vec3 = { x: -1438.1, y: -833.6, z: 11.3 };

const RIVAL_ROUTE: Vec3[] = [
  { x: -683.0, y: -488.6, z: 10.6 },
  { x: -847.1, y: -516.6, z: 10.6 },
  { x: -831.4, y: -639.5, z: 10.6 },
  { x: -1131.7, y: -687.8, z: 10.6 },
  { x: -914.3, y: -1067.2, z: 10.6 },
  { x: -1197.3, y: -1070.9, z: 11.3 },
  { x: -1407.5, y: -785.4, z: 11.3 },
  AIRPORT_DROPOFF,
];

let theVip: Char;
let gotIntoPlayersTaxi = 0;
let playedTaxiwar1Samp = 0;

/** Play the skippable radio dispatch intro for Taxi War 1. */
async function playRadioIntro(): Promise<void> {
  let skipped: boolean;

  await Promise.all([
    loadMissionAudio(1, 'TAX1_1'),
    loadMissionAudio(2, 'TAX1_2'),
  ]);

  Audio.PlayMissionAudio(1);
  Text.PrintNow('TAX1_1', 4500, TextStyle.Middle);
  await asyncWait(500);
  skipped = await waitSkippable(4000);
  if (!skipped) {
    Audio.PlayMissionAudio(2);
    Text.PrintNow('TAX1_2', 3000, TextStyle.Middle);
    await waitSkippable(3000);
  }

  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  clearMissionAudio(1, 2);
}

/** Direct the player to the mansion pickup in a Kaufman cab and wait for the horn. */
async function waitForMansionHorn(): Promise<void> {
  $.blip1_taxicab1 = Blip.AddForCoord(MANSION_PICKUP.x, MANSION_PICKUP.y, 10.8);
  Text.PrintNow('TAXW1_1', 10000, TextStyle.Middle);
  $.countdown_taxiwar = 61000;
  Hud.DisplayTimer($.$id.countdown_taxiwar, TimerDirection.Down);

  if ($.player1.isInAnyCar()) {
    $.players_cab = $.player1.storeCarIsIn();
  }

  while (
    !$.player1.locateStoppedAnyMeans3D(MANSION_PICKUP.x, MANSION_PICKUP.y, MANSION_PICKUP.z, 2.5, 2.5, 3.0, true) ||
    !$.player1.isInModel(KAUFMAN) ||
    !$.player1.isPressingHorn()
  ) {
    await asyncWait(0);
    if ($.player1.isInModel(KAUFMAN)) {
      $.players_cab = $.player1.storeCarIsIn();
    } else {
      Text.PrintNow('TAXW1_5', 1000, TextStyle.Middle);
    }
    if ($.countdown_taxiwar === 0) {
      Text.PrintNow('OUTTIME', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if (
      $.player1.locateStoppedAnyMeans3D(MANSION_PICKUP.x, MANSION_PICKUP.y, 11.0, 2.5, 2.5, 3.0, true) &&
      $.player1.isInModel(KAUFMAN)
    ) {
      Text.PrintNow('HORN', 1000, TextStyle.Middle);
    }
  }
}

/** Run the cutscene where the rival taxi steals the VIP outside the mansion. */
async function playRivalPickupCutscene(): Promise<Char> {
  if (!Car.IsDead($.players_cab)) {
    $.players_cab.lockDoors(CarLock.LockedPlayerInside);
  }
  await asyncWait(500);

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Hud.ClearTimer($.$id.countdown_taxiwar);

  theVip = Char.Create(PedType.CivMale, WMOBU, -573.9, -448.1, 14.1);
  theVip.setHeading(270.0);
  theVip.clearThreatSearch();
  theVip.setObjGotoCoordOnFoot(-564.3, -447.9);

  setFixedCamera({ x: -576.171, y: -461.122, z: 11.516 }, { x: -575.533, y: -460.370, z: 11.682 }, SwitchType.JumpCut);
  Audio.LoadMissionAudio(1, 'TAX1_3' as any);
  await asyncWait(3000);

  setFixedCamera({ x: -584.096, y: -471.163, z: 12.693 }, { x: -583.402, y: -471.861, z: 12.514 }, SwitchType.JumpCut);
  $.eviltaxi = Car.Create(TAXI, -546.0, -474.3, 10.0);
  World.ClearAreaOfCars(-600.8, -487.6, 0.0, -463.6, -433.6, 20.0);
  $.taximan1 = Char.CreateInsideCar($.eviltaxi, PedType.CivMale, WMOCA);

  $.eviltaxi.setHeading(90.0);
  $.eviltaxi.setCruiseSpeed(30.0);
  $.eviltaxi.setForwardSpeed(10.0);
  $.eviltaxi.setDrivingStyle(DrivingMode.PloughThrough);
  $.eviltaxi.setOnlyDamagedByPlayer(true);
  $.taximan1.setPersonality(PedStat.ToughGuy);

  $.blip1_taxicab1.remove();
  $.eviltaxi.setStraightLineDistance(100);
  $.eviltaxi.gotoCoordinates(-578.0, -474.3, 10.8);

  TIMERB = 0;
  while (!$.eviltaxi.locate2D(-578.0, -474.3, 6.0, 4.0, false)) {
    await asyncWait(0);
    if (Car.IsDead($.eviltaxi)) {
      return FAIL('mission_failed');
    }
    if (Char.IsDead($.taximan1)) {
      Text.PrintNow('TAXW1_3', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if (TIMERB > 10000) {
      break;
    }
  }

  if (Audio.HasMissionAudioLoaded(1)) {
    Audio.PlayMissionAudio(1);
    Text.PrintNow('TAX1_3', 4000, TextStyle.Middle);
  }
  if (!Char.IsDead(theVip)) {
    theVip.setCoordinates(-576.2, -471.1, 10.4);
    theVip.setObjEnterCarAsPassenger($.eviltaxi);
    $.blip_eviltaxi = Blip.AddForChar(theVip);
  }
  if (!Car.IsDead($.eviltaxi)) {
    $.eviltaxi.setCruiseSpeed(0.0);
  }

  while (!theVip.isInCar($.eviltaxi)) {
    await asyncWait(0);
    if (Car.IsDead($.eviltaxi) || Char.IsDead($.taximan1)) {
      Text.PrintNow('TAXW1_3', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if (Char.IsDead(theVip)) {
      return FAIL('mission_failed');
    }
  }

  if (!Car.IsDead($.eviltaxi)) {
    $.eviltaxi.lockDoors(CarLock.LockoutPlayerOnly);
  }
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.Restore();
  if (!Car.IsDead($.players_cab)) {
    $.players_cab.lockDoors(CarLock.Unlocked);
  }

  return theVip;
}

/** Advance the rival cab along the airport route if not driven by the player. */
function updateRivalRoute(routeIdx: number): number {
  let nextWp: Vec3;

  if (Car.IsDead($.eviltaxi) || $.player1.isInCar($.eviltaxi) || routeIdx >= RIVAL_ROUTE.length - 1) {
    return routeIdx;
  }
  nextWp = RIVAL_ROUTE[routeIdx];
  if ($.eviltaxi.locate3D(nextWp.x, nextWp.y, nextWp.z, 5.0, 5.0, 5.0, false)) {
    routeIdx++;
    nextWp = RIVAL_ROUTE[routeIdx];
    $.eviltaxi.gotoCoordinates(nextWp.x, nextWp.y, nextWp.z);
  }
  return routeIdx;
}

/** Force the VIP out of the rival taxi and have him follow the player. */
async function rescueVipFromRival(): Promise<boolean> {
  if (!Car.IsDead($.eviltaxi)) {
    $.eviltaxi.lockDoors(CarLock.Unlocked);
  }
  theVip.setObjLeaveCar($.eviltaxi);
  while (theVip.isInCar($.eviltaxi)) {
    await asyncWait(0);
    if ($.player1.isInAnyCar()) {
      $.players_cab = $.player1.storeCarIsIn();
    }
    if (Char.IsDead(theVip)) {
      Text.PrintNow('TAXW1_3', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if (theVip.locateStoppedAnyMeans3D(AIRPORT_DROPOFF.x, AIRPORT_DROPOFF.y, AIRPORT_DROPOFF.z, 4.0, 4.0, 5.0, true)) {
      return true;
    }
  }

  if (!Char.IsDead(theVip)) {
    theVip.setFrightenedInJackedCar(false);
  }
  if (Audio.HasMissionAudioLoaded(1)) {
    Audio.PlayMissionAudio(1);
    Text.PrintNow('TAX1_4', 4000, TextStyle.Middle);
  }
  TIMERB = 0;
  if (!Char.IsDead(theVip)) {
    Audio.LoadMissionAudio(2, 'TAX1_5' as any);
    theVip.setObjNoObj();
    theVip.setRunning(true);
    theVip.followChar($.scplayer);
  }
  gotIntoPlayersTaxi = 1;
  return false;
}

/** Chase the rival cab, rescue the VIP, and bring him to the airport. */
async function chaseAndDeliverVip(): Promise<void> {
  let routeIdx: number;

  routeIdx = 0;
  Text.PrintNow('TAXW1_2', 5000, TextStyle.Middle);
  $.eviltaxi.gotoCoordinates(RIVAL_ROUTE[0].x, RIVAL_ROUTE[0].y, RIVAL_ROUTE[0].z);
  $.eviltaxi.setCruiseSpeed(30.0);
  $.eviltaxi.setDrivingStyle(DrivingMode.AvoidCars);
  $.eviltaxi.setOnlyDamagedByPlayer(false);
  theVip.setFrightenedInJackedCar(true);

  $.blip1_taxicab1 = Blip.AddForCoord(AIRPORT_DROPOFF.x, AIRPORT_DROPOFF.y, AIRPORT_DROPOFF.z);
  Audio.LoadMissionAudio(1, 'TAX1_4' as any);

  while (!theVip.locateStoppedAnyMeans3D(AIRPORT_DROPOFF.x, AIRPORT_DROPOFF.y, AIRPORT_DROPOFF.z, 5.0, 5.0, 5.0, true)) {
    await asyncWait(0);
    if (Char.IsDead(theVip)) {
      Text.PrintNow('TAXW1_3', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if ($.player1.isInAnyCar()) {
      $.players_cab = $.player1.storeCarIsIn();
    }
    routeIdx = updateRivalRoute(routeIdx);

    if (!Car.IsDead($.eviltaxi) && (!$.eviltaxi.isHealthGreater(500) || Char.IsDead($.taximan1)) && gotIntoPlayersTaxi === 0) {
      if (await rescueVipFromRival()) {
        return;
      }
    }

    if (gotIntoPlayersTaxi === 1) {
      if (TIMERA > 500 && !Car.IsDead($.eviltaxi) && !Char.IsDead($.taximan1)) {
        $.eviltaxi.setCruiseSpeed(50.0);
        $.eviltaxi.setDrivingStyle(DrivingMode.PloughThrough);
        $.eviltaxi.setMission(CarMission.RamPlayerFaraway);
        TIMERA = 0;
      }
      $.blip_eviltaxi.remove();
      if (Car.IsDead($.players_cab) || !theVip.isInCar($.players_cab)) {
        $.blip_eviltaxi = Blip.AddForChar(theVip);
      }
      if (
        playedTaxiwar1Samp === 0 &&
        !Char.IsDead(theVip) &&
        $.player1.locateAnyMeansChar3D(theVip, 15.0, 15.0, 6.0, false) &&
        TIMERB > 2000 &&
        Audio.HasMissionAudioLoaded(2)
      ) {
        Audio.PlayMissionAudio(2);
        Text.PrintNow('TAX1_5', 4000, TextStyle.Middle);
        await asyncWait(4000);
        Text.PrintNow('TAXW1_6', 8000, TextStyle.Middle);
        playedTaxiwar1Samp = 1;
      }
      if (Char.IsDead(theVip)) {
        Text.PrintNow('TAXW1_3', 5000, TextStyle.Middle);
        return FAIL('mission_failed');
      }
    }
  }
}

/** Play the airport dropoff cutscene and complete the mission. */
async function playAirportDropoffCutscene(fromCar: boolean): Promise<void> {
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  setFixedCamera({ x: -1462.635, y: -791.768, z: 15.662 }, { x: -1462.162, y: -792.641, z: 15.783 }, SwitchType.JumpCut);
  await asyncWait(2000);

  setFixedCamera({ x: -1468.559, y: -834.603, z: 16.360 }, { x: -1467.827, y: -833.977, z: 16.091 }, SwitchType.JumpCut);
  if (!Char.IsDead(theVip)) {
    theVip.leaveGroup();
    theVip.setRunning(false);
    if (fromCar) {
      theVip.warpFromCarToCoord(-1459.6, -825.3, 13.9);
    } else {
      theVip.setCoordinates(-1459.6, -825.3, 13.9);
    }
    theVip.setHeading(146.0);
    theVip.setObjGotoCoordOnFoot(-1465.7, -832.2);
  }
  await asyncWait(3500);
  Camera.RestoreJumpcut();
  $.flag_taxiwar_mission1_passed = 1;
}

/** Validate VIP arrival at the airport and trigger either failure or dropoff cutscene. */
async function handleAirportArrival(): Promise<void> {
  if (
    !Car.IsDead($.eviltaxi) &&
    !Char.IsDead(theVip) &&
    theVip.isInCar($.eviltaxi) &&
    $.eviltaxi.locate3D(AIRPORT_DROPOFF.x, AIRPORT_DROPOFF.y, AIRPORT_DROPOFF.z, 5.0, 5.0, 5.0, true)
  ) {
    Text.PrintNow('TAXW1_4', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
  if (
    !Car.IsDead($.players_cab) &&
    !Char.IsDead(theVip) &&
    theVip.locateStoppedAnyMeans3D(AIRPORT_DROPOFF.x, AIRPORT_DROPOFF.y, AIRPORT_DROPOFF.z, 5.0, 5.0, 5.0, true) &&
    !$.player1.locateAnyMeans3D(AIRPORT_DROPOFF.x, AIRPORT_DROPOFF.y, AIRPORT_DROPOFF.z, 5.0, 5.0, 5.0, true)
  ) {
    Text.PrintNow('TAXW1_4', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }

  if (
    !Car.IsDead($.players_cab) &&
    !Char.IsDead(theVip) &&
    theVip.isInCar($.players_cab) &&
    $.players_cab.locateStopped3D(AIRPORT_DROPOFF.x, AIRPORT_DROPOFF.y, AIRPORT_DROPOFF.z, 5.0, 5.0, 5.0, true)
  ) {
    await playAirportDropoffCutscene(true);
    return;
  }
  if (
    !Char.IsDead(theVip) &&
    theVip.locateOnFoot3D(AIRPORT_DROPOFF.x, AIRPORT_DROPOFF.y, AIRPORT_DROPOFF.z, 5.0, 5.0, 5.0, true) &&
    $.player1.locateOnFoot3D(AIRPORT_DROPOFF.x, AIRPORT_DROPOFF.y, AIRPORT_DROPOFF.z, 5.0, 5.0, 5.0, true)
  ) {
    await playAirportDropoffCutscene(false);
  }
}

async function body(): Promise<void> {
  $.counter_taxiwar = 0;
  gotIntoPlayersTaxi = 0;
  playedTaxiwar1Samp = 0;

  await playRadioIntro();
  await loadModels(TAXI, WMOCA, WMOBU, KAUFMAN);
  await waitForMansionHorn();
  await playRivalPickupCutscene();
  await chaseAndDeliverVip();
  await handleAirportArrival();
}

function cleanup(): void {
  $.timer_mobile_start = Clock.GetGameTimer();
  $.blip_eviltaxi?.remove();
  $.blip1_taxicab1?.remove();
  releaseModels(TAXI, WMOCA, WMOBU, KAUFMAN);
  Hud.ClearTimer($.$id.countdown_taxiwar);
  $.flag_taxi1_mission_launched = 0;
  clearMissionAudio(1, 2);
}

export default async function (): Promise<void> {
  await runMission(
    {
      name: 'assets/taxiwar1.ts',
      textTable: 'TAXIWA1',
      dropoff: DROPOFF,
      reward: 1000,
      passedKey: 'TAXI_1',
      progress: 1,
    },
    body,
    cleanup
  );
}
