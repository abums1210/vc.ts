import {
  Button,
  CoronaType,
  FlareType,
  PadId,
  PickupType,
  ScriptSound,
  SwitchType,
  TextStyle,
  TimerDirection,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  loadModels,
  releaseModels,
  setFixedCamera,
  type Vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface DifficultyTier {
  timePenalty: number;
  weather?: WeatherType;
  reward: number;
}

const DIFFICULTY_TIERS: DifficultyTier[] = [
  { timePenalty: 0, weather: WeatherType.Sunny, reward: 5000 },
  { timePenalty: 5000, weather: WeatherType.ExtraSunny, reward: 6000 },
  { timePenalty: 10000, weather: WeatherType.Cloudy, reward: 7000 },
  { timePenalty: 15000, weather: WeatherType.Foggy, reward: 8000 },
  { timePenalty: 20000, weather: WeatherType.Rainy, reward: 9000 },
];
const MAX_TIER: DifficultyTier = { timePenalty: 30000, reward: 15000 };

const RAMP_COORDS: Vec3[] = [
  { x: -273.3, y: -1463.1, z: 5.5 },
  { x: -275.4, y: -1372.8, z: 5.5 },
  { x: -305.6, y: -1225.3, z: 5.5 },
];

const CHECKPOINTS: Vec3[] = [
  { x: -540.1, y: -1526.9, z: 8.0 },
  { x: -458.2, y: -1575.2, z: 8.0 },
  { x: -361.2, y: -1599.6, z: 8.0 },
  { x: -333.0, y: -1678.1, z: 8.0 },
  { x: -401.3, y: -1730.7, z: 8.0 },
  { x: -312.3, y: -1715.6, z: 8.0 },
  { x: -273.3, y: -1556.2, z: 8.0 },
  { x: -272.4, y: -1449.7, z: 13.0 },
  { x: -275.4, y: -1360.2, z: 13.0 },
  { x: -305.6, y: -1214.4, z: 13.0 },
  { x: -298.6, y: -1074.4, z: 8.0 },
  { x: -252.0, y: -939.9, z: 8.0 },
  { x: -85.0, y: -766.0, z: 8.0 },
  { x: 158.0, y: -634.0, z: 8.0 },
  { x: 279.0, y: -475.0, z: 8.0 },
  { x: 410.0, y: -269.0, z: 8.0 },
  { x: 392.0, y: 20.0, z: 8.0 },
  { x: 249.0, y: 100.0, z: 8.0 },
  { x: 194.0, y: -170.0, z: 8.0 },
  { x: 49.0, y: -150.0, z: 8.0 },
  { x: -64.0, y: -156.0, z: 8.0 },
  { x: -93.0, y: 67.0, z: 8.0 },
  { x: -70.0, y: 294.0, z: 8.0 },
  { x: 25.0, y: 394.0, z: 8.0 },
  { x: 196.0, y: 403.0, z: 8.0 },
  { x: 304.4, y: 540.6, z: 8.0 },
];

const BOATYARD_MODELS: number[] = [
  b_hse_pier,
  b_hse_ext,
  docks28,
  docksprops12,
  docks85,
  dk_dockroads04,
  b_hse_pierfence,
  b_hse_interior,
  dk_reef,
  boat_kb2,
];

let cokerunBigboat: Car | undefined;
let blipcoke1: Blip | undefined;
let cokeRamps: ScriptObject[] = [];
let cokePickup: Pickup | undefined;

/** Return the difficulty tier matching the current number of completed runs. */
function getTier(): DifficultyTier {
  if ($.flag_cokerun_passed < DIFFICULTY_TIERS.length) {
    return DIFFICULTY_TIERS[$.flag_cokerun_passed];
  }
  return MAX_TIER;
}

/** Draw the checkpoint corona for the current index. */
function drawCheckpointCorona(pt: Vec3, isFinal: boolean): void {
  if (isFinal) {
    Fx.DrawCorona(pt.x, pt.y, pt.z, 4.0, CoronaType.Hex, FlareType.None, 255, 0, 0);
  } else {
    Fx.DrawCorona(pt.x, pt.y, pt.z, 4.0, CoronaType.Hex, FlareType.None, 0, 200, 200);
  }
}

/** Initialize weather, timer, ramps, first package, and intro camera. */
async function playIntroCutscene(): Promise<void> {
  let tier: DifficultyTier, cokerunBoat: Car, i: number, ramp: ScriptObject, firstPt: Vec3;

  tier = getTier();
  await loadModels(marquis);

  firstPt = CHECKPOINTS[0];
  blipcoke1 = Blip.AddForCoord(firstPt.x, firstPt.y, firstPt.z);
  drawCheckpointCorona(firstPt, false);
  cokePickup = Pickup.Create(craigpackage, PickupType.Once, firstPt.x, firstPt.y, firstPt.z);

  Streaming.LoadScene(-569.272, -1503.455, 9.428);
  setFixedCamera({ x: -570.041, y: -1502.827, z: 9.547 }, { x: -569.272, y: -1503.455, z: 9.428 }, SwitchType.JumpCut);
  Camera.DoFade(1500, 1);

  $.countdown_boat = 151000 - tier.timePenalty;
  $.start_countdown_boat = $.countdown_boat;
  if (tier.weather !== undefined) {
    Weather.ForceNow(tier.weather);
  }

  cokerunBoat = $.scplayer.storeCarIsIn();
  if (!Car.IsDead(cokerunBoat)) {
    cokerunBoat.setHeading(250.0);
  }

  cokeRamps = [];
  for (i = 0; i < RAMP_COORDS.length; i++) {
    ramp = ScriptObject.Create(waterjumpx2, RAMP_COORDS[i].x, RAMP_COORDS[i].y, RAMP_COORDS[i].z);
    ramp.setCollision(true);
    cokeRamps.push(ramp);
  }

  Text.PrintNow('BOAT_P', 6000, TextStyle.Middle);
  TIMERA = 0;
  while (TIMERA <= 500) {
    await asyncWait(0);
    drawCheckpointCorona(firstPt, false);
  }

  TIMERA = 0;
  while (TIMERA <= 5500) {
    await asyncWait(0);
    drawCheckpointCorona(firstPt, false);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      break;
    }
  }

  $.player1.setControl(true);
  Camera.RestoreJumpcut();
}

/** Run the 26-checkpoint boat course before the timer expires. */
async function runCheckpointCourse(): Promise<void> {
  let idx: number, pt: Vec3, nextPt: Vec3, isFinal: boolean;

  Hud.DisplayTimer($.$id.countdown_boat, TimerDirection.Down);

  for (idx = 0; idx < CHECKPOINTS.length; idx++) {
    pt = CHECKPOINTS[idx];
    isFinal = idx === CHECKPOINTS.length - 1;

    if (idx > 0) {
      cokePickup = Pickup.Create(craigpackage, PickupType.Once, pt.x, pt.y, pt.z);
    }

    while (true) {
      await asyncWait(0);
      if ($.countdown_boat === 0) {
        Text.PrintNow('TAXI2', 5000, TextStyle.Middle);
        return FAIL('mission_failed');
      }
      drawCheckpointCorona(pt, isFinal);
      if ($.player1.locateInCar3D(pt.x, pt.y, pt.z, 5.0, 5.0, 3.0, false)) {
        break;
      }
    }

    blipcoke1?.remove();
    cokePickup?.remove();
    cokePickup = undefined;
    Sound.AddOneOffSound(pt.x, pt.y, pt.z, ScriptSound.SoundPartMissionComplete);

    if (idx === 23) {
      cokerunBigboat = Car.Create(marquis, 324.0, 604.0, 6.0);
      cokerunBigboat.setHeading(60.0);
    }

    if (!isFinal) {
      nextPt = CHECKPOINTS[idx + 1];
      blipcoke1 = Blip.AddForCoord(nextPt.x, nextPt.y, nextPt.z);
    } else if (cokerunBigboat && !Car.IsDead(cokerunBigboat)) {
      blipcoke1 = Blip.AddForCar(cokerunBigboat);
    }
  }

  Hud.ClearTimer($.$id.countdown_boat);
}

/** Play the Boatyard asset-acquired cutscene on the first completed run. */
async function playBoatyardAssetCutscene(): Promise<void> {
  if ($.flag_cokerun_passed !== 0) {
    return;
  }

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.boatyard_cash_pickup = Pickup.CreateProtection($.boatcashx, $.boatcashy, $.boatcashz, $.boatyard_revenue, $.boatyard_revenue);

  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1000, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Streaming.Switch(false);
  await loadModels(...BOATYARD_MODELS);
  Streaming.LoadAllModelsNow();
  Streaming.Switch(true);

  setFixedCamera({ x: -631.643, y: -1495.598, z: 26.104 }, { x: -632.270, y: -1495.064, z: 25.537 }, SwitchType.JumpCut);
  await asyncWait(500);
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1000, 1);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Audio.PlayMissionPassedTune(1);
  Text.PrintBig('BOAT_A2', 5000, TextStyle.BlueMiddleSmaller);
  await asyncWait(5000);

  setFixedCamera({ x: -636.797, y: -1497.307, z: 17.588 }, { x: -637.279, y: -1496.606, z: 17.062 }, SwitchType.JumpCut);
  Text.PrintWithNumberNow('BOAT_AS', $.boatyard_revenue, 6000, TextStyle.Middle);
  await asyncWait(6000);

  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(500, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  releaseModels(...BOATYARD_MODELS);
  Streaming.LoadScene(324.0, 604.0, 7.0);
  await asyncWait(500);
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(500, 1);

  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
}

/** Award tiered cash, fastest-time stat, and first-time oddjob progression. */
function awardMissionPassed(): void {
  let tier: DifficultyTier;

  tier = getTier();
  $.player1.clearWantedLevel();
  Text.PrintWithNumberBig('M_PASS', tier.reward, 5000, TextStyle.Middle);
  $.player1.addScore(tier.reward);

  if ($.flag_cokerun_passed === 0) {
    $.counter_60_percent++;
    Stat.PlayerMadeProgress(1);
    Stat.RegisterOddjobMissionPassed();
    $.boatyard_asset_acquired = 1;
  }

  $.start_countdown_boat -= $.countdown_boat;
  $.countdown_boat_seconds = $.start_countdown_boat / 1000;
  Stat.RegisterFastestTime(22, $.countdown_boat_seconds);
  $.flag_cokerun_passed++;
}

async function body(): Promise<void> {
  ONMISSION = 1;
  await asyncWait(0);
  if ($.boatyard_asset_acquired === 0) {
    Stat.RegisterMissionGiven();
  }

  await playIntroCutscene();
  await runCheckpointCourse();
  await playBoatyardAssetCutscene();
  awardMissionPassed();
}

function cleanup(): void {
  let i: number;

  Weather.Release();
  blipcoke1?.remove();
  for (i = 0; i < cokeRamps.length; i++) {
    cokeRamps[i]?.delete();
  }
  cokeRamps = [];
  cokePickup?.remove();
  releaseModels(marquis, ...BOATYARD_MODELS);
  cokerunBigboat?.markAsNoLongerNeeded();
  Hud.ClearTimer($.$id.countdown_boat);
  ONMISSION = 0;
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in assets/cokerun.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    Text.PrintBig('M_FAIL', 2000, TextStyle.Middle);
  } finally {
    cleanup();
  }
}
