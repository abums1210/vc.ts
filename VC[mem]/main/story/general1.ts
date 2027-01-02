import {
  Button,
  Fade,
  MissionAudioSlot,
  PadId,
  PedType,
  PlayerMood,
  ScriptSound,
  TextStyle,
  WaitState,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  clearArea,
  createObjectAt,
  loadModels,
  loadSpecialChars,
  releaseModels,
  runCutscene,
  runMission,
  setFixedCamera,
  unloadSpecialChars,
  vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';
import { cloth6 } from '../ambient/pickups.ts';

const GEN1_DROPOFF: Transform = { x: -163.0, y: -1439.4, z: 9.0, heading: 201.5 };

const CARGO_SHIP_LODS: readonly number[] = [
  LODCARGOSHP03,
  LODCARGOSHP04,
  LODCARGOSHP05,
  LODCARGOSHP24,
  LODCARGOSHP25,
  LODCARGOSHP28,
  LODCARGOSHP32,
  LODCARGOSHP35,
  LODCARGOSHP41,
  LODCARGOSHP47,
  LODCARGOSHP50,
  LODCARGOSHP51,
  LODCARGOSHP64,
  LODCARGOSHP70,
  LODCARGOSHP71,
  LODCARGOSHP72,
  LODCARGOSHP73,
  LODARGOHULL2,
];

const COL1_LINES: CutsceneLine[] = [
  { time: 1250, key: 'GEN1_A' },
  { time: 3050, key: 'GEN1_B' },
  { time: 4110, key: 'GEN1_C' },
  { time: 8180, key: 'GEN1_D' },
  { time: 10130, key: 'GEN1_E' },
  { time: 17220, key: 'GEN1_F' },
  { time: 23040, key: 'GEN1_G' },
  { time: 25170, key: 'GEN1_H' },
  { time: 28100, key: 'GEN1_I' },
  { time: 34160, key: 'GEN1_J' },
];

const ROOF_WAYPOINTS: readonly { x: number; y: number }[] = [
  { x: 466.1, y: 42.7 },
  { x: 472.3, y: 42.8 },
  { x: 472.5, y: 35.9 },
  { x: 464.0, y: 35.6 },
  { x: 463.0, y: 31.6 },
];

function setCargoShipLodsVisible(visible: boolean): void {
  let i: number;

  for (i = 0; i < CARGO_SHIP_LODS.length; i++) {
    World.SetVisibilityOfClosestObjectOfType(-647.0, -1323.0, 19.9, 100.0, CARGO_SHIP_LODS[i], visible);
  }
}

function isPlayerInPenthouseArea(): boolean {
  return $.player1.isInArea3D(434.7, 51.5, 45.6, 480.4, 12.0, 24.0, false);
}

function updateGoonsAttackPlayer(): void {
  let pos: Vec3;

  if (TIMERA > 500) {
    if (!Char.IsDead($.gonzalez_goon1)) {
      if (!$.player1.locateAnyMeansChar3D($.gonzalez_goon1, 7.0, 7.0, 7.0, false)) {
        pos = $.player1.getCoordinates();
        if (!$.gonzalez_goon1.isWanderPathClear(pos.x, pos.y, pos.z, 1.0)) {
          $.gonzalez_goon1.followPath(pos.x, pos.y, pos.z, 1.0, 1);
        } else {
          $.gonzalez_goon1.setObjRunToCoord(pos.x, pos.y);
        }
      } else {
        $.gonzalez_goon1.setObjKillPlayerOnFoot($.player1);
      }
    }
    TIMERA = 0;
  }

  if (TIMERB > 500) {
    if (!Char.IsDead($.gonzalez_goon2)) {
      if (!$.player1.locateAnyMeansChar3D($.gonzalez_goon2, 7.0, 7.0, 7.0, false)) {
        pos = $.player1.getCoordinates();
        if (!$.gonzalez_goon2.isWanderPathClear(pos.x, pos.y, pos.z, 1.0)) {
          $.gonzalez_goon2.followPath(pos.x, pos.y, pos.z, 1.0, 1);
        } else {
          $.gonzalez_goon2.setObjRunToCoord(pos.x, pos.y);
        }
      } else {
        $.gonzalez_goon2.setObjKillPlayerOnFoot($.player1);
      }
    }
    TIMERB = 0;
  }
}

async function playDialogueLine(
  audioKey: string,
  textKey: string,
  checkChar: Char,
  skippable = false
): Promise<boolean> {
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, audioKey as any);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
    if (!skippable && Char.IsDead(checkChar)) {
      return false;
    }
  }
  Text.PrintNow(textKey, 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && !Char.IsDead(checkChar)) {
    await asyncWait(0);
    if (skippable) {
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        if ($.button_pressed === 1) {
          $.button_pressed = 0;
          return true;
        }
      } else if ($.button_pressed === 0) {
        $.button_pressed = 1;
      }
    }
  }
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Text.ClearThisPrint(textKey);
  return false;
}

async function waitForPenthouseEntrance(): Promise<void> {
  $.player1.giveWeapon(WeaponType.Chainsaw, 1);
  $.gonzalez_house = Blip.AddForCoord(476.8, 30.4, 11.0);

  $.ped_dead1 = Char.CreateRandom(-242.8, -1342.5, 7.1);
  $.ped_dead1.setHeading(204.5);
  $.ped_dead2 = Char.CreateRandom(-240.8, -1344.1, 7.1);
  $.ped_dead2.setHeading(89.6);
  $.ped_dead3 = Char.CreateRandom(-242.3, -1344.7, 7.1);
  $.ped_dead3.setHeading(349.2);
  Game.SetCharsChatting($.ped_dead1, $.ped_dead2, 86400000);
  Game.SetCharsChatting($.ped_dead3, $.ped_dead2, 86400000);

  $.bottom_sexpad_doors.delete();
  $.bottom_sexpad_doors_open = createObjectAt(spad_dr_open3, vec3(464.663, 30.336, 23.881), true);
  $.middle_sexpad_doors.delete();
  $.middle_sexpad_doors_open = createObjectAt(spad_dr_open2, vec3(461.961, 31.436, 31.24), true);
  $.top_sexpad_doors.delete();
  $.top_sexpad_doors_open = createObjectAt(spad_dr_open1, vec3(454.321, 31.436, 35.198), true);
  $.pool_cover = createObjectAt(sexypoolcover, vec3(470.68, 30.336, 30.19), true);

  Camera.DoFade(1500, Fade.In);
  TIMERB = 0;
  Text.PrintNow('GEN1_05', 5000, TextStyle.Middle);

  while (!$.player1.isInArea3D(476.5, 27.3, 11.28, 474.8, 33.0, 14.3, false)) {
    await asyncWait(0);
    if ($.del_peds === 0 && !$.player1.isInZone('BEACH1')) {
      $.ped_dead1.markAsNoLongerNeeded();
      $.ped_dead2.markAsNoLongerNeeded();
      $.ped_dead3.markAsNoLongerNeeded();
      $.del_peds = 1;
    }
    if ($.player1.isShooting()) {
      if (!Char.IsDead($.ped_dead1)) {
        $.ped_dead1.markAsNoLongerNeeded();
      }
      if (!Char.IsDead($.ped_dead2)) {
        $.ped_dead2.markAsNoLongerNeeded();
      }
      if (!Char.IsDead($.ped_dead3)) {
        $.ped_dead3.markAsNoLongerNeeded();
      }
    }
    Sphere.Draw(475.5, 30.3, 11.0, 3.0);
  }

  Text.ClearPrints();
  $.gonzalez_house.remove();
}

async function runPenthouseIntroCutscene(): Promise<void> {
  let skipped = false;

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.player1.giveWeapon(WeaponType.Chainsaw, 1);
  $.player1.setCurrentWeapon(WeaponType.Chainsaw);

  $.gonzalez = Char.Create(PedType.CivMale, SPECIAL01, 466.0, 38.2, 32.0);
  $.gonzalez.clearThreatSearch();
  $.gonzalez.setHealth(150);
  $.gonzalez.setOnlyDamagedByPlayer(true);
  $.gonzalez.setAnimGroup(50);

  $.gonzalez_goon1 = Char.Create(PedType.CivMale, CLa, 466.1, 40.1, 32.0);
  $.gonzalez_goon1.clearThreatSearch();
  $.gonzalez_goon1.setHeading(180.0);
  Game.SetCharsChatting($.gonzalez, $.gonzalez_goon1, 9999999);

  $.gonzalez_goon2 = Char.Create(PedType.CivMale, CLa, 464.3, 43.7, 32.0);
  $.gonzalez_goon2.clearThreatSearch();

  $.scplayer.setObjRunToCoord(475.7, 30.3);
  TIMERA = 0;
  while (TIMERA <= 5000) {
    await asyncWait(0);
    if (!Char.IsDead($.scplayer) && $.scplayer.isObjectivePassed()) {
      $.scplayer.setObjWaitOnFoot();
      break;
    }
  }

  $.scplayer.setObjNoObj();
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  $.player1.setCoordinates(454.4, 31.3, 33.86);
  $.player1.setHeading(270.0);
  setFixedCamera(vec3(468.1, 41.0, 33.5), vec3(461.0, 32.8, 33.0));
  Camera.DoFade(500, Fade.In);

  TIMERA = 0;
  if (!Char.IsDead($.scplayer)) {
    $.scplayer.setObjGotoCoordOnFoot(460.7, 27.5);
  }

  while (!$.player1.locateAnyMeans2D(460.7, 27.5, 0.5, 0.5, false) && TIMERA < 5000) {
    await asyncWait(0);
    if ($.player1.locateAnyMeans2D(460.7, 27.5, 4.0, 4.0, false)) {
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        if ($.button_pressed === 1) {
          $.button_pressed = 0;
          skipped = true;
          break;
        }
      } else if ($.button_pressed === 0) {
        $.button_pressed = 1;
      }
    }
  }

  if (!skipped) {
    if (!Char.IsDead($.gonzalez)) {
      $.scplayer.setObjNoObj();
      $.player1.turnToFaceChar($.gonzalez);
    }
    $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
    skipped = await playDialogueLine('COL1_5', 'GEN1_10', $.gonzalez, true);
  }

  if (!skipped) {
    $.scplayer.setWaitState(WaitState.False, 100);
    if (!Char.IsDead($.gonzalez)) {
      $.gonzalez.setWaitState(WaitState.False, 100);
      $.gonzalez.turnToFacePlayer($.player1);
      $.gonzalez.setWaitState(WaitState.False, 100);
    }
    if (!Char.IsDead($.gonzalez_goon1)) {
      $.gonzalez_goon1.setObjNoObj();
    }
    setFixedCamera(vec3(462.4, 23.3, 36.2), vec3(459.2, 33.1, 34.0));
    skipped = await playDialogueLine('COL1_1', 'GEN1_06', $.gonzalez, true);
  }

  if (!skipped) {
    if (!Char.IsDead($.gonzalez)) {
      $.gonzalez.setWaitState(WaitState.False, 100);
      $.gonzalez.setObjRunToCoord(466.1, 42.7);
    }
    if (!Char.IsDead($.gonzalez_goon1)) {
      $.gonzalez_goon1.setObjKillPlayerOnFoot($.player1);
    }
    if (!Char.IsDead($.gonzalez_goon2)) {
      $.gonzalez_goon2.setObjKillPlayerOnFoot($.player1);
    }
    $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
    await playDialogueLine('COL1_6', 'GEN1_11', $.gonzalez, true);
    $.scplayer.setWaitState(WaitState.False, 100);
  }

  $.top_sexpad_doors.delete();
  $.top_sexpad_doors_open.delete();
  $.top_sexpad_doors = createObjectAt(spad_dr_closed1, vec3(465.375, 30.336, 33.181), true);
  $.player1.setCoordinates(460.7, 27.5, 33.8);
  Text.ClearPrints();
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  $.scplayer.setObjNoObj();
  $.scplayer.setWaitState(WaitState.False, 100);
  if (!Char.IsDead($.gonzalez_goon1)) {
    $.gonzalez_goon1.setObjKillPlayerOnFoot($.player1);
  }
  if (!Char.IsDead($.gonzalez_goon2)) {
    $.gonzalez_goon2.setObjKillPlayerOnFoot($.player1);
  }
  if (!Char.IsDead($.gonzalez)) {
    $.gonzalez.setWaitState(WaitState.False, 100);
    $.gonzalez_blip = Blip.AddForChar($.gonzalez);
  }
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  TIMERA = 0;
  TIMERB = 250;
}

async function chaseGonzalezUpstairs(): Promise<boolean> {
  let wp: { x: number; y: number };

  while (true) {
    await asyncWait(0);
    if (Char.IsDead($.gonzalez)) {
      return true;
    }

    wp = ROOF_WAYPOINTS[$.where_gonzalez];
    if ($.gonzalez.locateAnyMeans2D(wp.x, wp.y, 1.0, 1.0, false)) {
      if ($.where_gonzalez === 4) {
        $.gonzalez.setObjNoObj();
        $.gonzalez.setStayInSamePlace(true);
        return false;
      }
      if ($.where_gonzalez === 2 && isPlayerInPenthouseArea()) {
        await playDialogueLine('COL1_2', 'GEN1_07', $.gonzalez);
      }
      $.where_gonzalez++;
      if (!Char.IsDead($.gonzalez)) {
        $.gonzalez.setObjRunToCoord(ROOF_WAYPOINTS[$.where_gonzalez].x, ROOF_WAYPOINTS[$.where_gonzalez].y);
      }
    } else {
      $.gonzalez.setObjRunToCoord(wp.x, wp.y);
    }

    updateGoonsAttackPlayer();
  }
}

async function runGonzalezDownstairsCutscene(): Promise<void> {
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  setFixedCamera(vec3(470.2, 37.1, 34.2), vec3(460.1, 31.0, 32.0));
  TIMERA = 0;

  while (TIMERA <= 3000) {
    await asyncWait(0);
    if (!Char.IsDead($.gonzalez)) {
      if ($.gonzalez.locateAnyMeans2D(457.8, 31.4, 1.0, 1.0, false)) {
        $.gonzalez.setObjNoObj();
        break;
      }
      $.gonzalez.setObjRunToCoord(457.8, 31.4);
    }
  }

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  if (!Char.IsDead($.gonzalez)) {
    $.gonzalez.setCoordinates(474.7, 29.9, 11.07);
    $.gonzalez.setHeading(92.5);
  }

  Camera.DoFade(500, Fade.In);
  setFixedCamera(vec3(484.2, 37.0, 12.8), vec3(479.7, 27.5, 11.5));

  if (!Char.IsDead($.gonzalez)) {
    $.gonzalez.setStayInSamePlace(false);
    $.gonzalez.setObjRunToCoord(482.8, 30.9);
  }

  await playDialogueLine('COL1_3', 'GEN1_08', $.gonzalez);

  if (!Char.IsDead($.gonzalez)) {
    $.gonzalez.turnToFaceCoord(474.7, 29.9, 11.07);
  }
  await asyncWait(1000);

  if (!Char.IsDead($.gonzalez)) {
    $.gonzalez.setObjRunToCoord(402.1, -462.2);
  }
  if (isPlayerInPenthouseArea()) {
    $.scplayer.setCoordinates(474.7, 29.9, 11.07);
    $.scplayer.setHeading(92.5);
  }
  $.scplayer.setStayInSamePlace(false);
  $.scplayer.setObjRunToCoord(482.8, 30.9);

  await playDialogueLine('COL1_7', 'GEN1_12', $.gonzalez);
  await asyncWait(1500);

  $.bottom_sexpad_doors_open.delete();
  $.bottom_sexpad_doors.delete();
  $.bottom_sexpad_doors = createObjectAt(spad_dr_closed3, vec3(464.663, 30.336, 23.881), true);
  $.scplayer.setObjNoObj();
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Hud.SwitchWidescreen(false);
  Text.PrintNow('GEN1_05', 5000, TextStyle.Middle);
  TIMERA = 0;
  TIMERB = 250;
}

async function runPoliceStationFailCutscene(): Promise<never> {
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Hud.SwitchWidescreen(true);
  $.flag_player_on_colonel1_mission = 1;
  Streaming.LoadScene(393.5, -476.4, 12.3);
  clearArea(vec3(405.5, -473.2, 9.0), 30.0);
  setFixedCamera(vec3(403.96, -463.42, 15.2), vec3(396.33, -472.82, 11.8));

  if ($.player1.locateAnyMeans3D(398.3, -469.8, 11.9, 15.0, 15.0, 15.0, false)) {
    $.player1.setCoordinates(401.6179, -464.7001, 9.6664);
  }
  if (isPlayerInPenthouseArea()) {
    $.player1.setCoordinates(479.5, 30.11, 10.07);
    $.player1.setHeading(274.5);
  }
  if (!Char.IsDead($.gonzalez)) {
    $.gonzalez.setObjNoObj();
    $.gonzalez.setCoordinates(405.5, -473.2, 9.0);
    $.gonzalez.setHeading(49.0);
  }

  await asyncWait(1000);
  if (!Char.IsDead($.gonzalez)) {
    $.gonzalez.followPath(393.5, -476.4, 12.3, 1.0, 1);
  }
  await asyncWait(3000);

  $.flag_player_on_colonel1_mission = 0;
  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  $.gonzalez.delete();
  Hud.SwitchWidescreen(false);
  Text.PrintNow('GEN1_18', 5000, TextStyle.Middle);
  return FAIL('mission_failed');
}

async function chaseGonzalezOnStreet(): Promise<void> {
  let pos: Vec3;

  while (!Char.IsDead($.gonzalez)) {
    await asyncWait(0);

    if (TIMERA > 500) {
      if (!$.gonzalez.isWanderPathClear(402.1, -462.2, 10.1, 1.0)) {
        $.gonzalez.followPath(402.1, -462.2, 10.1, 1.0, 1);
      } else {
        $.gonzalez.setObjRunToCoord(402.1, -462.2);
      }
      if (!Char.IsDead($.gonzalez_goon1)) {
        if (!$.player1.locateAnyMeansChar3D($.gonzalez_goon1, 5.0, 5.0, 5.0, false)) {
          pos = $.player1.getCoordinates();
          if (!$.gonzalez_goon1.isWanderPathClear(pos.x, pos.y, pos.z, 1.0)) {
            $.gonzalez_goon1.followPath(pos.x, pos.y, pos.z, 1.0, 1);
          } else {
            $.gonzalez_goon1.setObjRunToCoord(pos.x, pos.y);
          }
        } else {
          $.gonzalez_goon1.setObjKillPlayerOnFoot($.player1);
        }
      }
      TIMERA = 0;
    }

    if (TIMERB > 500) {
      if (!Char.IsDead($.gonzalez_goon2)) {
        if (!$.player1.locateAnyMeansChar3D($.gonzalez_goon2, 5.0, 5.0, 5.0, false)) {
          pos = $.player1.getCoordinates();
          if (!$.gonzalez_goon2.isWanderPathClear(pos.x, pos.y, pos.z, 1.0)) {
            $.gonzalez_goon2.followPath(pos.x, pos.y, pos.z, 1.0, 1);
          } else {
            $.gonzalez_goon2.setObjRunToCoord(pos.x, pos.y);
          }
        } else {
          $.gonzalez_goon2.setObjKillPlayerOnFoot($.player1);
        }
      }
      TIMERB = 0;
    }

    if ($.move_gonzalez_goons === 0 && !isPlayerInPenthouseArea()) {
      if (!Char.IsDead($.gonzalez_goon1)) {
        $.gonzalez_goon1.setCoordinates(477.0, 28.7, 11.0);
        $.gonzalez_goon1.setHeading(272.4);
      }
      if (!Char.IsDead($.gonzalez_goon2)) {
        $.gonzalez_goon2.setCoordinates(477.0, 32.7, 11.0);
        $.gonzalez_goon2.setHeading(272.4);
      }
      $.move_gonzalez_goons = 1;
    }

    if ($.player1.locateAnyMeansChar2D($.gonzalez, 5.0, 5.0, false)) {
      if ($.where_gonzalez === 4) {
        $.where_gonzalez = 5;
      } else if ($.where_gonzalez === 6) {
        $.where_gonzalez = 7;
      }
    }

    if ($.where_gonzalez === 5) {
      await playDialogueLine('COL1_4', 'GEN1_09', $.gonzalez);
      $.where_gonzalez = 6;
    }
    if (Char.IsDead($.gonzalez)) {
      break;
    }
    if ($.where_gonzalez === 7 && $.player1.locateAnyMeansChar2D($.gonzalez, 5.0, 5.0, false)) {
      await playDialogueLine('COL1_8', 'GEN1_13', $.gonzalez);
      $.where_gonzalez = 8;
    }
    if (!Char.IsDead($.gonzalez) && $.gonzalez.locateAnyMeans3D(398.3, -469.8, 11.9, 15.0, 15.0, 15.0, false)) {
      await runPoliceStationFailCutscene();
    }
  }
}

async function escapeAndPayNSpray(): Promise<void> {
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
  Text.PrintNow('GEN1_19', 5000, TextStyle.Middle);
  $.player1.alterWantedLevelNoDrop(2);
  $.gonzalez_blip.remove();
  if ($.where_gonzalez !== 1) {
    $.where_gonzalez = 0;
  }

  if (isPlayerInPenthouseArea()) {
    $.top_sexpad_doors.delete();
    $.top_sexpad_doors_open = createObjectAt(spad_dr_open1, vec3(454.321, 31.436, 35.198), true);
  }

  Text.Print('GEN1_23', 10000, TextStyle.Middle);
  while (isPlayerInPenthouseArea()) {
    await asyncWait(0);
    Sphere.Draw(461.7, 31.5, 29.9, 3.0);
    Sphere.Draw(454.1, 31.3, 33.8, 3.0);
    if (
      $.player1.isInArea3D(463.22, 32.4, 30.2, 462.04, 30.47, 32.5, false) ||
      $.player1.isInArea3D(455.9, 30.33, 33.83, 454.15, 32.56, 36.57, false)
    ) {
      Camera.SetFadingColor(0, 0, 1);
      Camera.DoFade(500, Fade.Out);
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }
      $.top_sexpad_doors_open.delete();
      $.middle_sexpad_doors_open.delete();
      $.bottom_sexpad_doors_open.delete();
      $.top_sexpad_doors.delete();
      $.middle_sexpad_doors.delete();
      $.bottom_sexpad_doors.delete();
      $.top_sexpad_doors = createObjectAt(spad_dr_closed1, vec3(465.375, 30.336, 33.181), true);
      $.middle_sexpad_doors = createObjectAt(spad_dr_closed2, vec3(465.375, 30.336, 33.181), true);
      $.bottom_sexpad_doors = createObjectAt(spad_dr_closed3, vec3(464.663, 30.336, 23.881), true);
      $.player1.setCoordinates(479.5, 30.11, 10.07);
      $.player1.setHeading(274.5);
      Camera.DoFade(500, Fade.In);
    }
  }
  Text.ClearThisPrint('GEN1_23');

  while (true) {
    Text.Print('GEN1_20', 10000, TextStyle.Middle);
    while (!$.player1.isInAnyCar()) {
      await asyncWait(0);
      updateGoonsAttackPlayer();
    }
    Text.ClearThisPrint('GEN1_20');
    Text.Print('GEN1_21', 5000, TextStyle.Middle);
    Game.SetFreeResprays(true);
    $.gen1_spray_shop_blip = Blip.AddForCoord(327.2, 429.9, 10.3);

    while ($.player1.isInAnyCar()) {
      await asyncWait(0);
      if ($.respray_garage4.hasResprayHappened() || $.respray_garage5.hasResprayHappened()) {
        $.gen1_spray_shop_blip.remove();
        await asyncWait(4000);
        Text.ClearThisPrint('GEN1_22');
        return;
      }
      if (!$.player1.isWantedLevelGreater(0)) {
        return;
      }
      if (
        $.where_gonzalez === 0 &&
        $.player1.locateAnyMeans3D(327.2, 429.9, 10.3, 2.5, 2.5, 2.5, true)
      ) {
        Text.PrintHelp('GEN1_22');
        $.where_gonzalez = 1;
      }
      updateGoonsAttackPlayer();
    }

    $.gen1_spray_shop_blip.remove();
  }
}

async function general1Body(): Promise<void> {
  let yachtPos: Vec3;
  let csOffset: Vec3;
  let killedUpstairs: boolean;

  Text.ClearThisPrint('M_FAIL');
  $.where_gonzalez = 0;
  $.move_gonzalez_goons = 0;
  $.help_spray_msg = 0;
  $.gen1_text = 0;
  $.del_peds = 0;

  setCargoShipLodsVisible(false);
  yachtPos = $.the_yacht.getCoordinates();
  csOffset = vec3(yachtPos.x + 0.003, yachtPos.y - 1.381, yachtPos.z + 3.149);
  await loadModels(big_poly_tings);
  $.the_yacht3 = createObjectAt(big_poly_tings, yachtPos);

  await runCutscene({
    name: 'col_1',
    offset: csOffset,
    sceneLoadPos: csOffset,
    endTime: 42112,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CScolo', anim: 'CScolo' },
      { slot: 3, specialId: SPECIAL03, model: 'Cgona', anim: 'cgona' },
      { slot: 4, specialId: SPECIAL04, model: 'cservrb', anim: 'cservrb' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'lobtray', anim: 'lobtray' },
      { cutObjId: CUTOBJ02, model: 'lobster', anim: 'lobster' },
      { cutObjId: CUTOBJ03, model: 'coknife', anim: 'coknife' },
      { cutObjId: CUTOBJ04, model: 'coltray', anim: 'coltray' },
    ],
    lines: COL1_LINES,
  });

  $.the_yacht3.delete();
  releaseModels(big_poly_tings);
  setCargoShipLodsVisible(true);

  Streaming.RequestCollision(-244.2799, -1360.6704);
  clearArea(vec3(-244.2799, -1360.6704, 7.0786), 1.0);
  $.player1.setCoordinates(-244.2799, -1360.6704, 7.0786);
  $.player1.setHeading(279.1362);
  Camera.SetBehindPlayer();
  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.SetBehindPlayer();

  $.player1.setMood(PlayerMood.PissedOff, 60000);
  Weather.ForceNow(WeatherType.ExtraSunny);

  await loadModels(chnsaw, CLa);
  await loadSpecialChars([[1, 'IGGonz']]);
  Streaming.LoadAllModelsNow();
  Path.SwitchPedRoadsOff(479.9, -1.4, 11.0, 450.3, 59.5, 40.0);

  await waitForPenthouseEntrance();
  await runPenthouseIntroCutscene();

  killedUpstairs = await chaseGonzalezUpstairs();
  if (!killedUpstairs) {
    await runGonzalezDownstairsCutscene();
    await chaseGonzalezOnStreet();
  }

  await escapeAndPayNSpray();

  Text.ClearPrints();
  $.clothes_pickup7 = Pickup.CreateClothes(414.3, 1042.0, 25.4, 8);
  $.clothes7_created = 1;
  void cloth6();
  $.machete_in_stock = 1;
  $.flag_general_mission1_passed = 1;
}

function general1Cleanup(): void {
  $.player1.setControl(true);
  $.gonzalez.removeElegantly();
  unloadSpecialChars(1);
  releaseModels(CLa, chnsaw);
  Game.SetFreeResprays(false);
  Weather.Release();
  $.flag_player_on_colonel1_mission = 0;

  $.top_sexpad_doors_open.delete();
  $.middle_sexpad_doors_open.delete();
  $.bottom_sexpad_doors_open.delete();
  $.top_sexpad_doors.delete();
  $.middle_sexpad_doors.delete();
  $.bottom_sexpad_doors.delete();
  $.top_sexpad_doors = createObjectAt(spad_dr_closed1, vec3(465.375, 30.336, 33.181), true);
  $.middle_sexpad_doors = createObjectAt(spad_dr_closed2, vec3(465.375, 30.336, 33.181), true);
  $.bottom_sexpad_doors = createObjectAt(spad_dr_closed3, vec3(464.663, 30.336, 23.881), true);
  $.pool_cover.delete();

  $.gonzalez_house.remove();
  $.gonzalez_blip.remove();
  $.gen1_spray_shop_blip.remove();
  $.timer_mobile_start = Clock.GetGameTimer();
  Path.SwitchPedRoadsOn(479.9, -1.4, 11.0, 450.3, 59.5, 40.0);
}

export default async function (): Promise<void> {
  await runMission(
    {
      name: 'story/general1.ts',
      textTable: 'GENERA1',
      passedKey: 'COL_1',
      reward: 250,
      progress: 1,
      dropoff: GEN1_DROPOFF,
    },
    general1Body,
    general1Cleanup
  );
}
