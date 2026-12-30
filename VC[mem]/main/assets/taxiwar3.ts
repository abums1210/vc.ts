import {
  CarLock,
  CarMission,
  DrivingMode,
  PedStat,
  PedType,
  ScriptSound,
  SwitchType,
  TempAction,
  TextStyle,
  TimerDirection,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  clearMissionAudio,
  fadeIn,
  fadeOut,
  loadMissionAudio,
  loadModels,
  releaseModels,
  restoreCameraBehindPlayer,
  setFixedCamera,
  type Vec3,
  waitSkippable,
} from '../../core/index.mts';
import { $ } from '../../utils';

interface AmbushCabSpec {
  spawn: Vec3;
  entrySpeed: number;
  arenaTarget: Vec3;
  ramSpeed: number;
}

interface AmbushCabState {
  spec: AmbushCabSpec;
  car: Car;
  driver: Char;
  blip: Blip;
  dead: boolean;
  aggro: boolean;
}

const AMBUSH_CABS: AmbushCabSpec[] = [
  { spawn: { x: -983.5, y: -1248.9, z: 10.5 }, entrySpeed: 30.0, arenaTarget: { x: -1096.0, y: -1253.0, z: 10.5 }, ramSpeed: 40.0 },
  { spawn: { x: -976.1, y: -1251.7, z: 10.5 }, entrySpeed: 28.0, arenaTarget: { x: -1090.1, y: -1257.2, z: 10.5 }, ramSpeed: 40.0 },
  { spawn: { x: -970.5, y: -1253.6, z: 10.5 }, entrySpeed: 26.0, arenaTarget: { x: -1083.4, y: -1258.8, z: 10.5 }, ramSpeed: 40.0 },
  { spawn: { x: -964.9, y: -1255.8, z: 10.5 }, entrySpeed: 24.0, arenaTarget: { x: -1075.7, y: -1261.5, z: 10.5 }, ramSpeed: 40.0 },
  { spawn: { x: -959.0, y: -1257.9, z: 10.5 }, entrySpeed: 22.0, arenaTarget: { x: -1067.4, y: -1264.3, z: 10.5 }, ramSpeed: 40.0 },
  { spawn: { x: -951.6, y: -1261.1, z: 10.5 }, entrySpeed: 19.0, arenaTarget: { x: -1060.7, y: -1266.1, z: 10.5 }, ramSpeed: 30.0 },
];

const ENTRY_CORNER: Vec3 = { x: -1065.6, y: -1224.2, z: 10.5 };
const GATE_OPEN_POS: Vec3 = { x: -989.9, y: -1252.2, z: 10.4 };
const GATE_CLOSED_POS: Vec3 = { x: -986.272, y: -1243.532, z: 10.4 };

let kingcabMan: Char;

/** Slide the dockyard electric gate open or closed with sound effects. */
async function slideDepotGate(open: boolean): Promise<void> {
  let startPos: Vec3, endPos: Vec3;

  startPos = open ? GATE_CLOSED_POS : GATE_OPEN_POS;
  endPos = open ? GATE_OPEN_POS : GATE_CLOSED_POS;

  Sound.AddOneOffSound(startPos.x, startPos.y, startPos.z, ScriptSound.SoundPoliceCellDoorClunk);
  $.gate_slide_loop = Sound.AddContinuous(startPos.x, startPos.y, startPos.z, ScriptSound.SoundPoliceCellDoorSlidingLoop);
  while (!$.cabmagedon_gate.slide(endPos.x, endPos.y, endPos.z, 0.05, 0.12, 0.0, false)) {
    await asyncWait(0);
  }
  $.gate_slide_loop.remove();
  Sound.AddOneOffSound(endPos.x, endPos.y, endPos.z, ScriptSound.SoundPoliceCellDoorClunk);
}

/** Play the skippable radio dispatch intro for Cabmaggedon. */
async function playRadioIntro(): Promise<void> {
  let skipped: boolean;

  await Promise.all([
    loadMissionAudio(1, 'TAX3_1'),
    loadMissionAudio(2, 'TAX3_2'),
  ]);

  Audio.PlayMissionAudio(1);
  Text.PrintNow('TAX3_1', 4500, TextStyle.Middle);
  await asyncWait(500);
  skipped = await waitSkippable(4000);
  if (!skipped) {
    Audio.PlayMissionAudio(2);
    Text.PrintNow('TAX3_2', 3000, TextStyle.Middle);
    await waitSkippable(3000);
  }

  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  clearMissionAudio(1, 2);
}

/** Wait for the player to arrive at Viceport in a Kaufman cab and honk. */
async function waitForYardHorn(): Promise<void> {
  await loadModels(TAXI, WMOCA, ZEBRA, KAUFMAN, katana);
  Audio.LoadMissionAudio(1, 'TAX3_3' as any);
  Audio.LoadMissionAudio(2, 'TAX3_4' as any);

  Text.PrintNow('TAXW3_1', 10000, TextStyle.Middle);
  $.blip1_taxicab1 = Blip.AddForCoord(-1094.0, -1292.0, 10.5);

  while (
    !$.player1.locateStoppedAnyMeans3D(-1094.0, -1292.0, 10.5, 3.0, 4.0, 4.0, true) ||
    !$.player1.isInModel(KAUFMAN) ||
    !$.player1.isPressingHorn()
  ) {
    await asyncWait(0);
    if ($.player1.isInModel(KAUFMAN)) {
      $.players_cab = $.player1.storeCarIsIn();
    } else {
      Text.PrintNow('TAXW1_5', 1000, TextStyle.Middle);
    }
    if (
      $.player1.locateStoppedAnyMeans3D(-1094.0, -1292.0, 10.5, 3.0, 4.0, 4.0, true) &&
      $.player1.isInModel(KAUFMAN)
    ) {
      Text.PrintNow('HORN', 1000, TextStyle.Middle);
    }
  }

  if (!Car.IsDead($.players_cab)) {
    $.players_cab.lockDoors(CarLock.LockedPlayerInside);
  }
  $.blip1_taxicab1.remove();
}

/** Spawn the 6 ambush cabs, play the yard ambush cutscene, and survive the 60s wave. */
async function runAmbushWave(): Promise<void> {
  let cabs: AmbushCabState[], i: number, spec: AmbushCabSpec, car: Car, driver: Char, blip: Blip, cab: AmbushCabState, closeGateDone: boolean;

  World.ClearArea(-989.9, -1252.2, 10.4, 50.0, true);
  cabs = [];
  for (i = 0; i < AMBUSH_CABS.length; i++) {
    spec = AMBUSH_CABS[i];
    car = Car.Create(TAXI, spec.spawn.x, spec.spawn.y, spec.spawn.z);
    driver = Char.CreateInsideCar(car, PedType.CivMale, WMOCA);
    blip = Blip.AddForCar(car);
    car.setHeading(70.0);
    car.setCruiseSpeed(0.0);
    car.setDrivingStyle(DrivingMode.StopForCars);
    driver.setPersonality(PedStat.ToughGuy);
    car.setStraightLineDistance(255);
    cabs.push({ spec, car, driver, blip, dead: false, aggro: false });
  }
  $.taxicab1 = cabs[0].car;
  $.taximan1 = cabs[0].driver;
  $.blip1_taxicab1 = cabs[0].blip;
  $.taxicab2 = cabs[1].car;
  $.taximan2 = cabs[1].driver;
  $.blip2_taxicab2 = cabs[1].blip;
  $.taxicab3 = cabs[2].car;
  $.taximan3 = cabs[2].driver;
  $.blip3_taxicab3 = cabs[2].blip;
  $.taxicab4 = cabs[3].car;
  $.taximan4 = cabs[3].driver;
  $.blip4_taxicab4 = cabs[3].blip;
  $.taxicab5 = cabs[4].car;
  $.taximan5 = cabs[4].driver;
  $.blip5_taxicab5 = cabs[4].blip;
  $.taxicab6 = cabs[5].car;
  $.taximan6 = cabs[5].driver;
  $.blip6_taxicab6 = cabs[5].blip;

  await asyncWait(500);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);

  setFixedCamera({ x: -1089.808, y: -1286.083, z: 13.512 }, { x: -1090.248, y: -1286.970, z: 13.374 }, SwitchType.JumpCut);
  await asyncWait(2000);

  setFixedCamera({ x: -1098.031, y: -1296.028, z: 14.583 }, { x: -1097.359, y: -1295.294, z: 14.484 }, SwitchType.JumpCut);
  if (Audio.HasMissionAudioLoaded(1)) {
    Audio.PlayMissionAudio(1);
    Text.PrintNow('TAX3_3', 4000, TextStyle.Middle);
  }
  await asyncWait(2000);

  setFixedCamera({ x: -989.263, y: -1239.276, z: 10.429 }, { x: -989.007, y: -1240.218, z: 10.646 }, SwitchType.JumpCut);
  TIMERB = 0;
  for (i = 0; i < cabs.length; i++) {
    cab = cabs[i];
    if (!Car.IsDead(cab.car)) {
      cab.car.setCruiseSpeed(cab.spec.entrySpeed);
      cab.car.gotoCoordinates(ENTRY_CORNER.x, ENTRY_CORNER.y, ENTRY_CORNER.z);
    }
  }

  while (TIMERB <= 10000) {
    await asyncWait(0);
    for (i = 0; i < cabs.length; i++) {
      cab = cabs[i];
      if (!Car.IsDead(cab.car) && cab.car.locate3D(ENTRY_CORNER.x, ENTRY_CORNER.y, ENTRY_CORNER.z, 6.0, 6.0, 5.0, false)) {
        cab.car.gotoCoordinates(cab.spec.arenaTarget.x, cab.spec.arenaTarget.y, cab.spec.arenaTarget.z);
      }
    }
    if (TIMERB > 2500) {
      setFixedCamera({ x: -1107.913, y: -1266.256, z: 12.023 }, { x: -1107.038, y: -1265.790, z: 11.892 }, SwitchType.JumpCut);
    }
  }

  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  restoreCameraBehindPlayer();

  $.countdown_taxiwar = 61000;
  Hud.DisplayTimer($.$id.countdown_taxiwar, TimerDirection.Down);
  Text.PrintNow('TAXW3_2', 8000, TextStyle.Middle);
  if (!Car.IsDead($.players_cab)) {
    $.players_cab.lockDoors(CarLock.Unlocked);
  }

  await asyncWait(1000);
  closeGateDone = false;

  while ($.countdown_taxiwar >= 1 && $.counter_taxiwar !== 6) {
    await asyncWait(0);
    for (i = 0; i < cabs.length; i++) {
      cab = cabs[i];
      if (Car.IsDead(cab.car)) {
        cab.blip.remove();
        if (!cab.dead) {
          cab.dead = true;
          $.counter_taxiwar++;
        }
      } else if (!cab.aggro && !Char.IsDead(cab.driver) && cab.driver.isInCar(cab.car)) {
        cab.car.setCruiseSpeed(cab.spec.ramSpeed);
        cab.car.setDrivingStyle(DrivingMode.PloughThrough);
        cab.car.setMission(CarMission.RamPlayerFaraway);
        cab.aggro = true;
      }
    }
    if (!closeGateDone) {
      await slideDepotGate(false);
      closeGateDone = true;
    }
  }

  for (i = 0; i < cabs.length; i++) {
    cab = cabs[i];
    if (!Car.IsDead(cab.car)) {
      cab.car.setCruiseSpeed(0.0);
    }
    cab.blip.remove();
    cab.car.markAsNoLongerNeeded();
    cab.driver.markAsNoLongerNeeded();
  }
  releaseModels(TAXI);
  Hud.ClearTimer($.$id.countdown_taxiwar);
}

/** Spawn the Zebra Cab boss and battle him until he is eliminated. */
async function runBossFight(): Promise<void> {
  let kingCabObjSet: boolean, closeGateDone: boolean, kingcabGoesRadge: boolean;

  $.eviltaxi = Car.Create(ZEBRA, -983.5, -1248.9, 10.4);
  kingcabMan = Char.CreateInsideCar($.eviltaxi, PedType.CivMale, WMOCA);

  $.eviltaxi.setHealth(2000);
  $.eviltaxi.lockDoors(CarLock.LockoutPlayerOnly);
  kingcabMan.setHealth(300);
  $.eviltaxi.setHeading(66.0);
  $.eviltaxi.setCruiseSpeed(0.0);
  $.eviltaxi.setDrivingStyle(DrivingMode.StopForCars);
  kingcabMan.setPersonality(PedStat.ToughGuy);
  $.eviltaxi.setStraightLineDistance(255);

  await asyncWait(500);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);

  if ($.player1.locateAnyMeans3D(-998.5, -1243.2, 10.5, 10.0, 10.0, 4.0, false)) {
    $.player1.setCoordinates(-1028.3, -1237.6, 10.5);
  }
  setFixedCamera({ x: -988.010, y: -1242.028, z: 10.362 }, { x: -987.595, y: -1242.919, z: 10.541 }, SwitchType.JumpCut);
  World.ClearArea(-983.5, -1248.9, 10.4, 30.0, true);
  await asyncWait(1000);

  await slideDepotGate(true);

  if (Audio.HasMissionAudioLoaded(2)) {
    Audio.PlayMissionAudio(2);
    Text.PrintNow('TAX3_4', 4000, TextStyle.Middle);
  }
  await asyncWait(3500);

  if (!Car.IsDead($.eviltaxi)) {
    $.eviltaxi.setCruiseSpeed(30.0);
    $.eviltaxi.gotoCoordinates(-1017.4, -1235.7, 10.5);
  }
  await asyncWait(1000);

  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  restoreCameraBehindPlayer();

  Text.PrintNow('TAXW3_3', 8000, TextStyle.Middle);
  if (!Char.IsDead(kingcabMan)) {
    $.blip_eviltaxi = Blip.AddForChar(kingcabMan);
  }

  kingCabObjSet = false;
  closeGateDone = false;
  kingcabGoesRadge = false;

  while (!Char.IsDead(kingcabMan)) {
    await asyncWait(0);
    if (!Car.IsDead($.eviltaxi) && !Char.IsDead(kingcabMan) && kingcabMan.isInCar($.eviltaxi) && !kingCabObjSet) {
      $.eviltaxi.setCruiseSpeed(40.0);
      $.eviltaxi.setDrivingStyle(DrivingMode.PloughThrough);
      $.eviltaxi.setMission(CarMission.RamPlayerFaraway);
      kingCabObjSet = true;
    }

    if (!$.player1.isInAnyCar()) {
      if (TIMERA > 6000 && !Car.IsDead($.eviltaxi)) {
        $.eviltaxi.setTempAction(TempAction.Reverse, 2000);
        if (TIMERA > 8000) {
          TIMERA = 0;
        }
      }
    } else {
      TIMERA = 0;
    }

    if (!closeGateDone) {
      await slideDepotGate(false);
      closeGateDone = true;
    }

    if (!Car.IsDead($.eviltaxi) && !kingcabGoesRadge && !$.eviltaxi.isHealthGreater(250)) {
      if (!Char.IsDead(kingcabMan)) {
        kingcabMan.setObjLeaveCar($.eviltaxi);
        kingcabMan.setPersonality(PedStat.Psycho);
        kingcabMan.giveWeapon(WeaponType.Katana, 0);
        kingcabMan.setCurrentWeapon(WeaponType.Katana);
        $.eviltaxi.lockDoors(CarLock.Unlocked);
        while (kingcabMan.isInCar($.eviltaxi)) {
          await asyncWait(0);
          if (Char.IsDead(kingcabMan) || Car.IsDead($.eviltaxi)) {
            return;
          }
        }
        if (!Char.IsDead(kingcabMan)) {
          kingcabMan.setObjKillCharOnFoot($.scplayer);
        }
      }
      kingcabGoesRadge = true;
    }
  }
}

/** Play the Kaufman Cabs asset-acquired cutscene and apply mission pass rewards. */
async function playAssetAcquiredAndPass(): Promise<void> {
  await asyncWait(2000);
  $.taxifirm_cash_pickup = Pickup.CreateProtection($.taxicashx, $.taxicashy, $.taxicashz, $.taxifirm_revenue, $.taxifirm_revenue);

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  await fadeOut(500);

  Streaming.LoadScene(-1017.904, 207.165, 15.090);
  setFixedCamera({ x: -1018.540, y: 207.931, z: 15.185 }, { x: -1017.904, y: 207.165, z: 15.090 }, SwitchType.JumpCut);
  await fadeIn(500);

  Audio.PlayMissionPassedTune(1);
  Text.PrintBig('TAX_AS1', 5000, TextStyle.BlueMiddleSmaller);
  await asyncWait(5000);

  Streaming.LoadScene(-1002.412, 192.715, 13.452);
  setFixedCamera({ x: -1003.200, y: 193.281, z: 13.694 }, { x: -1002.412, y: 192.715, z: 13.452 }, SwitchType.JumpCut);
  Text.PrintWithNumberNow('TAX_AS2', $.taxifirm_revenue, 6000, TextStyle.Middle);
  await asyncWait(6000);

  await fadeOut(500);
  Streaming.LoadScene(-1119.7, -1381.3, 11.5);
  Camera.DoFade(500, 1);

  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();

  $.flag_taxiwar_mission3_passed = 1;
  Text.PrintWithNumberBig('M_PASS', 5000, 5000, TextStyle.Middle);
  $.player1.clearWantedLevel();
  $.player1.addScore(5000);
  $.taxiwar_contact_blip.remove();
  $.taxibuy_blip.remove();
  $.taxiwar_contact_blip = Blip.AddShortRangeSpriteForCoord($.taxiwarx, $.taxiwary, $.taxiwarz, $.the_taxiwar_blip);
  $.gen_car1.switch(0);
  $.gen_car110.switch(101);
  $.taxifirm_asset_acquired = 1;
  $.counter_60_percent++;
  Stat.RegisterMissionPassed('TAXI_3');
  Player.SetHasMetDebbieHarry(true);
  Stat.PlayerMadeProgress(1);
}

async function body(): Promise<void> {
  Stat.RegisterMissionGiven();
  ONMISSION = 1;
  await asyncWait(0);

  Text.LoadMissionText('TAXIWA3');
  Shortcut.SetDropoffPointForMission(-1020.8, 191.1, 10.5, 350.0);

  $.counter_taxiwar = 0;
  $.dead_taxicab1 = 0;
  $.dead_taxicab2 = 0;
  $.dead_taxicab3 = 0;
  $.dead_taxicab4 = 0;
  $.dead_taxicab5 = 0;
  $.dead_taxicab6 = 0;
  $.cab1_obj_set = 0;
  $.cab2_obj_set = 0;
  $.cab3_obj_set = 0;
  $.cab4_obj_set = 0;
  $.cab5_obj_set = 0;
  $.cab6_obj_set = 0;

  await playRadioIntro();
  await waitForYardHorn();
  await runAmbushWave();
  await runBossFight();
  await playAssetAcquiredAndPass();
}

function cleanup(): void {
  ONMISSION = 0;
  $.timer_mobile_start = Clock.GetGameTimer();
  $.blip1_taxicab1?.remove();
  $.blip2_taxicab2?.remove();
  $.blip3_taxicab3?.remove();
  $.blip4_taxicab4?.remove();
  $.blip5_taxicab5?.remove();
  $.blip6_taxicab6?.remove();
  $.blip_eviltaxi?.remove();
  releaseModels(TAXI, WMOCA, KAUFMAN, ZEBRA, katana);
  Hud.ClearTimer($.$id.countdown_taxiwar);
  $.flag_taxi1_mission_launched = 0;
  $.cabmagedon_gate?.delete();
  if (!Car.IsDead($.eviltaxi)) {
    $.eviltaxi.lockDoors(CarLock.Unlocked);
  }
  $.cabmagedon_gate = ScriptObject.CreateNoOffset(electricgate, GATE_OPEN_POS.x, GATE_OPEN_POS.y, GATE_OPEN_POS.z);
  $.cabmagedon_gate.setHeading(249.0);
  $.cabmagedon_gate.dontRemove();
  clearMissionAudio(1, 2);
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in assets/taxiwar3.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    Text.PrintBig('M_FAIL', 5000, TextStyle.Middle);
  } finally {
    cleanup();
  }
}
