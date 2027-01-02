import {
  BlipColor,
  Button,
  Interior,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  RadarSprite,
  ScriptSound,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  clearArea,
  loadModels,
  loadSpecialChars,
  releaseModels,
  runCutscene,
  setFixedCamera,
  unloadSpecialChars,
  vec3,
} from '../../core/index.mts';
import { $ } from '../../utils';
import { cloth2 } from '../ambient/pickups.ts';

const THREAT_PLAYER1 = 1;
const THREAT_CIVMALE = 16;
const LAW4_DROPOFF: Transform = { x: 110.6, y: -824.2, z: 9.6, heading: 327.9 };
const LAW4_MODELS = [spand, nitestick, GDa, barrel4, colt45];

const LAW4_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 45, key: 'LAW4_A' },
  { time: 4210, key: 'LAW4_B' },
  { time: 7190, key: 'LAW4_C' },
  { time: 8052, key: 'LAW4_D' },
  { time: 9403, key: 'LAW4_E' },
  { time: 13088, key: 'LAW4_F' },
  { time: 15052, key: 'LAW4_G' },
  { time: 19432, key: 'LAW4_H' },
  { time: 23825, key: 'LAW4_I' },
  { time: 26892, key: 'LAW4_J' },
  { time: 32978, key: 'LAW4_K' },
  { time: 34995, key: 'LAW4_L' },
  { time: 40136, key: 'LAW4_M' },
  { time: 46049, key: 'LAW4_N' },
  { time: 48481, key: 'LAW4_O' },
  { time: 52177, key: 'LAW4_P' },
  { time: 56220, key: 'LAW4_Q' },
  { time: 57286, key: 'LAW4_R' },
];

const RIOTER_SPAWNS: readonly Vec3[] = [
  vec3(304.7, -316.8, 10.9),
  vec3(302.8, -318.8, 10.9),
  vec3(301.6, -316.7, 10.9),
  vec3(299.8, -318.2, 10.9),
  vec3(300.9, -321.6, 10.9),
  vec3(299.0, -322.1, 10.9),
  vec3(295.0, -320.7, 10.9),
  vec3(293.5, -317.8, 10.9),
  vec3(296.2, -325.3, 10.9),
  vec3(299.3, -329.3, 10.9),
  vec3(303.8, -329.7, 10.9),
  vec3(308.5, -328.4, 10.9),
  vec3(310.2, -324.2, 10.9),
  vec3(305.6, -322.2, 10.9),
  vec3(300.0, -317.5, 10.9),
  vec3(294.9, -317.6, 10.9),
  vec3(291.0, -320.0, 10.9),
  vec3(293.0, -324.8, 10.9),
  vec3(291.6, -317.2, 10.9),
  vec3(301.1, -324.0, 10.9),
  vec3(297.6, -327.649, 10.9),
];

const ODD_ATTACKER_INDICES = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18];

let rioters: Char[] = [];
let rioterNoised: number[] = [];
let rioterDead: number[] = [];

function lowerRiotIntensity(): void {
  if ($.kill_off_riot_sound === 0) {
    $.new_intensity -= 6;
    Game.SetRiotIntensity($.new_intensity);
  }
}

function startTheRiot(): void {
  let i: number;
  let rioter: Char;

  for (i = 0; i < rioters.length; i++) {
    rioter = rioters[i];
    if (!Char.IsDead(rioter)) {
      rioter.clearWaitState();
      rioter.setPersonality(PedStat.Psycho);
      rioter.setThreatSearch(THREAT_CIVMALE);
      rioter.setThreatSearch(THREAT_PLAYER1);
    }
  }

  if ($.clothes_cut_scene2_played === 0) {
    for (i = 0; i < ODD_ATTACKER_INDICES.length; i++) {
      rioter = rioters[ODD_ATTACKER_INDICES[i]];
      if (!Char.IsDead(rioter)) {
        rioter.setObjKillPlayerOnFoot($.player1);
      }
    }
  }

  $.riot_in_progress = 1;
  TIMERB = 0;
}

async function clothesCutscene(): Promise<void> {
  let wasSkipped = false;

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  setFixedCamera(vec3(91.813, -1131.116, 17.251), vec3(92.39, -1131.74, 16.724));
  $.scplayer.setObjGotoCoordOnFoot(96.4, -1136.7);

  await asyncWait(1300);
  Camera.DoFade(1000, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  if (!$.player1.isWantedLevelGreater(2)) {
    $.player1.clearWantedLevel();
  }

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress('player3');
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
  }

  clearArea(vec3(94.9, -1135.0, 9.4), 1.0, false);
  $.scplayer.setObjNoObj();
  $.player1.setCoordinates(94.9, -1135.0, 9.4);
  $.player1.setHeading(57.9);
  $.player1.setCurrentWeapon(WeaponType.Unarmed);

  Camera.DoFade(1500, 1);
  setFixedCamera(vec3(94.027, -1134.133, 10.002), vec3(94.724, -1134.82, 9.797));
  await asyncWait(1000);

  Camera.SetInterpolationParameters(5.0, 3000);
  Camera.SetFixedPosition(94.027, -1134.133, 10.002, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(94.656, -1134.754, 10.469, SwitchType.Interpolation);

  TIMERB = 0;
  while (TIMERB <= 5000) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      wasSkipped = true;
      break;
    }
  }

  if (wasSkipped) {
    Camera.DoFade(1000, 0);
    await asyncWait(1000);
    Camera.DoFade(1000, 1);
  }

  $.player1.stopLooking();
  Camera.SetInFrontOfPlayer();
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  $.scplayer.setObjNoObj();
  $.colar_cuffs_blip.remove();
  $.clothes_cut_scene2_played = 1;
}

async function slideStrikeGateOpen(speed: number): Promise<void> {
  Sound.AddOneOffSound(298.0, -313.6, 11.0, ScriptSound.SoundPoliceCellDoorClunk);
  $.gate_slide_loop = Sound.AddContinuous(298.0, -313.6, 11.0, ScriptSound.SoundPoliceCellDoorSlidingLoop);
  while (!$.strike_gate.slide(304.0, -313.6, 11.0, speed, speed, 0.0, false)) {
    await asyncWait(0);
  }
  $.gate_slide_loop.remove();
  Sound.AddOneOffSound(304.0, -313.6, 11.0, ScriptSound.SoundPoliceCellDoorClunk);
}

async function openYardGateSequence(): Promise<void> {
  let guardsAlive: boolean;

  guardsAlive = !Char.IsDead($.securi_guard1) || !Char.IsDead($.securi_guard2);
  if (guardsAlive) {
    $.player1.setControl(false);
    Hud.SwitchWidescreen(true);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW4_10' as any);
    setFixedCamera(vec3(303.649, -309.1, 13.43), vec3(303.292, -309.982, 13.122));
    await asyncWait(500);
    while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      await asyncWait(0);
    }
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
    Text.PrintNow('LAW4_5', 2000, TextStyle.Middle);
  }

  $.lawyer_blip1.remove();
  $.colar_cuffs_blip.remove();
  if (!Car.IsDead($.company_van1)) {
    $.company_van_blip1 = Blip.AddForCar($.company_van1);
  }
  if (!Car.IsDead($.company_van2)) {
    $.company_van_blip2 = Blip.AddForCar($.company_van2);
  }
  if (!Car.IsDead($.company_van3)) {
    $.company_van_blip3 = Blip.AddForCar($.company_van3);
  }

  await slideStrikeGateOpen(0.1);

  if (!Char.IsDead($.securi_guard1)) {
    $.securi_guard1.setPersonality(PedStat.Psycho);
    $.securi_guard1.setThreatSearch(THREAT_CIVMALE);
    $.securi_guard1.setThreatSearch(THREAT_PLAYER1);
  }
  if (!Char.IsDead($.securi_guard2)) {
    $.securi_guard2.setPersonality(PedStat.Psycho);
    $.securi_guard2.setThreatSearch(THREAT_CIVMALE);
    $.securi_guard2.setThreatSearch(THREAT_PLAYER1);
  }
  if (!Char.IsDead($.securi_guard3)) {
    $.securi_guard3.setThreatSearch(THREAT_PLAYER1);
    $.securi_guard3.setAccuracy(10);
  }

  if (guardsAlive) {
    $.player1.setControl(true);
    Hud.SwitchWidescreen(false);
    Camera.RestoreJumpcut();
    Camera.SetBehindPlayer();
  }

  Text.PrintNow('LAW4_14', 8000, TextStyle.Middle);
  $.gate_finished_opening = 1;
}

function updatePreRiotMegaphone(): void {
  if (!$.player1.locateOnFoot3D(299.0, -314.6, 11.4, 20.0, 20.0, 10.0, false)) {
    return;
  }

  if ($.first_two_samples === 0 && TIMERB > 6000) {
    if ($.audio_is_loading === 0) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW4_1a' as any);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW4_1b' as any);
      $.audio_is_loading = 1;
    } else if (
      Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) &&
      Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
    ) {
      $.audio_has_loaded = 1;
    }
    if ($.audio_has_loaded === 1) {
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Text.PrintNow('LAW4_1', 3000, TextStyle.Middle);
      if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && TIMERB > 19000) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
        Text.PrintNow('LAW4_2', 3000, TextStyle.Middle);
        $.first_two_samples = 1;
        $.second_two_samples = 0;
        $.audio_is_loading = 0;
        $.audio_has_loaded = 0;
        TIMERB = 0;
      }
    }
  }

  if ($.first_two_samples === 1 && $.second_two_samples === 0 && TIMERB > 10000) {
    if ($.audio_is_loading === 0) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'LAW4_1c' as any);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'LAW4_1d' as any);
      $.audio_is_loading = 1;
    } else if (
      Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) &&
      Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
    ) {
      $.audio_has_loaded = 1;
    }
    if ($.audio_has_loaded === 1) {
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Text.PrintNow('LAW4_3', 2000, TextStyle.Middle);
      if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && TIMERB > 23000) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
        Text.PrintNow('LAW4_4', 2000, TextStyle.Middle);
        $.second_two_samples = 1;
        $.first_two_samples = 0;
        $.audio_is_loading = 0;
        $.audio_has_loaded = 0;
        TIMERB = 0;
      }
    }
  }
}

async function waitHelpSkippable(maxMs: number): Promise<boolean> {
  TIMERA = 0;
  while (TIMERA <= maxMs) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      while (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        await asyncWait(0);
        if (TIMERA > maxMs) {
          return true;
        }
      }
      return true;
    }
  }
  return false;
}

async function runBarrelTutorial(): Promise<void> {
  let skipped: boolean;

  if (!Char.IsDead($.securi_guard3)) {
    $.player1.setControl(false);
    setFixedCamera(vec3(301.571, -303.655, 15.242), vec3(302.286, -303.089, 14.833));
  }

  Text.PrintHelp('HELP38');
  await asyncWait(500);
  skipped = await waitHelpSkippable(2500);
  if (!skipped) {
    Text.PrintHelp('HELP39');
    await waitHelpSkippable(3500);
  }

  $.player1.setControl(true);
  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  if (!Char.IsDead($.securi_guard3)) {
    $.securi_guard3.setStayInSamePlace(false);
  }

  $.controlmode = Pad.GetControllerMode();
  Text.PrintHelp($.controlmode === 3 ? 'HELP58' : 'HELP59');

  if ($.gate_finished_opening === 0) {
    if (!Char.IsDead($.securi_guard1)) {
      $.securi_guard1.setPersonality(PedStat.Psycho);
      $.securi_guard1.setThreatSearch(THREAT_PLAYER1);
      $.securi_guard1.setObjKillPlayerOnFoot($.player1);
    }
    if (!Char.IsDead($.securi_guard2)) {
      $.securi_guard2.setPersonality(PedStat.Psycho);
      $.securi_guard2.setThreatSearch(THREAT_PLAYER1);
      $.securi_guard2.setObjKillPlayerOnFoot($.player1);
    }
    if (!Char.IsDead($.securi_guard3)) {
      $.securi_guard3.setThreatSearch(THREAT_PLAYER1);
      $.securi_guard3.setAccuracy(10);
    }
  }

  $.help_for_biffs = 1;
}

function updateGuardDrop(guard: Char, droppedFlag: number): { dropped: number; pickup?: Pickup } {
  let coords: Vec3;
  let pickup: Pickup;

  if (droppedFlag !== 0 || !Char.IsDead(guard)) {
    return { dropped: droppedFlag };
  }
  if (Char.DoesExist(guard)) {
    coords = World.GetDeadCharPickupCoords(guard);
    pickup = Pickup.CreateWithAmmo(colt45, PickupType.Once, 17, coords.x, coords.y, coords.z + 0.5);
    return { dropped: 1, pickup };
  }
  return { dropped: 1 };
}

function checkCompanyVans(): void {
  if (Car.IsDead($.company_van1)) {
    $.company_van_blip1.remove();
  }
  if (Car.IsDead($.company_van2)) {
    $.company_van_blip2.remove();
  }
  if (Car.IsDead($.company_van3)) {
    $.company_van_blip3.remove();
  }
}

async function lawyer4Body(): Promise<void> {
  let i: number;
  let pos: Vec3;
  let modelId: number;
  let rioter: Char;
  let dropResult: { dropped: number; pickup?: Pickup };

  Stat.RegisterMissionGiven();
  ONMISSION = 1;
  await asyncWait(0);

  Text.LoadMissionText('LAWYER4');
  Shortcut.SetDropoffPointForMission(LAW4_DROPOFF.x, LAW4_DROPOFF.y, LAW4_DROPOFF.z, LAW4_DROPOFF.heading);

  $.clothes_shopx = 95.4;
  $.clothes_shopy = -1135.5;
  $.clothes_shopz = 9.4;
  $.audio_is_loading = 0;
  $.audio_has_loaded = 0;
  $.first_two_samples = 0;
  $.second_two_samples = 0;
  $.third_two_samples = 0;
  $.forth_two_samples = 0;
  $.fifth_two_samples = 0;
  $.player_killing_rioters = 0;
  $.help_for_biffs = 0;
  $.riot_in_progress = 0;
  $.gate_finished_opening = 0;
  $.company_blip_state = 0;
  $.riot_building_up = 0;
  $.skip_timer1_acive = 0;
  $.kill_off_riot_sound = 0;
  $.new_intensity = 127;
  $.dead_securi_guard1_drop = 0;
  $.dead_securi_guard2_drop = 0;
  $.clothes_cut_scene2_played = 0;

  rioters = [];
  rioterNoised = new Array(RIOTER_SPAWNS.length).fill(0);
  rioterDead = new Array(RIOTER_SPAWNS.length).fill(0);

  Text.ClearHelp();

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress('player');
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
  }

  await runCutscene({
    name: 'law_4',
    offset: vec3(141.441, -1366.722, 12.163),
    sceneLoadPos: vec3(140.6, -1367.4, 13.1),
    areaVisible: Interior.Lawyers,
    playerPos: { x: 119.0, y: -826.8, z: 9.8, heading: 60.0 },
    endTime: 61052,
    fadeOutMs: 1000,
    postAudio: 'mono_8',
    postAudioWait: true,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSken', anim: 'CSken' },
      { slot: 3, specialId: SPECIAL03, model: 'CSavery', anim: 'CSavery' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'lwchara', anim: 'lwchara' },
      { cutObjId: CUTOBJ02, model: 'lwcharb', anim: 'lwcharb' },
      { cutObjId: CUTOBJ03, model: 'lcfan', anim: 'lcfan', loop: true },
      { cutObjId: CUTOBJ04, model: 'lawdoor', anim: 'lawdoor' },
    ],
    lines: LAW4_CUTSCENE_LINES,
  });

  Camera.SetInFrontOfPlayer();
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(117.1, -825.6, 9.8);
  await asyncWait(500);
  Camera.DoFade(1500, 1);

  $.clothes_pickup2.remove();
  $.player1.setMood(PlayerMood.PissedOff, 60000);
  Text.PrintNow('LAW1_1', 10000, TextStyle.Middle);
  $.colar_cuffs_blip = Blip.AddSpriteForCoord(
    $.clothes_shopx,
    $.clothes_shopy,
    $.clothes_shopz,
    RadarSprite.Tshirt
  );
  $.lawyer_blip1 = Blip.AddForCoord(299.0, -314.6, 11.4);

  Streaming.RequestAnimation('riot');
  await loadSpecialChars([
    [4, 'spandxa'],
    [5, 'spandxb'],
  ]);
  await loadModels(...LAW4_MODELS);
  while (!Streaming.HasAnimationLoaded('riot')) {
    await asyncWait(0);
  }

  while (!$.player1.locateAnyMeans3D(299.0, -314.6, 11.4, 70.0, 70.0, 30.0, false)) {
    await asyncWait(0);
    if (
      $.clothes_cut_scene2_played === 0 &&
      $.player1.locateOnFoot3D($.clothes_shopx, $.clothes_shopy, $.clothes_shopz, 1.2, 1.2, 3.0, true)
    ) {
      await clothesCutscene();
    }
  }

  Game.SetRiotIntensity($.new_intensity);

  for (i = 0; i < RIOTER_SPAWNS.length; i++) {
    pos = RIOTER_SPAWNS[i];
    modelId = i % 2 === 0 ? SPECIAL04 : SPECIAL05;
    rioter = Char.Create(PedType.CivMale, modelId, pos.x, pos.y, pos.z);
    rioter.clearThreatSearch();
    rioter.setPersonality(PedStat.ToughGuy);
    rioter.setOnlyDamagedByPlayer(true);
    rioter.setWaitState(WaitState.Riot, 99999999);
    rioters.push(rioter);
  }

  $.securi_guard1 = Char.Create(PedType.CivFemale, GDa, 301.2, -311.5, 10.9);
  $.securi_guard1.clearThreatSearch();
  $.securi_guard1.setPersonality(PedStat.ToughGuy);
  $.securi_guard1.setHeading(180.0);
  $.securi_guard1.setOnlyDamagedByPlayer(true);
  $.securi_guard1.giveWeapon(WeaponType.NightStick, 0);

  $.securi_guard2 = Char.Create(PedType.CivFemale, GDa, 303.2, -311.5, 10.9);
  $.securi_guard2.clearThreatSearch();
  $.securi_guard2.setPersonality(PedStat.ToughGuy);
  $.securi_guard2.setHeading(180.0);
  $.securi_guard2.setOnlyDamagedByPlayer(true);
  $.securi_guard2.giveWeapon(WeaponType.NightStick, 0);

  $.securi_guard3 = Char.Create(PedType.CivFemale, GDa, 304.0, -298.7, 10.9);
  $.securi_guard3.clearThreatSearch();
  $.securi_guard3.setPersonality(PedStat.ToughGuy);
  $.securi_guard3.setHeading(180.0);
  $.securi_guard3.setOnlyDamagedByPlayer(true);
  $.securi_guard3.setHealth(70);
  $.securi_guard3.giveWeapon(WeaponType.Pistol, 300);
  $.securi_guard3.setStayInSamePlace(true);

  $.company_van1 = Car.Create(spand, 286.7, -302.1, 11.9);
  $.company_van1.setHeading(270.0);
  $.company_van2 = Car.Create(spand, 312.2, -304.7, 11.9);
  $.company_van2.setHeading(90.0);
  $.company_van3 = Car.Create(spand, 312.2, -300.7, 11.9);
  $.company_van3.setHeading(90.0);

  $.law4_barrel1 = ScriptObject.Create(barrel4, 309.3, -298.6, 10.9);
  $.law4_barrel2 = ScriptObject.Create(barrel4, 284.3, -312.4, 10.9);
  $.law4_barrel2.makeTargetable();
  $.law4_barrel1.makeTargetable();

  TIMERB = 0;

  while (!Car.IsDead($.company_van1) || !Car.IsDead($.company_van2) || !Car.IsDead($.company_van3)) {
    await asyncWait(0);

    for (i = 0; i < rioters.length; i++) {
      rioter = rioters[i];
      if (!Char.IsDead(rioter)) {
        if (!rioter.isHealthGreater(99) && rioterNoised[i] === 0 && $.riot_in_progress === 0) {
          $.riot_building_up++;
          rioter.clearWaitState();
          rioter.setObjKillPlayerOnFoot($.player1);
          rioterNoised[i] = 1;
        }
      } else if (rioterDead[i] === 0) {
        $.player_killing_rioters++;
        lowerRiotIntensity();
        rioterDead[i] = 1;
      }
    }

    if ($.riot_in_progress === 0 && ($.riot_building_up > 3 || $.player_killing_rioters > 2)) {
      startTheRiot();
    }

    if ($.player_killing_rioters > 14 && $.kill_off_riot_sound === 0) {
      Game.SetRiotIntensity(0);
      $.kill_off_riot_sound = 1;
    }

    if (
      $.riot_in_progress === 0 &&
      $.clothes_cut_scene2_played === 0 &&
      $.player1.locateOnFoot3D($.clothes_shopx, $.clothes_shopy, $.clothes_shopz, 1.2, 1.2, 3.0, true)
    ) {
      await clothesCutscene();
    }

    dropResult = updateGuardDrop($.securi_guard1, $.dead_securi_guard1_drop);
    if (dropResult.pickup) {
      $.securi_guard1_gun = dropResult.pickup;
    }
    $.dead_securi_guard1_drop = dropResult.dropped;

    dropResult = updateGuardDrop($.securi_guard2, $.dead_securi_guard2_drop);
    if (dropResult.pickup) {
      $.securi_guard2_gun = dropResult.pickup;
    }
    $.dead_securi_guard2_drop = dropResult.dropped;

    if ($.riot_in_progress === 1) {
      if (TIMERB > 2000 && $.gate_finished_opening === 0) {
        await openYardGateSequence();
      }
    } else {
      updatePreRiotMegaphone();
    }

    if ($.help_for_biffs === 0 && $.player1.isInArea3D(315.9, -313.0, 9.0, 282.4, -297.7, 15.0, false)) {
      await runBarrelTutorial();
    }

    if ($.company_blip_state === 0 && $.player1.locateAnyMeans3D(299.0, -314.6, 11.4, 20.0, 20.0, 10.0, false)) {
      Text.PrintNow('LAW4_13', 8000, TextStyle.Middle);
      TIMERB = 0;
      $.company_blip_state = 1;
    }

    checkCompanyVans();
  }

  if ($.gate_finished_opening === 0) {
    await slideStrikeGateOpen(0.15);
  }

  $.flag_lawyer_mission4_passed = 1;
  Audio.PlayMissionPassedTune(1);
  Text.PrintWithNumberBig('M_PASS', 1000, 5000, TextStyle.Middle);
  $.player1.clearWantedLevel();
  $.player1.addScore(1000);
  Stat.RegisterMissionPassed('LAW_4');
  Stat.PlayerMadeProgress(1);
  $.lawyer_contact_blip.remove();
  $.sergio_contact_blip.remove();
  $.bbat_in_stock = 1;
  $.clothes_pickup3 = Pickup.CreateClothes(364.2, 1086.1, 19.0, 3);
  $.clothes3_created = 1;
  void cloth2();
  $.sergio_contact_blip = Blip.AddSpriteForContactPoint(
    $.sergiox,
    $.sergioy,
    $.sergioz,
    $.the_sergio_blip
  );
}

function lawyer4Failed(): void {
  Text.PrintBig('M_FAIL', 5000, TextStyle.Middle);
  $.strike_gate.setCoordinates(298.0, -313.6, 11.0);
}

function lawyer4Cleanup(): void {
  let i: number;
  let rioter: Char;

  ONMISSION = 0;
  $.timer_mobile_start = Clock.GetGameTimer();
  $.lawyer_blip1.remove();
  $.colar_cuffs_blip.remove();
  $.company_van_blip1.remove();
  $.company_van_blip2.remove();
  $.company_van_blip3.remove();
  releaseModels(...LAW4_MODELS);

  if ($.clothes2_created === 1) {
    $.clothes_pickup2 = Pickup.CreateClothes(97.5, -1133.6, 10.4, 2);
  }

  $.securi_guard1_gun.remove();
  $.securi_guard2_gun.remove();
  unloadSpecialChars(4, 5);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  Game.SetRiotIntensity(0);

  for (i = 0; i < rioters.length; i++) {
    rioter = rioters[i];
    if (!Char.IsDead(rioter)) {
      rioter.clearWaitState();
      rioter.setOnlyDamagedByPlayer(false);
    }
  }
  if (!Char.IsDead($.securi_guard1)) {
    $.securi_guard1.setOnlyDamagedByPlayer(false);
  }
  if (!Char.IsDead($.securi_guard2)) {
    $.securi_guard2.setOnlyDamagedByPlayer(false);
  }
  if (!Char.IsDead($.securi_guard3)) {
    $.securi_guard3.setOnlyDamagedByPlayer(false);
  }

  Streaming.RemoveAnimation('riot');
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await lawyer4Body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in story/lawyer4.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    lawyer4Failed();
  } finally {
    lawyer4Cleanup();
  }
}
