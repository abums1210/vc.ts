import '../utils/constants.mts';
import { type MissionDefinition, missions } from './missions.mts';
import { unwrapError, verbose } from '../utils';

verbose('[*] Mission Monitor started');

let missionTrackingActive = false;
const trackedChars = new Map<number, Char>();
const trackedCars = new Map<number, Car>();
const trackedObjects = new Map<number, ScriptObject>();
const trackedBlips = new Map<number, Blip>();
const trackedSpheres = new Map<number, Sphere>();
const trackedFires = new Map<number, ScriptFire>();

function wrapCreator<T>(cls: any, method: string, map: Map<number, T>) {
    const orig = cls?.[method];
    if (typeof orig !== 'function') return;
    cls[method] = function (...args: any[]) {
        const res = orig.apply(this, args);
        const h = Number(res);
        if (missionTrackingActive && h !== 0 && h !== -1 && !Number.isNaN(h)) {
            map.set(h, res);
        }
        return res;
    };
}

function wrapRelease<T>(cls: any, method: string, map: Map<number, T>) {
    const proto = cls?.prototype;
    const orig = proto?.[method];
    if (typeof orig !== 'function') return;
    proto[method] = function (...args: any[]) {
        map.delete(Number(this));
        return orig.apply(this, args);
    };
}

function installMissionCleanupTracker() {
    for (const m of ['Create', 'CreateInsideCar', 'CreateAsPassenger', 'CreateRandom', 'CreateRandomAsDriver', 'CreateRandomAsPassenger']) {
        wrapCreator(Char, m, trackedChars);
    }
    for (const m of ['delete', 'markAsNoLongerNeeded', 'dontRemove']) {
        wrapRelease(Char, m, trackedChars);
    }

    wrapCreator(Car, 'Create', trackedCars);
    for (const m of ['delete', 'markAsNoLongerNeeded']) {
        wrapRelease(Car, m, trackedCars);
    }

    for (const m of ['Create', 'CreateNoOffset']) {
        wrapCreator(ScriptObject, m, trackedObjects);
    }
    for (const m of ['delete', 'markAsNoLongerNeeded', 'dontRemove']) {
        wrapRelease(ScriptObject, m, trackedObjects);
    }

    for (const m of ['AddForCarOld', 'AddForCharOld', 'AddForCoordOld', 'AddForCar', 'AddForChar', 'AddForObject', 'AddForCoord', 'AddForPickup']) {
        wrapCreator(Blip, m, trackedBlips);
    }
    wrapRelease(Blip, 'remove', trackedBlips);

    wrapCreator(Sphere, 'Create', trackedSpheres);
    wrapRelease(Sphere, 'remove', trackedSpheres);

    for (const m of ['Create', 'CreateCarFire', 'CreateCharFire']) {
        wrapCreator(ScriptFire, m, trackedFires);
    }
    wrapRelease(ScriptFire, 'remove', trackedFires);
}

function releaseAll<T>(map: Map<number, T>, fn: (item: T) => void): number {
    let count = 0;
    for (const item of map.values()) {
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

function clearTrackedMaps() {
    trackedChars.clear();
    trackedCars.clear();
    trackedObjects.clear();
    trackedBlips.clear();
    trackedSpheres.clear();
    trackedFires.clear();
}

function cleanupMissionEntities() {
    missionTrackingActive = false;
    const total =
        releaseAll(trackedChars, (c) => c.markAsNoLongerNeeded()) +
        releaseAll(trackedCars, (c) => c.markAsNoLongerNeeded()) +
        releaseAll(trackedObjects, (o) => o.markAsNoLongerNeeded()) +
        releaseAll(trackedBlips, (b) => b.remove()) +
        releaseAll(trackedSpheres, (s) => s.remove()) +
        releaseAll(trackedFires, (f) => f.remove());
    if (total > 0) {
        verbose(`[~] Auto-cleaned ${total} mission entities`);
    }
}

installMissionCleanupTracker();

class DeatharrestBeenExecutedError extends Error {
    constructor() {
        super('Death or arrest detected');
        this.name = 'DeatharrestBeenExecutedError';
    }
}

(async function () {
    const p = new Player(0);
    const canStartMap = new Map<string, boolean>();
    const _asyncWait = globalThis.asyncWait;
    // @ts-expect-error override global asyncWait to detect death/arrest during waits
    asyncWait = async function (delay) {
        await _asyncWait(delay);
        if (ONMISSION && !p.isPlaying()) {
            throw new DeatharrestBeenExecutedError();
        }
    };

    while (true) {
        await _asyncWait(0);
        if (!ONMISSION && p.isPlaying() && p.canStartMission()) {
            for (const mission of missions) {
                const missionKey = mission.scriptPath;
                const canStart = await mission.canStart();

                if (!canStart) {
                    canStartMap.delete(missionKey);
                    continue;
                }

                if (mission.beforeMission) {
                    const isFirstTimeCanStart = !canStartMap.has(missionKey);
                    canStartMap.set(missionKey, true);

                    let beforeMissionResult = undefined;
                    try {
                        beforeMissionResult = await mission.beforeMission(isFirstTimeCanStart);
                    } catch (e) {
                        log(`[-] Error in beforeMission of mission ${getMissionName(mission)}: ${unwrapError(e)}`);
                    }

                    if (beforeMissionResult === false) {
                        log(`[~] Mission ${getMissionName(mission)} canceled by beforeMission`);
                        break;
                    }
                }

                await loadAndLaunchMission(mission);
                if (mission.afterMission) {
                    try {
                        await mission.afterMission();
                    } catch (e) {
                        log(`[-] Error in afterMission of mission ${getMissionName(mission)}: ${unwrapError(e)}`);
                    }
                }
                break;
            }
        }
    }
})();

async function loadAndLaunchMission(mission: MissionDefinition) {
    log(`[+] Starting mission "${mission.name}" from ${mission.scriptPath}`);
    clearTrackedMaps();
    missionTrackingActive = true;
    return (await import(mission.scriptPath))
        .default()
        .catch((e: Error) => {
            if (e instanceof DeatharrestBeenExecutedError) {
                log(`[-] Mission ${getMissionName(mission)} failed due to death or arrest`);
            } else {
                log(`[-] Unhandled error in mission ${getMissionName(mission)}: ${unwrapError(e)}`);
            }
        })
        .finally(() => {
            cleanupMissionEntities();
            log(`[-] Finished mission ${getMissionName(mission)}`);
        });
}

function getMissionName(mission: MissionDefinition) {
    return `'${mission.name}' from ${mission.scriptPath}`;
}
