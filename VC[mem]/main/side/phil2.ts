import {
  AnimGroup,
  CounterDisplay,
  ExplosionType,
  Fade,
  MissionAudioSlot,
  PadId,
  PedType,
  PickupType,
  PlayerMood,
  SwitchType,
  TextStyle,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface PhilSpeechLine {
  threshold: number;
  audioKey: string;
  textKey: string;
}

const PARTICLE_TEST = 76;
const PARTICLE_BLOOD_SMALL = 7;
const PARTICLE_BLOOD_SPURT = 8;
const PARTICLE_BLOODDROP = 41;

const HOSPITAL_POS: Vec3 = { x: -871.6, y: -469.5, z: 9.9 };
const SURGEON_POS: Vec3 = { x: -1183.0, y: -664.2, z: 10.5 };
const PHIL_WALK_TARGET: Vec3 = { x: -1218.9, y: -665.1, z: 10.5 };

const PHIL2_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 1073, key: 'PHIL2_A' },
  { time: 2713, key: 'PHIL2_B' },
  { time: 8842, key: 'PHIL2_C' },
  { time: 10547, key: 'PHIL2_D' },
  { time: 13397, key: 'PHIL2_E' },
  { time: 16619, key: 'PHIL2_F' },
  { time: 20734, key: 'PHIL2_G' },
  { time: 24299, key: 'PHIL2_H' },
  { time: 32636, key: 'PHIL2_I' },
  { time: 44824, key: 'PHIL2_J' },
];

const BLOOD_BURST_TIMES = [48307, 48807, 49907, 50007, 51007, 52207];

const PHIL_SPEECH_LINES: PhilSpeechLine[] = [
  { threshold: 85, audioKey: 'PHIL2_4', textKey: 'PHI2_08' },
  { threshold: 75, audioKey: 'PHIL2_5', textKey: 'PHI2_09' },
  { threshold: 65, audioKey: 'PHIL2_6', textKey: 'PHI2_10' },
  { threshold: 55, audioKey: 'PHIL2_7', textKey: 'PHI2_11' },
  { threshold: 45, audioKey: 'PHIL2_8', textKey: 'PHI2_12' },
  { threshold: 35, audioKey: 'PHIL2_9', textKey: 'PHI2_13' },
  { threshold: 25, audioKey: 'PHIL210', textKey: 'PHI2_14' },
];

function initPhil2State(): void {
  $.phil2_goals = 0;
  $.flag_player_not_in_phil2_car = 0;
  $.flag_phil2_car_upsidedown = 0;
  $.rnd_timescale = 0;
  $.phil2_car_health = 0;
  $.phil2_total_car_health = 100;
  $.phil2_car_health2 = 0;
  $.phil2_car_health_diff = 0;
  $.drunkeness = 8;
  $.motion_blur = 255;
  $.phil_speech = 0;
  $.at_hospital = 0;
  $.player_x = 0.0;
  $.player_y = 0.0;
  $.player_z = 0.0;
  $.area_plyrx1 = 0.0;
  $.area_plyry1 = 0.0;
  $.area_plyrx2 = 0.0;
  $.area_plyry2 = 0.0;
  $.phil_car_speed = 0.0;
  $.car_heading = 0.0;
}

function spawnBloodBurst(x: number, y: number, z: number, spurtVelY: number, includeDrops: boolean): void {
  let i;

  Fx.CreateSingleParticle(PARTICLE_TEST, x, y, z, 0.0, 0.0, 0.0, 0.1);
  for (i = 0; i < 15; i++) {
    Fx.CreateSingleParticle(PARTICLE_BLOOD_SMALL, x, y, z, 0.0, 0.0, 0.03, 0.0);
  }
  for (i = 0; i < 7; i++) {
    Fx.CreateSingleParticle(PARTICLE_BLOOD_SPURT, x, y, z, 0.0, spurtVelY, 0.03, 0.0);
  }
  if (includeDrops) {
    for (i = 0; i < 5; i++) {
      Fx.CreateSingleParticle(PARTICLE_BLOODDROP, x, y, z, 0.0, 0.0, 0.03, 0.0);
    }
  }
}

function triggerCutsceneBloodVolley(): void {
  let i, pos;

  if (Cutscene.WasSkipped() || Game.IsGerman() || Game.IsFrench()) {
    return;
  }
  for (i = 0; i < 3; i++) {
    if (!Pad.IsButtonPressed(PadId.Pad1, 16)) {
      pos = $.cs_phil.getOffsetInWorldCoords(0.3, 0.3, 0.3);
      $.player_x = pos.x;
      $.player_y = pos.y;
      $.player_z = pos.z;
      spawnBloodBurst(pos.x, pos.y, pos.z, 1.0, true);
    }
  }
}

function triggerPhilWalkBlood(): void {
  let pos;

  if (Char.IsDead($.phil_noarm) || Game.IsGerman() || Game.IsFrench()) {
    return;
  }
  pos = $.phil_noarm.getOffsetInWorldCoords(-0.3, 0.3, 0.3);
  $.player_x = pos.x;
  $.player_y = pos.y;
  $.player_z = pos.z;
  spawnBloodBurst(pos.x, pos.y, pos.z, 0.1, false);
}

async function playPhil2Cutscene(): Promise<void> {
  let lineIdx, line, burstIdx;

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSphil');
  Streaming.LoadSpecialModel(CUTOBJ01, 'philbmb');
  Streaming.LoadScene(-1099.62, 327.21, 10.23);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasModelLoaded(CUTOBJ01)
  ) {
    await asyncWait(0);
  }

  World.ClearArea(-1083.1, 321.1, 11.2, 300.0, true);
  Cutscene.Load('phil_2');
  Cutscene.SetOffset(-1099.62, 327.21, 10.23);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_phil = CutsceneObject.Create(SPECIAL02);
  $.cs_phil.setAnim('CSphil');
  $.cs_philbmb = CutsceneObject.Create(CUTOBJ01);
  $.cs_philbmb.setAnim('philbmb');

  World.ClearArea(-1105.0, 334.0, 10.8, 1.0, true);
  $.player1.setCoordinates(-1105.0, 334.0, 10.8);
  $.player1.setHeading(265.8);

  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  for (lineIdx = 0; lineIdx < PHIL2_CUTSCENE_LINES.length; lineIdx++) {
    line = PHIL2_CUTSCENE_LINES[lineIdx];
    while ($.cs_time < line.time) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
  }

  while ($.cs_time < 46000) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }
  if (!Cutscene.WasSkipped()) {
    Fx.AddExplosion(-1083.8, 352.7, 11.3, ExplosionType.Rocket);
    Fx.AddExplosion(-1083.8, 352.7, 11.3, ExplosionType.HeliBomb);
    Fx.AddExplosion(-1083.8, 352.7, 11.3, ExplosionType.Heli);
  }

  for (burstIdx = 0; burstIdx < BLOOD_BURST_TIMES.length; burstIdx++) {
    while ($.cs_time < BLOOD_BURST_TIMES[burstIdx]) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    if (burstIdx === 0) {
      Text.PrintNow('PHIL2_K', 10000, TextStyle.Middle);
    } else if (burstIdx === 2) {
      Text.ClearPrints();
    }
    triggerCutsceneBloodVolley();
  }

  Text.ClearPrints();
  while ($.cs_time < 53376) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  Camera.DoFade(1500, Fade.Out);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.SwitchRubbish(true);
  Cutscene.Clear();
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);
}

function drawActiveGoalSphere(): void {
  if ($.phil2_goals === 0) {
    Sphere.Draw(HOSPITAL_POS.x, HOSPITAL_POS.y, HOSPITAL_POS.z, 7.0);
  } else {
    Sphere.Draw(SURGEON_POS.x, SURGEON_POS.y, SURGEON_POS.z, 7.0);
  }
}

async function playDrivingAudioLine(
  slot: MissionAudioSlot,
  audioKey: string | null,
  textKey: string,
  drawSphere: boolean
): Promise<void> {
  if (audioKey) {
    Audio.LoadMissionAudio(slot, audioKey as any);
    while (!Audio.HasMissionAudioLoaded(slot)) {
      await asyncWait(0);
      if (drawSphere) {
        drawActiveGoalSphere();
      }
    }
  }
  Text.PrintNow(textKey, 5000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && !Char.IsDead($.phil_noarm)) {
    await asyncWait(0);
    if (drawSphere) {
      drawActiveGoalSphere();
    }
  }
  Audio.ClearMissionAudio(slot);
  Text.ClearThisPrint(textKey);
}

async function runDrunkDriveLoop(): Promise<void> {
  let speechLine, coords;

  while (true) {
    await asyncWait(0);

    if (Car.IsDead($.phil2_car) || Char.IsDead($.phil_noarm)) {
      Text.PrintNow('PHI2_03', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if ($.player1.isInCar($.phil2_car)) {
      if ($.at_hospital === 0) {
        if ($.phil_speech < PHIL_SPEECH_LINES.length) {
          speechLine = PHIL_SPEECH_LINES[$.phil_speech];
          if ($.phil2_total_car_health < speechLine.threshold) {
            await playDrivingAudioLine(MissionAudioSlot.Slot1, speechLine.audioKey, speechLine.textKey, true);
            $.phil_speech++;
          }
        }
      } else {
        Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
      }
    }

    if ($.phil2_car.isUpsidedown() && $.phil2_car.isStopped()) {
      $.flag_phil2_car_upsidedown = 1;
    }
    if (!$.player1.isInCar($.phil2_car) && $.flag_player_not_in_phil2_car === 0 && $.flag_phil2_car_upsidedown === 0) {
      Text.PrintNow('IN_VEH', 5000, TextStyle.Middle);
      $.radar_blip_phil2_car = Blip.AddForCar($.phil2_car);
      if ($.radar_blip_hospital1) $.radar_blip_hospital1.remove();
      if ($.radar_blip_hospital2) $.radar_blip_hospital2.remove();
      $.flag_player_not_in_phil2_car = 1;
    }
    if ($.player1.isInCar($.phil2_car) && $.flag_player_not_in_phil2_car === 1) {
      $.radar_blip_phil2_car.remove();
      if ($.radar_blip_hospital1) $.radar_blip_hospital1.remove();
      if ($.radar_blip_hospital2) $.radar_blip_hospital2.remove();
      if ($.phil2_goals === 0) {
        $.radar_blip_hospital1 = Blip.AddForCoord(HOSPITAL_POS.x, HOSPITAL_POS.y, HOSPITAL_POS.z);
      } else if ($.phil2_goals === 1) {
        $.radar_blip_hospital2 = Blip.AddForCoord(SURGEON_POS.x, SURGEON_POS.y, SURGEON_POS.z);
      }
      Text.ClearPrints();
      $.flag_player_not_in_phil2_car = 0;
    }

    $.phil2_car_health = $.phil2_car.getHealth() / 10;
    if ($.phil2_car_health2 > $.phil2_car_health) {
      $.phil2_car_health_diff = $.phil2_car_health2 - $.phil2_car_health;
      $.phil2_total_car_health -= $.phil2_car_health_diff;
    }
    $.phil2_car_health2 = $.phil2_car_health;

    if (TIMERA > 1000) {
      $.phil2_total_car_health -= 1;
      TIMERA = 0;
    }
    if ($.phil2_total_car_health < 1) {
      if (!Char.IsDead($.phil_noarm)) {
        $.phil_noarm.explodeHead();
      }
      Text.PrintNow('PHI2_03', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if (TIMERB > 20000) {
      $.drunkeness -= 1;
      $.motion_blur -= 30;
      Pad.SetDrunkInputDelay(PadId.Pad1, $.drunkeness);
      $.player1.setDrunkenness($.motion_blur);
      TIMERB = 0;
    }

    $.phil_car_speed = $.phil2_car.getSpeed();
    if ($.phil_car_speed > 5.0 && !$.player1.isWantedLevelGreater(0)) {
      coords = $.player1.getCoordinates();
      $.player_x = coords.x;
      $.player_y = coords.y;
      $.player_z = coords.z;
      $.area_plyrx1 = coords.x + 10.0;
      $.area_plyry1 = coords.y + 10.0;
      $.area_plyrx2 = coords.x - 10.0;
      $.area_plyry2 = coords.y - 10.0;
      $.traffic_cops = World.GetRandomCopInArea(
        $.area_plyrx1,
        $.area_plyry1,
        $.area_plyrx2,
        $.area_plyry2,
        true,
        false,
        false,
        false,
        false
      );
      if (+$.traffic_cops !== -1) {
        $.player1.alterWantedLevel(1);
        await playDrivingAudioLine(MissionAudioSlot.Slot1, 'PHIL211', 'PHI2_15', true);
      }
      $.traffic_cops.markAsNoLongerNeeded();
    }

    if (
      $.phil2_goals === 0 &&
      $.player1.isInCar($.phil2_car) &&
      $.phil2_car.locateStopped3D(HOSPITAL_POS.x, HOSPITAL_POS.y, HOSPITAL_POS.z, 7.0, 7.0, 7.0, true)
    ) {
      $.radar_blip_hospital1.remove();
      $.radar_blip_hospital2 = Blip.AddForCoord(SURGEON_POS.x, SURGEON_POS.y, SURGEON_POS.z);
      $.at_hospital = 1;
      await playDrivingAudioLine(MissionAudioSlot.Slot2, null, 'PHI2_05', false);
      await playDrivingAudioLine(MissionAudioSlot.Slot2, 'PHIL2_2', 'PHI2_06', false);
      await playDrivingAudioLine(MissionAudioSlot.Slot2, 'PHIL2_3', 'PHI2_07', false);
      $.at_hospital = 0;
      $.phil2_goals = 1;
    }

    if (
      $.phil2_goals === 1 &&
      $.player1.isInCar($.phil2_car) &&
      $.phil2_car.locateStopped3D(SURGEON_POS.x, SURGEON_POS.y, SURGEON_POS.z, 7.0, 7.0, 7.0, true)
    ) {
      return;
    }
  }
}

async function waitForPhilWalkPhase(maxDurationMs: number): Promise<void> {
  TIMERA = 0;
  TIMERB = 0;
  while (true) {
    await asyncWait(0);
    if (TIMERB > 500) {
      triggerPhilWalkBlood();
      TIMERB = 0;
    }
    if (
      TIMERA > maxDurationMs ||
      (!Char.IsDead($.phil_noarm) && $.phil_noarm.locateOnFoot2D(PHIL_WALK_TARGET.x, PHIL_WALK_TARGET.y, 3.0, 3.0, false))
    ) {
      return;
    }
  }
}

async function runSurgeonAndAssetCutscene(): Promise<void> {
  let coords;

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.player1.setDrunkenness(0);

  if (!Char.IsDead($.phil_noarm)) {
    $.car_heading = $.phil2_car.getHeading();
    $.phil2_car.setCoordinates(SURGEON_POS.x, SURGEON_POS.y, SURGEON_POS.z);
    $.phil2_car.setHeading($.car_heading);
    $.phil_noarm.setObjLeaveAnyCar();
    $.phil_noarm.setAnimGroup(AnimGroup.OldWoman);
  }

  Camera.SetFixedPosition(-1178.1, -676.3, 15.5, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1183.7, -656.7, 11.1, SwitchType.JumpCut);
  World.ClearAreaOfCars(-1190.0, -671.2, 17.5, -1174.0, -657.2, 3.5);

  if (!Char.IsDead($.phil_noarm)) {
    $.phil_noarm.setObjNoObj();
    $.phil_noarm.setObjGotoCoordOnFoot(PHIL_WALK_TARGET.x, PHIL_WALK_TARGET.y);
  }

  TIMERA = 0;
  TIMERB = 0;
  while (TIMERA <= 2000) {
    await asyncWait(0);
    if (TIMERB > 500) {
      triggerPhilWalkBlood();
      TIMERB = 0;
    }
  }

  await waitForPhilWalkPhase(3000);

  if (!Char.IsDead($.phil_noarm)) {
    $.phil_noarm.setObjNoObj();
    $.phil_noarm.setCoordinates(-1191.7, -664.3, 10.5);
    $.phil_noarm.setObjGotoCoordOnFoot(PHIL_WALK_TARGET.x, PHIL_WALK_TARGET.y);
  }
  Camera.SetFixedPosition(-1174.3, -664.2, 15.9, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1184.5, -664.1, 11.64, SwitchType.JumpCut);
  await waitForPhilWalkPhase(3000);

  Clock.SetTimeScale(1.0);
  Camera.DoFade(500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  $.phil_noarm.delete();
  $.phils_m60 = Pickup.Create(M60, PickupType.InShop, -1105.9, 335.3, 11.1);
  $.phils_rocketla = Pickup.Create(rocketla, PickupType.InShop, -1105.9, 330.3, 11.1);
  $.phils_flame = Pickup.Create(minigun, PickupType.InShop, -1105.9, 325.3, 11.1);
  $.phils_bomb = Pickup.Create(bomb, PickupType.InShop, -1105.9, 320.3, 11.1);

  Streaming.LoadScene(-1038.4, 309.7, 20.9);
  Camera.SetFixedPosition(-1038.4, 309.7, 20.9, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1065.6, 322.1, 21.7, SwitchType.JumpCut);
  Camera.DoFade(500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Audio.PlayMissionPassedTune(1);
  Text.PrintBig('PHI_AS1', 5000, TextStyle.BlueMiddleSmaller);
  await asyncWait(5000);

  Streaming.LoadScene(-1093.2, 345.0, 14.3);
  Camera.SetFixedPosition(-1093.2, 345.0, 14.3, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1110.1, 331.3, 11.0, SwitchType.JumpCut);
  Text.PrintNow('PHI_AS2', 6000, TextStyle.Middle);
  await asyncWait(6000);

  Camera.DoFade(500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  coords = $.player1.getCoordinates();
  $.player_x = coords.x;
  $.player_y = coords.y;
  $.player_z = coords.z;
  Streaming.LoadScene(coords.x, coords.y, coords.z);
  Camera.DoFade(500, Fade.In);
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  $.player1.setDrunkenness($.motion_blur);

  Text.ClearPrints();
  if ($.phil_contact_blip) {
    $.phil_contact_blip.remove();
  }
  $.phil_contact_blip = Blip.AddShortRangeSpriteForCoord($.philx, $.phily, $.philz, $.the_phil_blip);
  $.flag_phil_mission2_passed = 1;
}

async function runPhil2Body(): Promise<void> {
  Text.ClearThisPrint('M_FAIL');
  initPhil2State();
  await playPhil2Cutscene();

  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.SetBehindPlayer();
  $.player1.setMood(PlayerMood.Calm, 60000);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'PHIL2_1' as any);
  Streaming.LoadSpecialCharacter(1, 'IGPhil2');
  await loadModels(PATRIOT);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2) || !Streaming.HasSpecialCharacterLoaded(1)) {
    await asyncWait(0);
  }

  $.phil2_car = Car.Create(PATRIOT, -1097.0, 334.0, 10.8);
  $.phil2_car.setHeading(269.2);
  $.player1.warpIntoCar($.phil2_car);
  Camera.SetBehindPlayer();

  $.phil_noarm = Char.CreateAsPassenger($.phil2_car, PedType.CivMale, SPECIAL01, 0);
  $.phil_noarm.setAsPlayerFriend($.player1, true);
  Pad.SetDrunkInputDelay(PadId.Pad1, $.drunkeness);
  $.player1.setDrunkenness(255);
  if (!Game.IsGerman() && !Game.IsFrench()) {
    $.phil_noarm.setBleeding(true);
  }
  $.phil_noarm.setCantBeDraggedOut(true);
  $.phil_noarm.setStayInCarWhenJacked(true);

  Clock.SetTimeScale(0.99999999);
  $.radar_blip_hospital1 = Blip.AddForCoord(HOSPITAL_POS.x, HOSPITAL_POS.y, HOSPITAL_POS.z);
  Hud.DisplayCounterWithString($.$id.phil2_total_car_health, CounterDisplay.Bar, 'PHI2_04');

  $.phil2_car_health2 = $.phil2_car.getHealth() / 10;
  TIMERA = 0;
  TIMERB = 0;
  Camera.DoFade(1500, Fade.In);
  Text.PrintNow('PHI2_01', 5000, TextStyle.Middle);

  await runDrunkDriveLoop();
  await runSurgeonAndAssetCutscene();
}

function cleanupPhil2(): void {
  $.player1.setControl(true);
  releaseModels(PATRIOT);
  if ($.traffic_cops && +$.traffic_cops !== -1) {
    $.traffic_cops.markAsNoLongerNeeded();
  }
  Camera.Shake(0);
  if ($.phil_noarm) {
    $.phil_noarm.removeElegantly();
  }
  Streaming.UnloadSpecialCharacter(1);
  if ($.radar_blip_phil2_car) $.radar_blip_phil2_car.remove();
  if ($.radar_blip_hospital1) $.radar_blip_hospital1.remove();
  if ($.radar_blip_hospital2) $.radar_blip_hospital2.remove();
  Hud.ClearCounter($.$id.phil2_total_car_health);
  $.timer_mobile_start = Clock.GetGameTimer();
}

export default async function () {
  await runMission(
    {
      name: 'side/phil2.ts',
      textTable: 'PHIL2',
      passedKey: 'PHIL_2',
      reward: 4000,
      progress: 1,
      dropoff: { x: -1004.5, y: 311.1, z: 9.9, heading: 155.7 },
    },
    runPhil2Body,
    cleanupPhil2
  );
}
