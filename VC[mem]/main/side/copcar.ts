import {
  Button,
  CarLock,
  CounterDisplay,
  DrivingMode,
  PadId,
  PedStat,
  PedType,
  ScriptSound,
  TempAction,
  TextStyle,
  TimerDirection,
  WeaponType,
} from "../../../.config/vc.enums.mts";
import { Vec3, loadModels, releaseModels } from "../../core/index.mts";
import { $, FAIL } from "../../utils";

interface Rect2D {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface ZoneEntry {
  zone: string;
  key: string;
}

interface CriminalThugSlot {
  ped: Char | null;
  dead: boolean;
}

interface CriminalTeamSlot {
  index: number;
  leader: Char | null;
  leaderDead: boolean;
  teamDead: boolean;
  blip: Blip | null;
  car: Car | null;
  thugs: CriminalThugSlot[];
  inCarFlag: number;
  actionTimer: number;
  stuckFlag: number;
  stuckTimerStart: number;
  stuckPos: Vec3;
  carSpeed: number;
}

interface CopcarState {
  teams: CriminalTeamSlot[];
  spawnPos: Vec3[];
  spawnHeading: number;
  randomCarModel: number;
  randomPedModel: number;
  randomSeed: number;
  timerOnScreen: boolean;
  breakConvoy: boolean;
  frameCounter: number;
  timeBonusDivider: number;
  wantedMultiplier: number;
  gameTimeFlag: boolean;
  gameTimerStart: number;
  copcarTimer: number;
  inCarNiceTimer: number;
  missionEndButton: number;
  cancelled: boolean;
  playersCopCar: Car | null;
  stolenCarTemp: Car | null;
}

const COPCAR_WEAPON_MODELS: number[] = [COLT45, TEC9, RUGER, CHROMEGUN, MACHETE, BAT];

const COPCAR_CAR_MODELS: number[] = [
  // Bikes (0..3)
  PCJ600, FAGGIO, FREEWAY, SANCHEZ,
  // 2-door (4..25)
  COMET, STINGER, INFERNUS, CHEETAH, BANSHEE, PHEONIX, BFINJECT, IDAHO,
  LINERUN, MANANA, PONY, MULE, BOBCAT, ESPERANT, MRWHOOP, STALLION,
  YANKEE, SABRE, BURRITO, WALTON, HERMES, RUMPO,
  // 4-door (26..36)
  SENTINEL, MOONBEAM, WASHING, LANDSTAL, PEREN, ADMIRAL, GLENDALE,
  OCEANIC, GREENWOO, REGINA, SENTXS,
];

const COPCAR_THREATS: number[] = [
  1,        // THREAT_PLAYER1
  2,        // THREAT_PLAYER2
  4,        // THREAT_PLAYER3
  8,        // THREAT_PLAYER4
  16,       // THREAT_CIVMALE
  32,       // THREAT_CIVFEMALE
  64,       // THREAT_COP
  128,      // THREAT_GANG_CUBAN
  256,      // THREAT_GANG_HAITIAN
  512,      // THREAT_GANG_STREET
  1024,     // THREAT_GANG_DIAZ
  2048,     // THREAT_GANG_SECURITY
  4096,     // THREAT_GANG_BIKER
  8192,     // THREAT_GANG_PLAYER
  16384,    // THREAT_GANG_GOLFER
  65536,    // THREAT_EMERGENCY
  131072,   // THREAT_PROSTITUTE
  262144,   // THREAT_CRIMINAL
  524288,   // THREAT_SPECIAL
  1048576,  // THREAT_GUN
  2097152,  // THREAT_COP_CAR
  4194304,  // THREAT_FAST_CAR
  16777216, // THREAT_FIREMAN
];

const COPCAR_ZONES: ZoneEntry[] = [
  { zone: "VICE_C", key: "VICE_C" },
  { zone: "BEACH1", key: "BEACH1" },
  { zone: "BEACH2", key: "BEACH2" },
  { zone: "BEACH3", key: "BEACH3" },
  { zone: "GOLFC", key: "GOLFC" },
  { zone: "STARI", key: "STARI" },
  { zone: "DOCKS", key: "DOCKS" },
  { zone: "HAVANA", key: "HAVANA" },
  { zone: "HAITI", key: "HAITI" },
  { zone: "PORNI", key: "PORNI" },
  { zone: "DTOWN", key: "DTOWN" },
  { zone: "A_PORT", key: "A_PORT" },
];

const COPCAR_BLOCKED_RECTS: Rect2D[] = [
  { minX: -1905.785, maxX: -1105.785, minY: 745.678, maxY: 1773.513 }, // Stadium
  { minX: -265.018, maxX: 170.188, minY: -275.942, maxY: 1689.059 },   // Golf course & Porn Island
  { minX: 164.191, maxX: 259.713, minY: -187.926, maxY: 631.97 },      // More golf course
  { minX: -731.729, maxX: -263.334, minY: -4.399, maxY: 62.853 },      // Golf course bridge
  { minX: -180.88, maxX: 64.112, minY: -499.183, maxY: -417.519 },     // Starfish Island bridge
  { minX: -762.855, maxX: -172.566, minY: -667.099, maxY: -224.382 },  // Starfish Island
];

const MAINLAND_LOCKED_RECTS: Rect2D[] = [
  { minX: -2327.212, maxX: -261.402, minY: -2027.821, maxY: 1894.426 },
  { minX: -265.018, maxX: 170.188, minY: -275.942, maxY: 1689.059 },
  { minX: -265.657, maxX: 36.828, minY: -729.217, maxY: -275.488 },
  { minX: 164.191, maxX: 259.713, minY: -187.926, maxY: 631.97 },
];

let copcarState: CopcarState | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

function createTeamSlot(index: number): CriminalTeamSlot {
  return {
    index,
    leader: null,
    leaderDead: false,
    teamDead: false,
    blip: null,
    car: null,
    thugs: [
      { ped: null, dead: false },
      { ped: null, dead: false },
      { ped: null, dead: false },
    ],
    inCarFlag: 0,
    actionTimer: 0,
    stuckFlag: 0,
    stuckTimerStart: 0,
    stuckPos: { x: 0.0, y: 0.0, z: 0.0 },
    carSpeed: 0.0,
  };
}

function createInitialState(): CopcarState {
  return {
    teams: [createTeamSlot(0), createTeamSlot(1), createTeamSlot(2)],
    spawnPos: [
      { x: 0.0, y: 0.0, z: 10.0 },
      { x: 0.0, y: 0.0, z: 10.0 },
      { x: 0.0, y: 0.0, z: 10.0 },
    ],
    spawnHeading: 0.0,
    randomCarModel: 0,
    randomPedModel: 0,
    randomSeed: 0,
    timerOnScreen: false,
    breakConvoy: false,
    frameCounter: 0,
    timeBonusDivider: 4.0,
    wantedMultiplier: 1.0,
    gameTimeFlag: false,
    gameTimerStart: 0,
    copcarTimer: 0,
    inCarNiceTimer: 0,
    missionEndButton: 0,
    cancelled: false,
    playersCopCar: null,
    stolenCarTemp: null,
  };
}

function isInAnyRect(x: number, y: number, rects: Rect2D[]): boolean {
  let i = 0;

  for (i = 0; i < rects.length; i++) {
    if (x > rects[i].minX && x < rects[i].maxX && y > rects[i].minY && y < rects[i].maxY) {
      return true;
    }
  }
  return false;
}

function isPlayerInPoliceVehicle(): boolean {
  return $.scplayer.isInAnyPoliceVehicle() || $.player1.isInModel(HUNTER) || $.player1.isInModel(FBICAR);
}

function checkCancelOrOutOfCar(state: CopcarState): boolean {
  let gameTimePresent = 0, diff = 0, timerInSecs = 0, controlMode = 0;
  let cancelBtn = Button.RightShock;

  if ($.cop_time_limit !== -100 && $.cop_time_limit < 1) {
    state.cancelled = true;
    Text.PrintNow("C_TIME", 3000, 1);
    return true;
  }

  if (!isPlayerInPoliceVehicle()) {
    Hud.FreezeTimer(false);
    if (!state.gameTimeFlag) {
      state.gameTimerStart = Clock.GetGameTimer();
      state.copcarTimer = $.cop_time_limit > 60000 ? 60000 : $.cop_time_limit;
      state.gameTimeFlag = true;
    }
    gameTimePresent = Clock.GetGameTimer();
    diff = gameTimePresent - state.gameTimerStart;
    state.copcarTimer -= diff;
    state.gameTimerStart = gameTimePresent;
    timerInSecs = Math.floor(state.copcarTimer / 1000);
    if (timerInSecs < 1) {
      timerInSecs = 0;
      if (state.inCarNiceTimer < gameTimePresent) {
        Text.PrintNow("C_TIME", 3000, 1);
        state.cancelled = true;
        return true;
      }
    } else {
      state.inCarNiceTimer = gameTimePresent + 1000;
    }
    Text.PrintWithNumberNow("COPCART", timerInSecs, 200, 1);
  }

  controlMode = Pad.GetControllerMode();
  cancelBtn = controlMode === 3 ? Button.Square : Button.RightShock;

  if (isPlayerInPoliceVehicle()) {
    state.playersCopCar = $.player1.storeCarIsInNoSave();
    state.playersCopCar.setCanBurstTires(false);
    if (Pad.IsButtonPressed(PadId.Pad1, cancelBtn)) {
      if (state.missionEndButton === 1) {
        state.missionEndButton = 2;
      }
    } else if (state.missionEndButton === 0) {
      state.missionEndButton = 1;
    }
    state.gameTimeFlag = false;
  }

  if (state.missionEndButton === 2 && !Pad.IsButtonPressed(PadId.Pad1, cancelBtn)) {
    Text.PrintNow("C_CANC", 3000, 1);
    state.cancelled = true;
    return true;
  }

  return false;
}

function setupPedThreatsAndWeapon(ped: Char, level: number): void {
  let i = 0, maxRoll = 2, roll = 0, meleeRoll = 0;

  ped.setIsChrisCriminal(true);
  ped.setRunning(true);
  ped.setOnlyDamagedByPlayer(true);
  ped.clearThreatSearch();
  ped.setPersonality(PedStat.ToughGuy);

  for (i = 0; i < COPCAR_THREATS.length; i++) {
    ped.setThreatSearch(COPCAR_THREATS[i]);
  }
  ped.setHeedThreats(true);

  if (level > 7) {
    maxRoll = 6;
  } else if (level > 5) {
    maxRoll = 5;
  } else if (level > 3) {
    maxRoll = 4;
  } else if (level > 1) {
    maxRoll = 3;
  }

  roll = Math.RandomIntInRange(0, maxRoll);
  if (roll === 0) {
    meleeRoll = Math.RandomIntInRange(10, 13);
    if (meleeRoll === 10) {
      ped.giveWeapon(WeaponType.Machete, 9999);
    } else if (meleeRoll === 11) {
      ped.giveWeapon(WeaponType.BaseballBat, 9999);
    }
  } else if (roll === 1) {
    ped.giveWeapon(WeaponType.Pistol, 9999);
  } else if (roll === 2) {
    ped.giveWeapon(WeaponType.Tec9, 9999);
  } else if (roll === 3) {
    ped.giveWeapon(WeaponType.Ruger, 9999);
  } else if (roll === 4 || roll === 5) {
    ped.giveWeapon(WeaponType.Shotgun, 9999);
  }
}

function announceCriminalZone(leader: Char): void {
  let i = 0;

  if (Char.IsDead(leader)) {
    return;
  }
  for (i = 0; i < COPCAR_ZONES.length; i++) {
    if (leader.isInZone(COPCAR_ZONES[i].zone)) {
      Text.PrintStringInStringNow("C_BREIF", COPCAR_ZONES[i].key, 5000, 1);
    }
  }
}

function resetTeamsForLevel(state: CopcarState): void {
  let i = 0, j = 0;
  let team: CriminalTeamSlot;

  state.breakConvoy = false;
  state.frameCounter = 0;
  for (i = 0; i < state.teams.length; i++) {
    team = state.teams[i];
    team.leader = null;
    team.leaderDead = false;
    team.teamDead = false;
    team.blip = removeBlipSafe(team.blip);
    team.car = null;
    team.inCarFlag = 0;
    team.actionTimer = 0;
    team.stuckFlag = 0;
    team.stuckTimerStart = 0;
    team.stuckPos = { x: 0.0, y: 0.0, z: 0.0 };
    team.carSpeed = 0.0;
    for (j = 0; j < team.thugs.length; j++) {
      team.thugs[j].ped = null;
      team.thugs[j].dead = false;
    }
  }
}

function requestLevelModels(state: CopcarState): void {
  let minIdx = 0, idx = 0;

  minIdx = $.copcar_level > 1 ? 26 : 0;
  idx = Math.RandomIntInRange(minIdx, COPCAR_CAR_MODELS.length);
  state.randomCarModel = COPCAR_CAR_MODELS[idx];
  state.randomPedModel = Math.RandomIntInRange(9, 95);

  Streaming.RequestModel(state.randomCarModel);
  Streaming.RequestModel(state.randomPedModel);
}

async function findSpawnCoords(state: CopcarState): Promise<boolean> {
  let playerPos: Vec3 = { x: 0.0, y: 0.0, z: 0.0 };
  let candX = 0.0, candY = 0.0, candZ = 10.0, dist = 0.0;
  let dx = 0.0, dy = 0.0, len = 0.0, scale = 0.0;
  let roadLen = 0.0;
  let nodeRes: { nodeX: number; nodeY: number; nodeZ: number; angle: number };
  let roadRes: {
    node1X: number; node1Y: number; node1Z: number;
    node2X: number; node2Y: number; node2Z: number;
    angle: number;
  };

  while (true) {
    if (checkCancelOrOutOfCar(state)) {
      return false;
    }

    playerPos = $.player1.getCoordinates();
    if ($.flag_baron_mission2_passed !== 0 && $.player1.isInArea2D(-1802.615, -1518.473, -270.134, 1591.896, false)) {
      candX = Math.RandomFloatInRange(-1802.615, -270.134);
      candY = Math.RandomFloatInRange(-1518.473, 1591.896);
    } else {
      candX = Math.RandomFloatInRange(-247.43, 683.41);
      candY = Math.RandomFloatInRange(-1813.62, 1308.102);
    }
    candZ = 10.0;

    if ($.copcar_level < 4) {
      nodeRes = Path.GetClosestCarNodeWithHeading(candX, candY, candZ);
      state.spawnPos[0] = { x: nodeRes.nodeX, y: nodeRes.nodeY, z: nodeRes.nodeZ + 0.5 };
      state.spawnHeading = nodeRes.angle;
    } else {
      roadLen = $.copcar_level < 8 ? 8.0 : 13.0;
      roadRes = Path.GetClosestStraightRoad(candX, candY, candZ, roadLen, 500.0);
      if (roadRes.node1X === 0.0 && roadRes.node1Y === 0.0 && roadRes.node2X === 0.0 && roadRes.node2Y === 0.0) {
        await asyncWait(0);
        continue;
      }
      dx = roadRes.node2X - roadRes.node1X;
      dy = roadRes.node2Y - roadRes.node1Y;
      len = Math.sqrt(dx * dx + dy * dy);
      if (len < 0.001) {
        await asyncWait(0);
        continue;
      }
      scale = roadLen / len;
      state.spawnPos[2] = {
        x: roadRes.node1X + dx * scale,
        y: roadRes.node1Y + dy * scale,
        z: roadRes.node1Z + 0.5,
      };
      scale = 2.0 / len;
      state.spawnPos[0] = {
        x: roadRes.node1X + dx * scale,
        y: roadRes.node1Y + dy * scale,
        z: roadRes.node1Z + 0.5,
      };
      if ($.copcar_level < 8) {
        state.spawnPos[1] = state.spawnPos[2];
      } else {
        state.spawnPos[1] = {
          x: (state.spawnPos[0].x - state.spawnPos[2].x) / 2.0 + state.spawnPos[2].x,
          y: (state.spawnPos[0].y - state.spawnPos[2].y) / 2.0 + state.spawnPos[2].y,
          z: (state.spawnPos[0].z - state.spawnPos[2].z) / 2.0 + state.spawnPos[2].z,
        };
      }
      state.spawnHeading = roadRes.angle;
    }

    if (state.spawnPos[0].z < 7.0) {
      await asyncWait(0);
      continue;
    }

    dist = Math.GetDistanceBetweenCoords2D(playerPos.x, playerPos.y, state.spawnPos[0].x, state.spawnPos[0].y);
    if (dist < 150.0 || dist > 600.0) {
      await asyncWait(0);
      continue;
    }

    if (isInAnyRect(state.spawnPos[0].x, state.spawnPos[0].y, COPCAR_BLOCKED_RECTS)) {
      await asyncWait(0);
      continue;
    }

    if ($.flag_baron_mission2_passed === 0 && isInAnyRect(state.spawnPos[0].x, state.spawnPos[0].y, MAINLAND_LOCKED_RECTS)) {
      await asyncWait(0);
      continue;
    }

    return true;
  }
}

async function spawnTeam(state: CopcarState, teamIdx: number, thugCount: number): Promise<boolean> {
  let team: CriminalTeamSlot = state.teams[teamIdx];
  let pos: Vec3 = state.spawnPos[teamIdx];
  let car: Car, leader: Char, thug: Char;
  let j = 0;

  car = Car.Create(state.randomCarModel, pos.x, pos.y, pos.z);
  car.setHealth(800);
  car.setDrivingStyle(DrivingMode.AvoidCars);
  car.setRandomRouteSeed(state.randomSeed);
  car.markAsConvoyCar(true);
  car.setHeading(state.spawnHeading);
  car.setAvoidLevelTransitions(true);

  while (car.isWaitingForWorldCollision()) {
    await asyncWait(0);
    if (Car.IsDead(car) || checkCancelOrOutOfCar(state)) {
      car.markAsNoLongerNeeded();
      return false;
    }
  }

  leader = Char.CreateInsideCar(car, PedType.Gang9, state.randomPedModel);
  setupPedThreatsAndWeapon(leader, $.copcar_level);

  team.car = car;
  team.leader = leader;
  team.blip = Blip.AddForChar(leader);

  for (j = 0; j < 3; j++) {
    if (j < thugCount) {
      thug = Char.CreateAsPassenger(car, PedType.Gang9, state.randomPedModel, j);
      setupPedThreatsAndWeapon(thug, $.copcar_level);
      team.thugs[j].ped = thug;
      team.thugs[j].dead = false;
    } else {
      team.thugs[j].ped = null;
      team.thugs[j].dead = true;
    }
  }

  return true;
}

function getTeamActiveMaskAndThugs(level: number): { teamsActive: number; thugCounts: number[] } {
  let thugCounts: number[] = [0, 0, 0];
  let teamsActive = 1;

  if (level <= 3) {
    teamsActive = 1;
    thugCounts[0] = level;
  } else if (level <= 7) {
    teamsActive = 2;
    thugCounts[0] = 3;
    thugCounts[1] = level - 4;
  } else {
    teamsActive = 3;
    thugCounts[0] = 3;
    thugCounts[1] = 3;
    thugCounts[2] = Math.min(3, level - 8);
  }

  return { teamsActive, thugCounts };
}

function handleGroupBreaking(team: CriminalTeamSlot): void {
  let j = 0;
  let thug: Char | null = null;

  if (!team.leader || Char.IsDead(team.leader)) {
    return;
  }

  for (j = 0; j < team.thugs.length; j++) {
    thug = team.thugs[j].ped;
    if (!thug) {
      continue;
    }
    if (!Char.IsDead(thug)) {
      if (!thug.isInCharsGroup(team.leader)) {
        if (thug.locateAnyMeansChar2D(team.leader, 30.0, 30.0, false)) {
          thug.followChar(team.leader);
        } else {
          thug.setObjKillPlayerAnyMeans($.player1);
        }
      }
    } else {
      thug.markAsNoLongerNeeded();
    }
  }
}

function checkTeamCarStuck(state: CopcarState, team: CriminalTeamSlot, gameTime: number): void {
  let car: Car | null = team.car;
  let elapsed = 0;
  let pos: Vec3;
  let nodeRes: { nodeX: number; nodeY: number; nodeZ: number; angle: number };

  if (!car || Car.IsDead(car)) {
    return;
  }

  if (car.isUpsidedown() && car.isStopped()) {
    state.breakConvoy = true;
    if ($.player1.locateAnyMeansCar2D(car, 90.0, 90.0, false)) {
      car.setUpsidedownNotDamaged(false);
      team.stuckFlag = -9;
    } else if (!car.isOnScreen()) {
      pos = car.getCoordinates();
      nodeRes = Path.GetClosestCarNodeWithHeading(pos.x, pos.y, pos.z);
      if (!Camera.IsPointOnScreen(nodeRes.nodeX, nodeRes.nodeY, nodeRes.nodeZ, 4.0)) {
        car.setCoordinates(nodeRes.nodeX, nodeRes.nodeY, nodeRes.nodeZ);
        car.setHeading(nodeRes.angle);
      }
    }
  }

  if (car.locate3D(team.stuckPos.x, team.stuckPos.y, team.stuckPos.z, 4.0, 4.0, 4.0, false)) {
    if (team.stuckFlag === 0) {
      team.stuckTimerStart = gameTime;
      team.stuckFlag = 1;
    }
    elapsed = gameTime - team.stuckTimerStart;
    if (team.stuckFlag === 1 && elapsed > 8000) {
      if ($.player1.locateAnyMeansCar2D(car, 90.0, 90.0, false)) {
        car.setUpsidedownNotDamaged(false);
        team.stuckTimerStart = elapsed;
        team.stuckFlag = -9;
      } else if (!car.isOnScreen()) {
        pos = car.getCoordinates();
        nodeRes = Path.GetClosestCarNodeWithHeading(pos.x, pos.y, pos.z);
        if (!World.IsPointObscuredByAMissionEntity(nodeRes.nodeX, nodeRes.nodeY, nodeRes.nodeZ, 4.0, 4.0, 4.0)) {
          if (!Camera.IsPointOnScreen(nodeRes.nodeX, nodeRes.nodeY, nodeRes.nodeZ, 4.0)) {
            car.setCoordinates(nodeRes.nodeX, nodeRes.nodeY, nodeRes.nodeZ);
            car.setHeading(nodeRes.angle);
            team.stuckTimerStart = elapsed;
            team.stuckFlag = 0;
            state.breakConvoy = true;
          }
        }
      }
    }
  } else {
    team.stuckPos = car.getCoordinates();
    team.stuckFlag = 0;
  }
}

function slowCarIfClose(carToSlow: Car, targetCar: Car): number {
  let carPos: Vec3 = carToSlow.getCoordinates();
  let targetPos: Vec3 = targetCar.getCoordinates();
  let dx = carPos.x - targetPos.x;
  let dy = carPos.y - targetPos.y;
  let speed = Math.sqrt(dx * dx + dy * dy) + 3.0;

  if (speed > 100.0) {
    return 100.0;
  }
  if (speed < 0.0) {
    return 0.0;
  }
  return speed;
}

function stealACar(state: CopcarState, ped: Char): void {
  let pos: Vec3, nodeRes: { nodeX: number; nodeY: number; nodeZ: number; angle: number };
  let charNode: { nodeX: number; nodeY: number; nodeZ: number };
  let foundCar: Car | null = null;
  let followers = 0, maxPass = 0;

  if (Char.IsDead(ped)) {
    return;
  }
  pos = ped.getCoordinates();

  if ($.player1.locateAnyMeansChar2D(ped, 40.0, 40.0, false)) {
    if (state.stolenCarTemp) {
      state.stolenCarTemp.markAsNoLongerNeeded();
      state.stolenCarTemp = null;
    }
    foundCar = World.GetRandomCarOfTypeInArea(pos.x - 40.0, pos.y - 40.0, pos.x + 40.0, pos.y + 40.0, -1) as any;
    state.stolenCarTemp = foundCar;
    if (!foundCar || +foundCar === -1 || state.teams[0].car === foundCar) {
      ped.setObjKillPlayerOnFoot($.player1);
      return;
    }
    if (foundCar.isHealthGreater(400)) {
      followers = ped.getNumberOfFollowers();
      maxPass = foundCar.getMaximumNumberOfPassengers();
      if (followers <= maxPass) {
        foundCar.lockDoors(CarLock.Unlocked);
        foundCar.setCruiseSpeed(0.0);
        ped.setObjEnterCarAsDriver(foundCar);
        return;
      }
    }
    ped.setObjKillPlayerOnFoot($.player1);
    foundCar.markAsNoLongerNeeded();
    state.stolenCarTemp = null;
  } else {
    nodeRes = Path.GetClosestCarNodeWithHeading(pos.x, pos.y, pos.z);
    if (!Camera.IsPointOnScreen(nodeRes.nodeX, nodeRes.nodeY, nodeRes.nodeZ, 3.0)) {
      if (!World.IsPointObscuredByAMissionEntity(nodeRes.nodeX, nodeRes.nodeY, nodeRes.nodeZ, 3.0, 3.0, 2.0)) {
        if (Streaming.HasModelLoaded(state.randomCarModel)) {
          if (state.stolenCarTemp) {
            state.stolenCarTemp.markAsNoLongerNeeded();
          }
          state.stolenCarTemp = Car.Create(state.randomCarModel, nodeRes.nodeX, nodeRes.nodeY, nodeRes.nodeZ);
          state.stolenCarTemp.setHeading(nodeRes.angle);
          ped.setObjEnterCarAsDriver(state.stolenCarTemp);
        }
      } else if (ped.locateOnFoot3D(nodeRes.nodeX, nodeRes.nodeY, nodeRes.nodeZ, 3.0, 3.0, 2.0, false)) {
        charNode = Path.GetClosestCharNode(nodeRes.nodeX, nodeRes.nodeY, nodeRes.nodeZ);
        ped.setObjRunToCoord(charNode.nodeX, charNode.nodeY);
      }
    }
  }
}

function registerKill(): void {
  ++$.total_criminals_killed;
  Stat.RegisterCriminalCaught();
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
  if ($.total_criminals_killed === 1) {
    Hud.DisplayCounterWithString($.$id.total_criminals_killed, CounterDisplay.Number, "KILLS");
  }
}

function promoteThugToLeader(team: CriminalTeamSlot): void {
  let j = 0, k = 0;
  let candidate: Char | null = null, follower: Char | null = null;

  for (j = 0; j < team.thugs.length; j++) {
    candidate = team.thugs[j].ped;
    if (candidate && !Char.IsDead(candidate)) {
      team.leader = candidate;
      team.thugs[j].ped = null;
      team.leaderDead = false;
      team.thugs[j].dead = true;
      team.blip = Blip.AddForChar(candidate);
      for (k = j + 1; k < team.thugs.length; k++) {
        follower = team.thugs[k].ped;
        if (follower && !Char.IsDead(follower)) {
          follower.followChar(candidate);
          if (!follower.isInCharsGroup(candidate)) {
            follower.setObjKillPlayerAnyMeans($.player1);
          }
        }
      }
      return;
    } else if (candidate) {
      candidate.markAsNoLongerNeeded();
    }
  }

  team.teamDead = true;
}

function updateConvoyDriving(state: CopcarState, team: CriminalTeamSlot): void {
  let leadCar: Car | null = state.teams[0].car;
  let car: Car | null = team.car;
  let fwdX = 0.0, fwdY = 0.0, leadInFront = 0.0, selfInFront = 0.0;
  let carPos: Vec3, leadPos: Vec3;

  if (!car) {
    return;
  }

  if (team.index > 0 && !state.breakConvoy) {
    if (leadCar && !Car.IsDead(leadCar)) {
      team.carSpeed = slowCarIfClose(car, leadCar);
      carPos = car.getCoordinates();
      leadPos = leadCar.getCoordinates();

      fwdX = car.getForwardX();
      fwdY = car.getForwardY();
      leadInFront = fwdX * (carPos.x - leadPos.x) + fwdY * (carPos.y - leadPos.y);

      fwdX = leadCar.getForwardX();
      fwdY = leadCar.getForwardY();
      selfInFront = fwdX * (leadPos.x - carPos.x) + fwdY * (leadPos.y - carPos.y);

      if (leadInFront > 0.0 && selfInFront < 0.0) {
        team.carSpeed = 0.0;
      }
    } else {
      car.wanderRandomly();
      state.breakConvoy = true;
    }
  }

  if (team.carSpeed === 0.0) {
    car.setTempAction(TempAction.Wait, 17);
  } else {
    car.setCruiseSpeed(team.carSpeed);
  }
}

function updateCriminalTeam(state: CopcarState, team: CriminalTeamSlot, playerPos: Vec3, gameTime: number): void {
  let leader: Char | null = team.leader;
  let car: Car | null = team.car;
  let leaderPos: Vec3;
  let dx = 0.0, dy = 0.0, dist = 0.0;
  let j = 0, followers = 0;
  let nearDist = team.index === 0 ? 45.0 : 40.0;
  let closeDist = team.index === 0 ? 30.0 : 25.0;

  if (leader && !Char.IsDead(leader)) {
    if (leader.isSittingInAnyCar()) {
      if (car) {
        car.markAsNoLongerNeeded();
      }
      car = leader.storeCarIsInNoSave();
      team.car = car;

      if (team.inCarFlag === -1) {
        followers = leader.getNumberOfFollowers();
        team.actionTimer = followers > 0 ? gameTime + 2000 : gameTime;
        team.inCarFlag = 0;
      }

      if (team.inCarFlag === 0 && gameTime > team.actionTimer) {
        car.setCruiseSpeed(100.0);
        car.setDrivingStyle(DrivingMode.AvoidCars);
        if (team.index > 0) {
          if (!state.breakConvoy && state.teams[0].car && !Car.IsDead(state.teams[0].car)) {
            car.wanderRandomly();
          } else {
            state.breakConvoy = true;
            car.markAsConvoyCar(false);
            car.wanderRandomly();
          }
        } else {
          car.wanderRandomly();
        }
        team.stuckTimerStart = gameTime;
        team.inCarFlag = 1;
        team.stuckFlag = 0;
      }

      if (team.inCarFlag > 0) {
        if ($.player1.isInCar(car)) {
          leader.setObjKillPlayerOnFoot($.player1);
        }
        if (team.carSpeed > 0.0) {
          checkTeamCarStuck(state, team, gameTime);
        }
        if (team.stuckFlag === -9) {
          leader.setObjFleeCar(car);
          team.stuckFlag = 0;
        }
        if (!car.isHealthGreater(400)) {
          leader.setObjKillPlayerOnFoot($.player1);
        }
        if (!car.isHealthGreater(251)) {
          leader.setObjFleeCar(car);
          team.actionTimer = gameTime + 2000;
        } else {
          team.actionTimer = gameTime;
        }

        handleGroupBreaking(team);
        leaderPos = leader.getCoordinates();
        dx = playerPos.x - leaderPos.x;
        dy = playerPos.y - leaderPos.y;
        dist = Math.sqrt(dx * dx + dy * dy);
        team.carSpeed = dist > 0.001 ? 1000.0 / dist : 100.0;
        if (team.carSpeed > 100.0) {
          team.carSpeed = 100.0;
        } else if (team.carSpeed < 15.0) {
          team.carSpeed = 15.0;
        }
        updateConvoyDriving(state, team);
      }
    } else {
      team.inCarFlag = -1;
      handleGroupBreaking(team);
      if (gameTime > team.actionTimer) {
        if ($.player1.locateAnyMeansChar2D(leader, nearDist, nearDist, false)) {
          if (!$.player1.isInAnyCar() || $.player1.locateAnyMeansChar2D(leader, closeDist, closeDist, false)) {
            leader.setObjKillPlayerOnFoot($.player1);
          } else if (car && !Car.IsDead(car) && car.isHealthGreater(400) && leader.locateAnyMeansCar2D(car, 40.0, 40.0, false)) {
            leader.setObjEnterCarAsDriver(car);
          } else {
            stealACar(state, leader);
          }
        } else if (car && !Car.IsDead(car) && car.isHealthGreater(400) && leader.locateAnyMeansCar2D(car, 40.0, 40.0, false)) {
          leader.setObjEnterCarAsDriver(car);
        } else {
          stealACar(state, leader);
        }
      }
    }
  } else {
    team.blip = removeBlipSafe(team.blip);
    if (leader) {
      leader.markAsNoLongerNeeded();
    }
    if (!team.leaderDead) {
      registerKill();
      team.leaderDead = true;
    }
    promoteThugToLeader(team);
  }

  for (j = 0; j < team.thugs.length; j++) {
    if (team.thugs[j].ped && Char.IsDead(team.thugs[j].ped!) && !team.thugs[j].dead) {
      registerKill();
      team.thugs[j].dead = true;
    }
  }
}

function releaseTeamEntities(team: CriminalTeamSlot): void {
  let j = 0;

  if (team.car) {
    team.car.markAsNoLongerNeeded();
    team.car = null;
  }
  if (team.leader) {
    team.leader.markAsNoLongerNeeded();
    team.leader = null;
  }
  for (j = 0; j < team.thugs.length; j++) {
    if (team.thugs[j].ped) {
      team.thugs[j].ped!.markAsNoLongerNeeded();
      team.thugs[j].ped = null;
    }
  }
  team.blip = removeBlipSafe(team.blip);
}

async function handleLevelPassed(state: CopcarState, printLevel: number): Promise<boolean> {
  let i = 0, score = 0, health = 0;

  Stat.RegisterVigilanteLevel(printLevel);
  ++$.copcar_level;

  if (isPlayerInPoliceVehicle()) {
    state.playersCopCar = $.player1.storeCarIsInNoSave();
    state.playersCopCar.setCanBurstTires(false);
    health = state.playersCopCar.getHealth();
    state.playersCopCar.setHealth(health + 100);
  }

  for (i = 0; i < state.teams.length; i++) {
    releaseTeamEntities(state.teams[i]);
  }

  score = $.copcar_level * $.copcar_level * 50;
  Text.PrintWithNumberBig("C_PASS", score, 5000, TextStyle.MiddleSmallerHigher);
  $.player1.addScore(score);

  if ($.done_copcar_progress === 0 && $.copcar_level === 12) {
    Text.PrintHelp("C_COMP1");
    Stat.PlayerMadeProgress(1);
    $.player1.increaseMaxArmor(50);
    $.scplayer.addArmor(150);
    Stat.RegisterOddjobMissionPassed();
    $.done_copcar_progress = 1;
  }

  while (!isPlayerInPoliceVehicle()) {
    if (checkCancelOrOutOfCar(state)) {
      return false;
    }
    await asyncWait(0);
  }

  Hud.FreezeTimer(true);

  if ($.player1.isInAnyCar()) {
    state.playersCopCar = $.player1.storeCarIsInNoSave();
    state.playersCopCar.setCanBurstTires(false);
    health = state.playersCopCar.getHealth();
    state.playersCopCar.setHealth(health + 100);
  }

  if ($.copcar_level < 13) {
    state.wantedMultiplier -= 0.05;
    Game.SetWantedMultiplier(state.wantedMultiplier);
  }

  return true;
}

async function runCopcarMission(): Promise<void> {
  let state: CopcarState = createInitialState();
  let config: { teamsActive: number; thugCounts: number[] };
  let i = 0, gameTime = 0, timeBonus = 0, timeBonusSecs = 0, printLevel = 0;
  let dx = 0.0, dy = 0.0, dist = 0.0;
  let leaderPos: Vec3, playerPos: Vec3;
  let ok = false;

  copcarState = state;
  ONMISSION = 1;
  await asyncWait(0);

  if ($.done_copcar_progress === 0) {
    Stat.RegisterMissionGiven();
  }

  Text.LoadMissionText("COPCAR");
  $.copcar_level = 0;
  $.cop_time_limit = -100;
  $.total_criminals_killed = 0;

  await loadModels(...COPCAR_WEAPON_MODELS);

  Char.SetEnterCarRangeMultiplier(6.0);
  Char.SetThreatReactionRangeMultiplier(3.0);

  if ($.player1.isInAnyCar()) {
    state.playersCopCar = $.player1.storeCarIsInNoSave();
    state.playersCopCar.setCanBurstTires(false);
  }

  while (true) {
    resetTeamsForLevel(state);
    requestLevelModels(state);

    ok = await findSpawnCoords(state);
    if (!ok) {
      return FAIL("mission_failed");
    }

    state.randomSeed = Math.random();
    while (state.randomSeed === 0) {
      state.randomSeed = Math.random();
    }

    while (!Streaming.HasModelLoaded(state.randomCarModel) || !Streaming.HasModelLoaded(state.randomPedModel)) {
      await asyncWait(0);
      if (checkCancelOrOutOfCar(state)) {
        return FAIL("mission_failed");
      }
    }

    config = getTeamActiveMaskAndThugs($.copcar_level);
    for (i = 0; i < 3; i++) {
      if (i < config.teamsActive) {
        ok = await spawnTeam(state, i, config.thugCounts[i]);
        if (!ok) {
          return FAIL("mission_failed");
        }
      } else {
        state.teams[i].teamDead = true;
        state.teams[i].leaderDead = true;
        state.teams[i].thugs[0].dead = true;
        state.teams[i].thugs[1].dead = true;
        state.teams[i].thugs[2].dead = true;
      }
    }

    Streaming.MarkModelAsNoLongerNeeded(state.randomCarModel);
    Streaming.MarkModelAsNoLongerNeeded(state.randomPedModel);

    if (state.teams[0].leader) {
      announceCriminalZone(state.teams[0].leader);
      leaderPos = state.teams[0].leader.getCoordinates();
      Audio.PoliceRadioMessage(leaderPos.x, leaderPos.y, leaderPos.z);

      playerPos = $.player1.getCoordinates();
      dx = playerPos.x - leaderPos.x;
      dy = playerPos.y - leaderPos.y;
      dist = Math.sqrt(dx * dx + dy * dy);
      timeBonus = Math.floor((dist / state.timeBonusDivider) * 1000.0);
      if (timeBonus < 40000) {
        timeBonus = 40000;
      }
      $.cop_time_limit += timeBonus;
      timeBonusSecs = Math.floor(timeBonus / 1000);

      if (state.timerOnScreen) {
        Text.PrintWithNumberBig("A_TIME", timeBonusSecs, 4000, TextStyle.BlueMiddleSmaller);
      } else {
        if ($.cop_time_limit < 45000) {
          $.cop_time_limit = 45000;
        }
        $.cop_time_limit += 30000;
        Hud.DisplayTimer($.$id.cop_time_limit, TimerDirection.Down);
        state.timerOnScreen = true;
      }
    }

    gameTime = Clock.GetGameTimer();
    for (i = 0; i < 3; i++) {
      state.teams[i].actionTimer = gameTime;
    }

    if ($.copcar_level < 13) {
      state.timeBonusDivider -= 0.1;
    }
    Hud.FreezeTimer(false);

    printLevel = $.copcar_level + 1;
    Text.PrintWithNumberNow("CLEVEL", printLevel, 5000, 1);

    while (true) {
      await asyncWait(0);
      gameTime = Clock.GetGameTimer();
      playerPos = $.player1.getCoordinates();

      if (checkCancelOrOutOfCar(state)) {
        return FAIL("mission_failed");
      }

      if (state.teams[0].inCarFlag === -1 || state.teams[1].inCarFlag === -1 || state.teams[2].inCarFlag === -1) {
        state.breakConvoy = true;
      }

      state.frameCounter = (state.frameCounter + 1) % 3;
      if (!state.teams[state.frameCounter].teamDead) {
        updateCriminalTeam(state, state.teams[state.frameCounter], playerPos, gameTime);
      }

      if (state.teams[0].teamDead && state.teams[1].teamDead && state.teams[2].teamDead) {
        break;
      }
    }

    ok = await handleLevelPassed(state, printLevel);
    if (!ok) {
      return FAIL("mission_failed");
    }
  }
}

async function cleanupCopcar(): Promise<void> {
  let i = 0;

  ONMISSION = 0;

  if (copcarState) {
    for (i = 0; i < copcarState.teams.length; i++) {
      releaseTeamEntities(copcarState.teams[i]);
    }
    if (copcarState.stolenCarTemp) {
      copcarState.stolenCarTemp.markAsNoLongerNeeded();
      copcarState.stolenCarTemp = null;
    }
    if (copcarState.randomCarModel !== 0) {
      Streaming.MarkModelAsNoLongerNeeded(copcarState.randomCarModel);
    }
    if (copcarState.randomPedModel !== 0) {
      Streaming.MarkModelAsNoLongerNeeded(copcarState.randomPedModel);
    }
    copcarState = null;
  }

  Hud.ClearTimer($.$id.cop_time_limit);
  Hud.ClearCounter($.$id.total_criminals_killed);
  releaseModels(...COPCAR_WEAPON_MODELS);
  $.timer_mobile_start = Clock.GetGameTimer();
  Mission.Finish();
}

export default async function () {
  try {
    await runCopcarMission();
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/copcar.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
  } finally {
    await cleanupCopcar();
  }
}
