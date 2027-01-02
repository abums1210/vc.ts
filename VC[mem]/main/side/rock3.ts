import {
  Button,
  CarLock,
  CounterDisplay,
  Fade,
  Interior,
  MissionAudioSlot,
  PadId,
  PedType,
  PlayerMood,
  RadioChannel,
  SwitchType,
  TextStyle,
  WaitState,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Transform, type Vec3, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface ConcertStageStep {
  time: number;
  textKey: string | null;
  clearPrints?: boolean;
  fadeOut?: boolean;
  camPos?: Vec3;
  camLook?: Vec3;
  percyState?: WaitState;
  dickState?: WaitState;
}

const LIMO_SPAWN: Transform = { x: -872.155, y: 1151.921, z: 11.054, heading: 177.458 };
const VENUE_POS: Vec3 = { x: -870.933, y: 1053.342, z: 9.9 };
const OUTSIDE_VENUE_TRANSFORM: Transform = { x: -885.396, y: 1054.467, z: 12.583, heading: 280.871 };

const ROCK3_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 374, key: 'RBM3_A' },
  { time: 4104, key: 'RBM3_B' },
  { time: 4760, key: 'RBM3_C' },
  { time: 6489, key: 'RBM3_D' },
  { time: 8719, key: 'RBM3_E' },
  { time: 9730, key: 'RBM3_F' },
  { time: 12434, key: 'RBM3_G' },
  { time: 13952, key: 'RBM3_H' },
  { time: 15620, key: 'RBM3_I' },
  { time: 16985, key: 'RBM3_J' },
  { time: 21240, key: 'RBM3_K' },
  { time: 26029, key: 'RBM3_L' },
];

const CONCERT_STAGE_STEPS: ConcertStageStep[] = [
  {
    time: 16980,
    textKey: 'ROK3_73',
    camPos: { x: -926.72, y: 1048.895, z: 13.04 },
    camLook: { x: -926.32, y: 1049.811, z: 13.075 },
    percyState: WaitState.PlayAnimChat,
  },
  { time: 18851, textKey: 'ROK3_62' },
  { time: 22311, textKey: 'ROK3_63' },
  {
    time: 24834,
    textKey: 'ROK3_64',
    camPos: { x: -919.641, y: 1050.383, z: 14.67 },
    camLook: { x: -919.783, y: 1051.364, z: 14.799 },
    percyState: WaitState.False,
  },
  { time: 28433, textKey: 'ROK3_65', dickState: WaitState.PlayAnimChat },
  { time: 32395, textKey: 'ROK3_66', dickState: WaitState.False },
  { time: 36052, textKey: 'ROK3_67' },
  {
    time: 37237,
    textKey: 'ROK3_68',
    camPos: { x: -926.72, y: 1048.895, z: 13.04 },
    camLook: { x: -926.32, y: 1049.811, z: 13.075 },
    percyState: WaitState.PlayAnimChat,
  },
  { time: 40045, textKey: 'ROK3_69' },
  { time: 42415, textKey: 'ROK3_70', percyState: WaitState.PlayAnimChat },
  { time: 44776, textKey: 'ROK3_71', percyState: WaitState.PlayAnimChat },
  { time: 49873, textKey: null, clearPrints: true, fadeOut: true, percyState: WaitState.False },
];

function initRock3State(): void {
  $.speed_bar_rock3 = 0;
  $.speed_bar_float_rock3 = 100.0;
  $.limo_speed_rock3 = 0.0;
  $.audio_slot_rock3 = MissionAudioSlot.Slot1;
  $.flag_audio_finished_rock3 = 0;
  $.flag_car_dead_rock3 = 0;
  $.flag_blip_added_rock3 = 0;
  $.flag_jezz_dead_rock3 = 0;
  $.flag_dick_dead_rock3 = 0;
  $.flag_percy_dead_rock3 = 0;
  $.timer_drive_rock3 = 0;
  $.band_in_car_rock3 = 0;
  $.flag_help2_displayed_rock3 = 0;
  $.audio_bank2_finished_rock3 = 0;
  $.jezz_died_in_subscript_rock3 = 0;
  $.dick_died_in_subscript_rock3 = 0;
  $.percy_died_in_subscript_rock3 = 0;
  $.car_died_in_subscript_rock3 = 0;
  $.flag_conversation1_rock3 = 0;
  $.flag_concert_visible_rock3 = 0;
  $.flag_car_blip_added_rock3 = 0;
}

function failBandKilled(clearAudio: boolean): never {
  if (clearAudio) {
    Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
    Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
    Text.ClearPrints();
  }
  Text.PrintNow('RBM3_4', 5000, TextStyle.Middle);
  return FAIL('mission_failed');
}

function checkBandAndLimoAlive(checkJezz: boolean, checkLimo: boolean, clearAudio: boolean): void {
  if (checkJezz && $.flag_jezz_dead_rock3 === 0) {
    if (Char.IsDead($.jezz_rock3) || $.jezz_died_in_subscript_rock3 === 1) {
      failBandKilled(clearAudio);
    }
  }
  if ($.flag_dick_dead_rock3 === 0) {
    if (Char.IsDead($.dick_rock3) || $.dick_died_in_subscript_rock3 === 1) {
      failBandKilled(clearAudio);
    }
  }
  if ($.flag_percy_dead_rock3 === 0) {
    if (Char.IsDead($.percy_rock3) || $.percy_died_in_subscript_rock3 === 1) {
      failBandKilled(clearAudio);
    }
  }
  if (checkLimo && (Car.IsDead($.limo_rock3) || $.car_died_in_subscript_rock3 === 1 || $.flag_car_dead_rock3 === 1)) {
    failBandKilled(clearAudio);
  }
}

function tickBombHelpMessages(): void {
  if ($.flag_audio_finished_rock3 !== 0 || $.timer_drive_rock3 !== 1) {
    return;
  }
  if ($.flag_help2_displayed_rock3 === 0) {
    TIMERB = 0;
    $.flag_help2_displayed_rock3 = 1;
  } else if ($.flag_help2_displayed_rock3 === 1 && TIMERB >= 5000) {
    Text.PrintHelp('RBM3_9');
    TIMERB = 0;
    $.flag_help2_displayed_rock3 = 3;
  } else if ($.flag_help2_displayed_rock3 === 3 && TIMERB >= 5000) {
    Text.PrintHelp('RBM3_8');
    TIMERB = 0;
    $.flag_help2_displayed_rock3 = 5;
  } else if ($.flag_help2_displayed_rock3 === 5 && TIMERB >= 5000) {
    Text.PrintHelp('RBM3_3');
    $.flag_help2_displayed_rock3 = 6;
  }
}

function tickBombSpeedAndIntegrity(): void {
  tickBombHelpMessages();
  checkBandAndLimoAlive(true, true, true);

  if ($.flag_audio_finished_rock3 === 0 && !$.player1.isInCar($.limo_rock3)) {
    $.limo_rock3.explode();
    failBandKilled(true);
  }

  $.limo_speed_rock3 = $.limo_rock3.getSpeed();
  if ($.flag_audio_finished_rock3 === 0 && $.timer_drive_rock3 === 1 && TIMERA > 5000) {
    $.limo_speed_rock3 = ($.limo_speed_rock3 - 26.0) / 15.0;
    $.speed_bar_float_rock3 += $.limo_speed_rock3;
    if ($.speed_bar_float_rock3 > 100.0) {
      $.speed_bar_float_rock3 = 100.0;
    }
    if ($.speed_bar_float_rock3 < 1.0) {
      if (!Car.IsDead($.limo_rock3)) {
        $.limo_rock3.explode();
      }
      failBandKilled(true);
    }
    $.temp_float = $.speed_bar_float_rock3 * -1.0 + 100.0;
    $.speed_bar_rock3 = $.temp_float;
  }
}

function startBombDrivePhase(): void {
  if ($.timer_drive_rock3 === 0) {
    Hud.SwitchWidescreen(false);
    Camera.SetBehindPlayer();
    Camera.RestoreJumpcut();
    $.player1.setControl(true);
    Game.SetEveryoneIgnorePlayer($.player1, false);
    Game.SetPoliceIgnorePlayer($.player1, false);
    Text.PrintHelp('RBM3_2');
    Hud.DisplayCounterWithString($.$id.speed_bar_rock3, CounterDisplay.Bar, 'RBM3_6');
    TIMERA = 0;
    $.timer_drive_rock3 = 1;
  }
  $.flag_played_rock3_before = 1;
  $.flag_conversation1_rock3 = 7;
}

async function playLimoAudioLine(key: string, setAmbientRadio: boolean, allowReplaySkip: boolean): Promise<boolean> {
  Audio.LoadMissionAudio($.audio_slot_rock3, key as any);
  while (!Audio.HasMissionAudioLoaded($.audio_slot_rock3)) {
    await asyncWait(0);
    tickBombSpeedAndIntegrity();
    if (
      allowReplaySkip &&
      $.flag_played_rock3_before === 1 &&
      (Pad.IsButtonPressed(PadId.Pad1, Button.Cross) || Pad.IsButtonPressed(PadId.Pad1, Button.Start))
    ) {
      return true;
    }
  }

  Audio.PlayMissionAudio($.audio_slot_rock3);
  if (setAmbientRadio) {
    Audio.SetRadioChannel(RadioChannel.Ambient, -1);
  }
  Text.PrintNow(key, 10000, TextStyle.Middle);

  while (!Audio.HasMissionAudioFinished($.audio_slot_rock3)) {
    await asyncWait(0);
    tickBombSpeedAndIntegrity();
    if (
      allowReplaySkip &&
      $.flag_played_rock3_before === 1 &&
      (Pad.IsButtonPressed(PadId.Pad1, Button.Cross) || Pad.IsButtonPressed(PadId.Pad1, Button.Start))
    ) {
      Text.ClearThisPrint(key);
      return true;
    }
  }

  Text.ClearThisPrint(key);
  return false;
}

async function playPostBombAudioLine(key: string): Promise<void> {
  Audio.LoadMissionAudio($.audio_slot_rock3, key as any);
  while (!Audio.HasMissionAudioLoaded($.audio_slot_rock3)) {
    await asyncWait(0);
    checkBandAndLimoAlive(true, true, false);
    updatePostBombLimoOccupancy();
  }

  Audio.PlayMissionAudio($.audio_slot_rock3);
  Text.PrintNow(key, 10000, TextStyle.Middle);
  while (!Audio.HasMissionAudioFinished($.audio_slot_rock3)) {
    await asyncWait(0);
    checkBandAndLimoAlive(true, true, false);
    updatePostBombLimoOccupancy();
  }
  Text.ClearThisPrint(key);
}

function updatePostBombLimoOccupancy(): void {
  $.band_in_car_rock3 =
    $.jezz_rock3.isInCar($.limo_rock3) && $.dick_rock3.isInCar($.limo_rock3) && $.percy_rock3.isInCar($.limo_rock3)
      ? 1
      : 0;

  if (!$.player1.isInCar($.limo_rock3)) {
    if ($.flag_car_blip_added_rock3 === 0) {
      $.limo_blip_rock3 = Blip.AddForCar($.limo_rock3);
      Text.PrintNow('IN_VEH', 5000, TextStyle.Middle);
      $.flag_car_blip_added_rock3 = 1;
    }
  } else if ($.flag_car_blip_added_rock3 === 1) {
    $.limo_blip_rock3.remove();
    $.flag_car_blip_added_rock3 = 0;
  }
}

async function playRock3IntroCutscene(): Promise<void> {
  let lineIdx;
  let line;

  Streaming.LoadSpecialCharacter(1, 'CSdick');
  Streaming.LoadSpecialCharacter(2, 'CSjezz');
  Streaming.LoadSpecialCharacter(3, 'CSkent');
  Streaming.LoadSpecialCharacter(4, 'CSpercy');
  Streaming.LoadSpecialCharacter(5, 'CSplay');
  Streaming.SetAreaVisible(Interior.Studio);
  Streaming.LoadScene(-879.75, 1157.77, 17.81);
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

  Cutscene.Load('rok_3a');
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

  World.ClearArea(-871.9, 1159.46, 10.07, 1.0, true);
  $.player1.setCoordinates(-871.9, 1159.46, 10.07);
  $.player1.setHeading(270.0);

  Camera.DoFade(2000, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  for (lineIdx = 0; lineIdx < ROCK3_CUTSCENE_LINES.length; lineIdx++) {
    line = ROCK3_CUTSCENE_LINES[lineIdx];
    while ($.cs_time < line.time) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
  }

  while ($.cs_time < 28823) {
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

async function runLimoBombSequence(): Promise<void> {
  let i, skipped;

  Weather.ForceNow(WeatherType.Rainy);
  Audio.SetRadioChannel(RadioChannel.Emotion, -1);

  Streaming.RequestModel(LOVEFIST);
  Streaming.LoadSpecialCharacter(6, 'IGJEZZ');
  Streaming.LoadSpecialCharacter(7, 'IGDICK');
  Streaming.LoadSpecialCharacter(8, 'IGPERCY');
  while (
    !Streaming.HasModelLoaded(LOVEFIST) ||
    !Streaming.HasSpecialCharacterLoaded(6) ||
    !Streaming.HasSpecialCharacterLoaded(7) ||
    !Streaming.HasSpecialCharacterLoaded(8)
  ) {
    await asyncWait(0);
  }

  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetPoliceIgnorePlayer($.player1, true);

  World.ClearArea(-870.157, 1145.945, 11.05, 1.0, false);
  Camera.SetFixedPosition(-870.157, 1145.945, 11.05, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-870.468, 1146.895, 11.078, SwitchType.JumpCut);

  World.ClearArea(LIMO_SPAWN.x, LIMO_SPAWN.y, LIMO_SPAWN.z, 4.0, false);
  $.limo_rock3 = Car.Create(LOVEFIST, LIMO_SPAWN.x, LIMO_SPAWN.y, LIMO_SPAWN.z);
  $.limo_rock3.setHeading(LIMO_SPAWN.heading);
  $.limo_rock3.setStrong(true);
  $.limo_rock3.setHealth(1500);

  $.jezz_rock3 = Char.CreateAsPassenger($.limo_rock3, PedType.CivMale, SPECIAL06, 0);
  $.jezz_rock3.clearThreatSearch();
  $.jezz_rock3.setCantBeDraggedOut(true);
  $.jezz_rock3.setStayInCarWhenJacked(true);

  $.dick_rock3 = Char.CreateAsPassenger($.limo_rock3, PedType.CivMale, SPECIAL07, 1);
  $.dick_rock3.clearThreatSearch();
  $.dick_rock3.setCantBeDraggedOut(true);
  $.dick_rock3.setStayInCarWhenJacked(true);

  $.percy_rock3 = Char.CreateAsPassenger($.limo_rock3, PedType.CivMale, SPECIAL08, 2);
  $.percy_rock3.clearThreatSearch();
  $.percy_rock3.setCantBeDraggedOut(true);
  $.percy_rock3.setStayInCarWhenJacked(true);

  $.scplayer.warpIntoCar($.limo_rock3);
  $.limo_rock3.setIdle();
  $.limo_rock3.lockDoors(CarLock.LockedPlayerInside);

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(2500);
  Camera.DoFade(2000, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    checkBandAndLimoAlive(true, true, true);
  }

  TIMERB = 0;
  while (TIMERB <= 5000) {
    await asyncWait(0);
    tickBombSpeedAndIntegrity();
    if (
      $.flag_played_rock3_before === 1 &&
      (Pad.IsButtonPressed(PadId.Pad1, Button.Cross) || Pad.IsButtonPressed(PadId.Pad1, Button.Start))
    ) {
      break;
    }
  }

  skipped = false;
  for (i = 1; i <= 5; i++) {
    if (
      $.flag_played_rock3_before === 1 &&
      (Pad.IsButtonPressed(PadId.Pad1, Button.Cross) || Pad.IsButtonPressed(PadId.Pad1, Button.Start))
    ) {
      skipped = true;
      break;
    }
    skipped = await playLimoAudioLine(`ROK3_${i}`, i === 4, true);
    if (skipped) {
      break;
    }
  }

  startBombDrivePhase();

  for (i = 6; i <= 24; i++) {
    await playLimoAudioLine(`ROK3_${i}`, false, false);
  }
  $.flag_audio_finished_rock3 = 1;

  Weather.Release();
  Hud.ClearCounter($.$id.speed_bar_rock3);
  Text.PrintBig('RBM3_7', 4000, TextStyle.MiddleSmaller);

  for (i = 25; i <= 27; i++) {
    await playPostBombAudioLine(`ROK3_${i}`);
  }
}

async function runVenueDriveAndConcertCutscene(): Promise<void> {
  let i, step;

  if (Car.IsDead($.limo_rock3)) {
    failBandKilled(false);
  }
  $.limo_rock3.lockDoors(CarLock.Unlocked);

  Audio.SetRadioChannel(RadioChannel.VRock, -1);
  Text.PrintNow('RBM3_1', 5000, TextStyle.Middle);
  $.venue_blip_rock3 = Blip.AddForCoord(VENUE_POS.x, VENUE_POS.y, VENUE_POS.z);
  $.flag_blip_added_rock3 = 1;

  while (!$.limo_rock3.locate3D(VENUE_POS.x, VENUE_POS.y, VENUE_POS.z, 3.0, 3.0, 3.0, true) || $.band_in_car_rock3 === 0) {
    await asyncWait(0);
    checkBandAndLimoAlive(true, true, false);
    $.band_in_car_rock3 =
      $.jezz_rock3.isInCar($.limo_rock3) &&
      $.dick_rock3.isInCar($.limo_rock3) &&
      $.percy_rock3.isInCar($.limo_rock3) &&
      $.player1.isInCar($.limo_rock3)
        ? 1
        : 0;

    if (!$.player1.isInCar($.limo_rock3)) {
      if ($.flag_blip_added_rock3 === 1) {
        $.venue_blip_rock3.remove();
        $.limo_blip_rock3 = Blip.AddForCar($.limo_rock3);
        Text.PrintNow('IN_VEH', 5000, TextStyle.Middle);
        $.flag_blip_added_rock3 = 0;
      }
    } else if ($.flag_blip_added_rock3 === 0) {
      $.limo_blip_rock3.remove();
      Text.PrintNow('RBM3_1', 5000, TextStyle.Middle);
      $.venue_blip_rock3 = Blip.AddForCoord(VENUE_POS.x, VENUE_POS.y, VENUE_POS.z);
      $.flag_blip_added_rock3 = 1;
    }
  }

  if (Car.IsDead($.limo_rock3)) {
    failBandKilled(false);
  }
  $.limo_rock3.lockDoors(CarLock.Unlocked);

  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetPoliceIgnorePlayer($.player1, true);

  World.ClearArea(-880.363, 1043.654, 12.096, 1.0, false);
  Camera.SetFixedPosition(-880.363, 1043.654, 12.096, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-879.557, 1044.242, 12.035, SwitchType.JumpCut);

  checkBandAndLimoAlive(true, true, false);
  $.scplayer.setObjLeaveCar($.limo_rock3);
  $.jezz_rock3.setObjLeaveCar($.limo_rock3);
  $.dick_rock3.setObjLeaveCar($.limo_rock3);
  $.percy_rock3.setObjLeaveCar($.limo_rock3);

  while (
    $.scplayer.isInAnyCar() &&
    $.jezz_rock3.isInAnyCar() &&
    $.dick_rock3.isInAnyCar() &&
    $.percy_rock3.isInAnyCar()
  ) {
    await asyncWait(0);
    checkBandAndLimoAlive(true, true, false);
  }

  Camera.DoFade(1500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    checkBandAndLimoAlive(true, true, false);
  }

  Camera.RestoreJumpcut();
  Streaming.SetAreaVisible(Interior.ConcertHall);
  $.flag_concert_visible_rock3 = 1;
  Streaming.LoadScene(-928.915, 1056.264, 12.28);
  World.SetExtraColors(12, false);
  $.player1.setCoordinates(-924.115, 1054.524, 12.28);
  $.player1.setHeading(188.883);
  $.jezz_rock3.delete();

  checkBandAndLimoAlive(false, false, false);
  $.dick_rock3.setCoordinates(-925.288, 1053.268, 12.2);
  $.dick_rock3.setHeading(249.491);
  $.percy_rock3.setCoordinates(-923.094, 1053.125, 12.2);
  $.percy_rock3.setHeading(44.398);

  Cutscene.Load('FIST');
  World.ClearArea(-924.114, 1038.89, 12.675, 1.0, false);
  Camera.SetFixedPosition(-924.114, 1038.89, 12.675, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-924.114, 1039.858, 12.925, SwitchType.JumpCut);
  $.limo_rock3.delete();

  Camera.DoFade(1000, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    checkBandAndLimoAlive(false, false, false);
  }

  Cutscene.Start();
  $.cs_time = Cutscene.GetTime();

  for (i = 0; i < CONCERT_STAGE_STEPS.length; i++) {
    step = CONCERT_STAGE_STEPS[i];
    while ($.cs_time < step.time) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
      checkBandAndLimoAlive(false, false, false);
    }
    checkBandAndLimoAlive(false, false, false);
    if (step.camPos && step.camLook) {
      Camera.SetFixedPosition(step.camPos.x, step.camPos.y, step.camPos.z, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(step.camLook.x, step.camLook.y, step.camLook.z, SwitchType.JumpCut);
    }
    if (step.percyState !== undefined) {
      $.percy_rock3.setWaitState(step.percyState, step.percyState === WaitState.False ? 1 : 1000000);
    }
    if (step.dickState !== undefined) {
      $.dick_rock3.setWaitState(step.dickState, step.dickState === WaitState.False ? 1 : 1000000);
    }
    if (step.clearPrints) {
      Text.ClearPrints();
    }
    if (step.fadeOut) {
      Camera.DoFade(1500, Fade.Out);
    }
    if (step.textKey) {
      Text.PrintNow(step.textKey, 10000, TextStyle.Middle);
    }
  }

  while ($.cs_time < 51280) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
    checkBandAndLimoAlive(false, false, false);
  }

  Cutscene.Clear();
  TIMERA = 0;
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    checkBandAndLimoAlive(false, false, false);
  }

  $.dick_rock3.delete();
  $.percy_rock3.delete();

  World.ClearExtraColors(false);
  Streaming.SetAreaVisible(Interior.MainMap);
  $.flag_concert_visible_rock3 = 0;
  Streaming.LoadScene(OUTSIDE_VENUE_TRANSFORM.x, OUTSIDE_VENUE_TRANSFORM.y, OUTSIDE_VENUE_TRANSFORM.z);

  Camera.SetFixedPosition(-887.965, 1054.653, 14.846, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-887.016, 1054.583, 14.538, SwitchType.JumpCut);
  $.player1.setCoordinates(OUTSIDE_VENUE_TRANSFORM.x, OUTSIDE_VENUE_TRANSFORM.y, OUTSIDE_VENUE_TRANSFORM.z);
  $.player1.setHeading(OUTSIDE_VENUE_TRANSFORM.heading);
  Camera.RestoreJumpcut();
  Camera.SetInFrontOfPlayer();

  Camera.DoFade(1500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetPoliceIgnorePlayer($.player1, false);

  $.flag_rock_mission3_passed = 1;
  $.gen_car161.switch(101);
  if ($.rock_contact_blip) {
    $.rock_contact_blip.remove();
  }
}

async function runRock3Body(): Promise<void> {
  initRock3State();
  await playRock3IntroCutscene();
  await runLimoBombSequence();
  await runVenueDriveAndConcertCutscene();
}

function cleanupRock3(): void {
  Audio.SetRadioChannel(RadioChannel.VRock, -1);

  if ($.limo_rock3 && !Car.IsDead($.limo_rock3)) {
    $.limo_rock3.lockDoors(CarLock.Unlocked);
    $.limo_rock3.markAsNoLongerNeeded();
  }
  if ($.jezz_rock3) $.jezz_rock3.removeElegantly();
  if ($.dick_rock3) $.dick_rock3.removeElegantly();
  if ($.percy_rock3) $.percy_rock3.removeElegantly();

  Weather.Release();
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  World.ClearExtraColors(false);

  if ($.flag_concert_visible_rock3 === 1) {
    Streaming.SetAreaVisible(Interior.MainMap);
    Streaming.LoadScene(OUTSIDE_VENUE_TRANSFORM.x, OUTSIDE_VENUE_TRANSFORM.y, OUTSIDE_VENUE_TRANSFORM.z);
    Camera.SetFixedPosition(-887.965, 1054.653, 14.846, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-887.016, 1054.583, 14.538, SwitchType.JumpCut);
    $.player1.setCoordinates(OUTSIDE_VENUE_TRANSFORM.x, OUTSIDE_VENUE_TRANSFORM.y, OUTSIDE_VENUE_TRANSFORM.z);
    $.player1.setHeading(OUTSIDE_VENUE_TRANSFORM.heading);
    Camera.RestoreJumpcut();
    Camera.SetInFrontOfPlayer();
  }

  if ($.limo_blip_rock3) $.limo_blip_rock3.remove();
  if ($.venue_blip_rock3) $.venue_blip_rock3.remove();
  Hud.ClearCounter($.$id.speed_bar_rock3);
  Streaming.MarkModelAsNoLongerNeeded(LOVEFIST);
  Streaming.UnloadSpecialCharacter(6);
  Streaming.UnloadSpecialCharacter(7);
  Streaming.UnloadSpecialCharacter(8);
  $.timer_mobile_start = Clock.GetGameTimer();
}

export default async function () {
  await runMission(
    {
      name: 'side/rock3.ts',
      textTable: 'ROCK3',
      passedKey: 'ROCK_3',
      reward: 8000,
      progress: 1,
      dropoff: { x: -860.688, y: 1169.914, z: 9.997, heading: 185.46 },
    },
    runRock3Body,
    cleanupRock3
  );
}
