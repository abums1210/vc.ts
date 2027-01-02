import {
  BlipColor,
  Button,
  CameraMode,
  CoronaType,
  CounterDisplay,
  Fade,
  FlareType,
  Interior,
  MissionAudioSlot,
  PadId,
  PedType,
  PlayerMood,
  ScriptSound,
  SwitchType,
  TempAction,
  TextStyle,
  TimerDirection,
  WaitState,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface JumpCamTrigger {
  camPos: Vec3;
  locMin: { x: number; y: number };
  locMax: { x: number; y: number };
}

interface RicoSpeechBeat {
  minCounter: number;
  audio: string;
  key: string;
  waitForFinish: boolean;
}

const MISSION_MODELS: readonly number[] = [speeder, CBb, CADDY, WMYGO, WFOGO, reefer];

const CUB1_CUTSCENE_LINES: readonly CutsceneLine[] = [
  { time: 2145, key: 'CUB1_A' },
  { time: 3036, key: 'CUB1_B' },
  { time: 10501, key: 'CUB1_C' },
  { time: 14480, key: 'CUB1_D' },
  { time: 16593, key: 'CUB1_E' },
  { time: 19202, key: 'CUB1_F' },
  { time: 20637, key: 'CUB1_G' },
  { time: 22441, key: 'CUB1_H' },
  { time: 24775, key: 'CUB1_I' },
  { time: 27472, key: 'CUB1_J' },
  { time: 30348, key: 'CUB1_K' },
  { time: 33133, key: 'CUB1_L' },
  { time: 35329, key: 'CUB1_M' },
  { time: 38022, key: 'CUB1_N' },
  { time: 40251, key: 'CUB1_O' },
  { time: 42742, key: 'CUB1_P' },
  { time: 46831, key: 'CUB1_Q' },
  { time: 51281, key: 'CUB1_R' },
  { time: 53403, key: 'CUB1_S' },
  { time: 57539, key: 'CUB1_T' },
  { time: 62464, key: 'CUB1_U' },
  { time: 65377, key: 'CUB1_V' },
  { time: 68974, key: 'CUB1_W' },
  { time: 71656, key: 'CUB1_X' },
];

const BOAT_CHECKPOINTS: readonly Vec3[] = [
  { x: -102.9375, y: 171.7835, z: 5.6727 },
  { x: -64.7472, y: 368.7051, z: 5.505 },
  { x: -27.916, y: 482.466, z: 16.0159 },
  { x: 183.4692, y: 614.9838, z: 5.7676 },
  { x: 239.9839, y: 422.9632, z: 5.9437 },
  { x: 196.5818, y: 227.5221, z: 5.9738 },
  { x: 336.4845, y: 83.632, z: 16.0888 },
  { x: 417.2411, y: -100.5402, z: 15.9255 },
  { x: 402.8727, y: -300.6653, z: 5.7619 },
  { x: 290.0335, y: -460.3196, z: 5.9769 },
  { x: 181.6709, y: -617.7477, z: 5.9921 },
  { x: -4.6467, y: -694.4938, z: 5.8744 },
  { x: -191.9626, y: -772.1127, z: 5.8744 },
  { x: -335.464, y: -910.51, z: 5.4899 },
  { x: -304.464, y: -988.51, z: 5.4899 },
  { x: -244.464, y: -922.51, z: 5.4899 },
  { x: -144.779, y: -845.288, z: 6.0213 },
  { x: 26.0794, y: -739.893, z: 6.0163 },
  { x: 154.4145, y: -640.624, z: 5.3606 },
  { x: 304.531, y: -431.591, z: 16.0599 },
  { x: 413.1744, y: -280.507, z: 5.9702 },
  { x: 423.1779, y: -89.6841, z: 15.8592 },
  { x: 339.5622, y: 73.0977, z: 6.0374 },
  { x: 198.6796, y: 243.2925, z: 5.5461 },
  { x: 75.6552, y: 401.3978, z: 5.6628 },
  { x: -95.1011, y: 295.7863, z: 5.8772 },
  { x: -86.3112, y: 95.7909, z: 5.6436 },
];

const JUMP_CAM_TRIGGERS: Record<number, JumpCamTrigger> = {
  0: { camPos: { x: -4.56, y: 456.21, z: 11.51 }, locMin: { x: -42.74, y: 460.99 }, locMax: { x: -20.19, y: 464.61 } },
  3: { camPos: { x: 369.99, y: 74.3, z: 8.66 }, locMin: { x: 308.57, y: 99.09 }, locMax: { x: 340.835, y: 107.66 } },
  7: { camPos: { x: 396.14, y: -90.01, z: 11.48 }, locMin: { x: 421.73, y: -83.21 }, locMax: { x: 403.83, y: -91.97 } },
  8: { camPos: { x: -194.5, y: -783.5, z: 9.2 }, locMin: { x: -183.166, y: -756.844 }, locMax: { x: -181.8, y: -780.26 } },
  20: { camPos: { x: 435.65, y: -98.08, z: 11.97 }, locMin: { x: 409.8, y: -109.11 }, locMax: { x: 433.46, y: -100.21 } },
};

const RICO_SPEECH_BEATS: readonly RicoSpeechBeat[] = [
  { minCounter: 1, audio: 'CUB1_3', key: 'CUB1_05', waitForFinish: true },
  { minCounter: 4, audio: 'CUB1_4', key: 'CUB1_06', waitForFinish: true },
  { minCounter: 9, audio: 'CUB1_5', key: 'CUB1_07', waitForFinish: true },
  { minCounter: 15, audio: 'CUB1_1', key: 'CUB1_03', waitForFinish: true },
  { minCounter: 22, audio: 'CUB1_7', key: 'CUB1_09', waitForFinish: false },
  { minCounter: 23, audio: 'CUB1_8', key: 'CUB1_10', waitForFinish: false },
];

async function playCub1Cutscene(): Promise<void> {
  let i: number;
  let csTime: number;

  Streaming.SetAreaVisible(Interior.CoffeeShop);
  $.player1.setMood(PlayerMood.Calm, 60000);
  World.ClearAreaOfChars(-1174.8, -609.0, 10.4, -116.3, -632.5, 15.3);
  World.SetCarDensityMultiplier(0.0);
  World.SetPedDensityMultiplier(0.0);

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSpablo');
  Streaming.LoadSpecialCharacter(3, 'CSpapa');
  Streaming.LoadSpecialCharacter(4, 'CSpepe');
  Streaming.LoadSpecialCharacter(5, 'CSumbto');
  Streaming.LoadSpecialModel(CUTOBJ01, 'ccfan');
  Streaming.LoadSpecialModel(CUTOBJ02, 'lobtray');
  Streaming.LoadSpecialModel(CUTOBJ03, 'espreso');
  Streaming.LoadScene(-1169.0, -620.0, 10.791);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasSpecialCharacterLoaded(4) ||
    !Streaming.HasSpecialCharacterLoaded(5) ||
    !Streaming.HasModelLoaded(CUTOBJ01) ||
    !Streaming.HasModelLoaded(CUTOBJ02)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('cub_1');
  Cutscene.SetOffset(-1170.708, -608.327, 10.791);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_pablo = CutsceneObject.Create(SPECIAL02);
  $.cs_pablo.setAnim('CSpablo');
  $.cs_papa = CutsceneObject.Create(SPECIAL03);
  $.cs_papa.setAnim('CSpapa');
  $.cs_pepe = CutsceneObject.Create(SPECIAL04);
  $.cs_pepe.setAnim('CSpepe');
  $.cs_umbto = CutsceneObject.Create(SPECIAL05);
  $.cs_umbto.setAnim('CSumbto');
  $.cc_fan1 = CutsceneObject.Create(CUTOBJ01);
  Cutscene.SetAnimToLoop('ccfan');
  $.cc_fan1.setAnim('ccfan');
  $.cs_lobtray = CutsceneObject.Create(CUTOBJ02);
  $.cs_lobtray.setAnim('lobtray');
  $.cs_espreso = CutsceneObject.Create(CUTOBJ03);
  $.cs_espreso.setAnim('espreso');

  World.ClearArea(-1170.9, -603.7, 10.6, 1.0, true);
  $.player1.setCoordinates(-1170.9, -603.7, 10.6);
  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  csTime = Cutscene.GetTime();
  for (i = 0; i < CUB1_CUTSCENE_LINES.length; i++) {
    while (csTime < CUB1_CUTSCENE_LINES[i].time) {
      await asyncWait(0);
      csTime = Cutscene.GetTime();
    }
    Text.PrintNow(CUB1_CUTSCENE_LINES[i].key, 10000, TextStyle.Middle);
  }
  while (csTime < 75392) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
  }

  Camera.DoFade(1500, Fade.Out);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.SwitchRubbish(true);
  Cutscene.Clear();
  for (i = 1; i <= 5; i++) {
    Streaming.UnloadSpecialCharacter(i);
  }
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ02);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ03);
  Streaming.SetAreaVisible(Interior.MainMap);
  $.flag_player_in_cafe = 0;
  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);
}

async function playDockAudioLine(
  slot: MissionAudioSlot,
  key: string,
  checkRico: boolean,
  buttonState: { ready: boolean }
): Promise<boolean> {
  Text.PrintNow(key, 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && (!checkRico || !Char.IsDead($.rico_passenger))) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      if (buttonState.ready) {
        buttonState.ready = false;
        return true;
      }
    } else {
      buttonState.ready = true;
    }
  }
  Audio.ClearMissionAudio(slot);
  Text.ClearThisPrint(key);
  return false;
}

function updateCheckpointBlips(counter: number): void {
  let curr: Vec3, next: Vec3;

  $.boatcheck_blip.remove();
  $.next_boatcheck_blip.remove();

  curr = BOAT_CHECKPOINTS[counter];
  $.boatcheck_blip = Blip.AddForCoord(curr.x, curr.y, curr.z);
  $.boatcheck_blip.changeColor(BlipColor.Yellow);

  if (counter + 1 < BOAT_CHECKPOINTS.length) {
    next = BOAT_CHECKPOINTS[counter + 1];
    $.next_boatcheck_blip = Blip.AddForCoord(next.x, next.y, next.z);
    $.next_boatcheck_blip.changeColor(BlipColor.Yellow);
    $.next_boatcheck_blip.changeScale(2);
    $.next_boatcheck_blip.dim(true);
  }
}

function drawCheckpointCorona(counter: number): void {
  let curr: Vec3;

  curr = BOAT_CHECKPOINTS[counter];
  if (counter === 26) {
    Fx.DrawCorona(curr.x, curr.y, curr.z, 5.0, CoronaType.Circle, FlareType.None, 255, 0, 0);
  } else {
    Fx.DrawCorona(curr.x, curr.y, curr.z, 5.0, CoronaType.Circle, FlareType.None, 150, 150, 0);
  }
}

async function playRicoDockIntro(): Promise<void> {
  let buttonState: { ready: boolean };
  let skipped: boolean;

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Clock.SetTimeOfDay(10, 0);
  await loadModels(...MISSION_MODELS);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB1_9' as unknown as number);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL3_2b' as unknown as number);
  while (
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
  ) {
    await asyncWait(0);
  }

  Weather.ForceNow(WeatherType.ExtraSunny);
  Path.SwitchRoadsOff(130.4, 368.4, 50.7, -228.4, 724.5, 0.0);

  Streaming.LoadScene(-74.17, 90.2, 9.67);
  Streaming.RequestCollision(-67.7, 91.2);
  $.player1.setCoordinates(-67.7, 91.2, 9.5);

  $.rico_passenger = Char.Create(PedType.Gang1, CBb, -74.17, 90.2, 8.6);
  $.rico_passenger.setAsPlayerFriend($.player1, true);
  $.rico_passenger.setHeading(40.2);

  $.fake_caddy = Car.Create(CADDY, -31.7, 484.9, 7.3);
  $.fake_caddy.setHeading(205.8);
  $.fake_golfer1 = Char.Create(PedType.CivMale, WMYGO, -29.5, 483.6, 7.7);
  $.fake_golfer1.setHeading(11.0);
  $.fake_golfer1.setHealth(10);
  $.fake_golfer2 = Char.Create(PedType.CivMale, WMYGO, -27.2, 484.1, 7.7);
  $.fake_golfer2.setHeading(77.0);
  $.fake_golfer2.setHealth(10);
  $.fake_golfer3 = Char.Create(PedType.CivFemale, WFOGO, -29.9, 484.4, 7.7);
  $.fake_golfer3.setHeading(282.0);
  $.fake_golfer3.setHealth(10);
  $.fake_golfer4 = Char.Create(PedType.CivFemale, WFOGO, -28.4, 486.3, 7.7);
  $.fake_golfer4.setHeading(176.0);
  $.fake_golfer4.setHealth(10);
  Game.SetCharsChatting($.fake_golfer1, $.fake_golfer2, 86400000);
  Game.SetCharsChatting($.fake_golfer3, $.fake_golfer4, 86400000);

  Camera.DoFade(1500, Fade.In);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Camera.SetFixedPosition(-67.34, 85.31, 10.02, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-86.4, 117.01, 13.04, SwitchType.JumpCut);
  await asyncWait(1000);
  if (!Char.IsDead($.rico_passenger)) {
    $.scplayer.setObjGotoCharOnFoot($.rico_passenger);
  }
  await asyncWait(2000);

  buttonState = { ready: $.button_pressed === 1 };
  skipped = await playDockAudioLine(MissionAudioSlot.Slot1, 'CUB1_01', true, buttonState);
  if (!skipped) {
    skipped = await playDockAudioLine(MissionAudioSlot.Slot2, 'GEN3_4', false, buttonState);
  }
  if (!skipped) {
    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB1_10' as unknown as number);
    while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      await asyncWait(0);
    }
    await playDockAudioLine(MissionAudioSlot.Slot1, 'CUB1_02', true, buttonState);
  }

  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  Text.ClearSmallPrints();
  Camera.RestoreJumpcut();
  Hud.SwitchWidescreen(false);

  Camera.SetFadingColor(1, 1, 1);
  Camera.DoFade(1500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  $.pred_boat = Car.Create(speeder, -90.9, 105.1, 5.0);
  $.pred_boat.setHeading(9.2);
  $.pred_boat.anchor(true);
  if (Car.IsDead($.pred_boat) || Char.IsDead($.rico_passenger)) {
    Text.PrintNow('CUB1_11', 5000, TextStyle.Middle);
    Camera.DoFade(1500, Fade.In);
    FAIL('mission_failed');
  }

  $.player1.warpIntoCar($.pred_boat);
  $.rico_passenger.attachToCar($.pred_boat, 0.0, 1.8, 1.2, 0, 360.0, WeaponType.Unarmed);
  $.rico_passenger.turnToFaceChar($.scplayer);
  Camera.SetBehindPlayer();
  $.player1.setControl(true);

  updateCheckpointBlips(0);

  $.ramp1 = ScriptObject.Create(waterjumpx2, -34.26, 455.9, 5.5);
  $.ramp1.setHeading(343.6);
  $.ramp1.setCollision(true);
  $.ramp2 = ScriptObject.Create(waterjumpx2, 312.2, 107.669, 5.5);
  $.ramp2.setHeading(230.88);
  $.ramp2.setCollision(true);
  $.ramp3 = ScriptObject.Create(waterjumpx2, 414.5, -79.8, 5.5);
  $.ramp3.setHeading(184.9);
  $.ramp3.setCollision(true);

  Camera.DoFade(1500, Fade.In);
  Text.PrintNow('CUB1_12', 5000, TextStyle.Middle);
  Text.Print('CUB1_13', 5000, TextStyle.Middle);
}

async function playRicoFinishCutscene(): Promise<void> {
  $.player1.setControl(false);
  if (!Car.IsDead($.pred_boat)) {
    $.pred_boat.setTempAction(TempAction.HandbrakeStraight, 10000);
    $.pred_boat.setCruiseSpeed(0.0);
    $.pred_boat.anchor(true);
  }

  Camera.SetFadingColor(1, 1, 1);
  Camera.DoFade(1500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Hud.ClearTimer($.$id.boatrace_end);
  await asyncWait(1000);
  if (!Car.IsDead($.pred_boat)) {
    $.player1.warpFromCarToCoord(-79.3, 82.22, 8.6);
    $.player1.setHeading(120.75);
    if (!Char.IsDead($.rico_passenger)) {
      $.rico_passenger.detachFromCar();
      $.rico_passenger.delete();
      $.pred_boat.setCoordinates(-84.5, 82.7, 5.1);
      $.pred_boat.setHeading(180.0);
      $.rico_passenger = Char.CreateInsideCar($.pred_boat, PedType.Gang1, CBb);
    }
  }

  Camera.DoFade(1500, Fade.In);
  Hud.SwitchWidescreen(true);
  Camera.SetFixedPosition(-75.82, 83.66, 11.59, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-80.32, 82.6, 9.96, SwitchType.JumpCut);
  await asyncWait(1000);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB1_2' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }
  Text.PrintNow('CUB1_04', 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && !Char.IsDead($.rico_passenger)) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Text.ClearThisPrint('CUB1_04');

  if (!Car.IsDead($.pred_boat)) {
    $.pred_boat.setForwardSpeed(40.0);
  }
  Streaming.MarkModelAsNoLongerNeeded(speeder);
  Streaming.MarkModelAsNoLongerNeeded(CBb);
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
}

export default async function () {
  await runMission(
    {
      name: 'CUB_1',
      textTable: 'CUBAN1',
      passedKey: 'CUB_1',
      reward: 1000,
      dropoff: { x: -1173.5, y: -599.6, z: 10.2, heading: 277.1 },
    },
    async () => {
      let counter: number, speechIdx: number, timeCheck: number;
      let delRamps: boolean, golferHit: boolean, golfersIdleSet: boolean, timerStarted: boolean, boatColCheck: boolean;
      let activeTrigger: JumpCamTrigger;
      let playerBoat: Car;
      let curr: Vec3;
      let beat: RicoSpeechBeat;

      Text.ClearThisPrint('M_FAIL');
      $.boatrace_end = 181000;
      $.checks_left = 27;

      await playCub1Cutscene();
      await playRicoDockIntro();

      counter = 0;
      speechIdx = 0;
      delRamps = false;
      golferHit = false;
      golfersIdleSet = false;
      timerStarted = false;
      activeTrigger = JUMP_CAM_TRIGGERS[0];

      while (true) {
        await asyncWait(0);
        World.ClearAreaOfCars(-185.35, -738.31, 0.0, -150.63, -785.11, 15.0);

        if (counter < 4 && !golferHit && Char.IsDead($.fake_golfer1)) {
          Text.PrintWithNumberBig('BONUS', 100, 1000, TextStyle.Middle);
          Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
          $.player1.addScore(100);
          golferHit = true;
        }
        if (counter === 4 && !golfersIdleSet) {
          if (!Char.IsDead($.fake_golfer1)) $.fake_golfer1.setStayInSamePlace(true);
          if (!Char.IsDead($.fake_golfer2)) $.fake_golfer2.setStayInSamePlace(true);
          if (!Char.IsDead($.fake_golfer3)) $.fake_golfer3.setStayInSamePlace(true);
          if (!Char.IsDead($.fake_golfer4)) $.fake_golfer4.setStayInSamePlace(true);
          golfersIdleSet = true;
        }

        if (!Car.IsDead($.pred_boat) && $.player1.isInArea2D(activeTrigger.locMin.x, activeTrigger.locMin.y, activeTrigger.locMax.x, activeTrigger.locMax.y, false)) {
          if (counter === 2) {
            if (!Char.IsDead($.fake_golfer1)) $.fake_golfer1.setObjFleeOnFootTillSafe();
            if (!Char.IsDead($.fake_golfer2)) $.fake_golfer2.setObjFleeOnFootTillSafe();
            if (!Char.IsDead($.fake_golfer3)) $.fake_golfer3.setObjFleeOnFootTillSafe();
            if (!Char.IsDead($.fake_golfer4)) $.fake_golfer4.setObjFleeOnFootTillSafe();
          }
          if ($.player1.isInAnyCar()) {
            playerBoat = $.player1.storeCarIsInNoSave();
            if (!playerBoat.isInWater() && playerBoat.getSpeed() > 15.0) {
              Clock.SetTimeScale(0.3);
              Camera.SetFixedPosition(activeTrigger.camPos.x, activeTrigger.camPos.y, activeTrigger.camPos.z, 0.0, 0.0, 0.0);
              Camera.PointAtCar(playerBoat, CameraMode.Fixed, SwitchType.JumpCut);
              boatColCheck = false;
              timeCheck = 0;

              while (!playerBoat.isInWater()) {
                await asyncWait(0);
                timeCheck += 1;
                curr = BOAT_CHECKPOINTS[counter];
                Fx.DrawCorona(curr.x, curr.y, curr.z, 5.0, CoronaType.Circle, FlareType.None, 150, 150, 0);
                if (!boatColCheck && $.player1.locateAnyMeans3D(curr.x, curr.y, curr.z, 7.0, 7.0, 7.0, false)) {
                  counter += 1;
                  $.checks_left -= 1;
                  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
                  if (JUMP_CAM_TRIGGERS[counter]) {
                    activeTrigger = JUMP_CAM_TRIGGERS[counter];
                  }
                  updateCheckpointBlips(counter);
                  boatColCheck = true;
                }
                if (Car.IsDead(playerBoat) || !$.player1.isPlaying() || !$.player1.isInAnyCar() || playerBoat.isStopped() || timeCheck > 1000) {
                  break;
                }
              }

              Clock.SetTimeScale(1.0);
              Camera.RestoreJumpcut();
            }
          }
        }

        drawCheckpointCorona(counter);

        if (counter === 1 && !timerStarted) {
          Hud.DisplayTimerWithString($.$id.boatrace_end, TimerDirection.Down, 'RACES');
          Hud.DisplayCounterWithString($.$id.checks_left, CounterDisplay.Number, 'KICK1_9');
          timerStarted = true;
        }

        if (!Car.IsDead($.pred_boat) && $.player1.isInCar($.pred_boat) && speechIdx < RICO_SPEECH_BEATS.length) {
          beat = RICO_SPEECH_BEATS[speechIdx];
          if (counter > beat.minCounter) {
            Audio.LoadMissionAudio(MissionAudioSlot.Slot1, beat.audio as unknown as number);
            while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
              await asyncWait(0);
              drawCheckpointCorona(counter);
            }
            Text.PrintNow(beat.key, 4000, TextStyle.Middle);
            if (beat.waitForFinish && !Char.IsDead($.rico_passenger)) {
              $.rico_passenger.setWaitState(WaitState.PlayAnimChat, 10000);
            }
            Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
            if (beat.waitForFinish) {
              while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && !Char.IsDead($.rico_passenger)) {
                await asyncWait(0);
                drawCheckpointCorona(counter);
              }
              Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
              if (!Char.IsDead($.rico_passenger)) {
                $.rico_passenger.setWaitState(WaitState.False, 100);
              }
              Text.ClearThisPrint(beat.key);
            }
            speechIdx += 1;
          }
        }

        if (Car.IsDead($.pred_boat) || Char.IsDead($.rico_passenger)) {
          Text.PrintNow('CUB1_11', 5000, TextStyle.Middle);
          $.rico_passenger.delete();
          FAIL('mission_failed');
        }

        if ($.player1.isInCar($.pred_boat)) {
          Text.ClearThisPrint('CUB1_14');
          curr = BOAT_CHECKPOINTS[counter];
          if ($.player1.locateAnyMeans3D(curr.x, curr.y, curr.z, 7.0, 7.0, 7.0, false)) {
            counter += 1;
            $.checks_left -= 1;
            Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
            if (JUMP_CAM_TRIGGERS[counter]) {
              activeTrigger = JUMP_CAM_TRIGGERS[counter];
            }
            if (counter === 4) {
              $.fake_caddy.markAsNoLongerNeeded();
              $.fake_golfer1.markAsNoLongerNeeded();
              $.fake_golfer2.markAsNoLongerNeeded();
              $.fake_golfer3.markAsNoLongerNeeded();
              $.fake_golfer4.markAsNoLongerNeeded();
            }
            if (counter === 14 && !delRamps) {
              $.ramp1.delete();
              $.ramp2.delete();
              $.ramp3.delete();
              $.ramp1 = ScriptObject.Create(waterjump1, 295.2, -446.2, 5.5);
              $.ramp1.setHeading(326.5);
              $.ramp1.setCollision(true);
              $.ramp2 = ScriptObject.Create(waterjumpx2, 421.2, -112.669, 5.5);
              $.ramp2.setHeading(356.88);
              $.ramp2.setCollision(true);
              delRamps = true;
            }
            if (counter === 27) {
              $.boatcheck_blip.remove();
              $.next_boatcheck_blip.remove();
              await playRicoFinishCutscene();
              break;
            }
            updateCheckpointBlips(counter);
          }
        } else {
          Text.PrintNow('CUB1_14', 5000, TextStyle.Middle);
        }

        if ($.boatrace_end === 0 && !Car.IsDead($.pred_boat)) {
          Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB1_6' as unknown as number);
          while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
            await asyncWait(0);
          }
          Text.PrintNow('CUB1_08', 4000, TextStyle.Middle);
          Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
          while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && !Char.IsDead($.rico_passenger)) {
            await asyncWait(0);
          }
          Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
          Text.ClearThisPrint('CUB1_08');
          if (!Char.IsDead($.rico_passenger)) {
            $.rico_passenger.removeElegantly();
          }
          Text.PrintNow('CUB1_15', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }

        if (!Car.IsDead($.pred_boat) && !$.player1.locateAnyMeansCar2D($.pred_boat, 15.0, 15.0, false)) {
          if (!Char.IsDead($.rico_passenger)) {
            $.rico_passenger.removeElegantly();
          }
          Text.PrintNow('T4X4_F', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
      }

      Text.ClearPrints();
      $.flag_cuban_mission1_passed = 1;
    },
    () => {
      Path.SwitchRoadsOn(130.4, 368.4, 50.7, -228.4, 724.5, 0.0);
      $.player1.setControl(true);
      $.ramp1.delete();
      $.ramp2.delete();
      $.ramp3.delete();
      releaseModels(...MISSION_MODELS);
      $.boatcheck_blip.remove();
      $.next_boatcheck_blip.remove();
      Hud.ClearTimer($.$id.boatrace_end);
      Hud.ClearCounter($.$id.checks_left);
      $.timer_mobile_start = Clock.GetGameTimer();
      Weather.Release();
    }
  );
}
