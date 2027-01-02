import {
  BlipColor,
  BlipDisplay,
  CoronaType,
  DrivingMode,
  Fade,
  FlareType,
  Interior,
  MissionAudioSlot,
  PedType,
  PlayerMood,
  RadioChannel,
  ScriptSound,
  TextStyle,
  TimerDirection,
  WeaponType,
  WheelId,
} from "../../../.config/vc.enums.mts";
import {
  CutsceneLine,
  Vec3,
  loadModels,
  loadSpecialChars,
  releaseModels,
  runMission,
  unloadSpecialChars,
  waitForFade,
} from "../../core/index.mts";
import { $, FAIL } from "../../utils";

interface RacerStartSpec {
  pos: Vec3;
  driverModel: number;
  startDelayMs: number;
}

interface BikeRacer {
  bike: Car;
  driver: Char;
  blip: Blip | null;
  cpIndex: number;
  locateSize: number;
  offBike: boolean;
}

interface Bike1State {
  racers: BikeRacer[];
  cpBlip: Blip | null;
  nextCpBlip: Blip | null;
  playerCp: number;
  cheated: boolean;
}

const BIKE1_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 5467, key: "BM1_A" },
  { time: 11136, key: "BM1_B" },
  { time: 13361, key: "BM1_C" },
  { time: 14457, key: "BM1_D" },
  { time: 16423, key: "BM1_E" },
  { time: 18634, key: "BM1_F" },
  { time: 21688, key: "BM1_G" },
  { time: 22905, key: "BM1_H" },
  { time: 26588, key: "BM1_I" },
  { time: 30208, key: "BM1_J" },
  { time: 34442, key: "BM1_K" },
  { time: 36593, key: "BM1_L" },
  { time: 39183, key: "BM1_M" },
  { time: 41838, key: "BM1_N" },
  { time: 45261, key: "BM1_O" },
  { time: 47270, key: "BM1_P" },
];

const BIKE1_CHECKPOINTS: Vec3[] = [
  { x: -537.77, y: 674.27, z: 9.90 },
  { x: -478.51, y: 803.08, z: 9.91 },
  { x: -387.36, y: 1017.69, z: 8.46 },
  { x: -300.36, y: 1285.44, z: 10.59 },
  { x: -487.11, y: 1337.11, z: 10.59 },
  { x: -735.62, y: 1314.60, z: 10.59 },
  { x: -817.54, y: 1374.86, z: 10.41 },
  { x: -880.23, y: 1441.79, z: 10.74 },
  { x: -683.27, y: 1465.76, z: 10.92 },
  { x: -776.75, y: 1383.71, z: 10.86 },
  { x: -873.98, y: 1328.55, z: 10.29 },
  { x: -869.53, y: 1107.01, z: 9.90 },
  { x: -873.40, y: 953.70, z: 9.90 },
  { x: -871.27, y: 775.91, z: 9.90 },
  { x: -726.25, y: 749.28, z: 9.92 },
  { x: -623.68, y: 743.44, z: 9.42 },
  { x: -516.60, y: 733.58, z: 9.65 },
  { x: -596.92, y: 666.82, z: 9.91 },
];

const RACER_STARTS: RacerStartSpec[] = [
  { pos: { x: -592.65, y: 665.35, z: 9.91 }, driverModel: BKa, startDelayMs: 0 },
  { pos: { x: -592.65, y: 663.15, z: 9.91 }, driverModel: BKb, startDelayMs: 70 },
  { pos: { x: -592.65, y: 661.26, z: 9.91 }, driverModel: BKa, startDelayMs: 90 },
];

const PLAYER_START: Vec3 = { x: -592.65, y: 667.08, z: 9.91 };
const ROAD_OFF_MIN: Vec3 = { x: -648.52, y: 629.85, z: 8.0 };
const ROAD_OFF_MAX: Vec3 = { x: -499.21, y: 702.38, z: 15.0 };
const BIKE_HEADING = 270.0;
const POSITION_LABELS: string[] = ["FIRST", "SECOND", "THIRD", "FOURTH"];
const BIKE1_MODELS: number[] = [BKa, BKb, ANGEL, UZI];

let bike1State: Bike1State | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

async function playBike1Cutscene(): Promise<void> {
  let i = 0, csTime = 0;
  let csBigm: CutsceneObject, csPlayer: CutsceneObject, csGoon: CutsceneObject;
  let csCougar: CutsceneObject, csZepp: CutsceneObject;
  let csMitchCue: CutsceneObject, csCougCue: CutsceneObject, csPoolBalls: CutsceneObject;

  Streaming.SetAreaVisible(Interior.BikerBar);
  Streaming.LoadScene(-597.02, 642.46, 11.0);
  World.SetExtraColors(15, false);

  Streaming.RequestModel(bka);
  Streaming.RequestModel(bkb);
  Streaming.LoadSpecialModel(CUTOBJ01, "poolq");
  Streaming.LoadSpecialModel(CUTOBJ02, "polbals");
  Streaming.LoadAllModelsNow();

  await loadSpecialChars([
    [1, "CSbigm"],
    [2, "CSplay"],
    [3, "mgoona"],
  ]);
  await loadModels(bka, bkb, CUTOBJ01, CUTOBJ02);

  Cutscene.Load("bike_1");
  Cutscene.SetOffset(-602.052, 636.289, 10.636);
  Camera.SetNearClip(0.1);

  csBigm = CutsceneObject.Create(SPECIAL01);
  csBigm.setAnim("CSbigm");
  csPlayer = CutsceneObject.Create(SPECIAL02);
  csPlayer.setAnim("CSplay");
  csGoon = CutsceneObject.Create(SPECIAL03);
  csGoon.setAnim("mgoona");
  csCougar = CutsceneObject.Create(bka);
  csCougar.setAnim("bka");
  csZepp = CutsceneObject.Create(bkb);
  csZepp.setAnim("bkb");
  csMitchCue = CutsceneObject.Create(CUTOBJ01);
  csMitchCue.setAnim("poolq01");
  csCougCue = CutsceneObject.Create(CUTOBJ01);
  csCougCue.setAnim("poolq02");
  csPoolBalls = CutsceneObject.Create(CUTOBJ02);
  csPoolBalls.setAnim("polbals");

  World.ClearArea(-597.25, 655.87, 10.06, 1.0, true);
  $.player1.setCoordinates(-597.25, 655.87, 10.06);
  $.player1.setHeading(0.0);

  Camera.DoFade(2000, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  csTime = Cutscene.GetTime();
  for (i = 0; i < BIKE1_CUTSCENE_LINES.length; i++) {
    while (csTime < BIKE1_CUTSCENE_LINES[i].time) {
      await asyncWait(0);
      csTime = Cutscene.GetTime();
    }
    Text.PrintNow(BIKE1_CUTSCENE_LINES[i].key, 10000, 1);
  }

  while (csTime < 51712) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
  }
  Text.ClearPrints();

  while (csTime < 55482) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
  }

  Camera.DoFade(2000, Fade.Out);
  await waitForFade();

  World.SwitchRubbish(true);
  Cutscene.Clear();
  Camera.SetBehindPlayer();

  unloadSpecialChars(1, 2, 3);
  releaseModels(bka, bkb, CUTOBJ01, CUTOBJ02);
  World.ClearExtraColors(false);
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-597.25, 655.87, 10.06);
}

function driveRacerToCheckpoint(racer: BikeRacer): void {
  let cp: Vec3 = BIKE1_CHECKPOINTS[racer.cpIndex];

  if (Char.IsDead(racer.driver) || Car.IsDead(racer.bike) || !racer.driver.isInCar(racer.bike)) {
    return;
  }
  racer.bike.setDrivingStyle(DrivingMode.AvoidCars);
  racer.bike.setCruiseSpeed(63.0);
  if (racer.locateSize === 7.0) {
    racer.bike.gotoCoordinates(cp.x, cp.y, cp.z);
  } else {
    racer.bike.gotoCoordinatesAccurate(cp.x, cp.y, cp.z);
  }
}

function respawnRacerBikeAtNode(racer: BikeRacer, refPos: Vec3): boolean {
  let cp: Vec3 = BIKE1_CHECKPOINTS[racer.cpIndex];
  let node: { nodeX: number; nodeY: number; nodeZ: number };
  let nth: { x: number; y: number; z: number };
  let spawnX = 0.0, spawnY = 0.0, spawnZ = 0.0, found = false;

  node = Path.GetClosestCarNode(refPos.x, refPos.y, refPos.z);
  if (!World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 4.0, 4.0, 3.0)) {
    if (!Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 4.0)) {
      spawnX = node.nodeX;
      spawnY = node.nodeY;
      spawnZ = node.nodeZ;
      found = true;
    }
  } else {
    nth = Path.GetNthClosestCarNode(node.nodeX, node.nodeY, node.nodeZ, 2);
    if (!World.IsPointObscuredByAMissionEntity(nth.x, nth.y, nth.z, 4.0, 4.0, 3.0)) {
      if (!Camera.IsPointOnScreen(nth.x, nth.y, nth.z, 4.0)) {
        spawnX = nth.x;
        spawnY = nth.y;
        spawnZ = nth.z;
        found = true;
      }
    }
  }

  if (!found || Char.IsDead(racer.driver)) {
    return false;
  }

  StuckCarCheck.Remove(racer.bike);
  racer.bike.markAsNoLongerNeeded();
  racer.bike = Car.Create(ANGEL, spawnX, spawnY, spawnZ);
  StuckCarCheck.Add(racer.bike, 1.0, 2000);
  racer.driver.setObjNoObj();
  racer.driver.warpIntoCar(racer.bike);
  racer.bike.turnToFaceCoord(cp.x, cp.y);
  driveRacerToCheckpoint(racer);
  return true;
}

async function waitForStartingGrid(state: Bike1State): Promise<void> {
  let i = 0, onCorrectBike = false, hadWrongMsg = false;
  let racer: BikeRacer;

  while (true) {
    await asyncWait(0);
    onCorrectBike = $.player1.isInModel(FREEWAY) || $.player1.isInModel(ANGEL);

    if ($.player1.locateStoppedAnyMeans3D(PLAYER_START.x, PLAYER_START.y, PLAYER_START.z, 2.0, 2.0, 2.0, true)) {
      if (onCorrectBike) {
        return;
      }
      if (!hadWrongMsg) {
        Text.PrintNow("BM1_2", 5000, 1);
        hadWrongMsg = true;
      }
    } else {
      hadWrongMsg = false;
    }

    for (i = 0; i < state.racers.length; i++) {
      racer = state.racers[i];
      if (Car.IsDead(racer.bike) || Char.IsDead(racer.driver)) {
        Text.PrintNow("BM1_3", 5000, 1);
        FAIL("mission_failed");
      }
      if (
        $.player1.isTouchingVehicle(racer.bike) ||
        racer.bike.getHealth() <= 999 ||
        racer.bike.isTireBurst(WheelId.Any) ||
        racer.driver.getHealth() <= 99 ||
        !racer.driver.isInCar(racer.bike)
      ) {
        state.cheated = true;
        return;
      }
    }
  }
}

async function runCountdown(cheated: boolean): Promise<void> {
  let keys: string[] = ["RACE2", "RACE3", "RACE4"];
  let sounds: number[] = [ScriptSound.SoundRaceStart3, ScriptSound.SoundRaceStart2, ScriptSound.SoundRaceStart1];
  let i = 0;

  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow("BIKE1_1", 5000, 1);

  if (cheated) {
    Text.PrintBig("RACE1", 1200, TextStyle.MiddleSmaller);
  } else {
    $.player1.setControl(false);
    Game.SetEveryoneIgnorePlayer($.player1, true);
    Game.SetAllCarsCanBeDamaged(false);

    for (i = 0; i < keys.length; i++) {
      Text.PrintBig(keys[i], 1100, TextStyle.MiddleSmaller);
      Sound.AddOneOffSound(0.0, 0.0, 0.0, sounds[i]);
      if (i > 0 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
        Text.ClearThisPrint("BIKE1_1");
      }
      await asyncWait(1000);
    }

    Text.PrintBig("RACE5", 800, TextStyle.MiddleSmaller);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundRaceStartGo);
    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
      Text.ClearThisPrint("BIKE1_1");
    }

    $.player1.setControl(true);
    Game.SetEveryoneIgnorePlayer($.player1, false);
    Game.SetAllCarsCanBeDamaged(true);
  }

  if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
    Text.ClearThisPrint("BIKE1_1");
  }
}

function computePositionDelta(state: Bike1State, racer: BikeRacer): number {
  let cp: Vec3 = BIKE1_CHECKPOINTS[state.playerCp];
  let racerPos: Vec3, playerPos: Vec3;
  let racerDist = 0.0, playerDist = 0.0;

  if (state.playerCp < racer.cpIndex) {
    return 1;
  }
  if (state.playerCp === racer.cpIndex) {
    racerPos = racer.driver.getCoordinates();
    playerPos = $.player1.getCoordinates();
    racerDist = Math.GetDistanceBetweenCoords2D(racerPos.x, racerPos.y, cp.x, cp.y);
    playerDist = Math.GetDistanceBetweenCoords2D(playerPos.x, playerPos.y, cp.x, cp.y);
    if (playerDist > racerDist) {
      return 1;
    }
  }
  return 0;
}

function updateRacer(state: Bike1State, racer: BikeRacer): number {
  let cp: Vec3 = BIKE1_CHECKPOINTS[racer.cpIndex];
  let nextCp: Vec3 = BIKE1_CHECKPOINTS[state.playerCp];
  let pos: Vec3;

  if (Char.IsDead(racer.driver)) {
    Text.PrintNow("BM1_3", 5000, 1);
    FAIL("mission_failed");
  }

  if (Car.IsDead(racer.bike)) {
    return computePositionDelta(state, racer);
  }

  if (racer.bike.getHealth() < 500) {
    racer.bike.setHealth(1000);
  }

  if (racer.driver.isInCar(racer.bike) && StuckCarCheck.IsCarStuck(racer.bike)) {
    if (!racer.bike.isOnScreen() && !$.player1.locateAnyMeansChar3D(racer.driver, 30.0, 30.0, 30.0, false)) {
      pos = racer.bike.getCoordinates();
      if (respawnRacerBikeAtNode(racer, pos)) {
        // Bike respawned at road node
      }
    }
  }

  if (racer.cpIndex < state.playerCp - 2 && racer.driver.isInCar(racer.bike) && !racer.bike.isOnScreen()) {
    if (!World.IsPointObscuredByAMissionEntity(cp.x, cp.y, cp.z, 4.0, 4.0, 3.0) && !Camera.IsPointOnScreen(cp.x, cp.y, cp.z, 4.0)) {
      racer.bike.setCoordinates(cp.x, cp.y, cp.z);
      racer.bike.turnToFaceCoord(nextCp.x, nextCp.y);
      racer.bike.setForwardSpeed(30.0);
    }
  }

  if (racer.driver.isInWater() && !racer.driver.isOnScreen() && !$.player1.locateAnyMeansChar3D(racer.driver, 10.0, 10.0, 10.0, false)) {
    pos = racer.driver.getCoordinates();
    respawnRacerBikeAtNode(racer, pos);
  }

  if (!racer.driver.isInAnyCar()) {
    racer.offBike = true;
    if (!racer.driver.isOnScreen() && !$.player1.locateAnyMeansChar3D(racer.driver, 20.0, 20.0, 10.0, false)) {
      pos = racer.driver.getCoordinates();
      respawnRacerBikeAtNode(racer, pos);
    } else if (!Car.IsDead(racer.bike)) {
      racer.driver.setRunning(true);
      racer.driver.setObjEnterCarAsDriver(racer.bike);
      driveRacerToCheckpoint(racer);
    } else {
      racer.driver.setObjKillPlayerOnFoot($.player1);
      racer.driver.giveWeapon(WeaponType.Uzi, 300000);
    }
  } else if (racer.offBike && racer.driver.isInCar(racer.bike)) {
    driveRacerToCheckpoint(racer);
    racer.offBike = false;
  }

  if (racer.driver.locateAnyMeans3D(cp.x, cp.y, cp.z, racer.locateSize, racer.locateSize, racer.locateSize, false) && racer.driver.isInModel(ANGEL)) {
    racer.cpIndex++;
    if (racer.cpIndex === 17) {
      racer.locateSize = 6.0;
    }
    if (racer.cpIndex >= BIKE1_CHECKPOINTS.length) {
      Text.PrintNow("RACEFA", 5000, 1);
      FAIL("mission_failed");
    }
    driveRacerToCheckpoint(racer);
  }

  return computePositionDelta(state, racer);
}

function updatePlayerCheckpointBlips(state: Bike1State): void {
  let cp: Vec3 = BIKE1_CHECKPOINTS[state.playerCp];
  let nextCp: Vec3;

  state.cpBlip = removeBlipSafe(state.cpBlip);
  state.nextCpBlip = removeBlipSafe(state.nextCpBlip);
  state.cpBlip = Blip.AddForCoord(cp.x, cp.y, cp.z);

  if (state.playerCp < BIKE1_CHECKPOINTS.length - 1) {
    nextCp = BIKE1_CHECKPOINTS[state.playerCp + 1];
    state.nextCpBlip = Blip.AddForCoordOld(nextCp.x, nextCp.y, nextCp.z, BlipColor.Magenta, BlipDisplay.BlipOnly);
    state.nextCpBlip.dim(true);
    state.nextCpBlip.changeScale(2);
  }
}

async function runBike1Mission(): Promise<void> {
  let state: Bike1State = {
    racers: [],
    cpBlip: null,
    nextCpBlip: null,
    playerCp: 0,
    cheated: false,
  };
  let i = 0, position = 0, totalSecs = 0, mins = 0, secs = 0;
  let bike: Car, driver: Char;
  let cp: Vec3;

  bike1State = state;
  $.race_timer_bike1 = 0;

  await playBike1Cutscene();

  $.player1.setMood(PlayerMood.PissedOff, 60000);
  Char.SetEnterCarRangeMultiplier(6.0);
  Audio.SetRadioChannel(RadioChannel.VRock, -1);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, "bikerev" as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, "BIKE1_1" as any);
  await loadModels(...BIKE1_MODELS);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }

  World.SetCarDensityMultiplier(0.5);
  World.ClearAreaOfCars(ROAD_OFF_MIN.x, ROAD_OFF_MIN.y, ROAD_OFF_MIN.z, ROAD_OFF_MAX.x, ROAD_OFF_MAX.y, ROAD_OFF_MAX.z);
  Path.SwitchRoadsOff(ROAD_OFF_MIN.x, ROAD_OFF_MIN.y, ROAD_OFF_MIN.z, ROAD_OFF_MAX.x, ROAD_OFF_MAX.y, ROAD_OFF_MAX.z);

  for (i = 0; i < RACER_STARTS.length; i++) {
    bike = Car.Create(ANGEL, RACER_STARTS[i].pos.x, RACER_STARTS[i].pos.y, RACER_STARTS[i].pos.z);
    bike.setTraction(2.0);
    bike.setHeading(BIKE_HEADING);
    bike.setDrivingStyle(DrivingMode.AvoidCars);
    bike.setCruiseSpeed(63.0);
    bike.setOnlyDamagedByPlayer(true);

    driver = Char.CreateInsideCar(bike, PedType.CivMale, RACER_STARTS[i].driverModel);
    driver.shutUp(true);
    driver.setDrownsInWater(false);
    driver.clearThreatSearch();
    driver.setObjNoObj();
    driver.setOnlyDamagedByPlayer(true);
    bike.setIdle();

    state.racers.push({
      bike,
      driver,
      blip: null,
      cpIndex: 0,
      locateSize: 7.0,
      offBike: false,
    });
  }

  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetAllCarsCanBeDamaged(true);
  $.player1.setVisible(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, Fade.In);

  state.cpBlip = Blip.AddForCoord(PLAYER_START.x, PLAYER_START.y, PLAYER_START.z);
  Text.PrintNow("BM1_1", 5000, 1);

  await waitForStartingGrid(state);
  await runCountdown(state.cheated);

  for (i = 0; i < state.racers.length; i++) {
    if (Car.IsDead(state.racers[i].bike) || Char.IsDead(state.racers[i].driver)) {
      Text.PrintNow("BM1_3", 5000, 1);
      FAIL("mission_failed");
    }
    StuckCarCheck.Add(state.racers[i].bike, 1.0, 2000);
    state.racers[i].driver.shutUp(false);
    state.racers[i].blip = Blip.AddForCharOld(state.racers[i].driver, BlipColor.Green, BlipDisplay.MarkerOnly);
  }

  updatePlayerCheckpointBlips(state);

  for (i = 0; i < state.racers.length; i++) {
    if (RACER_STARTS[i].startDelayMs > 0) {
      await asyncWait(RACER_STARTS[i].startDelayMs);
    }
    if (Car.IsDead(state.racers[i].bike) || Char.IsDead(state.racers[i].driver)) {
      Text.PrintNow("BM1_3", 5000, 1);
      FAIL("mission_failed");
    }
    driveRacerToCheckpoint(state.racers[i]);
  }

  Hud.DisplayTimerWithString($.$id.race_timer_bike1, TimerDirection.Up, "R_TIME");

  while (state.playerCp < BIKE1_CHECKPOINTS.length) {
    await asyncWait(0);
    position = 0;
    cp = BIKE1_CHECKPOINTS[state.playerCp];

    if ($.player1.locateAnyMeans3D(cp.x, cp.y, cp.z, 6.0, 6.0, 6.0, false)) {
      if ($.player1.isInModel(FREEWAY) || $.player1.isInModel(ANGEL)) {
        Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
        state.playerCp++;
        if (state.playerCp >= BIKE1_CHECKPOINTS.length) {
          break;
        }
        updatePlayerCheckpointBlips(state);
        cp = BIKE1_CHECKPOINTS[state.playerCp];
      }
    }

    for (i = 0; i < state.racers.length; i++) {
      position += updateRacer(state, state.racers[i]);
    }

    Text.PrintNow(POSITION_LABELS[position], 100, 1);
    if (state.playerCp === BIKE1_CHECKPOINTS.length - 1) {
      Fx.DrawCorona(cp.x, cp.y, cp.z, 5.5, CoronaType.Circle, FlareType.None, 255, 0, 0);
    } else {
      Fx.DrawCorona(cp.x, cp.y, cp.z, 5.5, CoronaType.Circle, FlareType.None, 255, 137, 205);
    }
  }

  Hud.ClearTimer($.$id.race_timer_bike1);
  $.flag_bikers_mission1_passed = 1;
  Stat.RegisterMissionPassed("BIKE_1");
  Stat.PlayerMadeProgress(1);
  Audio.PlayMissionPassedTune(1);
  $.player1.clearWantedLevel();

  if ($.biker_bar_sound1_added === 1) {
    $.bike_bar_loop1.remove();
    $.biker_bar_sound1_added = 0;
  }
  if ($.biker_bar_sound2_added === 1) {
    $.bike_bar_loop2.remove();
    $.biker_bar_sound2_added = 0;
  }
  if ($.biker_bar_sound3_added === 1) {
    $.bike_bar_loop3.remove();
    $.biker_bar_sound3_added = 0;
  }
  $.bike_bar_loop2 = Sound.AddContinuous(-596.018, 640.916, 12.0, ScriptSound.SoundNewBuildingBar2);
  $.biker_bar_sound2_added = 1;

  totalSecs = Math.floor($.race_timer_bike1 / 1000);
  Stat.RegisterFastestTime(0, totalSecs);
  mins = Math.floor(totalSecs / 60);
  secs = totalSecs % 60;

  Text.PrintWithNumberBig("M_PASS", 1000, 5000, 1);
  $.player1.addScore(1000);
  Text.PrintWith2NumbersNow(secs >= 10 ? "RACETM" : "RACETM2", mins, secs, 5000, 1);
}

async function cleanupBike1(): Promise<void> {
  let i = 0;

  World.SetCarDensityMultiplier(1.0);
  Path.SwitchRoadsOn(ROAD_OFF_MIN.x, ROAD_OFF_MIN.y, ROAD_OFF_MIN.z, ROAD_OFF_MAX.x, ROAD_OFF_MAX.y, ROAD_OFF_MAX.z);

  if (bike1State) {
    bike1State.cpBlip = removeBlipSafe(bike1State.cpBlip);
    bike1State.nextCpBlip = removeBlipSafe(bike1State.nextCpBlip);
    for (i = 0; i < bike1State.racers.length; i++) {
      bike1State.racers[i].blip = removeBlipSafe(bike1State.racers[i].blip);
      if (!Car.IsDead(bike1State.racers[i].bike)) {
        StuckCarCheck.Remove(bike1State.racers[i].bike);
      }
    }
    bike1State = null;
  }

  releaseModels(...BIKE1_MODELS);
  Hud.ClearTimer($.$id.race_timer_bike1);
}

export default async function () {
  await runMission(
    {
      name: "side/bike1.ts",
      textTable: "BIKE1",
      dropoff: { x: -609.723, y: 658.861, z: 9.908, heading: 279.440 },
    },
    runBike1Mission,
    cleanupBike1,
  );
}
