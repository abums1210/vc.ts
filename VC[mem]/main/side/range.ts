import {
  Button,
  CounterDisplay,
  Fade,
  MissionAudioSlot,
  PadId,
  ScriptSound,
  TimerDirection,
  WeaponType,
} from "../../../.config/vc.enums.mts";
import { Vec3, loadModels, releaseModels, waitForFade } from "../../core/index.mts";
import { $, FAIL, timed } from "../../utils";

interface TargetLaneSpec {
  spawn: Vec3;
  initialTravel: number;
  speed: number;
  points: number;
  retractDir: 1 | -1;
  retractLimit: number;
}

interface TargetLaneSlot {
  filled: boolean;
  dead: boolean;
  travelDir: number;
  spawnTimerStart: number;
  spawnTimerActive: boolean;
  frame: ScriptObject | null;
  parts: (ScriptObject | null)[];
  partsDead: boolean[];
  pos: Vec3;
}

interface RangeState {
  anchor: ScriptObject | null;
  movingSound: Sound | null;
  lanes: TargetLaneSlot[];
  savedWeaponType: number;
  savedWeaponAmmo: number;
  savedWeaponModel: number;
}

const RANGE_MODELS: number[] = [
  COLT45, tar_frame, tar_downleft, tar_downright, tar_top, tar_upleft, tar_upright, faketarget,
];
const TARGET_PART_MODELS: number[] = [tar_downleft, tar_downright, tar_top, tar_upleft, tar_upright];
const INTRO_LINES: string[] = ["BJM2_19", "BJM2_20", "BJM2_2", "BJM2_23"];
const EXIT_POS: Vec3 = { x: -667.8, y: 1210.0, z: 10.5 };

const TARGET_LANES: TargetLaneSpec[] = [
  { spawn: { x: -673.29, y: 1238.52, z: 11.50 }, initialTravel: 0, speed: 0.06, points: 1, retractDir: 1, retractLimit: 1239.0 },
  { spawn: { x: -676.11, y: 1227.00, z: 11.50 }, initialTravel: 1, speed: 0.04, points: 2, retractDir: -1, retractLimit: 1227.0 },
  { spawn: { x: -679.04, y: 1238.52, z: 11.50 }, initialTravel: 0, speed: 0.02, points: 3, retractDir: 1, retractLimit: 1239.0 },
];

let rangeState: RangeState | null = null;

function createEmptyLane(): TargetLaneSlot {
  return {
    filled: false,
    dead: false,
    travelDir: 0,
    spawnTimerStart: 0,
    spawnTimerActive: false,
    frame: null,
    parts: [null, null, null, null, null],
    partsDead: [false, false, false, false, false],
    pos: { x: 0.0, y: 0.0, z: 0.0 },
  };
}

function checkLeftRange(): void {
  if ($.player1.locateAnyMeans3D(EXIT_POS.x, EXIT_POS.y, EXIT_POS.z, 3.0, 3.0, 3.0, false)) {
    Text.PrintNow("BJM2_22", 5000, 1);
    FAIL("mission_failed");
  }
}

function isSkipPressed(): boolean {
  return Pad.IsButtonPressed(PadId.Pad1, Button.Cross) || Pad.IsButtonPressed(PadId.Pad1, Button.Start);
}

function deleteLaneObjects(lane: TargetLaneSlot): void {
  let i = 0;

  if (lane.frame) {
    lane.frame.delete();
    lane.frame = null;
  }
  for (i = 0; i < lane.parts.length; i++) {
    if (lane.parts[i]) {
      lane.parts[i]!.delete();
      lane.parts[i] = null;
    }
  }
}

function updateTargetLane(lane: TargetLaneSlot, spec: TargetLaneSpec, gameTime: number): void {
  let i = 0, allDead = true;
  let obj: ScriptObject;

  if (!lane.spawnTimerActive) {
    lane.spawnTimerStart = gameTime;
    lane.spawnTimerActive = true;
  }

  if (!lane.filled && gameTime - lane.spawnTimerStart >= 2000) {
    lane.frame = ScriptObject.Create(tar_frame, spec.spawn.x, spec.spawn.y, spec.spawn.z);
    lane.frame.setHeading(90.0);
    for (i = 0; i < TARGET_PART_MODELS.length; i++) {
      obj = ScriptObject.Create(TARGET_PART_MODELS[i], spec.spawn.x, spec.spawn.y, spec.spawn.z);
      obj.setHeading(90.0);
      lane.parts[i] = obj;
      lane.partsDead[i] = false;
    }
    lane.dead = false;
    lane.travelDir = spec.initialTravel;
    lane.pos = { ...spec.spawn };
    lane.filled = true;
  }

  if (!lane.filled || !lane.frame) {
    return;
  }

  if (!lane.dead) {
    if (!lane.frame.hasBeenDamaged()) {
      lane.pos = lane.frame.getCoordinates();
    }
    if (lane.travelDir === 0) {
      if (lane.pos.y <= 1228.70) {
        lane.travelDir = 1;
      } else {
        lane.pos.y -= timed(spec.speed);
      }
    } else if (lane.pos.y >= 1236.50) {
      lane.travelDir = 0;
    } else {
      lane.pos.y += timed(spec.speed);
    }
  } else if (!lane.frame.hasBeenDamaged()) {
    lane.pos = lane.frame.getCoordinates();
    if (
      (spec.retractDir > 0 && lane.pos.y >= spec.retractLimit) ||
      (spec.retractDir < 0 && lane.pos.y <= spec.retractLimit)
    ) {
      lane.frame.delete();
      lane.frame = null;
      lane.filled = false;
      lane.spawnTimerActive = false;
      return;
    }
    lane.pos.y += spec.retractDir * timed(0.06);
  }

  lane.frame.setCoordinates(lane.pos.x, lane.pos.y, lane.pos.z);

  if (!lane.dead) {
    for (i = 0; i < lane.parts.length; i++) {
      if (!lane.partsDead[i]) {
        obj = lane.parts[i]!;
        if (obj.hasBeenDamaged()) {
          obj.delete();
          lane.parts[i] = null;
          lane.partsDead[i] = true;
          $.bits_hit_bank2++;
        } else {
          obj.setCoordinates(lane.pos.x, lane.pos.y, lane.pos.z);
          allDead = false;
        }
      }
    }

    if (allDead) {
      $.targets_really_hit_round1_bank1++;
      $.counter_hits_scored_round1_bankjob2 += spec.points;
      $.player_score_bankjob2 += spec.points;
      lane.spawnTimerActive = false;
      lane.dead = true;
    }
  }
}

async function playRangeIntro(): Promise<void> {
  let i = 0;

  for (i = 0; i < INTRO_LINES.length; i++) {
    Text.PrintNow(INTRO_LINES[i], 8000, 1);
    TIMERA = 0;
    while (TIMERA < 5000) {
      await asyncWait(0);
      if (isSkipPressed()) {
        return;
      }
      checkLeftRange();
    }
  }
}

async function runRangeMission(): Promise<void> {
  let state: RangeState = {
    anchor: null,
    movingSound: null,
    lanes: [createEmptyLane(), createEmptyLane(), createEmptyLane()],
    savedWeaponType: 0,
    savedWeaponAmmo: 0,
    savedWeaponModel: 0,
  };
  let i = 0, gameTime = 0, roundAmmo = 0, ammoUsed = 0;
  let audioLoaded = 0;
  let roundDone = false, timedOut = false, timingOut = false;
  let slot4: { weaponType: number; weaponAmmo: number; weaponModel: number };

  rangeState = state;
  ONMISSION = 1;
  if ($.player_had_reload_award === 0) {
    Stat.RegisterMissionGiven();
  }

  $.score_to_beat_bankjob2 = 30;
  $.player_score_bankjob2 = 0;
  $.bits_hit_bank2 = 0;
  $.timer_round1_bankjob2 = 121000;
  $.counter_hits_scored_round1_bankjob2 = 0;

  await asyncWait(0);
  Text.LoadMissionText("BANKJ2");
  $.player1.shutUp(true);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, "BNK2_1" as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, "BNK2_2" as any);
  await loadModels(...RANGE_MODELS);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }

  state.anchor = ScriptObject.CreateNoOffset(faketarget, -668.42, 1231.65, 10.08);
  state.anchor.dontRemove();
  state.anchor.setHeading(90.0);

  slot4 = $.scplayer.getWeaponInSlot(4);
  state.savedWeaponType = slot4.weaponType;
  state.savedWeaponAmmo = slot4.weaponAmmo;
  state.savedWeaponModel = slot4.weaponModel;

  $.scplayer.attachToObject(state.anchor, 0.0, -2.0, 1.0, 0, 60.0, WeaponType.Pistol);
  $.scplayer.setCurrentWeapon(WeaponType.Unarmed);
  $.scplayer.setCurrentWeapon(WeaponType.Pistol);
  $.player1.setAmmo(WeaponType.Pistol, 100);

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    checkLeftRange();
  }

  $.player1.setControl(true);
  if (!isSkipPressed()) {
    await playRangeIntro();
  }

  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);

  Text.PrintNow("BNK2_1", 5000, 1);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    checkLeftRange();
  }
  Text.ClearThisPrint("BNK2_1");

  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow("BNK2_2", 5000, 1);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
    checkLeftRange();
  }
  Text.ClearThisPrint("BNK2_2");

  Hud.DisplayTimer($.$id.timer_round1_bankjob2, TimerDirection.Down);
  Hud.DisplayNthCounterWithString($.score_to_beat_bankjob2, CounterDisplay.Number, 2, "BJM2_18");
  Hud.DisplayNthCounterWithString($.player_score_bankjob2, CounterDisplay.Number, 1, "BJM2_15");

  TIMERA = 0;
  state.movingSound = Sound.AddContinuous(-679.403, 1232.564, 11.105, ScriptSound.SoundShootingRangeTargetMovingLoop);

  while (!roundDone) {
    await asyncWait(0);
    checkLeftRange();

    if (Pad.IsButtonPressed(PadId.Pad1, Button.Square)) {
      roundDone = true;
    }

    if (audioLoaded === 0) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, "BNK2_3" as any);
      audioLoaded = 1;
    } else if (audioLoaded === 1 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      audioLoaded = 2;
    }

    $.player1.clearWantedLevel();
    roundAmmo = $.player1.getAmmoInWeapon(WeaponType.Pistol);
    if ($.timer_round1_bankjob2 === 0 || roundAmmo === 0) {
      if (!timingOut) {
        TIMERA = 0;
        timingOut = true;
      } else if (TIMERA > 200) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
        Text.PrintNow("BNK2_3", 5000, 1);
        timedOut = true;
        roundDone = true;
      }
    }

    gameTime = Clock.GetGameTimer();
    for (i = 0; i < TARGET_LANES.length; i++) {
      updateTargetLane(state.lanes[i], TARGET_LANES[i], gameTime);
    }
  }

  state.movingSound.remove();
  state.movingSound = null;

  if (timedOut) {
    while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      await asyncWait(0);
      checkLeftRange();
    }
  }

  for (i = 0; i < INTRO_LINES.length; i++) {
    Text.ClearThisPrint(INTRO_LINES[i]);
  }
  Text.ClearThisPrint("BNK2_3");

  ammoUsed = 100 - roundAmmo;
  $.player1.setCurrentWeapon(WeaponType.Unarmed);
  Hud.ClearTimer($.$id.timer_round1_bankjob2);

  Text.PrintWithNumberBig("RANGE_1", $.counter_hits_scored_round1_bankjob2, 4000, 1);
  await asyncWait(4000);

  $.percentage_hits_bankjob2 = ammoUsed > 0 ? Math.floor(($.bits_hit_bank2 * 100) / ammoUsed) : 0;
  Text.PrintWithNumberBig("BJM2_3", $.percentage_hits_bankjob2, 4000, 1);
  await asyncWait(4000);
  Text.ClearThisBigPrint("BJM2_3");

  $.scplayer.detachFromCar();
  state.anchor.delete();
  state.anchor = null;
  $.player1.setControl(true);

  if ($.player_score_bankjob2 >= 45 && $.player_had_reload_award === 0) {
    Stat.PlayerMadeProgress(1);
    $.player1.setFastReload(true);
    Text.PrintNow("RELOAD", 5000, 1);
    $.player_had_reload_award = 1;
  }

  if ($.player_score_bankjob2 <= $.score_to_beat_bankjob2) {
    FAIL("mission_failed");
  }

  World.SetCarDensityMultiplier(1.0);
  Text.PrintWithNumberBig("M_PASS", 500, 5000, 1);
  $.player1.addScore(500);
  if ($.flag_passed_range === 0) {
    Stat.RegisterOddjobMissionPassed();
    $.flag_passed_range = 1;
  }
  Audio.PlayMissionPassedTune(1);
  $.player1.clearWantedLevel();
  Stat.RegisterHighestScore(0, $.player_score_bankjob2);
  Stat.RegisterHighestScore(1, $.percentage_hits_bankjob2);
}

async function cleanupRange(): Promise<void> {
  let i = 0;

  if (rangeState) {
    if (rangeState.movingSound) {
      rangeState.movingSound.remove();
      rangeState.movingSound = null;
    }
    for (i = 0; i < rangeState.lanes.length; i++) {
      deleteLaneObjects(rangeState.lanes[i]);
    }
    $.scplayer.detachFromCar();

    if (rangeState.savedWeaponAmmo > 0) {
      Streaming.RequestModel(rangeState.savedWeaponModel);
    }
    Streaming.LoadAllModelsNow();
    $.player1.giveWeapon(rangeState.savedWeaponType, rangeState.savedWeaponAmmo);
    Streaming.MarkModelAsNoLongerNeeded(rangeState.savedWeaponModel);

    if (rangeState.anchor) {
      rangeState.anchor.delete();
      rangeState.anchor = null;
    }
    rangeState = null;
  }

  ONMISSION = 0;
  $.flag_player_on_bank_2 = 0;
  $.player1.shutUp(false);
  Hud.ClearCounter($.$id.player_score_bankjob2);
  Hud.ClearCounter($.$id.score_to_beat_bankjob2);
  Hud.ClearTimer($.$id.timer_round1_bankjob2);
  releaseModels(...RANGE_MODELS);
  $.timer_mobile_start = Clock.GetGameTimer();
  Mission.Finish();
}

export default async function () {
  try {
    await runRangeMission();
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/range.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 5000, 1);
  } finally {
    await cleanupRange();
  }
}
