import "../utils/constants.mts";
import { Fade, Interior, KeyCode } from "../../.config/vc.enums.mts";
import {
  didLastMissionFail,
  getMissionCheckpoint,
  loadModels,
  releaseModels,
  resetMissionCheckpoint,
  type Vec3,
} from "../core/index.mts";
import { type MissionDefinition, missions } from "./missions.mts";
import {
  type MissionLaunchRequest,
  type MissionSelectorHost,
  startMissionSelector,
} from "./missionSelector.mts";
import { $, unwrapError, verbose } from "../utils";

verbose("[*] Mission Monitor started");

interface RetryCheckpointOffer {
  mission: MissionDefinition;
  checkpoint: number;
  expiresAt: number;
  shown: boolean;
}

const KEY_R: KeyCode = 82 as KeyCode;
const RETRY_PROMPT_MS = 8000;

let missionTrackingActive = false;
let activeMissionName: string | null = null;
let pendingLaunch: MissionLaunchRequest | null = null;
let retryOffer: RetryCheckpointOffer | null = null;

const trackedChars = new Map<number, Char>();
const trackedCars = new Map<number, Car>();
const trackedObjects = new Map<number, ScriptObject>();
const trackedBlips = new Map<number, Blip>();
const trackedSpheres = new Map<number, Sphere>();
const trackedFires = new Map<number, ScriptFire>();

class DeatharrestBeenExecutedError extends Error {
  constructor() {
    super("Death or arrest detected");
    this.name = "DeatharrestBeenExecutedError";
  }
}

function wrapCreator<T>(cls: any, method: string, map: Map<number, T>): void {
  const orig = cls?.[method];

  if (typeof orig !== "function") {
    return;
  }
  cls[method] = function (...args: any[]) {
    const res = orig.apply(this, args);
    const h = Number(res);

    if (missionTrackingActive && h !== 0 && h !== -1 && !Number.isNaN(h)) {
      map.set(h, res);
    }
    return res;
  };
}

function wrapRelease<T>(cls: any, method: string, map: Map<number, T>): void {
  const proto = cls?.prototype;
  const orig = proto?.[method];

  if (typeof orig !== "function") {
    return;
  }
  proto[method] = function (...args: any[]) {
    map.delete(Number(this));
    return orig.apply(this, args);
  };
}

function releaseChar(c: Char): void {
  c.markAsNoLongerNeeded();
}

function releaseCar(c: Car): void {
  c.markAsNoLongerNeeded();
}

function releaseObject(o: ScriptObject): void {
  o.markAsNoLongerNeeded();
}

function releaseBlip(b: Blip): void {
  b.remove();
}

function releaseSphere(s: Sphere): void {
  s.remove();
}

function releaseFire(f: ScriptFire): void {
  f.remove();
}

function installMissionCleanupTracker(): void {
  const charCreators = [
    "Create",
    "CreateInsideCar",
    "CreateAsPassenger",
    "CreateRandom",
    "CreateRandomAsDriver",
    "CreateRandomAsPassenger",
  ];
  const charReleases = ["delete", "markAsNoLongerNeeded", "dontRemove"];
  const carReleases = ["delete", "markAsNoLongerNeeded"];
  const objCreators = ["Create", "CreateNoOffset"];
  const objReleases = ["delete", "markAsNoLongerNeeded", "dontRemove"];
  const blipCreators = [
    "AddForCarOld",
    "AddForCharOld",
    "AddForCoordOld",
    "AddForCar",
    "AddForChar",
    "AddForObject",
    "AddForCoord",
    "AddForPickup",
  ];
  const fireCreators = ["Create", "CreateCarFire", "CreateCharFire"];
  let m = "";

  for (m of charCreators) {
    wrapCreator(Char, m, trackedChars);
  }
  for (m of charReleases) {
    wrapRelease(Char, m, trackedChars);
  }

  wrapCreator(Car, "Create", trackedCars);
  for (m of carReleases) {
    wrapRelease(Car, m, trackedCars);
  }

  for (m of objCreators) {
    wrapCreator(ScriptObject, m, trackedObjects);
  }
  for (m of objReleases) {
    wrapRelease(ScriptObject, m, trackedObjects);
  }

  for (m of blipCreators) {
    wrapCreator(Blip, m, trackedBlips);
  }
  wrapRelease(Blip, "remove", trackedBlips);

  wrapCreator(Sphere, "Create", trackedSpheres);
  wrapRelease(Sphere, "remove", trackedSpheres);

  for (m of fireCreators) {
    wrapCreator(ScriptFire, m, trackedFires);
  }
  wrapRelease(ScriptFire, "remove", trackedFires);
}

function releaseAll<T>(map: Map<number, T>, fn: (item: T) => void): number {
  let count = 0;
  let item: T;

  for (item of map.values()) {
    try {
      fn(item);
      count++;
    } catch {
      // ignore already-deleted entities
    }
  }
  map.clear();
  return count;
}

function clearTrackedMaps(): void {
  trackedChars.clear();
  trackedCars.clear();
  trackedObjects.clear();
  trackedBlips.clear();
  trackedSpheres.clear();
  trackedFires.clear();
}

function cleanupMissionEntities(): void {
  let total = 0;

  missionTrackingActive = false;
  total =
    releaseAll(trackedChars, releaseChar) +
    releaseAll(trackedCars, releaseCar) +
    releaseAll(trackedObjects, releaseObject) +
    releaseAll(trackedBlips, releaseBlip) +
    releaseAll(trackedSpheres, releaseSphere) +
    releaseAll(trackedFires, releaseFire);

  if (total > 0) {
    verbose(`[~] Auto-cleaned ${total} mission entities`);
  }
}

function clearAllBigMessages(): void {
  let i = 0;
  let base = 0;

  for (i = 0; i < 24; i++) {
    base = i * 0x2c;
    Memory.WriteU32(0x00861010 + base, 0, false);
    Memory.WriteU32(0x00861038 + base, 0, false);
  }
}

function getMissionLabel(mission: MissionDefinition): string {
  return `'${mission.name}' from ${mission.scriptPath}`;
}

async function preparePlayerForMission(
  mission: MissionDefinition,
  rawWait: (ms: number) => Promise<void>
): Promise<void> {
  let pos: Vec3 = { x: 0.0, y: 0.0, z: 0.0 };
  let targetInterior: Interior = Interior.MainMap;
  let veh: Car | null = null;

  if (!mission.startSetup) {
    return;
  }

  pos = mission.startSetup.pos();
  targetInterior = mission.startSetup.interior ?? Interior.MainMap;

  $.player1.setControl(false);
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(300, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await rawWait(0);
  }

  Streaming.SetAreaVisible(targetInterior);
  Streaming.RequestCollision(pos.x, pos.y);
  Streaming.LoadScene(pos.x, pos.y, pos.z);

  if ($.player1.isInAnyCar()) {
    $.player1.warpFromCarToCoord(pos.x, pos.y, pos.z);
  } else {
    $.player1.setCoordinates(pos.x, pos.y, pos.z);
  }
  if (mission.startSetup.heading !== undefined) {
    $.player1.setHeading(mission.startSetup.heading);
  }

  if (mission.startSetup.vehicleModel !== undefined) {
    await loadModels(mission.startSetup.vehicleModel);
    World.ClearArea(pos.x, pos.y, pos.z, 5.0, true);
    veh = Car.Create(mission.startSetup.vehicleModel, pos.x, pos.y, pos.z);
    $.player1.warpIntoCar(veh);
    releaseModels(mission.startSetup.vehicleModel);
    veh.markAsNoLongerNeeded();
  }

  if (mission.scriptPath === "./story/finale.ts" && !$.player1.isScoreGreater(1000)) {
    $.player1.addScore(2000);
  }

  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  Camera.DoFade(300, Fade.In);
  while (Camera.GetFadingStatus()) {
    await rawWait(0);
  }
  $.player1.setControl(true);
}

async function loadAndLaunchMission(mission: MissionDefinition, checkpoint: number = 0): Promise<void> {
  let mod: { default: (checkpoint?: number) => Promise<void> };
  let diedOrArrested = false;
  let reachedCp = 0;

  log(`[+] Starting mission "${mission.name}" from ${mission.scriptPath}${checkpoint > 0 ? ` (checkpoint ${checkpoint})` : ""}`);
  clearTrackedMaps();
  resetMissionCheckpoint(checkpoint);
  activeMissionName = mission.name;
  missionTrackingActive = true;

  try {
    mod = await import(mission.scriptPath);
    await mod.default(checkpoint);
  } catch (e) {
    if (e instanceof DeatharrestBeenExecutedError) {
      diedOrArrested = true;
      log(`[-] Mission ${getMissionLabel(mission)} failed due to death or arrest`);
    } else {
      log(`[-] Unhandled error in mission ${getMissionLabel(mission)}: ${unwrapError(e)}`);
    }
  } finally {
    activeMissionName = null;
    cleanupMissionEntities();
    log(`[-] Finished mission ${getMissionLabel(mission)}`);
  }

  reachedCp = getMissionCheckpoint();
  if ((didLastMissionFail() || diedOrArrested) && reachedCp > 0 && mission.checkpoints && mission.checkpoints.length > reachedCp) {
    retryOffer = {
      mission,
      checkpoint: reachedCp,
      expiresAt: 0,
      shown: false,
    };
  } else {
    retryOffer = null;
  }
}

async function runMissionWithHooks(
  mission: MissionDefinition,
  isFirstTimeCanStart: boolean,
  runBeforeMission: boolean,
  checkpoint: number = 0
): Promise<boolean> {
  let beforeResult: void | boolean = undefined;

  if (runBeforeMission && mission.beforeMission) {
    try {
      beforeResult = await mission.beforeMission(isFirstTimeCanStart);
    } catch (e) {
      log(`[-] Error in beforeMission of mission ${getMissionLabel(mission)}: ${unwrapError(e)}`);
    }
    if (beforeResult === false) {
      log(`[~] Mission ${getMissionLabel(mission)} canceled by beforeMission`);
      return false;
    }
  }

  await loadAndLaunchMission(mission, checkpoint);

  if (mission.afterMission) {
    try {
      await mission.afterMission();
    } catch (e) {
      log(`[-] Error in afterMission of mission ${getMissionLabel(mission)}: ${unwrapError(e)}`);
    }
  }
  return true;
}

function createSelectorHost(): MissionSelectorHost {
  return {
    getActiveMissionName() {
      return activeMissionName;
    },
    queueMission(req: MissionLaunchRequest) {
      pendingLaunch = req;
    },
  };
}

installMissionCleanupTracker();

(async function () {
  const p = new Player(0);
  const canStartMap = new Map<string, boolean>();
  const _asyncWait = globalThis.asyncWait;
  let req: MissionLaunchRequest | null = null;
  let mission: MissionDefinition = missions[0];
  let missionKey = "";
  let canStart = false;
  let isFirstTimeCanStart = false;
  let cpLabel = "";
  let activeRetry: RetryCheckpointOffer | null = null;
  let retryPos: Vec3 = { x: 0.0, y: 0.0, z: 0.0 };

  // @ts-expect-error override global asyncWait to detect death/arrest during waits
  asyncWait = async function (delay) {
    await _asyncWait(delay);
    if (ONMISSION && !p.isPlaying()) {
      throw new DeatharrestBeenExecutedError();
    }
  };

  startMissionSelector(createSelectorHost(), _asyncWait);

  while (true) {
    await _asyncWait(0);

    if (!ONMISSION && p.isPlaying()) {
      if (pendingLaunch) {
        retryOffer = null;
        req = pendingLaunch;
        pendingLaunch = null;
        if (req.checkpoint === 0) {
          await preparePlayerForMission(req.mission, _asyncWait);
        }
        await runMissionWithHooks(req.mission, true, req.runBeforeMission, req.checkpoint);
        continue;
      }

      if (retryOffer && !Camera.GetFadingStatus()) {
        if (!retryOffer.shown) {
          retryOffer.shown = true;
          retryOffer.expiresAt = Clock.GetGameTimer() + RETRY_PROMPT_MS;
          cpLabel = retryOffer.mission.checkpoints![retryOffer.checkpoint];
          showTextBox(`~y~Mission Failed!~w~~n~Press ~g~R~w~ to retry from ~p~[${cpLabel}]~w~`);
        }
        if (Pad.IsKeyDown(KEY_R)) {
          activeRetry = retryOffer;
          retryOffer = null;
          clearAllBigMessages();
          Text.ClearPrints();
          Text.ClearHelp();
          Camera.SetFadingColor(0, 0, 0);
          Camera.DoFade(300, Fade.Out);
          while (Camera.GetFadingStatus()) {
            await _asyncWait(0);
          }
          retryPos = $.player1.getCoordinates();
          World.ClearArea(retryPos.x, retryPos.y, retryPos.z, 50.0, true);
          if (!Char.IsDead($.scplayer)) {
            $.scplayer.setHealth(100);
          }
          $.player1.clearWantedLevel();
          await runMissionWithHooks(activeRetry.mission, true, false, activeRetry.checkpoint);
          continue;
        }
        if (Clock.GetGameTimer() >= retryOffer.expiresAt) {
          retryOffer = null;
          Text.ClearHelp();
        }
      }

      if (p.canStartMission()) {
        for (mission of missions) {
          missionKey = mission.scriptPath;
          canStart = await mission.canStart();

          if (!canStart) {
            canStartMap.delete(missionKey);
            continue;
          }

          isFirstTimeCanStart = !canStartMap.has(missionKey);
          canStartMap.set(missionKey, true);
          await runMissionWithHooks(mission, isFirstTimeCanStart, true);
          break;
        }
      }
    }
  }
})();
