import {
  Button,
  CameraMode,
  DrivingMode,
  Facing,
  Interior,
  PadId,
  ParticleObject,
  PedStat,
  PedType,
  PlayerMood,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Vec2,
  type Vec3,
  loadModels,
  releaseModels,
  runMission,
} from '../../core/index.mts';
import { $ } from '../../utils';
import { FAIL } from '../../utils';

interface RoofWaypoint {
  pos: Vec3;
  next: Vec2;
  sprint: boolean;
}

const THREAT_PLAYER1 = 1;
const MISSION_MODELS = [bfinject, ruger, barrel4, faggio, faketarget, SGa];

const COK1_LINES: CutsceneLine[] = [
  { time: 13, key: 'COK1_A' },
  { time: 5570, key: 'COK1_B' },
  { time: 10037, key: 'COK1_C' },
  { time: 11525, key: 'COK1_D' },
  { time: 13845, key: 'COK1_E' },
  { time: 24070, key: 'COK1_F' },
  { time: 27858, key: 'COK1_G' },
  { time: 29027, key: 'COK1_H' },
  { time: 34900, key: 'COK1_I' },
  { time: 42260, key: 'COK1_J' },
  { time: 45900, key: 'COK1_K' },
];

const ROOF_WAYPOINTS_PRE: RoofWaypoint[] = [
  { pos: { x: 351.6, y: 341.3, z: 18.0 }, next: { x: 351.6, y: 347.0 }, sprint: false },
  { pos: { x: 351.6, y: 347.0, z: 18.0 }, next: { x: 350.8, y: 358.0 }, sprint: false },
  { pos: { x: 350.8, y: 358.0, z: 18.0 }, next: { x: 350.4, y: 375.6 }, sprint: true },
  { pos: { x: 350.4, y: 375.6, z: 18.0 }, next: { x: 350.4, y: 380.5 }, sprint: false },
  { pos: { x: 350.4, y: 380.5, z: 19.5 }, next: { x: 349.8, y: 389.3 }, sprint: false },
  { pos: { x: 349.8, y: 389.3, z: 18.0 }, next: { x: 346.0, y: 405.6 }, sprint: true },
  { pos: { x: 346.0, y: 405.6, z: 18.0 }, next: { x: 349.9, y: 415.8 }, sprint: true },
  { pos: { x: 349.9, y: 415.8, z: 18.0 }, next: { x: 355.1, y: 423.7 }, sprint: false },
];

const CAR_CHASE_WAYPOINTS: { pos: Vec3; next: Vec3 }[] = [
  { pos: { x: 541.1, y: 482.6, z: 10.8 }, next: { x: 527.9, y: 974.9, z: 17.6 } },
  { pos: { x: 527.9, y: 974.9, z: 17.6 }, next: { x: 455.1, y: 1285.5, z: 17.3 } },
  { pos: { x: 455.1, y: 1285.5, z: 17.3 }, next: { x: 266.2, y: 1139.9, z: 21.1 } },
];

function createRoofFires(): { f1: ScriptFire; f2: ScriptFire } {
  let f1: ScriptFire, f2: ScriptFire;

  f1 = ScriptFire.Create(347.5, 417.4, 20.6);
  f2 = ScriptFire.Create(350.9, 412.6, 20.6);
  $.roof_barrel3_fire = ScriptFire.Create(349.5, 416.6, 20.6);
  return { f1, f2 };
}

function advanceCarAlongRoute(traitor: Char, traitorsCar: Car): void {
  let i: number;
  let wp: { pos: Vec3; next: Vec3 };

  for (i = 0; i < CAR_CHASE_WAYPOINTS.length; i++) {
    wp = CAR_CHASE_WAYPOINTS[i];
    if (traitor.locateAnyMeans3D(wp.pos.x, wp.pos.y, wp.pos.z, 8.0, 8.0, 6.0, false)) {
      traitorsCar.gotoCoordinates(wp.next.x, wp.next.y, wp.next.z);
    }
  }
}

async function playCok1Cutscene(): Promise<void> {
  let csTime: number, lineIdx: number, fireballTriggered: boolean;
  let csTelly: CutsceneObject;
  let line: CutsceneLine;

  await asyncWait(500);
  Camera.DoFade(1500, 1);

  World.SetExtraColors(8, false);
  Audio.LoadMissionAudio(1, 'mono10' as any);
  Streaming.SetAreaVisible(Interior.Mansion);

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSdiaz');
  Streaming.LoadSpecialCharacter(3, 'dgoona');
  Streaming.LoadSpecialCharacter(4, 'dgoonc');
  Streaming.LoadSpecialModel(CUTOBJ01, 'dcfan');
  Streaming.LoadSpecialModel(CUTOBJ02, 'telly');
  Streaming.LoadAllModelsNow();
  Streaming.LoadScene(-378.3, -591.9, 25.8);

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasSpecialCharacterLoaded(4) ||
    !Streaming.HasModelLoaded(CUTOBJ01) ||
    !Streaming.HasModelLoaded(CUTOBJ02)
  ) {
    await asyncWait(0);
  }

  Cutscene.LoadUncompressedAnim('CSplay');
  Cutscene.LoadUncompressedAnim('csdiaz');
  Cutscene.LoadUncompressedAnim('dgoonc');
  Cutscene.LoadUncompressedAnim('dcfan');
  Cutscene.LoadUncompressedAnim('telly');
  Cutscene.LoadUncompressedAnim('dgoona');

  Cutscene.Load('cok_1');
  World.ClearArea(-378.6, -552.6, 25.5, 15.0, true);
  World.ClearArea(-379.0, -564.6, 19.8, 15.0, true);
  World.SetPedDensityMultiplier(0.0);
  Cutscene.SetOffset(-378.62, -552.676, 18.534);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_diaz = CutsceneObject.Create(SPECIAL02);
  $.cs_diaz.setAnim('csdiaz');
  $.cs_dgoona = CutsceneObject.Create(SPECIAL03);
  $.cs_dgoona.setAnim('dgoona');
  $.cs_dgoonc = CutsceneObject.Create(SPECIAL04);
  $.cs_dgoonc.setAnim('dgoonc');
  $.cs_dcfan = CutsceneObject.Create(CUTOBJ01);
  Cutscene.SetAnimToLoop('dcfan');
  $.cs_dcfan.setAnim('dcfan');
  csTelly = CutsceneObject.Create(CUTOBJ02);
  csTelly.setAnim('telly');

  World.ClearArea(-379.2, -536.4, 16.2, 0.5, true);
  $.player1.setCoordinates(-379.2, -536.4, 16.2);
  $.player1.setHeading(0.0);

  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  fireballTriggered = false;
  csTime = Cutscene.GetTime();

  while (csTime < 54076) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < COK1_LINES.length && csTime >= COK1_LINES[lineIdx].time) {
      line = COK1_LINES[lineIdx];
      Text.PrintNow(line.key, 10000, TextStyle.Middle);
      lineIdx += 1;
    }
    if (!fireballTriggered && csTime >= 19000) {
      fireballTriggered = true;
      if (!Cutscene.WasSkipped()) {
        Fx.AddMovingParticleEffect(ParticleObject.FireballAndSmoke, -375.4, -595.8, 25.75, 0.05, 0.05, 0.05, 0.2, 0, 0, 0, 30000);
      }
    }
    if (csTime >= 53576) {
      Text.ClearPrints();
    }
  }

  Camera.DoFade(1500, 0);
  Text.ClearPrints();
  await asyncWait(1000);

  if (!Cutscene.WasSkipped() && Audio.HasMissionAudioLoaded(1)) {
    Audio.PlayMissionAudio(1);
    while (!Audio.HasMissionAudioFinished(1)) {
      await asyncWait(0);
    }
  }
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.SwitchRubbish(true);
  Cutscene.Clear();
  World.SetPedDensityMultiplier(1.0);
  World.ClearExtraColors(false);
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.UnloadSpecialCharacter(3);
  Streaming.UnloadSpecialCharacter(4);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ02);
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-379.2, -536.4, 16.2);
  await asyncWait(500);
  Camera.DoFade(1500, 1);
}

async function playWindowPeekCutscene(traitor: Char): Promise<void> {
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.player1.setVisible(false);
  $.player1.turnToFaceChar(traitor);

  Camera.SetFixedPosition(391.533, 250.984, 16.481, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(392.37, 251.5, 16.3, SwitchType.JumpCut);
  TIMERB = 0;

  while (TIMERB <= 500) {
    await asyncWait(0);
  }

  Camera.SetInterpolationParameters(5.0, 1000);
  Camera.SetFixedPosition(391.533, 250.984, 16.481, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(392.496, 250.785, 16.3, SwitchType.Interpolation);
  while (TIMERB <= 2000) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }

  Camera.SetInterpolationParameters(5.0, 1000);
  Camera.SetFixedPosition(391.533, 250.984, 16.481, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(392.37, 251.5, 16.3, SwitchType.Interpolation);
  while (TIMERB <= 3500) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }

  if (!Char.IsDead(traitor)) {
    Camera.SetInterpolationParameters(5.0, 1000);
    Camera.SetFixedPosition(391.533, 250.984, 16.481, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(390.645, 251.287, 16.578, SwitchType.Interpolation);
  }
  while (TIMERB <= 5500) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }

  if (!Char.IsDead(traitor)) {
    traitor.setObjRunToCoord(373.0, 257.4);
    traitor.setUsePednodeSeek(false);
    Audio.PlayMissionAudio(1);
    Text.PrintNow('COK1_1', 2000, TextStyle.Middle);
  }
  while (TIMERB <= 6500) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }
}

export default async function (): Promise<void> {
  let i: number;
  let traitor: Char, traitorsMate: Char, stuntDouble: Char;
  let traitorsObjectivesComplete: number, roofFiresCreated: number, blowUpCratesCut: number;
  let dumpsterCut: number, playerTooCloseToTraitor: number;
  let roofBarrel1: ScriptObject, roofBarrel2: ScriptObject, fakePlayer: ScriptObject;
  let cheatingBiker: Car, chaseMoped: Car;
  let wp: RoofWaypoint;

  traitor = -1 as any;
  traitorsMate = -1 as any;
  stuntDouble = -1 as any;
  roofBarrel1 = -1 as any;
  roofBarrel2 = -1 as any;
  fakePlayer = -1 as any;
  cheatingBiker = -1 as any;
  chaseMoped = -1 as any;

  await runMission(
    {
      name: 'story/baron1.ts',
      textTable: 'BARON1',
      passedKey: 'COK_1',
      reward: 1000,
      progress: 1,
      dropoff: { x: -288.2, y: -487.5, z: 9.8, heading: 275.0 },
    },
    async () => {
      traitorsObjectivesComplete = 0;
      $.traitorx = 391.6;
      $.traitory = 251.2;
      $.traitorz = 14.0;
      roofFiresCreated = 0;
      blowUpCratesCut = 0;
      dumpsterCut = 0;
      playerTooCloseToTraitor = 0;
      $.abandon_upsidedown_car = 0;

      await playCok1Cutscene();

      Text.PrintNow('COK1_10', 10000, TextStyle.Middle);
      $.baron_blip1 = Blip.AddForCoord(380.3, 247.4, 10.0);

      Streaming.LoadSpecialCharacter(5, 'SGc');
      await loadModels(...MISSION_MODELS);
      while (!Streaming.HasSpecialCharacterLoaded(5)) {
        await asyncWait(0);
      }

      while (
        !$.player1.locateStoppedInCar3D(380.3, 247.4, 10.0, 3.0, 3.0, 3.0, true) &&
        !$.player1.locateOnFoot3D(380.3, 247.4, 10.0, 3.0, 3.0, 3.0, false)
      ) {
        await asyncWait(0);
      }

      $.baron_blip1.remove();
      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      Camera.SetFixedPosition(387.967, 246.69, 15.277, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(388.694, 247.372, 15.356, SwitchType.JumpCut);
      Text.PrintNow('COK1_11', 5000, TextStyle.Middle);
      await asyncWait(1600);
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      Camera.RestoreJumpcut();

      $.baron_blip1 = Blip.AddForCoord($.traitorx, $.traitory, $.traitorz);
      while (!$.player1.locateOnFoot3D($.traitorx, $.traitory, $.traitorz, 1.0, 1.0, 2.0, true)) {
        await asyncWait(0);
      }
      $.baron_blip1.remove();

      World.ClearArea(370.99, 256.28, 18.4, 3.0, true);
      traitor = Char.Create(PedType.CivMale, SPECIAL05, 370.99, 256.28, 18.4);
      traitor.shutUp(true);
      traitor.setHealth(600);
      traitor.clearThreatSearch();
      traitor.setHeading(224.7);
      $.baron_blip1 = Blip.AddForChar(traitor);
      traitor.setObjWaitOnFoot();
      traitor.setPersonality(PedStat.ToughGuy);
      traitor.setRunning(true);

      $.gen_car55.switch(0);
      chaseMoped = Car.Create(faggio, 376.9, 477.0, 11.2);
      chaseMoped.setHeading(282.0);
      Audio.LoadMissionAudio(1, 'COK1_1' as any);
      Audio.LoadMissionAudio(2, 'COK1_4' as any);

      await playWindowPeekCutscene(traitor);

      $.player1.setCoordinates(391.3, 251.8, 14.4);
      $.player1.setHeading(90.0);
      Camera.RestoreJumpcut();
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      $.player1.setVisible(true);

      roofBarrel1 = ScriptObject.Create(barrel4, 347.5, 417.4, 20.6);
      roofBarrel2 = ScriptObject.Create(barrel4, 352.9, 416.5, 20.6);

      if (!Char.IsDead(traitor)) {
        World.ClearArea(358.7, 277.0, 22.5, 3.0, true);
        traitor.setCoordinates(358.7, 277.0, 22.5);
        traitor.setHeading(247.0);
        traitor.giveWeapon(WeaponType.Ruger, 30000);
        traitor.setCurrentWeapon(WeaponType.Ruger);
      }

      Text.PrintNow('COK1_7', 5000, TextStyle.BottomRight);
      TIMERB = 0;

      while (!$.scplayer.locateAnyMeans3D(374.3, 265.5, 23.5, 2.0, 2.0, 3.0, false)) {
        await asyncWait(0);
        if (Char.IsDead(traitor)) {
          Text.PrintNow('COK1_9', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }
        if (TIMERB > 60000) {
          Text.PrintNow('TEX1_5', 5000, TextStyle.BottomRight);
          traitor?.delete();
          FAIL('mission_failed');
        }
      }

      Weather.Force(WeatherType.Sunny);
      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      $.player1.setMood(PlayerMood.PissedOff, 300000);

      if (!Char.IsDead(traitor)) {
        Camera.SetFixedPosition(357.505, 277.646, 24.28, 0.0, 0.0, 0.0);
        Camera.PointAtPoint(358.296, 277.044, 24.171, SwitchType.JumpCut);
        traitor.setStayInSamePlace(true);
        traitor.clearThreatSearch();
        $.scplayer.setObjNoObj();
        Char.SetThreatReactionRangeMultiplier(3.0);
        Audio.PlayMissionAudio(2);
        Text.PrintNow('COK1_4', 1000, TextStyle.Middle);
        if (!$.player1.isOnAnyBike()) {
          World.ClearArea(373.8, 265.3, 22.5, 2.0, true);
          stuntDouble = Char.Create(PedType.CivFemale, null as any, 373.8, 265.3, 22.5);
          stuntDouble.setHealth(1000);
          stuntDouble.setSuffersCriticalHits(false);
          stuntDouble.clearThreatSearch();
          stuntDouble.setPersonality(PedStat.ToughGuy);
          stuntDouble.setHeading(48.0);
          Char.SetThreatReactionRangeMultiplier(2.0);
          traitor.setObjKillCharOnFoot(stuntDouble);
          $.player1.setCoordinates(349.4, 278.0, 18.6);
        } else {
          $.player1.setCoordinates(373.7, 265.5, 22.5);
          $.player1.setHeading(50.0);
          cheatingBiker = $.player1.storeCarIsIn();
          Game.SetEveryoneIgnorePlayer($.player1, false);
          fakePlayer = ScriptObject.Create(faketarget, 371.6, 267.7, 22.0);
          traitor.setAccuracy(100);
          traitor.setObjDestroyObject(fakePlayer);
        }
      }

      await asyncWait(500);
      if (!$.player1.isOnAnyBike() && !Char.IsDead(stuntDouble)) {
        stuntDouble.setWaitState(WaitState.PlayAnimDuck, 2000);
        $.scplayer.setWaitState(WaitState.PlayAnimDuck, 2000);
      } else if ($.player1.isOnAnyBike() && !Car.IsDead(cheatingBiker)) {
        cheatingBiker.burstTire(0);
        cheatingBiker.burstTire(1);
        cheatingBiker.setHealth(350);
      }

      await asyncWait(1500);
      if (!Char.IsDead(traitor)) {
        traitor.setStayInSamePlace(false);
        traitor.clearThreatSearch();
        Char.SetThreatReactionRangeMultiplier(1.0);
        World.ClearArea(350.5, 317.5, 18.5, 2.0, true);
        traitor.setCoordinates(350.5, 317.5, 18.5);
        traitor.setObjRunToCoord(351.6, 341.3);
      }
      if (!$.player1.isOnAnyBike()) {
        stuntDouble?.delete();
        $.player1.setCoordinates(373.8, 265.3, 22.4);
        $.player1.setHeading(48.0);
      }

      Hud.SwitchWidescreen(false);
      Camera.RestoreJumpcut();
      Audio.LoadMissionAudio(1, 'COK1_2' as any);
      Audio.LoadMissionAudio(2, 'COK1_5' as any);
      TIMERB = 0;
      await asyncWait(400);
      $.player1.setControl(true);
      if (!$.player1.isOnAnyBike()) {
        $.scplayer.setWaitState(WaitState.False, 0);
        $.scplayer.clearWaitState();
      }

      World.ClearArea(417.1, 464.3, 27.4, 2.0, true);
      if (!Char.IsDead(traitor)) {
        $.traitors_car = Car.Create(bfinject, 417.1, 464.3, 27.4);
        $.traitors_car.setHeavy(true);
      }
      World.ClearAreaOfCars(361.9, 269.1, 26.0, 336.5, 380.8, 15.0);
      World.ClearAreaOfCars(334.4, 381.4, 26.0, 383.9, 478.7, 15.0);

      while (!traitor.isInCar($.traitors_car)) {
        await asyncWait(0);
        if (Car.IsDead($.traitors_car) || Char.IsDead(traitor)) {
          Text.PrintNow('COK1_9', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }
        if (traitorsObjectivesComplete === 0) {
          for (i = 0; i < ROOF_WAYPOINTS_PRE.length; i++) {
            wp = ROOF_WAYPOINTS_PRE[i];
            if (traitor.locateAnyMeans3D(wp.pos.x, wp.pos.y, wp.pos.z, 1.0, 1.0, 5.0, false)) {
              if (wp.sprint) {
                traitor.setObjSprintToCoord(wp.next.x, wp.next.y);
              } else {
                traitor.setObjRunToCoord(wp.next.x, wp.next.y);
              }
              traitor.setUsePednodeSeek(false);
            }
          }
          if (blowUpCratesCut === 0 && TIMERB > 60000) {
            Text.PrintNow('TEX1_5', 5000, TextStyle.BottomRight);
            traitor?.delete();
            FAIL('mission_failed');
          }
          if (traitor.locateAnyMeans3D(355.1, 423.7, 20.6, 1.0, 1.0, 5.0, false)) {
            if ($.player1.locateAnyMeans3D(355.1, 423.7, 20.6, 10.0, 11.0, 7.0, false)) {
              if (Audio.HasMissionAudioLoaded(2)) {
                Audio.PlayMissionAudio(2);
                Text.PrintNow('COK1_5', 2000, TextStyle.Middle);
              }
              playerTooCloseToTraitor = 1;
              blowUpCratesCut = 1;
            }
            if (blowUpCratesCut === 0) {
              traitor.setObjWaitOnFoot();
              if ($.player1.locateAnyMeans3D(352.4, 415.3, 25.0, 10.0, 20.0, 7.0, false)) {
                $.player1.setControl(false);
                Hud.SwitchWidescreen(true);
                Camera.SetFixedPosition(357.699, 429.507, 19.518, 0.0, 0.0, 0.0);
                Camera.PointAtPoint(357.237, 428.62, 19.533, SwitchType.JumpCut);
                traitor.setCoordinates(356.6, 428.2, 18.1);
                traitor.setHeading(158.0);
                if (Audio.HasMissionAudioLoaded(1)) {
                  Audio.PlayMissionAudio(1);
                  Text.PrintNow('COK1_2', 2000, TextStyle.Middle);
                }
                await asyncWait(600);
                if (!Char.IsDead(traitor)) {
                  traitor.setAccuracy(100);
                  traitor.setObjDestroyObject(roofBarrel2);
                }
                await asyncWait(500);
                createRoofFires();
                await asyncWait(900);
                if (!Char.IsDead(traitor)) {
                  traitor.setObjNoObj();
                  traitor.setStayInSamePlace(false);
                  traitor.clearThreatSearch();
                  traitor.setObjSprintToCoord(366.0, 444.6);
                  traitor.setUsePednodeSeek(false);
                }
                $.scplayer.setHeading(344.0);
                Camera.SetBehindPlayer();
                Camera.RestoreJumpcut();
                $.player1.setControl(true);
                Hud.SwitchWidescreen(false);
                if (Audio.HasMissionAudioLoaded(2)) {
                  Audio.PlayMissionAudio(2);
                  Text.PrintNow('COK1_5', 2000, TextStyle.Middle);
                }
                blowUpCratesCut = 1;
              }
            } else if (!Char.IsDead(traitor)) {
              traitor.setObjSprintToCoord(360.4, 432.9);
              traitor.setUsePednodeSeek(false);
            }
          }
          if (!Char.IsDead(traitor)) {
            if (traitor.locateAnyMeans3D(366.0, 444.6, 19.7, 1.0, 1.0, 5.0, false)) {
              traitor.setObjSprintToCoord(374.0, 456.3);
              traitor.setUsePednodeSeek(false);
            }
            if (traitor.locateAnyMeans3D(374.0, 456.3, 19.7, 1.0, 1.0, 5.0, false)) {
              traitor.setObjRunToCoord(374.2, 465.8);
              traitor.setUsePednodeSeek(false);
            }
            if (
              traitor.locateAnyMeans3D(374.2, 465.8, 19.4, 1.0, 1.0, 5.0, false) &&
              dumpsterCut === 0 &&
              !Car.IsDead($.traitors_car)
            ) {
              $.traitors_car.setStrong(true);
              $.traitors_car.setCoordinates(368.4, 478.6, 10.4);
              traitorsMate = Char.CreateInsideCar($.traitors_car, PedType.Gang3, SGa);
              traitorsMate.giveWeapon(WeaponType.Ruger, 30000);
              traitorsMate.setPersonality(PedStat.ToughGuy);
              traitorsMate.clearThreatSearch();
              $.traitors_car.setHeading(311.0);
              $.traitors_car.setCruiseSpeed(0.0);
              traitor.setObjRunToCoord(375.5, 471.4);
              traitor.setUsePednodeSeek(false);
              $.player1.setControl(false);
              Hud.SwitchWidescreen(true);
              Camera.SetFixedPosition(382.421, 481.019, 12.024, 0.0, 0.0, 0.0);
              Camera.PointAtPoint(381.675, 480.371, 12.177, SwitchType.JumpCut);
              dumpsterCut = 1;
            }
          }
        }
        if (
          ((roofFiresCreated === 1 && blowUpCratesCut === 1) || playerTooCloseToTraitor === 1) &&
          !Char.IsDead(traitor) &&
          traitor.locateAnyMeans3D(355.1, 423.7, 20.6, 1.0, 1.0, 5.0, false)
        ) {
          traitor.setObjRunToCoord(366.0, 444.6);
        }
        if ((roofBarrel1.hasBeenDamaged() || roofBarrel2.hasBeenDamaged()) && roofFiresCreated === 0 && blowUpCratesCut === 0) {
          createRoofFires();
          roofFiresCreated = 1;
          blowUpCratesCut = 1;
        }
        if (
          !Char.IsDead(traitor) &&
          traitorsObjectivesComplete === 0 &&
          traitor.locateAnyMeans3D(375.5, 471.4, 14.1, 3.0, 3.0, 5.0, false) &&
          !Car.IsDead($.traitors_car)
        ) {
          traitor.setObjEnterCarAsPassenger($.traitors_car);
          traitorsObjectivesComplete = 1;
        }
      }

      $.player1.setHeading(0.0);
      Camera.SetBehindPlayer();
      Camera.RestoreJumpcut();
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      Text.PrintNow('COK1_8', 15000, TextStyle.BottomRight);
      await asyncWait(2000);

      if (!Char.IsDead(traitor) && !Car.IsDead($.traitors_car)) {
        traitor.shutUp(false);
        traitor.setObjNoObj();
        traitor.warpFromCarToCoord(349.4, 278.0, 18.6);
        traitor.attachToCar($.traitors_car, 0.4, 0.0, 1.0, Facing.Back, 180.0, WeaponType.Ruger);
        traitor.setThreatSearch(THREAT_PLAYER1);
        traitor.setAccuracy(50);
        traitor.setObjKillPlayerOnFoot($.player1);
        traitor.setRunning(true);
        $.traitors_car.gotoCoordinates(541.1, 482.6, 10.8);
        $.traitors_car.setCruiseSpeed(18.0);
        $.traitors_car.setDrivingStyle(DrivingMode.AvoidCars);
      }

      TIMERA = 0;
      while (
        !$.player1.locateAnyMeans3D(34.9, 1086.8, 14.5, 20.0, 20.0, 10.0, false) ||
        !traitor.locateAnyMeans3D(34.9, 1086.8, 14.5, 15.0, 15.0, 10.0, false)
      ) {
        await asyncWait(0);
        if (Char.IsDead(traitor)) {
          Text.PrintNow('COK1_9', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }
        if (!$.player1.locateAnyMeansChar2D(traitor, 180.0, 180.0, false)) {
          Text.PrintNow('TEX1_5', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }

        if (!Car.IsDead($.traitors_car)) {
          if (!Char.IsDead(traitorsMate)) {
            if (!traitorsMate.isInCar($.traitors_car)) {
              traitor.detachFromCar();
              traitorsMate.setObjKillPlayerOnFoot($.player1);
            }
            if ($.traitors_car.isInWater()) {
              traitor.detachFromCar();
            }
          }
          if (!traitor.isInCar($.traitors_car) && (Char.IsDead(traitorsMate) || !traitorsMate.isInCar($.traitors_car))) {
            $.traitors_car.setCruiseSpeed(0.0);
          }
          if ($.player1.isInCar($.traitors_car)) {
            traitor.detachFromCar();
            if (TIMERA > 1000) {
              traitor.setRunning(true);
              traitor.setObjEnterCarAsDriver($.traitors_car);
              TIMERA = 0;
            }
          }
          if (Char.IsDead(traitorsMate)) {
            traitor.detachFromCar();
            if ($.traitors_car.isHealthGreater(269)) {
              traitor.setObjEnterCarAsDriver($.traitors_car);
              $.traitors_car.setCruiseSpeed(0.0);
            } else if (TIMERA > 1500) {
              traitor.setRunning(true);
              traitor.setObjStealAnyCar();
              TIMERA = 0;
            }
          }
          if ($.abandon_upsidedown_car === 0 && $.traitors_car.isUpsidedown()) {
            if (!traitor.isInCar($.traitors_car)) {
              traitor.detachFromCar();
              traitor.setObjStealAnyCar();
            } else {
              traitor.setObjLeaveCar($.traitors_car);
            }
            $.abandon_upsidedown_car = 1;
          }
          if (!$.traitors_car.isHealthGreater(270)) {
            $.traitors_car.setCruiseSpeed(10.0);
            traitor.detachFromCar();
            if (traitor.isInCar($.traitors_car)) {
              traitor.setObjLeaveCar($.traitors_car);
              while (traitor.isInCar($.traitors_car)) {
                await asyncWait(0);
                if (Char.IsDead(traitor)) {
                  Text.PrintNow('COK1_9', 5000, TextStyle.BottomRight);
                  FAIL('mission_failed');
                }
              }
            }
            if (traitor.isInAnyCar()) {
              $.traitors_car = traitor.storeCarIsIn();
              if (!Car.IsDead($.traitors_car)) {
                $.traitors_car.gotoCoordinates(34.9, 1086.8, 14.5);
                $.traitors_car.setDrivingStyle(DrivingMode.AvoidCars);
              }
            } else if (TIMERA > 1500) {
              traitor.setRunning(true);
              traitor.setObjStealAnyCar();
              TIMERA = 0;
            }
          }
        } else if (traitor.isInAnyCar()) {
          $.traitors_car = traitor.storeCarIsIn();
          if (!Car.IsDead($.traitors_car)) {
            $.traitors_car.gotoCoordinates(34.9, 1086.8, 14.5);
            $.traitors_car.setDrivingStyle(DrivingMode.AvoidCars);
          }
        } else if (TIMERA > 1500) {
          traitor.setRunning(true);
          traitor.setObjStealAnyCar();
          TIMERA = 0;
        }

        if (!Char.IsDead(traitorsMate) && !Car.IsDead($.traitors_car) && traitorsMate.isInCar($.traitors_car)) {
          if ($.player1.locateAnyMeansChar2D(traitor, 50.0, 50.0, false)) {
            $.traitors_car.setCruiseSpeed(34.0);
            traitor.setAccuracy(60);
          } else {
            $.traitors_car.setCruiseSpeed(18.0);
            traitor.setAccuracy(50);
          }
          advanceCarAlongRoute(traitor, $.traitors_car);
        }
        if (!Char.IsDead(traitor) && !Car.IsDead($.traitors_car) && traitor.isInCar($.traitors_car)) {
          $.traitors_car.setCruiseSpeed($.player1.locateAnyMeansChar2D(traitor, 50.0, 50.0, false) ? 34.0 : 20.0);
          advanceCarAlongRoute(traitor, $.traitors_car);
        }
        if (traitor.locateAnyMeans3D(266.2, 1139.9, 21.1, 8.0, 8.0, 6.0, false) && !Car.IsDead($.traitors_car)) {
          $.traitors_car.gotoCoordinates(34.9, 1086.8, 14.5);
        }
        if ((roofBarrel1.hasBeenDamaged() || roofBarrel2.hasBeenDamaged()) && roofFiresCreated === 0) {
          createRoofFires();
          roofFiresCreated = 1;
        }
      }

      $.player1.setControl(false);
      await asyncWait(0);
      Hud.SwitchWidescreen(true);
      if (!Char.IsDead(traitor)) {
        if (traitor.isInAnyCar()) {
          traitor.warpFromCarToCoord(56.4, 1081.1, 15.0);
        }
        traitor.detachFromCar();
        traitor.clearThreatSearch();
        traitor.setObjNoObj();
        traitor.setCoordinates(56.4, 1081.1, 15.0);
        traitor.setHeading(275.0);
        traitor.setObjRunToCoord(72.4, 1082.8);
        traitor.setUsePednodeSeek(false);
      }
      Camera.SetFixedPosition(79.834, 1069.695, 14.212, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(79.273, 1070.427, 14.597, SwitchType.JumpCut);
      await asyncWait(3000);
      traitor?.delete();
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      Camera.RestoreJumpcut();

      $.flag_baron_mission1_passed = 1;
      $.stubby_in_stock = 1;
      $.katana_in_stock = 1;
    },
    () => {
      $.timer_mobile_start = Clock.GetGameTimer();
      $.baron_blip1.remove();
      releaseModels(...MISSION_MODELS);
      $.traitors_car.markAsNoLongerNeeded();
      traitor?.markAsNoLongerNeeded();
      traitorsMate?.markAsNoLongerNeeded();
      Streaming.UnloadSpecialCharacter(5);
      Char.SetThreatReactionRangeMultiplier(0.0);
      $.gen_car55.switch(101);
      if (!Car.IsDead($.traitors_car)) {
        $.traitors_car.setStrong(false);
      }
      Audio.ClearMissionAudio(1);
      Audio.ClearMissionAudio(2);
      Weather.Release();
      stuntDouble?.delete();
      roofBarrel1?.markAsNoLongerNeeded();
      roofBarrel2?.markAsNoLongerNeeded();
      World.RemoveAllScriptFires();
    }
  );
}
