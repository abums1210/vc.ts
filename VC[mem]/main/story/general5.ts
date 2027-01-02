import {
  CameraMode,
  CarLock,
  CarMission,
  EntityStatus,
  Facing,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  SwitchType,
  TempAction,
  TextStyle,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneConfig,
  type Vec2,
  type Vec3,
  loadModels,
  releaseModels,
  runCutscene,
  runMission,
} from '../../core/index.mts';
import { $, FAIL, timed } from '../../utils';

interface AudioCueDef {
  id: number;
  key: string;
  doneState: number;
}

interface AudioCueState {
  flag: number;
  timeout: number;
}

interface SailorSpec {
  offset: Vec3;
  isColonel: boolean;
}

interface BarricadeBoatSpec {
  model: number;
  pos: Vec3;
  heading: number;
  hasDriver: boolean;
  shooters: { offset: Vec3; facing: number }[];
}

interface BoarderState {
  ped: Char;
  flag: number;
  spawnPos: Vec3;
  route: Vec2[];
  playAudio13: boolean;
}

interface TransportHeliState {
  heli: Car;
  pilot: Char;
  passengers: Char[];
  counter: number;
  timer: number;
  dropoffTimer: number;
  spawnPos: Vec3;
  approachZ: number;
  hoverPos: Vec3;
  audioPrimary: number;
  audioSecondary: number;
  playAudio4AtStep2: boolean;
  playAudio4AtStep0: boolean;
}

const THREAT_PLAYER1 = 1;
const THREAT_GANG_STREET = 512;
const THREAT_GUN = 1048576;

const YACHT_CS_OFFSET: Vec3 = { x: 0.003, y: -1.381, z: 3.149 };
const PIER_FAIL_POS = { x: -244.2799, y: -1360.6704, z: 7.0786, heading: 279.1362 };

const YACHT_CS_MODELS = [
  yt_main_body,
  yt_main_body2,
  yt_doors14,
  yt_tmp_boat,
  lodmain_body,
  big_poly_tings,
  yt_gangplnk_tmp,
];

const MISSION_MODELS = [
  HUNTER,
  DINGHY,
  SPEEDER,
  RIO,
  WASHING,
  MAVERICK,
  MARQUIS,
  TROPIC,
  RUGER,
  KATANA,
  HMOST,
  UZI,
  COLT45,
];

const HELI_AUDIO_KEYS = ['COL5_17', 'COL5_18', 'COL5_19', 'COL5_20', 'COL5_21', 'COL5_22'];

const AUDIO_CUES: AudioCueDef[] = [
  { id: 1, key: 'COL5_1', doneState: 0 },
  { id: 2, key: 'COL5_2', doneState: 0 },
  { id: 3, key: 'COL5_3', doneState: 0 },
  { id: 7, key: 'COL5_7', doneState: 0 },
  { id: 9, key: 'COL5_9', doneState: 0 },
  { id: 10, key: 'COL5_10', doneState: 0 },
  { id: 11, key: 'COL5_11', doneState: 0 },
  { id: 12, key: 'COL5_12', doneState: 4 },
  { id: 13, key: 'COL5_13', doneState: 0 },
  { id: 14, key: 'COL5_14', doneState: 4 },
  { id: 15, key: 'COL5_15', doneState: 0 },
  { id: 16, key: 'COL5_16', doneState: 0 },
];

const SAILOR_SPECS: SailorSpec[] = [
  { offset: { x: -2.5, y: -1.996, z: 4.179 }, isColonel: true },
  { offset: { x: 4.288, y: -11.674, z: 4.179 }, isColonel: false },
  { offset: { x: -4.215, y: -8.161, z: 4.179 }, isColonel: false },
  { offset: { x: 4.267, y: -4.745, z: 4.179 }, isColonel: false },
  { offset: { x: -4.225, y: -12.46, z: 4.179 }, isColonel: false },
];

const CIRCLE_WAYPOINTS: Vec3[] = [
  { x: 210.4842, y: 914.7, z: 6.0 },
  { x: 209.1303, y: 871.395, z: 6.0 },
  { x: 190.7315, y: 844.9837, z: 6.0 },
  { x: 166.0, y: 862.7161, z: 6.0 },
  { x: 173.0, y: 907.8094, z: 6.0 },
  { x: 196.3743, y: 924.7827, z: 6.0 },
];

const BOAT03_WAYPOINTS: Vec3[] = [
  { x: 171.0578, y: 942.3843, z: 6.0 },
  { x: 148.7975, y: 947.8748, z: 6.0 },
  { x: 129.6003, y: 936.7351, z: 6.0 },
  { x: 122.3512, y: 920.2498, z: 6.0 },
  { x: 124.624, y: 909.1359, z: 6.0 },
  { x: 138.0438, y: 900.7563, z: 6.0 },
  { x: 161.4032, y: 891.2236, z: 6.0 },
  { x: 176.3047, y: 887.8659, z: 6.0 },
];

const JETTY_SHARED_PATH: Vec2[] = [
  { x: -257.2504, y: -1214.484 },
  { x: -266.0016, y: -1214.5647 },
  { x: -321.7568, y: -1214.5964 },
];

const BOARDER_ROUTES: Vec2[][] = [
  [
    { x: 196.3903, y: 888.9396 },
    { x: 194.5447, y: 914.6995 },
    { x: 192.41, y: 901.3952 },
    { x: 196.3216, y: 899.4728 },
    { x: 192.9792, y: 875.6545 },
    { x: 191.2296, y: 869.7584 },
  ],
  [
    { x: 196.3903, y: 888.9396 },
    { x: 194.5447, y: 914.6995 },
    { x: 192.41, y: 901.3952 },
    { x: 187.9892, y: 900.3357 },
    { x: 184.6517, y: 876.7971 },
    { x: 184.4611, y: 870.8157 },
  ],
  [
    { x: 184.8738, y: 891.4559 },
    { x: 194.5447, y: 914.6995 },
    { x: 192.41, y: 901.3952 },
    { x: 196.3216, y: 899.4728 },
    { x: 192.9792, y: 875.6545 },
    { x: 191.2296, y: 869.7584 },
  ],
  [
    { x: 184.8738, y: 891.4559 },
    { x: 194.5447, y: 914.6995 },
    { x: 192.41, y: 901.3952 },
    { x: 187.9892, y: 900.3357 },
    { x: 184.6517, y: 876.7971 },
    { x: 184.4611, y: 870.8157 },
  ],
];

const HUNTER_OFFSETS: Vec3[] = [
  { x: 0.0, y: 0.0, z: 7.0 },
  { x: 70.0, y: 70.0, z: 22.0 },
  { x: 70.0, y: 0.0, z: 14.0 },
  { x: 70.0, y: -70.0, z: 14.0 },
  { x: 0.0, y: -70.0, z: 14.0 },
  { x: -70.0, y: -70.0, z: 14.0 },
  { x: -70.0, y: 0.0, z: 14.0 },
  { x: -70.0, y: 70.0, z: 22.0 },
  { x: 0.0, y: 70.0, z: 22.0 },
];

const HUNTER_SECTOR_NEXT: Record<number, [number, number, number]> = {
  1: [5, 6, 6],
  2: [6, 7, 7],
  3: [7, 8, 8],
  4: [7, 8, 1],
  5: [8, 8, 1],
  6: [1, 1, 2],
  7: [2, 3, 4],
  8: [3, 4, 5],
};

const BARRICADE_BOAT_SPECS: BarricadeBoatSpec[] = [
  {
    model: DINGHY,
    pos: { x: 246.161, y: 934.99, z: 6.0 },
    heading: 165.0,
    hasDriver: true,
    shooters: [{ offset: { x: 0.0742, y: -0.8961, z: 1.0623 }, facing: Facing.Back }],
  },
  {
    model: DINGHY,
    pos: { x: 252.074, y: 929.9, z: 6.0 },
    heading: 165.0,
    hasDriver: true,
    shooters: [{ offset: { x: 0.0742, y: -0.8961, z: 1.0623 }, facing: Facing.Back }],
  },
  {
    model: RIO,
    pos: { x: 229.653, y: 929.049, z: 6.0 },
    heading: 124.5,
    hasDriver: true,
    shooters: [{ offset: { x: 0.0, y: 4.0, z: 1.5 }, facing: Facing.Forward }],
  },
  {
    model: TROPIC,
    pos: { x: 217.382, y: 940.656, z: 6.0 },
    heading: -136.5,
    hasDriver: false,
    shooters: [],
  },
  {
    model: DINGHY,
    pos: { x: 210.127, y: 932.185, z: 6.0 },
    heading: 166.5,
    hasDriver: true,
    shooters: [{ offset: { x: 0.0742, y: -0.8961, z: 1.0623 }, facing: Facing.Back }],
  },
  {
    model: MARQUIS,
    pos: { x: 201.639, y: 942.166, z: 6.0 },
    heading: 72.0,
    hasDriver: false,
    shooters: [
      { offset: { x: 0.0, y: -2.0, z: 1.2 }, facing: Facing.Forward },
      { offset: { x: 0.0, y: 6.0, z: 2.65 }, facing: Facing.Forward },
      { offset: { x: 0.0, y: 10.0, z: 1.9 }, facing: Facing.Forward },
    ],
  },
  {
    model: TROPIC,
    pos: { x: 187.631, y: 953.41, z: 6.0 },
    heading: -126.0,
    hasDriver: false,
    shooters: [],
  },
  {
    model: MARQUIS,
    pos: { x: 168.216, y: 955.625, z: 6.0 },
    heading: -106.5,
    hasDriver: false,
    shooters: [],
  },
  {
    model: TROPIC,
    pos: { x: 195.398, y: 767.808, z: 6.0 },
    heading: -7.5,
    hasDriver: true,
    shooters: [],
  },
];

function setupSailor(ped: Char): void {
  ped.setAsPlayerFriend($.player1, true);
  ped.clearThreatSearch();
  ped.setThreatSearch(THREAT_GANG_STREET);
  ped.setHeedThreats(true);
  ped.setPersonality(PedStat.ToughGuy);
  ped.setStayInSamePlace(true);
  ped.setUsePednodeSeek(false);
  ped.setAccuracy(15);
  ped.setNeverTargeted(true);
  ped.setIgnoreThreatsBehindObjects(true);
}

function setupJettyGoon(ped: Char): void {
  ped.clearThreatSearch();
  ped.giveWeapon(WeaponType.Uzi, 9999);
  ped.setPersonality(PedStat.ToughGuy);
  ped.setRunning(true);
  ped.setUsePednodeSeek(false);
  ped.setStayInSamePlace(true);
}

function setupBoarder(ped: Char): void {
  ped.setStayInSamePlace(true);
  ped.giveWeapon(WeaponType.Pistol, 9999);
  ped.clearThreatSearch();
  ped.setThreatSearch(THREAT_PLAYER1);
  ped.setThreatSearch(THREAT_GUN);
  ped.setHeedThreats(true);
  ped.setObjRunToCoord(196.3903, 888.9396);
  ped.setUsePednodeSeek(false);
  ped.setPersonality(PedStat.ToughGuy);
  ped.setIgnoreThreatsBehindObjects(true);
  ped.setCeaseAttackTimer(1500);
}

function setupBoatShooter(ped: Char): void {
  ped.setStayInSamePlace(true);
  ped.giveWeapon(WeaponType.Pistol, 9999);
  ped.clearThreatSearch();
  ped.setThreatSearch(THREAT_PLAYER1);
  ped.setHeedThreats(true);
  ped.setUsePednodeSeek(false);
  ped.setObjKillPlayerOnFoot($.player1);
  ped.setPersonality(PedStat.ToughGuy);
}

function setupHeliPassenger(ped: Char): void {
  ped.setStayInSamePlace(true);
  ped.giveWeapon(WeaponType.Pistol, 9999);
  ped.clearThreatSearch();
  ped.setThreatSearch(THREAT_PLAYER1);
  ped.setThreatSearch(THREAT_GUN);
  ped.setHeedThreats(true);
  ped.setPersonality(PedStat.ToughGuy);
}

function queueAudio(audioMap: Record<number, AudioCueState>, id: number, gameTimer: number, timeoutMs: number): void {
  let state: AudioCueState;

  state = audioMap[id];
  if (state && state.flag === 0) {
    state.flag = 1;
    state.timeout = gameTimer + timeoutMs;
  }
}

function updateMissionAudio(
  audioMap: Record<number, AudioCueState>,
  gameTimer: number,
  textTimer: number,
  heliAudioCounter: number
): number {
  let i: number;
  let cue: AudioCueDef;
  let state: AudioCueState;
  let heliState: AudioCueState;
  let key: string;

  for (i = 0; i < AUDIO_CUES.length; i++) {
    cue = AUDIO_CUES[i];
    state = audioMap[cue.id];
    if (state.flag === 3 && Audio.HasMissionAudioFinished(1)) {
      Text.ClearThisPrint(cue.key);
      state.flag = cue.doneState;
      $.is_audio_in_use = 0;
      return heliAudioCounter;
    }
    if (state.flag === 2 && Audio.HasMissionAudioLoaded(1)) {
      Audio.PlayMissionAudio(1);
      if (textTimer < gameTimer) {
        Text.PrintNow(cue.key, 10000, TextStyle.Middle);
      }
      state.flag = 3;
    }
    if (state.flag === 1) {
      if ($.is_audio_in_use === 0) {
        Audio.LoadMissionAudio(1, cue.key as any);
        state.flag = 2;
        $.is_audio_in_use = 1;
      } else if (gameTimer > state.timeout) {
        state.flag = 0;
      }
    }
  }

  heliState = audioMap[4];
  if (heliState.flag === 3 && Audio.HasMissionAudioFinished(1)) {
    for (i = 0; i < HELI_AUDIO_KEYS.length; i++) {
      Text.ClearThisPrint(HELI_AUDIO_KEYS[i]);
    }
    heliState.flag = 0;
    $.is_audio_in_use = 0;
    return heliAudioCounter;
  }
  if (heliState.flag === 2 && Audio.HasMissionAudioLoaded(1)) {
    Audio.PlayMissionAudio(1);
    if (textTimer < gameTimer) {
      Text.PrintNow(HELI_AUDIO_KEYS[heliAudioCounter], 10000, TextStyle.Middle);
    }
    heliAudioCounter = (heliAudioCounter + 1) % HELI_AUDIO_KEYS.length;
    heliState.flag = 3;
  }
  if (heliState.flag === 1) {
    if ($.is_audio_in_use === 0) {
      key = HELI_AUDIO_KEYS[heliAudioCounter];
      Audio.LoadMissionAudio(1, key as any);
      heliState.flag = 2;
      $.is_audio_in_use = 1;
    } else if (gameTimer > heliState.timeout) {
      heliState.flag = 0;
    }
  }

  return heliAudioCounter;
}

function updateCirclingBoat(boat: Car, driver: Char, shooter: Char, flag: number): { boat: Car; flag: number } {
  let wp: Vec3;

  if (flag < 0) {
    return { boat, flag };
  }
  if (Car.IsDead(boat) || Char.IsDead(driver) || Char.IsDead(shooter)) {
    driver.markAsNoLongerNeeded();
    if (Char.IsDead(shooter)) {
      shooter.markAsNoLongerNeeded();
    }
    boat.markAsNoLongerNeeded();
    return { boat: -1 as any, flag };
  }

  wp = CIRCLE_WAYPOINTS[flag < CIRCLE_WAYPOINTS.length ? flag : 0];
  boat.goto(wp.x, wp.y, wp.z);
  if (boat.locate3D(wp.x, wp.y, wp.z, 8.0, 8.0, 8.0, false)) {
    flag = flag >= 5 ? 0 : flag + 1;
  }
  shooter.setObjKillPlayerOnFoot($.player1);
  return { boat, flag };
}

function updateBoarder(boarder: BoarderState, triggerReady: boolean, audioMap: Record<number, AudioCueState>, gameTimer: number): void {
  let playerPos: Vec3;
  let wp: Vec2;

  if (triggerReady && boarder.flag === 0) {
    playerPos = $.player1.getCoordinates();
    if (playerPos.z > 11.2) {
      boarder.ped = Char.Create(PedType.Gang3, HMOST, boarder.spawnPos.x, boarder.spawnPos.y, boarder.spawnPos.z);
      setupBoarder(boarder.ped);
      boarder.flag = 1;
    }
  }

  if (Char.IsDead(boarder.ped)) {
    boarder.ped.removeElegantly();
    boarder.flag = 0;
    return;
  }

  if (boarder.flag >= 1 && boarder.flag <= 6) {
    wp = boarder.route[boarder.flag - 1];
    if (boarder.ped.isObjNoObj()) {
      boarder.ped.setObjRunToCoord(wp.x, wp.y);
      boarder.ped.setUsePednodeSeek(false);
    }
    if (boarder.ped.locateOnFoot2D(wp.x, wp.y, boarder.flag === 6 ? 2.0 : 1.0, boarder.flag === 6 ? 2.0 : 1.0, false)) {
      if (boarder.flag === 6) {
        boarder.ped.setObjKillPlayerOnFoot($.player1);
        if (boarder.playAudio13) {
          queueAudio(audioMap, 13, gameTimer, 5000);
        }
        boarder.flag = 7;
      } else {
        boarder.flag += 1;
      }
    }
  } else if (boarder.flag === 7) {
    boarder.ped.setObjKillPlayerOnFoot($.player1);
  }
}

function updateTransportHeli(
  state: TransportHeliState,
  gameTimer: number,
  audioMap: Record<number, AudioCueState>,
  nextText: number,
  textTimer: number
): { nextText: number; textTimer: number } {
  let i: number;

  if (state.counter === -1 && state.timer < gameTimer) {
    state.counter = 0;
  }

  if (state.counter === 0) {
    state.heli = Car.Create(MAVERICK, state.spawnPos.x, state.spawnPos.y, state.spawnPos.z);
    state.pilot = Char.CreateInsideCar(state.heli, PedType.Gang3, HMOST);
    state.heli.lockDoors(CarLock.Locked);
    for (i = 0; i < 3; i++) {
      state.passengers[i] = Char.CreateAsPassenger(state.heli, PedType.Gang3, HMOST, i);
      setupHeliPassenger(state.passengers[i]);
    }
    state.heli.setForwardSpeed(0.1);
    state.heli.gotoCoords(state.spawnPos.x, state.spawnPos.y, state.approachZ, 30);
    state.counter = 1;
    return { nextText, textTimer };
  }

  if (state.counter <= 0) {
    return { nextText, textTimer };
  }

  if (!Car.IsDead(state.heli)) {
    if (!Char.IsDead(state.pilot)) {
      if (state.counter === 1) {
        if (state.heli.locate3D(state.spawnPos.x, state.spawnPos.y, state.approachZ, 5.0, 5.0, 4.0, false)) {
          state.counter = 2;
        }
      } else if (state.counter === 2) {
        state.heli.gotoCoords(state.hoverPos.x, state.hoverPos.y, state.hoverPos.z, 20);
        if (state.playAudio4AtStep2 && nextText === 2) {
          Text.PrintNow('COL5_B5', 5000, TextStyle.Middle);
          textTimer = gameTimer + 4000;
          queueAudio(audioMap, 4, gameTimer, 5000);
          nextText += 1;
        }
        if (state.heli.locate3D(state.hoverPos.x, state.hoverPos.y, state.hoverPos.z, 10.0, 10.0, 5.0, false)) {
          if (state.playAudio4AtStep0) {
            queueAudio(audioMap, 4, gameTimer, 5000);
          }
          state.counter = 3;
        }
      } else if (state.counter === 3) {
        state.heli.gotoCoords(state.hoverPos.x, state.hoverPos.y, 16.0, 10);
        if (state.heli.locate2D(state.hoverPos.x, state.hoverPos.y, 5.0, 5.0, false)) {
          state.dropoffTimer = gameTimer + 100;
          state.counter = 4;
        }
      } else if (state.counter === 4 && gameTimer > state.dropoffTimer) {
        if (!Char.IsDead(state.passengers[0])) {
          state.passengers[0].setObjKillPlayerOnFoot($.player1);
        }
        state.dropoffTimer = gameTimer + 100;
        state.counter = 5;
      } else if (state.counter === 5 && gameTimer > state.dropoffTimer) {
        if (!Char.IsDead(state.passengers[1])) {
          state.passengers[1].setObjKillPlayerOnFoot($.player1);
        }
        state.dropoffTimer = gameTimer + 80;
        state.counter = 6;
      } else if (state.counter === 6 && gameTimer > state.dropoffTimer) {
        if (!Char.IsDead(state.passengers[2])) {
          state.passengers[2].setObjKillPlayerOnFoot($.player1);
        }
        state.dropoffTimer = gameTimer + 1500;
        if (audioMap[state.audioPrimary].flag === 0) {
          queueAudio(audioMap, state.audioPrimary, gameTimer, 5000);
        } else {
          audioMap[state.audioPrimary].flag = 0;
          queueAudio(audioMap, state.audioSecondary, gameTimer, 5000);
        }
        state.counter = 7;
      } else if (state.counter === 7 && gameTimer > state.dropoffTimer) {
        state.heli.gotoCoords(189.1993, 879.1445, 30.0, 20);
        if (state.heli.locate3D(189.1993, 879.1445, 30.0, 5.0, 5.0, 4.0, false)) {
          state.counter = 8;
        }
      } else if (state.counter === 8) {
        state.heli.gotoCoords(state.spawnPos.x, state.spawnPos.y, state.approachZ, 20);
        if (state.heli.locate3D(state.spawnPos.x, state.spawnPos.y, state.approachZ, 5.0, 5.0, 4.0, false)) {
          state.counter = 9;
        }
      } else if (state.counter === 9) {
        state.heli.gotoCoords(state.spawnPos.x, state.spawnPos.y, state.spawnPos.z + 1.5, 20);
        if (state.heli.locate3D(state.spawnPos.x, state.spawnPos.y, state.spawnPos.z + 1.5, 5.0, 5.0, 4.0, false)) {
          for (i = 0; i < 3; i++) {
            state.passengers[i].markAsNoLongerNeeded();
            state.passengers[i] = Char.CreateAsPassenger(state.heli, PedType.Gang3, HMOST, i);
            setupHeliPassenger(state.passengers[i]);
          }
          state.heli.gotoCoords(state.spawnPos.x, state.spawnPos.y, 40.0, 20);
          state.counter = 1;
        }
      }
    } else {
      for (i = 0; i < 3; i++) {
        if (!Char.IsDead(state.passengers[i]) && state.passengers[i].isInAnyCar()) {
          state.passengers[i].setObjLeaveAnyCar();
        }
      }
      state.heli.makeComeCrashingDown();
      state.heli.closeAllDoors();
      state.heli.markAsNoLongerNeeded();
      state.pilot.removeElegantly();
      state.heli = -1 as any;
    }
  } else {
    state.heli.markAsNoLongerNeeded();
  }

  for (i = 0; i < 3; i++) {
    if (Char.IsDead(state.passengers[i])) {
      state.passengers[i].removeElegantly();
    }
  }
  return { nextText, textTimer };
}

function updateKillerChopperFlyby(
  chopper: Car,
  flyToCounter: number,
  justComeFrom: number,
  oldFlyToZ: number
): { flyToCounter: number; justComeFrom: number; oldFlyToZ: number } {
  let playerPos: Vec3, chopperPos: Vec3, offset: Vec3;
  let flyToX: number, flyToY: number, flyToZ: number, groundZ: number, locateSize: number;
  let randIdx: number;
  let choices: [number, number, number];

  playerPos = $.player1.getCoordinates();
  offset = HUNTER_OFFSETS[flyToCounter] ?? HUNTER_OFFSETS[0];
  flyToX = playerPos.x + offset.x;
  flyToY = playerPos.y + offset.y;
  flyToZ = playerPos.z + offset.z;
  if (flyToCounter > 0) {
    justComeFrom = flyToCounter;
  }

  chopperPos = chopper.getCoordinates();
  groundZ = World.GetGroundZFor3DCoord(chopperPos.x, chopperPos.y, chopperPos.z) + 10.0;
  if (flyToZ < groundZ) {
    oldFlyToZ = flyToZ;
    flyToZ = groundZ;
  }

  chopper.gotoCoords(flyToX, flyToY, flyToZ, 40);
  locateSize = flyToCounter === 0 ? 10.0 : 15.0;
  if (chopper.locate3D(flyToX, flyToY, flyToZ, locateSize, locateSize, 10.0, false)) {
    if (flyToCounter === 0) {
      if (justComeFrom === 0) {
        justComeFrom = 1;
      }
      choices = HUNTER_SECTOR_NEXT[justComeFrom] ?? [5, 6, 6];
      randIdx = Math.floor(Math.random() * 3);
      flyToCounter = choices[randIdx];
    } else {
      flyToCounter = 0;
    }
  }

  return { flyToCounter, justComeFrom, oldFlyToZ };
}

function advanceJettyGoon(ped: Char, counter: number, finalCoord: Vec2): number {
  let wp: Vec2;

  if (counter < 3) {
    wp = JETTY_SHARED_PATH[counter];
    if (counter === 0) {
      ped.setObjRunToCoord(wp.x, wp.y);
      ped.setUsePednodeSeek(false);
      return 1;
    }
    if (ped.locateOnFoot2D(wp.x, wp.y, 1.5, 1.5, false)) {
      if (counter === 2) {
        ped.setObjRunToCoord(finalCoord.x, finalCoord.y);
        ped.setUsePednodeSeek(false);
        return 4;
      }
      wp = JETTY_SHARED_PATH[counter + 1];
      ped.setObjRunToCoord(wp.x, wp.y);
      ped.setUsePednodeSeek(false);
      return counter + 1;
    }
    return counter;
  }
  return counter;
}

function steerChaseBoat(boat: Car, offset: Vec3, invertHeading: boolean, headingRate: number): void {
  let targetPos: Vec3;
  let yachtHeading: number, boatHeading: number, diff: number;

  targetPos = $.the_yacht.getOffsetInWorldCoords(offset.x, offset.y, offset.z);
  yachtHeading = $.the_yacht.getHeading();
  boatHeading = boat.getHeading();
  diff = yachtHeading - boatHeading;
  if (diff < -180.0) {
    diff += 360.0;
  }
  if (diff > 180.0) {
    diff -= 360.0;
  }

  if (invertHeading) {
    boatHeading += diff < 0.0 ? -timed(headingRate) : timed(headingRate);
  } else {
    boatHeading += diff < 0.0 ? timed(headingRate) : -timed(headingRate);
  }

  if (boat.locate3D(targetPos.x, targetPos.y, 6.0, invertHeading ? 10.0 : 5.0, invertHeading ? 10.0 : 5.0, 5.0, false)) {
    boat.setCruiseSpeed(2.0);
    if (diff > 5.0 && diff < -5.0) {
      boat.setHeading(boatHeading);
    }
  } else if (boat.locate2D(targetPos.x, targetPos.y, invertHeading ? 30.0 : 10.0, invertHeading ? 30.0 : 10.0, false)) {
    boat.setCruiseSpeed(6.0);
    if (diff > 5.0 && diff < -5.0) {
      boat.setHeading(boatHeading);
    }
  } else {
    boat.setCruiseSpeed(12.0);
  }

  boat.goto(targetPos.x, targetPos.y, 6.0);
}

function getCol5aConfig(): CutsceneConfig {
  let yachtPos: Vec3;

  yachtPos = $.the_yacht.getCoordinates();
  return {
    name: 'COL_5A',
    offset: {
      x: yachtPos.x + YACHT_CS_OFFSET.x,
      y: yachtPos.y + YACHT_CS_OFFSET.y,
      z: yachtPos.z + YACHT_CS_OFFSET.z,
    },
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'csplay', anim: 'csplay' },
      { slot: 2, specialId: SPECIAL02, model: 'cscolo', anim: 'cscolo' },
      { slot: 3, specialId: SPECIAL03, model: 'cgona', anim: 'cgona' },
      { slot: 4, specialId: SPECIAL04, model: 'cgonb', anim: 'cgonb' },
    ],
    lines: [
      { time: 791, key: 'COL5A_1' },
      { time: 3435, key: 'COL5A_2' },
      { time: 4140, key: 'COL5A_3' },
      { time: 7919, key: 'COL5A_4' },
      { time: 9945, key: 'COL5A_5' },
      { time: 11371, key: 'COL5A_6' },
      { time: 16000, key: 'COL5A_7' },
      { time: 17365, key: 'COL5A_8' },
    ],
    endTime: 21837,
    nearClip: 0.1,
  };
}

function getCol5bConfig(): CutsceneConfig {
  let yachtPos: Vec3;
  let csOffset: Vec3;

  yachtPos = $.the_yacht.getCoordinates();
  csOffset = {
    x: yachtPos.x + YACHT_CS_OFFSET.x,
    y: yachtPos.y + YACHT_CS_OFFSET.y,
    z: yachtPos.z + YACHT_CS_OFFSET.z,
  };
  return {
    name: 'COL_5B',
    offset: csOffset,
    sceneLoadPos: csOffset,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'csplay', anim: 'csplay' },
      { slot: 2, specialId: SPECIAL02, model: 'cscolo', anim: 'cscolo' },
    ],
    lines: [
      { time: 5880, key: 'COL5B_1' },
      { time: 8941, key: 'COL5B_2' },
      { time: 12276, key: 'COL5B_3' },
      { time: 17735, key: 'COL5B_4' },
      { time: 18884, key: 'COL5B_5' },
      { time: 24046, key: 'COL5B_6' },
      { time: 27722, key: 'COL5B_7' },
      { time: 30400, key: 'COL5B_8' },
    ],
    endTime: 32127,
    nearClip: 0.1,
  };
}

async function restoreYachtOnFail(yachtStartPos: Vec3): Promise<void> {
  let yachtPos: Vec3;
  let heading: number;
  let tempYacht: ScriptObject;
  let partModels: number[];
  let i: number;

  yachtPos = $.the_yacht.getCoordinates();
  heading = $.the_yacht.getHeading();
  partModels = [yt_main_body, yt_main_body2, yt_doors14, yt_tmp_boat, lodmain_body];

  for (i = 0; i < partModels.length; i++) {
    tempYacht = ScriptObject.CreateNoOffset(partModels[i], yachtPos.x, yachtPos.y, yachtPos.z);
    tempYacht.setHeading(heading);
    tempYacht.markAsNoLongerNeeded();
  }

  $.the_path_spline.setPosition(0.0);
  $.the_path_spline.setSpeed(0.0);
  $.the_yacht7 = ScriptObject.CreateNoOffset(yt_gangplnk_tmp, yachtStartPos.x, yachtStartPos.y, yachtStartPos.z);
  $.the_yacht7.dontRemove();
  $.the_yacht8 = ScriptObject.CreateNoOffset(yacht_chunk_kb, yachtStartPos.x, yachtStartPos.y, yachtStartPos.z);
  $.the_yacht8.dontRemove();

  if ($.player1.isPlaying()) {
    Streaming.RequestCollision(PIER_FAIL_POS.x, PIER_FAIL_POS.y);
    Streaming.LoadScene(PIER_FAIL_POS.x, PIER_FAIL_POS.y, PIER_FAIL_POS.z);
    World.ClearArea(PIER_FAIL_POS.x, PIER_FAIL_POS.y, PIER_FAIL_POS.z, 1.0, true);
    if (!$.player1.isInAnyCar()) {
      $.player1.setCoordinates(PIER_FAIL_POS.x, PIER_FAIL_POS.y, PIER_FAIL_POS.z);
    } else {
      $.player1.warpFromCarToCoord(PIER_FAIL_POS.x, PIER_FAIL_POS.y, PIER_FAIL_POS.z);
    }
    $.player1.setHeading(PIER_FAIL_POS.heading);
    Camera.SetBehindPlayer();
    Camera.RestoreJumpcut();
    Camera.SetFadingColor(225, 225, 225);
    Camera.DoFade(1000, 1);
  }
}

export default async function (): Promise<void> {
  let i: number, j: number, gameTimer: number, health: number, weaponInfo: { weaponType: number; weaponAmmo: number; weaponModel: number };
  let yachtStartPos: Vec3, yachtPos: Vec3, spawnPos: Vec3;
  let yachtSpeed: number, yachtHeading: number;
  let initialYachtSpeedup: number, firstBoatsDead: number, boat01Dead: number, boat02Dead: number, boat03Dead: number;
  let firstBoatsTimer: number, stopForBarricade: number, createdBridgeScene: number, clearRouteFlag: number;
  let barricadeBoat01Flag: number, barricadeBoat02Flag: number, barricadeBoat03Flag: number;
  let barricadeBoat05Flag: number, barricadeBoat09Flag: number;
  let cutsceneCounter: number, cutsceneTimer: number, nextText: number, textTimer: number;
  let gotAmmoMessage: number, gotHealthMessage: number, gotHunterMessage: number, givenPlayerSmgFlag: number;
  let playedBridgeDialogue: number, playedThisDialogue: number, playedThisDialogue2: number, playedThisDialogue3: number;
  let playedAudio7: number, playedAudio9: number, playedAudio15: number;
  let killerChopperCreated: number, killerChopperFlyToCounter: number, killerChopperJustComeFrom: number, oldFlyToZ: number;
  let hunterTimer: number, heliAudioCounter: number;
  let car01Counter: number, car01Timer: number, car02Counter: number, car02Timer: number, boat01Timer: number;
  let car01GoonCounters: number[], car02GoonCounters: number[];
  let missionPassed: boolean;
  let audioMap: Record<number, AudioCueState>;
  let sailors: Char[], colonels: SailorSpec[];
  let boarders: BoarderState[];
  let heli1State: TransportHeliState, heli2State: TransportHeliState;
  let boat: Car, spec: BarricadeBoatSpec, wp: Vec3;
  let allEntitiesToDelete: { delete(): void }[];

  missionPassed = false;
  yachtStartPos = { x: 0.0, y: 0.0, z: 0.0 };
  audioMap = {};
  for (i = 0; i < AUDIO_CUES.length; i++) {
    audioMap[AUDIO_CUES[i].id] = { flag: 0, timeout: 0 };
  }
  audioMap[4] = { flag: 0, timeout: 0 };

  boarders = [
    { ped: -1 as any, flag: 0, spawnPos: { x: 195.7159, y: 886.0515, z: 8.0 }, route: BOARDER_ROUTES[0], playAudio13: true },
    { ped: -1 as any, flag: 0, spawnPos: { x: 195.7159, y: 886.0515, z: 8.0 }, route: BOARDER_ROUTES[1], playAudio13: false },
    { ped: -1 as any, flag: 0, spawnPos: { x: 184.5751, y: 887.7821, z: 8.0 }, route: BOARDER_ROUTES[2], playAudio13: true },
    { ped: -1 as any, flag: 0, spawnPos: { x: 184.5751, y: 887.7821, z: 8.0 }, route: BOARDER_ROUTES[3], playAudio13: false },
  ];

  heli1State = {
    heli: -1 as any,
    pilot: -1 as any,
    passengers: [-1 as any, -1 as any, -1 as any],
    counter: -2,
    timer: 0,
    dropoffTimer: 0,
    spawnPos: { x: 314.2827, y: 993.9822, z: 13.2063 },
    approachZ: 40.0,
    hoverPos: { x: 188.1993, y: 877.1445, z: 30.0 },
    audioPrimary: 12,
    audioSecondary: 13,
    playAudio4AtStep2: true,
    playAudio4AtStep0: false,
  };

  heli2State = {
    heli: -1 as any,
    pilot: -1 as any,
    passengers: [-1 as any, -1 as any, -1 as any],
    counter: -1,
    timer: 0,
    dropoffTimer: 0,
    spawnPos: { x: 302.9623, y: 909.7476, z: 11.6869 },
    approachZ: 32.0,
    hoverPos: { x: 188.1993, y: 879.1445, z: 25.0 },
    audioPrimary: 14,
    audioSecondary: 16,
    playAudio4AtStep2: false,
    playAudio4AtStep0: true,
  };

  await runMission(
    {
      name: 'story/general5.ts',
      textTable: 'GENERA5',
      passedKey: 'COL_5',
      reward: 5000,
      progress: 1,
      dropoff: { x: -163.0, y: -1439.4, z: 9.0, heading: 201.5 },
    },
    async () => {
      yachtSpeed = 0.0;
      initialYachtSpeedup = 0;
      firstBoatsDead = 0;
      boat01Dead = 0;
      boat02Dead = 0;
      boat03Dead = 0;
      firstBoatsTimer = 0;
      stopForBarricade = 0;
      createdBridgeScene = 0;
      clearRouteFlag = 0;
      barricadeBoat01Flag = -1;
      barricadeBoat02Flag = -1;
      barricadeBoat03Flag = -1;
      barricadeBoat05Flag = -1;
      barricadeBoat09Flag = -1;
      cutsceneCounter = 0;
      cutsceneTimer = 0;
      nextText = 0;
      textTimer = 0;
      gotAmmoMessage = 0;
      gotHealthMessage = 0;
      gotHunterMessage = 0;
      givenPlayerSmgFlag = 0;
      playedBridgeDialogue = 0;
      playedThisDialogue = 0;
      playedThisDialogue2 = 0;
      playedThisDialogue3 = 0;
      playedAudio7 = 0;
      playedAudio9 = 0;
      playedAudio15 = 0;
      killerChopperCreated = 0;
      killerChopperFlyToCounter = 0;
      killerChopperJustComeFrom = 0;
      oldFlyToZ = 10.0;
      hunterTimer = 0;
      heliAudioCounter = 0;
      car01Counter = 0;
      car01Timer = 0;
      car02Counter = 0;
      car02Timer = 0;
      boat01Timer = 0;
      car01GoonCounters = [0, 0, 0, 0];
      car02GoonCounters = [0, 0, 0, 0];
      $.is_audio_in_use = 0;

      yachtStartPos = $.the_yacht.getCoordinates();
      Char.SetThreatReactionRangeMultiplier(6.0);
      Clock.SetTimeOfDay(6, 0);
      Weather.ForceNow(WeatherType.Sunny);

      await loadModels(...YACHT_CS_MODELS);
      await runCutscene(getCol5aConfig());
      releaseModels(...YACHT_CS_MODELS);

      $.player1.setMood(PlayerMood.Wisecracking, 60000);

      Streaming.LoadSpecialCharacter(1, 'igcolon');
      Streaming.LoadSpecialCharacter(2, 'cgona');
      await loadModels(...MISSION_MODELS);
      while (!Streaming.HasSpecialCharacterLoaded(1) || !Streaming.HasSpecialCharacterLoaded(2)) {
        await asyncWait(0);
      }

      $.player1.giveWeapon(WeaponType.Katana, 1);
      $.player1.addArmour(200);
      health = $.player1.getHealth();
      if (health < 100) {
        $.player1.setHealth(100);
      }

      $.pier_closed.delete();
      Camera.SetFadingColor(0, 0, 1);
      Camera.DoFade(1500, 1);
      World.SetCarDensityMultiplier(0.0);
      World.SetPedDensityMultiplier(0.0);
      $.the_yacht3.delete();
      $.the_yacht7.delete();
      $.the_yacht8.delete();

      spawnPos = $.the_yacht.getOffsetInWorldCoords(-0.277, -16.662, 3.152);
      $.player1.setCoordinates(spawnPos.x, spawnPos.y, spawnPos.z);
      $.player1.setHeading(0.0);
      Camera.SetBehindPlayer();

      sailors = [];
      colonels = SAILOR_SPECS;
      for (i = 0; i < colonels.length; i++) {
        sailors[i] = Char.Create(
          PedType.CivMale,
          colonels[i].isColonel ? SPECIAL01 : SPECIAL02,
          spawnPos.x,
          spawnPos.y,
          spawnPos.z
        );
        setupSailor(sailors[i]);
        if (colonels[i].isColonel) {
          sailors[i].setSuffersCriticalHits(false);
          sailors[i].setProofs(false, false, true, true, false);
          sailors[i].setAccuracy(40);
          sailors[i].setHealth(500);
        }
        sailors[i].attachToObject(
          $.the_yacht,
          colonels[i].offset.x,
          colonels[i].offset.y,
          colonels[i].offset.z,
          Facing.Forward,
          360.0,
          WeaponType.Ruger
        );
      }
      $.colonel = sailors[0];
      $.colonel_goon1 = sailors[1];
      $.colonel_goon2 = sailors[2];
      $.colonel_goon3 = sailors[3];
      $.colonel_goon4 = sailors[4];

      $.the_path_spline.setSpeed(0.0);

      $.boat01 = Car.Create(MARQUIS, -327.2818, -1207.3, 6.0);
      $.boat01.setHeading(90.0);
      $.boat01.setOnlyDamagedByPlayer(true);
      $.boat02 = Car.Create(SPEEDER, -332.1327, -1221.6234, 6.0);
      $.boat02.setHeading(90.0);
      $.boat02.setOnlyDamagedByPlayer(true);
      $.boat03 = Car.Create(RIO, -332.6164, -1233.0079, 6.0);
      $.boat03.setHeading(90.0);
      $.boat03.setOnlyDamagedByPlayer(true);

      gameTimer = Clock.GetGameTimer();
      car01Timer = gameTimer + 12000;

      await asyncWait(0);

      $.player1.setControl(false);
      Game.SetEveryoneIgnorePlayer($.player1, true);
      Hud.SwitchWidescreen(true);
      Game.SetAllCarsCanBeDamaged(false);
      Camera.SetFixedPosition(-410.4125, -1320.8638, 12.1604, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-409.6047, -1320.2751, 12.1915, SwitchType.JumpCut);
      cutsceneTimer = gameTimer + 6100;

      while (true) {
        await asyncWait(0);
        gameTimer = Clock.GetGameTimer();
        $.player1.alterWantedLevel(0);

        if ($.player1.isInAnyCar() && !$.player1.isInAnyBoat()) {
          if (!Char.IsDead($.colonel)) {
            $.colonel.explodeHead();
          }
          Text.PrintNow('COL5_B3', 5000, TextStyle.Middle);
          Camera.SetFadingColor(225, 225, 225);
          Camera.DoFade(1000, 0);
          while (Camera.GetFadingStatus()) {
            await asyncWait(0);
          }
          FAIL('mission_failed');
        }

        if (createdBridgeScene === 0) {
          weaponInfo = $.scplayer.getWeaponInSlot(7);
          if (weaponInfo.weaponAmmo < 1) {
            $.player1.giveWeapon(WeaponType.Ruger, 180);
          }
        }
        if (givenPlayerSmgFlag === 0) {
          weaponInfo = $.scplayer.getWeaponInSlot(6);
          if (weaponInfo.weaponAmmo < 1) {
            $.player1.giveWeapon(WeaponType.Uzi, 80);
            givenPlayerSmgFlag = 1;
          }
        }

        if (stopForBarricade === 2) {
          if (gotAmmoMessage === 0) {
            weaponInfo = $.scplayer.getWeaponInSlot(7);
            if (weaponInfo.weaponAmmo < 1) {
              Text.PrintNow('COL5_B6', 5000, TextStyle.Middle);
              textTimer = gameTimer + 4000;
              gotAmmoMessage = 1;
            }
          }
          if (gotHealthMessage === 0 && !$.player1.isHealthGreater(40)) {
            Text.PrintNow('COL5_B7', 5000, TextStyle.Middle);
            textTimer = gameTimer + 4000;
            gotHealthMessage = 1;
          }
        }

        if (cutsceneCounter === 0 && gameTimer > cutsceneTimer) {
          Camera.SetFixedPosition(-381.3522, -1363.9183, 18.9859, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-381.1456, -1362.9531, 18.8254, SwitchType.JumpCut);
          cutsceneCounter = 1;
        } else if (cutsceneCounter === 1 && car01Counter > 0) {
          Streaming.LoadScene(-264.5628, -1231.9009, 10.8113);
          Camera.SetFixedPosition(-264.5628, -1231.9009, 10.8113, 0.0, 0.0, 0.0);
          if (!Car.IsDead($.car01)) {
            Camera.PointAtCar($.car01, CameraMode.Fixed, SwitchType.JumpCut);
          }
          cutsceneTimer = gameTimer + 5500;
          cutsceneCounter = 2;
        } else if (cutsceneCounter === 2 && gameTimer > cutsceneTimer) {
          Camera.SetFixedPosition(-233.0363, -1221.2832, 9.3205, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-233.9623, -1220.9071, 9.3547, SwitchType.JumpCut);
          cutsceneTimer = gameTimer + 4000;
          cutsceneCounter = 3;
        } else if (cutsceneCounter === 3 && gameTimer > cutsceneTimer) {
          Camera.SetFixedPosition(-267.5756, -1219.9111, 10.2994, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-268.5739, -1219.9662, 10.2809, SwitchType.JumpCut);
          cutsceneTimer = gameTimer + 4000;
          cutsceneCounter = 4;
        } else if (cutsceneCounter === 4 && gameTimer > cutsceneTimer) {
          Camera.SetFixedPosition(-351.4564, -1232.3345, 10.4296, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-350.6927, -1231.6893, 10.4065, SwitchType.JumpCut);
          cutsceneTimer = gameTimer + 4000;
          cutsceneCounter = 5;
        } else if (cutsceneCounter === 5 && gameTimer > cutsceneTimer) {
          yachtHeading = $.the_yacht.getHeading();
          $.player1.setHeading(yachtHeading);
          $.player1.setControl(true);
          Game.SetEveryoneIgnorePlayer($.player1, false);
          Hud.SwitchWidescreen(false);
          Game.SetAllCarsCanBeDamaged(true);
          Camera.SetBehindPlayer();
          Camera.RestoreJumpcut();
          if (nextText === 1) {
            Text.PrintNow('COL5_B2', 5000, TextStyle.Middle);
            textTimer = gameTimer + 4000;
            nextText += 1;
          } else if (nextText === 0) {
            Text.PrintNow('COL5_B1', 5000, TextStyle.Middle);
            textTimer = gameTimer + 4000;
            nextText += 1;
          }
          cutsceneCounter = 6;
        } else if (cutsceneCounter === 10 && gameTimer > cutsceneTimer) {
          Camera.SetFixedPosition(223.1382, 976.4195, 11.1547, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(222.8153, 975.4747, 11.2115, SwitchType.JumpCut);
          Streaming.LoadScene(222.8153, 975.4747, 11.2115);
          cutsceneTimer = gameTimer + 4000;
          cutsceneCounter = 5;
        } else if (cutsceneCounter === 15 && gameTimer > cutsceneTimer) {
          Camera.SetFixedPosition(203.4923, 871.4227, 23.2555, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(203.3397, 872.3857, 23.0336, SwitchType.JumpCut);
          cutsceneTimer = gameTimer + 4000;
          cutsceneCounter = 16;
        } else if (cutsceneCounter === 16 && gameTimer > cutsceneTimer) {
          Camera.SetFadingColor(0, 0, 1);
          Camera.DoFade(1500, 0);
          while (Camera.GetFadingStatus()) {
            await asyncWait(0);
          }
          $.scplayer.freezePosition(true);
          $.the_path_spline.setPosition(3250.0);
          $.the_path_spline.setSpeed(0.0);
          Camera.RestoreJumpcut();
          await asyncWait(0);
          await asyncWait(0);
          break;
        }

        if (killerChopperCreated === 2 && !Camera.GetFadingStatus()) {
          Camera.SetFixedPosition(75.9, 748.5027, 10.4895, 0.0, 0.0, 0.0);
          if (!Car.IsDead($.killer_chopper)) {
            Camera.PointAtCar($.killer_chopper, CameraMode.Fixed, SwitchType.JumpCut);
          }
          Camera.SetFadingColor(0, 0, 1);
          Camera.DoFade(500, 1);
          World.ClearArea(189.6395, 888.1066, 12.6813, 60.0, true);
          cutsceneTimer = gameTimer + 4000;
          cutsceneCounter = 5;
          killerChopperCreated = 3;
        }

        yachtPos = $.the_yacht.getCoordinates();
        yachtHeading = $.the_yacht.getHeading();

        if (initialYachtSpeedup === 0) {
          if (yachtSpeed < 5.0) {
            yachtSpeed += timed(0.01);
          } else {
            yachtSpeed = 5.0;
            initialYachtSpeedup = 1;
          }
          $.the_path_spline.setSpeed(yachtSpeed);
        }

        if (firstBoatsDead === 0) {
          if ($.the_yacht.locate2D(-277.999, 614.19, 25.0, 25.0, false)) {
            if (createdBridgeScene === 0) {
              createdBridgeScene = 1;
            }
            firstBoatsDead = 3;
          } else if (boat01Dead === 1 && boat02Dead === 1 && boat03Dead === 1) {
            firstBoatsTimer = gameTimer + 8000;
            firstBoatsDead = 1;
          }
        }

        if (createdBridgeScene === 1) {
          $.car01.markAsNoLongerNeeded();
          $.car02.markAsNoLongerNeeded();
          $.boat01.markAsNoLongerNeeded();
          $.boat02.markAsNoLongerNeeded();
          $.boat03.markAsNoLongerNeeded();
          for (const ped of [
            $.car01_goon1, $.car01_goon2, $.car01_goon3, $.car01_goon4,
            $.car02_goon1, $.car02_goon2, $.car02_goon3, $.car02_goon4,
          ]) {
            ped.markAsNoLongerNeeded();
          }

          for (i = 0; i < BARRICADE_BOAT_SPECS.length; i++) {
            spec = BARRICADE_BOAT_SPECS[i];
            boat = Car.Create(spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
            boat.setHeading(spec.heading);
            if (i === 0) {
              $.barricade_boat01 = boat;
              $.barricade_boat01_dr = Char.CreateInsideCar(boat, PedType.Gang3, HMOST);
              $.barricade_boat01_sh = Char.Create(PedType.Gang3, HMOST, 274.1312, 969.9899, 23.4139);
              setupBoatShooter($.barricade_boat01_sh);
              $.barricade_boat01_sh.attachToCar(boat, spec.shooters[0].offset.x, spec.shooters[0].offset.y, spec.shooters[0].offset.z, spec.shooters[0].facing, 360.0, WeaponType.Uzi);
            } else if (i === 1) {
              $.barricade_boat02 = boat;
              $.barricade_boat02_dr = Char.CreateInsideCar(boat, PedType.Gang3, HMOST);
              $.barricade_boat02_sh = Char.Create(PedType.Gang3, HMOST, 274.1312, 969.9899, 23.4139);
              setupBoatShooter($.barricade_boat02_sh);
              $.barricade_boat02_sh.attachToCar(boat, spec.shooters[0].offset.x, spec.shooters[0].offset.y, spec.shooters[0].offset.z, spec.shooters[0].facing, 360.0, WeaponType.Uzi);
            } else if (i === 2) {
              $.barricade_boat03 = boat;
              $.barricade_boat03_dr = Char.CreateInsideCar(boat, PedType.Gang3, HMOST);
              $.barricade_boat03_sh = Char.Create(PedType.Gang3, HMOST, 274.1312, 969.9899, 23.4139);
              setupBoatShooter($.barricade_boat03_sh);
              $.barricade_boat03_sh.attachToCar(boat, spec.shooters[0].offset.x, spec.shooters[0].offset.y, spec.shooters[0].offset.z, spec.shooters[0].facing, 360.0, WeaponType.Uzi);
            } else if (i === 3) {
              $.barricade_boat04 = boat;
            } else if (i === 4) {
              $.barricade_boat05 = boat;
              $.barricade_boat05_dr = Char.CreateInsideCar(boat, PedType.Gang3, HMOST);
              $.barricade_boat05_sh = Char.Create(PedType.Gang3, HMOST, 274.1312, 969.9899, 23.4139);
              setupBoatShooter($.barricade_boat05_sh);
              $.barricade_boat05_sh.attachToCar(boat, spec.shooters[0].offset.x, spec.shooters[0].offset.y, spec.shooters[0].offset.z, spec.shooters[0].facing, 360.0, WeaponType.Uzi);
            } else if (i === 5) {
              $.barricade_boat06 = boat;
              $.barricade_boat06_sh1 = Char.Create(PedType.Gang3, HMOST, 274.1312, 969.9899, 23.4139);
              setupBoatShooter($.barricade_boat06_sh1);
              $.barricade_boat06_sh1.attachToCar(boat, spec.shooters[0].offset.x, spec.shooters[0].offset.y, spec.shooters[0].offset.z, spec.shooters[0].facing, 360.0, WeaponType.Uzi);
              $.barricade_boat06_sh2 = Char.Create(PedType.Gang3, HMOST, 274.1312, 969.9899, 23.4139);
              setupBoatShooter($.barricade_boat06_sh2);
              $.barricade_boat06_sh2.attachToCar(boat, spec.shooters[1].offset.x, spec.shooters[1].offset.y, spec.shooters[1].offset.z, spec.shooters[1].facing, 360.0, WeaponType.Uzi);
              $.barricade_boat06_sh3 = Char.Create(PedType.Gang3, HMOST, 274.1312, 969.9899, 23.4139);
              setupBoatShooter($.barricade_boat06_sh3);
              $.barricade_boat06_sh3.attachToCar(boat, spec.shooters[2].offset.x, spec.shooters[2].offset.y, spec.shooters[2].offset.z, spec.shooters[2].facing, 360.0, WeaponType.Uzi);
            } else if (i === 6) {
              $.barricade_boat07 = boat;
            } else if (i === 7) {
              $.barricade_boat08 = boat;
            } else {
              $.barricade_boat09 = boat;
              $.barricade_boat09_dr = Char.CreateInsideCar(boat, PedType.Gang3, HMOST);
            }
          }
          createdBridgeScene = 2;
        }

        if (firstBoatsDead === 1 && gameTimer > firstBoatsTimer) {
          Camera.SetFadingColor(0, 0, 1);
          Camera.DoFade(1500, 0);
          firstBoatsDead = 2;
        } else if (firstBoatsDead === 2 && !Camera.GetFadingStatus()) {
          $.the_path_spline.setPosition(2700.0);
          $.scplayer.freezePosition(true);
          firstBoatsDead = 3;
        }
        if (firstBoatsDead === 3) {
          if (createdBridgeScene === 0) {
            createdBridgeScene = 1;
          }
          $.scplayer.freezePosition(false);
          spawnPos = $.the_yacht.getOffsetInWorldCoords(-0.277, -16.662, 3.152);
          if (!$.player1.isInAnyCar()) {
            $.player1.setCoordinates(spawnPos.x, spawnPos.y, spawnPos.z);
          } else {
            $.player1.warpFromCarToCoord(spawnPos.x, spawnPos.y, spawnPos.z);
          }
          $.player1.setHeading(yachtHeading);
          Camera.SetBehindPlayer();
          Streaming.LoadScene(spawnPos.x, spawnPos.y, spawnPos.z);
          $.player1.setControl(false);
          Game.SetEveryoneIgnorePlayer($.player1, true);
          Hud.SwitchWidescreen(true);
          Game.SetAllCarsCanBeDamaged(false);
          Camera.SetFixedPosition(160.3909, 797.2673, 7.6438, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(159.4485, 797.5592, 7.8072, SwitchType.JumpCut);
          cutsceneTimer = gameTimer + 8500;
          cutsceneCounter = 10;
          await asyncWait(500);
          Camera.SetFadingColor(0, 0, 1);
          Camera.DoFade(1500, 1);
          firstBoatsDead = 4;
        }

        if (stopForBarricade === 0 && $.the_yacht.locate2D(194.999, 891.496, 25.0, 25.0, false)) {
          stopForBarricade = 1;
        } else if (stopForBarricade === 1) {
          if (playedBridgeDialogue === 0) {
            queueAudio(audioMap, 3, gameTimer, 5000);
            playedBridgeDialogue = 1;
          }
          if (yachtSpeed !== 0.0) {
            yachtSpeed = yachtSpeed < 0.0 ? 0.0 : yachtSpeed - timed(0.01);
            $.the_path_spline.setSpeed(yachtSpeed);
          } else {
            stopForBarricade = 2;
            $.health_on_yacht = Pickup.Create(HEALTH, PickupType.OnStreet, 189.4928, 885.3084, 13.7132);
            $.ruger_on_yacht = Pickup.CreateWithAmmo(RUGER, PickupType.OnStreet, 120, 190.5261, 885.2347, 13.7132);
          }
        } else if (stopForBarricade === 2) {
          if (barricadeBoat09Flag === -1) {
            barricadeBoat09Flag = 1;
          }
          if (heli1State.counter === -2) {
            heli1State.timer = gameTimer + 45000;
            heli1State.counter = -1;
          }
          if (barricadeBoat01Flag === -1) {
            barricadeBoat01Flag = 0;
          }
          if (barricadeBoat02Flag === -1) {
            barricadeBoat02Flag = 0;
          }
          if (barricadeBoat03Flag === -1) {
            barricadeBoat03Flag = 0;
          }
          if (barricadeBoat05Flag === -1) {
            barricadeBoat05Flag = 0;
          }
        }

        if (clearRouteFlag === 0 && killerChopperCreated > 0 && Car.IsDead($.killer_chopper)) {
          if (!Car.IsDead($.barricade_boat06)) {
            Text.PrintNow('COL5_B2', 200, TextStyle.Middle);
          } else {
            cutsceneTimer = gameTimer + 6000;
            clearRouteFlag = 1;
          }
        } else if (clearRouteFlag === 1 && gameTimer > cutsceneTimer) {
          for (i = 0; i < boarders.length; i++) {
            boarders[i].ped.markAsNoLongerNeeded();
          }
          for (i = 0; i < 3; i++) {
            heli1State.passengers[i].markAsNoLongerNeeded();
            heli2State.passengers[i].markAsNoLongerNeeded();
          }
          $.barricade_boat06.delete();
          $.player1.setControl(false);
          Game.SetEveryoneIgnorePlayer($.player1, true);
          Hud.SwitchWidescreen(true);
          Game.SetAllCarsCanBeDamaged(false);
          Camera.SetFixedPosition(218.3319, 1001.141, 10.0492, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(218.0191, 1000.1914, 10.0691, SwitchType.JumpCut);
          $.the_path_spline.setSpeed(5.0);
          World.ClearArea(yachtPos.x, yachtPos.y, yachtPos.z, 100.0, true);
          $.health_on_yacht.remove();
          $.ruger_on_yacht.remove();
          cutsceneTimer = gameTimer + 4000;
          cutsceneCounter = 15;
          clearRouteFlag = 2;
        } else if (clearRouteFlag === 2 && gameTimer > cutsceneTimer) {
          yachtSpeed = yachtSpeed < 5.0 ? yachtSpeed + timed(0.01) : 5.0;
          $.the_path_spline.setSpeed(yachtSpeed);
        }

        if (!Char.IsDead($.colonel)) {
          if (playedAudio15 === 0 && !$.player1.isHealthGreater(50)) {
            queueAudio(audioMap, 15, gameTimer, 5000);
            playedAudio15 = 1;
          }
          if (playedAudio7 === 0 && !$.colonel.isHealthGreater(180)) {
            queueAudio(audioMap, 7, gameTimer, 5000);
            playedAudio7 = 1;
          }
          if (playedAudio9 === 0 && !$.colonel.isHealthGreater(100)) {
            queueAudio(audioMap, 9, gameTimer, 5000);
            playedAudio9 = 1;
          }
        } else {
          Text.PrintNow('COL5_B3', 5000, TextStyle.Middle);
          Camera.SetFadingColor(225, 225, 225);
          Camera.DoFade(1000, 0);
          while (Camera.GetFadingStatus()) {
            await asyncWait(0);
          }
          FAIL('mission_failed');
        }

        for (i = 1; i < sailors.length; i++) {
          if (Char.IsDead(sailors[i])) {
            sailors[i].removeElegantly();
          }
        }

        ({ boat: $.barricade_boat01, flag: barricadeBoat01Flag } = updateCirclingBoat(
          $.barricade_boat01, $.barricade_boat01_dr, $.barricade_boat01_sh, barricadeBoat01Flag
        ));
        ({ boat: $.barricade_boat02, flag: barricadeBoat02Flag } = updateCirclingBoat(
          $.barricade_boat02, $.barricade_boat02_dr, $.barricade_boat02_sh, barricadeBoat02Flag
        ));
        ({ boat: $.barricade_boat05, flag: barricadeBoat05Flag } = updateCirclingBoat(
          $.barricade_boat05, $.barricade_boat05_dr, $.barricade_boat05_sh, barricadeBoat05Flag
        ));

        if (!Car.IsDead($.barricade_boat03)) {
          if (!Char.IsDead($.barricade_boat03_dr)) {
            if (barricadeBoat03Flag === 0) {
              $.barricade_boat03.setCruiseSpeed(10.0);
              $.barricade_boat03.goto(BOAT03_WAYPOINTS[0].x, BOAT03_WAYPOINTS[0].y, BOAT03_WAYPOINTS[0].z);
              barricadeBoat03Flag = 1;
            } else if (barricadeBoat03Flag >= 1 && barricadeBoat03Flag <= 8) {
              wp = BOAT03_WAYPOINTS[barricadeBoat03Flag - 1];
              if ($.barricade_boat03.locate2D(wp.x, wp.y, 8.0, 8.0, false)) {
                if (barricadeBoat03Flag === 8) {
                  $.barricade_boat03.setCruiseSpeed(0.0);
                  $.barricade_boat03.stop();
                  $.barricade_boat03.anchor(true);
                  $.barricade_boat03.setMission(CarMission.StopForever);
                  barricadeBoat03Flag = 9;
                } else {
                  wp = BOAT03_WAYPOINTS[barricadeBoat03Flag];
                  $.barricade_boat03.goto(wp.x, wp.y, wp.z);
                  barricadeBoat03Flag += 1;
                }
              }
            }
          } else {
            $.barricade_boat03_dr.markAsNoLongerNeeded();
            $.barricade_boat03.markAsNoLongerNeeded();
            $.barricade_boat05 = -1 as any;
          }
        } else if (createdBridgeScene === 2) {
          $.barricade_boat03_dr.markAsNoLongerNeeded();
          $.barricade_boat03.markAsNoLongerNeeded();
          $.barricade_boat05 = -1 as any;
          barricadeBoat03Flag = -1;
        }

        if (!Car.IsDead($.barricade_boat09)) {
          if (!Char.IsDead($.barricade_boat09_dr)) {
            if (barricadeBoat09Flag === 1) {
              $.barricade_boat09.goto(200.4224, 885.9669, 6.0);
              $.barricade_boat09.setCruiseSpeed(8.0);
              barricadeBoat09Flag = 2;
            } else if (barricadeBoat09Flag === 2 && $.barricade_boat09.locate2D(200.4224, 885.9669, 8.0, 8.0, false)) {
              $.barricade_boat09.setCruiseSpeed(0.0);
              $.barricade_boat09.setMission(CarMission.StopForever);
              $.barricade_boat09.stop();
              $.barricade_boat09.anchor(true);
              barricadeBoat09Flag = 3;
            }
          } else {
            $.barricade_boat09.setMission(CarMission.StopForever);
            $.barricade_boat09.setCruiseSpeed(0.0);
            $.barricade_boat09.stop();
            $.barricade_boat09.anchor(true);
            $.barricade_boat09.setStatus(EntityStatus.Abandoned);
            $.barricade_boat09.markAsNoLongerNeeded();
            $.barricade_boat09_dr.markAsNoLongerNeeded();
            $.barricade_boat09 = -1 as any;
          }
        } else if (createdBridgeScene === 2) {
          $.barricade_boat09.markAsNoLongerNeeded();
          $.barricade_boat09_dr.markAsNoLongerNeeded();
          $.barricade_boat09 = -1 as any;
          barricadeBoat09Flag = -1;
        }

        updateBoarder(boarders[0], barricadeBoat09Flag === 3, audioMap, gameTimer);
        updateBoarder(boarders[1], boarders[0].flag > 1, audioMap, gameTimer);
        updateBoarder(boarders[2], barricadeBoat03Flag === 9, audioMap, gameTimer);
        updateBoarder(boarders[3], boarders[2].flag > 0, audioMap, gameTimer);

        ({ nextText, textTimer } = updateTransportHeli(heli1State, gameTimer, audioMap, nextText, textTimer));
        if ((Car.IsDead(heli1State.heli) && heli1State.counter > 0) || heli1State.counter > 4) {
          if (heli2State.counter === -1) {
            heli2State.counter = 0;
          }
        }
        ({ nextText, textTimer } = updateTransportHeli(heli2State, gameTimer, audioMap, nextText, textTimer));

        if (!Car.IsDead($.killer_chopper)) {
          if (!Char.IsDead($.killer_chopper_pilot)) {
            ({ flyToCounter: killerChopperFlyToCounter, justComeFrom: killerChopperJustComeFrom, oldFlyToZ } =
              updateKillerChopperFlyby($.killer_chopper, killerChopperFlyToCounter, killerChopperJustComeFrom, oldFlyToZ));
            if ($.killer_chopper.locate2D(yachtPos.x, yachtPos.y, 40.0, 40.0, false)) {
              if (gotHunterMessage === 0) {
                Text.PrintNow('COL5_B4', 5000, TextStyle.Middle);
                textTimer = gameTimer + 4000;
                gotHunterMessage = 1;
              }
              $.killer_chopper.fireHunterGun();
            }
          } else {
            $.killer_chopper.makeComeCrashingDown();
            $.killer_chopper.closeAllDoors();
            $.killer_chopper.markAsNoLongerNeeded();
            $.killer_chopper_pilot.markAsNoLongerNeeded();
            $.killer_chopper = -1 as any;
          }
        } else {
          if (killerChopperCreated > 0) {
            $.killer_chopper.markAsNoLongerNeeded();
            $.killer_chopper_pilot.markAsNoLongerNeeded();
          }
          if (killerChopperCreated === 0) {
            if (Car.IsDead(heli1State.heli) && heli1State.counter > 0 && Car.IsDead(heli2State.heli) && heli2State.counter > 0) {
              if (hunterTimer < gameTimer) {
                $.player1.setControl(false);
                Game.SetEveryoneIgnorePlayer($.player1, true);
                Hud.SwitchWidescreen(true);
                Game.SetAllCarsCanBeDamaged(false);
                Camera.SetFadingColor(0, 0, 1);
                Camera.DoFade(500, 0);
                killerChopperCreated = 1;
              }
            } else {
              hunterTimer = gameTimer + 8000;
            }
            if (killerChopperCreated === 1) {
              $.killer_chopper = Car.Create(HUNTER, 21.2864, 720.1946, 13.0);
              $.killer_chopper.setHeading(312.7112);
              $.killer_chopper_pilot = Char.CreateInsideCar($.killer_chopper, PedType.Gang3, HMOST);
              $.killer_chopper.setHealth(2500);
              $.killer_chopper.lockDoors(CarLock.Locked);
              $.killer_chopper.setForwardSpeed(30.0);
              killerChopperCreated = 2;
            }
          }
        }

        if (car01Counter !== 4) {
          if (car01Counter > 0 && !Car.IsDead($.car01)) {
            if (car01Counter === 1 && $.car01.locate2D(-247.1728, -1215.7502, 26.0, 26.0, false)) {
              $.car01.setTempAction(TempAction.TurnLeft, 200);
              car01Timer = gameTimer + 199;
              car01Counter = 2;
            } else if (car01Counter === 2 && gameTimer > car01Timer) {
              $.car01.setTempAction(TempAction.HandbrakeTurnLeft, 5000);
              car01Counter = 3;
            } else if (car01Counter === 3 && $.car01.isStopped()) {
              $.car01.setTempAction(TempAction.Wait, 5000);
              car01Counter = 4;
            }
          } else if (car01Counter === 0 && gameTimer > car01Timer) {
            World.ClearArea(-238.2693, -1361.3296, 7.0786, 500.0, true);
            $.car01 = Car.Create(WASHING, -238.2693, -1361.3296, 7.0786);
            $.car01.changeColor(0, 0);
            $.car01.setHeading(10.7405);
            $.car01_goon1 = Char.CreateInsideCar($.car01, PedType.Gang3, HMOST);
            setupJettyGoon($.car01_goon1);
            $.car01_goon2 = Char.CreateAsPassenger($.car01, PedType.Gang3, HMOST, 0);
            setupJettyGoon($.car01_goon2);
            $.car01_goon3 = Char.CreateAsPassenger($.car01, PedType.Gang3, HMOST, 1);
            setupJettyGoon($.car01_goon3);
            $.car01_goon4 = Char.CreateAsPassenger($.car01, PedType.Gang3, HMOST, 2);
            setupJettyGoon($.car01_goon4);
            $.car01.setCruiseSpeed(100.0);
            $.car01.setForwardSpeed(30.0);
            $.car01.setDrivingStyle(2);
            $.car01.gotoCoordinatesAccurate(-247.1728, -1215.7502, 7.0856);
            $.car01.setStraightLineDistance(255);
            car01Counter = 1;
          }
        } else {
          if (!Char.IsDead($.car01_goon1)) {
            car01GoonCounters[0] = advanceJettyGoon($.car01_goon1, car01GoonCounters[0], { x: -323.5134, y: -1232.98 });
            if (car01GoonCounters[0] === 4 && $.car01_goon1.locateOnFoot2D(-323.5134, -1232.98, 1.5, 1.5, false)) {
              if (!Car.IsDead($.boat03)) {
                $.car01_goon1.attachToCar($.boat03, 0.0, 4.0, 1.5, Facing.Forward, 360.0, WeaponType.Uzi);
                car01GoonCounters[0] = 5;
              } else {
                $.car01_goon1.setObjKillPlayerOnFoot($.player1);
              }
            }
            if (car01GoonCounters[0] === 5) {
              $.car01_goon1.setObjKillPlayerOnFoot($.player1);
            }
          }
          if (!Char.IsDead($.car01_goon2)) {
            car01GoonCounters[1] = advanceJettyGoon($.car01_goon2, car01GoonCounters[1], { x: -323.5134, y: -1232.98 });
            if (car01GoonCounters[1] === 4 && $.car01_goon2.locateOnFoot2D(-323.5134, -1232.98, 1.5, 1.5, false)) {
              if (!Car.IsDead($.boat03)) {
                $.car01_goon2.delete();
                $.car01_goon2 = Char.CreateInsideCar($.boat03, PedType.Gang3, HMOST);
                car01GoonCounters[1] = 5;
              } else {
                $.car01_goon2.setObjKillPlayerOnFoot($.player1);
              }
            }
          }
          if (!Car.IsDead($.boat03) && !Char.IsDead($.car01_goon2) && !Char.IsDead($.car01_goon1)) {
            if (car01GoonCounters[0] === 5 && car01GoonCounters[1] === 5) {
              steerChaseBoat($.boat03, { x: -20.0, y: -20.0, z: 0.0 }, false, 1.0);
              if (!$.boat03.locate2D(yachtPos.x, yachtPos.y, 300.0, 300.0, false)) {
                $.car01_goon1 = -1 as any;
              }
            }
          } else if (boat03Dead === 0) {
            if (Car.IsDead($.boat03) && playedThisDialogue === 0 && !Car.IsDead($.boat01) && Car.IsDead($.boat02)) {
              queueAudio(audioMap, 2, gameTimer, 5000);
              playedThisDialogue = 1;
            }
            $.car02.markAsNoLongerNeeded();
            $.boat03.markAsNoLongerNeeded();
            $.boat03 = -1 as any;
            $.car01_goon2.markAsNoLongerNeeded();
            $.car01_goon1.markAsNoLongerNeeded();
            boat03Dead = 1;
          }

          if (!Char.IsDead($.car01_goon3)) {
            car01GoonCounters[2] = advanceJettyGoon($.car01_goon3, car01GoonCounters[2], { x: -332.7804, y: -1217.1168 });
            if (car01GoonCounters[2] === 4 && $.car01_goon3.locateOnFoot2D(-332.7804, -1217.1168, 2.0, 2.0, false)) {
              if (!Car.IsDead($.boat02)) {
                $.car01_goon3.attachToCar($.boat02, 0.6462, 1.4897, 1.3333, Facing.Forward, 360.0, WeaponType.Uzi);
                car01GoonCounters[2] = 5;
              } else {
                $.car01_goon3.setObjKillPlayerOnFoot($.player1);
              }
            }
            if (car01GoonCounters[0] === 5) {
              $.car01_goon3.setObjKillPlayerOnFoot($.player1);
            }
          }
          if (!Char.IsDead($.car01_goon4)) {
            car01GoonCounters[3] = advanceJettyGoon($.car01_goon4, car01GoonCounters[3], { x: -332.7804, y: -1217.1168 });
            if (car01GoonCounters[3] === 4 && $.car01_goon4.locateOnFoot2D(-332.7804, -1217.1168, 2.0, 2.0, false)) {
              if (!Car.IsDead($.boat02)) {
                $.car01_goon4.delete();
                $.car01_goon4 = Char.CreateInsideCar($.boat02, PedType.Gang3, HMOST);
                car01GoonCounters[3] = 5;
              } else {
                $.car01_goon4.setObjKillPlayerOnFoot($.player1);
              }
            }
          }
          if (!Car.IsDead($.boat02) && !Char.IsDead($.car01_goon4) && !Char.IsDead($.car01_goon3)) {
            if (car01GoonCounters[2] === 5 && car01GoonCounters[3] === 5) {
              steerChaseBoat($.boat02, { x: -20.0, y: 0.0, z: 0.0 }, false, 1.0);
              if (!$.boat02.locate2D(yachtPos.x, yachtPos.y, 300.0, 300.0, false)) {
                $.car01_goon3 = -1 as any;
              }
            }
          } else if (boat02Dead === 0) {
            if (Car.IsDead($.boat02) && playedThisDialogue === 0 && !Car.IsDead($.boat01) && Car.IsDead($.boat03)) {
              queueAudio(audioMap, 2, gameTimer, 5000);
              playedThisDialogue = 1;
            }
            $.car02.markAsNoLongerNeeded();
            $.boat02.markAsNoLongerNeeded();
            $.boat02 = -1 as any;
            $.car01_goon4.markAsNoLongerNeeded();
            $.car01_goon3.markAsNoLongerNeeded();
            boat02Dead = 1;
          }
        }

        if (car02Counter !== 4) {
          if (car02Counter > 0 && !Car.IsDead($.car02)) {
            if (car02Counter === 1 && $.car02.locate2D(-247.1728, -1215.7502, 33.0, 33.0, false)) {
              $.car02.setTempAction(TempAction.TurnRight, 200);
              car02Timer = gameTimer + 199;
              car02Counter = 2;
            } else if (car02Counter === 2 && gameTimer > car02Timer) {
              $.car02.setTempAction(TempAction.HandbrakeTurnRight, 5000);
              car02Counter = 3;
            } else if (car02Counter === 3 && $.car02.isStopped()) {
              $.car02.setTempAction(TempAction.Wait, 5000);
              car02Counter = 4;
            }
          } else if (car02Counter === 0 && car01Counter > 0) {
            if (!World.IsPointObscuredByAMissionEntity(-238.2693, -1361.3296, 7.0786, 4.0, 4.0, 4.0)) {
              $.car02 = Car.Create(WASHING, -238.2693, -1361.3296, 7.0786);
              $.car02.changeColor(0, 0);
              $.car02.setHeading(10.7405);
              Streaming.MarkModelAsNoLongerNeeded(WASHING);
              $.car02_goon1 = Char.CreateInsideCar($.car02, PedType.Gang3, HMOST);
              setupJettyGoon($.car02_goon1);
              $.car02_goon2 = Char.CreateAsPassenger($.car02, PedType.Gang3, HMOST, 0);
              setupJettyGoon($.car02_goon2);
              $.car02_goon3 = Char.CreateAsPassenger($.car02, PedType.Gang3, HMOST, 1);
              setupJettyGoon($.car02_goon3);
              $.car02_goon4 = Char.CreateAsPassenger($.car02, PedType.Gang3, HMOST, 2);
              setupJettyGoon($.car02_goon4);
              $.car02.setCruiseSpeed(100.0);
              $.car02.setForwardSpeed(30.0);
              $.car02.setDrivingStyle(2);
              $.car02.gotoCoordinatesAccurate(-247.1728, -1215.7502, 7.0856);
              $.car02.setStraightLineDistance(255);
              car02Counter = 1;
            }
          }
        } else {
          if (!Char.IsDead($.car02_goon1)) {
            car02GoonCounters[0] = advanceJettyGoon($.car02_goon1, car02GoonCounters[0], { x: -328.9344, y: -1212.0651 });
            if (car02GoonCounters[0] === 4 && $.car02_goon1.locateOnFoot2D(-328.9344, -1212.0651, 1.5, 1.5, false)) {
              if (!Car.IsDead($.boat01)) {
                $.car02_goon1.attachToCar($.boat01, 0.0, -2.0, 1.2, Facing.Forward, 360.0, WeaponType.Uzi);
                car02GoonCounters[0] = 5;
              } else {
                $.car02_goon1.setObjKillPlayerOnFoot($.player1);
              }
            }
            if (car02GoonCounters[0] === 5) {
              $.car02_goon1.setObjKillPlayerOnFoot($.player1);
            }
          }
          if (!Char.IsDead($.car02_goon2)) {
            car02GoonCounters[1] = advanceJettyGoon($.car02_goon2, car02GoonCounters[1], { x: -328.9344, y: -1212.0651 });
            if (car02GoonCounters[1] === 4 && $.car02_goon2.locateOnFoot2D(-328.9344, -1212.0651, 1.5, 1.5, false)) {
              if (!Car.IsDead($.boat01)) {
                $.car02_goon2.attachToCar($.boat01, 0.0, 6.0, 2.65, Facing.Forward, 360.0, WeaponType.Uzi);
                car02GoonCounters[1] = 5;
              } else {
                $.car02_goon2.setObjKillPlayerOnFoot($.player1);
              }
            }
            if (car02GoonCounters[1] === 5) {
              $.car02_goon2.setObjKillPlayerOnFoot($.player1);
            }
          }
          if (!Char.IsDead($.car02_goon3)) {
            car02GoonCounters[2] = advanceJettyGoon($.car02_goon3, car02GoonCounters[2], { x: -328.9344, y: -1212.0651 });
            if (car02GoonCounters[2] === 4 && $.car02_goon3.locateOnFoot2D(-328.9344, -1212.0651, 1.5, 1.5, false)) {
              if (!Car.IsDead($.boat01)) {
                $.car02_goon3.attachToCar($.boat01, 0.0, 10.0, 1.9, Facing.Forward, 360.0, WeaponType.Uzi);
                car02GoonCounters[2] = 5;
              } else {
                $.car02_goon3.setObjKillPlayerOnFoot($.player1);
              }
            }
            if (car02GoonCounters[2] === 5) {
              $.car02_goon3.setObjKillPlayerOnFoot($.player1);
            }
          }
          if (!Char.IsDead($.car02_goon4)) {
            car02GoonCounters[3] = advanceJettyGoon($.car02_goon4, car02GoonCounters[3], { x: -328.9344, y: -1212.0651 });
            if (car02GoonCounters[3] === 4 && $.car02_goon4.locateOnFoot2D(-328.9344, -1212.0651, 1.5, 1.5, false)) {
              if (!Car.IsDead($.boat01)) {
                $.car02_goon4.delete();
                $.car02_goon4 = Char.CreateInsideCar($.boat01, PedType.Gang3, HMOST);
                boat01Timer = gameTimer + 5000;
                car02GoonCounters[3] = 5;
              } else {
                $.car02_goon4.setObjKillPlayerOnFoot($.player1);
              }
            }
          }

          if (
            !Car.IsDead($.boat01) && !Char.IsDead($.car02_goon4) &&
            !(Char.IsDead($.car02_goon1) && Char.IsDead($.car02_goon2) && Char.IsDead($.car02_goon3))
          ) {
            if (
              car02GoonCounters[0] === 5 && car02GoonCounters[1] === 5 &&
              car02GoonCounters[2] === 5 && car02GoonCounters[3] === 5 &&
              gameTimer > boat01Timer
            ) {
              if (playedThisDialogue2 === 0) {
                queueAudio(audioMap, 1, gameTimer, 5000);
                if (!Car.IsDead($.boat01) && !Char.IsDead($.colonel_goon1)) {
                  $.colonel_goon1.setObjDestroyCar($.boat01);
                }
                if (!Car.IsDead($.boat02) && !Char.IsDead($.colonel_goon2)) {
                  $.colonel_goon2.setObjDestroyCar($.boat02);
                }
                if (!Car.IsDead($.boat03) && !Char.IsDead($.colonel_goon3)) {
                  $.colonel_goon3.setObjDestroyCar($.boat01);
                }
                if (!Car.IsDead($.boat03) && !Char.IsDead($.colonel_goon4)) {
                  $.colonel_goon4.setObjDestroyCar($.boat03);
                }
                playedThisDialogue2 = 1;
              }
              steerChaseBoat($.boat01, { x: 20.0, y: 20.0, z: 0.0 }, true, 2.0);
              if (!$.boat01.locate2D(yachtPos.x, yachtPos.y, 300.0, 300.0, false)) {
                $.car02_goon1 = -1 as any;
                $.car02_goon2 = -1 as any;
                $.car02_goon3 = -1 as any;
              }
            }
          } else if (boat01Dead === 0) {
            if (Car.IsDead($.boat01) && playedThisDialogue3 === 0 && (!Car.IsDead($.boat02) || !Car.IsDead($.boat03))) {
              queueAudio(audioMap, 1, gameTimer, 5000);
              playedThisDialogue3 = 1;
            }
            $.boat01.markAsNoLongerNeeded();
            $.boat01 = -1 as any;
            $.car01.markAsNoLongerNeeded();
            for (const ped of [$.car02_goon1, $.car02_goon2, $.car02_goon3, $.car02_goon4]) {
              ped.markAsNoLongerNeeded();
            }
            boat01Dead = 1;
          }
        }

        heliAudioCounter = updateMissionAudio(audioMap, gameTimer, textTimer, heliAudioCounter);
      }

      gameTimer = Clock.GetGameTimer();
      while (!$.player1.canStartMission() && Clock.GetGameTimer() < gameTimer + 5000) {
        await asyncWait(0);
      }
      $.player1.makeSafeForCutscene();
      World.SwitchRubbish(false);
      Streaming.Switch(false);

      allEntitiesToDelete = [
        $.boat01, $.boat02, $.boat03, $.car01, $.car02, $.killer_chopper,
        heli1State.heli, heli2State.heli,
        $.barricade_boat01, $.barricade_boat02, $.barricade_boat03, $.barricade_boat04,
        $.barricade_boat05, $.barricade_boat06, $.barricade_boat07, $.barricade_boat08, $.barricade_boat09,
        $.car01_goon1, $.car01_goon2, $.car01_goon3, $.car01_goon4,
        $.car02_goon1, $.car02_goon2, $.car02_goon3, $.car02_goon4,
        $.colonel, $.colonel_goon1, $.colonel_goon2, $.colonel_goon3, $.colonel_goon4,
        $.killer_chopper_pilot, heli1State.pilot, heli2State.pilot,
        $.barricade_boat01_dr, $.barricade_boat01_sh, $.barricade_boat02_dr, $.barricade_boat02_sh,
        $.barricade_boat03_dr, $.barricade_boat03_sh, $.barricade_boat05_dr, $.barricade_boat05_sh,
        $.barricade_boat06_sh1, $.barricade_boat06_sh2, $.barricade_boat06_sh3, $.barricade_boat09_dr,
      ];
      for (i = 0; i < allEntitiesToDelete.length; i++) {
        allEntitiesToDelete[i].delete();
      }
      for (i = 0; i < boarders.length; i++) {
        boarders[i].ped.delete();
      }
      for (j = 0; j < 3; j++) {
        heli1State.passengers[j].delete();
        heli2State.passengers[j].delete();
      }

      Streaming.UnloadSpecialCharacter(1);
      Streaming.UnloadSpecialCharacter(2);
      Streaming.UnloadSpecialCharacter(3);
      Streaming.UnloadSpecialCharacter(4);

      await runCutscene(getCol5bConfig());

      Camera.SetFadingColor(0, 0, 1);
      Camera.DoFade(1500, 1);
      $.the_yacht5.delete();
      spawnPos = $.the_yacht.getOffsetInWorldCoords(0.0, -50.0, 0.0);
      $.colonels_launch = Car.Create(SPEEDER, spawnPos.x, spawnPos.y, 6.0);
      $.colonels_launch.setHeading(270.0);

      if (!$.player1.isInAnyCar()) {
        $.player1.warpIntoCar($.colonels_launch);
      } else {
        spawnPos = $.player1.getCoordinates();
        $.player1.warpFromCarToCoord(spawnPos.x, spawnPos.y, spawnPos.z + 1.0);
        await asyncWait(0);
        if (!Car.IsDead($.colonels_launch)) {
          $.player1.warpIntoCar($.colonels_launch);
        }
      }

      $.scplayer.freezePosition(false);
      Camera.SetBehindPlayer();
      Camera.RestoreJumpcut();
      $.the_yacht.delete();
      $.the_yacht2.delete();
      $.the_yacht3.delete();
      $.the_yacht4.delete();
      $.the_yacht5.delete();
      $.the_yacht6.delete();
      $.the_yacht7.delete();
      $.the_yacht8.delete();
      $.the_path_spline.clear();

      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }

      missionPassed = true;
      $.flag_general_mission5_passed = 1;
      $.general_contact_blip.remove();
    },
    async () => {
      if (!missionPassed) {
        await restoreYachtOnFail(yachtStartPos);
      }
      $.timer_mobile_start = Clock.GetGameTimer();
      for (const ped of [
        $.car01_goon1, $.car01_goon2, $.car01_goon3, $.car01_goon4,
        $.car02_goon1, $.car02_goon2, $.car02_goon3, $.car02_goon4,
        $.colonel, $.colonel_goon1, $.colonel_goon2, $.colonel_goon3, $.colonel_goon4,
        $.killer_chopper_pilot, heli1State.pilot, heli2State.pilot,
        $.barricade_boat01_dr, $.barricade_boat01_sh, $.barricade_boat02_dr, $.barricade_boat02_sh,
        $.barricade_boat03_dr, $.barricade_boat03_sh, $.barricade_boat05_dr, $.barricade_boat05_sh,
        $.barricade_boat06_sh1, $.barricade_boat06_sh2, $.barricade_boat06_sh3, $.barricade_boat09_dr,
      ]) {
        ped.removeElegantly();
      }
      for (i = 0; i < boarders.length; i++) {
        boarders[i].ped.removeElegantly();
      }
      for (j = 0; j < 3; j++) {
        heli1State.passengers[j].removeElegantly();
        heli2State.passengers[j].removeElegantly();
      }
      $.health_on_yacht.remove();
      $.ruger_on_yacht.remove();
      Streaming.UnloadSpecialCharacter(1);
      Streaming.UnloadSpecialCharacter(2);
      Streaming.UnloadSpecialCharacter(3);
      Streaming.UnloadSpecialCharacter(4);
      Weather.Release();
      releaseModels(...MISSION_MODELS);
    }
  );
}
