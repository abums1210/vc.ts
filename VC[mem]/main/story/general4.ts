import {
  CarLock,
  CarMission,
  CounterDisplay,
  Facing,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  TempAction,
  TextStyle,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type Box3,
  type CutsceneConfig,
  type Vec3,
  loadModels,
  releaseModels,
  runCutscene,
  runMission,
} from '../../core/index.mts';
import { $, FAIL, timed } from '../../utils';

interface ConvoyAudioCueDef {
  id: number;
  key: string;
  requireNearTank: boolean;
  requirePeace: boolean;
  doneState: number;
}

interface ConvoyAudioState {
  flag: number;
  timeout: number;
}

interface ConvoyVehicleState {
  obstructionFlag: number;
  timeout: number;
  obstacleX: number;
  obstacleY: number;
  carObstacle: Car;
  stoppedTimer: number;
  attackState: number;
  ramCounter: number;
}

interface AttachedShooterState {
  ped: Char;
  flag: number;
}

interface FormationSoldierSpec {
  offsetNormal: Vec3;
  offsetNarrow: Vec3;
}

const THREAT_PLAYER1 = 1;
const YACHT_CS_OFFSET: Vec3 = { x: 0.003, y: -1.381, z: 3.149 };
const PIER_SPAWN_POS: Vec3 = { x: -244.2799, y: -1360.6704, z: 7.0786 };
const CONVOY_DEST: Vec3 = { x: -837.0244, y: -1509.2794, z: 11.0 };
const CONVOY_HOME_CHECK: Vec3 = { x: -838.3314, y: -1490.4927, z: 11.0 };
const DROPOFF_COORD: Vec3 = { x: -1053.5721, y: -478.045, z: 11.2887 };
const DOORWAY_WP1: Vec3 = { x: -829.7494, y: -1491.9958, z: 11.0 };
const DOORWAY_WP2: Vec3 = { x: -826.0425, y: -1493.5173, z: 11.0 };

const YACHT_CS_MODELS = [
  yt_main_body,
  yt_main_body2,
  yt_doors14,
  yt_tmp_boat,
  lodmain_body,
  big_poly_tings,
  yt_gangplnk_tmp,
];

const MISSION_MODELS = [RHINO, BARRACKS, ARMY, PATRIOT, RUGER];

const CONVOY_ROAD_BOXES: Box3[] = [
  { min: { x: -721.211, y: 243.998, z: 5.0 }, max: { x: -651.211, y: 693.998, z: 25.0 } },
  { min: { x: -760.362, y: 101.883, z: 5.0 }, max: { x: -700.362, y: 251.883, z: 25.0 } },
  { min: { x: -783.906, y: -46.826, z: 5.0 }, max: { x: -723.906, y: 103.174, z: 25.0 } },
  { min: { x: -853.397, y: -149.692, z: 5.0 }, max: { x: -773.397, y: 0.308, z: 25.0 } },
  { min: { x: -870.656, y: -594.54, z: 5.0 }, max: { x: -810.656, y: -144.54, z: 25.0 } },
  { min: { x: -837.282, y: -1041.814, z: 5.0 }, max: { x: -770.282, y: -591.814, z: 25.0 } },
  { min: { x: -827.532, y: -1539.617, z: 5.0 }, max: { x: -747.532, y: -1039.617, z: 25.0 } },
];

const FORMATION_SPECS: FormationSoldierSpec[] = [
  { offsetNormal: { x: 5.0, y: 2.0, z: 0.0 }, offsetNarrow: { x: 5.0, y: 2.0, z: 0.0 } },
  { offsetNormal: { x: 5.0, y: -1.0, z: 0.0 }, offsetNarrow: { x: 5.0, y: -1.0, z: 0.0 } },
  { offsetNormal: { x: 5.0, y: -4.0, z: 0.0 }, offsetNarrow: { x: 5.0, y: -4.0, z: 0.0 } },
  { offsetNormal: { x: -5.0, y: 2.0, z: 0.0 }, offsetNarrow: { x: -3.5, y: -4.0, z: 0.0 } },
  { offsetNormal: { x: -5.0, y: -1.0, z: 0.0 }, offsetNarrow: { x: -3.5, y: -1.0, z: 0.0 } },
  { offsetNormal: { x: -5.0, y: -4.0, z: 0.0 }, offsetNarrow: { x: -3.5, y: 2.0, z: 0.0 } },
];

const CONVOY_AUDIO_CUES: ConvoyAudioCueDef[] = [
  { id: 1, key: 'COL4_24', requireNearTank: false, requirePeace: false, doneState: 0 },
  { id: 2, key: 'COL4_26', requireNearTank: false, requirePeace: false, doneState: 0 },
  { id: 3, key: 'COL4_23', requireNearTank: true, requirePeace: false, doneState: 4 },
  { id: 4, key: 'COL4_12', requireNearTank: true, requirePeace: false, doneState: 0 },
  { id: 5, key: 'COL4_9', requireNearTank: true, requirePeace: false, doneState: 4 },
  { id: 6, key: 'COL4_21', requireNearTank: true, requirePeace: false, doneState: 0 },
  { id: 7, key: 'COL4_22', requireNearTank: true, requirePeace: false, doneState: 0 },
  { id: 8, key: 'COL4_6', requireNearTank: true, requirePeace: false, doneState: 0 },
  { id: 9, key: 'COL4_19', requireNearTank: true, requirePeace: false, doneState: 0 },
  { id: 10, key: 'COL4_20', requireNearTank: true, requirePeace: false, doneState: 0 },
  { id: 11, key: 'COL4_18', requireNearTank: true, requirePeace: false, doneState: 0 },
  { id: 12, key: 'COL4_1', requireNearTank: true, requirePeace: true, doneState: 0 },
  { id: 21, key: 'COL4_4', requireNearTank: true, requirePeace: true, doneState: 0 },
  { id: 14, key: 'COL4_3', requireNearTank: true, requirePeace: true, doneState: 0 },
  { id: 15, key: 'COL4_17', requireNearTank: true, requirePeace: true, doneState: 0 },
  { id: 13, key: 'COL4_7', requireNearTank: true, requirePeace: true, doneState: 0 },
  { id: 16, key: 'COL4_14', requireNearTank: true, requirePeace: true, doneState: 0 },
  { id: 17, key: 'COL4_8', requireNearTank: true, requirePeace: true, doneState: 0 },
  { id: 18, key: 'COL4_11', requireNearTank: true, requirePeace: true, doneState: 0 },
  { id: 19, key: 'COL4_13', requireNearTank: true, requirePeace: true, doneState: 0 },
  { id: 20, key: 'COL4_15', requireNearTank: true, requirePeace: true, doneState: 0 },
];

function createVehicleState(): ConvoyVehicleState {
  return {
    obstructionFlag: 0,
    timeout: 0,
    obstacleX: 0.0,
    obstacleY: 0.0,
    carObstacle: -1 as any,
    stoppedTimer: 0,
    attackState: 0,
    ramCounter: 0,
  };
}

function switchConvoyRoads(enabled: boolean): void {
  let i: number;
  let box: Box3;

  for (i = 0; i < CONVOY_ROAD_BOXES.length; i++) {
    box = CONVOY_ROAD_BOXES[i];
    if (enabled) {
      Path.SwitchRoadsOn(box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z);
    } else {
      Path.SwitchRoadsOff(box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z);
    }
  }
}

function setupArmyPed(ped: Char): void {
  ped.giveWeapon(WeaponType.Ruger, 9999);
  ped.clearThreatSearch();
  ped.setPersonality(PedStat.ToughGuy);
  ped.setRunning(true);
}

function dist2DToConvoyDest(x: number, y: number): number {
  let dx: number, dy: number;

  dx = x - CONVOY_DEST.x;
  dy = y - CONVOY_DEST.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function dist2DBetween(x1: number, y1: number, x2: number, y2: number): number {
  let dx: number, dy: number;

  dx = x1 - x2;
  dy = y1 - y2;
  return Math.sqrt(dx * dx + dy * dy);
}

function queueAudio(audioMap: Record<number, ConvoyAudioState>, id: number, gameTimer: number, timeoutMs: number): void {
  let state: ConvoyAudioState;

  state = audioMap[id];
  if (state && state.flag === 0) {
    state.flag = 1;
    state.timeout = gameTimer + timeoutMs;
  }
}

function updateConvoyAudio(
  audioMap: Record<number, ConvoyAudioState>,
  gameTimer: number,
  printTimer: number,
  playerNearTank: number,
  attackPlayer: number
): void {
  let i: number, idx: number;
  let cue: ConvoyAudioCueDef;
  let state: ConvoyAudioState;
  let active: boolean;

  if (attackPlayer > 0 && playerNearTank === 1 && audioMap[5].flag === 0) {
    audioMap[5].timeout = gameTimer + 6000;
    audioMap[5].flag = 1;
  }

  for (i = 0; i < CONVOY_AUDIO_CUES.length; i++) {
    cue = CONVOY_AUDIO_CUES[i];
    idx = cue.id;
    state = audioMap[idx];
    active =
      state.flag > 0 &&
      (!cue.requireNearTank || playerNearTank === 1) &&
      (!cue.requirePeace || attackPlayer === 0);

    if (active) {
      if (state.flag === 3) {
        if (Audio.HasMissionAudioFinished(1)) {
          Text.ClearThisPrint(cue.key);
          state.flag = cue.doneState;
          $.is_audio_in_use = 0;
          return;
        }
      } else if (state.flag === 2) {
        if (Audio.HasMissionAudioLoaded(1)) {
          Audio.PlayMissionAudio(1);
          if (printTimer < gameTimer) {
            Text.PrintNow(cue.key, 10000, TextStyle.Middle);
          }
          state.flag = 3;
        }
      } else if (state.flag === 1) {
        if ($.is_audio_in_use === 0) {
          Audio.LoadMissionAudio(1, cue.key as any);
          state.flag = 2;
          $.is_audio_in_use = 1;
        } else if (gameTimer > state.timeout) {
          state.flag = 0;
        }
      }
    } else if (state.flag > 0) {
      if (state.flag > 1) {
        if (state.flag !== 4) {
          state.flag = 0;
        }
        $.is_audio_in_use = 0;
        return;
      }
      state.flag = 0;
    }
  }
}

function updateVehicleObstruction(
  vehicle: Car,
  soldier: Char,
  vehicleZ: number,
  state: ConvoyVehicleState,
  audioMap: Record<number, ConvoyAudioState>,
  gameTimer: number
): void {
  let vec: Vec3, carPos: Vec3, node: { nodeX: number; nodeY: number; nodeZ: number };
  let x1: number, y1: number, x2: number, y2: number;
  let soldierCar: Car;
  let anotherFlag: number;

  anotherFlag = 0;

  if (!vehicle.isStopped()) {
    if (state.obstructionFlag !== 0 && state.obstructionFlag !== 5) {
      state.obstructionFlag = 5;
    }
    return;
  }

  vec = vehicle.getOffsetInWorldCoords(0.0, 7.0, 0.0);
  if (Char.IsDead(soldier)) {
    return;
  }

  if ($.player1.locateOnFoot3D(vec.x, vec.y, vehicleZ, 4.0, 4.0, 2.0, false)) {
    if (state.obstructionFlag === 5) {
      state.obstructionFlag = 0;
    }
    if (state.obstructionFlag === 0) {
      if (soldier.isOnFoot()) {
        soldier.setObjNoObj();
        soldier.setObjGotoPlayerOnFoot($.player1);
        queueAudio(audioMap, 18, gameTimer, 6000);
        state.obstructionFlag = 1;
      } else if (soldier !== $.tank_dude2 && soldier.isInAnyCar()) {
        soldierCar = soldier.storeCarIsInNoSave();
        soldierCar.lockDoors(CarLock.Unlocked);
        if (soldierCar === $.tank) {
          $.unlock_tank_flag = 2;
        }
        soldier.setObjLeaveCar(soldierCar);
      }
      if ($.convoy_stop_flag === 0) {
        $.convoy_stop_flag = 1;
      }
    }
    if (state.obstructionFlag === 1 && !soldier.isInAnyCar()) {
      if ($.player1.locateAnyMeansChar2D(soldier, 2.5, 2.5, false)) {
        queueAudio(audioMap, 19, gameTimer, 6000);
        state.timeout = gameTimer + 7000;
        state.obstructionFlag = 2;
      }
    }
    if (state.obstructionFlag === 2 && state.timeout < gameTimer) {
      queueAudio(audioMap, 16, gameTimer, 6000);
      soldier.setObjKillPlayerOnFoot($.player1);
      state.obstructionFlag = 3;
    }
  }

  if (state.obstructionFlag === 0 && !soldier.isInAnyCar()) {
    state.obstructionFlag = 5;
  }

  if (!$.player1.locateOnFoot3D(vec.x, vec.y, vehicleZ, 4.0, 4.0, 2.0, false)) {
    if (state.obstructionFlag === 1 || state.obstructionFlag === 2 || state.obstructionFlag === 3) {
      x2 = vec.x + 4.0;
      y2 = vec.y + 4.0;
      x1 = x2 - 8.0;
      y1 = y2 - 8.0;
      state.carObstacle = World.GetRandomCarOfTypeInAreaNoSave(x2, y2, x1, y1, -1);
      if (state.carObstacle === (-1 as any)) {
        state.obstructionFlag = 5;
        anotherFlag = 0;
      } else {
        state.obstructionFlag = 0;
        anotherFlag = 1;
      }
    }
    if (state.obstructionFlag === 8 && !soldier.isInAnyCar()) {
      if (!Car.IsDead(state.carObstacle)) {
        soldier.setObjEnterCarAsDriver(state.carObstacle);
      } else {
        soldier.setObjNoObj();
        state.obstructionFlag = 5;
      }
      state.carObstacle.markAsNoLongerNeeded();
      queueAudio(audioMap, 20, gameTimer, 4000);
      state.obstructionFlag = 4;
    }
    if (state.obstructionFlag === 0) {
      if (anotherFlag !== 1) {
        x2 = vec.x + 4.0;
        y2 = vec.y + 4.0;
        x1 = x2 - 8.0;
        y1 = y2 - 8.0;
        state.carObstacle = World.GetRandomCarOfTypeInAreaNoSave(x2, y2, x1, y1, -1);
      }
      if (state.carObstacle !== (-1 as any)) {
        if (Car.IsDead(state.carObstacle)) {
          vehicle.setDrivingStyle(3);
          state.carObstacle.markAsNoLongerNeeded();
          state.obstructionFlag = 5;
          state.carObstacle = -1 as any;
        } else {
          if (!soldier.isInAnyCar()) {
            soldier.setObjEnterCarAsDriver(state.carObstacle);
            state.carObstacle.markAsNoLongerNeeded();
            state.obstructionFlag = 4;
          } else {
            soldierCar = soldier.storeCarIsInNoSave();
            soldierCar.lockDoors(CarLock.Unlocked);
            if (soldierCar === $.tank) {
              $.unlock_tank_flag = 2;
            }
            soldier.setObjLeaveCar(soldierCar);
            state.obstructionFlag = 8;
          }
          if ($.convoy_stop_flag === 0) {
            $.convoy_stop_flag = 1;
          }
        }
      }
    }
  }

  if (state.obstructionFlag === 4) {
    if (soldier.isInAnyCar()) {
      state.carObstacle.markAsNoLongerNeeded();
      state.carObstacle = soldier.storeCarIsInNoSave();
      carPos = state.carObstacle.getCoordinates();
      node = Path.GetClosestCharNode(carPos.x - 10.0, carPos.y - 25.0, carPos.z);
      state.obstacleX = node.nodeX;
      state.obstacleY = node.nodeY;
      state.carObstacle.setCruiseSpeed(20.0);
      state.carObstacle.setDrivingStyle(2);
      state.carObstacle.gotoCoordinatesAccurate(state.obstacleX, state.obstacleY, node.nodeZ);
      state.timeout = gameTimer + 10000;
      state.obstructionFlag = 6;
    } else if (Car.IsDead(state.carObstacle)) {
      soldier.setObjNoObj();
      state.obstructionFlag = 5;
    } else if (!state.carObstacle.locate2D(vec.x, vec.y, 4.0, 4.0, false)) {
      soldier.setObjNoObj();
      state.obstructionFlag = 5;
    }
  }

  if (state.obstructionFlag === 6) {
    if (soldier.locateInCar2D(state.obstacleX, state.obstacleY, 3.0, 3.0, false)) {
      state.obstructionFlag = 5;
    } else if (state.timeout < gameTimer || !soldier.isInAnyCar()) {
      state.obstructionFlag = 5;
    }
  }
}

function updateAttachedShooter(shooter: AttachedShooterState, car: Car, driver: Char): void {
  let pos: Vec3;

  if (Car.IsDead(car) || $.player1.isInCar(car)) {
    if ($.player1.isInCar(car)) {
      car.setOnlyDamagedByPlayer(false);
    }
    shooter.ped.detachFromCar();
    if (!Char.IsDead(shooter.ped)) {
      shooter.ped.setObjKillPlayerOnFoot($.player1);
    }
    return;
  }

  if (!Char.IsDead(driver) && driver.isInCar(car)) {
    if ($.attack_player !== 0) {
      if (!Char.IsDead(shooter.ped)) {
        shooter.ped.setObjKillPlayerOnFoot($.player1);
      } else {
        shooter.ped.detachFromCar();
      }
    } else if (Char.IsDead(shooter.ped)) {
      $.attack_player = 1;
    } else {
      shooter.ped.turnToFacePlayer($.player1);
      shooter.ped.setObjAimGunAtChar($.scplayer);
    }
    return;
  }

  if (Char.IsDead(driver) && $.attack_player === 0) {
    $.attack_player = 1;
  }

  if (shooter.flag === 0 && !Char.IsDead(shooter.ped)) {
    shooter.ped.detachFromCar();
    pos = car.getOffsetInWorldCoords(0.0, -11.0, 0.0);
    shooter.ped.setObjRunToCoord(pos.x, pos.y);
    if (shooter.ped.locateOnFoot2D(pos.x, pos.y, 2.0, 2.0, false)) {
      shooter.ped.setObjKillPlayerOnFoot($.player1);
      shooter.flag = 1;
    }
  }
}

function updateDoorwaySoldier(ped: Char, counter: number): number {
  if (counter === 0) {
    ped.setHeedThreats(true);
    ped.setThreatSearch(THREAT_PLAYER1);
    ped.setObjRunToCoord(DOORWAY_WP1.x, DOORWAY_WP1.y);
    ped.setUsePednodeSeek(false);
    return 1;
  }
  if (counter === 1) {
    if (ped.isObjNoObj()) {
      ped.setObjRunToCoord(DOORWAY_WP1.x, DOORWAY_WP1.y);
      ped.setUsePednodeSeek(false);
    }
    if (ped.locateOnFoot2D(DOORWAY_WP1.x, DOORWAY_WP1.y, 1.0, 1.0, false)) {
      ped.setObjRunToCoord(DOORWAY_WP2.x, DOORWAY_WP2.y);
      ped.setUsePednodeSeek(false);
      return 2;
    }
  }
  if (counter === 2) {
    if (ped.isObjNoObj()) {
      ped.setObjRunToCoord(DOORWAY_WP2.x, DOORWAY_WP2.y);
      ped.setUsePednodeSeek(false);
    }
    if (ped.locateOnFoot2D(DOORWAY_WP2.x, DOORWAY_WP2.y, 1.0, 1.0, false)) {
      ped.delete();
      return 3;
    }
  }
  return counter;
}

function updateConvoyEscortVehicle(
  vehicle: Car,
  driver: Char,
  passenger: Char,
  state: ConvoyVehicleState,
  isEscort1: boolean,
  isEscort2: boolean,
  driverCounter: number,
  passengerCounter: number,
  vehiclePos: Vec3,
  tankPos: Vec3,
  escort1Pos: Vec3,
  audioMap: Record<number, ConvoyAudioState>,
  gameTimer: number
): Vec3 {
  let pos: Vec3, distFromDest: number, speed: number, distBehind: number, distFront: number;
  let health: number;
  let paxCar: Car;

  if (Car.IsDead(vehicle)) {
    if ($.attack_player === 0) {
      $.attack_player = 1;
    }
    if (isEscort1) {
      $.flag_escort1_unusable = 1;
    } else if (isEscort2) {
      $.flag_escort2_unusable = 1;
    }
    return vehiclePos;
  }

  if ($.player1.isInCar(vehicle)) {
    vehicle.setOnlyDamagedByPlayer(false);
    if (!Char.IsDead(driver)) {
      driver.setObjKillPlayerOnFoot($.player1);
    }
    if (!Char.IsDead(passenger)) {
      passenger.setObjKillPlayerOnFoot($.player1);
    }
    if ($.attack_player === 0) {
      $.attack_player = 1;
    }
    if (isEscort1) {
      $.flag_escort1_unusable = 1;
    } else if (isEscort2) {
      $.flag_escort2_unusable = 1;
    }
    return vehiclePos;
  }

  if (Char.IsDead(driver) || !driver.isInCar(vehicle)) {
    if (!isEscort1 || driverCounter !== 3) {
      if (isEscort1) {
        $.flag_escort1_unusable = 1;
      } else if (isEscort2) {
        $.flag_escort2_unusable = 1;
      }
      if ($.attack_player === 0) {
        $.attack_player = 1;
      }
    }
    return vehiclePos;
  }

  pos = vehicle.getCoordinates();
  distFromDest = dist2DToConvoyDest(pos.x, pos.y);
  if (isEscort1) {
    $.escort1_dist_from_dest = distFromDest;
  } else if (isEscort2) {
    $.escort2_dist_from_dest = distFromDest;
  } else {
    $.escort3_dist_from_dest = distFromDest;
  }

  if ($.attack_player === 0) {
    if (!Char.IsDead(passenger)) {
      if ((!isEscort1 || passengerCounter === 0) && state.obstructionFlag === 5) {
        if (passenger.isInCar(vehicle)) {
          state.obstructionFlag = 0;
          if ($.donut_stop_flag === 0 || $.donut_stop_flag === 7) {
            $.convoy_stop_flag = 0;
          }
        } else if (passenger.isInAnyCar()) {
          paxCar = passenger.storeCarIsInNoSave();
          passenger.setObjLeaveCar(paxCar);
        } else {
          passenger.setObjEnterCarAsPassenger(vehicle);
        }
      }
    } else if (!isEscort1 || passengerCounter !== 3) {
      $.attack_player = 1;
    }

    if (vehicle.hasBeenDamagedByWeapon(WeaponType.RammedByCar)) {
      if ($.player1.locateAnyMeansCar2D(vehicle, 20.0, 20.0, false)) {
        if (isEscort1) {
          $.escort1_has_been_rammed_by_player = 1;
        } else if (isEscort2) {
          $.escort2_has_been_rammed_by_player = 1;
        } else {
          $.escort3_has_been_rammed_by_player = 1;
        }
      }
    }
    if (vehicle.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      health = vehicle.getHealth();
      if (health < 800) {
        $.attack_player = 1;
      }
    }
    vehicle.clearLastWeaponDamage();

    if (isEscort1) {
      if (!vehicle.locate2D(CONVOY_HOME_CHECK.x, CONVOY_HOME_CHECK.y, 50.0, 50.0, false)) {
        distBehind = $.escort2_dist_from_dest - $.escort1_dist_from_dest;
        if (distBehind > 20.0) {
          vehicle.setCruiseSpeed(0.0);
          vehicle.setTempAction(TempAction.Wait, 200);
        } else {
          vehicle.setCruiseSpeed(7.5);
        }
      }
      if (passengerCounter !== 3) {
        updateVehicleObstruction(vehicle, passenger, pos.z, state, audioMap, gameTimer);
      }
      if ($.convoy_stop_flag === 1) {
        vehicle.setCruiseSpeed(0.0);
        vehicle.setTempAction(TempAction.Wait, 500);
      }
    } else if (isEscort2) {
      if ($.flag_escort1_unusable !== 1) {
        distFront = dist2DBetween(pos.x, pos.y, escort1Pos.x, escort1Pos.y);
        speed = Math.max(0.0, Math.min(100.0, distFront - 3.0));
        if (!vehicle.locate2D(CONVOY_HOME_CHECK.x, CONVOY_HOME_CHECK.y, 50.0, 50.0, false)) {
          if ($.escort1_dist_from_dest > $.escort2_dist_from_dest) {
            speed = 0.0;
          }
          if ($.tank_dist_from_dest - $.escort2_dist_from_dest > 20.0) {
            speed = 0.0;
          }
        } else {
          vehicle.setStraightLineDistance(40);
        }
      } else {
        speed = 12.0;
      }
      updateVehicleObstruction(vehicle, passenger, pos.z, state, audioMap, gameTimer);
      if ($.convoy_stop_flag === 0) {
        if (speed === 0.0) {
          vehicle.setTempAction(TempAction.Wait, 200);
        } else {
          vehicle.setCruiseSpeed(speed);
        }
      } else {
        vehicle.setTempAction(TempAction.Wait, 500);
      }
    } else {
      distFront = dist2DBetween(pos.x, pos.y, tankPos.x, tankPos.y);
      speed = Math.max(0.0, Math.min(100.0, distFront - 4.0));
      if (!vehicle.locate2D(CONVOY_HOME_CHECK.x, CONVOY_HOME_CHECK.y, 50.0, 50.0, false)) {
        if ($.tank_dist_from_dest > $.escort3_dist_from_dest) {
          speed = 0.0;
        }
      } else {
        vehicle.setStraightLineDistance(40);
      }
      updateVehicleObstruction(vehicle, passenger, pos.z, state, audioMap, gameTimer);
      if ($.convoy_stop_flag === 0) {
        if (speed === 0.0) {
          vehicle.setTempAction(TempAction.Wait, 500);
        } else {
          vehicle.setCruiseSpeed(speed);
        }
      } else {
        vehicle.setTempAction(TempAction.Wait, 500);
      }
    }
    return pos;
  }

  if ($.player_nearish_to_tank_flag === 1) {
    if (state.attackState === 2 || state.attackState === 3) {
      state.attackState = 0;
    }
    if (state.attackState === 0) {
      vehicle.setCruiseSpeed(100.0);
      vehicle.setDrivingStyle(2);
      vehicle.setMission(CarMission.RamPlayerFaraway);
      state.attackState = 1;
    }
    if (state.attackState === 1) {
      if (state.ramCounter === 10) {
        if ($.player1.locateAnyMeansCar2D(vehicle, 20.0, 20.0, false) && !Char.IsDead(passenger)) {
          passenger.setObjKillPlayerOnFoot($.player1);
        }
        state.ramCounter = 0;
      } else {
        state.ramCounter += 1;
      }
    }
  } else {
    if (state.attackState === 0 || state.attackState === 1) {
      state.attackState = 2;
    }
    if (state.attackState === 2) {
      vehicle.setCruiseSpeed(100.0);
      vehicle.setDrivingStyle(2);
      vehicle.gotoCoordinates(tankPos.x, tankPos.y, tankPos.z);
      state.attackState = 3;
    }
    if (state.attackState === 3 && vehicle.locate2D(tankPos.x, tankPos.y, 20.0, 20.0, false)) {
      vehicle.setMission(CarMission.StopForever);
      vehicle.setTempAction(TempAction.Wait, 500);
    }
  }

  return pos;
}

function updateWarehouseGuards(
  guard1Flag: number,
  guard2Flag: number
): { guard1Flag: number; guard2Flag: number } {
  if ($.opened_garage_stuff <= 0) {
    return { guard1Flag, guard2Flag };
  }

  if ($.player1.isInAngledArea3D(-823.448, -1488.083, 10.852, -841.991, -1480.591, 16.165, 30.0, false)) {
    if ($.player1.locateAnyMeans3D(-833.708, -1509.877, 12.489, 4.0, 6.0, 1.5, false)) {
      if (!Char.IsDead($.garage_guard1)) {
        if (guard1Flag === 0) {
          $.garage_guard1.setUsePednodeSeek(false);
          $.garage_guard1.setObjRunToCoord(-838.6741, -1498.0697);
          $.garage_guard1.setUsePednodeSeek(false);
          guard1Flag = 1;
        } else if (guard1Flag === 1 && $.garage_guard1.locateOnFoot2D(-838.6741, -1498.0697, 1.0, 1.0, false)) {
          $.garage_guard1.setObjRunToCoord(-845.7342, -1501.9176);
          $.garage_guard1.setUsePednodeSeek(false);
          guard1Flag = 2;
        } else if (guard1Flag === 2 && $.garage_guard1.locateOnFoot2D(-845.7342, -1501.9176, 1.0, 1.0, false)) {
          $.garage_guard1.setObjKillPlayerOnFoot($.player1);
          guard1Flag = 3;
        }
      } else {
        $.garage_guard1.markAsNoLongerNeeded();
        if (!Char.IsDead($.garage_guard2)) {
          if (guard2Flag === 0) {
            $.garage_guard2.setUsePednodeSeek(false);
            $.garage_guard2.setObjRunToCoord(-838.6741, -1498.0697);
            $.garage_guard2.setUsePednodeSeek(false);
            guard2Flag = 1;
          } else if (guard2Flag === 1 && $.garage_guard2.locateOnFoot2D(-838.6741, -1498.0697, 1.0, 1.0, false)) {
            $.garage_guard2.setObjRunToCoord(-845.7342, -1501.9176);
            $.garage_guard2.setUsePednodeSeek(false);
            guard2Flag = 2;
          } else if (guard2Flag === 2 && $.garage_guard2.locateOnFoot2D(-845.7342, -1501.9176, 1.0, 1.0, false)) {
            $.garage_guard2.setObjKillPlayerOnFoot($.player1);
            guard2Flag = 3;
          }
        } else {
          $.garage_guard2.markAsNoLongerNeeded();
          $.player_hiding_in_warehouse = 1;
        }
      }
    } else {
      if (!Char.IsDead($.garage_guard1)) {
        $.garage_guard1.setObjKillPlayerOnFoot($.player1);
      } else {
        $.garage_guard1.markAsNoLongerNeeded();
      }
      if (!Char.IsDead($.garage_guard2)) {
        $.garage_guard2.setObjKillPlayerOnFoot($.player1);
      } else {
        $.garage_guard2.markAsNoLongerNeeded();
      }
      $.player_hiding_in_warehouse = 0;
    }
    return { guard1Flag, guard2Flag };
  }

  if (!Char.IsDead($.garage_guard1)) {
    if (guard1Flag === 0 && $.garage_guard1.locateOnFoot2D(-830.7947, -1500.0537, 1.0, 1.0, false)) {
      $.garage_guard1.setObjNoObj();
      $.garage_guard1.setHeading(2.1778);
    } else if (guard1Flag === 1) {
      $.garage_guard1.setUsePednodeSeek(false);
      $.garage_guard1.setObjRunToCoord(-830.7947, -1500.0537);
      $.garage_guard1.setUsePednodeSeek(false);
      guard1Flag = 0;
    } else if (guard1Flag === 3) {
      $.garage_guard1.setUsePednodeSeek(false);
      $.garage_guard1.setObjRunToCoord(-839.5587, -1496.7245);
      $.garage_guard1.setUsePednodeSeek(false);
      guard1Flag = 2;
    } else if (guard1Flag === 2) {
      $.garage_guard1.setUsePednodeSeek(false);
      $.garage_guard1.setObjRunToCoord(-839.5587, -1496.7245);
      $.garage_guard1.setUsePednodeSeek(false);
      if ($.garage_guard1.locateOnFoot2D(-839.5587, -1496.7245, 1.0, 1.0, false)) {
        $.garage_guard1.setUsePednodeSeek(false);
        $.garage_guard1.setObjRunToCoord(-830.7947, -1500.0537);
        $.garage_guard1.setUsePednodeSeek(false);
        guard1Flag = 0;
      }
    }
  } else {
    $.garage_guard1.markAsNoLongerNeeded();
  }

  if (!Char.IsDead($.garage_guard2)) {
    if (guard2Flag === 0 && $.garage_guard2.locateOnFoot2D(-824.3466, -1488.2743, 1.0, 1.0, false)) {
      $.garage_guard2.setObjNoObj();
      $.garage_guard2.setHeading(117.421);
    } else if (guard2Flag === 1) {
      $.garage_guard2.setUsePednodeSeek(false);
      $.garage_guard2.setObjRunToCoord(-824.3466, -1488.2743);
      $.garage_guard2.setUsePednodeSeek(false);
      guard2Flag = 0;
    } else if (guard2Flag === 3) {
      $.garage_guard2.setUsePednodeSeek(false);
      $.garage_guard2.setObjRunToCoord(-839.5587, -1496.7245);
      $.garage_guard2.setUsePednodeSeek(false);
      guard2Flag = 2;
    } else if (guard2Flag === 2) {
      $.garage_guard2.setUsePednodeSeek(false);
      $.garage_guard2.setObjRunToCoord(-839.5587, -1496.7245);
      $.garage_guard2.setUsePednodeSeek(false);
      if ($.garage_guard2.locateOnFoot2D(-839.5587, -1496.7245, 1.0, 1.0, false)) {
        $.garage_guard2.setUsePednodeSeek(false);
        $.garage_guard2.setObjRunToCoord(-824.3466, -1488.2743);
        $.garage_guard2.setUsePednodeSeek(false);
        guard2Flag = 0;
      }
    }
  } else {
    $.garage_guard2.markAsNoLongerNeeded();
  }

  return { guard1Flag, guard2Flag };
}

function getCutsceneConfig(): CutsceneConfig {
  let yachtPos: Vec3;

  yachtPos = $.the_yacht.getCoordinates();
  return {
    name: 'COL_4A',
    offset: {
      x: yachtPos.x + YACHT_CS_OFFSET.x,
      y: yachtPos.y + YACHT_CS_OFFSET.y,
      z: yachtPos.z + YACHT_CS_OFFSET.z,
    },
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'csplay', anim: 'csplay' },
      { slot: 2, specialId: SPECIAL02, model: 'cscolo', anim: 'cscolo' },
    ],
    lines: [
      { time: 210, key: 'COL4_01' },
      { time: 2773, key: 'COL4_02' },
      { time: 3669, key: 'COL4_03' },
      { time: 8935, key: 'COL4_04' },
      { time: 10386, key: 'COL4_05' },
      { time: 14243, key: 'COL4_06' },
      { time: 16762, key: 'COL4_07' },
      { time: 19154, key: 'COL4_08' },
      { time: 25653, key: 'COL4_09' },
      { time: 26526, key: 'COL410' },
      { time: 32640, key: 'COL411' },
    ],
    endTime: 34964,
    playerPos: { x: PIER_SPAWN_POS.x, y: PIER_SPAWN_POS.y, z: PIER_SPAWN_POS.z, heading: 279.1362 },
  };
}

export default async function (): Promise<void> {
  let i: number, health: number, frameCounter: number, gameTimer: number, printTimer: number;
  let lastConvoyStopFlag: number, dudesIntoDoorway: number, tankAttachedFlag: number, tankAttachedTimer: number;
  let unlockTankTimer: number, tankMissionFlag: number, playerInTankFlag: number, gotGarageHelp: number;
  let gotLockedTankMsg: number, gotStealTankMsg: number, doneTankOnFire: number, doneAudioBit: number;
  let rammedAttackTimer: number, closeToTankTimer: number, nextToCentres: number, tankNotHome: number;
  let initiateSelfDestructTimer: number, initiateSelfDestructFlag: number;
  let detonationTimerFloat: number, distSum: number, tankSpeed: number, tankDistBehind: number;
  let ped1Dist: number, ped4Dist: number, gameTimerStart: number;
  let escort1Pos: Vec3, escort2Pos: Vec3, escort3Pos: Vec3, tankPos: Vec3, pos: Vec3, playerPos: Vec3;
  let playersCar: Car;
  let escort1State: ConvoyVehicleState, escort2State: ConvoyVehicleState;
  let tankState: ConvoyVehicleState, escort3State: ConvoyVehicleState;
  let escort2Shooters: AttachedShooterState[], escort3Shooters: AttachedShooterState[];
  let formationPeds: Char[], formationCounters: number[];
  let escort1Dude1Counter: number, escort1Dude2Counter: number;
  let tankDude1Counter: number, tankDude2Counter: number, tankAttachedCounter: number;
  let guard1Flag: number, guard2Flag: number;
  let audioMap: Record<number, ConvoyAudioState>;
  let spec: FormationSoldierSpec, off: Vec3;

  escort1State = createVehicleState();
  escort2State = createVehicleState();
  tankState = createVehicleState();
  escort3State = createVehicleState();
  escort2Shooters = [];
  escort3Shooters = [];
  formationPeds = [];
  formationCounters = [0, 0, 0, 0, 0, 0];
  audioMap = {};
  for (i = 0; i < CONVOY_AUDIO_CUES.length; i++) {
    audioMap[CONVOY_AUDIO_CUES[i].id] = { flag: 0, timeout: 0 };
  }

  await runMission(
    {
      name: 'story/general4.ts',
      textTable: 'GENERA4',
      passedKey: 'COL_4',
      reward: 2000,
      progress: 1,
      dropoff: { x: -163.0, y: -1439.4, z: 9.0, heading: 201.5 },
    },
    async () => {
      $.flag_player_on_army_ped_mission = 1;
      $.players_tank = -1 as any;
      $.flag_escort1_unusable = 0;
      $.flag_escort2_unusable = 0;
      $.attack_player = 0;
      $.player_close_to_tank = 0;
      $.convoy_stop_flag = 0;
      $.unlock_tank_flag = 0;
      $.tank_detonation_timer = 0;
      $.escort1_dist_from_dest = 0.0;
      $.escort2_dist_from_dest = 0.0;
      $.tank_dist_from_dest = 0.0;
      $.escort3_dist_from_dest = 0.0;
      $.donut_stop_flag = 0;
      $.donut_stop_timer = 0;
      $.is_audio_in_use = 0;
      $.opened_garage_stuff = 0;
      $.player_hiding_in_warehouse = 0;
      $.player_near_tank_flag = 0;
      $.player_in_warehouse_flag = 0;
      $.escort1_has_been_rammed_by_player = 0;
      $.escort2_has_been_rammed_by_player = 0;
      $.escort3_has_been_rammed_by_player = 0;
      $.player_nearish_to_tank_flag = 0;

      frameCounter = 0;
      printTimer = 0;
      lastConvoyStopFlag = 0;
      dudesIntoDoorway = 0;
      tankAttachedFlag = 0;
      tankAttachedTimer = 0;
      unlockTankTimer = 0;
      tankMissionFlag = 0;
      playerInTankFlag = 0;
      gotGarageHelp = 0;
      gotLockedTankMsg = 0;
      gotStealTankMsg = 0;
      doneTankOnFire = 0;
      doneAudioBit = 0;
      rammedAttackTimer = 0;
      closeToTankTimer = 0;
      nextToCentres = 0;
      tankNotHome = 0;
      initiateSelfDestructTimer = 0;
      initiateSelfDestructFlag = 0;
      detonationTimerFloat = 0.0;
      ped1Dist = 0.0;
      ped4Dist = 0.0;
      gameTimerStart = 0;
      escort1Dude1Counter = 0;
      escort1Dude2Counter = 0;
      tankDude1Counter = 0;
      tankDude2Counter = 0;
      tankAttachedCounter = 0;
      guard1Flag = 0;
      guard2Flag = 0;
      escort1Pos = { x: -751.1733, y: 113.8836, z: 9.8756 };
      escort2Pos = { x: -749.1604, y: 123.1814, z: 9.8749 };
      tankPos = { x: -747.1234, y: 132.5895, z: 9.8742 };
      escort3Pos = { x: -744.8403, y: 143.1341, z: 9.8734 };

      await loadModels(...YACHT_CS_MODELS);
      await runCutscene(getCutsceneConfig());
      releaseModels(...YACHT_CS_MODELS);

      $.player1.setMood(PlayerMood.PissedOff, 60000);
      await loadModels(...MISSION_MODELS);

      Camera.SetFadingColor(0, 0, 1);
      Camera.DoFade(1500, 1);
      $.player1.addArmour(200);
      health = $.player1.getHealth();
      if (health < 100) {
        $.player1.setHealth(100);
      }
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }

      Text.PrintNow('COL4_B1', 20000, TextStyle.Middle);
      switchConvoyRoads(false);
      Char.SetEnterCarRangeMultiplier(6.0);

      $.escort1 = Car.Create(PATRIOT, -751.1733, 113.8836, 9.8756);
      $.escort1.setHeading(167.7853);
      $.escort1.setCruiseSpeed(7.5);
      $.escort1.setDrivingStyle(4);
      $.escort1.setChangeLane(false);
      $.escort1.changeColor(43, 72);
      $.escort1.setOnlyDamagedByPlayer(true);
      $.escort1_dude1 = Char.CreateInsideCar($.escort1, PedType.CivMale, ARMY);
      setupArmyPed($.escort1_dude1);
      $.escort1_dude2 = Char.CreateAsPassenger($.escort1, PedType.CivMale, ARMY, 0);
      setupArmyPed($.escort1_dude2);
      $.escort1.gotoCoordinatesAccurate(-843.4301, -1503.7, 11.9556);

      Car.SetModelComponents(BARRACKS, -1, 1);
      $.escort2 = Car.Create(BARRACKS, -749.1604, 123.1814, 9.8749);
      $.escort2.setHeading(167.7853);
      $.escort2.setCruiseSpeed(1.0);
      $.escort2.setDrivingStyle(4);
      $.escort2.setChangeLane(false);
      $.escort2.setOnlyDamagedByPlayer(true);
      $.escort2_dude1 = Char.CreateInsideCar($.escort2, PedType.CivMale, ARMY);
      setupArmyPed($.escort2_dude1);
      $.escort2_dude2 = Char.CreateAsPassenger($.escort2, PedType.CivMale, ARMY, 0);
      setupArmyPed($.escort2_dude2);

      $.escort2_attached_01 = Char.Create(PedType.CivMale, ARMY, -686.0, 665.0, 10.1);
      setupArmyPed($.escort2_attached_01);
      $.escort2_attached_01.attachToCar($.escort2, 0.4242, -0.0679, 1.1322, Facing.Right, 270.0, WeaponType.Ruger);
      $.escort2_attached_02 = Char.Create(PedType.CivMale, ARMY, -686.0, 664.0, 10.1);
      setupArmyPed($.escort2_attached_02);
      $.escort2_attached_02.attachToCar($.escort2, -0.7608, -1.4, 1.1138, Facing.Left, 270.0, WeaponType.Ruger);
      $.escort2_attached_03 = Char.Create(PedType.CivMale, ARMY, -686.0, 663.0, 10.1);
      setupArmyPed($.escort2_attached_03);
      $.escort2_attached_03.attachToCar($.escort2, -0.7595, -3.5704, 1.1108, Facing.Back, 270.0, WeaponType.Ruger);
      $.escort2_attached_04 = Char.Create(PedType.CivMale, ARMY, -686.0, 662.0, 10.1);
      setupArmyPed($.escort2_attached_04);
      $.escort2_attached_04.attachToCar($.escort2, 0.7158, -3.6996, 1.1162, Facing.Back, 270.0, WeaponType.Ruger);
      $.escort2.gotoCoordinatesAccurate(-848.7084, -1482.7328, 10.992);
      escort2Shooters = [
        { ped: $.escort2_attached_01, flag: 0 },
        { ped: $.escort2_attached_02, flag: 0 },
        { ped: $.escort2_attached_03, flag: 0 },
        { ped: $.escort2_attached_04, flag: 0 },
      ];

      $.tank = Car.Create(RHINO, -747.1234, 132.5895, 9.8742);
      $.tank.setHeading(167.7853);
      $.tank.setCruiseSpeed(1.0);
      $.tank.setDrivingStyle(4);
      $.tank.setChangeLane(false);
      $.tank_blip = Blip.AddForCar($.tank);
      new Tank(+$.tank).setDetonateCars(false);
      $.tank_dude1 = Char.CreateInsideCar($.tank, PedType.CivMale, ARMY);
      setupArmyPed($.tank_dude1);
      $.tank_dude2 = Char.CreateAsPassenger($.tank, PedType.CivMale, ARMY, 0);
      setupArmyPed($.tank_dude2);
      $.tank_attached_dude = Char.Create(PedType.CivMale, ARMY, -686.0, 662.0, 10.1);
      setupArmyPed($.tank_attached_dude);
      $.tank_attached_dude.attachToCar($.tank, 0.0455, -1.0043, 1.9962, Facing.Forward, 360.0, WeaponType.Ruger);
      $.tank.gotoCoordinatesAccurate(-838.3314, -1492.5, 11.0623);

      Car.SetModelComponents(BARRACKS, -1, 1);
      $.escort3 = Car.Create(BARRACKS, -744.8403, 143.1341, 9.8734);
      $.escort3.setHeading(167.7853);
      $.escort3.setDrivingStyle(4);
      $.escort3.setCruiseSpeed(1.0);
      $.escort3.setChangeLane(false);
      $.escort3.setOnlyDamagedByPlayer(true);
      $.escort3_dude1 = Char.CreateInsideCar($.escort3, PedType.CivMale, ARMY);
      setupArmyPed($.escort3_dude1);
      $.escort3_dude2 = Char.CreateAsPassenger($.escort3, PedType.CivMale, ARMY, 0);
      setupArmyPed($.escort3_dude2);

      $.escort3_attached_01 = Char.Create(PedType.CivMale, ARMY, -686.0, 665.0, 10.1);
      setupArmyPed($.escort3_attached_01);
      $.escort3_attached_01.attachToCar($.escort3, 0.4242, -0.0679, 1.1322, Facing.Right, 270.0, WeaponType.Ruger);
      $.escort3_attached_02 = Char.Create(PedType.CivMale, ARMY, -686.0, 664.0, 10.1);
      setupArmyPed($.escort3_attached_02);
      $.escort3_attached_02.attachToCar($.escort3, -0.7608, -1.4, 1.1138, Facing.Left, 270.0, WeaponType.Ruger);
      $.escort3_attached_03 = Char.Create(PedType.CivMale, ARMY, -686.0, 663.0, 10.1);
      setupArmyPed($.escort3_attached_03);
      $.escort3_attached_03.attachToCar($.escort3, -0.7595, -3.5704, 1.1108, Facing.Back, 270.0, WeaponType.Ruger);
      $.escort3_attached_04 = Char.Create(PedType.CivMale, ARMY, -686.0, 662.0, 10.1);
      setupArmyPed($.escort3_attached_04);
      $.escort3_attached_04.attachToCar($.escort3, 0.7158, -3.6996, 1.1162, Facing.Back, 270.0, WeaponType.Ruger);
      $.escort3.gotoCoordinatesAccurate(-856.1463, -1480.3773, 10.9387);
      escort3Shooters = [
        { ped: $.escort3_attached_01, flag: 0 },
        { ped: $.escort3_attached_02, flag: 0 },
        { ped: $.escort3_attached_03, flag: 0 },
        { ped: $.escort3_attached_04, flag: 0 },
      ];

      for (i = 0; i < FORMATION_SPECS.length; i++) {
        spec = FORMATION_SPECS[i];
        off = $.tank.getOffsetInWorldCoords(spec.offsetNormal.x, spec.offsetNormal.y, spec.offsetNormal.z);
        formationPeds[i] = Char.Create(PedType.CivMale, ARMY, off.x, off.y, 10.0);
        setupArmyPed(formationPeds[i]);
        formationPeds[i].setOnlyDamagedByPlayer(true);
      }

      while (true) {
        await asyncWait(0);
        frameCounter = (frameCounter + 1) % 4;
        gameTimer = Clock.GetGameTimer();

        if (frameCounter === 0) {
          escort1Pos = updateConvoyEscortVehicle(
            $.escort1, $.escort1_dude1, $.escort1_dude2, escort1State,
            true, false, escort1Dude1Counter, escort1Dude2Counter,
            escort1Pos, tankPos, escort1Pos, audioMap, gameTimer
          );
        } else if (frameCounter === 1) {
          escort2Pos = updateConvoyEscortVehicle(
            $.escort2, $.escort2_dude1, $.escort2_dude2, escort2State,
            false, true, 0, 0,
            escort2Pos, tankPos, escort1Pos, audioMap, gameTimer
          );
          for (i = 0; i < escort2Shooters.length; i++) {
            updateAttachedShooter(escort2Shooters[i], $.escort2, $.escort2_dude1);
          }
        } else if (frameCounter === 2) {
          if (!Car.IsDead($.tank)) {
            if (!$.player1.isInCar($.tank)) {
              if ($.garage_col4_destination.isClosed() && $.opened_garage_stuff > 0) {
                Text.PrintNow('COL4_B2', 5000, TextStyle.Middle);
                FAIL('mission_failed');
              }
              if ($.opened_garage_stuff === 1 && $.tank.locate2D(-836.007, -1500.523, 13.5, 13.5, false)) {
                if ($.player1.isInAngledArea3D(-823.448, -1488.083, 10.852, -841.991, -1480.591, 16.165, 30.0, false)) {
                  if ($.player1.locateAnyMeans3D(-833.708, -1509.877, 12.489, 4.0, 6.0, 1.5, false)) {
                    if (dudesIntoDoorway === 0) {
                      dudesIntoDoorway = 1;
                    }
                  } else {
                    if (
                      formationCounters[0] < 3 || escort1Dude1Counter < 3 || formationCounters[2] < 3 ||
                      formationCounters[3] < 3 || escort1Dude2Counter < 3 || formationCounters[5] < 3
                    ) {
                      if ($.attack_player === 0) {
                        $.attack_player = 1;
                      }
                    }
                    $.opened_garage_stuff = 2;
                  }
                }
              }

              if ($.player1.locateAnyMeansCar2D($.tank, 60.0, 60.0, false)) {
                $.player_near_tank_flag = 1;
                if (gotStealTankMsg === 0) {
                  Text.PrintNow('COL4_B6', 5000, TextStyle.Middle);
                  printTimer = gameTimer + 5000;
                  gotStealTankMsg = 1;
                }
                $.player1.alterWantedLevel(0);
              } else {
                $.player_near_tank_flag = 0;
              }
              $.player_nearish_to_tank_flag = $.player1.locateAnyMeansCar2D($.tank, 250.0, 250.0, false) ? 1 : 0;

              tankPos = $.tank.getCoordinates();
              $.tank_dist_from_dest = dist2DToConvoyDest(tankPos.x, tankPos.y);

              if (Char.IsDead($.tank_dude1) && tankDude1Counter !== 3 && $.attack_player === 0) {
                if (Char.DoesExist($.tank_dude1)) {
                  pos = World.GetDeadCharPickupCoords($.tank_dude1);
                  $.tank_dude1_bodyarmour = Pickup.Create(bodyarmour, PickupType.Once, pos.x, pos.y, pos.z);
                }
                $.attack_player = 1;
              }
              if (Char.IsDead($.tank_dude2) && tankDude2Counter !== 3 && $.attack_player === 0) {
                if (Char.DoesExist($.tank_dude2)) {
                  pos = World.GetDeadCharPickupCoords($.tank_dude2);
                  $.tank_dude2_bodyarmour = Pickup.Create(bodyarmour, PickupType.Once, pos.x, pos.y, pos.z);
                }
                $.attack_player = 1;
              }

              if (gotLockedTankMsg === 0 && $.unlock_tank_flag !== 2 && !$.player1.isOnFoot()) {
                pos = $.tank.getOffsetInWorldCoords(-2.5017, 0.3918, -0.1973);
                if ($.player1.locateOnFoot2D(pos.x, pos.y, 1.0, 1.0, false)) {
                  Text.PrintNow('COL4_B4', 5000, TextStyle.Middle);
                  printTimer = gameTimer + 5000;
                  gotLockedTankMsg = 1;
                }
              }

              if (doneTankOnFire === 0 && $.tank.isOnFire()) {
                if (!Char.IsDead($.tank_dude1) && $.tank_dude1.isInCar($.tank)) {
                  $.tank_dude1.setObjFleePlayerOnFootTillSafe($.player1);
                }
                if (!Char.IsDead($.tank_dude2) && $.tank_dude2.isInCar($.tank)) {
                  $.tank_dude2.setObjFleePlayerOnFootTillSafe($.player1);
                }
                queueAudio(audioMap, 7, gameTimer, 6000);
                $.tank.lockDoors(CarLock.Unlocked);
                $.unlock_tank_flag = 2;
                $.attack_player = 1;
                doneTankOnFire = 1;
              }

              if (tankAttachedCounter !== 3) {
                if (!Char.IsDead($.tank_attached_dude)) {
                  if ($.attack_player === 0) {
                    if (tankAttachedCounter === 0) {
                      $.tank_attached_dude.setHeading($.tank.getHeading());
                    }
                  } else {
                    $.tank_attached_dude.setObjKillPlayerOnFoot($.player1);
                  }
                } else if ($.attack_player === 0) {
                  if (tankAttachedFlag === 0) {
                    $.convoy_stop_flag = 1;
                    tankAttachedFlag = 1;
                    tankAttachedTimer = gameTimer + 2000;
                  } else if (tankAttachedFlag === 1 && gameTimer > tankAttachedTimer) {
                    queueAudio(audioMap, 12, gameTimer, 6000);
                    queueAudio(audioMap, 21, gameTimer, 8000);
                    tankAttachedFlag = 2;
                  } else if (tankAttachedFlag === 2 && !Char.IsDead($.tank_dude1)) {
                    pos = $.tank.getOffsetInWorldCoords(-5.0, 0.0, 0.0);
                    $.tank_dude1.setObjRunToCoord(pos.x, pos.y);
                    $.tank.lockDoors(CarLock.Unlocked);
                    $.unlock_tank_flag = 2;
                    if ($.tank_dude1.locateOnFoot2D(pos.x, pos.y, 1.0, 1.0, false)) {
                      $.tank_dude1.setObjNoObj();
                      pos = $.tank.getCoordinates();
                      queueAudio(audioMap, 8, gameTimer, 6000);
                      $.tank_dude1.turnToFaceCoord(pos.x, pos.y, pos.z);
                      tankAttachedFlag = 3;
                      tankAttachedTimer = gameTimer + 2000;
                    }
                  } else if (tankAttachedFlag === 3 && gameTimer > tankAttachedTimer) {
                    $.attack_player = 1;
                  }
                } else {
                  $.tank_attached_dude.detachFromCar();
                }
              }

              if ($.attack_player === 0) {
                nextToCentres = $.tank.locate2D(-860.463, -204.449, 8.0, 75.0, false) ? 1 : 0;

                for (i = 0; i < formationPeds.length; i++) {
                  if (formationCounters[i] !== 0) {
                    continue;
                  }
                  if (Char.IsDead(formationPeds[i])) {
                    if (formationCounters[i] !== 3 && $.attack_player === 0) {
                      $.attack_player = 1;
                    }
                    continue;
                  }
                  if (
                    (i === 2 || i === 4) &&
                    ($.escort1_has_been_rammed_by_player === 1 ||
                      $.escort2_has_been_rammed_by_player === 1 ||
                      $.escort3_has_been_rammed_by_player === 1)
                  ) {
                    if ((i === 2 || Char.IsDead(formationPeds[2])) && doneAudioBit === 0) {
                      queueAudio(audioMap, 19, gameTimer, 6000);
                      doneAudioBit = 1;
                    }
                    formationPeds[i].setStayInSamePlace(true);
                    if ($.player1.isInAnyCar()) {
                      playersCar = $.player1.storeCarIsInNoSave();
                      formationPeds[i].setObjDestroyCar(playersCar);
                    } else {
                      formationPeds[i].setObjKillPlayerOnFoot($.player1);
                    }
                    if ((i === 2 || Char.IsDead(formationPeds[2])) && rammedAttackTimer < gameTimer) {
                      $.escort1_has_been_rammed_by_player = 0;
                      $.escort2_has_been_rammed_by_player = 0;
                      $.escort3_has_been_rammed_by_player = 0;
                      doneAudioBit = 0;
                    }
                  } else {
                    if (i === 2 || (i === 4 && Char.IsDead(formationPeds[2]))) {
                      if (i === 4) {
                        rammedAttackTimer = gameTimer + 6000;
                      } else {
                        formationPeds[2].setStayInSamePlace(false);
                        rammedAttackTimer = gameTimer + 6000;
                      }
                    } else if (i === 4) {
                      formationPeds[2].setStayInSamePlace(false);
                    }
                    spec = FORMATION_SPECS[i];
                    off = nextToCentres === 1 ? spec.offsetNarrow : spec.offsetNormal;
                    pos = $.tank.getOffsetInWorldCoords(off.x, off.y, off.z);
                    if ((i !== 0 && i !== 3) || $.convoy_stop_flag === 0) {
                      formationPeds[i].setUsePednodeSeek(false);
                      formationPeds[i].setObjRunToCoord(pos.x, pos.y);
                      formationPeds[i].setUsePednodeSeek(false);
                    }
                  }
                }

                if (!Char.IsDead($.tank_dude2)) {
                  if (tankDude2Counter === 0 && tankState.obstructionFlag === 5) {
                    if ($.tank_dude2.isInCar($.tank)) {
                      tankState.obstructionFlag = 0;
                      if ($.donut_stop_flag === 0 || $.donut_stop_flag === 7) {
                        $.convoy_stop_flag = 0;
                      }
                    } else if ($.tank_dude2.isInAnyCar()) {
                      playersCar = $.tank_dude2.storeCarIsInNoSave();
                      $.tank_dude2.setObjLeaveCar(playersCar);
                    } else {
                      $.tank_dude2.setObjEnterCarAsPassenger($.tank);
                    }
                  }
                } else if (tankDude2Counter !== 3) {
                  $.attack_player = 1;
                }
              } else {
                if ($.unlock_tank_flag === 0) {
                  unlockTankTimer = gameTimer + 100000;
                  $.unlock_tank_flag = 1;
                }
                if ($.unlock_tank_flag === 1) {
                  if (
                    Car.IsDead($.escort1) && Car.IsDead($.escort2) && Car.IsDead($.escort3) &&
                    Char.IsDead(formationPeds[0]) && Char.IsDead(formationPeds[1]) && Char.IsDead(formationPeds[2]) &&
                    Char.IsDead(formationPeds[3]) && Char.IsDead(formationPeds[4]) && Char.IsDead(formationPeds[5])
                  ) {
                    unlockTankTimer = gameTimer - 500;
                  }
                  if (gameTimer > unlockTankTimer) {
                    if (!Char.IsDead($.tank_dude1)) {
                      $.tank_dude1.setObjFleePlayerOnFootTillSafe($.player1);
                    }
                    if (!Char.IsDead($.tank_dude2)) {
                      $.tank_dude2.setObjFleePlayerOnFootTillSafe($.player1);
                    }
                    queueAudio(audioMap, 7, gameTimer, 6000);
                    $.tank.lockDoors(CarLock.Unlocked);
                    $.unlock_tank_flag = 2;
                  }
                }
                for (i = 0; i < formationPeds.length; i++) {
                  if (!Char.IsDead(formationPeds[i])) {
                    formationPeds[i].setObjKillPlayerOnFoot($.player1);
                  }
                }
              }

              if ($.attack_player === 0) {
                if (!Char.IsDead($.tank_dude1) && $.tank_dude1.isLeavingVehicleToDie() && !Char.IsDead($.tank_dude2)) {
                  $.tank_dude2.setObjFleePlayerOnFootTillSafe($.player1);
                  $.tank.lockDoors(CarLock.Unlocked);
                  $.unlock_tank_flag = 2;
                  queueAudio(audioMap, 6, gameTimer, 6000);
                  $.attack_player = 1;
                }
                if (!Char.IsDead($.tank_dude2)) {
                  if ($.tank_dude2.isLeavingVehicleToDie() && !Char.IsDead($.tank_dude1)) {
                    $.tank_dude1.setObjFleePlayerOnFootTillSafe($.player1);
                    $.tank.lockDoors(CarLock.Unlocked);
                    $.unlock_tank_flag = 2;
                    queueAudio(audioMap, 6, gameTimer, 6000);
                    $.attack_player = 1;
                  }
                  if ($.donut_stop_flag === 0 && $.tank.locate2D(-834.422, -634.884, 5.0, 5.0, false)) {
                    $.convoy_stop_flag = 1;
                    if (tankState.obstructionFlag === 0) {
                      $.tank.lockDoors(CarLock.Unlocked);
                      $.unlock_tank_flag = 2;
                      queueAudio(audioMap, 9, gameTimer, 6000);
                      $.tank_dude2.setObjRunToCoord(-844.5248, -639.313);
                      $.donut_stop_flag = 1;
                    }
                  } else if ($.donut_stop_flag === 1 && $.tank_dude2.locateOnFoot2D(-844.5248, -639.313, 1.0, 1.0, false)) {
                    $.tank_dude2.setObjRunToCoord(-850.9821, -633.8697);
                    $.donut_stop_flag = 2;
                  } else if ($.donut_stop_flag === 2 && $.tank_dude2.locateOnFoot2D(-850.9821, -633.8697, 1.0, 1.0, false)) {
                    $.donut_stop_timer = gameTimer + 2000;
                    $.donut_stop_flag = 3;
                  } else if ($.donut_stop_flag === 3 && gameTimer > $.donut_stop_timer) {
                    $.tank_dude2.setObjRunToCoord(-850.9821, -633.8697);
                    $.donut_stop_flag = 4;
                  } else if ($.donut_stop_flag === 4 && $.tank_dude2.locateOnFoot2D(-850.9821, -633.8697, 1.0, 1.0, false)) {
                    $.tank_dude2.setObjRunToCoord(-844.5248, -639.313);
                    $.donut_stop_flag = 5;
                  } else if ($.donut_stop_flag === 5 && $.tank_dude2.locateOnFoot2D(-844.5248, -639.313, 1.0, 1.0, false)) {
                    $.tank_dude2.setObjEnterCarAsPassenger($.tank);
                    $.donut_stop_flag = 6;
                  } else if ($.donut_stop_flag === 6 && $.tank_dude2.isInCar($.tank)) {
                    if ($.opened_garage_stuff === 0) {
                      queueAudio(audioMap, 10, gameTimer, 6000);
                      $.garage_col4_destination.setTargetCarForMission($.tank);
                      $.garage_col4_destination.open();
                      $.garage_guard1 = Char.Create(PedType.CivMale, ARMY, -830.7947, -1500.0537, 11.067);
                      $.garage_guard1.setHeading(2.1778);
                      setupArmyPed($.garage_guard1);
                      $.garage_guard1.setOnlyDamagedByPlayer(true);
                      $.garage_guard1.setStayInSamePlace(true);
                      $.garage_guard1.setUsePednodeSeek(false);
                      $.garage_guard2 = Char.Create(PedType.CivMale, ARMY, -824.3466, -1488.2743, 10.9186);
                      $.garage_guard2.setHeading(117.421);
                      setupArmyPed($.garage_guard2);
                      $.garage_guard2.setOnlyDamagedByPlayer(true);
                      $.garage_guard2.setStayInSamePlace(true);
                      $.garage_guard2.setUsePednodeSeek(false);
                      $.opened_garage_stuff = 1;
                    }
                    if ($.player_close_to_tank === 0) {
                      $.convoy_stop_flag = 0;
                      $.donut_stop_flag = 7;
                    }
                    $.tank.gotoCoordinatesAccurate(-838.3314, -1492.5, 11.0623);
                  }
                } else if (tankDude2Counter !== 3) {
                  $.attack_player = 1;
                }

                if (
                  $.tank.locate2D(-838.3314, -1492.5, 3.0, 3.0, false) &&
                  $.player_hiding_in_warehouse === 0 &&
                  $.player1.isInAngledArea3D(-823.448, -1488.083, 10.852, -841.991, -1480.591, 16.165, 30.0, false)
                ) {
                  $.player_in_warehouse_flag = 1;
                } else {
                  $.player_in_warehouse_flag = 0;
                }

                if (formationCounters[0] === 0 && formationCounters[3] === 0) {
                  if ($.player_close_to_tank === 0) {
                    if ($.player1.locateAnyMeansCar3D($.tank, 8.0, 10.0, 3.0, false) || $.player_in_warehouse_flag === 1) {
                      if (closeToTankTimer < gameTimer) {
                        pos = formationPeds[0].getCoordinates();
                        playerPos = $.player1.getCoordinates();
                        ped1Dist = dist2DBetween(pos.x, pos.y, playerPos.x, playerPos.y);
                        pos = formationPeds[3].getCoordinates();
                        ped4Dist = dist2DBetween(pos.x, pos.y, playerPos.x, playerPos.y);
                        if (ped4Dist > ped1Dist) {
                          formationPeds[0].lookAtPlayerAlways($.player1);
                          ped1Dist = -100.0;
                        } else {
                          formationPeds[3].lookAtPlayerAlways($.player1);
                          ped4Dist = -100.0;
                        }
                        queueAudio(audioMap, 13, gameTimer, 6000);
                        gameTimerStart = Clock.GetGameTimer() + 5000;
                        $.player_close_to_tank = 1;
                      }
                    } else {
                      closeToTankTimer = gameTimer + 2000;
                    }
                  } else if ($.player_close_to_tank === 1) {
                    if ($.player1.locateAnyMeansCar3D($.tank, 8.0, 10.0, 3.0, false) || $.player_in_warehouse_flag === 1) {
                      if (gameTimer > gameTimerStart) {
                        if ($.convoy_stop_flag === 0) {
                          $.convoy_stop_flag = 1;
                        }
                        $.player_close_to_tank = 2;
                        if (ped1Dist === -100.0) {
                          formationPeds[0].setObjGotoPlayerOnFoot($.player1);
                        } else {
                          formationPeds[3].setObjGotoPlayerOnFoot($.player1);
                        }
                      }
                    } else {
                      if (
                        escort1State.obstructionFlag === 0 && escort2State.obstructionFlag === 0 &&
                        tankState.obstructionFlag === 0 && escort3State.obstructionFlag === 0 &&
                        ($.donut_stop_flag === 0 || $.donut_stop_flag === 7)
                      ) {
                        $.convoy_stop_flag = 0;
                      }
                      $.player_close_to_tank = 0;
                    }
                  } else if ($.player_close_to_tank === 2) {
                    if ($.player1.locateAnyMeansCar3D($.tank, 8.0, 10.0, 3.0, false) || $.player_in_warehouse_flag === 1) {
                      if ($.player1.locateAnyMeansChar2D(ped1Dist === -100.0 ? formationPeds[0] : formationPeds[3], 4.0, 4.0, false)) {
                        queueAudio(audioMap, 17, gameTimer, 6000);
                        gameTimerStart = Clock.GetGameTimer() + 6000;
                        $.player_close_to_tank = 3;
                      }
                    } else {
                      if (
                        escort1State.obstructionFlag === 0 && escort2State.obstructionFlag === 0 &&
                        tankState.obstructionFlag === 0 && escort3State.obstructionFlag === 0 &&
                        ($.donut_stop_flag === 0 || $.donut_stop_flag === 7)
                      ) {
                        $.convoy_stop_flag = 0;
                      }
                      $.player_close_to_tank = 0;
                    }
                  } else if ($.player_close_to_tank === 3) {
                    if ($.player1.locateAnyMeansCar3D($.tank, 8.0, 10.0, 3.0, false) || $.player_in_warehouse_flag === 1) {
                      if (gameTimer > gameTimerStart) {
                        queueAudio(audioMap, 16, gameTimer, 6000);
                        if ($.player1.isInAnyCar()) {
                          playersCar = $.player1.storeCarIsInNoSave();
                          (ped1Dist === -100.0 ? formationPeds[0] : formationPeds[3]).setObjDestroyCar(playersCar);
                        } else {
                          (ped1Dist === -100.0 ? formationPeds[0] : formationPeds[3]).setObjKillPlayerOnFoot($.player1);
                        }
                        if ($.player1.locateAnyMeansCar3D($.tank, 2.0, 2.0, 1.0, false)) {
                          queueAudio(audioMap, 11, gameTimer, 6000);
                          if (!Char.IsDead($.tank_dude2)) {
                            $.tank_dude2.setObjKillPlayerOnFoot($.player1);
                          }
                          $.tank.lockDoors(CarLock.Unlocked);
                          $.unlock_tank_flag = 2;
                        }
                        $.player_close_to_tank = 4;
                      }
                    } else {
                      if (
                        escort1State.obstructionFlag === 0 && escort2State.obstructionFlag === 0 &&
                        tankState.obstructionFlag === 0 && escort3State.obstructionFlag === 0 &&
                        ($.donut_stop_flag === 0 || $.donut_stop_flag === 7)
                      ) {
                        $.convoy_stop_flag = 0;
                      }
                      $.player_close_to_tank = 0;
                    }
                  } else if (
                    $.player_close_to_tank === 4 &&
                    !$.player1.locateAnyMeansCar3D($.tank, 8.0, 10.0, 3.0, false) &&
                    $.player_in_warehouse_flag === 0
                  ) {
                    if (!Char.IsDead($.tank_dude2) && !$.tank_dude2.isInCar($.tank)) {
                      $.tank_dude2.setObjEnterCarAsPassenger($.tank);
                    }
                    if (
                      escort1State.obstructionFlag === 0 && escort2State.obstructionFlag === 0 &&
                      tankState.obstructionFlag === 0 && escort3State.obstructionFlag === 0 &&
                      ($.donut_stop_flag === 0 || $.donut_stop_flag === 7)
                    ) {
                      $.convoy_stop_flag = 0;
                    }
                    $.player_close_to_tank = 0;
                  }
                }
              } else if ($.player_close_to_tank !== -1) {
                $.tank.setDrivingStyle(3);
                $.player_close_to_tank = -1;
              }

              tankNotHome = $.tank.locate2D(CONVOY_HOME_CHECK.x, CONVOY_HOME_CHECK.y, 50.0, 50.0, false) ? 0 : 1;
              if ($.flag_escort2_unusable !== 1) {
                distSum = dist2DBetween(tankPos.x, tankPos.y, escort2Pos.x, escort2Pos.y);
                if ($.escort2_dist_from_dest > $.tank_dist_from_dest) {
                  distSum = tankNotHome === 1 ? 5.0 : 10.0;
                }
              } else if ($.flag_escort1_unusable !== 1) {
                distSum = dist2DBetween(tankPos.x, tankPos.y, escort1Pos.x, escort1Pos.y);
                if ($.escort1_dist_from_dest > $.tank_dist_from_dest) {
                  distSum = tankNotHome === 1 ? 5.0 : 10.0;
                }
              } else {
                distSum = 12.0;
              }

              tankSpeed = Math.max(0.0, Math.min(100.0, distSum - 5.0));
              if (tankNotHome === 1) {
                tankDistBehind = $.escort3_dist_from_dest - $.tank_dist_from_dest;
                if (tankDistBehind > 20.0) {
                  tankSpeed = 0.0;
                }
              }

              if ($.convoy_stop_flag === 0) {
                if (tankSpeed === 0.0) {
                  $.tank.setTempAction(TempAction.Wait, 500);
                } else {
                  $.tank.setCruiseSpeed(tankSpeed);
                }
              } else {
                $.tank.setTempAction(TempAction.Wait, 500);
              }

              if (($.donut_stop_flag === 0 || $.donut_stop_flag === 7) && tankDude2Counter !== 3) {
                updateVehicleObstruction($.tank, $.tank_dude2, tankPos.z, tankState, audioMap, gameTimer);
              }
            } else {
              if (!Char.IsDead($.tank_attached_dude)) {
                pos = $.tank_attached_dude.getCoordinates();
                $.tank_attached_dude.detachFromCar();
                $.tank_attached_dude.setCoordinates(pos.x, pos.y, pos.z + 0.5);
              }
              if (tankMissionFlag === 0) {
                queueAudio(audioMap, 4, gameTimer, 6000);
                initiateSelfDestructTimer = gameTimer + 6000;
                Text.PrintNow('COL4_B3', 5000, TextStyle.Middle);
                printTimer = gameTimer + 5000;
                $.tank_blip.remove();
                $.tank_blip = Blip.AddForCoord(DROPOFF_COORD.x, DROPOFF_COORD.y, DROPOFF_COORD.z);
                switchConvoyRoads(true);
                $.players_tank = $.tank;
                $.garage_col4_dropoff.setTargetCarForMission($.players_tank);
                new Tank(+$.tank).setDetonateCars(true);
                $.tank = -1 as any;
                playerInTankFlag = 1;
                $.attack_player = 1;
                tankMissionFlag = 1;

                for (i = 0; i < formationPeds.length; i++) {
                  if (!Char.IsDead(formationPeds[i])) {
                    formationPeds[i].setThreatSearch(THREAT_PLAYER1);
                    formationPeds[i].setObjKillPlayerOnFoot($.player1);
                    formationPeds[i].markAsNoLongerNeeded();
                  }
                }
                for (const ped of [
                  $.tank_dude1, $.tank_dude2, $.escort1_dude1,
                  $.escort1_dude2, $.escort2_dude2, $.escort3_dude2,
                ]) {
                  if (!Char.IsDead(ped)) {
                    ped.setThreatSearch(THREAT_PLAYER1);
                    ped.setObjKillPlayerOnFoot($.player1);
                    ped.markAsNoLongerNeeded();
                  }
                }
                $.escort1.markAsNoLongerNeeded();
                $.escort2.markAsNoLongerNeeded();
                $.escort3.markAsNoLongerNeeded();
              }
            }
          } else if (tankMissionFlag === 0) {
            Text.PrintNow('COL4_B5', 5000, TextStyle.Middle);
            FAIL('mission_failed');
          }
        } else if (frameCounter === 3) {
          escort3Pos = updateConvoyEscortVehicle(
            $.escort3, $.escort3_dude1, $.escort3_dude2, escort3State,
            false, false, 0, 0,
            escort3Pos, tankPos, escort1Pos, audioMap, gameTimer
          );
          for (i = 0; i < escort3Shooters.length; i++) {
            updateAttachedShooter(escort3Shooters[i], $.escort3, $.escort3_dude1);
          }
        }

        if (tankMissionFlag === 1) {
          if ($.garage_col4_dropoff.isCarInMission()) {
            $.flag_general_mission4_passed = 1;
            $.general_contact_blip.remove();
            return;
          }
          if (Car.IsDead($.players_tank)) {
            Text.PrintNow('COL4_B5', 5000, TextStyle.Middle);
            FAIL('mission_failed');
          }
          if (!$.players_tank.locate2D(-1058.095, -478.054, 30.0, 30.0, false)) {
            $.player1.alterWantedLevelNoDrop(3);
          } else {
            $.player1.alterWantedLevel(0);
          }
          if ($.player1.isInCar($.players_tank)) {
            if (gotGarageHelp === 0 && $.player1.locateInCar3D(-1058.095, -478.054, 10.0896, 4.0, 4.0, 3.0, true)) {
              Text.PrintNow('COL4_B7', 5000, TextStyle.Middle);
              printTimer = gameTimer + 5000;
              gotGarageHelp = 1;
            }
            if (gotGarageHelp === 1 && $.player1.locateInCar3D(-1043.661, -476.886, 12.038, 7.0, 8.0, 2.0, false)) {
              Text.PrintNow('COL4_B8', 5000, TextStyle.Middle);
              printTimer = gameTimer + 5000;
              gotGarageHelp = 2;
            }
            if (playerInTankFlag === 0) {
              $.tank_blip.remove();
              $.tank_blip = Blip.AddForCoord(DROPOFF_COORD.x, DROPOFF_COORD.y, DROPOFF_COORD.z);
              playerInTankFlag = 1;
            }
          } else if (playerInTankFlag === 1 && gotGarageHelp !== 2) {
            $.tank_blip.remove();
            $.tank_blip = Blip.AddForCar($.players_tank);
            playerInTankFlag = 0;
          }

          if (gameTimer > initiateSelfDestructTimer && initiateSelfDestructFlag === 0) {
            queueAudio(audioMap, 1, gameTimer, 6000);
            Hud.DisplayCounterWithString($.$id.tank_detonation_timer, CounterDisplay.Bar, 'DETON');
            initiateSelfDestructFlag = 1;
          }
          if (initiateSelfDestructFlag > 0) {
            if (detonationTimerFloat > 100.0) {
              $.tank_detonation_timer = 100;
              $.players_tank.explode();
            } else {
              detonationTimerFloat += timed(0.017);
              $.tank_detonation_timer = detonationTimerFloat;
            }
            if ($.tank_detonation_timer > 95 && initiateSelfDestructFlag === 1) {
              queueAudio(audioMap, 2, gameTimer, 6000);
              initiateSelfDestructFlag = 2;
            }
          }
        }

        ({ guard1Flag, guard2Flag } = updateWarehouseGuards(guard1Flag, guard2Flag));

        if (dudesIntoDoorway === 1) {
          queueAudio(audioMap, 3, gameTimer, 6000);
          for (i = 0; i < formationPeds.length; i++) {
            if (!Char.IsDead(formationPeds[i])) {
              formationCounters[i] = updateDoorwaySoldier(formationPeds[i], formationCounters[i]);
            } else if (formationCounters[i] !== 3) {
              $.attack_player = 1;
            }
          }
          if (!Char.IsDead($.escort1_dude1)) {
            escort1Dude1Counter = updateDoorwaySoldier($.escort1_dude1, escort1Dude1Counter);
          } else if (escort1Dude1Counter !== 3) {
            $.attack_player = 1;
          }
          if (!Char.IsDead($.escort1_dude2)) {
            escort1Dude2Counter = updateDoorwaySoldier($.escort1_dude2, escort1Dude2Counter);
          } else if (escort1Dude2Counter !== 3) {
            $.attack_player = 1;
          }
          if (!Char.IsDead($.tank_dude1)) {
            tankDude1Counter = updateDoorwaySoldier($.tank_dude1, tankDude1Counter);
          } else if (tankDude1Counter !== 3) {
            $.attack_player = 1;
          }
          if (!Char.IsDead($.tank_dude2)) {
            tankDude2Counter = updateDoorwaySoldier($.tank_dude2, tankDude2Counter);
          } else if (tankDude2Counter !== 3) {
            $.attack_player = 1;
          }
          if (!Char.IsDead($.tank_attached_dude)) {
            if (tankAttachedCounter === 0) {
              $.tank_attached_dude.detachFromCar();
              pos = $.tank_attached_dude.getCoordinates();
              $.tank_attached_dude.setCoordinates(pos.x, pos.y, pos.z + 1.0);
              $.tank_attached_dude.setHeedThreats(true);
              $.tank_attached_dude.setThreatSearch(THREAT_PLAYER1);
              $.tank_attached_dude.setObjRunToCoord(DOORWAY_WP1.x, DOORWAY_WP1.y);
              $.tank_attached_dude.setUsePednodeSeek(false);
              tankAttachedCounter = 1;
            } else if (tankAttachedCounter === 1) {
              if ($.tank_attached_dude.isObjNoObj()) {
                $.tank_attached_dude.setObjRunToCoord(DOORWAY_WP1.x, DOORWAY_WP1.y);
                $.tank_attached_dude.setUsePednodeSeek(false);
              }
              if ($.tank_attached_dude.locateOnFoot2D(DOORWAY_WP1.x, DOORWAY_WP1.y, 1.0, 1.0, false)) {
                $.tank_attached_dude.setObjRunToCoord(DOORWAY_WP2.x, DOORWAY_WP2.y);
                $.tank_attached_dude.setUsePednodeSeek(false);
                tankAttachedCounter = 2;
              }
            } else if (tankAttachedCounter === 2) {
              if ($.tank_attached_dude.isObjNoObj()) {
                $.tank_attached_dude.setObjRunToCoord(DOORWAY_WP2.x, DOORWAY_WP2.y);
                $.tank_attached_dude.setUsePednodeSeek(false);
              }
              if ($.tank_attached_dude.locateOnFoot2D(DOORWAY_WP2.x, DOORWAY_WP2.y, 1.0, 1.0, false)) {
                $.tank_attached_dude.delete();
                tankAttachedCounter = 3;
              }
            }
          } else if (tankAttachedCounter !== 3) {
            $.attack_player = 1;
          }
        }

        if ($.convoy_stop_flag !== lastConvoyStopFlag) {
          lastConvoyStopFlag = $.convoy_stop_flag;
          queueAudio(audioMap, $.convoy_stop_flag === 1 ? 14 : 15, gameTimer, 6000);
        }

        updateConvoyAudio(audioMap, gameTimer, printTimer, $.player_near_tank_flag, $.attack_player);
      }
    },
    () => {
      $.tank_blip.remove();
      switchConvoyRoads(true);
      $.timer_mobile_start = Clock.GetGameTimer();
      releaseModels(...MISSION_MODELS);
      Hud.ClearCounter($.$id.tank_detonation_timer);
      $.tank_dude1_bodyarmour.remove();
      $.tank_dude2_bodyarmour.remove();
      $.flag_player_on_army_ped_mission = 0;
    }
  );
}
