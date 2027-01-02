import {
  Button,
  CounterDisplay,
  PadId,
  RadarSprite,
  ScriptSound,
  TextStyle,
  TimerDirection,
} from '../../../.config/vc.enums.mts';
import { type Vec3 } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface TaxiFareSpec {
  zone: string;
  textKey: string;
  dest: Vec3;
}

interface SprayShopZone {
  zones: string[];
  pos: Vec3;
}

const MAINLAND_ZONES = ['DTOWN', 'A_PORT', 'JUNKY', 'DOCKS', 'HAVANA', 'HAITI'];

const MAINLAND_FARES: TaxiFareSpec[] = [
  { zone: 'DTOWN', textKey: 'MFARE1', dest: { x: -679.1, y: 1193.5, z: 9.4 } },
  { zone: 'A_PORT', textKey: 'MFARE2', dest: { x: -1457.7, y: -825.1, z: 13.1 } },
  { zone: 'HAVANA', textKey: 'WFARE3', dest: { x: -1009.0, y: -880.9, z: 11.9 } },
  { zone: 'HAITI', textKey: 'WFARE4', dest: { x: -1018.4, y: 195.9, z: 10.1 } },
  { zone: 'HAVANA', textKey: 'WFARE5', dest: { x: -971.2, y: -677.2, z: 10.4 } },
  { zone: 'DTOWN', textKey: 'WFARE6', dest: { x: -600.6, y: 667.3, z: 9.9 } },
  { zone: 'HAVANA', textKey: 'WFARE7', dest: { x: -865.6, y: -677.0, z: 10.0 } },
  { zone: 'DTOWN', textKey: 'WFARE8', dest: { x: -661.7, y: 755.7, z: 9.8 } },
  { zone: 'DTOWN', textKey: 'WFARE9', dest: { x: -800.4, y: 1167.8, z: 9.6 } },
  { zone: 'HAVANA', textKey: 'WFARE10', dest: { x: -871.9, y: -467.2, z: 9.8 } },
  { zone: 'DTOWN', textKey: 'WFARE11', dest: { x: -1024.6, y: 1332.8, z: 7.4 } },
  { zone: 'HAITI', textKey: 'WFARE12', dest: { x: -1064.6, y: 84.0, z: 10.2 } },
  { zone: 'DTOWN', textKey: 'WFARE13', dest: { x: -878.6, y: 795.7, z: 10.0 } },
  { zone: 'DOCKS', textKey: 'WFARE14', dest: { x: -745.0, y: -1264.0, z: 10.1 } },
  { zone: 'HAITI', textKey: 'WFARE15', dest: { x: -850.6, y: -92.4, z: 10.1 } },
];

const BEACH_FARES: TaxiFareSpec[] = [
  { zone: 'BEACH1', textKey: 'FARE1', dest: { x: 100.7, y: -1476.8, z: 9.4 } },
  { zone: 'BEACH3', textKey: 'FARE2', dest: { x: 505.8, y: -93.9, z: 9.4 } },
  { zone: 'BEACH1', textKey: 'FARE3', dest: { x: -244.7, y: -1301.8, z: 6.9 } },
  { zone: 'BEACH1', textKey: 'FARE4', dest: { x: -53.5, y: -1481.7, z: 8.1 } },
  { zone: 'BEACH2', textKey: 'FARE5', dest: { x: 201.6, y: -491.7, z: 10.3 } },
  { zone: 'BEACH3', textKey: 'FARE6', dest: { x: 483.3, y: 1124.3, z: 15.4 } },
  { zone: 'BEACH3', textKey: 'FARE7', dest: { x: 394.8, y: 203.8, z: 9.9 } },
  { zone: 'BEACH1', textKey: 'FARE8', dest: { x: 482.3, y: -1218.7, z: 9.7 } },
  { zone: 'BEACH2', textKey: 'FARE9', dest: { x: 600.0, y: -618.2, z: 11.2 } },
  { zone: 'BEACH3', textKey: 'FARE10', dest: { x: 736.2, y: 493.1, z: 10.9 } },
  { zone: 'BEACH1', textKey: 'FARE11', dest: { x: -99.7, y: -975.7, z: 9.4 } },
  { zone: 'BEACH3', textKey: 'FARE12', dest: { x: 431.1, y: 705.3, z: 10.4 } },
  { zone: 'BEACH2', textKey: 'FARE13', dest: { x: 403.9, y: -467.5, z: 9.1 } },
  { zone: 'BEACH3', textKey: 'FARE14', dest: { x: 520.7, y: 507.5, z: 10.1 } },
  { zone: 'BEACH3', textKey: 'FARE15', dest: { x: 433.0, y: 68.1, z: 10.0 } },
];

const SPRAY_SHOP_ZONES: SprayShopZone[] = [
  { zones: ['BEACH1', 'BEACH2', 'STARI'], pos: { x: -3.8, y: -1265.8, z: 12.0 } },
  { zones: ['BEACH3', 'PORNI', 'GOLFC'], pos: { x: 319.0, y: 441.3, z: 12.0 } },
  { zones: ['DOCKS', 'A_PORT'], pos: { x: -903.0, y: -1261.1, z: 12.0 } },
  { zones: ['HAITI', 'HAVANA', 'DTOWN', 'JUNKY'], pos: { x: -876.2, y: -105.5, z: 12.0 } },
];

function isPlayerInAnyZone(zones: string[]): boolean {
  let i;

  for (i = 0; i < zones.length; i++) {
    if ($.player1.isInZone(zones[i])) {
      return true;
    }
  }
  return false;
}

function isTaxiCancelPressed(): boolean {
  $.controlmode = Pad.GetControllerMode();
  return Pad.IsButtonPressed(PadId.Pad1, $.controlmode === 3 ? Button.Square : Button.RightShock) && ONMISSION === 1;
}

async function waitCancelButtonReleaseAndFail(): Promise<never> {
  $.controlmode = Pad.GetControllerMode();
  while (Pad.IsButtonPressed(PadId.Pad1, $.controlmode === 3 ? Button.Square : Button.RightShock)) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) {
      FAIL('mission_failed');
    }
  }
  return FAIL('mission_failed');
}

function checkTaxiStillValid(): void {
  if (!$.player1.isPlaying() || Car.IsDead($.taxi_car1) || !$.player1.isInCar($.taxi_car1)) {
    FAIL('mission_failed');
  }
  if ($.taxi_countdown_already_started === 1 && $.taxi_countdown === 0) {
    Text.PrintNow('TAXI2', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
}

function clearSprayBlipIfRepaired(): void {
  if (!Car.IsDead($.taxi_car1) && $.taxi_car1.isHealthGreater(400) && $.spray_blip_onscreen === 1) {
    if ($.spray_taxi) {
      $.spray_taxi.remove();
    }
    $.spray_blip_onscreen = 0;
    $.taxi_fucked_flag = 0;
  }
}

function addSprayBlipForDamagedTaxi(): void {
  let i, entry;

  for (i = 0; i < SPRAY_SHOP_ZONES.length; i++) {
    entry = SPRAY_SHOP_ZONES[i];
    if (isPlayerInAnyZone(entry.zones)) {
      if ($.spray_taxi) {
        $.spray_taxi.remove();
      }
      $.spray_taxi = Blip.AddSpriteForCoord(entry.pos.x, entry.pos.y, entry.pos.z, RadarSprite.Spray);
    }
  }
  if ($.spray_blip_onscreen === 0) {
    $.spray_blip_onscreen = 1;
    $.taxi_fucked_flag = 1;
  }
}

function getFareTimeMultiplier(faresDone: number, isMainland: boolean): number {
  let base;

  if (faresDone === 0) base = 80;
  else if (faresDone === 1) base = 75;
  else if (faresDone === 2) base = 70;
  else if (faresDone === 3) base = 69;
  else if (faresDone === 4) base = 68;
  else if (faresDone === 5) base = 66;
  else if (faresDone <= 10) base = 65;
  else if (faresDone <= 20) base = 60;
  else if (faresDone <= 50) base = 55;
  else base = 50;

  return isMainland ? base : base + 10;
}

async function findAndBoardPassenger(): Promise<boolean> {
  let coords;

  if ($.done_taxi_help === 0) {
    Text.PrintHelp('TAXIH1');
    $.done_taxi_help = 1;
  }
  $.score_for_this_fare = 0;
  checkTaxiStillValid();
  if (isTaxiCancelPressed()) {
    await waitCancelButtonReleaseAndFail();
  }

  $.taxi_ped1 = Zone.GetRandomChar('VICE_C', true, true, true) as any;
  if (+$.taxi_ped1 === -1) {
    await asyncWait(0);
    return false;
  }

  $.taxi_ped1.setIdle();
  $.taxi_ped1.clearThreatSearch();
  $.taxi_ped1.setHeedThreats(false);
  $.blip1_ct1 = Blip.AddForChar($.taxi_ped1);
  $.taxi_ped1.setObjHailTaxi();

  while (true) {
    while (!$.player1.locateInCarChar3D($.taxi_ped1, 7.0, 7.0, 2.0, false) || !$.taxi_car1.isStopped()) {
      await asyncWait(0);
      checkTaxiStillValid();
      if (isTaxiCancelPressed()) {
        await waitCancelButtonReleaseAndFail();
      }
      if (Char.IsDead($.taxi_ped1) || !$.player1.locateInCarChar3D($.taxi_ped1, 90.0, 90.0, 20.0, false)) {
        return false;
      }
      clearSprayBlipIfRepaired();
      $.taxi_ped1.turnToFacePlayer($.player1);
    }

    if (!$.taxi_car1.isHealthGreater(400)) {
      Text.PrintNow('TAXI7', 4000, TextStyle.Middle);
      addSprayBlipForDamagedTaxi();
      return false;
    }

    $.taxi_ped1.setRunning(true);
    $.taxi_ped1.setObjEnterCarAsPassenger($.taxi_car1);

    while (!$.taxi_ped1.isInCar($.taxi_car1)) {
      await asyncWait(0);
      checkTaxiStillValid();
      if (isTaxiCancelPressed()) {
        await waitCancelButtonReleaseAndFail();
      }
      if (Char.IsDead($.taxi_ped1) || !$.player1.locateInCarChar3D($.taxi_ped1, 90.0, 90.0, 20.0, false)) {
        return false;
      }
      clearSprayBlipIfRepaired();
      if (!$.player1.locateInCarChar3D($.taxi_ped1, 7.0, 7.0, 2.0, false)) {
        break;
      }
    }

    if ($.taxi_ped1.isInCar($.taxi_car1)) {
      coords = $.taxi_ped1.getCoordinates();
      $.taxi_ped_x = coords.x;
      $.taxi_ped_y = coords.y;
      $.taxi_ped_z = coords.z;
      $.blip1_ct1.remove();
      $.taxi_car1.setTaxiLights(false);
      return true;
    }
  }
}

async function pickPassengerDestination(): Promise<void> {
  let isMainland, list, spec, xDiff, yDiff;

  while (true) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) {
      FAIL('mission_failed');
    }

    isMainland = isPlayerInAnyZone(MAINLAND_ZONES);
    list = isMainland ? MAINLAND_FARES : BEACH_FARES;
    spec = list[Math.RandomIntInRange(0, list.length)];
    if (!$.player1.isInZone(spec.zone)) {
      Text.PrintNow(spec.textKey, 5000, TextStyle.Middle);
      $.taxi_destx1 = spec.dest.x;
      $.taxi_desty1 = spec.dest.y;
      $.taxi_destz1 = spec.dest.z;
      break;
    }
  }

  $.blip2_ct1 = Blip.AddForCoord($.taxi_destx1, $.taxi_desty1, $.taxi_destz1);
  $.blip2_ct1.changeDisplay(2 /* BLIP_ONLY */);

  if (Car.IsDead($.taxi_car1)) {
    FAIL('mission_failed');
  }

  xDiff = $.taxi_ped_x - $.taxi_blipx;
  yDiff = $.taxi_ped_y - $.taxi_blipy;
  $.taxi_distance_int = Math.floor(Math.sqrt(xDiff * xDiff + yDiff * yDiff));
  $.taxi_distance_int_old = $.taxi_distance_int;
  $.taxi_distance_int *= getFareTimeMultiplier($.taxi_passed_this_shot, isMainland);
  $.taxi_countdown += $.taxi_distance_int;

  $.speedbonus = Math.floor(($.taxi_distance_int / 100) * 65);
  TIMERB = 0;

  if ($.taxi_countdown_already_started === 0) {
    Hud.DisplayTimerWithString($.$id.taxi_countdown, TimerDirection.Down, 'SEG3_1');
    $.taxi_countdown_already_started = 1;
  }
  if ($.taxi_passed_this_shot === 0) {
    $.taxi_countdown += 5000;
  }
}

async function drivePassengerToDestination(): Promise<void> {
  while (
    !$.player1.locateStoppedInCar3D($.taxi_destx1, $.taxi_desty1, $.taxi_destz1, 4.0, 4.0, 4.0, true) ||
    !$.player1.isInCar($.taxi_car1)
  ) {
    await asyncWait(0);
    checkTaxiStillValid();
    if (isTaxiCancelPressed()) {
      await waitCancelButtonReleaseAndFail();
    }

    if (!$.taxi_car1.isHealthGreater(400) && $.spray_blip_onscreen === 0) {
      if ($.spray_taxi) {
        $.spray_taxi.remove();
      }
      $.spray_blip_onscreen = 1;
      Text.PrintNow('TAXI3', 5000, TextStyle.Middle);
      if (!Char.IsDead($.taxi_ped1)) {
        $.taxi_ped1.setObjFleeOnFootTillSafe();
      }
      $.taxi_fucked_flag = 1;
      FAIL('mission_failed');
    }

    clearSprayBlipIfRepaired();

    if ($.taxi_car1.isUpsidedown() && $.taxi_car1.isStopped()) {
      Text.PrintNow('TAXI3', 5000, TextStyle.Middle);
      if (!Char.IsDead($.taxi_ped1)) {
        $.taxi_ped1.setObjFleeOnFootTillSafe();
      }
      $.taxi_fucked_flag = 1;
      FAIL('mission_failed');
    }
  }
}

async function ejectPassengerSafe(): Promise<void> {
  if (!Char.IsDead($.taxi_ped1) && !Car.IsDead($.taxi_car1) && $.taxi_ped1.isInCar($.taxi_car1)) {
    $.taxi_ped1.setObjLeaveCar($.taxi_car1);
    if ($.player1.isPlaying()) {
      $.player1.setControl(false);
    }
    while ($.taxi_ped1.isInCar($.taxi_car1)) {
      await asyncWait(0);
      if (
        Char.IsDead($.taxi_ped1) ||
        Car.IsDead($.taxi_car1) ||
        !$.player1.isPlaying() ||
        !$.player1.isInCar($.taxi_car1) ||
        isTaxiCancelPressed()
      ) {
        break;
      }
    }
  }

  await asyncWait(0);
  if (!Char.IsDead($.taxi_ped1) && !Car.IsDead($.taxi_car1) && !$.taxi_ped1.isInCar($.taxi_car1)) {
    $.taxi_ped1.wanderDir(0);
    $.taxi_ped1.markAsNoLongerNeeded();
  }
  if ($.player1.isPlaying()) {
    $.player1.setControl(true);
  }
}

async function awardFareScore(): Promise<void> {
  if (TIMERB > $.speedbonus) {
    $.score_for_this_fare = Math.floor($.taxi_distance_int_old / 10);
    Text.PrintBig('TAXI4', 5000, TextStyle.MiddleSmallerHigher);
  } else {
    $.score_for_this_fare = Math.floor($.taxi_distance_int_old / 8);
    Text.PrintBig('TAXI5', 5000, TextStyle.MiddleSmallerHigher);
  }

  $.player1.addScore($.score_for_this_fare);
  Text.PrintWithNumberBig('TSCORE2', $.score_for_this_fare, 6000, TextStyle.BlueMiddleSmaller);
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
  $.taxi_score += $.score_for_this_fare;

  $.taxi_passed++;
  Stat.RegisterPassengerDroppedOffTaxi();
  $.taxi_passed_this_shot++;

  if ($.new_taxi_created_before === 0 && $.taxi_passed > 99) {
    Stat.RegisterMissionGiven();
    Stat.RegisterOddjobMissionPassed();
    Game.SetAllTaxisHaveNitro(true);
    Text.PrintHelp('NITRO');
    Stat.PlayerMadeProgress(1);
    $.new_taxi_created_before = 1;
  }

  $.taxi_countdown += 10000;
  await ejectPassengerSafe();

  if ($.taxi_passed_this_shot === $.in_a_row_number) {
    Text.PrintWith2NumbersBig(
      'IN_ROW',
      $.taxi_passed_this_shot,
      $.in_a_row_cash,
      5000,
      TextStyle.BlueMiddleSmaller
    );
    $.player1.addScore($.in_a_row_cash);
    $.taxi_score += $.in_a_row_cash;
    $.in_a_row_number += 5;
    $.in_a_row_cash += 500;
  }
}

async function runTaxiBody(): Promise<void> {
  let boarded;

  ONMISSION = 1;
  $.flag_player_on_oddjob = 1;
  $.taxi_countdown_already_started = 0;
  $.taxi_countdown = 0;
  $.taxi_passed_this_shot = 0;
  $.taxi_score = 0;
  $.taxi_ped1 = -1 as any;
  $.spray_blip_onscreen = 0;
  $.taxi_fucked_flag = 0;
  $.in_a_row_number = 5;
  $.in_a_row_cash = 500;

  Text.LoadMissionText('TAXI1');
  await asyncWait(0);
  Hud.DisplayCounterWithString($.$id.taxi_passed_this_shot, CounterDisplay.Number, 'FARES');

  if (!$.player1.isPlaying() || !$.player1.isInAnyCar()) {
    FAIL('mission_failed');
  }
  $.taxi_car1 = $.player1.storeCarIsIn();
  $.taxi_car1.setTaxiLights(true);
  Text.PrintNow('TAXI1', 1500, TextStyle.Middle);

  while (true) {
    boarded = await findAndBoardPassenger();
    if (boarded) {
      await pickPassengerDestination();
      await drivePassengerToDestination();
      await awardFareScore();
    }

    if ($.blip1_ct1) $.blip1_ct1.remove();
    if ($.blip2_ct1) $.blip2_ct1.remove();
    if (+$.taxi_ped1 !== -1) {
      $.taxi_ped1.markAsNoLongerNeeded();
    }
    if (!Car.IsDead($.taxi_car1)) {
      $.taxi_car1.setTaxiLights(true);
    }
    await asyncWait(0);
    Text.Print('TAXI1', 1500, TextStyle.Middle);
  }
}

function cleanupTaxi(): void {
  Hud.ClearTimer($.$id.taxi_countdown);
  Hud.ClearCounter($.$id.taxi_passed_this_shot);
  if ($.taxi_car1 && !Car.IsDead($.taxi_car1)) {
    $.taxi_car1.setTaxiLights(false);
  }
  if ($.blip1_ct1) $.blip1_ct1.remove();
  if ($.blip2_ct1) $.blip2_ct1.remove();
  if ($.spray_taxi) $.spray_taxi.remove();
  if (+$.taxi_ped1 !== -1) {
    $.taxi_ped1.markAsNoLongerNeeded();
  }
  Text.PrintBig('TAXI6', 5000, TextStyle.MiddleSmallerHigher);
  Text.PrintWithNumberBig('TSCORE', $.taxi_score, 6000, TextStyle.BlueMiddleSmaller);
  Stat.RegisterMoneyMadeTaxi($.taxi_score);
  ONMISSION = 0;
  $.flag_player_on_oddjob = 0;
  $.flag_taxi1_mission_launched = 0;
  if ($.player1.isPlaying()) {
    $.player1.setControl(true);
  }
  Text.ClearHelp();
  Mission.Finish();
}

export default async function () {
  try {
    await runTaxiBody();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in side/taxi1.ts: ' +
          (e instanceof Error ? e.message + '\n' + (e.stack || '') : e)
      );
    }
    await ejectPassengerSafe();
  } finally {
    cleanupTaxi();
  }
}
