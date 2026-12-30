import {
  AnimGroup,
  CarLock,
  DrivingMode,
  PedType,
  PlayerMood,
  SwitchType,
  TempAction,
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
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

const DROPOFF: Transform = { x: 21.489, y: 966.28, z: 9.5, heading: 172.7 };
const PIMP_MEET_SPOT = { x: -448.3, y: 1324.6, z: 10.7 };
const STUDIO_DROPOFF = { x: -65.0, y: 934.1, z: 9.8 };

/** Load and play a mission dialogue line with subtitle, clearing both once finished. */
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

/** Play an already-loaded mission audio slot with subtitle, then clear both. */
async function playLoadedDialogue(slot: number, gxt: string, speaker?: Char): Promise<void> {
  Text.PrintNow(gxt, 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && (!speaker || !Char.IsDead(speaker))) {
    await asyncWait(0);
  }
  clearMissionAudio(slot);
  Text.ClearThisPrint(gxt);
}

/** Play the Film Studio intro cutscene (porn_1) and stream mission characters/models. */
async function playStudioIntroCutscene(): Promise<void> {
  await runCutscene({
    name: 'porn_1',
    offset: { x: -69.128, y: 920.965, z: 9.764 },
    sceneLoadPos: { x: -86.0, y: 929.0, z: 9.764 },
    playerPos: { x: -66.0, y: 933.04, z: 10.2, heading: 275.6 },
    fadeInMs: 1500,
    fadeOutMs: 1500,
    postAudio: 'mono_3',
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSdirec', anim: 'CSdirec' },
      { slot: 3, specialId: SPECIAL03, model: 'CSjuggz', anim: 'CSjuggz' },
      { slot: 4, specialId: SPECIAL04, model: 'cmraman', anim: 'cmraman' },
      { slot: 5, specialId: SPECIAL05, model: 'mporna', anim: 'mporna' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'cs_cam', anim: 'cs_cam' },
      { cutObjId: CUTOBJ02, model: 'drchair', anim: 'drchair' },
    ],
    lines: [
      { time: 2533, key: 'POR1_A' },
      { time: 3343, key: 'POR1_B' },
      { time: 6008, key: 'POR1_C' },
      { time: 11226, key: 'POR1_D' },
      { time: 16462, key: 'POR1_E' },
      { time: 18076, key: 'POR1_F' },
      { time: 20247, key: 'POR1_G' },
      { time: 22282, key: 'POR1_H' },
      { time: 24320, key: 'POR1_I' },
      { time: 26352, key: 'POR1_J' },
      { time: 27126, key: 'POR1_K' },
      { time: 30127, key: 'POR1_L' },
      { time: 34028, key: 'POR1_M' },
      { time: 38273, key: 'POR1_N' },
      { time: 40013, key: 'POR1_O' },
      { time: 42086, key: 'POR1_P' },
      { time: 46091, key: 'POR1_Q' },
      { time: 47169, key: 'POR1_R' },
      { time: 50143, key: 'POR1_S' },
      { time: 52720, key: 'POR1_T' },
      { time: 54090, key: 'POR1_U' },
    ],
    endTime: 56976,
  });

  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Streaming.LoadScene(-67.0, 939.297, 10.94);
  Camera.SetBehindPlayer();
  $.player1.setMood(PlayerMood.Calm, 60000);

  await loadModels(WMYPI, BMYCR, HMYRI, sentinel, bat, tec9, STRETCH);
  await loadSpecialChars([
    [1, 'IGCandy'],
    [2, 'IGMerc'],
  ]);
  Streaming.LoadAllModelsNow();
}

/** Drive Downtown and play the Candy Suxxx & pimp confrontation cutscene. */
async function meetCandyAndPimpCutscene(): Promise<void> {
  $.candy_sexxx_blip = Blip.AddForCoord(PIMP_MEET_SPOT.x, PIMP_MEET_SPOT.y, PIMP_MEET_SPOT.z);
  Camera.DoFade(1500, 1);
  Text.PrintNow('POR1_01', 5000, TextStyle.Middle);
  Text.Print('POR1_23', 5000, TextStyle.Middle);
  Char.SetEnterCarRangeMultiplier(3.0);

  while (!$.player1.locateOnFoot3D(PIMP_MEET_SPOT.x, PIMP_MEET_SPOT.y, PIMP_MEET_SPOT.z, 1.0, 1.0, 2.0, true)) {
    await asyncWait(0);
    if ($.player1.locateInCar3D(PIMP_MEET_SPOT.x, PIMP_MEET_SPOT.y, PIMP_MEET_SPOT.z, 20.0, 20.0, 20.0, false)) {
      $.player_car_porn1 = $.player1.storeCarIsIn();
    }
  }

  await Promise.all([loadMissionAudio(1, 'PORN1_1'), loadMissionAudio(2, 'PORN1_2')]);

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);

  if (!Car.IsDead($.player_car_porn1) && $.player_car_porn1.locate2D(PIMP_MEET_SPOT.x, PIMP_MEET_SPOT.y, 30.0, 30.0, false)) {
    $.player_car_porn1.setCoordinates(-441.9, 1337.0, 10.7);
    $.player_car_porn1.setHeading(289.8);
  }

  World.ClearAreaOfCars(-584.8, 1320.7, 5.5, -309.7, 1360.2, 15.5);
  World.SetCarDensityMultiplier(0.0);

  $.player1.setCoordinates(PIMP_MEET_SPOT.x, PIMP_MEET_SPOT.y, PIMP_MEET_SPOT.z);
  $.player1.setHeading(19.7);
  setFixedCamera({ x: -445.3, y: 1321.8, z: 13.0 }, { x: -450.3, y: 1327.7, z: 12.0 }, SwitchType.JumpCut);
  Text.PrintNow('POR1_26', 5000, TextStyle.Middle);

  $.candy_stretch_limo = Car.Create(STRETCH, -492.4, 1335.8, 10.4);
  $.candy_stretch_limo.setDrivingStyle(DrivingMode.AvoidCars);
  $.candy_stretch_limo.setHeading(276.1);
  $.candy_limo_driver = Char.CreateInsideCar($.candy_stretch_limo, PedType.CivMale, HMYRI);
  $.candy_stretch_limo.changeColor(34, 34);
  $.candy_sexxx = Char.CreateAsPassenger($.candy_stretch_limo, PedType.CivFemale, SPECIAL01, 2);
  $.candy_sexxx.setAsPlayerFriend($.player1, true);
  $.candy_sexxx.clearThreatSearch();
  $.candy_sexxx.setOnlyDamagedByPlayer(true);
  $.candy_sexxx.setAnimGroup(AnimGroup.SexyWoman);
  $.candy_sexxx.setRunning(true);
  $.candy_sexxx.setNeverTargeted(true);
  $.candy_sexxx.setInPlayersGroupCanFight(false);
  $.candy_stretch_limo.setForwardSpeed(15.0);
  $.candy_stretch_limo.setCruiseSpeed(15.0);
  $.candy_stretch_limo.gotoCoordinates(-448.4, 1340.6, 10.4);

  TIMERB = 0;
  while (TIMERB <= 7000 && !Car.IsDead($.candy_stretch_limo)) {
    await asyncWait(0);
    if ($.candy_stretch_limo.locate3D(-448.4, 1340.6, 10.4, 4.0, 4.0, 4.0, false)) {
      $.candy_stretch_limo.setCruiseSpeed(0.0);
      break;
    }
    $.candy_stretch_limo.gotoCoordinates(-448.4, 1340.6, 10.4);
  }

  if (!Car.IsDead($.candy_stretch_limo) && !Char.IsDead($.candy_sexxx)) {
    $.candy_stretch_limo.setCruiseSpeed(0.0);
    $.candy_sexxx.setObjLeaveCar($.candy_stretch_limo);
  }

  while (!Car.IsDead($.candy_stretch_limo) && $.candy_stretch_limo.getNumberOfPassengers() !== 0) {
    await asyncWait(0);
  }

  if (!Char.IsDead($.candy_sexxx)) {
    Camera.RestoreJumpcut();
    $.candy_sexxx.setObjGotoCharOnFoot($.scplayer);
    $.scplayer.setObjGotoCharOnFoot($.candy_sexxx);
    if (!Car.IsDead($.candy_stretch_limo)) {
      $.candy_stretch_limo.setCruiseSpeed(15.0);
      $.candy_stretch_limo.gotoCoordinates(-338.6, 1133.1, 8.5);
    }

    $.pap_car = Car.Create(sentinel, -492.4, 1335.8, 10.4);
    $.pap_car.setHeading(276.1);
    $.pap_car.setDrivingStyle(DrivingMode.AvoidCars);
    $.pap_car.setOnlyDamagedByPlayer(true);
    $.pap_man = Char.CreateInsideCar($.pap_car, PedType.CivMale, WMYPI);
    $.pap_man.giveWeapon(WeaponType.Tec9, 30000);
    $.pap_man.setOnlyDamagedByPlayer(true);

    $.pap_guard1 = Char.CreateAsPassenger($.pap_car, PedType.CivMale, BMYCR, 0);
    $.pap_guard1.giveWeapon(WeaponType.BaseballBat, 1);
    $.pap_guard1.clearThreatSearch();
    $.pap_guard2 = Char.CreateAsPassenger($.pap_car, PedType.CivMale, BMYCR, 1);
    $.pap_guard2.giveWeapon(WeaponType.BaseballBat, 1);
    $.pap_guard2.clearThreatSearch();
    $.pap_guard3 = Char.CreateAsPassenger($.pap_car, PedType.CivMale, BMYCR, 2);
    $.pap_guard3.giveWeapon(WeaponType.Tec9, 30000);
    $.pap_guard3.clearThreatSearch();

    $.pap_man_blip = Blip.AddForChar($.pap_man);
    $.candy_stretch_limo.setForwardSpeed(15.0);
    $.pap_car.setCruiseSpeed(15.0);
    $.pap_car.gotoCoordinates(-448.4, 1340.6, 10.4);
  }

  TIMERB = 0;
  while (TIMERB <= 7000) {
    await asyncWait(0);
    if (!Char.IsDead($.candy_sexxx) && $.player1.locateAnyMeansChar2D($.candy_sexxx, 2.0, 2.0, false)) {
      $.candy_sexxx.setObjNoObj();
      $.scplayer.setObjNoObj();
      $.scplayer.turnToFaceChar($.candy_sexxx);
      $.candy_sexxx.turnToFacePlayer($.player1);
      break;
    }
  }

  setFixedCamera({ x: -450.2, y: 1328.1, z: 12.8 }, { x: -449.9, y: 1330.8, z: 12.2 }, SwitchType.JumpCut);
  $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
  await playLoadedDialogue(1, 'POR1_04');

  $.scplayer.setWaitState(WaitState.False, 100);
  if (!Char.IsDead($.candy_sexxx)) {
    $.candy_sexxx.setWaitState(WaitState.PlayAnimChat, 10000);
  }
  if (!Char.IsDead($.pap_man) && !Car.IsDead($.pap_car)) {
    $.pap_man.setObjLeaveCar($.pap_car);
  }

  Text.PrintNow('POR1_05', 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(2);
  while (!Audio.HasMissionAudioFinished(2) && !Char.IsDead($.candy_sexxx)) {
    if (!Char.IsDead($.pap_man)) {
      $.pap_man.turnToFaceChar($.scplayer);
    }
    await asyncWait(0);
  }
  clearMissionAudio(2);
  Text.ClearThisPrint('POR1_05');

  await Promise.all([loadMissionAudio(1, 'PRN1_3A'), loadMissionAudio(2, 'PORN1_3')]);

  if (!Char.IsDead($.candy_sexxx)) {
    $.candy_sexxx.setWaitState(WaitState.False, 100);
    if (!Char.IsDead($.pap_man)) {
      $.candy_sexxx.turnToFaceChar($.pap_man);
    }
  }
  await playLoadedDialogue(2, 'POR1_06', $.pap_man);

  $.scplayer.turnToFaceCoord(-448.4, 1340.6, 10.4);
  $.scplayer.setObjGotoCoordOnFoot(-448.4, 1333.6);
  await playLoadedDialogue(1, 'POR1_07');

  await loadMissionAudio(2, 'PRN1_21');
  if (!Char.IsDead($.pap_man) && !Car.IsDead($.pap_car)) {
    $.pap_man.setObjEnterCarAsDriver($.pap_car);
  }
  await playLoadedDialogue(2, 'POR1_7B', $.pap_man);

  if (!Char.IsDead($.pap_guard1) && !Char.IsDead($.pap_guard2) && !Char.IsDead($.pap_guard3)) {
    $.pap_guard1.setObjKillPlayerOnFoot($.player1);
    $.pap_guard2.setObjKillPlayerOnFoot($.player1);
    $.pap_guard3.setObjKillPlayerOnFoot($.player1);
  }

  if (Char.IsDead($.candy_sexxx)) {
    Text.PrintNow('POR1_03', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
  $.candy_sexxx.setStayInSamePlace(true);
  $.candy_sexxx_waitstate = 1;

  await asyncWait(1000);
  if (!Car.IsDead($.candy_stretch_limo) && !$.candy_stretch_limo.isOnScreen()) {
    if (!Char.IsDead($.candy_limo_driver)) {
      $.candy_limo_driver.delete();
    }
    $.candy_stretch_limo.delete();
  }

  $.scplayer.setObjNoObj();
  World.SetCarDensityMultiplier(1.0);
  $.player_car_porn1?.markAsNoLongerNeeded();
  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  $.candy_sexxx_blip.remove();
  Text.PrintNow('POR1_02', 7000, TextStyle.Middle);
  if (!Car.IsDead($.pap_car)) {
    StuckCarCheck.Add($.pap_car, 1.5, 4000);
  }
}

/** Keep Candy waiting safely at the Downtown spot, or fail if she dies. */
function keepCandyAtSpot(): void {
  if (Char.IsDead($.candy_sexxx)) {
    Text.PrintNow('POR1_03', 5000, TextStyle.Middle);
    return FAIL('mission_failed');
  }
  if ($.candy_sexxx.locateStoppedOnFoot2D(PIMP_MEET_SPOT.x, PIMP_MEET_SPOT.y, 3.0, 3.0, false)) {
    if ($.candy_sexxx_waitstate === 0) {
      $.candy_sexxx.turnToFaceCoord(-448.4, 1340.6, 10.7);
      $.candy_sexxx.setStayInSamePlace(true);
      $.candy_sexxx_waitstate = 1;
    }
  } else {
    $.candy_sexxx.setStayInSamePlace(false);
    $.candy_sexxx.setObjRunToCoord(PIMP_MEET_SPOT.x, PIMP_MEET_SPOT.y);
    $.candy_sexxx_waitstate = 0;
  }
}

/** Respawn an offscreen pimp guard back into the pimp's vehicle. */
function respawnPimpGuard(guard: Char, seat: number): Char {
  if (!Char.IsDead(guard)) {
    if (!guard.isInCar($.pap_car) && !$.player1.locateAnyMeansChar2D(guard, 60.0, 60.0, false)) {
      guard.explodeHead();
      guard.markAsNoLongerNeeded();
      guard = Char.CreateAsPassenger($.pap_car, PedType.CivMale, BMYCR, seat);
      guard.giveWeapon(WeaponType.Tec9, 30000);
    }
  } else {
    guard.markAsNoLongerNeeded();
    guard = Char.CreateAsPassenger($.pap_car, PedType.CivMale, BMYCR, seat);
    guard.giveWeapon(WeaponType.Tec9, 30000);
  }
  return guard;
}

/** Chase and eliminate Candy's pimp while protecting Candy. */
async function huntDownPimp(): Promise<void> {
  let coords: { x: number; y: number; z: number };

  while (!Char.IsDead($.pap_man)) {
    await asyncWait(0);

    if ($.porn1_goals === 0 && !Car.IsDead($.pap_car)) {
      $.pap_car.setOnlyDamagedByPlayer(!$.player1.locateAnyMeansCar2D($.pap_car, 80.0, 80.0, false));
      $.pap_car_health = $.pap_car.getHealth();
      if ($.pap_car_health > 300 && $.pap_man.isInCar($.pap_car)) {
        $.pap_guards_count = $.pap_car.getNumberOfPassengers();
        if ($.pap_guards_count === 3) {
          if ($.player1.locateAnyMeansCar2D($.pap_car, 50.0, 50.0, false)) {
            if ($.timera_reset === 0) {
              TIMERA = 0;
              $.timera_reset = 1;
            }
            $.pap_car.setCruiseSpeed(0.0);
            if (!$.player1.isInAnyCar() || TIMERA > 3000) {
              if (!Char.IsDead($.pap_guard1) && !Char.IsDead($.pap_guard2) && !Char.IsDead($.pap_guard3)) {
                $.pap_guard1.setObjKillPlayerOnFoot($.player1);
                $.pap_guard2.setObjKillPlayerOnFoot($.player1);
                $.pap_guard3.setObjKillPlayerOnFoot($.player1);
                $.pap_guards_count = 0;
                $.random_car_wander = 0;
                $.timera_reset = 0;
              }
            }
          } else {
            $.pap_car.setCruiseSpeed(20.0);
          }
        } else {
          if ($.random_car_wander === 0) {
            $.pap_car.wanderRandomly();
            $.random_car_wander = 1;
          }
          $.pap_car.setCruiseSpeed(40.0);
          if (!$.player1.locateAnyMeansCar2D($.pap_car, 100.0, 100.0, false) && !$.pap_car.isOnScreen()) {
            $.pap_guard1 = respawnPimpGuard($.pap_guard1, 0);
            $.pap_guard2 = respawnPimpGuard($.pap_guard2, 1);
            $.pap_guard3 = respawnPimpGuard($.pap_guard3, 2);
          }
        }

        if ($.porn1_goals === 0 && StuckCarCheck.IsCarStuck($.pap_car)) {
          $.pap_car.setTempAction(TempAction.Reverse, 1000);
        }
        if ($.pap_car.isUpsidedown()) {
          $.pap_man.setObjLeaveCar($.pap_car);
          StuckCarCheck.Remove($.pap_car);
          $.porn1_goals = 1;
        }
      } else {
        if ($.pap_car_health <= 300) {
          $.pap_man.setObjLeaveCar($.pap_car);
        }
        StuckCarCheck.Remove($.pap_car);
        $.porn1_goals = 1;
      }
    }

    if ($.porn1_goals === 1) {
      if ($.pap_blip_flag === 0) {
        $.pap_man_blip.remove();
        $.pap_man_blip = Blip.AddForChar($.pap_man);
        $.pap_car.markAsNoLongerNeeded();
        $.pap_blip_flag = 1;
      }
      if (!$.pap_man.isSittingInAnyCar()) {
        $.pap_car.markAsNoLongerNeeded();
        await asyncWait(0);
        if (!Char.IsDead($.pap_man)) {
          coords = $.pap_man.getCoordinates();
          $.pap_car = World.GetRandomCarOfTypeInArea(
            coords.x - 20.0,
            coords.y - 20.0,
            coords.x + 20.0,
            coords.y + 20.0,
            -1
          ) as any;
          if (+$.pap_car === -1 || $.pap_car.getMaximumNumberOfPassengers() < 3 || $.pap_car.getHealth() < 300) {
            $.pap_car.markAsNoLongerNeeded();
            if (+$.pap_car !== -1 && $.pap_car.getMaximumNumberOfPassengers() < 3) {
              $.pap_man.setObjNoObj();
            }
            $.pap_man.setObjFleeOnFootTillSafe();
          } else {
            $.pap_car.lockDoors(CarLock.Unlocked);
            $.pap_car.setCruiseSpeed(0.0);
            $.pap_man.setObjNoObj();
            $.pap_man.setObjEnterCarAsDriver($.pap_car);
            $.pap_man.setRunning(true);
          }
        }
      } else {
        $.pap_man_blip.remove();
        if (!Car.IsDead($.pap_car)) {
          $.pap_man_blip = Blip.AddForChar($.pap_man);
          $.pap_car.setDrivingStyle(DrivingMode.AvoidCars);
          StuckCarCheck.Add($.pap_car, 1.5, 4000);
        }
        $.pap_blip_flag = 0;
        $.porn1_goals = 0;
        $.random_car_wander = 0;
      }
    }

    keepCandyAtSpot();
  }
}

/** Play Candy's driving complaints when the player's car takes damage at speed. */
async function checkCandyDrivingComments(
  stage: number,
  clip1: string,
  gxt1: string,
  clip2: string,
  gxt2: string
): Promise<number> {
  if (stage >= 2 || Char.IsDead($.candy_sexxx) || !$.candy_sexxx.isInPlayersGroup($.player1) || !$.player1.isInAnyCar()) {
    return stage;
  }
  $.tits_car = $.player1.storeCarIsInNoSave();
  if (!$.candy_sexxx.isInCar($.tits_car)) {
    return stage;
  }
  $.tits_car_health = $.tits_car.getHealth();
  $.tits_car_speed = $.tits_car.getSpeed();
  if ($.tits_car_speed <= 15.0) {
    return stage;
  }
  if (stage === 0 && $.tits_car_health < 700) {
    await playDialogueLine(1, clip1, gxt1, $.candy_sexxx);
    return 1;
  }
  if (stage === 1 && $.tits_car_health < 400) {
    await playDialogueLine(1, clip2, gxt2, $.candy_sexxx);
    return 2;
  }
  return stage;
}

/** Return to Candy, recruit her, and escort her to Mercedes at the pizza shop. */
async function collectCandyAndDriveToMercedes(): Promise<void> {
  Text.PrintNow('POR1_24', 7000, TextStyle.Middle);
  $.pap_man_blip.remove();

  if (!Char.IsDead($.candy_sexxx)) {
    $.candy_sexxx.setWaitState(WaitState.False, 1);
    $.candy_sexxx.setHeading(14.9);
    $.candy_sexxx.setStayInSamePlace(false);
    $.candy_sexxx_blip = Blip.AddForCoord(PIMP_MEET_SPOT.x, PIMP_MEET_SPOT.y, PIMP_MEET_SPOT.z);
  }

  while (!$.player1.locateOnFoot3D(-448.3, 1326.6, 10.7, 1.0, 1.0, 2.0, true)) {
    await asyncWait(0);
    keepCandyAtSpot();
  }

  $.candy_sexxx.followPlayer($.player1);
  $.flag_candy_sexxx_in_group = 1;
  $.candy_sexxx_blip.remove();

  await playDialogueLine(1, 'PRN1_16', 'POR1_27', $.candy_sexxx);
  Text.Print('POR1_12', 5000, TextStyle.Middle);

  $.pap_guard1.markAsNoLongerNeeded();
  $.pap_guard2.markAsNoLongerNeeded();
  $.pap_guard3.markAsNoLongerNeeded();
  $.pap_car.markAsNoLongerNeeded();

  $.mercedes = Char.Create(PedType.CivFemale, SPECIAL02, -902.3, 800.2, 10.4);
  $.mercedes.setHeading(95.9);
  $.mercedes.setAsPlayerFriend($.player1, true);
  $.mercedes.setAnimGroup(AnimGroup.SexyWoman);
  $.mercedes.setRunning(true);
  $.mercedes.setInPlayersGroupCanFight(false);
  $.mercedes.setWaitState(WaitState.PlayAnimChat, 86400000);
  $.mercedes.setNeverTargeted(true);

  $.pap_car = Car.Create(sentinel, -858.0, 796.5, 10.9);
  $.pap_car.setHeading(187.1);

  $.pap_guard1 = Char.CreateRandom(-887.5, 800.5, 10.3);
  $.pap_guard2 = Char.CreateRandom(-888.5, 800.5, 10.3);
  $.pap_guard3 = Char.CreateRandom(-888.6, 801.2, 10.3);
  Game.SetCharsChatting($.pap_guard1, $.pap_guard2, 86400000);
  Game.SetCharsChatting($.pap_guard3, $.pap_guard2, 86400000);

  $.mercedes_blip = Blip.AddForCoord(-900.8, 796.0, 10.3);

  while (!$.player1.locateOnFoot3D(-900.8, 796.0, 10.3, 1.0, 1.0, 2.0, Boolean($.flag_candy_sexxx_in_group))) {
    await asyncWait(0);
    if (Char.IsDead($.candy_sexxx)) {
      Text.PrintNow('POR1_03', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if (Char.IsDead($.mercedes)) {
      Text.PrintNow('POR1_18', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    $.mercedes.setWaitState(WaitState.UseAtm, 86400000);

    if ($.flag_candy_sexxx_in_group === 1 && !$.candy_sexxx.isInPlayersGroup($.player1)) {
      await playDialogueLine(1, 'PRN1_13', 'POR1_20', $.candy_sexxx);
      Text.Print('POR1_25', 4000, TextStyle.Middle);
      $.mercedes_blip.remove();
      $.candy_sexxx_blip.remove();
      if (!Char.IsDead($.candy_sexxx)) {
        $.candy_sexxx_blip = Blip.AddForChar($.candy_sexxx);
      }
      $.flag_candy_sexxx_in_group = 0;
    } else if ($.flag_candy_sexxx_in_group === 0 && $.player1.locateAnyMeansChar3D($.candy_sexxx, 8.0, 8.0, 8.0, false)) {
      $.candy_sexxx.followPlayer($.player1);
      await playDialogueLine(2, 'PRN1_12', 'POR1_19', $.candy_sexxx);
      $.mercedes_blip.remove();
      $.candy_sexxx_blip.remove();
      if (!Char.IsDead($.mercedes)) {
        $.mercedes_blip = Blip.AddForChar($.mercedes);
      }
      $.flag_candy_sexxx_in_group = 1;
    }

    $.candy_tits1 = await checkCandyDrivingComments($.candy_tits1, 'PRN1_17', 'POR1_28', 'PRN1_19', 'POR1_30');
  }

  $.mercedes_blip.remove();
}

/** Play the cutscene recruiting Mercedes outside the pizza shop. */
async function meetMercedesCutscene(): Promise<void> {
  $.player1.setCoordinates(-900.8, 796.0, 10.3);
  World.SetPedDensityMultiplier(0.0);
  if (!Char.IsDead($.mercedes)) {
    $.mercedes.setCoordinates(-902.3, 800.2, 10.4);
  }
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  setFixedCamera({ x: -897.3, y: 799.7, z: 12.5 }, { x: -902.4, y: 798.0, z: 11.4 }, SwitchType.JumpCut);

  await Promise.all([loadMissionAudio(1, 'PORN1_4'), loadMissionAudio(2, 'PORN1_5')]);

  if (!Char.IsDead($.mercedes)) {
    $.scplayer.turnToFaceChar($.mercedes);
  }
  $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
  await playLoadedDialogue(1, 'POR1_08');

  $.scplayer.setWaitState(WaitState.False, 100);
  if (!Char.IsDead($.mercedes)) {
    $.mercedes.clearWaitState();
  }
  await asyncWait(100);
  if (!Char.IsDead($.mercedes)) {
    $.mercedes.setObjGotoCharOnFoot($.scplayer);
  }
  await playLoadedDialogue(2, 'POR1_09', $.mercedes);

  await Promise.all([loadMissionAudio(1, 'PORN1_6'), loadMissionAudio(2, 'PORN1_7')]);
  $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
  await playLoadedDialogue(1, 'POR1_10');

  $.scplayer.setWaitState(WaitState.False, 100);
  await playLoadedDialogue(2, 'POR1_11', $.mercedes);

  $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
  await playDialogueLine(1, 'PORN1_8', 'POR1_14');
  $.scplayer.setWaitState(WaitState.False, 100);

  World.SetPedDensityMultiplier(1.0);
  if (!Char.IsDead($.mercedes)) {
    $.mercedes.followPlayer($.player1);
  }
  $.flag_mercedes_in_group = 1;
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
}

/** Drive both Candy and Mercedes back to InterGlobal Films and play the ending cutscene. */
async function driveGirlsToStudioAndFinish(): Promise<void> {
  Text.Print('POR1_13', 5000, TextStyle.Middle);
  $.pron_studio = Blip.AddForCoord(-60.2, 934.5, 10.6);

  while (true) {
    await asyncWait(0);
    $.candy_tits2 = await checkCandyDrivingComments($.candy_tits2, 'PRN1_18', 'POR1_29', 'PRN1_20', 'POR1_31');

    if (Char.IsDead($.candy_sexxx)) {
      Text.PrintNow('POR1_03', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if ($.flag_candy_sexxx_in_group === 1 && !$.candy_sexxx.isInPlayersGroup($.player1)) {
      await playDialogueLine(1, 'PRN1_13', 'POR1_20', $.candy_sexxx);
      Text.Print('POR1_25', 4000, TextStyle.Middle);
      $.candy_sexxx_blip.remove();
      $.pron_studio.remove();
      if (!Char.IsDead($.candy_sexxx)) {
        $.candy_sexxx_blip = Blip.AddForChar($.candy_sexxx);
      }
      $.flag_candy_sexxx_in_group = 0;
    } else if ($.flag_candy_sexxx_in_group === 0 && $.player1.locateAnyMeansChar3D($.candy_sexxx, 8.0, 8.0, 8.0, false)) {
      $.candy_sexxx.followPlayer($.player1);
      await playDialogueLine(2, 'PRN1_12', 'POR1_19', $.candy_sexxx);
      $.candy_sexxx_blip.remove();
      $.pron_studio.remove();
      if ($.flag_mercedes_in_group === 1) {
        $.pron_studio = Blip.AddForCoord(-60.2, 934.5, 10.6);
      }
      $.flag_candy_sexxx_in_group = 1;
    }

    if (Char.IsDead($.mercedes)) {
      Text.PrintNow('POR1_18', 5000, TextStyle.Middle);
      return FAIL('mission_failed');
    }
    if ($.flag_mercedes_in_group === 1 && !$.mercedes.isInPlayersGroup($.player1)) {
      await playDialogueLine(1, 'PRN1_14', 'POR1_21', $.mercedes);
      Text.PrintNow('TAXW3_1', 4000, TextStyle.Middle);
      $.mercedes_blip.remove();
      $.pron_studio.remove();
      if (!Char.IsDead($.mercedes)) {
        $.mercedes_blip = Blip.AddForChar($.mercedes);
      }
      $.flag_mercedes_in_group = 0;
    } else if ($.flag_mercedes_in_group === 0 && $.player1.locateAnyMeansChar3D($.mercedes, 8.0, 8.0, 8.0, false)) {
      $.mercedes.followPlayer($.player1);
      await playDialogueLine(2, 'PRN1_15', 'POR1_22', $.mercedes);
      $.mercedes_blip.remove();
      $.pron_studio.remove();
      if ($.flag_candy_sexxx_in_group === 1) {
        $.pron_studio = Blip.AddForCoord(-60.2, 934.5, 10.6);
      }
      $.flag_mercedes_in_group = 1;
    }

    if (
      $.flag_mercedes_in_group === 1 &&
      $.flag_candy_sexxx_in_group === 1 &&
      $.player1.locateAnyMeans3D(STUDIO_DROPOFF.x, STUDIO_DROPOFF.y, STUDIO_DROPOFF.z, 5.0, 5.0, 5.0, true) &&
      $.candy_sexxx.locateAnyMeans3D(STUDIO_DROPOFF.x, STUDIO_DROPOFF.y, STUDIO_DROPOFF.z, 5.0, 5.0, 5.0, false) &&
      $.mercedes.locateAnyMeans3D(STUDIO_DROPOFF.x, STUDIO_DROPOFF.y, STUDIO_DROPOFF.z, 5.0, 5.0, 5.0, false)
    ) {
      if ($.player1.isInAnyCar()) {
        $.player_car_porn1 = $.player1.storeCarIsIn();
        $.player_z = $.player_car_porn1.getHeading();
      }
      break;
    }
  }

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  if (!Car.IsDead($.player_car_porn1)) {
    $.player_car_porn1.setCoordinates(-54.0, 942.1, 9.8);
    $.player_car_porn1.setHeading($.player_z);
  }
  setFixedCamera({ x: -50.7, y: 927.4, z: 10.1 }, { x: -85.3, y: 960.7, z: 22.7 }, SwitchType.JumpCut);

  await Promise.all([loadMissionAudio(1, 'PRN1_10'), loadMissionAudio(2, 'PORN1_9')]);
  await playLoadedDialogue(2, 'POR1_15', $.mercedes);
  await playLoadedDialogue(1, 'POR1_16');

  if (!Char.IsDead($.candy_sexxx)) {
    $.candy_sexxx.leaveGroup();
    if ($.candy_sexxx.isInAnyCar()) {
      $.candy_sexxx.setObjLeaveAnyCar();
    }
  }
  if (!Char.IsDead($.mercedes)) {
    $.mercedes.leaveGroup();
    if ($.mercedes.isInAnyCar()) {
      $.mercedes.setObjLeaveAnyCar();
    }
  }
  while ($.candy_sexxx.isInAnyCar() || $.mercedes.isInAnyCar()) {
    await asyncWait(0);
  }

  setFixedCamera({ x: -63.3, y: 933.9, z: 12.9 }, { x: -78.1, y: 930.8, z: 10.5 }, SwitchType.JumpCut);
  if (!Char.IsDead($.mercedes)) {
    $.mercedes.setCoordinates(-62.3, 933.6, 9.9);
    $.mercedes.setObjNoObj();
    $.mercedes.setObjGotoCoordOnFoot(-75.25, 930.9);
  }
  if (!Char.IsDead($.candy_sexxx)) {
    $.candy_sexxx.setCoordinates(-62.3, 935.6, 9.9);
    $.candy_sexxx.setObjNoObj();
    $.candy_sexxx.setObjGotoCoordOnFoot(-75.25, 930.9);
  }

  TIMERB = 0;
  while (!$.candy_sexxx.locateAnyMeans2D(-75.25, 930.9, 1.0, 1.0, false) && TIMERB < 8000) {
    await asyncWait(0);
  }

  await playDialogueLine(1, 'PRN1_11', 'POR1_17', $.candy_sexxx);
  $.candy_sexxx.delete();
  $.mercedes.delete();
  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Text.ClearPrints();
  $.flag_porn_mission1_passed = 1;
}

async function body(): Promise<void> {
  Text.ClearThisPrint('M_FAIL');
  $.pap_guards_count = 0;
  $.pap_blip_flag = 0;
  $.porn1_goals = 0;
  $.pap_car_health = 0;
  $.random_car_wander = 0;
  $.timera_reset = 0;
  $.candy_sexxx_waitstate = 0;
  $.flag_candy_sexxx_in_group = 0;
  $.flag_mercedes_in_group = 0;
  $.candy_out_limo = 0;
  $.candy_tits1 = 0;
  $.candy_tits2 = 0;

  await playStudioIntroCutscene();
  await meetCandyAndPimpCutscene();
  await huntDownPimp();
  await collectCandyAndDriveToMercedes();
  await meetMercedesCutscene();
  await driveGirlsToStudioAndFinish();
}

function cleanup(): void {
  $.player1.setControl(true);
  releaseModels(WMYPI, BMYCR, HMYRI, sentinel, bat, tec9, STRETCH);
  $.candy_sexxx?.removeElegantly();
  $.mercedes?.removeElegantly();
  unloadSpecialChars(1, 2);
  $.candy_sexxx_blip?.remove();
  $.mercedes_blip?.remove();
  $.pap_man_blip?.remove();
  $.pron_studio?.remove();
  $.timer_mobile_start = Clock.GetGameTimer();
}

export default async function (): Promise<void> {
  await runMission(
    {
      name: 'assets/porn1.ts',
      textTable: 'PORN1',
      dropoff: DROPOFF,
      reward: 1000,
      passedKey: 'PORN_1',
      progress: 1,
    },
    body,
    cleanup
  );
}
