import {
  BlipColor,
  Button,
  CarLock,
  DrivingMode,
  Fade,
  HudObject,
  Interior,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  RadarSprite,
  RadioChannel,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  addCoordBlip,
  clearArea,
  createObjectAt,
  createPickupAt,
  fadeIn,
  fadeOut,
  loadModels,
  loadSpecialChars,
  locatePlayerAnyMeans,
  locatePlayerOnFoot,
  releaseModels,
  runCutscene,
  runMission,
  setFixedCamera,
  spawnPed,
  spawnVehicle,
  unloadSpecialChars,
  vec3,
  waitSkippable,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface AmmuHelpShot {
  pos: Vec3;
  lookAt: Vec3;
  helpKey: string;
  waitMs: number;
  minDelayMs: number;
}

const LAW2A_LINES: CutsceneLine[] = [
  { time: 987, key: 'LAW2_A' },
  { time: 6800, key: 'LAW2_B' },
  { time: 11088, key: 'LAW2_C' },
  { time: 12888, key: 'LAW2_D' },
  { time: 14496, key: 'LAW2_E' },
  { time: 17164, key: 'LAW2_F' },
  { time: 18793, key: 'LAW2_G' },
  { time: 22223, key: 'LAW2_H' },
  { time: 25376, key: 'LAW2_I' },
  { time: 28768, key: 'LAW2_J' },
  { time: 31266, key: 'LAW2_K' },
];

const LAW2B_LINES: CutsceneLine[] = [
  { time: 1018, key: 'LAW2B_A' },
  { time: 2526, key: 'LAW2B_B' },
  { time: 5339, key: 'LAW2B_D' },
  { time: 9000, key: 'LAW2B_C' },
  { time: 11311, key: 'LAW2B_E' },
  { time: 12536, key: 'LAW2B_F' },
  { time: 14601, key: 'LAW2B_G' },
  { time: 16228, key: 'LAW2B_H' },
  { time: 18290, key: 'LAW2B_I' },
  { time: 20060, key: 'LAW2B_J' },
  { time: 23582, key: 'LAW2B_K' },
  { time: 31000, key: 'LAW2B_L' },
  { time: 34762, key: 'LAW2B_M' },
  { time: 36141, key: 'LAW2B_N' },
  { time: 37719, key: 'LAW2B_O' },
  { time: 40549, key: 'LAW2B_P' },
  { time: 42314, key: 'LAW2B_Q' },
  { time: 44319, key: 'LAW2B_R' },
  { time: 46344, key: 'LAW2B_S' },
  { time: 50737, key: 'LAW2B_T' },
  { time: 54654, key: 'LAW2B_U' },
  { time: 60868, key: 'LAW2B_V' },
  { time: 64355, key: 'LAW2B_W' },
];

const LAW2C_LINES: CutsceneLine[] = [
  { time: 3050, key: 'LAW2C_A' },
  { time: 9000, key: 'LAW2C_B' },
  { time: 10080, key: 'LAW2C_C' },
  { time: 13080, key: 'LAW2C_D' },
  { time: 14250, key: 'LAW2C_E' },
  { time: 21170, key: 'LAW2C_F' },
  { time: 23160, key: 'LAW2C_G' },
  { time: 28030, key: 'LAW2C_H' },
  { time: 34070, key: 'LAW2C_I' },
  { time: 36060, key: 'LAW2C_J' },
  { time: 39100, key: 'LAW2C_K' },
];

const LANCE_WAYPOINTS: Vec3[] = [
  vec3(427.6, -584.7, 10.6),
  vec3(421.0, -598.1, 10.6),
  vec3(413.3, -614.3, 10.6),
  vec3(405.6, -632.4, 10.6),
  vec3(429.1, -648.7, 10.6),
  vec3(429.5, -653.7, 10.6),
];

const AMBUSH_CHEF_SPAWNS: { pos: Transform; weapon: number }[] = [
  { pos: { x: 439.2, y: -567.9, z: 9.6, heading: 154.0 }, weapon: WeaponType.Cleaver },
  { pos: { x: 438.2, y: -567.8, z: 9.6, heading: 154.0 }, weapon: WeaponType.Knife },
  { pos: { x: 437.2, y: -567.4, z: 9.6, heading: 154.0 }, weapon: WeaponType.Cleaver },
];

const AMMU_HELP_SHOTS: AmmuHelpShot[] = [
  { pos: vec3(-54.730, -1479.250, 11.418), lookAt: vec3(-55.647, -1479.631, 11.299), helpKey: 'LAW3_11', waitMs: 3000, minDelayMs: 1000 },
  { pos: vec3(-63.091, -1483.060, 12.398), lookAt: vec3(-63.189, -1484.055, 12.396), helpKey: 'LAW3_12', waitMs: 3500, minDelayMs: 500 },
  { pos: vec3(-61.233, -1482.864, 11.818), lookAt: vec3(-61.601, -1483.793, 11.811), helpKey: 'LAW3_13', waitMs: 4000, minDelayMs: 0 },
  { pos: vec3(-68.227, -1479.893, 11.670), lookAt: vec3(-67.359, -1480.372, 11.544), helpKey: 'LAW3_14', waitMs: 4000, minDelayMs: 0 },
  { pos: vec3(-63.091, -1483.060, 12.398), lookAt: vec3(-63.189, -1484.055, 12.396), helpKey: 'HELP46', waitMs: 4000, minDelayMs: 0 },
  { pos: vec3(-61.233, -1482.864, 11.818), lookAt: vec3(-61.601, -1483.793, 11.811), helpKey: 'HELP47', waitMs: 4000, minDelayMs: 0 },
];

function checkLanceAndCarAlive(): void {
  if (Char.IsDead($.buddy)) {
    Text.PrintNow('COK2_26', 5000, 2);
    FAIL('mission_failed');
  }
  if (Car.IsDead($.buddycar)) {
    FAIL('mission_failed');
  }
}

function updateLanceAndCarBlips(distThreshold: number): void {
  if (!$.player1.locateAnyMeansChar3D($.buddy, distThreshold, distThreshold, 10.0, false)) {
    if ($.buddy_blip_active === 0) {
      $.buddy_blip.remove();
      $.buddy_blip = Blip.AddForChar($.buddy);
      Text.PrintNow('LAW2_13', 5000, 2);
      $.buddy_blip_active = 1;
    }
  } else if (!Car.IsDead($.buddycar)) {
    if (!$.buddy.isInCar($.buddycar)) {
      $.buddy.setObjEnterCarAsPassenger($.buddycar);
    }
    if ($.player1.isInCar($.buddycar)) {
      $.buddy_blip.remove();
    }
    $.buddy_blip_active = 0;
  }

  if (!$.player1.isInCar($.buddycar)) {
    if (!$.buddy.isInCar($.buddycar) && $.buddycar_blip_active === 0) {
      $.buddycar_blip.remove();
      $.buddycar_blip = Blip.AddForCar($.buddycar);
      $.buddycar_blip_active = 1;
    }
  } else if ($.buddycar_blip_active === 1) {
    $.buddycar_blip.remove();
    $.buddycar_blip_active = 0;
  }
}

function updateAmbushChefsChase(chefs: Char[], releaseFar: boolean): void {
  let i: number;
  let chef: Char, playerPos: Vec3;

  playerPos = $.player1.getCoordinates();
  for (i = 0; i < chefs.length; i++) {
    chef = chefs[i];
    if (!Char.IsDead(chef)) {
      if (!chef.isWanderPathClear(playerPos.x, playerPos.y, playerPos.z, 4.0)) {
        chef.followPath(playerPos.x, playerPos.y, playerPos.z, 2.0, 1);
      }
      if (releaseFar && !$.player1.locateAnyMeansChar2D(chef, 120.0, 120.0, false)) {
        chef.markAsNoLongerNeeded();
      }
    } else if (releaseFar) {
      chef.markAsNoLongerNeeded();
    }
  }
}

async function runChefConfrontationAndPickup(): Promise<Pickup> {
  let phonePickup: Pickup, phoneBlip: Blip, phonePos: Vec3;
  let cutStarted: boolean, cutDone: boolean, controlsRestored: boolean, onPhoneAgain: boolean;
  let dialogueStage: number, audioLoading: boolean, mode: number;

  $.ambush_bloke1 = spawnPed(PedType.CivFemale, SPECIAL03, { x: 433.7, y: -575.9, z: 9.7, heading: 70.0 });
  $.ambush_bloke1.setHealth(100);
  $.ambush_bloke1.setAnsweringMobile(true);
  $.ambush_bloke1.clearThreatSearch();

  Text.PrintNow('LAW2_7', 10000, 2);
  $.lawyer_blip1 = Blip.AddForChar($.ambush_bloke1);

  cutStarted = false;
  cutDone = false;
  controlsRestored = false;
  onPhoneAgain = false;
  dialogueStage = 0;
  audioLoading = false;
  TIMERB = 0;

  while (!Char.IsDead($.ambush_bloke1)) {
    await asyncWait(0);
    if (!cutDone) {
      if (!$.ambush_bloke1.isHealthGreater(99)) {
        $.ambush_bloke1.setAnsweringMobile(false);
        $.ambush_bloke1.setObjKillPlayerOnFoot($.player1);
        cutDone = true;
        continue;
      }

      if (!cutStarted && $.player1.locateAnyMeansChar3D($.ambush_bloke1, 8.0, 8.0, 3.0, false)) {
        $.player1.setControl(false);
        Hud.SwitchWidescreen(true);
        if ($.player1.isInAnyCar()) {
          $.scplayer.setObjLeaveAnyCar();
        }
        setFixedCamera(vec3(434.913, -575.577, 11.245), vec3(433.925, -575.730, 11.256), SwitchType.JumpCut);
        await asyncWait(2000);
        if (!Char.IsDead($.ambush_bloke1)) {
          setFixedCamera(vec3(431.418, -566.374, 16.361), vec3(431.554, -567.186, 15.795), SwitchType.JumpCut);
          $.ambush_bloke1.lookAtCharAlways($.scplayer);
          $.scplayer.lookAtCharAlways($.ambush_bloke1);
          $.ambush_bloke1.turnToFaceChar($.scplayer);
          $.scplayer.turnToFaceChar($.ambush_bloke1);
          TIMERB = 0;
          while ($.player1.isInAnyCar()) {
            await asyncWait(0);
            if (TIMERB > 2000) {
              $.player1.warpFromCarToCoord(428.4, -573.7, 9.7);
            }
          }
          $.scplayer.setObjGotoCoordOnFoot(433.7, -575.9);
          cutStarted = true;
          TIMERB = 0;
        }
      }

      if (cutStarted && !Char.IsDead($.ambush_bloke1)) {
        if ($.player1.locateAnyMeansChar3D($.ambush_bloke1, 0.7, 0.7, 2.0, false)) {
          $.scplayer.setObjNoObj();
        }
        if (dialogueStage === 0) {
          if (!audioLoading) {
            Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW2_1' as any);
            Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW2_2' as any);
            audioLoading = true;
          } else if (
            Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) &&
            Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
          ) {
            $.player1.shutUp(true);
            Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
            $.ambush_bloke1.setAnsweringMobile(false);
            Text.PrintNow('LAW2_1', 2000, 2);
            $.ambush_bloke1.setWaitState(WaitState.PlayAnimChat, 10000);
            while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
              await asyncWait(0);
            }
            if (!Char.IsDead($.ambush_bloke1)) {
              $.ambush_bloke1.setWaitState(WaitState.False, 100);
            }
            await asyncWait(500);
            Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
            Text.PrintNow('LAW2_2', 2000, 2);
            dialogueStage = 1;
            audioLoading = false;
            TIMERB = 0;
          }
        } else if (dialogueStage === 1 && TIMERB > 2000) {
          if (!audioLoading) {
            Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW2_3' as any);
            audioLoading = true;
          } else if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
            Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
            Text.PrintNow('LAW2_3', 2000, 2);
            $.player1.setMood(PlayerMood.Angry, 60000);
            if (!Char.IsDead($.ambush_bloke1)) {
              $.ambush_bloke1.setWaitState(WaitState.PlayAnimChat, 1500);
            }
            while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
              await asyncWait(0);
            }
            $.player1.shutUp(false);
            cutDone = true;
          }
        }
      }
    } else {
      if (!controlsRestored) {
        if (!Char.IsDead($.ambush_bloke1)) {
          $.ambush_bloke1.stopLooking();
          $.ambush_bloke1.setObjKillPlayerOnFoot($.player1);
          $.scplayer.setObjNoObj();
          $.ambush_bloke1.setWaitState(WaitState.False, 0);
          mode = Pad.GetControllerMode();
          if (mode === 0 || mode === 1) Text.PrintHelp('HELP17');
          else if (mode === 2) Text.PrintHelp('HELP18');
          else Text.PrintHelp('HELP55');
        }
        $.player1.setControl(true);
        Hud.SwitchWidescreen(false);
        Camera.RestoreJumpcut();
        Camera.SetBehindPlayer();
        controlsRestored = true;
      }

      if (!Char.IsDead($.ambush_bloke1)) {
        if (!$.ambush_bloke1.locateOnFoot3D(433.7, -575.9, 9.7, 8.0, 8.0, 3.0, false)) {
          if (!onPhoneAgain) {
            $.ambush_bloke1.setObjGotoCoordOnFoot(433.7, -575.9);
            onPhoneAgain = true;
          }
        } else if (onPhoneAgain && $.ambush_bloke1.isObjectivePassed()) {
          $.ambush_bloke1.setAnsweringMobile(true);
          onPhoneAgain = false;
        }
        if (locatePlayerAnyMeans($.player1, vec3(433.7, -575.9, 9.7), vec3(8.0, 8.0, 3.0), false)) {
          $.ambush_bloke1.setAnsweringMobile(false);
          $.ambush_bloke1.setObjKillPlayerOnFoot($.player1);
          onPhoneAgain = false;
        }
      }
    }
  }

  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  $.scplayer.stopLooking();
  $.lawyer_blip1.remove();

  if (Char.DoesExist($.ambush_bloke1)) {
    phonePos = World.GetDeadCharPickupCoords($.ambush_bloke1);
    phonePickup = createPickupAt(cellphone, PickupType.Once, vec3(phonePos.x, phonePos.y, phonePos.z + 0.5));
  } else {
    phonePickup = createPickupAt(cellphone, PickupType.Once, vec3(433.7, -575.9, 9.7));
  }
  phoneBlip = Blip.AddForPickup(phonePickup);
  Text.PrintNow('LAW2_11', 5000, 2);

  while (!phonePickup.hasBeenCollected()) {
    await asyncWait(0);
  }
  $.player1.setControl(false);
  Text.ClearThisPrint('LAW2_11');
  Text.PrintHelp('LAW2_12');
  phoneBlip.remove();
  await asyncWait(1500);
  return phonePickup;
}

async function runMeetLanceCutscene(): Promise<void> {
  let lineIdx: number;

  Camera.SetFadingColor(0, 0, 0);
  await fadeOut(1000);
  Text.ClearHelp();
  $.ambush_bloke1.delete();
  $.lawyer_blip1.remove();

  $.breakout_timer_start = Clock.GetGameTimer();
  while (!$.player1.canStartMission() && Clock.GetGameTimer() - $.breakout_timer_start < 5000) {
    await asyncWait(0);
  }
  $.player1.makeSafeForCutscene();
  World.SwitchRubbish(false);
  Streaming.Switch(false);
  Streaming.LoadSpecialModel(CUTOBJ01, 'guncolt');
  Streaming.LoadScene(440.163, -567.622, 10.031);
  Streaming.LoadAllModelsNow();
  await loadSpecialChars([
    [1, 'CSplay'],
    [2, 'CSbuddy'],
    [3, 'chef'],
  ]);
  await loadModels(CUTOBJ01);

  World.ClearArea(433.7, -575.9, 9.7, 20.0, true);
  Cutscene.Load('law_2c');
  Cutscene.SetOffset(440.163, -567.622, 10.031);
  Camera.SetNearClip(0.1);

  CutsceneObject.Create(SPECIAL01).setAnim('CSplay');
  CutsceneObject.Create(SPECIAL02).setAnim('CSbuddy');
  CutsceneObject.Create(SPECIAL03).setAnim('chef01');
  CutsceneObject.Create(SPECIAL03).setAnim('chef02');
  CutsceneObject.Create(SPECIAL03).setAnim('chef03');
  CutsceneObject.Create(CUTOBJ01).setAnim('guncolt');

  if ($.player1.isInAnyCar()) {
    $.player1.warpFromCarToCoord(433.0, -574.5, 9.6);
  } else {
    $.player1.setCoordinates(433.0, -574.5, 9.6);
  }

  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  $.cs_time = Cutscene.GetTime();
  while ($.cs_time < 40744) {
    while (lineIdx < LAW2C_LINES.length && $.cs_time >= LAW2C_LINES[lineIdx].time) {
      Text.PrintNow(LAW2C_LINES[lineIdx].key, 10000, 1);
      lineIdx++;
    }
    if ($.cs_time >= 40100) {
      Text.ClearPrints();
    }
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  await fadeOut(1500);
  Text.ClearPrints();
  World.SwitchRubbish(true);
  Cutscene.Clear();
  unloadSpecialChars(1, 2);
  releaseModels(CUTOBJ01);
}

async function runHotelArrivalCutscene(): Promise<void> {
  let south: boolean;

  await fadeOut(500);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);

  south = $.buddycar.isInArea3D(272.8, -1341.5, 16.0, 212.5, -1280.0, 8.0, false);
  if (!Car.IsDead($.buddycar)) {
    $.buddycar.setCruiseSpeed(0.0);
    $.buddycar.setDrivingStyle(DrivingMode.PloughThrough);
    if (south) {
      clearArea(vec3(232.1, -1323.4, 10.9), 40.0, true);
      $.buddycar.setCoordinates(236.7, -1308.2, -100.0);
      $.buddycar.setHeading(347.3);
      $.buddycar.setCruiseSpeed(20.0);
      $.buddycar.gotoCoordinates(242.35, -1279.9, 10.9);
      setFixedCamera(vec3(239.295, -1283.295, 10.713), vec3(239.799, -1282.436, 10.622), SwitchType.JumpCut);
    } else {
      clearArea(vec3(246.3, -1257.7, 10.9), 40.0, true);
      $.buddycar.setCoordinates(246.3, -1257.7, -100.0);
      $.buddycar.setHeading(171.8);
      $.buddycar.setCruiseSpeed(20.0);
      $.buddycar.gotoCoordinates(242.2, -1279.9, 10.9);
      setFixedCamera(vec3(237.960, -1286.392, 10.586), vec3(238.473, -1285.534, 10.609), SwitchType.JumpCut);
    }
    clearArea(vec3(242.2, -1279.9, 10.9), 20.0, true);
    World.ClearArea(247.264, -1281.508, 10.495, 40.0, false);
  }

  Camera.DoFade(1000, Fade.In);
  await asyncWait(3000);
  if (!Car.IsDead($.buddycar)) {
    $.scplayer.setObjLeaveCar($.buddycar);
  }
  await asyncWait(1300);
  if (!Char.IsDead($.buddy)) {
    $.buddy.setShuffleIntoDriversSeat();
  }

  if (!south) {
    setFixedCamera(vec3(237.787, -1282.583, 12.615), vec3(238.638, -1282.366, 12.135), SwitchType.JumpCut);
  } else {
    setFixedCamera(vec3(239.975, -1273.806, 12.873), vec3(240.511, -1274.468, 12.350), SwitchType.JumpCut);
  }

  if (!Char.IsDead($.buddy)) {
    $.player1.lookAtCharAlways($.buddy);
    $.buddy.lookAtCharAlways($.scplayer);
  }
  await asyncWait(1000);
  if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  }
  Text.PrintNow('LAW2_5', 4000, 2);
  await asyncWait(4000);

  if (!Car.IsDead($.buddycar)) {
    World.ClearArea(200.2, -1460.3, 10.9, 40.0, false);
    World.ClearArea(242.2, -1279.9, 10.9, 40.0, false);
    World.ClearAreaOfCars(213.4, -1376.9, 0.0, 279.7, -1216.2, 30.0);
    if (!south) {
      setFixedCamera(vec3(245.135, -1276.517, 11.710), vec3(244.775, -1277.430, 11.519), SwitchType.JumpCut);
    } else {
      setFixedCamera(vec3(242.804, -1271.559, 10.617), vec3(242.975, -1272.544, 10.603), SwitchType.JumpCut);
    }
    $.buddycar.gotoCoordinates(200.2, -1460.3, 10.9);
    $.buddycar.setCruiseSpeed(40.0);
    $.buddycar.setDrivingStyle(DrivingMode.PloughThrough);
    if (!Char.IsDead($.buddy)) {
      $.buddy.stopLooking();
    }
  }

  TIMERB = 0;
  while (!$.buddycar.locate3D(200.2, -1460.3, 10.9, 4.0, 4.0, 4.0, false)) {
    await asyncWait(0);
    if (TIMERB > 4000) {
      break;
    }
    checkLanceAndCarAlive();
  }

  $.scplayer.stopLooking();
  Camera.RestoreJumpcut();
  $.buddycar.delete();
}

export default async function (): Promise<void> {
  let kentBlip: Blip, hotelBlip: Blip, phonePickup: Pickup;

  await runMission(
    {
      name: 'story/lawyer2.ts',
      textTable: 'LAWYER2',
      dropoff: { x: 110.6, y: -824.2, z: 9.6, heading: 327.9 },
      reward: 200,
      passedKey: 'LAW_2',
      progress: 1,
    },
    async () => {
      let i: number, mode: number, sprintHelpStep: number, gunBlipHelpShown: boolean;
      let ambushChefs: Char[], chef: Char, spawn: { pos: Transform; weapon: number }, shot: AmmuHelpShot;
      let chefObjSet: boolean, lanceLastWp: boolean, wp: Vec3;

      $.buddy_blip_active = 0;
      $.buddycar_blip_active = 0;
      Text.ClearHelp();

      await runCutscene({
        name: 'law_2a',
        areaVisible: Interior.Lawyers,
        offset: vec3(141.441, -1366.722, 12.163),
        sceneLoadPos: vec3(140.6, -1367.4, 13.1),
        playerPos: { x: 119.0, y: -826.8, z: 9.8, heading: 60.0 },
        actors: [
          { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
          { slot: 2, specialId: SPECIAL02, model: 'CSken', anim: 'CSken' },
        ],
        objects: [
          { cutObjId: CUTOBJ01, model: 'lwchara', anim: 'lwchara' },
          { cutObjId: CUTOBJ02, model: 'lwcharb', anim: 'lwcharb' },
          { cutObjId: CUTOBJ03, model: 'lcfan', anim: 'lcfan', loop: true },
          { cutObjId: CUTOBJ04, model: 'lawdoor', anim: 'lawdoor' },
        ],
        lines: LAW2A_LINES,
        endTime: 33422,
        fadeInMs: 1500,
        fadeOutMs: 1500,
      });

      Streaming.SetAreaVisible(Interior.MainMap);
      Streaming.LoadScene(117.1, -825.6, 9.8);
      $.flag_player_on_lawyer_2 = 1;

      $.malibu_doors.delete();
      $.malibu_doors = createObjectAt(od_clbdr_open, vec3(490.34, -77.017, 11.598), true);
      $.flag_malibu_doors_open = 1;
      $.flag_malibu_doors_closed = 0;

      await asyncWait(500);
      Camera.DoFade(1500, Fade.In);
      Text.PrintNow('LAW2_6', 10000, 2);
      kentBlip = addCoordBlip(vec3($.kentx, $.kenty, $.kentz));

      while (!locatePlayerOnFoot($.player1, vec3(491.0, -77.7, 10.4), vec3(2.0, 2.0, 3.0), true)) {
        await asyncWait(0);
        if (locatePlayerAnyMeans($.player1, vec3(491.0, -77.7, 10.4), vec3(2.0, 2.0, 3.0), true) && $.player1.isOnAnyBike()) {
          $.any_bike_lawyer2 = $.player1.storeCarIsIn();
          break;
        }
      }

      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      setFixedCamera(vec3(502.203, -95.118, 10.771), vec3(501.811, -94.212, 10.930), SwitchType.JumpCut);
      if ($.player1.isOnAnyBike()) {
        if (!Car.IsDead($.any_bike_lawyer2)) {
          $.any_bike_lawyer2.setCoordinates(496.3, -82.8, 9.0);
          $.any_bike_lawyer2.setHeading(116.6);
        }
        $.player1.warpFromCarToCoord(493.2, -79.7, 10.4);
      } else {
        $.player1.setCoordinates(493.2, -79.7, 10.4);
      }
      $.player1.setHeading(58.0);
      $.scplayer.setObjGotoCoordOnFoot(487.8, -74.3);
      await asyncWait(1000);
      Camera.SetFadingColor(0, 0, 0);
      await fadeOut(1500);
      $.scplayer.setObjNoObj();
      $.flag_player_on_lawyer_2 = 0;

      $.malibu_doors.delete();
      $.malibu_doors = createObjectAt(od_clbdr_close, vec3(490.34, -77.017, 11.598), true);
      $.flag_malibu_doors_closed = 1;
      $.flag_malibu_doors_open = 0;
      $.flag_player_in_malibu = 0;

      Streaming.RequestModel(infernus);
      Streaming.RequestModel(colt45);

      $.breakout_timer_start = Clock.GetGameTimer();
      while (!$.player1.canStartMission() && Clock.GetGameTimer() - $.breakout_timer_start < 5000) {
        await asyncWait(0);
      }
      $.player1.makeSafeForCutscene();
      World.SetExtraColors(1, false);
      clearArea(vec3(476.972, -65.499, 8.943), 15.0, true);

      await runCutscene({
        name: 'law_2b',
        areaVisible: Interior.MalibuClub,
        offset: vec3(476.972, -65.499, 8.943),
        sceneLoadPos: vec3(476.972, -65.499, 8.943),
        playerPos: { x: 493.1, y: -82.4, z: 9.8, heading: 220.0 },
        nearClip: 0.3,
        actors: [
          { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
          { slot: 2, specialId: SPECIAL02, model: 'CSkent', anim: 'CSkent' },
          { slot: 3, specialId: SPECIAL03, model: 'bounca', anim: 'bounca' },
          { slot: 4, specialId: SPECIAL04, model: 'floozyb', anim: 'floozyb' },
        ],
        lines: LAW2B_LINES,
        endTime: 66768,
        fadeInMs: 1500,
        fadeOutMs: 1500,
      });

      Text.PrintBig('BEACH3', 5000, TextStyle.BottomRight);
      World.ClearExtraColors(false);
      Streaming.SetAreaVisible(Interior.MainMap);
      Streaming.LoadScene(493.1, -82.4, 9.8);
      $.flag_player_on_lawyer_2 = 0;

      await loadSpecialChars([
        [3, 'chef'],
        [4, 'igbuddy'],
      ]);
      await loadModels(cellphone, infernus, colt45);
      await asyncWait(500);
      Camera.DoFade(1500, Fade.In);
      kentBlip.remove();

      phonePickup = await runChefConfrontationAndPickup();
      await runMeetLanceCutscene();

      $.player1.setControl(false);
      await loadModels(cleaver, knifecur);
      if ($.player1.isInAnyCar()) {
        $.player1.warpFromCarToCoord(433.0, -574.5, 9.6);
      } else {
        $.player1.setCoordinates(433.0, -574.5, 9.6);
      }
      $.player1.setHeading(327.0);

      World.ClearArea(265.7, -929.3, 9.7, 4.0, false);
      $.buddy = spawnPed(PedType.CivFemale, SPECIAL04, { x: 433.1, y: -575.8, z: 9.6, heading: 143.0 });
      $.buddy.setPersonality(PedStat.ToughGuy);
      $.buddy.setAsPlayerFriend($.player1, true);
      $.buddy.setNeverTargeted(true);
      $.buddy.setSuffersCriticalHits(false);
      $.buddy.giveWeapon(WeaponType.Pistol, 9999);
      $.buddy.setCantBeDraggedOut(true);
      $.buddy.setStayInCarWhenJacked(true);
      $.buddy_blip = Blip.AddForChar($.buddy);

      clearArea(vec3(431.3, -655.4, 9.7), 6.0, false);
      $.buddycar = spawnVehicle(infernus, { x: 431.3, y: -655.4, z: 10.6, heading: 156.0 });
      $.buddycar.setHealth(2000);
      $.buddycar.lockDoors(CarLock.Unlocked);
      $.buddycar.changeColor(1, 1);
      $.buddycar_blip = Blip.AddForCar($.buddycar);

      $.player1.giveWeapon(WeaponType.Pistol, 34);
      $.player1.setCurrentWeapon(WeaponType.Pistol);

      ambushChefs = [];
      for (i = 0; i < AMBUSH_CHEF_SPAWNS.length; i++) {
        spawn = AMBUSH_CHEF_SPAWNS[i];
        clearArea(spawn.pos, 1.0, false);
        chef = spawnPed(PedType.CivFemale, SPECIAL03, spawn.pos);
        chef.clearThreatSearch();
        chef.setPersonality(PedStat.ToughGuy);
        chef.giveWeapon(spawn.weapon, 0);
        ambushChefs.push(chef);
      }
      $.ambush_bloke2 = ambushChefs[0];
      $.ambush_bloke3 = ambushChefs[1];
      $.ambush_bloke4 = ambushChefs[2];

      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW2_4' as any);
      Hud.SwitchWidescreen(true);
      await asyncWait(0);
      if (!Char.IsDead($.ambush_bloke3)) {
        $.scplayer.setObjAimGunAtChar($.ambush_bloke3);
      }
      await asyncWait(500);
      Camera.DoFade(1500, Fade.In);
      setFixedCamera(vec3(430.001, -576.716, 11.667), vec3(430.808, -576.170, 11.442), SwitchType.JumpCut);
      await asyncWait(1000);
      if (!Char.IsDead($.buddy)) {
        $.buddy.setObjRunToCoord(421.0, -598.1);
      }
      await asyncWait(1000);
      setFixedCamera(vec3(430.575, -575.370, 11.484), vec3(430.389, -576.350, 11.405), SwitchType.JumpCut);
      if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      }
      Text.PrintNow('LAW2_4', 2000, 2);
      await asyncWait(500);

      mode = Pad.GetControllerMode();
      if (mode === 0 || mode === 1) Text.PrintHelp('GUN_2A');
      else if (mode === 2) Text.PrintHelp('GUN_2C');
      else Text.PrintHelp('GUN_2D');

      $.scplayer.setObjNoObj();
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      Camera.RestoreJumpcut();
      checkLanceAndCarAlive();

      Audio.SetRadioChannel(RadioChannel.Fever, -1);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'lanamu1' as any);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'lanamu2' as any);

      sprintHelpStep = 0;
      chefObjSet = false;
      lanceLastWp = false;
      TIMERA = 0;
      TIMERB = 0;

      while (!$.player1.isInCar($.buddycar) || !$.buddy.isInCar($.buddycar)) {
        await asyncWait(0);
        checkLanceAndCarAlive();

        if (sprintHelpStep === 0 && TIMERA > 5000) {
          Text.PrintHelp(mode === 2 ? 'HELP2A2' : 'HELP2_A');
          sprintHelpStep = 1;
        } else if (sprintHelpStep === 1 && TIMERA > 9000) {
          Text.PrintHelp('HELP3');
          sprintHelpStep = 2;
        }

        if (!Char.IsDead($.buddy)) {
          for (i = 0; i < LANCE_WAYPOINTS.length - 1; i++) {
            wp = LANCE_WAYPOINTS[i];
            if ($.buddy.locateAnyMeans3D(wp.x, wp.y, wp.z, 1.0, 1.0, 5.0, false)) {
              $.buddy.setObjRunToCoord(LANCE_WAYPOINTS[i + 1].x, LANCE_WAYPOINTS[i + 1].y);
              $.buddy.setUsePednodeSeek(false);
              if (i === LANCE_WAYPOINTS.length - 2) {
                lanceLastWp = true;
              }
            }
          }
          wp = LANCE_WAYPOINTS[LANCE_WAYPOINTS.length - 1];
          if (lanceLastWp && $.buddy.locateAnyMeans3D(wp.x, wp.y, wp.z, 1.0, 1.0, 5.0, false)) {
            $.buddy.clearThreatSearch();
            if (!$.buddy.isInCar($.buddycar)) {
              $.buddy.setObjEnterCarAsPassenger($.buddycar);
            }
          }
        }

        if (TIMERB > 1000) {
          if (!chefObjSet) {
            for (i = 0; i < ambushChefs.length; i++) {
              if (!Char.IsDead(ambushChefs[i])) {
                ambushChefs[i].setThreatSearch(1);
                ambushChefs[i].setObjKillPlayerOnFoot($.player1);
              }
            }
            chefObjSet = true;
          }
          updateAmbushChefsChase(ambushChefs, false);
          TIMERB = 0;
        }

        if ($.player1.isInCar($.buddycar)) {
          updateLanceAndCarBlips(5.0);
        }
      }

      $.buddycar_blip.remove();
      $.buddy_blip.remove();
      hotelBlip = Blip.AddSpriteForCoord($.ammu1x, $.ammu1y, $.ammu1z, RadarSprite.Gun);
      await asyncWait(1000);
      if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
        Text.PrintNow('LAW2_16', 4000, 2);
      }
      await asyncWait(500);
      while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
        await asyncWait(0);
      }
      if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
        Text.PrintNow('LAW2_17', 2000, 2);
      }

      $.buddycar_blip_active = 1;
      await asyncWait(2000);
      $.gen_car3.switch(0);
      checkLanceAndCarAlive();

      Text.PrintNow('LAW2_15', 10000, 2);
      gunBlipHelpShown = false;
      TIMERA = 0;

      while (!$.player1.locateStoppedAnyMeans3D(-53.7, -1482.9, 10.4, 3.0, 4.0, 3.0, true)) {
        await asyncWait(0);
        checkLanceAndCarAlive();
        updateLanceAndCarBlips(10.0);
        if (TIMERB > 1000) {
          updateAmbushChefsChase(ambushChefs, true);
          TIMERB = 0;
        }
        if (!gunBlipHelpShown && TIMERA > 3000) {
          Text.PrintHelp('LAW3_15');
          Hud.FlashObject(HudObject.Radar);
          while (TIMERA <= 5000) {
            await asyncWait(0);
            checkLanceAndCarAlive();
          }
          Hud.FlashObject(-1);
          gunBlipHelpShown = true;
        }
      }

      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW2_5' as any);
      hotelBlip.remove();
      if (!Char.IsDead($.ammu_shop_bloke1)) {
        $.ammu_shop_bloke1.stopLooking();
      }
      $.player1.setControl(false);

      for (i = 0; i < AMMU_HELP_SHOTS.length; i++) {
        shot = AMMU_HELP_SHOTS[i];
        setFixedCamera(shot.pos, shot.lookAt, SwitchType.JumpCut);
        Text.PrintHelp(shot.helpKey);
        if (await waitSkippable(shot.waitMs, shot.minDelayMs)) {
          while (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
            await asyncWait(0);
          }
          break;
        }
      }

      $.player1.setControl(true);
      Camera.RestoreJumpcut();
      Camera.SetBehindPlayer();
      hotelBlip = addCoordBlip(vec3(242.6, -1281.2, 10.0));
      Text.PrintNow('LAW2_10', 15000, 2);
      checkLanceAndCarAlive();

      while (
        !(
          ($.buddycar.isInArea3D(272.8, -1341.5, 16.0, 212.5, -1280.0, 8.0, false) ||
            $.buddycar.isInArea3D(272.9, -1220.6, 16.0, 212.5, -1280.0, 8.0, false)) &&
          $.buddy.isSittingInCar($.buddycar) &&
          $.scplayer.isSittingInCar($.buddycar)
        )
      ) {
        await asyncWait(0);
        checkLanceAndCarAlive();
        updateLanceAndCarBlips(10.0);
        if (TIMERB > 1000) {
          updateAmbushChefsChase(ambushChefs, false);
          TIMERB = 0;
        }
      }

      hotelBlip.remove();
      await runHotelArrivalCutscene();
      $.flag_lawyer_mission2_passed = 1;
      phonePickup.remove();
    },
    () => {
      $.malibu_doors.delete();
      $.malibu_doors = createObjectAt(od_clbdr_close, vec3(490.34, -77.017, 11.598), true);
      $.flag_malibu_doors_closed = 1;
      $.flag_malibu_doors_open = 0;
      $.flag_player_on_lawyer_2 = 0;
      $.flag_player_in_malibu = 0;
      $.timer_mobile_start = Clock.GetGameTimer();
      releaseModels(infernus, cleaver, colt45, cellphone, knifecur);
      unloadSpecialChars(3, 4);
      Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
      Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
      $.lawyer_blip1.remove();
      $.buddy_blip.remove();
      $.buddycar_blip.remove();
      $.gen_car3.switch(101);
    }
  );
}
