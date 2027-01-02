import {
  Button,
  CarLock,
  DrivingMode,
  HudObject,
  Interior,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  PickupType,
  RadarSprite,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  clearArea,
  fadeIn,
  fadeOut,
  loadModels,
  loadSpecialChars,
  locatePlayerAnyMeans,
  releaseModels,
  restoreCameraBehindPlayer,
  runCutscene,
  runMission,
  setFixedCamera,
  spawnPed,
  spawnVehicle,
  unloadSpecialChars,
  vec3,
} from '../../core/index.mts';
import { $, FAIL, verbose } from '../../utils';

const THREAT_PLAYER1 = 1;
const LAW3_DROPOFF: Transform = { x: 110.6, y: -824.2, z: 9.6, heading: 327.9 };
const JUROR1_CAR_POS: Transform = { x: 189.3, y: -1033.0, z: 9.4, heading: 261.0 };
const JUROR2_CAR_POS: Transform = { x: 536.4, y: 217.4, z: 13.6, heading: 270.0 };
const LAW3_MODELS = [HMORI, BMYBU, admiral, BFYBE, spand, glendale, HMYAP, hammer, sentinel, WMOGO];
const RANDOM_LAW3_KEYS = ['LAW3_1', 'LAW3_2', 'LAW3_3', 'LAW3_4', 'LAW3_5', 'LAW3_6'] as const;

const LAW3_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 3008, key: 'LAW3_A' },
  { time: 9424, key: 'LAW3_B' },
  { time: 13402, key: 'LAW3_C' },
  { time: 15408, key: 'LAW3_D' },
  { time: 18308, key: 'LAW3_E' },
  { time: 22306, key: 'LAW3_F' },
  { time: 24656, key: 'LAW3_G' },
  { time: 26240, key: 'LAW3_H' },
  { time: 30832, key: 'LAW3_I' },
  { time: 33842, key: 'LAW3_J' },
  { time: 38624, key: 'LAW3_K' },
  { time: 40752, key: 'LAW3_L' },
  { time: 43488, key: 'LAW3_M' },
  { time: 49133, key: 'LAW3_N' },
];

interface JurorScreamStage {
  threshold: number;
  stage: number;
  audioKey: string;
}

const JUROR1_SCREAMS: JurorScreamStage[] = [
  { threshold: 950, stage: 0, audioKey: 'LAW3_11' },
  { threshold: 850, stage: 1, audioKey: 'LAW3_13' },
  { threshold: 750, stage: 2, audioKey: 'LAW3_12' },
];

let hitNRunCar: Car | undefined;
let spandDriver: Char | undefined;
let hammerPickup: Pickup | undefined;
let hammer1Pickup: Pickup | undefined;
let hammer2Pickup: Pickup | undefined;

let playedSmashPrint = 0;
let juryBloke1FirstHit = 0;
let juryBloke1SecondHit = 0;
let juryBloke1ThirdHit = 0;
let setCharsChatting = 0;
let juryBloke1RunToCar = 0;
let talkGuyRanAway = 0;
let unfreezeCar = 0;

function nextRandomSample(): number {
  return Math.floor(Math.random() * RANDOM_LAW3_KEYS.length);
}

async function loadRandomSamples(): Promise<void> {
  const key = RANDOM_LAW3_KEYS[$.random_samples];
  if (key) {
    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, key as any);
  }
}

function assertJuror1Alive(): void {
  if (Char.IsDead($.jury_bloke1) || $.jury_bloke1.isLeavingVehicleToDie()) {
    Text.PrintNow('LAW3_8', 5000, TextStyle.BottomRight);
    FAIL('mission_failed');
  }
}

async function waitWithJuror1Check(ms: number): Promise<void> {
  TIMERB = 0;
  while (TIMERB <= ms) {
    await asyncWait(0);
    assertJuror1Alive();
  }
}

function spawnHammerAt(x: number, y: number, z: number): Pickup {
  return Pickup.Create(hammer, PickupType.Once, x, y, z);
}

async function runHitAndRunIntro(): Promise<void> {
  let hitNRunBloke: Char;
  let hammerBloke: Char;
  let pos: Vec3;
  let hammerSpawned = 0;

  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(117.1, -825.6, 9.8);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW3_24' as any);
  await asyncWait(0);

  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Camera.SetInFrontOfPlayer();
  Camera.DoFade(1000, 1);

  setFixedCamera(vec3(110.714, -816.945, 14.589), vec3(111.238, -817.658, 14.123));

  clearArea(vec3(95.8, -843.2, 10.0), 20.0);
  hitNRunCar = spawnVehicle(glendale, { x: 95.8, y: -843.2, z: 10.0, heading: 316.0 });
  hitNRunBloke = Char.CreateInsideCar(hitNRunCar, PedType.CivMale, WMOGO);

  clearArea(vec3(113.7, -825.0, 9.7), 10.0);
  hammerBloke = spawnPed(PedType.CivMale, HMYAP, { x: 113.7, y: -825.0, z: 9.7, heading: 67.0 });
  hammerBloke.clearThreatSearch();
  hammerBloke.setWaitState(WaitState.CrossRoadLook, 3000);

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  await asyncWait(1000);

  if (!Char.IsDead(hammerBloke)) {
    hammerBloke.setObjGotoCoordOnFoot(104.0, -819.8);
  }
  if (!Car.IsDead(hitNRunCar)) {
    hitNRunCar.setCruiseSpeed(40.0);
    hitNRunCar.setDrivingStyle(DrivingMode.PloughThrough);
    hitNRunCar.setForwardSpeed(20.0);
    pos = hammerBloke.getCoordinates();
    $.talk_guyx = pos.x;
    $.talk_guyy = pos.y;
    $.talk_guyz = pos.z;
    hitNRunCar.gotoCoordinatesAccurate($.talk_guyx, $.talk_guyy, $.talk_guyz);
  }

  TIMERA = 0;
  while (TIMERA <= 3000 || (hammerSpawned === 0 && TIMERA <= 5000)) {
    await asyncWait(0);
    if (Char.IsDead(hammerBloke) && hammerSpawned === 0) {
      pos = World.GetDeadCharPickupCoords(hammerBloke);
      $.hammer_blokex = pos.x === 0 && pos.y === 0 ? 111.632 : pos.x;
      $.hammer_blokey = pos.x === 0 && pos.y === 0 ? -826.843 : pos.y;
      $.hammer_blokez = (pos.x === 0 && pos.y === 0 ? 9.7 : pos.z) + 0.5;
      hammerPickup = spawnHammerAt($.hammer_blokex, $.hammer_blokey, $.hammer_blokez);
      hammerSpawned = 1;
      verbose(
        `[LAWYER3] Hammer spawned (dead) at ${$.hammer_blokex.toFixed(2)}, ${$.hammer_blokey.toFixed(2)}, ${$.hammer_blokez.toFixed(2)}`
      );
    }
  }

  if (hammerSpawned === 0) {
    $.hammer_blokex = 111.632;
    $.hammer_blokey = -826.843;
    $.hammer_blokez = 9.7;
    if (!Char.IsDead(hammerBloke)) {
      pos = hammerBloke.getCoordinates();
      if (pos.x !== 0 || pos.y !== 0) {
        $.hammer_blokex = pos.x;
        $.hammer_blokey = pos.y;
        $.hammer_blokez = pos.z;
      }
    }
    $.hammer_blokez += 0.5;
    hammerPickup = spawnHammerAt($.hammer_blokex, $.hammer_blokey, $.hammer_blokez);
    verbose(
      `[LAWYER3] Hammer fallback spawned at ${$.hammer_blokex.toFixed(2)}, ${$.hammer_blokey.toFixed(2)}, ${$.hammer_blokez.toFixed(2)}`
    );
  }

  if (!Char.IsDead(hitNRunBloke) && !Car.IsDead(hitNRunCar)) {
    hitNRunBloke.setObjLeaveCar(hitNRunCar);
    hitNRunBloke.setPersonality(PedStat.Coward);
  }

  setFixedCamera(vec3(110.834, -827.258, 12.204), vec3(111.632, -826.843, 11.761));
  Text.PrintNow('LAW3_24', 3000, TextStyle.BottomRight);

  TIMERA = 0;
  while (TIMERA <= 3000) {
    await asyncWait(0);
    if (!Char.IsDead(hitNRunBloke) && !Car.IsDead(hitNRunCar) && !hitNRunBloke.isInCar(hitNRunCar)) {
      hitNRunBloke.setObjRunToCoord(137.6, -786.9);
    }
  }

  if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  }

  $.hardware_blip = Blip.AddSpriteForCoord($.hard1x, $.hard1y, $.hard1z, RadarSprite.Hardware);
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  Camera.SetInFrontOfPlayer();

  while (!Streaming.HasSpecialCharacterLoaded(4)) {
    await asyncWait(0);
  }

  releaseModels(glendale, WMOGO, HMYAP);
  hitNRunBloke.markAsNoLongerNeeded();
}

async function runSpandCrashCutscene(): Promise<void> {
  let offset: Vec3;
  let skipped = false;

  if ($.player1.isInAnyCar()) {
    $.any_vehicle_law3 = $.player1.storeCarIsIn();
    if (!Car.IsDead($.any_vehicle_law3) && $.player1.locateInCar3D(197.1, -1033.8, 10.2, 8.0, 6.0, 4.0, false)) {
      $.any_vehicle_law3.setCoordinates(201.9, -1020.8, 9.4);
      $.any_vehicle_law3.setHeading(180.0);
    }
  }

  if (!Car.IsDead($.jury_car)) {
    $.jury_car.setHeavy(false);
  }
  $.jury_car.lockDoors(CarLock.SkipShutDoors);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.jury_car.setCruiseSpeed(0.0);
  setFixedCamera(vec3(183.803, -1029.408, 11.956), vec3(184.615, -1029.963, 11.78));

  clearArea(vec3(189.3, -1033.0, 10.2), 10.0);
  clearArea(vec3(208.8, -1008.1, 9.5), 10.0);
  $.jury_car_smash = Car.Create(spand, 208.8, -1008.1, 9.5);
  spandDriver = Char.CreateInsideCar($.jury_car_smash, PedType.CivMale, SPECIAL04);
  spandDriver.setPersonality(PedStat.GeekGuy);
  $.jury_car_smash.setHeading(165.0);
  $.jury_car_smash.setCruiseSpeed(40.0);
  $.jury_car_smash.setForwardSpeed(19.0);
  $.jury_car_smash.setDrivingStyle(DrivingMode.PloughThrough);
  $.jury_car_smash.gotoCoordinates(203.5, -1037.7, 10.1);
  $.jury_car_smash.setHeavy(true);

  clearArea(vec3(202.8, -1035.7, 10.1), 10.0);
  $.jury_car.gotoCoordinates(202.8, -1035.7, 10.1);
  $.jury_car.setCruiseSpeed(50.0);
  $.jury_car.setDrivingStyle(DrivingMode.PloughThrough);

  await waitWithJuror1Check(1200);

  if (!Car.IsDead($.jury_car)) {
    $.jury_car.setCanBurstTires(true);
    $.jury_car.burstTire(0);
    $.jury_car.popBootUsingPhysics();
    if (!Car.IsDead($.jury_car_smash)) {
      $.jury_car_smash.popBootUsingPhysics();
    }
    $.jury_car.setIdle();
    $.jury_car.setCruiseSpeed(0.0);
    if (!Car.IsDead($.jury_car_smash)) {
      $.jury_car_smash.setCruiseSpeed(0.0);
    }
  }

  await waitWithJuror1Check(250);
  if (!Car.IsDead($.jury_car_smash)) {
    offset = $.jury_car_smash.getOffsetInWorldCoords(0.0, -3.0, 0.0);
    hammer1Pickup = spawnHammerAt(offset.x, offset.y, offset.z);
  }

  while (TIMERB <= 500) {
    await asyncWait(0);
    assertJuror1Alive();
  }
  if (!Car.IsDead($.jury_car_smash)) {
    offset = $.jury_car_smash.getOffsetInWorldCoords(0.0, -3.0, 0.0);
    hammer2Pickup = spawnHammerAt(offset.x, offset.y, offset.z);
  }

  await waitWithJuror1Check(1500);

  Hud.SwitchWidescreen(false);
  setFixedCamera(vec3(206.657, -1030.398, 13.139), vec3(206.057, -1031.136, 12.829));
  if ($.smash_up_car_help_played === 0) {
    Text.PrintHelp('HELP40');
    TIMERA = 0;
    $.smash_up_car_help_played = 1;
  } else {
    Text.PrintNow('LAW3_9', 4000, TextStyle.BottomRight);
  }

  TIMERB = 0;
  while (TIMERB <= 4000 && !skipped) {
    await asyncWait(0);
    assertJuror1Alive();
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      while (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        await asyncWait(0);
        assertJuror1Alive();
        if (TIMERB > 4000) {
          skipped = true;
          break;
        }
      }
      skipped = true;
    }
  }

  if (!Char.IsDead($.jury_bloke1)) {
    $.jury_bloke1.setHealth(300);
  }
  if (!Car.IsDead($.jury_car_smash)) {
    $.jury_car_smash.setHeavy(false);
  }
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  Text.PrintNow('LAW3_9', 6000, TextStyle.BottomRight);
  juryBloke1RunToCar = 1;
}

async function cutSceneJuror1(): Promise<void> {
  let key: string | undefined;

  if ($.beaten_to_a_bloody_mess1 !== 0 || Char.IsDead($.jury_bloke1)) {
    return;
  }

  Camera.DoFade(500, 0);
  $.player1.shutUp(true);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.player1.lookAtCharAlways($.jury_bloke1);
  $.jury_bloke1_blip.remove();
  $.jury_bloke1.setObjNoObj();

  if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  }
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW3_22' as any);
  key = RANDOM_LAW3_KEYS[$.random_samples];
  if (key) {
    Text.PrintNow(key, 3000, TextStyle.Middle);
  }

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Streaming.LoadScene(204.5, -1007.6, 9.4);
  setFixedCamera(vec3(203.625, -1010.455, 10.988), vec3(203.922, -1009.509, 10.862));
  $.player1.stopLooking();
  clearArea(vec3(202.7, -1016.4, 9.6), 1.0);
  $.player1.setCoordinates(202.7, -1016.4, 9.6);
  $.jury_bloke1.delete();
  clearArea(vec3(204.5, -1007.6, 9.4), 5.0);
  $.jury_bloke1 = Char.Create(PedType.CivMale, HMORI, 204.5, -1007.6, 9.4);
  Camera.DoFade(500, 1);

  if (!Char.IsDead($.jury_bloke1)) {
    $.jury_bloke1.setThreatSearch(THREAT_PLAYER1);
    $.jury_bloke1.setRunning(true);
    $.jury_bloke1.setObjRunToCoord(215.6, -958.6);
  }

  TIMERB = 0;
  while (TIMERB <= 5000) {
    await asyncWait(0);
    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
      Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
    }
  }

  $.random_samples = nextRandomSample();
  await loadRandomSamples();
  $.player1.setHeading(0.0);
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  $.player1.shutUp(false);
  $.all_been_given_a_cunting++;
  $.jury_bloke1.delete();
  $.jury_car.markAsNoLongerNeeded();
  $.jury_car_smash.markAsNoLongerNeeded();
  spandDriver?.markAsNoLongerNeeded();
  if (!Car.IsDead($.jury_car)) {
    $.jury_car.lockDoors(CarLock.Unlocked);
  }
  $.beaten_to_a_bloody_mess1 = 1;
}

async function cutSceneJuror2(): Promise<void> {
  let key: string | undefined;

  if ($.beaten_to_a_bloody_mess2 !== 0) {
    return;
  }

  Camera.DoFade(500, 0);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW3_20' as any);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Streaming.LoadScene(551.8, 194.5, 13.6);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  if (!Car.IsDead($.jury_car2)) {
    $.jury_car2.lockDoors(CarLock.Unlocked);
  }

  clearArea(vec3(542.0, 207.8, 13.8), 1.0);
  if (!$.player1.isInAnyCar()) {
    $.player1.setCoordinates(542.0, 207.8, 13.8);
  } else {
    $.player1.warpFromCarToCoord(542.0, 207.8, 13.8);
  }

  if (!Car.IsDead($.jury_car2) && $.jury_car2.locate2D(551.8, 194.5, 4.0, 4.0, false)) {
    $.jury_car2.setCoordinates(541.7, 196.0, 13.8);
  }

  $.player1.setHeading(225.0);
  clearArea(vec3(551.8, 194.5, 13.8), 1.0);
  $.jury_bloke2 = Char.Create(PedType.CivMale, BMYBU, 551.8, 194.5, 13.6);
  $.jury_bloke2.setHeading(35.0);
  $.jury_bloke2_blip.remove();
  setFixedCamera(vec3(553.126, 190.922, 15.789), vec3(552.636, 191.782, 15.65));
  $.scplayer.setObjGotoCoordOnFoot(551.8, 194.5);

  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }

  await fadeIn(500);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow('LAW3_21', 3000, TextStyle.BottomRight);
  await asyncWait(1500);

  if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  }
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW3_23' as any);
  key = RANDOM_LAW3_KEYS[$.random_samples];
  if (key) {
    Text.PrintNow(key, 3000, TextStyle.Middle);
  }

  await asyncWait(1500);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }

  if (!Char.IsDead($.jury_bloke2)) {
    $.jury_bloke2.setObjRunToCoord(535.7, 177.3);
  }
  if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  }

  setFixedCamera(vec3(548.683, 203.05, 13.808), vec3(548.314, 202.122, 13.859));
  await asyncWait(3000);

  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  $.scplayer.setObjNoObj();
  $.jury_bloke2.delete();
  $.jury_car2.markAsNoLongerNeeded();
  $.random_samples = nextRandomSample();
  if (!Car.IsDead($.jury_car2)) {
    $.jury_car2.setHeavy(false);
  }
  await loadRandomSamples();
  $.all_been_given_a_cunting++;
  $.beaten_to_a_bloody_mess2 = 1;
}

async function updateJuror1Screams(): Promise<void> {
  let scream: JurorScreamStage;

  if (
    $.beaten_to_a_bloody_mess1 !== 0 ||
    Car.IsDead($.jury_car) ||
    Char.IsDead($.jury_bloke1) ||
    !$.jury_bloke1.isInCar($.jury_car)
  ) {
    return;
  }

  for (scream of JUROR1_SCREAMS) {
    if ($.scream_sound_for_juror1 === scream.stage && !$.jury_car.isHealthGreater(scream.threshold)) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, scream.audioKey as any);
      while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
        await asyncWait(0);
        if (Car.IsDead($.jury_car)) {
          await cutSceneJuror1();
        }
        assertJuror1Alive();
      }
      Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
      $.scream_sound_for_juror1 = scream.stage + 1;
      break;
    }
  }
}

async function updateJuror1(): Promise<void> {
  if ($.beaten_to_a_bloody_mess1 === 0) {
    assertJuror1Alive();
  }

  if (!Car.IsDead($.jury_car)) {
    if (
      unfreezeCar === 0 &&
      locatePlayerAnyMeans($.player1, vec3(JUROR1_CAR_POS.x, JUROR1_CAR_POS.y, JUROR1_CAR_POS.z), vec3(30.0, 30.0, 30.0))
    ) {
      $.jury_car.freezePosition(false);
      if (!Char.IsDead($.jury_bloke1)) {
        $.jury_bloke1.freezePosition(false);
      }
      if (!Char.IsDead($.talk_guy)) {
        $.talk_guy.freezePosition(false);
      }
      unfreezeCar = 1;
    }

    if (!Char.IsDead($.jury_bloke1) && $.jury_bloke1.isInCar($.jury_car)) {
      if (!$.jury_car.isHealthGreater(700)) {
        $.jury_bloke1.setObjLeaveCar($.jury_car);
        $.jury_car.lockDoors(CarLock.Unlocked);
        juryBloke1RunToCar = 1;
        $.jury_car_is_dead = 1;
      }
      if (juryBloke1RunToCar === 0 && $.beaten_to_a_bloody_mess1 === 0) {
        await runSpandCrashCutscene();
      }
    }
  }

  if (Car.IsDead($.jury_car)) {
    await cutSceneJuror1();
  } else {
    if (
      !Char.IsDead($.jury_bloke1) &&
      $.player_shooting_in_area === 0 &&
      $.player1.locateAnyMeansCar2D($.jury_car, 20.0, 20.0, false) &&
      ($.player1.isShooting() || !$.jury_bloke1.isHealthGreater(299) || $.player1.isTargetingChar($.jury_bloke1))
    ) {
      $.jury_bloke1.setObjEnterCarAsDriver($.jury_car);
      $.jury_bloke1.setOnlyDamagedByPlayer(true);
      $.jury_bloke1.setHealth(300);
      if (!Char.IsDead($.talk_guy)) {
        $.talk_guy.setObjRunToCoord(227.2, -1040.8);
        talkGuyRanAway = 1;
      }
      $.player_shooting_in_area = 1;
    }

    if (
      !$.jury_car.locate3D(189.3, -1033.0, 9.4, 2.0, 2.0, 2.0, false) &&
      !$.jury_car.isHealthGreater(600) &&
      !Char.IsDead($.jury_bloke1)
    ) {
      juryBloke1RunToCar = 1;
      $.jury_car_is_dead = 1;
    }

    await updateJuror1Screams();
  }

  if (!Char.IsDead($.talk_guy)) {
    if (talkGuyRanAway === 0 && (!$.talk_guy.isHealthGreater(99) || juryBloke1FirstHit === 1)) {
      $.talk_guy.setObjRunToCoord(227.2, -1040.8);
      if (!Char.IsDead($.jury_bloke1)) {
        $.jury_bloke1.setOnlyDamagedByPlayer(true);
        $.jury_bloke1.setHealth(300);
      }
      talkGuyRanAway = 1;
    }
  } else {
    talkGuyRanAway = 1;
  }

  if (!Char.IsDead($.jury_bloke1)) {
    if (!Char.IsDead($.talk_guy) && setCharsChatting === 0 && $.player1.locateAnyMeansChar2D($.jury_bloke1, 50.0, 50.0, false)) {
      $.jury_bloke1.turnToFaceChar($.talk_guy);
      $.talk_guy.turnToFaceChar($.jury_bloke1);
      Game.SetCharsChatting($.jury_bloke1, $.talk_guy, 999999999);
      Game.SetCharsChatting($.talk_guy, $.jury_bloke1, 999999999);
      setCharsChatting = 1;
    }

    if (talkGuyRanAway === 1 && juryBloke1FirstHit === 0 && $.talk_guy_punched_juror_flee === 0) {
      $.jury_bloke1.clearLastWeaponDamage();
      if (!Car.IsDead($.jury_car)) {
        $.jury_bloke1.setObjEnterCarAsDriver($.jury_car);
      }
      $.talk_guy_punched_juror_flee = 1;
    }

    if (
      $.jury_bloke1.hasBeenDamagedByWeapon(46) ||
      $.jury_bloke1.hasBeenDamagedByWeapon(40) ||
      $.jury_bloke1.hasBeenDamagedByWeapon(39)
    ) {
      if (juryBloke1FirstHit === 0) {
        $.wacked_by_weapon1++;
        $.jury_bloke1.clearLastWeaponDamage();
        if ($.jury_car_is_dead === 0 && !Car.IsDead($.jury_car)) {
          $.jury_bloke1.setObjEnterCarAsDriver($.jury_car);
        }
        $.jury_bloke1.setHealth(300);
        juryBloke1FirstHit = 1;
      }
      if (juryBloke1SecondHit === 0) {
        $.wacked_by_weapon1++;
        $.jury_bloke1.clearLastWeaponDamage();
        if ($.jury_car_is_dead === 0 && !Car.IsDead($.jury_car)) {
          $.jury_bloke1.setObjEnterCarAsDriver($.jury_car);
        }
        $.jury_bloke1.setHealth(300);
        juryBloke1SecondHit = 1;
      }
      if (juryBloke1ThirdHit === 0) {
        $.wacked_by_weapon1++;
        $.jury_bloke1.clearLastWeaponDamage();
        if ($.jury_car_is_dead === 0 && !Car.IsDead($.jury_car)) {
          $.jury_bloke1.setObjEnterCarAsDriver($.jury_car);
        }
        $.jury_bloke1.setHealth(300);
        juryBloke1ThirdHit = 1;
      }
    }

    if ($.wacked_by_weapon1 === 3) {
      await cutSceneJuror1();
    }
    if (
      juryBloke1RunToCar === 1 &&
      !Char.IsDead($.jury_bloke1) &&
      !Car.IsDead($.jury_car) &&
      !$.jury_bloke1.isInCar($.jury_car)
    ) {
      await cutSceneJuror1();
    }
  }
}

async function lawyer3Body(): Promise<void> {
  juryBloke1RunToCar = 0;
  setCharsChatting = 0;
  talkGuyRanAway = 0;
  $.jury_car_is_dead = 0;
  $.random_samples = 0;
  $.talk_guy_punched_juror_flee = 0;
  $.scream_sound_for_juror1 = 0;
  playedSmashPrint = 0;
  unfreezeCar = 0;
  $.player_shooting_in_area = 0;
  $.smash_up_car_help_played = 0;
  $.beaten_to_a_bloody_mess1 = 0;
  $.beaten_to_a_bloody_mess2 = 0;
  juryBloke1FirstHit = 0;
  juryBloke1SecondHit = 0;
  juryBloke1ThirdHit = 0;
  $.wacked_by_weapon1 = 0;
  $.wacked_by_weapon2 = 0;
  $.all_been_given_a_cunting = 0;
  hitNRunCar = undefined;
  spandDriver = undefined;
  hammerPickup = undefined;
  hammer1Pickup = undefined;
  hammer2Pickup = undefined;

  Text.ClearHelp();

  await runCutscene({
    name: 'law_3',
    offset: vec3(141.441, -1366.722, 12.163),
    sceneLoadPos: vec3(140.6, -1367.4, 13.1),
    areaVisible: Interior.Lawyers,
    playerPos: { x: 119.0, y: -826.8, z: 9.8, heading: 60.0 },
    endTime: 52896,
    postAudio: 'mono15',
    postAudioWait: true,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSken', anim: 'CSken' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'lwchara', anim: 'lwchara' },
      { cutObjId: CUTOBJ02, model: 'lwcharb', anim: 'lwcharb' },
      { cutObjId: CUTOBJ03, model: 'lcfan', anim: 'lcfan', loop: true },
      { cutObjId: CUTOBJ04, model: 'lawdoor', anim: 'lawdoor' },
    ],
    lines: LAW3_CUTSCENE_LINES,
  });

  await loadModels(...LAW3_MODELS);
  Streaming.LoadSpecialCharacter(4, 'spandxa');

  await runHitAndRunIntro();

  clearArea(vec3(191.4, -1026.7, 9.4), 2.0);
  $.jury_bloke1 = spawnPed(PedType.CivMale, HMORI, { x: 191.4, y: -1026.7, z: 9.4, heading: 202.0 });
  $.jury_bloke1.setPersonality(PedStat.Coward);
  $.jury_bloke1.setOnlyDamagedByPlayer(true);
  $.jury_bloke1_blip = Blip.AddForChar($.jury_bloke1);
  $.jury_bloke1.setHealth(300);
  $.jury_bloke1.clearThreatSearch();
  $.jury_bloke1.setRunning(true);

  clearArea(vec3(189.3, -1033.0, 10.2), 4.0);
  $.jury_car = Car.Create(admiral, JUROR1_CAR_POS.x, JUROR1_CAR_POS.y, JUROR1_CAR_POS.z);
  $.jury_car.setHeading(JUROR1_CAR_POS.heading);
  $.jury_car.lockDoors(CarLock.LockoutPlayerOnly);
  $.jury_car.setHeavy(true);
  $.jury_car.setCanBurstTires(false);

  $.talk_guy = Char.Create(PedType.CivMale, BFYBE, 191.6, -1028.0, 9.4);
  $.talk_guy.setPersonality(PedStat.Coward);
  $.talk_guy.clearThreatSearch();

  clearArea(vec3(536.4, 217.4, 13.6), 4.0);
  $.jury_car2 = spawnVehicle(sentinel, JUROR2_CAR_POS);
  $.jury_car2.lockDoors(CarLock.LockoutPlayerOnly);
  $.jury_bloke2_blip = Blip.AddForCar($.jury_car2);
  $.jury_car2.setCruiseSpeed(0.0);
  $.jury_car2.setHeavy(true);

  Text.PrintNow('LAW3_7', 15000, TextStyle.BottomRight);
  await asyncWait(4000);

  if (!Car.IsDead($.jury_car)) {
    $.jury_car.freezePosition(true);
  }
  if (!Car.IsDead($.jury_car2)) {
    $.jury_car2.freezePosition(true);
  }
  if (!Char.IsDead($.jury_bloke1)) {
    $.jury_bloke1.freezePosition(true);
  }
  if (!Char.IsDead($.talk_guy)) {
    $.talk_guy.freezePosition(true);
  }

  Text.PrintHelp('HELP23');
  Hud.FlashObject(HudObject.Radar);
  await asyncWait(2000);
  Hud.FlashObject(-1);

  TIMERB = 0;
  $.random_samples = nextRandomSample();
  await loadRandomSamples();
  TIMERA = 0;

  while ($.all_been_given_a_cunting !== 2) {
    await asyncWait(0);
    await updateJuror1();

    if ($.smash_up_car_help_played === 1 && TIMERA > 5000) {
      Text.PrintHelp('HELP53');
      $.smash_up_car_help_played = 2;
    }

    if (
      playedSmashPrint === 0 &&
      !Car.IsDead($.jury_car2) &&
      $.player1.locateAnyMeansCar2D($.jury_car2, 20.0, 20.0, false)
    ) {
      Text.PrintNow('LAW3_20', 15000, TextStyle.BottomRight);
      $.jury_car2.freezePosition(false);
      if ($.smash_up_car_help_played === 0) {
        Text.PrintHelp('HELP40');
        TIMERA = 0;
        $.smash_up_car_help_played = 1;
      }
      playedSmashPrint = 1;
    }

    if (Car.IsDead($.jury_car2) || !$.jury_car2.isHealthGreater(600)) {
      await cutSceneJuror2();
    }
  }

  $.flag_lawyer_mission3_passed = 1;
  $.armour_in_stock = 1;
}

function lawyer3Cleanup(): void {
  $.timer_mobile_start = Clock.GetGameTimer();
  $.jury_bloke1_blip.remove();
  $.jury_bloke2_blip.remove();
  $.hardware_blip.remove();
  releaseModels(...LAW3_MODELS);
  hitNRunCar?.markAsNoLongerNeeded();
  $.jury_car.markAsNoLongerNeeded();
  $.jury_car2.markAsNoLongerNeeded();
  hammer1Pickup?.remove();
  hammer2Pickup?.remove();
  hammerPickup?.remove();
  unloadSpecialChars(4);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);

  if (!Car.IsDead($.jury_car)) {
    $.jury_car.setHeavy(false);
    $.jury_car.setCanBurstTires(true);
  }
  if (!Car.IsDead($.jury_car2)) {
    $.jury_car2.setHeavy(false);
  }
}

export default async function (): Promise<void> {
  await runMission(
    {
      name: 'story/lawyer3.ts',
      textTable: 'LAWYER3',
      passedKey: 'LAW_3',
      reward: 400,
      progress: 1,
      dropoff: LAW3_DROPOFF,
    },
    lawyer3Body,
    lawyer3Cleanup
  );
}
