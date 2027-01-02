import {
  Button,
  Fade,
  Interior,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  ScriptSound,
  SwitchType,
  TextStyle,
  TimerDirection,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Transform, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface Case1CopSpec {
  pos: Vec3;
  heading: number;
  duckMs: number;
}

const THREAT_PLAYER1 = 1;
const PATH_RUN = 1;

const HAIT1_MODELS = [SWAT, MP5LNG, 7 /* SNIPER */, NITESTICK];

const CASE1_POS: Vec3 = { x: -1162.82, y: -19.06, z: 16.14 };
const CASE2_POS: Vec3 = { x: -995.87, y: -32.49, z: 10.89 };
const CASE2_APPROACH: Vec3 = { x: -990.11, y: -34.5, z: 9.72 };
const CASE3_POS: Vec3 = { x: -914.55, y: 344.73, z: -100.0 };
const CASE3_APPROACH: Vec3 = { x: -913.827, y: 325.343, z: 10.249 };
const HIDEOUT_POS: Vec3 = { x: -957.891, y: 139.084, z: 8.26 };
const HIDEOUT_WALK_TARGET: Vec3 = { x: -962.708, y: 145.443, z: 8.23 };
const HIDEOUT_END_TRANSFORM: Transform = { x: -965.265, y: 142.855, z: 8.23, heading: 190.53 };

const CASE1_COP_SPECS: Case1CopSpec[] = [
  { pos: { x: -1154.48, y: -30.59, z: 19.08 }, heading: 12.22, duckMs: 800 },
  { pos: { x: -1160.49, y: -30.37, z: 19.08 }, heading: 12.22, duckMs: 2200 },
  { pos: { x: -1142.84, y: -6.34, z: 22.97 }, heading: 84.66, duckMs: 5000 },
  { pos: { x: -1143.56, y: -16.69, z: 22.9 }, heading: 84.66, duckMs: 5000 },
];

const HAIT1_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 2089, key: 'HAM1_A' },
  { time: 6844, key: 'HAM1_B' },
  { time: 9955, key: 'HAM1_C' },
  { time: 13943, key: 'HAM1_D' },
  { time: 16609, key: 'HAM1_E' },
  { time: 19208, key: 'HAM1_F' },
  { time: 21822, key: 'HAM1_G' },
  { time: 24520, key: 'HAM1_H' },
  { time: 26563, key: 'HAM1_I' },
  { time: 28200, key: 'HAM1_J' },
  { time: 32697, key: 'HAM1_K' },
  { time: 35049, key: 'HAM1_L' },
  { time: 39949, key: 'HAM1_M' },
  { time: 43624, key: 'HAM1_N' },
  { time: 47531, key: 'HAM1_O' },
  { time: 49412, key: 'HAM1_P' },
  { time: 53234, key: 'HAM1_Q' },
  { time: 57817, key: 'HAM1_R' },
  { time: 61451, key: 'HAM1_S' },
  { time: 64655, key: 'HAM1_T' },
  { time: 68336, key: 'HAM1_U' },
  { time: 74373, key: 'HAM1_V' },
];

function initHait1State(): void {
  $.case1_created_hait1 = 0;
  $.case1_collected_hait1 = 0;
  $.case1_x_hait1 = CASE1_POS.x;
  $.case1_y_hait1 = CASE1_POS.y;
  $.case1_z_hait1 = CASE1_POS.z;
  $.flag_cutscene_case1_done_hait1 = 0;

  $.cop1_x_case1_hait1 = CASE1_COP_SPECS[0].pos.x;
  $.cop1_y_case1_hait1 = CASE1_COP_SPECS[0].pos.y;
  $.cop1_z_case1_hait1 = CASE1_COP_SPECS[0].pos.z;
  $.cop1_case1_heading_hait1 = CASE1_COP_SPECS[0].heading;
  $.cop2_x_case1_hait1 = CASE1_COP_SPECS[1].pos.x;
  $.cop2_y_case1_hait1 = CASE1_COP_SPECS[1].pos.y;
  $.cop2_z_case1_hait1 = CASE1_COP_SPECS[1].pos.z;
  $.cop2_case1_heading_hait1 = CASE1_COP_SPECS[1].heading;
  $.cop3_x_case1_hait1 = CASE1_COP_SPECS[2].pos.x;
  $.cop3_y_case1_hait1 = CASE1_COP_SPECS[2].pos.y;
  $.cop3_z_case1_hait1 = CASE1_COP_SPECS[2].pos.z;
  $.cop3_case1_heading_hait1 = CASE1_COP_SPECS[2].heading;
  $.cop4_x_case1_hait1 = CASE1_COP_SPECS[3].pos.x;
  $.cop4_y_case1_hait1 = CASE1_COP_SPECS[3].pos.y;
  $.cop4_z_case1_hait1 = CASE1_COP_SPECS[3].pos.z;
  $.cop4_case1_heading_hait1 = CASE1_COP_SPECS[3].heading;

  $.case2_created_hait1 = 0;
  $.case2_collected_hait1 = 0;
  $.case2_x_hait1 = CASE2_POS.x;
  $.case2_y_hait1 = CASE2_POS.y;
  $.case2_z_hait1 = CASE2_POS.z;
  $.timer_case2_hait1 = 61000;
  $.flag_car1_do_stuff_hait1 = 0;
  $.flag_cops_got_away_hait1 = 0;
  $.case2_collected_again_hait1 = 0;
  $.case2_created_again_hait1 = 0;
  $.flag_case2_destroyed_hait1 = 0;

  $.flag_cop1_case2_dead_hait1 = 0;
  $.cop1_x_case2_hait1 = -966.67;
  $.cop1_y_case2_hait1 = -36.7;
  $.cop1_z_case2_hait1 = -100.0;
  $.cop1_case2_heading_hait1 = 90.0;
  $.cop1_case2_health_hait1 = 100;
  $.flag_cop1_case3_got_stash_hait1 = 0;

  $.flag_cop2_case2_dead_hait1 = 0;
  $.cop2_x_case2_hait1 = -969.82;
  $.cop2_y_case2_hait1 = -46.22;
  $.cop2_z_case2_hait1 = 9.91;
  $.cop2_case2_heading_hait1 = 0.0;
  $.cop2_case2_health_hait1 = 100;
  $.flag_cop2_case2_got_stash_hait1 = 0;
  $.flag_cop2_case2_in_car_hait1 = 0;

  $.flag_cop3_case2_dead_hait1 = 0;
  $.cop3_x_case2_hait1 = -968.1;
  $.cop3_y_case2_hait1 = -28.41;
  $.cop3_z_case2_hait1 = 9.94;
  $.cop3_case2_heading_hait1 = 0.0;
  $.cop3_case2_health_hait1 = 100;
  $.flag_cop3_case2_in_car_hait1 = 0;
  $.flag_cop3_case2_got_stash_hait1 = 0;

  $.case3_created_hait1 = 0;
  $.case3_collected_hait1 = 0;
  $.case3_x_hait1 = CASE3_POS.x;
  $.case3_y_hait1 = CASE3_POS.y;
  $.case3_z_hait1 = CASE3_POS.z;
  $.timer_case3_hait1 = 61000;
  $.flag_cop2_case3_in_car_hait1 = 0;
  $.flag_case3_destroyed_hait1 = 0;
  $.case3_created_again_hait1 = 0;
  $.case3_collected_again_hait1 = 0;

  $.flag_cop1_case3_dead_hait1 = 0;
  $.cop1_x_case3_hait1 = -904.85;
  $.cop1_y_case3_hait1 = 299.418;
  $.cop1_z_case3_hait1 = 10.26;
  $.cop1_case3_heading_hait1 = 0.0;
  $.cop1_case3_health_hait1 = 100;
  $.flag_cop1_case3_in_car_hait1 = 0;

  $.flag_cop2_case3_dead_hait1 = 0;
  $.cop2_x_case3_hait1 = -903.07;
  $.cop2_y_case3_hait1 = 299.196;
  $.cop2_z_case3_hait1 = 10.26;
  $.cop2_case3_heading_hait1 = 0.0;
  $.cop2_destin_x_case3_hait1 = CASE3_POS.x;
  $.cop2_destin_y_case3_hait1 = CASE3_POS.y;
  $.cop2_destin_z_case3_hait1 = 10.26;
  $.cop2_case3_health_hait1 = 100;

  $.counter_cases_collected_hait1 = 0;
  $.all_cases_recoverd_hait1 = 0;
  $.home_x_hait1 = HIDEOUT_POS.x;
  $.home_y_hait1 = HIDEOUT_POS.y;
  $.home_z_hait1 = HIDEOUT_POS.z;
  $.flag_home_blip_on_hait1 = 0;
  $.flag_go_for_case2_hait1 = 0;
  $.flag_cops_got_case2_hait1 = 0;
  $.police_created_case3_hait1 = 0;
  $.flag_guards_case2_act_hait1 = 0;
  $.flag_go_for_case3_hait1 = 0;
  $.flag_cops_got_case3_hait1 = 0;
  $.flag_guards_case3_act_hait1 = 0;

  $.player_x_hait1 = 0.0;
  $.player_y_hait1 = 0.0;
  $.player_z_hait1 = 0.0;
  $.flag_cop5_case1_dead_hait1 = 0;

  $.case2_x2_hait1 = CASE2_APPROACH.x;
  $.case2_y2_hait1 = CASE2_APPROACH.y;
  $.case2_z2_hait1 = CASE2_APPROACH.z;
  $.flag_cop2_case2_location_hait1 = 0;
  $.flag_cop3_case2_location_hait1 = 0;

  $.case3_x2_hait1 = CASE3_APPROACH.x;
  $.case3_y2_hait1 = CASE3_APPROACH.y;
  $.case3_z2_hait1 = CASE3_APPROACH.z;
  $.flag_cop1_case3_location_hait1 = 0;
  $.flag_cop2_case3_location_hait1 = 0;

  $.cop2_case2_follow_1sttime_hait1 = 0;
  $.cop3_case2_follow_1sttime_hait1 = 0;
  $.cop2_case3_follow_1sttime_hait1 = 0;
  $.cop3_case3_follow_1sttime_hait1 = 0;
  $.timer_cops_case2_act_hait1 = 0;
  $.timer_cops_case3_act_hait1 = 0;
}

async function playHait1Cutscene(): Promise<void> {
  let lineIdx;
  let line;

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'apoulet');
  Streaming.LoadSpecialModel(CUTOBJ01, 'htable');
  Streaming.LoadSpecialModel(CUTOBJ02, 'kettle');
  Streaming.LoadScene(-962.697, 149.793, 10.21);
  Streaming.SetAreaVisible(Interior.PoliceStation);
  World.SetExtraColors(13, false);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasModelLoaded(CUTOBJ01) ||
    !Streaming.HasModelLoaded(CUTOBJ02)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('hat_1');
  Cutscene.SetOffset(-962.799, 148.391, 8.355);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_apoulet = CutsceneObject.Create(SPECIAL02);
  $.cs_apoulet.setAnim('apoulet');
  $.cs_htable = CutsceneObject.Create(CUTOBJ01);
  $.cs_htable.setAnim('htable');
  $.cs_kettle = CutsceneObject.Create(CUTOBJ02);
  $.cs_kettle.setAnim('kettle');

  World.ClearArea(-962.53, 141.69, 8.25, 2.0, true);
  $.player1.setCoordinates(-962.53, 141.69, 8.25);
  $.player1.setHeading(183.42);

  Camera.DoFade(2000, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  for (lineIdx = 0; lineIdx < HAIT1_CUTSCENE_LINES.length; lineIdx++) {
    line = HAIT1_CUTSCENE_LINES[lineIdx];
    while ($.cs_time < line.time) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
  }

  while ($.cs_time < 77824) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }
  Text.ClearPrints();

  while ($.cs_time < 80912) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  Camera.DoFade(2000, Fade.Out);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.ClearExtraColors(false);
  Streaming.SetAreaVisible(Interior.MainMap);
  World.SwitchRubbish(true);
  Cutscene.Clear();
  Camera.SetBehindPlayer();

  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ02);
  Streaming.LoadScene(-962.53, 141.69, 8.25);
}

function createAmbushSwatCop(spec: Case1CopSpec): Char {
  let cop;

  World.ClearArea(spec.pos.x, spec.pos.y, spec.pos.z, 1.0, false);
  cop = Char.Create(PedType.CivMale, SWAT, spec.pos.x, spec.pos.y, spec.pos.z);
  cop.clearThreatSearch();
  cop.giveWeapon(WeaponType.Mp5, 30000);
  cop.turnToFacePlayer($.player1);
  cop.setWaitState(WaitState.PlayAnimDuck, spec.duckMs);
  cop.setObjAimGunAtChar($.scplayer);
  return cop;
}

async function runCase1AmbushCutscene(): Promise<void> {
  let coords;

  if ($.flag_cutscene_case1_done_hait1 !== 0) {
    return;
  }

  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.scplayer = $.player1.getChar();
  coords = $.player1.getCoordinates();
  $.player_x_hait1 = coords.x;
  $.player_y_hait1 = coords.y;
  $.player_z_hait1 = coords.z;

  $.cop1_case1_hait1 = createAmbushSwatCop(CASE1_COP_SPECS[0]);
  $.cop1_case1_hait1.setVisible(false);
  $.cop1_case1_hait1.setProofs(true, true, true, true, true);
  await asyncWait(500);

  Streaming.LoadScene($.cop1_x_case1_hait1, $.cop1_y_case1_hait1, $.cop1_z_case1_hait1);
  Camera.SetFixedPosition(-1153.551, -32.372, 21.675, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1153.833, -31.475, 21.334, SwitchType.JumpCut);

  $.cop5_case1_hait1 = Char.Create(PedType.Cop, SWAT, -1176.8, -22.2, 15.62);
  $.cop5_case1_hait1.clearThreatSearch();
  $.cop5_case1_hait1.giveWeapon(WeaponType.NightStick, 1);
  $.cop5_case1_hait1.turnToFacePlayer($.player1);

  if (!Char.IsDead($.cop1_case1_hait1)) {
    $.cop1_case1_hait1.setVisible(true);
    $.cop1_case1_hait1.setProofs(false, false, false, false, false);
  }

  $.scplayer.turnToFaceCoord(-1159.61, -31.04, 20.09);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  Text.PrintNow('HAT_1A', 5000, TextStyle.Middle);
  $.scplayer.setWaitState(WaitState.PlayanimHandsUp, 1000000);

  TIMERA = 0;
  while (TIMERA < 4000) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      break;
    }
    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      Text.ClearThisPrint('HAT_1A');
    }
  }

  $.cop2_case1_hait1 = createAmbushSwatCop(CASE1_COP_SPECS[1]);
  $.cop3_case1_hait1 = createAmbushSwatCop(CASE1_COP_SPECS[2]);
  $.cop4_case1_hait1 = createAmbushSwatCop(CASE1_COP_SPECS[3]);

  if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    Text.ClearThisPrint('HAT_1A');
  }
  $.player1.stopLooking();
  Hud.SwitchWidescreen(false);
  $.scplayer.setWaitState(WaitState.False, 1);
  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Camera.RestoreJumpcut();
  $.player1.alterWantedLevelNoDrop(2);
  Text.PrintNow('HAM1_4', 5000, TextStyle.Middle);
  $.flag_cutscene_case1_done_hait1 = 1;
}

function spawnCase2AndGuards(): void {
  World.ClearArea($.case2_x_hait1, $.case2_y_hait1, $.case2_z_hait1, 1.0, false);
  $.case2_hait1 = Pickup.Create(briefcase, PickupType.Once, $.case2_x_hait1, $.case2_y_hait1, $.case2_z_hait1);
  $.radar_blip_case2_hait1 = Blip.AddForPickup($.case2_hait1);
  Hud.DisplayTimer($.$id.timer_case2_hait1, TimerDirection.Down);

  World.ClearArea($.cop1_x_case2_hait1, $.cop1_y_case2_hait1, $.cop1_z_case2_hait1, 1.0, false);
  $.cop1_case2_hait1 = Char.Create(
    PedType.CivMale,
    SWAT,
    $.cop1_x_case2_hait1,
    $.cop1_y_case2_hait1,
    $.cop1_z_case2_hait1
  );
  $.cop1_case2_hait1.clearThreatSearch();
  $.cop1_case2_hait1.setPersonality(PedStat.ToughGuy);
  $.cop1_case2_hait1.setThreatSearch(THREAT_PLAYER1);
  $.cop1_case2_hait1.giveWeapon(WeaponType.Sniper, 30000);
  $.cop1_case2_hait1.setStayInSamePlace(true);
  $.cop1_case2_hait1.setObjKillPlayerOnFoot($.player1);

  World.ClearArea($.cop2_x_case2_hait1, $.cop2_y_case2_hait1, $.cop2_z_case2_hait1, 1.0, false);
  $.cop2_case2_hait1 = Char.Create(
    PedType.CivMale,
    SWAT,
    $.cop2_x_case2_hait1,
    $.cop2_y_case2_hait1,
    $.cop2_z_case2_hait1
  );
  $.cop2_case2_hait1.clearThreatSearch();
  $.cop2_case2_hait1.setPersonality(PedStat.ToughGuy);
  $.cop2_case2_hait1.giveWeapon(WeaponType.Mp5, 30000);
  $.cop2_case2_hait1.setThreatSearch(THREAT_PLAYER1);
  $.cop2_case2_hait1.setHeedThreats(true);
  $.cop2_case2_hait1.setHeading(90.0);

  World.ClearArea($.cop3_x_case2_hait1, $.cop3_y_case2_hait1, $.cop3_z_case2_hait1, 1.0, false);
  $.cop3_case2_hait1 = Char.Create(
    PedType.CivMale,
    SWAT,
    $.cop3_x_case2_hait1,
    $.cop3_y_case2_hait1,
    $.cop3_z_case2_hait1
  );
  $.cop3_case2_hait1.clearThreatSearch();
  $.cop3_case2_hait1.setPersonality(PedStat.ToughGuy);
  $.cop3_case2_hait1.giveWeapon(WeaponType.Mp5, 30000);
  $.cop3_case2_hait1.setThreatSearch(THREAT_PLAYER1);
  $.cop3_case2_hait1.setHeedThreats(true);
  $.cop3_case2_hait1.setHeading(90.0);

  $.case2_created_hait1 = 1;
}

function spawnCase3AndGuards(): void {
  if (!Char.IsDead($.cop1_case1_hait1)) {
    $.cop1_case1_hait1.markAsNoLongerNeeded();
  }
  if (!Char.IsDead($.cop2_case1_hait1)) {
    $.cop2_case1_hait1.markAsNoLongerNeeded();
  }

  World.ClearArea($.cop1_x_case3_hait1, $.cop1_y_case3_hait1, $.cop1_z_case3_hait1, 2.0, false);
  $.cop1_case3_hait1 = Char.Create(
    PedType.CivMale,
    SWAT,
    $.cop1_x_case3_hait1,
    $.cop1_y_case3_hait1,
    $.cop1_z_case3_hait1
  );
  $.cop1_case3_hait1.setHeading($.cop1_case3_heading_hait1);
  $.cop1_case3_hait1.clearThreatSearch();
  $.cop1_case3_hait1.setPersonality(PedStat.ToughGuy);
  $.cop1_case3_hait1.setThreatSearch(THREAT_PLAYER1);
  $.cop1_case3_hait1.giveWeapon(WeaponType.Mp5, 30000);
  $.cop1_case3_hait1.setHeedThreats(true);

  World.ClearArea($.cop2_x_case3_hait1, $.cop2_y_case3_hait1, $.cop2_z_case3_hait1, 2.0, false);
  $.cop2_case3_hait1 = Char.Create(
    PedType.CivMale,
    SWAT,
    $.cop2_x_case3_hait1,
    $.cop2_y_case3_hait1,
    $.cop2_z_case3_hait1
  );
  $.cop2_case3_hait1.clearThreatSearch();
  $.cop2_case3_hait1.setPersonality(PedStat.ToughGuy);
  $.cop2_case3_hait1.setThreatSearch(THREAT_PLAYER1);
  $.cop2_case3_hait1.giveWeapon(WeaponType.Mp5, 30000);
  $.cop2_case3_hait1.setHeedThreats(true);

  Char.SetThreatReactionRangeMultiplier(8.0);
  $.police_created_case3_hait1 = 1;
}

function updateFleeingStashCop(cop: Char, car: Car | undefined, inCarFlag: number): { car: Car | undefined; inCarFlag: number } {
  let nextCar, nextFlag;

  nextCar = car;
  nextFlag = inCarFlag;
  if (Char.IsDead(cop)) {
    return { car: nextCar, inCarFlag: nextFlag };
  }

  if (nextFlag === 0) {
    if (!cop.isInAnyCar()) {
      if (cop.isOnScreen()) {
        cop.setObjFleePlayerOnFootAlways($.player1);
      } else {
        cop.setRunning(true);
        cop.setObjStealAnyCar();
      }
    } else {
      cop.setObjNoObj();
      nextCar = cop.storeCarIsIn();
      StuckCarCheck.Add(nextCar, 0.5, 1000);
      nextCar.addUpsidedownCheck();
      nextCar.setCruiseSpeed(40.0);
      nextCar.setDrivingStyle(2);
      nextCar.wanderRandomly();
      nextFlag = 1;
    }
  } else {
    if (nextCar && !Car.IsDead(nextCar)) {
      if (nextCar.isStuckOnRoof() || StuckCarCheck.IsCarStuck(nextCar)) {
        cop.setObjLeaveCar(nextCar);
      }
    }
    if (!cop.isInAnyCar()) {
      if (nextCar && !Car.IsDead(nextCar)) {
        StuckCarCheck.Remove(nextCar);
        nextCar.removeUpsidedownCheck();
        nextCar.markAsNoLongerNeeded();
      }
      nextFlag = 0;
    }
  }

  return { car: nextCar, inCarFlag: nextFlag };
}

function updateAllFleeingCopsCase2(): void {
  let res;

  if ($.flag_cop2_case2_got_stash_hait1 === 1) {
    res = updateFleeingStashCop($.cop2_case2_hait1, $.car1_hait1, $.flag_cop2_case2_in_car_hait1);
    if (res.car) {
      $.car1_hait1 = res.car;
    }
    $.flag_cop2_case2_in_car_hait1 = res.inCarFlag;
  }
  if ($.flag_cop3_case2_got_stash_hait1 === 1) {
    res = updateFleeingStashCop($.cop3_case2_hait1, $.car2_hait1, $.flag_cop3_case2_in_car_hait1);
    if (res.car) {
      $.car2_hait1 = res.car;
    }
    $.flag_cop3_case2_in_car_hait1 = res.inCarFlag;
  }
}

function updateAllFleeingCopsCase3(): void {
  let res;

  if ($.flag_cop1_case3_got_stash_hait1 === 1) {
    res = updateFleeingStashCop($.cop1_case3_hait1, $.car3_hait1, $.flag_cop1_case3_in_car_hait1);
    if (res.car) {
      $.car3_hait1 = res.car;
    }
    $.flag_cop1_case3_in_car_hait1 = res.inCarFlag;
  }
  if ($.flag_cop2_case3_got_stash_hait1 === 1) {
    res = updateFleeingStashCop($.cop2_case3_hait1, $.car4_hait1, $.flag_cop2_case3_in_car_hait1);
    if (res.car) {
      $.car4_hait1 = res.car;
    }
    $.flag_cop2_case3_in_car_hait1 = res.inCarFlag;
  }
}

function handleDeadCase2Cop(cop: Char, blip: Blip, gotStash: number, inCar: number): void {
  let dropCoords;

  if ($.flag_cops_got_case2_hait1 === 1 && gotStash === 1) {
    if (inCar === 1) {
      $.flag_case2_destroyed_hait1 = 1;
    } else if (Char.DoesExist(cop)) {
      if ($.case2_created_again_hait1 === 0) {
        if (blip) {
          blip.remove();
        }
        dropCoords = World.GetDeadCharPickupCoords(cop);
        $.case2_x_hait1 = dropCoords.x;
        $.case2_y_hait1 = dropCoords.y;
        $.case2_z_hait1 = dropCoords.z;
        $.case2_hait1 = Pickup.Create(briefcase, PickupType.Once, $.case2_x_hait1, $.case2_y_hait1, $.case2_z_hait1);
        $.radar_blip2_case2_hait1 = Blip.AddForPickup($.case2_hait1);
        $.case2_created_again_hait1 = 1;
      }
    } else {
      $.flag_case2_destroyed_hait1 = 1;
    }
  }
  $.flag_go_for_case2_hait1 = 1;
  $.flag_guards_case2_act_hait1 = 1;
}

function handleDeadCase3Cop(cop: Char, blip: Blip, gotStash: number, inCar: number): void {
  let dropCoords;

  if ($.flag_cops_got_case3_hait1 === 1 && gotStash === 1) {
    if (inCar === 1) {
      $.flag_case3_destroyed_hait1 = 1;
    } else if (Char.DoesExist(cop)) {
      if ($.case3_created_again_hait1 === 0) {
        if (blip) {
          blip.remove();
        }
        dropCoords = World.GetDeadCharPickupCoords(cop);
        $.case3_x_hait1 = dropCoords.x;
        $.case3_y_hait1 = dropCoords.y;
        $.case3_z_hait1 = dropCoords.z;
        $.case3_hait1 = Pickup.Create(briefcase, PickupType.Once, $.case3_x_hait1, $.case3_y_hait1, $.case3_z_hait1);
        $.radar_blip2_case3_hait1 = Blip.AddForPickup($.case3_hait1);
        $.case3_created_again_hait1 = 1;
      }
    } else {
      $.flag_case3_destroyed_hait1 = 1;
    }
  }
  $.flag_guards_case3_act_hait1 = 1;
  $.flag_go_for_case3_hait1 = 1;
}

function advanceCopToCase2(
  cop: Char,
  locState: number,
  followFirstTime: number
): { locState: number; followFirstTime: number; stole: boolean } {
  let nextLoc, nextFollow, stole;

  nextLoc = locState;
  nextFollow = followFirstTime;
  stole = false;

  if (nextLoc === 0) {
    cop.setHeedThreats(false);
    cop.clearThreatSearch();
    cop.setObjNoObj();
    Text.PrintNow('HAM1_8', 5000, TextStyle.Middle);
    Hud.ClearTimer($.$id.timer_case2_hait1);
    nextLoc = 1;
  }

  if (nextLoc === 1) {
    if (!cop.isWanderPathClear($.case2_x2_hait1, $.case2_y2_hait1, $.case2_z2_hait1, 4.0)) {
      if (nextFollow === 0) {
        cop.followPath($.case2_x2_hait1, $.case2_y2_hait1, $.case2_z2_hait1, 0.1, PATH_RUN);
        nextFollow = 1;
      } else if ($.timer_cops_case2_act_hait1 === 2) {
        cop.followPath($.case2_x2_hait1, $.case2_y2_hait1, $.case2_z2_hait1, 0.1, PATH_RUN);
      }
      if (cop.locateOnFoot3D($.case2_x2_hait1, $.case2_y2_hait1, $.case2_z2_hait1, 2.5, 2.5, 2.5, false)) {
        nextLoc = 2;
      }
    } else {
      cop.setRunning(true);
      cop.setObjRunToCoord($.case2_x_hait1, $.case2_y_hait1);
      nextLoc = 3;
    }
  }

  if (nextLoc === 2) {
    cop.setRunning(true);
    cop.setObjRunToCoord($.case2_x_hait1, $.case2_y_hait1);
    nextLoc = 3;
  }

  if (!Char.IsDead(cop) && nextLoc === 3) {
    if (cop.locateOnFoot2D($.case2_x_hait1, $.case2_y_hait1, 1.5, 1.5, false)) {
      if ($.case2_collected_hait1 === 0) {
        $.radar_blip_case2_hait1.remove();
        Hud.ClearTimer($.$id.timer_case2_hait1);
        $.case2_hait1.remove();
        Text.PrintNow('HAM1_7', 5000, TextStyle.Middle);
        $.flag_cops_got_case2_hait1 = 1;
        stole = true;
      }
    }
  }

  return { locState: nextLoc, followFirstTime: nextFollow, stole };
}

function advanceCopToCase3(
  cop: Char,
  locState: number,
  followFirstTime: number
): { locState: number; followFirstTime: number; stole: boolean } {
  let nextLoc, nextFollow, stole;

  nextLoc = locState;
  nextFollow = followFirstTime;
  stole = false;

  if (nextLoc === 0) {
    cop.setHeedThreats(false);
    cop.clearThreatSearch();
    cop.setObjNoObj();
    Text.PrintNow('HAM1_8', 5000, TextStyle.Middle);
    Hud.ClearTimer($.$id.timer_case3_hait1);
    nextLoc = 1;
  }

  if (nextLoc === 1) {
    if (!cop.isWanderPathClear($.case3_x2_hait1, $.case3_y2_hait1, $.case3_z2_hait1, 4.0)) {
      if (nextFollow === 0) {
        cop.followPath($.case3_x2_hait1, $.case3_y2_hait1, $.case3_z2_hait1, 0.1, PATH_RUN);
        nextFollow = 1;
      } else if ($.timer_cops_case3_act_hait1 === 2) {
        cop.followPath($.case3_x2_hait1, $.case3_y2_hait1, $.case3_z2_hait1, 0.1, PATH_RUN);
      }
      if (cop.locateOnFoot3D($.case3_x2_hait1, $.case3_y2_hait1, $.case3_z2_hait1, 1.0, 1.0, 1.0, false)) {
        nextLoc = 2;
      }
    } else {
      cop.setRunning(true);
      cop.setObjRunToCoord($.case3_x_hait1, $.case3_y_hait1);
      nextLoc = 3;
    }
  }

  if (nextLoc === 2) {
    cop.setRunning(true);
    cop.setObjRunToCoord($.case3_x_hait1, $.case3_y_hait1);
    nextLoc = 3;
  }

  if (!Char.IsDead(cop) && nextLoc === 3) {
    if (cop.locateOnFoot2D($.case3_x_hait1, $.case3_y_hait1, 1.5, 1.5, false)) {
      if ($.case3_collected_hait1 === 0) {
        $.radar_blip_case3_hait1.remove();
        Hud.ClearTimer($.$id.timer_case3_hait1);
        $.case3_hait1.remove();
        Text.PrintNow('HAM1_7', 5000, TextStyle.Middle);
        $.flag_cops_got_case3_hait1 = 1;
        stole = true;
      }
    }
  }

  return { locState: nextLoc, followFirstTime: nextFollow, stole };
}

function updateCase2Guards(): void {
  let res;

  if ($.flag_cop1_case2_dead_hait1 === 0) {
    if (Char.IsDead($.cop1_case2_hait1)) {
      $.flag_cop1_case2_dead_hait1 = 1;
    } else {
      $.cop1_case2_health_hait1 = $.cop1_case2_hait1.getHealth();
      if ($.cop1_case2_health_hait1 <= 90) {
        $.flag_guards_case2_act_hait1 = 1;
        $.flag_go_for_case2_hait1 = 1;
      }
    }
  }

  if ($.flag_cop2_case2_dead_hait1 === 0) {
    if (Char.IsDead($.cop2_case2_hait1)) {
      handleDeadCase2Cop(
        $.cop2_case2_hait1,
        $.blip_chase_cop2_case2_hait1,
        $.flag_cop2_case2_got_stash_hait1,
        $.flag_cop2_case2_in_car_hait1
      );
      $.flag_cop2_case2_dead_hait1 = 1;
    } else {
      $.cop2_case2_health_hait1 = $.cop2_case2_hait1.getHealth();
      if ($.flag_cops_got_case2_hait1 === 1) {
        updateAllFleeingCopsCase2();
      }
      if ($.cop2_case2_health_hait1 <= 90) {
        $.flag_guards_case2_act_hait1 = 1;
        $.flag_go_for_case2_hait1 = 1;
      }
      if ($.case2_collected_hait1 === 1 || $.flag_guards_case2_act_hait1 === 1) {
        if ($.flag_cop3_case2_dead_hait1 === 0) {
          $.cop2_case2_hait1.setThreatSearch(THREAT_PLAYER1);
          $.cop2_case2_hait1.setObjKillPlayerOnFoot($.player1);
        } else if (
          $.case2_collected_hait1 === 0 &&
          $.flag_cops_got_case2_hait1 === 0 &&
          $.flag_go_for_case2_hait1 === 1
        ) {
          res = advanceCopToCase2(
            $.cop2_case2_hait1,
            $.flag_cop2_case2_location_hait1,
            $.cop2_case2_follow_1sttime_hait1
          );
          $.flag_cop2_case2_location_hait1 = res.locState;
          $.cop2_case2_follow_1sttime_hait1 = res.followFirstTime;
          if (res.stole) {
            $.blip_chase_cop2_case2_hait1 = Blip.AddForChar($.cop2_case2_hait1);
            $.flag_cop2_case2_got_stash_hait1 = 1;
          }
        }
      }
    }
  }

  if ($.flag_cop3_case2_dead_hait1 === 0) {
    if (Char.IsDead($.cop3_case2_hait1)) {
      handleDeadCase2Cop(
        $.cop3_case2_hait1,
        $.blip_chase_cop3_case2_hait1,
        $.flag_cop3_case2_got_stash_hait1,
        $.flag_cop3_case2_in_car_hait1
      );
      $.flag_cop3_case2_dead_hait1 = 1;
    } else {
      $.cop3_case2_health_hait1 = $.cop3_case2_hait1.getHealth();
      if ($.flag_cops_got_case2_hait1 === 1) {
        updateAllFleeingCopsCase2();
      }
      if ($.cop3_case2_health_hait1 <= 90) {
        $.flag_guards_case2_act_hait1 = 1;
        $.flag_go_for_case2_hait1 = 1;
      }
      if ($.flag_guards_case2_act_hait1 === 1 || $.flag_go_for_case2_hait1 === 1) {
        if ($.case2_collected_hait1 === 0) {
          if ($.flag_cops_got_case2_hait1 === 0 && $.flag_go_for_case2_hait1 === 1) {
            res = advanceCopToCase2(
              $.cop3_case2_hait1,
              $.flag_cop3_case2_location_hait1,
              $.cop3_case2_follow_1sttime_hait1
            );
            $.flag_cop3_case2_location_hait1 = res.locState;
            $.cop3_case2_follow_1sttime_hait1 = res.followFirstTime;
            if (res.stole) {
              $.blip_chase_cop3_case2_hait1 = Blip.AddForChar($.cop3_case2_hait1);
              $.flag_cop3_case2_got_stash_hait1 = 1;
            }
          }
        } else if ($.flag_cops_got_case2_hait1 === 0) {
          $.cop3_case2_hait1.setThreatSearch(THREAT_PLAYER1);
          $.cop3_case2_hait1.setObjKillPlayerOnFoot($.player1);
        }
      }
    }
  }

  if ($.timer_cops_case2_act_hait1 === 2) {
    $.timer_cops_case2_act_hait1 = 0;
  }
}

function updateCase3Guards(): void {
  let res;

  if ($.flag_cop1_case3_dead_hait1 === 0) {
    if (Char.IsDead($.cop1_case3_hait1)) {
      handleDeadCase3Cop(
        $.cop1_case3_hait1,
        $.blip_chase_cop1_case3_hait1,
        $.flag_cop1_case3_got_stash_hait1,
        $.flag_cop1_case3_in_car_hait1
      );
      $.flag_cop1_case3_dead_hait1 = 1;
    } else {
      $.cop1_case3_health_hait1 = $.cop1_case3_hait1.getHealth();
      if ($.flag_cops_got_case3_hait1 === 1) {
        updateAllFleeingCopsCase3();
      }
      if ($.cop1_case3_health_hait1 <= 90) {
        $.flag_guards_case3_act_hait1 = 1;
        $.flag_go_for_case3_hait1 = 1;
      }
      if ($.flag_guards_case3_act_hait1 === 1 || $.flag_go_for_case3_hait1 === 1) {
        if ($.flag_cop2_case3_dead_hait1 === 0) {
          if (!Char.IsDead($.cop1_case3_hait1)) {
            $.cop1_case3_hait1.setThreatSearch(THREAT_PLAYER1);
            $.cop1_case3_hait1.setObjKillPlayerOnFoot($.player1);
          }
        } else if ($.case3_collected_hait1 === 0) {
          if ($.flag_cops_got_case3_hait1 === 0 && $.flag_go_for_case3_hait1 === 1) {
            res = advanceCopToCase3(
              $.cop1_case3_hait1,
              $.flag_cop1_case3_location_hait1,
              $.cop2_case3_follow_1sttime_hait1
            );
            $.flag_cop1_case3_location_hait1 = res.locState;
            $.cop2_case3_follow_1sttime_hait1 = res.followFirstTime;
            if (res.stole) {
              $.blip_chase_cop1_case3_hait1 = Blip.AddForChar($.cop1_case3_hait1);
              $.flag_cop1_case3_got_stash_hait1 = 1;
            }
          }
        } else if ($.flag_cops_got_case3_hait1 === 0) {
          $.cop1_case3_hait1.setThreatSearch(THREAT_PLAYER1);
          $.cop1_case3_hait1.setObjKillPlayerOnFoot($.player1);
        }
      }
    }
  }

  if ($.flag_cop2_case3_dead_hait1 === 0) {
    if (Char.IsDead($.cop2_case3_hait1)) {
      handleDeadCase3Cop(
        $.cop2_case3_hait1,
        $.blip_chase_cop2_case3_hait1,
        $.flag_cop2_case3_got_stash_hait1,
        $.flag_cop2_case3_in_car_hait1
      );
      $.flag_cop2_case3_dead_hait1 = 1;
    } else {
      $.cop2_case3_health_hait1 = $.cop2_case3_hait1.getHealth();
      if ($.flag_cops_got_case3_hait1 === 1) {
        updateAllFleeingCopsCase3();
      }
      if ($.cop2_case3_health_hait1 <= 90) {
        $.flag_guards_case3_act_hait1 = 1;
        $.flag_go_for_case3_hait1 = 1;
      }
      if ($.flag_guards_case3_act_hait1 === 1 || $.flag_go_for_case3_hait1 === 1) {
        if ($.case3_collected_hait1 === 0) {
          if ($.flag_cops_got_case3_hait1 === 0 && $.flag_go_for_case3_hait1 === 1) {
            res = advanceCopToCase3(
              $.cop2_case3_hait1,
              $.flag_cop2_case3_location_hait1,
              $.cop3_case3_follow_1sttime_hait1
            );
            $.flag_cop2_case3_location_hait1 = res.locState;
            $.cop3_case3_follow_1sttime_hait1 = res.followFirstTime;
            if (res.stole) {
              $.blip_chase_cop2_case3_hait1 = Blip.AddForChar($.cop2_case3_hait1);
              $.flag_cop2_case3_got_stash_hait1 = 1;
            }
          }
        } else if ($.flag_cops_got_case3_hait1 === 0) {
          $.cop2_case3_hait1.setThreatSearch(THREAT_PLAYER1);
          $.cop2_case3_hait1.setObjKillPlayerOnFoot($.player1);
        }
      }
    }
  }

  if ($.timer_cops_case3_act_hait1 === 2) {
    $.timer_cops_case3_act_hait1 = 0;
  }
}

function checkCopEscapedWithStash(cop: Char): void {
  if (!Char.IsDead(cop) && !cop.isOnScreen() && !$.player1.locateAnyMeansChar2D(cop, 120.0, 120.0, false)) {
    Text.PrintNow('HAM1_2', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
}

function releaseCase1Cops(): void {
  $.cop1_case1_hait1.markAsNoLongerNeeded();
  $.cop2_case1_hait1.markAsNoLongerNeeded();
  $.cop3_case1_hait1.markAsNoLongerNeeded();
  $.cop4_case1_hait1.markAsNoLongerNeeded();
  $.cop5_case1_hait1.markAsNoLongerNeeded();
}

function checkStashPickups(): void {
  if ($.case1_collected_hait1 === 0 && $.case1_created_hait1 === 1 && $.case1_hait1.hasBeenCollected()) {
    $.radar_blip_case1_hait1.remove();
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
    ++$.counter_cases_collected_hait1;
    $.case1_collected_hait1 = 1;
  }

  if (
    $.case2_collected_hait1 === 0 &&
    $.case2_created_hait1 === 1 &&
    $.flag_cops_got_case2_hait1 === 0 &&
    $.case2_hait1.hasBeenCollected()
  ) {
    releaseCase1Cops();
    $.radar_blip_case2_hait1.remove();
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
    Hud.ClearTimer($.$id.timer_case2_hait1);
    $.player1.alterWantedLevelNoDrop(4);
    Text.PrintNow('HAM1_4', 5000, TextStyle.Middle);
    ++$.counter_cases_collected_hait1;
    $.flag_guards_case2_act_hait1 = 1;
    $.case2_collected_hait1 = 1;
  }

  if ($.case2_created_again_hait1 === 1 && $.case2_collected_again_hait1 === 0 && $.case2_hait1.hasBeenCollected()) {
    releaseCase1Cops();
    $.radar_blip2_case2_hait1.remove();
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
    Text.PrintNow('HAM1_4', 5000, TextStyle.Middle);
    $.player1.alterWantedLevelNoDrop(4);
    ++$.counter_cases_collected_hait1;
    $.flag_guards_case2_act_hait1 = 1;
    $.case2_collected_again_hait1 = 1;
  }

  if (
    $.case3_collected_hait1 === 0 &&
    $.case3_created_hait1 === 1 &&
    $.flag_cops_got_case3_hait1 === 0 &&
    $.case3_hait1.hasBeenCollected()
  ) {
    $.cop1_case2_hait1.markAsNoLongerNeeded();
    $.cop2_case2_hait1.markAsNoLongerNeeded();
    $.cop3_case2_hait1.markAsNoLongerNeeded();
    $.radar_blip_case3_hait1.remove();
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
    Hud.ClearTimer($.$id.timer_case3_hait1);
    $.player1.alterWantedLevelNoDrop(5);
    ++$.counter_cases_collected_hait1;
    $.flag_guards_case3_act_hait1 = 1;
    $.case3_collected_hait1 = 1;
  }
}

async function runStashCollectionLoop(): Promise<void> {
  $.case1_hait1 = Pickup.Create(briefcase, PickupType.Once, $.case1_x_hait1, $.case1_y_hait1, $.case1_z_hait1);
  $.radar_blip_case1_hait1 = Blip.AddForPickup($.case1_hait1);
  $.case1_created_hait1 = 1;
  Text.PrintNow('HAM1_1', 5000, TextStyle.Middle);
  $.blob_flag = 0;

  while ($.all_cases_recoverd_hait1 === 0) {
    await asyncWait(0);

    if ($.flag_go_for_case2_hait1 === 1) {
      if ($.timer_cops_case2_act_hait1 === 0) {
        TIMERA = 0;
        $.timer_cops_case2_act_hait1 = 1;
      } else if ($.timer_cops_case2_act_hait1 === 1 && TIMERA >= 1000) {
        $.timer_cops_case2_act_hait1 = 2;
      }
    }

    if ($.flag_go_for_case3_hait1 === 1) {
      if ($.timer_cops_case3_act_hait1 === 0) {
        TIMERA = 0;
        $.timer_cops_case3_act_hait1 = 1;
      } else if ($.timer_cops_case3_act_hait1 === 1 && TIMERA >= 1000) {
        $.timer_cops_case3_act_hait1 = 2;
      }
    }

    checkStashPickups();

    if ($.case1_collected_hait1 === 1 && $.flag_cutscene_case1_done_hait1 === 0) {
      await runCase1AmbushCutscene();
    }

    if ($.case1_collected_hait1 === 1 && $.flag_cutscene_case1_done_hait1 === 1 && $.case2_created_hait1 === 0) {
      spawnCase2AndGuards();
    }

    if (
      $.flag_cutscene_case1_done_hait1 === 1 &&
      (!$.player1.locateOnFoot2D($.player_x_hait1, $.player_y_hait1, 3.0, 3.0, false) ||
        $.player1.isShooting() ||
        Char.IsDead($.cop5_case1_hait1))
    ) {
      if (!Char.IsDead($.cop1_case1_hait1)) {
        $.cop1_case1_hait1.setStayInSamePlace(true);
        $.cop1_case1_hait1.setObjKillPlayerOnFoot($.player1);
      }
      if (!Char.IsDead($.cop2_case1_hait1)) {
        $.cop2_case1_hait1.setStayInSamePlace(true);
        $.cop2_case1_hait1.setObjKillPlayerOnFoot($.player1);
      }
      if (!Char.IsDead($.cop3_case1_hait1)) {
        $.cop3_case1_hait1.setStayInSamePlace(true);
        $.cop3_case1_hait1.setObjKillPlayerOnFoot($.player1);
      }
      if (!Char.IsDead($.cop4_case1_hait1)) {
        $.cop4_case1_hait1.setStayInSamePlace(true);
        $.cop4_case1_hait1.setObjKillPlayerOnFoot($.player1);
      }
    }

    if ($.case2_created_hait1 === 1) {
      updateCase2Guards();
      if ($.case2_collected_hait1 === 0 && $.timer_case2_hait1 === 0) {
        $.flag_go_for_case2_hait1 = 1;
      }
    }

    if ($.flag_cops_got_case2_hait1 === 1) {
      if ($.flag_cop2_case2_got_stash_hait1 === 1) {
        checkCopEscapedWithStash($.cop2_case2_hait1);
      }
      if ($.flag_cop3_case2_got_stash_hait1 === 1) {
        checkCopEscapedWithStash($.cop3_case2_hait1);
      }
    }

    if ($.flag_case2_destroyed_hait1 === 1) {
      Text.PrintNow('HAM1_6', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if ($.case2_collected_hait1 === 1 || $.case2_collected_again_hait1 === 1) {
      if ($.case3_created_hait1 === 0) {
        World.ClearArea($.case3_x_hait1, $.case3_y_hait1, $.case3_z_hait1, 1.0, false);
        $.case3_hait1 = Pickup.Create(briefcase, PickupType.Once, $.case3_x_hait1, $.case3_y_hait1, $.case3_z_hait1);
        $.radar_blip_case3_hait1 = Blip.AddForPickup($.case3_hait1);
        Hud.DisplayTimer($.$id.timer_case3_hait1, TimerDirection.Down);
        $.case3_created_hait1 = 1;
      }
      if ($.police_created_case3_hait1 === 0) {
        spawnCase3AndGuards();
      }
    }

    if ($.case3_created_hait1 === 1 && $.case3_collected_hait1 === 0 && $.timer_case3_hait1 === 0) {
      $.flag_go_for_case3_hait1 = 1;
    }

    if ($.flag_cops_got_case3_hait1 === 1) {
      if ($.flag_cop1_case3_got_stash_hait1 === 1) {
        checkCopEscapedWithStash($.cop1_case3_hait1);
      }
      if ($.flag_cop2_case3_got_stash_hait1 === 1) {
        checkCopEscapedWithStash($.cop2_case3_hait1);
      }
    }

    if ($.flag_case3_destroyed_hait1 === 1) {
      Text.PrintNow('HAM1_6', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if ($.police_created_case3_hait1 === 1) {
      updateCase3Guards();
    }

    if ($.counter_cases_collected_hait1 === 3) {
      if ($.flag_home_blip_on_hait1 === 0) {
        Text.PrintNow('HAM1_3', 5000, TextStyle.Middle);
        $.radar_blip_coord1_hait1 = Blip.AddForCoord($.home_x_hait1, $.home_y_hait1, $.home_z_hait1);
        $.blob_flag = 1;
        $.flag_home_blip_on_hait1 = 1;
      }
      if ($.player1.locateAnyMeans3D($.home_x_hait1, $.home_y_hait1, $.home_z_hait1, 2.0, 2.0, 2.0, Boolean($.blob_flag))) {
        $.all_cases_recoverd_hait1 = 1;
      }
    }
  }
}

async function runHideoutReturnCutscene(): Promise<void> {
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.scplayer.setObjNoObj();

  $.cop1_case3_hait1.markAsNoLongerNeeded();
  $.cop2_case3_hait1.markAsNoLongerNeeded();

  World.ClearArea(-964.776, 145.189, 9.52, 1.0, false);
  Camera.SetFixedPosition(-964.776, 145.189, 9.52, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-964.032, 144.523, 9.479, SwitchType.JumpCut);

  if ($.player1.isInAnyCar()) {
    $.player_car_hait1 = $.player1.storeCarIsIn();
    $.scplayer.setObjLeaveCar($.player_car_hait1);
    while ($.player1.isInAnyCar()) {
      await asyncWait(0);
      if (Car.IsDead($.player_car_hait1)) {
        FAIL('mission_failed');
      }
    }
  }

  $.scplayer.setObjGotoCoordOnFoot(HIDEOUT_WALK_TARGET.x, HIDEOUT_WALK_TARGET.y);
  TIMERA = 0;
  while (TIMERA < 4500) {
    await asyncWait(0);
  }

  $.scplayer.setObjNoObj();
  World.ClearArea(HIDEOUT_END_TRANSFORM.x, HIDEOUT_END_TRANSFORM.y, HIDEOUT_END_TRANSFORM.z, 1.0, false);
  $.player1.setCoordinates(HIDEOUT_END_TRANSFORM.x, HIDEOUT_END_TRANSFORM.y, HIDEOUT_END_TRANSFORM.z);
  $.player1.setHeading(HIDEOUT_END_TRANSFORM.heading);
  Camera.SetInFrontOfPlayer();
  Camera.RestoreJumpcut();
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  $.flag_haitian_mission1_passed = 1;
}

async function runHait1Body(): Promise<void> {
  initHait1State();
  await playHait1Cutscene();

  $.player1.setMood(PlayerMood.Calm, 60000);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'HAT_1a' as any);
  await loadModels(...HAIT1_MODELS);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, Fade.In);

  await runStashCollectionLoop();
  await runHideoutReturnCutscene();
}

function cleanupHait1(): void {
  releaseModels(...HAIT1_MODELS);

  if ($.radar_blip_case1_hait1) {
    $.radar_blip_case1_hait1.remove();
  }
  if ($.radar_blip_case2_hait1) {
    $.radar_blip_case2_hait1.remove();
  }
  if ($.radar_blip2_case2_hait1) {
    $.radar_blip2_case2_hait1.remove();
  }
  if ($.radar_blip_case3_hait1) {
    $.radar_blip_case3_hait1.remove();
  }
  if ($.radar_blip2_case3_hait1) {
    $.radar_blip2_case3_hait1.remove();
  }
  if ($.radar_blip_coord1_hait1) {
    $.radar_blip_coord1_hait1.remove();
  }
  if ($.blip_chase_cop2_case2_hait1) {
    $.blip_chase_cop2_case2_hait1.remove();
  }
  if ($.blip_chase_cop3_case2_hait1) {
    $.blip_chase_cop3_case2_hait1.remove();
  }
  if ($.blip_chase_cop1_case3_hait1) {
    $.blip_chase_cop1_case3_hait1.remove();
  }
  if ($.blip_chase_cop2_case3_hait1) {
    $.blip_chase_cop2_case3_hait1.remove();
  }

  Hud.ClearTimer($.$id.timer_case2_hait1);
  Hud.ClearTimer($.$id.timer_case3_hait1);

  if ($.case1_created_hait1 === 1 && $.case1_collected_hait1 === 0) {
    $.case1_hait1.remove();
  }
  if ($.case2_created_hait1 === 1 && ($.case2_collected_hait1 === 0 || $.flag_cops_got_case2_hait1 === 0)) {
    $.case2_hait1.remove();
  }
  if ($.case2_collected_again_hait1 === 0 && $.case2_created_again_hait1 === 1) {
    $.case2_hait1.remove();
  }
  if ($.case3_created_hait1 === 1 && $.case3_collected_hait1 === 0) {
    $.case3_hait1.remove();
  }
  if ($.case3_collected_again_hait1 === 0 && $.case3_created_again_hait1 === 1) {
    $.case3_hait1.remove();
  }

  $.timer_mobile_start = Clock.GetGameTimer();
}

export default async function () {
  await runMission(
    {
      name: 'side/hait1.ts',
      textTable: 'HAIT1',
      passedKey: 'HAT_1',
      reward: 1000,
      progress: 1,
      dropoff: { x: -957.904, y: 122.843, z: 8.278, heading: 356.948 },
    },
    runHait1Body,
    cleanupHait1
  );
}
