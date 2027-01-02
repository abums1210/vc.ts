import {
  BlipColor,
  BlipDisplay,
  DrivingMode,
  Fade,
  Interior,
  MissionAudioSlot,
  PedStat,
  PedType,
  PlayerMood,
  SwitchType,
  TempAction,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Transform, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface GroupieSpec {
  pedType: PedType;
  model: number;
  spawn: Transform;
  riotAnim: boolean;
}

const ROCK2_MODELS = [GDa, SENTINEL, TRASH, UZI, COLT45, LOVEFIST, WFYG1, WFYG2, WMYCR, BKA, BKB, lf_mediastage];

const LIMO_SPAWN: Transform = { x: -862.22, y: 1149.87, z: 9.75, heading: 178.437 };
const SIGNING_POS: Vec3 = { x: -869.44, y: 770.12, z: 9.91 };
const PED_LOC1: Vec3 = { x: -874.345, y: 752.026, z: 10.09 };
const PED_LOC2: Vec3 = { x: -873.002, y: 746.816, z: 10.08 };
const PSYCHO_CAR_SPAWN: Transform = { x: -861.15, y: 762.6, z: 9.91, heading: 260.0 };
const TRASH_SPAWN: Transform = { x: -665.192, y: 1110.11, z: 10.08, heading: 93.0 };
const TRASH_DEST: Vec3 = { x: -690.68, y: 1115.54, z: 10.07 };

const ROCK2_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 1079, key: 'RBM2_A' },
  { time: 2647, key: 'RBM2_B' },
  { time: 3303, key: 'RBM2_C' },
  { time: 4762, key: 'RBM2_D' },
  { time: 7952, key: 'RBM2_E' },
  { time: 11003, key: 'RBM2_F' },
  { time: 12952, key: 'RBM2_G' },
  { time: 15081, key: 'RBM2_H' },
  { time: 16366, key: 'RBM2_I' },
  { time: 19135, key: 'RBM2_J' },
  { time: 20496, key: 'RBM2_R' },
  { time: 21594, key: 'RBM2_K' },
  { time: 24497, key: 'RBM2_L' },
  { time: 26615, key: 'RBM2_M' },
  { time: 27614, key: 'RBM2_N' },
  { time: 30209, key: 'RBM2_O' },
  { time: 31227, key: 'RBM2_P' },
  { time: 34202, key: 'RBM2_Q' },
];

const GROUPIE_SPECS: GroupieSpec[] = [
  { pedType: PedType.CivFemale, model: WFYG1, spawn: { x: -877.13, y: 751.69, z: 10.08, heading: 276.0 }, riotAnim: true },
  { pedType: PedType.CivFemale, model: WFYG2, spawn: { x: -879.13, y: 751.69, z: 10.08, heading: 276.0 }, riotAnim: false },
  { pedType: PedType.CivFemale, model: WFYG1, spawn: { x: -881.948, y: 754.142, z: 10.09, heading: 171.339 }, riotAnim: false },
  { pedType: PedType.CivFemale, model: WFYG2, spawn: { x: -881.87, y: 756.396, z: 10.09, heading: 189.55 }, riotAnim: false },
  { pedType: PedType.CivFemale, model: WFYG1, spawn: { x: -873.03, y: 757.606, z: 10.09, heading: 59.35 }, riotAnim: false },
  { pedType: PedType.CivFemale, model: WFYG2, spawn: { x: -875.061, y: 758.918, z: 10.09, heading: 238.128 }, riotAnim: false },
  { pedType: PedType.CivFemale, model: WFYG1, spawn: { x: -878.734, y: 755.467, z: 10.09, heading: 0.0 }, riotAnim: false },
  { pedType: PedType.CivFemale, model: WFYG2, spawn: { x: -878.106, y: 756.674, z: 10.09, heading: 0.0 }, riotAnim: false },
  { pedType: PedType.CivFemale, model: WFYG1, spawn: { x: -880.432, y: 761.017, z: 10.09, heading: 211.157 }, riotAnim: true },
  { pedType: PedType.CivFemale, model: WFYG2, spawn: { x: -880.529, y: 758.98, z: 10.09, heading: 191.085 }, riotAnim: true },
  { pedType: PedType.CivMale, model: WMYCR, spawn: { x: -877.909, y: 758.973, z: 10.09, heading: 207.253 }, riotAnim: true },
  { pedType: PedType.CivMale, model: WMYCR, spawn: { x: -874.309, y: 756.278, z: 10.09, heading: 205.828 }, riotAnim: true },
  { pedType: PedType.CivFemale, model: WFYG2, spawn: { x: -868.406, y: 754.232, z: 10.09, heading: 141.694 }, riotAnim: true },
  { pedType: PedType.CivFemale, model: WFYG1, spawn: { x: -869.254, y: 756.061, z: 10.09, heading: 165.718 }, riotAnim: true },
  { pedType: PedType.CivMale, model: BKB, spawn: { x: -871.932, y: 758.94, z: 10.09, heading: 175.0 }, riotAnim: true },
  { pedType: PedType.CivMale, model: BKA, spawn: { x: -870.592, y: 756.081, z: 10.09, heading: 186.374 }, riotAnim: true },
  { pedType: PedType.CivMale, model: BKB, spawn: { x: -870.124, y: 757.097, z: 10.09, heading: 150.524 }, riotAnim: true },
];

const CAR_ESCAPE_ROUTE: Vec3[] = [
  { x: -816.15, y: 754.526, z: 9.92 },
  { x: -771.009, y: 751.192, z: 9.92 },
  { x: -728.617, y: 749.005, z: 9.92 },
  { x: -691.349, y: 747.598, z: 9.92 },
  { x: -682.831, y: 747.244, z: 9.92 },
  { x: -670.763, y: 756.798, z: 9.91 },
  { x: -669.649, y: 794.065, z: 10.26 },
  { x: -668.671, y: 838.437, z: 10.26 },
  { x: -669.402, y: 874.856, z: 10.26 },
  { x: -670.437, y: 921.898, z: 10.26 },
  { x: -674.578, y: 973.947, z: 10.26 },
  { x: -680.215, y: 1021.183, z: 10.26 },
  { x: -681.531, y: 1071.533, z: 10.26 },
  { x: -682.642, y: 1114.051, z: 10.26 },
  { x: -684.139, y: 1159.16, z: 10.25 },
  { x: -683.05, y: 1177.357, z: 9.948 },
  { x: -694.014, y: 1185.806, z: 9.906 },
  { x: -610.05, y: 1170.63, z: 9.9 },
];

const groupies: Char[] = [];

function initRock2State(): void {
  groupies.length = 0;
  $.flag_nutter_dead_rock2 = 0;
  $.flag_nutter_in_local1_rock2 = 0;
  $.flag_car_coords_rock2 = 0;
  $.flag_groupie1_dead_rock2 = 0;
  $.flag_groupie1_in_local1_rock2 = 0;
  $.flag_groupie2_dead_rock2 = 0;
  $.flag_groupie2_in_local1_rock2 = 0;
  $.ped_location1_x_rock2 = PED_LOC1.x;
  $.ped_location1_y_rock2 = PED_LOC1.y;
  $.ped_location1_z_rock2 = PED_LOC1.z;
  $.ped_location2_x_rock2 = PED_LOC2.x;
  $.ped_location2_y_rock2 = PED_LOC2.y;
  $.ped_location2_z_rock2 = PED_LOC2.z;
  $.car_x_rock2 = PSYCHO_CAR_SPAWN.x;
  $.car_y_rock2 = PSYCHO_CAR_SPAWN.y;
  $.car_z_rock2 = PSYCHO_CAR_SPAWN.z;
  $.flag_truck1_created_rock2 = 0;
  $.trashcar1_x_rock2 = TRASH_SPAWN.x;
  $.trashcar1_y_rock2 = TRASH_SPAWN.y;
  $.trashcar1_z_rock2 = TRASH_SPAWN.z;
  $.flag_truck1_moved_rock2 = 0;
  $.trashcar1_goto_x_rock2 = TRASH_DEST.x;
  $.trashcar1_goto_y_rock2 = TRASH_DEST.y;
  $.trashcar1_goto_z_rock2 = TRASH_DEST.z;
  $.close_node_x_rock2 = 0.0;
  $.close_node_y_rock2 = 0.0;
  $.close_node_z_rock2 = 0.0;
  $.flag_car_blip_on_rock2 = 0;
  $.flag_player_in_limo_rock2 = 0;
  $.cutscene_over_rock2 = 0;
  $.nutter_doing_stuff_rock1 = 0;
  $.flag_nutter_in_car_rock1 = 0;
  $.nutter_been_in_car_once_rock2 = 0;
}

async function playRock2Cutscene(): Promise<void> {
  let lineIdx;
  let line;

  Streaming.LoadSpecialCharacter(1, 'CSdick');
  Streaming.LoadSpecialCharacter(2, 'CSjezz');
  Streaming.LoadSpecialCharacter(3, 'CSkent');
  Streaming.LoadSpecialCharacter(4, 'CSpercy');
  Streaming.LoadSpecialCharacter(5, 'CSplay');
  Streaming.SetAreaVisible(Interior.Studio);
  Streaming.LoadScene(-880.527, 1157.64, 18.67);
  World.SetExtraColors(17, false);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasSpecialCharacterLoaded(4) ||
    !Streaming.HasSpecialCharacterLoaded(5)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('rok_2');
  Cutscene.SetOffset(-879.823, 1158.479, 16.776);
  Camera.SetNearClip(0.1);

  $.cs_dick = CutsceneObject.Create(SPECIAL01);
  $.cs_dick.setAnim('CSdick');
  $.cs_jezz = CutsceneObject.Create(SPECIAL02);
  $.cs_jezz.setAnim('CSjezz');
  $.cs_kent = CutsceneObject.Create(SPECIAL03);
  $.cs_kent.setAnim('CSkent');
  $.cs_percy = CutsceneObject.Create(SPECIAL04);
  $.cs_percy.setAnim('CSpercy');
  $.cs_player = CutsceneObject.Create(SPECIAL05);
  $.cs_player.setAnim('CSplay');

  World.ClearArea(-871.9, 1159.46, 10.07, 2.0, true);
  $.player1.setCoordinates(-871.9, 1159.46, 10.07);
  $.player1.setHeading(270.0);

  Camera.DoFade(2000, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  for (lineIdx = 0; lineIdx < ROCK2_CUTSCENE_LINES.length; lineIdx++) {
    line = ROCK2_CUTSCENE_LINES[lineIdx];
    while ($.cs_time < line.time) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
  }

  while ($.cs_time < 37248) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  Text.ClearPrints();
  Camera.DoFade(2000, Fade.Out);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Streaming.SetAreaVisible(Interior.MainMap);
  World.ClearExtraColors(false);
  World.SwitchRubbish(true);
  Cutscene.Clear();
  Camera.SetBehindPlayer();

  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.UnloadSpecialCharacter(3);
  Streaming.UnloadSpecialCharacter(4);
  Streaming.UnloadSpecialCharacter(5);

  Streaming.LoadScene(-871.9, 1159.46, 10.07);
  $.player1.setMood(PlayerMood.Wisecracking, 60000);
}

function spawnSigningCrowd(): void {
  let i, spec, ped;

  $.security1_rock2 = Char.Create(PedType.CivMale, GDa, -876.059, 750.314, 10.087);
  $.security1_rock2.clearThreatSearch();
  $.security1_rock2.setHeading(16.0);
  $.security1_rock2.setPersonality(PedStat.ToughGuy);

  $.security2_rock2 = Char.Create(PedType.CivMale, GDa, -870.89, 750.314, 10.087);
  $.security2_rock2.clearThreatSearch();
  $.security2_rock2.setHeading(16.0);
  $.security2_rock2.setPersonality(PedStat.ToughGuy);

  $.nutter_rock2 = Char.Create(PedType.CivMale, SPECIAL06, -881.13, 751.69, 10.08);
  $.nutter_rock2.clearThreatSearch();
  $.nutter_rock2.setHeading(276.0);
  $.nutter_rock2.setWaitState(WaitState.Riot, 1000000);

  for (i = 0; i < GROUPIE_SPECS.length; i++) {
    spec = GROUPIE_SPECS[i];
    ped = Char.Create(spec.pedType, spec.model, spec.spawn.x, spec.spawn.y, spec.spawn.z);
    ped.clearThreatSearch();
    ped.setHeading(spec.spawn.heading);
    if (spec.riotAnim) {
      ped.setWaitState(WaitState.Riot, 1000000);
    }
    groupies.push(ped);
  }

  Game.SetCharsChatting(groupies[3], groupies[2], 1000000);
  Game.SetCharsChatting(groupies[5], groupies[4], 1000000);
  Game.SetCharsChatting(groupies[6], groupies[7], 1000000);

  $.stage_rock2 = ScriptObject.Create(lf_mediastage, -868.367, 753.316, 10.09);
  $.stage_rock2.setHeading(180.0);
}

async function waitForLimoArrivalAtSigning(): Promise<void> {
  let i;

  $.radar_blip_coord1_rock2 = Blip.AddForCoord(SIGNING_POS.x, SIGNING_POS.y, SIGNING_POS.z);
  $.blob_flag = 1;

  while (
    !$.player1.locateStoppedInCar3D(SIGNING_POS.x, SIGNING_POS.y, SIGNING_POS.z, 6.0, 4.0, 8.0, Boolean($.blob_flag)) ||
    $.flag_player_in_limo_rock2 === 0
  ) {
    await asyncWait(0);

    if (Char.IsDead($.nutter_rock2)) {
      Text.PrintNow('RBM2_7', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    for (i = 0; i < 12; i++) {
      if (Char.IsDead(groupies[i])) {
        Text.PrintNow('RBM2_7', 5000, TextStyle.Middle);
        FAIL('mission_failed');
      }
    }
    if (Char.IsDead($.security1_rock2) || Char.IsDead($.security2_rock2)) {
      Text.PrintNow('RBM2_8', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (Car.IsDead($.lovefist_limo_rock2)) {
      Text.PrintNow('RBM2_2', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if (!$.player1.isInCar($.lovefist_limo_rock2)) {
      if ($.flag_car_blip_on_rock2 === 0) {
        $.radar_blip_coord1_rock2.remove();
        $.limo_blip_rock2 = Blip.AddForCar($.lovefist_limo_rock2);
        Text.PrintNow('IN_VEH', 5000, TextStyle.Middle);
        $.blob_flag = 0;
        $.flag_player_in_limo_rock2 = 0;
        $.flag_car_blip_on_rock2 = 1;
      }
    } else if ($.flag_car_blip_on_rock2 === 1) {
      $.limo_blip_rock2.remove();
      $.radar_blip_coord1_rock2 = Blip.AddForCoord(SIGNING_POS.x, SIGNING_POS.y, SIGNING_POS.z);
      Text.PrintNow('RBM2_3', 5000, TextStyle.Middle);
      $.blob_flag = 1;
      $.flag_player_in_limo_rock2 = 1;
      $.flag_car_blip_on_rock2 = 0;
    }
  }

  $.radar_blip_coord1_rock2.remove();
}

function advanceLineGroupie(ped: Char, stage: number, delayMs: number, waitFirst: boolean): number {
  let nextStage;

  nextStage = stage;
  if (nextStage === 0) {
    if (!waitFirst || TIMERA > delayMs) {
      ped.clearWaitState();
      ped.clearAllAnims();
      ped.setObjGotoCoordOnFoot(PED_LOC1.x, PED_LOC1.y);
      TIMERA = 0;
      TIMERB = 0;
      nextStage = 1;
    }
  } else if (nextStage === 1) {
    if (TIMERB >= 6000 && !ped.locateOnFoot2D(PED_LOC1.x, PED_LOC1.y, 0.5, 0.5, false)) {
      ped.setCoordinates(PED_LOC1.x, PED_LOC1.y, PED_LOC1.z);
    }
    if (ped.locateOnFoot2D(PED_LOC1.x, PED_LOC1.y, 0.5, 0.5, false)) {
      ped.setObjGotoCoordOnFoot(PED_LOC2.x, PED_LOC2.y);
      TIMERB = 0;
      nextStage = 2;
    }
  } else if (nextStage === 2) {
    if (TIMERB >= 6000 && !ped.locateOnFoot2D(PED_LOC2.x, PED_LOC2.y, 0.5, 0.5, false)) {
      ped.setCoordinates(PED_LOC2.x, PED_LOC2.y, PED_LOC2.z);
    }
    if (ped.locateOnFoot2D(PED_LOC2.x, PED_LOC2.y, 0.5, 0.5, false)) {
      ped.setIdle();
      TIMERB = 0;
      nextStage = 3;
    }
  } else if (nextStage === 3) {
    ped.delete();
    nextStage = 4;
  }
  return nextStage;
}

function scatterCrowd(): void {
  let i, ped;

  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  for (i = 2; i < groupies.length; i++) {
    ped = groupies[i];
    if (!Char.IsDead(ped)) {
      ped.clearWaitState();
      ped.clearAllAnims();
      ped.setPersonality(PedStat.Coward);
      ped.setObjFleeCharOnFootAlways($.nutter_rock2);
    }
  }
}

async function runSigningAmbushCutscene(): Promise<void> {
  let i, ped;

  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);

  World.ClearArea(-871.706, 752.216, 10.415, 1.0, false);
  Camera.SetFixedPosition(-871.706, 752.216, 10.415, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-872.667, 752.154, 10.683, SwitchType.JumpCut);

  while ($.cutscene_over_rock2 === 0) {
    await asyncWait(0);

    if ($.flag_groupie1_dead_rock2 === 0 && $.flag_groupie1_in_local1_rock2 < 4) {
      if (Char.IsDead(groupies[0])) {
        Text.PrintNow('RBM2_7', 5000, TextStyle.Middle);
        FAIL('mission_failed');
      }
      if ($.flag_groupie1_in_local1_rock2 === 0) {
        World.ClearArea(PED_LOC1.x, PED_LOC1.y, PED_LOC1.z, 2.0, false);
        World.ClearArea(PED_LOC2.x, PED_LOC2.y, PED_LOC2.z, 2.0, false);
        World.ClearArea(-877.13, 751.69, 10.08, 2.0, false);
        World.ClearArea(-879.13, 751.69, 10.08, 2.0, false);
        World.ClearArea(-881.13, 751.69, 10.08, 2.0, false);
        if (Char.IsDead($.security1_rock2)) {
          Text.PrintNow('RBM2_8', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
        $.security1_rock2.setWaitState(WaitState.PlayAnimChat, 2000);
      }
      $.flag_groupie1_in_local1_rock2 = advanceLineGroupie(groupies[0], $.flag_groupie1_in_local1_rock2, 0, false);
    }

    if ($.flag_groupie2_dead_rock2 === 0 && $.flag_groupie2_in_local1_rock2 < 4) {
      if (Char.IsDead(groupies[1])) {
        Text.PrintNow('RBM2_7', 5000, TextStyle.Middle);
        FAIL('mission_failed');
      }
      if ($.flag_groupie1_in_local1_rock2 >= 1) {
        $.flag_groupie2_in_local1_rock2 = advanceLineGroupie(groupies[1], $.flag_groupie2_in_local1_rock2, 350, true);
      }
    }

    if ($.flag_nutter_dead_rock2 === 0) {
      if (Char.IsDead($.nutter_rock2)) {
        Text.PrintNow('RBM2_7', 5000, TextStyle.Middle);
        FAIL('mission_failed');
      }
      if ($.flag_groupie2_in_local1_rock2 >= 1) {
        if ($.flag_nutter_in_local1_rock2 === 0 && TIMERA > 450) {
          $.nutter_rock2.clearWaitState();
          $.nutter_rock2.clearAllAnims();
          $.nutter_rock2.setObjGotoCoordOnFoot(PED_LOC1.x, PED_LOC1.y);
          TIMERA = 0;
          TIMERB = 0;
          $.flag_nutter_in_local1_rock2 = 1;
        } else if ($.flag_nutter_in_local1_rock2 === 1) {
          if (TIMERB >= 6000 && !$.nutter_rock2.locateOnFoot2D(PED_LOC1.x, PED_LOC1.y, 1.0, 1.0, false)) {
            $.nutter_rock2.setCoordinates(PED_LOC1.x, PED_LOC1.y, PED_LOC1.z);
          }
          if ($.nutter_rock2.locateOnFoot2D(PED_LOC1.x, PED_LOC1.y, 1.0, 1.0, false)) {
            $.nutter_rock2.setIdle();
            if (!Char.IsDead($.security1_rock2)) {
              $.nutter_rock2.turnToFaceChar($.security1_rock2);
            }
            $.flag_nutter_in_local1_rock2 = 2;
          }
        } else if ($.flag_nutter_in_local1_rock2 === 2) {
          World.ClearArea($.car_x_rock2, $.car_y_rock2, $.car_z_rock2, 1.0, false);
          $.car_rock2 = Car.Create(SENTINEL, $.car_x_rock2, $.car_y_rock2, $.car_z_rock2);
          $.car_rock2.setHeading(PSYCHO_CAR_SPAWN.heading);
          $.car_rock2.setOnlyDamagedByPlayer(true);
          Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
          Text.PrintNow('PSYCH_1', 5000, TextStyle.Middle);
          $.nutter_rock2.giveWeapon(WeaponType.Pistol, 30000);
          if (!Char.IsDead($.security2_rock2)) {
            $.security2_rock2.setHealth(20);
            $.security2_rock2.turnToFaceChar($.nutter_rock2);
          }
          if (!Char.IsDead($.security1_rock2)) {
            $.security1_rock2.turnToFaceChar($.nutter_rock2);
            $.security1_rock2.setHealth(20);
            $.nutter_rock2.setObjKillCharOnFoot($.security1_rock2);
            $.security1_rock2.setWaitState(WaitState.PlayanimHandsUp, 2000);
            $.flag_nutter_in_local1_rock2 = 3;
          }
        } else if ($.flag_nutter_in_local1_rock2 === 3) {
          if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
            Text.ClearThisPrint('PSYCH_1');
            Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'PSYCH_2' as any);
            $.flag_nutter_in_local1_rock2 = 4;
          }
          if (!Char.IsDead($.security2_rock2)) {
            $.security2_rock2.clearAllAnims();
            $.security2_rock2.setObjFleeCharOnFootAlways($.nutter_rock2);
          }
        } else if ($.flag_nutter_in_local1_rock2 === 4) {
          if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
            $.flag_nutter_in_local1_rock2 = 5;
          }
        } else if ($.flag_nutter_in_local1_rock2 === 5) {
          $.nutter_rock2.setHeading(288.184);
          Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
          Text.PrintNow('PSYCH_2', 5000, TextStyle.Middle);
          Camera.SetFixedPosition(-873.219, 752.811, 11.062, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-874.159, 752.585, 11.319, SwitchType.JumpCut);
          $.nutter_rock2.setWaitState(WaitState.PlayAnimChat, 1000000);
          $.flag_nutter_in_local1_rock2 = 6;
        } else if ($.flag_nutter_in_local1_rock2 === 6) {
          if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
            Text.ClearThisPrint('PSYCH_2');
            $.nutter_rock2.setWaitState(WaitState.False, 1);
            $.nutter_rock2.clearAllAnims();
            $.flag_nutter_in_local1_rock2 = 7;
          }
        } else if ($.flag_nutter_in_local1_rock2 === 7) {
          if (Car.IsDead($.car_rock2)) {
            FAIL('mission_failed');
          }
          $.nutter_rock2.setRunning(true);
          $.nutter_rock2.setObjEnterCarAsDriver($.car_rock2);
          TIMERB = 0;
          $.flag_nutter_in_local1_rock2 = 8;
        } else if ($.flag_nutter_in_local1_rock2 === 8 && TIMERB > 1200) {
          if (Car.IsDead($.car_rock2)) {
            FAIL('mission_failed');
          }
          World.ClearArea(-871.587, 751.17, 12.45, 1.0, false);
          Camera.SetFixedPosition(-871.587, 751.17, 12.45, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-870.721, 751.668, 12.4, SwitchType.JumpCut);
          $.flag_nutter_in_local1_rock2 = 9;
        } else if ($.flag_nutter_in_local1_rock2 === 9) {
          if (Car.IsDead($.car_rock2)) {
            FAIL('mission_failed');
          }
          if ($.nutter_rock2.isInCar($.car_rock2)) {
            StuckCarCheck.Add($.car_rock2, 0.5, 2000);
            $.car_rock2.addUpsidedownCheck();
            $.radar_blip_nutter_rock2 = Blip.AddForCharOld($.nutter_rock2, BlipColor.Green, BlipDisplay.MarkerOnly);
            $.nutter_been_in_car_once_rock2 = 1;
            $.flag_nutter_in_car_rock1 = 1;
            $.flag_nutter_in_local1_rock2 = 10;
          }
        } else if ($.flag_nutter_in_local1_rock2 === 10) {
          $.cutscene_over_rock2 = 1;
        }
      }
    }

    if ($.flag_nutter_in_local1_rock2 === 3) {
      scatterCrowd();
    }
  }

  if (!Char.IsDead($.security1_rock2)) {
    $.security1_rock2.clearAllAnims();
    $.security1_rock2.clearWaitState();
  }
  if (!Char.IsDead($.security2_rock2)) {
    $.security2_rock2.clearAllAnims();
    $.security2_rock2.clearWaitState();
  }
  for (i = 0; i < groupies.length; i++) {
    ped = groupies[i];
    if (!Char.IsDead(ped)) {
      ped.clearAllAnims();
      ped.clearWaitState();
    }
    ped.markAsNoLongerNeeded();
  }
  $.security1_rock2.markAsNoLongerNeeded();
  $.security2_rock2.markAsNoLongerNeeded();
  Streaming.MarkModelAsNoLongerNeeded(lf_mediastage);
  Streaming.RemoveAnimation('RIOT');

  Text.PrintNow('RBM2_4', 5000, TextStyle.Middle);
  Hud.SwitchWidescreen(false);
  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
}

function updatePsychoCarRoute(): void {
  let wp;

  if (Car.IsDead($.car_rock2)) {
    if ($.flag_nutter_dead_rock2 === 0 && Char.IsDead($.nutter_rock2)) {
      $.radar_blip_nutter_rock2.remove();
      $.flag_nutter_dead_rock2 = 1;
    }
    return;
  }

  if ($.flag_car_coords_rock2 === 0) {
    wp = CAR_ESCAPE_ROUTE[0];
    $.car_rock2.setCruiseSpeed(40.0);
    $.car_rock2.setDrivingStyle(DrivingMode.AvoidCars);
    $.car_rock2.gotoCoordinates(wp.x, wp.y, wp.z);
    $.flag_car_coords_rock2 = 1;
    return;
  }

  if ($.flag_car_coords_rock2 >= 1 && $.flag_car_coords_rock2 <= 18) {
    wp = CAR_ESCAPE_ROUTE[$.flag_car_coords_rock2 - 1];
    if ($.car_rock2.locate2D(wp.x, wp.y, 6.0, 4.0, false)) {
      if ($.flag_car_coords_rock2 === 18) {
        $.car_rock2.wanderRandomly();
        $.flag_car_coords_rock2 = 19;
      } else {
        if ($.flag_car_coords_rock2 === 5) {
          $.car_rock2.setTempAction(TempAction.HandbrakeTurnLeft, 5);
        }
        wp = CAR_ESCAPE_ROUTE[$.flag_car_coords_rock2];
        $.car_rock2.gotoCoordinates(wp.x, wp.y, wp.z);
        $.flag_car_coords_rock2++;
      }
    }
  }
}

function recoverStuckPsychoCar(): void {
  let coords, node;

  if (Car.IsDead($.car_rock2)) {
    return;
  }
  if (!$.car_rock2.isUpsidedown() && !StuckCarCheck.IsCarStuck($.car_rock2)) {
    return;
  }
  if ($.car_rock2.isOnScreen()) {
    return;
  }

  coords = $.car_rock2.getCoordinates();
  $.car_x_rock2 = coords.x;
  $.car_y_rock2 = coords.y;
  $.car_z_rock2 = coords.z;
  node = Path.GetClosestCarNode($.car_x_rock2, $.car_y_rock2, $.car_z_rock2);
  $.close_node_x_rock2 = node.nodeX;
  $.close_node_y_rock2 = node.nodeY;
  $.close_node_z_rock2 = node.nodeZ;

  if (
    !World.IsPointObscuredByAMissionEntity($.close_node_x_rock2, $.close_node_y_rock2, $.close_node_z_rock2, 4.0, 4.0, 3.0) &&
    !Camera.IsPointOnScreen($.close_node_x_rock2, $.close_node_y_rock2, $.close_node_z_rock2, 4.0)
  ) {
    $.car_rock2.setCoordinates($.close_node_x_rock2, $.close_node_y_rock2, $.close_node_z_rock2);
    if ($.flag_car_coords_rock2 >= 19) {
      $.car_rock2.setCruiseSpeed(40.0);
      $.car_rock2.setDrivingStyle(DrivingMode.AvoidCars);
      $.car_rock2.wanderRandomly();
    }
  }
}

async function runPsychoChaseLoop(): Promise<void> {
  while ($.flag_nutter_dead_rock2 === 0) {
    await asyncWait(0);

    if (!Char.IsDead($.nutter_rock2)) {
      if ($.nutter_been_in_car_once_rock2 === 1 && !$.nutter_rock2.isInAnyCar()) {
        $.nutter_rock2.giveWeapon(WeaponType.Uzi, 30000);
        $.nutter_been_in_car_once_rock2 = 0;
      }
      if (!$.nutter_rock2.isOnScreen() && !$.player1.locateAnyMeansChar2D($.nutter_rock2, 200.0, 200.0, false)) {
        Text.PrintNow('RBM2_5', 5000, TextStyle.Middle);
        FAIL('mission_failed');
      }
    } else {
      $.radar_blip_nutter_rock2.remove();
      $.flag_nutter_dead_rock2 = 1;
    }

    if ($.nutter_been_in_car_once_rock2 === 1 && !Car.IsDead($.car_rock2) && !Char.IsDead($.nutter_rock2)) {
      if ($.nutter_rock2.isInCar($.car_rock2)) {
        if ($.flag_car_coords_rock2 < 19) {
          updatePsychoCarRoute();
          recoverStuckPsychoCar();
        }
      } else {
        $.car_rock2.setCruiseSpeed(0.0);
        $.car_rock2.setIdle();
      }
    }

    if (!Char.IsDead($.nutter_rock2)) {
      if ($.nutter_doing_stuff_rock1 === 0 && !$.nutter_rock2.isInAnyCar() && $.nutter_rock2.isOnScreen()) {
        $.nutter_rock2.setObjKillPlayerAnyMeans($.player1);
        $.nutter_doing_stuff_rock1 = 1;
      }
      if ($.flag_nutter_in_car_rock1 === 0 && $.nutter_rock2.isInAnyCar()) {
        $.nutter_rock2.setObjNoObj();
        $.car_rock2 = $.nutter_rock2.storeCarIsIn();
        $.car_rock2.addUpsidedownCheck();
        StuckCarCheck.Add($.car_rock2, 0.1, 2000);
        $.car_rock2.setCruiseSpeed(30.0);
        $.car_rock2.setDrivingStyle(DrivingMode.AvoidCars);
        $.car_rock2.wanderRandomly();
        $.nutter_doing_stuff_rock1 = 0;
        $.flag_nutter_in_car_rock1 = 1;
      }
      if ($.flag_nutter_in_car_rock1 === 1) {
        if (
          !Car.IsDead($.car_rock2) &&
          ($.car_rock2.isStuckOnRoof() || StuckCarCheck.IsCarStuck($.car_rock2) || $.car_rock2.isOnFire())
        ) {
          $.nutter_rock2.setObjLeaveCar($.car_rock2);
          $.nutter_doing_stuff_rock1 = 0;
        }
        if (!$.nutter_rock2.isInAnyCar()) {
          $.car_rock2.removeUpsidedownCheck();
          StuckCarCheck.Remove($.car_rock2);
          $.car_rock2.markAsNoLongerNeeded();
          $.nutter_been_in_car_once_rock2 = 0;
          $.nutter_doing_stuff_rock1 = 0;
          $.flag_nutter_in_car_rock1 = 0;
        }
      }
    }

    if ($.flag_truck1_created_rock2 === 0 && $.flag_car_coords_rock2 >= 13) {
      $.trashcar1_rock2 = Car.Create(TRASH, $.trashcar1_x_rock2, $.trashcar1_y_rock2, $.trashcar1_z_rock2);
      $.trashcar1_rock2.setHeading(TRASH_SPAWN.heading);
      $.flag_truck1_created_rock2 = 1;
    }
    if ($.flag_truck1_created_rock2 === 1 && !Car.IsDead($.trashcar1_rock2)) {
      if (
        $.flag_truck1_moved_rock2 === 0 &&
        $.flag_car_coords_rock2 >= 13 &&
        $.player1.isInArea3D(-717.148, 1014.399, 8.0, -655.46, 1172.155, 15.0, false)
      ) {
        $.trashcar1_rock2.setCruiseSpeed(40.0);
        $.trashcar1_rock2.gotoCoordinates($.trashcar1_goto_x_rock2, $.trashcar1_goto_y_rock2, $.trashcar1_goto_z_rock2);
        $.flag_truck1_moved_rock2 = 1;
      } else if (
        $.flag_truck1_moved_rock2 === 1 &&
        $.trashcar1_rock2.locate3D($.trashcar1_goto_x_rock2, $.trashcar1_goto_y_rock2, $.trashcar1_goto_z_rock2, 2.0, 2.0, 2.0, false)
      ) {
        $.trashcar1_rock2.setCruiseSpeed(20.0);
        $.trashcar1_rock2.wanderRandomly();
        $.trashcar1_rock2.markAsNoLongerNeeded();
        $.flag_truck1_moved_rock2 = 2;
      }
    }
  }

  $.radar_blip_nutter_rock2.remove();
  $.flag_rock_mission2_passed = 1;
}

async function runRock2Body(): Promise<void> {
  initRock2State();

  Path.SwitchRoadsOff(-875.1, 1156.89, 8.0, -662.04, 738.48, 20.0);
  World.ClearAreaOfCars(-875.1, 1156.89, 8.0, -662.04, 738.48, 20.0);
  World.ClearAreaOfChars(-875.1, 1156.89, 8.0, -662.04, 738.48, 20.0);
  World.ClearArea(SIGNING_POS.x, SIGNING_POS.y, SIGNING_POS.z, 30.0, true);

  await playRock2Cutscene();

  Streaming.LoadSpecialCharacter(6, 'psycho');
  Streaming.RequestAnimation('RIOT');
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'ROK2_01' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'PSYCH_1' as any);
  await loadModels(...ROCK2_MODELS);
  while (
    !Streaming.HasSpecialCharacterLoaded(6) ||
    !Streaming.HasAnimationLoaded('RIOT') ||
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
  ) {
    await asyncWait(0);
  }

  $.lovefist_limo_rock2 = Car.Create(LOVEFIST, LIMO_SPAWN.x, LIMO_SPAWN.y, LIMO_SPAWN.z);
  $.lovefist_limo_rock2.setHeading(LIMO_SPAWN.heading);
  $.limo_blip_rock2 = Blip.AddForCar($.lovefist_limo_rock2);

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (Car.IsDead($.lovefist_limo_rock2)) {
      Text.PrintNow('RBM2_2', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }

  Text.PrintNow('RBM2_1', 5000, TextStyle.Middle);
  while (!$.player1.isInCar($.lovefist_limo_rock2)) {
    await asyncWait(0);
    if (Car.IsDead($.lovefist_limo_rock2)) {
      Text.PrintNow('RBM2_2', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }

  $.flag_player_in_limo_rock2 = 1;
  $.limo_blip_rock2.remove();
  Audio.SetMissionAudioPosition(MissionAudioSlot.Slot1, -875.225, 755.786, 11.092);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);

  spawnSigningCrowd();
  await waitForLimoArrivalAtSigning();
  await runSigningAmbushCutscene();
  await runPsychoChaseLoop();
}

function cleanupRock2(): void {
  let i, ped;

  if ($.lovefist_limo_rock2 && !Car.IsDead($.lovefist_limo_rock2)) {
    $.lovefist_limo_rock2.markAsNoLongerNeeded();
  }
  if ($.security1_rock2 && !Char.IsDead($.security1_rock2)) {
    $.security1_rock2.clearAllAnims();
    $.security1_rock2.clearWaitState();
  }
  if ($.security2_rock2 && !Char.IsDead($.security2_rock2)) {
    $.security2_rock2.clearAllAnims();
    $.security2_rock2.clearWaitState();
  }
  for (i = 0; i < groupies.length; i++) {
    ped = groupies[i];
    if (!Char.IsDead(ped)) {
      ped.clearAllAnims();
      ped.clearWaitState();
    }
  }
  if ($.nutter_rock2) {
    if (!Char.IsDead($.nutter_rock2)) {
      $.nutter_rock2.clearAllAnims();
      $.nutter_rock2.clearWaitState();
    }
    $.nutter_rock2.removeElegantly();
  }

  Streaming.RemoveAnimation('RIOT');
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Path.SwitchRoadsOn(-875.1, 1156.89, 8.0, -662.04, 738.48, 20.0);

  if ($.radar_blip_nutter_rock2) $.radar_blip_nutter_rock2.remove();
  if ($.radar_blip_coord1_rock2) $.radar_blip_coord1_rock2.remove();
  if ($.limo_blip_rock2) $.limo_blip_rock2.remove();

  Streaming.UnloadSpecialCharacter(6);
  releaseModels(...ROCK2_MODELS);
  $.timer_mobile_start = Clock.GetGameTimer();

  if ($.car_rock2 && !Car.IsDead($.car_rock2)) {
    $.car_rock2.removeUpsidedownCheck();
    StuckCarCheck.Remove($.car_rock2);
  }
}

export default async function () {
  await runMission(
    {
      name: 'side/rock2.ts',
      textTable: 'ROCK2',
      passedKey: 'ROCK_2',
      reward: 4000,
      progress: 1,
      dropoff: { x: -860.688, y: 1169.914, z: 9.997, heading: 185.46 },
    },
    runRock2Body,
    cleanupRock2
  );
}
