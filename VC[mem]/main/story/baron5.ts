import {
  AnimGroup,
  Button,
  CounterDisplay,
  DrivingMode,
  FollowRoute,
  Interior,
  PadId,
  PedStat,
  PedType,
  PickupType,
  RadarSprite,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Vec3,
  loadModels,
  releaseModels,
  runMission,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface DiazGuardSpec {
  model: number;
  pos: Vec3;
  heading?: number;
  heed?: boolean;
  crouch?: boolean;
}

const THREAT_PLAYER1 = 1;
const THREAT_CIVMALE = 16;
const THREAT_GANG_DIAZ = 1024;
const DAY = 1;
const NIGHT = 0;

const MISSION_MODELS = [CLa, CLb, M4, mp5lng, uzi, stallion];

const ASS1_LINES: CutsceneLine[] = [
  { time: 1828, key: 'ASS1_A' },
  { time: 3471, key: 'ASS1_B' },
  { time: 6244, key: 'ASS1_C' },
  { time: 10181, key: 'ASS1_D' },
  { time: 11087, key: 'ASS1_E' },
];

const ASS2_LINES: CutsceneLine[] = [
  { time: 5061, key: 'ASS1_F' },
  { time: 8717, key: 'ASS1_G' },
  { time: 11569, key: 'ASS1_H' },
  { time: 13154, key: 'ASS1_I' },
  { time: 15615, key: 'ASS1_J' },
  { time: 20715, key: 'ASS1_K' },
  { time: 23530, key: 'ASS1_L' },
];

const DEAD_HALL_GUARDS: { model: number; pos: Vec3; heading: number }[] = [
  { model: CLb, pos: { x: -392.0, y: -559.5, z: 27.5 }, heading: 286.0 },
  { model: CLa, pos: { x: -393.0, y: -565.4, z: 27.5 }, heading: 180.0 },
  { model: CLa, pos: { x: -382.3, y: -557.7, z: 27.5 }, heading: 90.0 },
  { model: CLa, pos: { x: -371.8, y: -580.4, z: 25.5 }, heading: 270.0 },
  { model: CLa, pos: { x: -389.7, y: -580.2, z: 25.5 }, heading: 166.0 },
  { model: CLa, pos: { x: -370.3, y: -559.2, z: 27.5 }, heading: 100.0 },
];

const STAIRWELL_GUARD_SPECS: DiazGuardSpec[] = [
  { model: CLa, pos: { x: -318.2, y: -577.1, z: 15.4 }, heading: 90.0, heed: true, crouch: true },
  { model: CLb, pos: { x: -324.6, y: -581.2, z: 19.0 }, heading: 305.0, heed: true, crouch: true },
  { model: CLb, pos: { x: -318.2, y: -573.4, z: 22.0 }, heading: 90.0, heed: true, crouch: true },
  { model: CLb, pos: { x: -335.5, y: -568.6, z: 19.0 }, heading: 180.0, heed: true, crouch: true },
];

function spawnDiazGuard(spec: DiazGuardSpec): Char {
  let ped: Char;

  ped = Char.Create(PedType.Gang4, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
  if (spec.heading !== undefined) {
    ped.setHeading(spec.heading);
  }
  ped.setPersonality(PedStat.ToughGuy);
  ped.setThreatSearch(THREAT_PLAYER1);
  ped.setThreatSearch(THREAT_CIVMALE);
  ped.giveWeapon(WeaponType.Uzi, 9999);
  ped.setStayInSamePlace(true);
  ped.setCeaseAttackTimer(1500);
  if (spec.heed) {
    ped.setHeedThreats(true);
  }
  if (spec.crouch) {
    ped.setCrouchWhenThreatened(true);
  }
  ped.setHealth(150);
  return ped;
}

function updateBuddyFollow(): void {
  let playerPos: Vec3;

  if (Char.IsDead($.buddy)) {
    return;
  }
  if (!$.player1.locateAnyMeansChar3D($.buddy, 15.0, 15.0, 3.0, false)) {
    if ($.buddy_blip_active === 0) {
      $.buddy.leaveGroup();
      $.buddy_blip_active = 1;
    }
  } else if ($.buddy_blip_active === 1) {
    $.buddy.followPlayer($.player1);
    $.buddy_blip_active = 0;
  }

  if ($.buddy_blip_active === 1 && TIMERB > 1000) {
    playerPos = $.player1.getCoordinates();
    if (!$.buddy.isWanderPathClear(playerPos.x, playerPos.y, playerPos.z, 0.5)) {
      $.buddy.followPath(playerPos.x, playerPos.y, playerPos.z, 0.5, 1);
    }
    TIMERB = 0;
  }
}

function updateBuddyMazePath(target: Vec3): void {
  if (TIMERA <= 1000) {
    return;
  }
  if (!Char.IsDead($.buddy) && !$.buddy.isWanderPathClear(target.x, target.y, target.z, 0.5)) {
    $.buddy.followPath(target.x, target.y, target.z, 0.5, 1);
  }
  TIMERA = 0;
}

function checkGuardTriggeredAlarm(guard: Char): void {
  if ($.raise_the_alarm_diaz !== 0) {
    return;
  }
  if (Char.IsDead(guard)) {
    $.raise_the_alarm_diaz = 1;
    return;
  }
  if (($.player1.locateAnyMeansChar3D(guard, 20.0, 20.0, 10.0, false) && guard.hasSpottedPlayer($.player1)) || !guard.isHealthGreater(90)) {
    $.raise_the_alarm_diaz = 1;
  }
}

function updateMainHallAlarm(
  doorGoon1: Char,
  doorGoon2: Char,
  doorGoon3: Char,
  doorGoon4: Char,
  doorGoon5: Char,
  frontDoor1: Char,
  theBaronsFinalCut: number,
  setGuardsObj3: number
): number {
  let playerPos: Vec3;

  if ($.raise_the_alarm_diaz !== 1) {
    return setGuardsObj3;
  }
  if (setGuardsObj3 === 0) {
    if (!Char.IsDead(doorGoon1)) {
      doorGoon1.setObjKillPlayerOnFoot($.player1);
    }
    if (!Char.IsDead(doorGoon2)) {
      doorGoon2.setObjKillPlayerOnFoot($.player1);
    }
    setGuardsObj3 = 1;
  }
  if ($.set_all_guards_ojectives_diaz2 === 0) {
    if (!Char.IsDead(doorGoon3)) {
      doorGoon3.setStayInSamePlace(false);
      doorGoon3.setObjKillPlayerOnFoot($.player1);
    }
    if (!Char.IsDead(doorGoon4)) {
      doorGoon4.setStayInSamePlace(false);
      doorGoon4.setObjKillPlayerOnFoot($.player1);
    }
    if (!Char.IsDead(doorGoon5)) {
      doorGoon5.setObjKillPlayerOnFoot($.player1);
    }
    if (!Char.IsDead(frontDoor1)) {
      frontDoor1.setStayInSamePlace(false);
      frontDoor1.setObjKillPlayerOnFoot($.player1);
    }
    if (!Char.IsDead($.front_door2)) {
      $.front_door2.setObjKillPlayerOnFoot($.player1);
    }
    $.set_all_guards_ojectives_diaz2 = 1;
  }

  if (TIMERA > 1000) {
    playerPos = $.player1.getCoordinates();
    if (theBaronsFinalCut === 1) {
      if (!Char.IsDead(doorGoon1)) {
        doorGoon1.setStayInSamePlace(false);
        if (!doorGoon1.isWanderPathClear(playerPos.x, playerPos.y, playerPos.z, 1.0)) {
          doorGoon1.followPath(playerPos.x, playerPos.y, playerPos.z, 1.0, 1);
        }
      }
      if (!Char.IsDead(doorGoon2)) {
        doorGoon2.setStayInSamePlace(false);
        if (!doorGoon2.isWanderPathClear(playerPos.x, playerPos.y, playerPos.z, 1.0)) {
          doorGoon2.followPath(playerPos.x, playerPos.y, playerPos.z, 1.0, 1);
        }
      }
    }
    for (const guard of [doorGoon3, doorGoon4, frontDoor1]) {
      if (!Char.IsDead(guard) && !guard.isWanderPathClear(playerPos.x, playerPos.y, playerPos.z, 1.0)) {
        guard.followPath(playerPos.x, playerPos.y, playerPos.z, 1.0, 1);
      }
    }
    TIMERA = 0;
  }

  return setGuardsObj3;
}

async function playAss1Cutscene(): Promise<void> {
  let csTime: number, lineIdx: number;
  let csCarback: CutsceneObject;

  Camera.DoFade(1000, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Streaming.Switch(false);
  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSbuddy');
  Streaming.LoadSpecialModel(CUTOBJ01, 'mfour');
  Streaming.LoadSpecialModel(CUTOBJ02, 'carback');
  Streaming.LoadAllModelsNow();
  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasModelLoaded(CUTOBJ01) ||
    !Streaming.HasModelLoaded(CUTOBJ02)
  ) {
    await asyncWait(0);
  }

  World.ClearArea($.baron2x, $.baron2y, $.baron2z, 40.0, true);
  Cutscene.Load('ass_1');
  Cutscene.SetOffset($.baron2x, $.baron2y, $.baron2z);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_buddy = CutsceneObject.Create(SPECIAL02);
  $.cs_buddy.setAnim('CSbuddy');
  $.cs_mfour = CutsceneObject.Create(CUTOBJ01);
  $.cs_mfour.setAnim('mfour01');
  $.cs_mfour = CutsceneObject.Create(CUTOBJ01);
  $.cs_mfour.setAnim('mfour02');
  csCarback = CutsceneObject.Create(CUTOBJ02);
  csCarback.setAnim('carback');

  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  csTime = Cutscene.GetTime();
  while (csTime < 17068) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < ASS1_LINES.length && csTime >= ASS1_LINES[lineIdx].time) {
      Text.PrintNow(ASS1_LINES[lineIdx].key, 10000, TextStyle.Middle);
      lineIdx += 1;
    }
    if (csTime >= 12087) {
      Text.ClearPrints();
    }
  }

  Camera.DoFade(1500, 0);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.SwitchRubbish(true);
  Cutscene.Clear();
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ02);
}

async function playDiazOfficeCutscene(cokeBaron: Char): Promise<void> {
  Camera.SetNearClip(0.05);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Camera.SetFixedPosition(-377.123, -597.167, 25.449, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-378.119, -597.144, 25.534, SwitchType.JumpCut);
  Streaming.SetAreaVisible(Interior.Mansion);
  Streaming.LoadScene(-376.452, -593.374, 26.273);

  TIMERB = 0;
  while (TIMERB <= 1200) {
    await asyncWait(0);
  }
  while (TIMERB <= 3200) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }

  if (!Char.IsDead(cokeBaron)) {
    cokeBaron.setWaitState(WaitState.SitUp, 500);
    cokeBaron.setObjGotoCoordOnFoot(-383.8, -596.6);
  }
  TIMERB = 0;
  while (TIMERB <= 1400) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }

  Camera.SetFixedPosition(-380.109, -591.29, 28.673, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-380.595, -592.094, 28.331, SwitchType.JumpCut);
  TIMERB = 0;
  while (TIMERB <= 2500) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.setCoordinates(-273.0, -500.1, 10.7);
    $.scplayer.setObjRunToCoord(-282.3, -511.0);
  }
  if (!Char.IsDead($.buddy)) {
    $.buddy.setCoordinates(-270.5, -492.4, 10.2);
    $.buddy.setObjRunToCoord(-282.3, -511.0);
  }
  TIMERB = 0;
  while (TIMERB <= 500) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }

  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-277.513, -498.283, 13.227);
  Camera.SetFixedPosition(-278.092, -497.514, 13.499, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-277.513, -498.283, 13.227, SwitchType.JumpCut);
  Camera.SwitchSecurity(true);
  TIMERB = 0;
  while (TIMERB <= 3000) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }

  if (!Char.IsDead(cokeBaron)) {
    cokeBaron.setHeading(26.0);
    cokeBaron.setCoordinates(-381.7, -595.9, 24.9);
    cokeBaron.setObjGotoCoordOnFoot(-381.97, -593.9);
  }
  Camera.SwitchSecurity(false);
  Camera.SetFixedPosition(-383.35, -592.699, 25.732, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-382.977, -593.619, 25.612, SwitchType.JumpCut);
  Streaming.SetAreaVisible(Interior.Mansion);
  Streaming.LoadScene(-376.452, -593.374, 26.273);

  TIMERB = 0;
  while (TIMERB <= 1500) {
    await asyncWait(0);
    if (!Char.IsDead(cokeBaron) && cokeBaron.isObjectivePassed()) {
      cokeBaron.turnToFaceCoord(-383.126, -593.654, 25.06);
    }
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return;
    }
  }
}

async function playAss2Cutscene(): Promise<void> {
  let csTime: number, lineIdx: number, i: number;
  let csMfour2: CutsceneObject;
  let deadGuard: Char;

  $.breakout_timer_start = Clock.GetGameTimer();
  $.breakout_diff = 0;
  while (!$.player1.canStartMission() && $.breakout_diff < 5000) {
    await asyncWait(0);
    $.breakout_timer = Clock.GetGameTimer();
    $.breakout_diff = $.breakout_timer - $.breakout_timer_start;
  }

  $.player1.makeSafeForCutscene();
  World.SwitchRubbish(false);
  Streaming.Switch(false);
  World.SetExtraColors(8, false);

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSdiaz');
  Streaming.LoadSpecialCharacter(3, 'CSbuddy');
  Streaming.LoadSpecialModel(CUTOBJ01, 'cpyth');
  Streaming.LoadSpecialModel(CUTOBJ02, 'deagl');
  Streaming.LoadScene(-378.3, -577.3, 25.3);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasModelLoaded(CUTOBJ01) ||
    !Streaming.HasModelLoaded(CUTOBJ02)
  ) {
    await asyncWait(0);
  }

  await asyncWait(1500);
  Cutscene.Load('ass_2');
  World.ClearArea(-378.6, -552.6, 25.5, 40.0, true);
  World.ClearArea(-379.0, -564.6, 19.8, 40.0, true);
  World.SetPedDensityMultiplier(0.0);
  Cutscene.SetOffset(-378.62, -552.676, 18.534);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_diaz = CutsceneObject.Create(SPECIAL02);
  $.cs_diaz.setAnim('csdiaz');
  $.cs_buddy = CutsceneObject.Create(SPECIAL03);
  $.cs_buddy.setAnim('CSbuddy');
  $.cs_mfour = CutsceneObject.Create(CUTOBJ01);
  $.cs_mfour.attachToBone($.cs_player, 24);
  csMfour2 = CutsceneObject.Create(CUTOBJ02);
  csMfour2.setAnim('deagl');

  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  csTime = Cutscene.GetTime();
  while (csTime < 27376) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < ASS2_LINES.length && csTime >= ASS2_LINES[lineIdx].time) {
      Text.PrintNow(ASS2_LINES[lineIdx].key, lineIdx === ASS2_LINES.length - 1 ? 5000 : 10000, TextStyle.Middle);
      lineIdx += 1;
    }
  }

  Audio.SetMusicDoesFade(false);
  Text.ClearPrints();
  Text.ClearSmallPrints();
  Camera.SetFadingColor(255, 255, 255);
  Camera.DoFade(0, 0);
  while (csTime < 28876) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
  }
  Text.ClearPrints();
  Text.ClearSmallPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  await asyncWait(1000);
  Text.ClearPrints();
  Text.ClearSmallPrints();
  World.SwitchRubbish(true);
  Cutscene.Clear();
  Text.ClearPrints();
  await asyncWait(0);

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Audio.SetMusicDoesFade(true);
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.UnloadSpecialCharacter(3);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ02);
  World.ClearExtraColors(false);

  $.gen_car158.switch(101);
  Zone.SetPedInfo('GANG1', DAY, 12, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
  Zone.SetPedInfo('GANG1', NIGHT, 12, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
  World.ClearArea(-378.6, -552.6, 25.5, 40.0, true);
  World.ClearArea(-379.0, -564.6, 19.8, 40.0, true);
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-381.8, -536.0, 26.3);
  Camera.SetFixedPosition(-415.273, -502.09, 39.183, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-414.699, -502.788, 38.754, SwitchType.JumpCut);
  Camera.DoFade(1500, 1);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Audio.PlayMissionPassedTune(1);
  Text.PrintBig('PROP_A', 7000, 6);
  await asyncWait(6000);
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1000, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  $.player1.setCoordinates(-378.3, -592.4, 24.8);
  Hud.SwitchWidescreen(false);
  $.player1.setHeading(0.0);
  Camera.SetInFrontOfPlayer();
  Camera.RestoreJumpcut();
  await asyncWait(500);
  Streaming.SetAreaVisible(Interior.Mansion);
  Streaming.LoadScene(-378.3, -592.4, 24.8);
  Camera.DoFade(1000, 1);
  Text.ClearPrints();

  for (i = 0; i < DEAD_HALL_GUARDS.length; i++) {
    deadGuard = Char.Create(PedType.Gang4, DEAD_HALL_GUARDS[i].model, DEAD_HALL_GUARDS[i].pos.x, DEAD_HALL_GUARDS[i].pos.y, DEAD_HALL_GUARDS[i].pos.z);
    deadGuard.setHeading(DEAD_HALL_GUARDS[i].heading);
    deadGuard.setSuffersCriticalHits(false);
    deadGuard.explodeHead();
  }
}

async function handleBaron5Fail(): Promise<void> {
  if ($.player1.isPlaying()) {
    if (
      $.flag_player_in_mansion === 1 ||
      $.player1.isInArea3D(-350.93, -574.95, 10.0, -369.2, -598.84, 13.5, false) ||
      $.player1.isInArea3D(-387.75, -598.51, 10.0, -443.6, -571.64, 13.5, false)
    ) {
      if (Char.IsDead($.buddy)) {
        Camera.DoFade(1000, 0);
        while (Camera.GetFadingStatus()) {
          await asyncWait(0);
        }
        if ($.player1.isPlaying()) {
          Streaming.SetAreaVisible(Interior.MainMap);
          Streaming.LoadScene(-274.4, -492.9, 10.3);
          $.player1.setCoordinates(-274.4, -492.9, 10.3);
          $.player1.setHeading(270.0);
          Camera.SetBehindPlayer();
          $.buddycar.delete();
          $.buddy.delete();
        }
        Camera.DoFade(1000, 1);
      }
    }
  }

  $.mansion_doors = ScriptObject.CreateNoOffset(mansion_new_doors, -391.19, -575.906, 24.071);
  $.mansion_doors.dontRemove();
  $.flag_open_mansion = 0;
}

export default async function (): Promise<void> {
  let cokeBaron: Char, doorGoon1: Char, doorGoon2: Char, doorGoon3: Char, doorGoon4: Char, doorGoon5: Char;
  let balconyFront1: Char, balconyFront2: Char, frontDoor1: Char;
  let cokeBaronBlip: Blip;
  let theBaronsFinalCut: number, setAllGuardsObj3: number;
  let missionPassed: boolean;
  let baronWorldPos: Vec3;

  cokeBaron = -1 as any;
  doorGoon1 = -1 as any;
  doorGoon2 = -1 as any;
  doorGoon3 = -1 as any;
  doorGoon4 = -1 as any;
  doorGoon5 = -1 as any;
  balconyFront1 = -1 as any;
  balconyFront2 = -1 as any;
  frontDoor1 = -1 as any;
  cokeBaronBlip = -1 as any;
  missionPassed = false;

  await runMission(
    {
      name: 'story/baron5.ts',
      textTable: 'BARON5',
      passedKey: 'ASS_1',
      reward: 50000,
      progress: 1,
      dropoff: { x: -288.2, y: -487.5, z: 9.8, heading: 275.0 },
    },
    async () => {
      $.buddy_blip_active = 0;
      $.first_two_samples = 0;
      $.audio_is_loading = 0;
      $.audio_has_loaded = 0;
      $.raise_the_alarm_diaz = 0;
      $.set_all_guards_ojectives_diaz2 = 0;
      $.buddy_in_the_maze = 0;
      $.follow_sample_played = 0;
      $.in_the_mansion = 0;
      $.room_with_a_view = 0;
      $.nice_border = 0;
      $.bastards_lance = 0;
      $.diaz_hiding_behind_chair = 0;
      theBaronsFinalCut = 0;
      setAllGuardsObj3 = 0;

      Streaming.RequestModel(stallion);
      Streaming.LoadSpecialCharacter(5, 'igbuddy');
      Streaming.LoadAllModelsNow();

      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      $.buddycar = Car.Create(stallion, -290.0, -489.0, 10.5);
      $.buddy = Char.CreateInsideCar($.buddycar, PedType.CivMale, SPECIAL05);
      $.buddycar.setDrivingStyle(DrivingMode.PloughThrough);
      World.ClearArea(-250.6, -488.1, 10.5, 40.0, true);
      $.buddycar.setHeading(270.0);
      $.buddycar.setCruiseSpeed(25.0);
      $.buddycar.gotoCoordinates(-250.6, -488.1, 10.5);
      Camera.SetFixedPosition(-239.7, -485.397, 11.393, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-240.525, -485.962, 11.378, SwitchType.JumpCut);
      $.player1.setCoordinates(-244.6, -491.3, 10.6);
      $.player1.setHeading(0.0);

      await asyncWait(500);
      Camera.DoFade(500, 1);
      TIMERB = 0;
      await asyncWait(500);
      while (TIMERB <= 4000) {
        await asyncWait(0);
        if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
          break;
        }
      }

      await playAss1Cutscene();

      Streaming.LoadSpecialCharacter(4, 'igdiaz');
      await loadModels(CLa, CLb, M4, uzi, mp5lng);
      while (!Streaming.HasSpecialCharacterLoaded(4) || !Streaming.HasSpecialCharacterLoaded(5)) {
        await asyncWait(0);
      }
      await asyncWait(500);
      Camera.DoFade(1500, 1);

      $.flag_open_mansion = 1;
      $.mansion_doors.delete();
      Path.SwitchPedRoadsOff(-396.4, -583.6, 15.0, -360.5, -555.6, 33.0);
      Path.SwitchPedRoadsOff(-271.6, -504.3, 0.0, -510.5, -661.2, 55.0);
      Zone.SetPedInfo('GANG1', DAY, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      Zone.SetPedInfo('GANG1', NIGHT, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);

      $.player1.giveWeapon(WeaponType.M4, 150);
      $.player1.setCurrentWeapon(WeaponType.M4);
      Game.SetThreatForPedType(PedType.Gang4, THREAT_PLAYER1);

      if (!Char.IsDead($.buddy)) {
        $.buddy.warpFromCarToCoord(-254.9, -491.3, 10.2);
        $.buddy.clearThreatSearch();
        $.buddy.setPersonality(PedStat.ToughGuy);
        $.buddy.setSuffersCriticalHits(false);
        $.buddy.giveWeapon(WeaponType.M4, 9999);
        $.buddy.setThreatSearch(THREAT_GANG_DIAZ);
        $.buddy.setHealth(200);
        $.buddy.setRunning(true);
        $.buddy.setAsPlayerFriend($.player1, true);
        $.buddy.setNeverTargeted(true);
        $.buddy.setCeaseAttackTimer(1500);
      }

      balconyFront1 = spawnDiazGuard({ model: CLb, pos: { x: -375.2, y: -552.1, z: 18.7 } });
      balconyFront2 = spawnDiazGuard({ model: CLa, pos: { x: -381.7, y: -552.4, z: 18.7 } });
      $.grounds_gaurd1 = spawnDiazGuard({ model: CLb, pos: { x: -327.9, y: -606.5, z: 12.1 }, heading: 180.0 });
      $.grounds_gaurd2 = spawnDiazGuard({ model: CLa, pos: { x: -363.9, y: -610.2, z: 9.6 }, heading: 266.0 });
      $.grounds_gaurd4 = spawnDiazGuard({ model: CLb, pos: { x: -392.6, y: -616.5, z: 10.9 }, heading: 270.0 });
      $.chatting_gaurd1 = spawnDiazGuard({ model: CLb, pos: { x: -303.5, y: -554.8, z: 12.1 }, heading: 270.0, heed: true, crouch: true });
      $.chatting_gaurd2 = spawnDiazGuard({ model: CLa, pos: { x: -301.8, y: -555.0, z: 12.1 }, heading: 90.0, heed: true, crouch: true });
      Game.SetCharsChatting($.chatting_gaurd1, $.chatting_gaurd2, 999999);
      $.grounds_gaurd8 = spawnDiazGuard({ model: CLb, pos: { x: -287.0, y: -581.8, z: 12.1 }, heading: 90.0 });
      $.maze_gaurd1 = spawnDiazGuard({ model: CLb, pos: { x: -468.3, y: -576.2, z: 11.9 }, heading: 265.0 });
      $.maze_gaurd2 = spawnDiazGuard({ model: CLa, pos: { x: -471.1, y: -590.2, z: 11.9 }, heading: 90.0 });
      $.maze_chat_gaurd1 = spawnDiazGuard({ model: CLa, pos: { x: -407.7, y: -592.3, z: 10.9 }, heading: 8.0 });
      $.maze_chat_gaurd2 = spawnDiazGuard({ model: CLb, pos: { x: -407.0, y: -590.1, z: 10.6 }, heading: 180.0 });
      Game.SetCharsChatting($.maze_chat_gaurd1, $.maze_chat_gaurd2, 999999);
      $.door_chat_gaurd1 = spawnDiazGuard({ model: CLb, pos: { x: -374.2, y: -518.1, z: 11.7 }, heading: 230.0 });
      $.door_chat_gaurd2 = spawnDiazGuard({ model: CLa, pos: { x: -372.0, y: -519.6, z: 11.7 }, heading: 62.0 });
      Game.SetCharsChatting($.door_chat_gaurd2, $.door_chat_gaurd1, 999999);
      $.grounds_gaurd9 = spawnDiazGuard({ model: CLa, pos: { x: -312.4, y: -570.2, z: 12.0 }, heading: 342.0 });
      $.grounds_gaurd10 = spawnDiazGuard({ model: CLb, pos: { x: -316.4, y: -617.7, z: 9.5 }, heading: 11.0 });
      $.grounds_gaurd11 = spawnDiazGuard({ model: CLa, pos: { x: -445.0, y: -574.4, z: 12.0 }, heading: 180.0 });
      $.grounds_gaurd12 = spawnDiazGuard({ model: CLa, pos: { x: -293.7, y: -606.3, z: 12.0 }, heading: 0.0 });
      $.grounds_gaurd13 = spawnDiazGuard({ model: CLa, pos: { x: -343.9, y: -530.4, z: 14.4 }, heading: 280.0 });
      $.grounds_gaurd14 = spawnDiazGuard({ model: CLa, pos: { x: -442.8, y: -555.0, z: 13.1 }, heading: 160.0 });
      $.grounds_gaurd15 = spawnDiazGuard({ model: CLb, pos: { x: -443.7, y: -557.4, z: 13.1 }, heading: 345.0 });
      Game.SetCharsChatting($.grounds_gaurd15, $.grounds_gaurd14, 999999);

      $.buddys_health = $.buddy.getHealth();
      Hud.DisplayCounterWithString($.$id.buddys_health, CounterDisplay.Bar, 'BUD1');
      $.buddy_blip = Blip.AddForChar($.buddy);
      $.buddy_blip.changeDisplay(2);
      $.buddy.followPlayer($.player1);

      cokeBaronBlip = Blip.AddForCoord(-382.02, -596.57, 24.9);
      cokeBaron = Char.Create(PedType.Gang4, SPECIAL04, -382.02, -596.57, 24.9);
      cokeBaron.setSuffersCriticalHits(false);
      cokeBaron.setCanBeShotInVehicle(false);
      cokeBaron.clearThreatSearch();
      cokeBaron.setHealth(1000);
      cokeBaron.setHeading(53.0);
      cokeBaron.setStayInSamePlace(true);
      cokeBaron.setWaitState(WaitState.SitIdle, 99999);
      cokeBaron.setCeaseAttackTimer(1500);

      $.barons_gun = ScriptObject.Create(mp5lng, -383.126, -593.654, 25.06);
      $.barons_gun.setDynamic(false);
      $.barons_gun.setRotation(90.0, 0.0, 10.0);
      $.barons_gun.dontRemove();

      await playDiazOfficeCutscene(cokeBaron);

      Camera.DoFade(1500, 0);
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }
      if (!Char.IsDead($.buddy)) {
        $.buddy.setObjNoObj();
        $.buddy.setCoordinates(-276.3, -505.0, 11.7);
      }
      if (!Char.IsDead($.scplayer)) {
        $.scplayer.setObjNoObj();
        $.scplayer.setCoordinates(-282.3, -511.0, 11.7);
      }
      if (!Char.IsDead(cokeBaron)) {
        cokeBaron.setObjNoObj();
        cokeBaron.setCoordinates(-378.4, -586.8, 24.9);
      }

      Camera.SwitchSecurity(false);
      Streaming.SetAreaVisible(Interior.MainMap);
      Streaming.LoadScene(-282.3, -511.0, 11.7);
      Camera.RestoreJumpcut();
      $.player1.setHeading(100.0);
      Camera.SetBehindPlayer();
      Hud.SwitchWidescreen(false);
      Camera.DoFade(1500, 1);
      await asyncWait(500);
      $.player1.setControl(true);

      if (!Char.IsDead(cokeBaron)) {
        cokeBaron.setCoordinates(-374.9, -585.2, 24.6);
      }
      releaseModels(stallion);

      Text.PrintNow('ASS1_16', 10000, TextStyle.Middle);
      TIMERB = 0;
      if (!Char.IsDead($.buddy)) {
        $.buddy.followPlayer($.player1);
      }

      while (!$.player1.locateAnyMeans3D(-345.6, -559.4, 26.0, 12.0, 2.0, 10.0, false)) {
        await asyncWait(0);
        if ($.first_two_samples === 0 && TIMERB > 1000) {
          if ($.audio_is_loading === 0) {
            Audio.LoadMissionAudio(1, 'ASS_1' as any);
            Audio.LoadMissionAudio(2, 'ASS_2' as any);
            $.audio_is_loading = 1;
          } else if (Audio.HasMissionAudioLoaded(1) && Audio.HasMissionAudioLoaded(2)) {
            $.audio_has_loaded = 1;
          }
          if ($.audio_has_loaded === 1) {
            $.player1.shutUp(true);
            Audio.PlayMissionAudio(1);
            Text.PrintNow('ASS1_1', 4000, TextStyle.Middle);
            if (Audio.HasMissionAudioFinished(1)) {
              await asyncWait(500);
              Audio.PlayMissionAudio(2);
              Text.PrintNow('ASS1_2', 3000, TextStyle.Middle);
              $.player1.shutUp(false);
              $.first_two_samples = 1;
              $.audio_is_loading = 0;
              $.audio_has_loaded = 0;
              TIMERB = 0;
            }
          }
        }

        if ($.in_the_mansion === 0 && $.follow_sample_played === 0 && !Char.IsDead($.buddy)) {
          if (
            $.buddy.locateAnyMeans3D(-455.1, -557.8, 11.8, 4.0, 3.0, 5.0, false) ||
            $.buddy.locateAnyMeans3D(-490.1, -581.9, 11.8, 3.0, 4.0, 5.0, false) ||
            $.buddy.locateAnyMeans3D(-458.3, -604.2, 11.8, 4.0, 3.0, 5.0, false) ||
            $.buddy.locateAnyMeans3D(-303.0, -556.3, 12.0, 12.0, 2.0, 5.0, false) ||
            $.buddy.locateAnyMeans3D(-239.8, -582.2, 12.0, 3.0, 3.0, 5.0, false)
          ) {
            if ($.player1.locateAnyMeansChar3D($.buddy, 15.0, 15.0, 5.0, false) && $.first_two_samples === 1) {
              Audio.LoadMissionAudio(1, 'LAW2_4' as any);
              while (!Audio.HasMissionAudioLoaded(1)) {
                await asyncWait(0);
              }
              Audio.PlayMissionAudio(1);
              Text.PrintNow('ASS1_19', 2000, TextStyle.BottomRight);
              $.follow_sample_played = 1;
            }
          }
        }

        if (Char.IsDead($.buddy)) {
          Text.PrintNow('COK4_30', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }
        $.buddys_health = $.buddy.getHealth() / 2;

        if ($.buddy_in_the_maze === 0) {
          updateBuddyFollow();
          if (
            $.player1.locateAnyMeans3D(-455.1, -557.8, 11.8, 4.0, 3.0, 5.0, false) ||
            $.player1.locateAnyMeans3D(-490.1, -581.9, 11.8, 3.0, 4.0, 5.0, false) ||
            $.player1.locateAnyMeans3D(-458.3, -604.2, 11.8, 4.0, 3.0, 5.0, false)
          ) {
            if (!Char.IsDead($.buddy)) {
              $.buddy.leaveGroup();
              $.buddy_in_the_maze = 1;
            }
          }
          if (
            $.player1.locateAnyMeans3D(-303.0, -556.3, 12.0, 12.0, 2.0, 5.0, false) ||
            $.player1.locateAnyMeans3D(-239.8, -582.2, 12.0, 3.0, 3.0, 5.0, false)
          ) {
            if (!Char.IsDead($.buddy)) {
              $.buddy.leaveGroup();
              $.buddy_in_the_maze = 2;
            }
          }
        } else if ($.in_the_mansion === 0) {
          if ($.buddy_in_the_maze === 1) {
            if (
              $.player1.locateAnyMeans3D(-442.6, -574.9, 11.8, 2.0, 2.0, 3.0, false) &&
              $.buddy.locateAnyMeans3D(-442.6, -574.9, 11.8, 2.0, 2.0, 3.0, false)
            ) {
              $.buddy.followPlayer($.player1);
              Game.SetThreatForPedType(PedType.Gang4, THREAT_PLAYER1);
              Audio.LoadMissionAudio(2, 'ASS_4' as any);
              while (!Audio.HasMissionAudioLoaded(2)) {
                await asyncWait(0);
              }
              Audio.PlayMissionAudio(2);
              Text.PrintNow('ASS1_4', 1500, TextStyle.BottomRight);
              $.buddy_blip_active = 0;
              $.buddy_in_the_maze = 3;
            }
            updateBuddyMazePath({ x: -442.6, y: -574.9, z: 11.0 });
          } else if ($.buddy_in_the_maze === 2) {
            if (
              $.player1.locateAnyMeans3D(-370.1, -596.4, 9.5, 2.0, 2.0, 3.0, false) &&
              $.buddy.locateAnyMeans3D(-370.1, -596.4, 9.5, 2.0, 2.0, 3.0, false)
            ) {
              $.buddy.followPlayer($.player1);
              Game.SetThreatForPedType(PedType.Gang4, THREAT_PLAYER1);
              Audio.LoadMissionAudio(2, 'ASS_4' as any);
              while (!Audio.HasMissionAudioLoaded(2)) {
                await asyncWait(0);
              }
              Audio.PlayMissionAudio(2);
              Text.PrintNow('ASS1_4', 1500, TextStyle.BottomRight);
              $.buddy_blip_active = 0;
              $.buddy_in_the_maze = 3;
            }
            updateBuddyMazePath({ x: -370.1, y: -596.4, z: 9.5 });
          }
        }

        if ($.buddy_in_the_maze === 3) {
          updateBuddyFollow();
        }

        if ($.in_the_mansion === 0 && $.player1.locateAnyMeans3D(-338.5, -578.7, 11.6, 2.0, 2.0, 3.0, false)) {
          for (const ent of [
            balconyFront1, balconyFront2, $.grounds_gaurd1, $.grounds_gaurd2,
            $.grounds_gaurd4, $.chatting_gaurd1, $.chatting_gaurd2, $.grounds_gaurd9,
          ]) {
            ent?.delete();
          }
          $.grounds_gaurd3 = spawnDiazGuard(STAIRWELL_GUARD_SPECS[0]);
          $.grounds_gaurd5 = spawnDiazGuard(STAIRWELL_GUARD_SPECS[1]);
          $.grounds_gaurd6 = spawnDiazGuard(STAIRWELL_GUARD_SPECS[2]);
          $.grounds_gaurd7 = spawnDiazGuard(STAIRWELL_GUARD_SPECS[3]);
          $.buddy_in_the_maze = 0;
          if (!Char.IsDead($.buddy)) {
            $.buddy.followPlayer($.player1);
            Game.SetThreatForPedType(PedType.Gang4, THREAT_PLAYER1);
            $.buddy.setCoordinates(-341.0, -578.5, 10.9);
          }
          Audio.LoadMissionAudio(1, 'ASS_11' as any);
          Audio.LoadMissionAudio(2, 'ASS_12' as any);
          $.in_the_mansion = 1;
        }

        if ($.player1.locateAnyMeans3D(-378.4, -551.9, 19.4, 4.0, 1.0, 3.0, false)) {
          Text.PrintNow('ASS1_18', 2000, TextStyle.BottomRight);
        }
        if ($.in_the_mansion === 1) {
          $.player1.alterWantedLevel(0);
          if (
            $.room_with_a_view === 0 &&
            $.player1.locateAnyMeans3D(-336.0, -570.8, 18.5, 4.0, 6.0, 4.0, false) &&
            $.buddy.locateAnyMeans3D(-336.0, -570.8, 18.5, 4.0, 6.0, 4.0, false) &&
            !Char.IsDead($.buddy) &&
            Audio.HasMissionAudioLoaded(1)
          ) {
            Audio.PlayMissionAudio(1);
            Text.PrintNow('ASS1_11', 4500, TextStyle.Middle);
            $.room_with_a_view = 1;
          }
          if (
            $.nice_border === 0 &&
            $.player1.locateAnyMeans3D(-336.0, -570.8, 27.5, 4.0, 6.0, 4.0, false) &&
            $.buddy.locateAnyMeans3D(-336.0, -570.8, 27.5, 4.0, 6.0, 4.0, false) &&
            !Char.IsDead($.buddy) &&
            Audio.HasMissionAudioLoaded(2)
          ) {
            Audio.PlayMissionAudio(2);
            Text.PrintNow('ASS1_12', 4500, TextStyle.Middle);
            $.nice_border = 1;
          }
        }
      }

      balconyFront1?.delete();
      balconyFront2?.delete();
      frontDoor1 = spawnDiazGuard({ model: CLa, pos: { x: -373.5, y: -564.8, z: 18.7 }, heading: 0.0 });
      $.front_door2 = spawnDiazGuard({ model: CLb, pos: { x: -383.7, y: -565.3, z: 18.7 }, heading: 0.0, crouch: true });
      doorGoon1 = spawnDiazGuard({ model: CLa, pos: { x: -376.0, y: -582.5, z: 24.5 } });
      doorGoon2 = spawnDiazGuard({ model: CLb, pos: { x: -380.9, y: -582.6, z: 24.5 } });
      doorGoon3 = spawnDiazGuard({ model: CLa, pos: { x: -361.6, y: -559.3, z: 26.6 }, heading: 156.6 });
      doorGoon4 = spawnDiazGuard({ model: CLb, pos: { x: -378.2, y: -560.7, z: 26.6 }, heading: 180.0 });
      doorGoon5 = spawnDiazGuard({ model: CLb, pos: { x: -391.6, y: -566.5, z: 26.6 }, heading: 248.7, crouch: true });

      while (!Char.IsDead(cokeBaron)) {
        await asyncWait(0);
        if (Char.IsDead($.buddy)) {
          Text.PrintNow('COK4_30', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }
        $.buddys_health = $.buddy.getHealth() / 2;

        if (
          $.player1.isInArea3D(-360.8, -564.0, 17.0, -396.0, -580.5, 35.0, false) &&
          !Char.IsDead(cokeBaron) &&
          theBaronsFinalCut === 0
        ) {
          Audio.LoadMissionAudio(1, 'ASS_13' as any);
          Audio.LoadMissionAudio(2, 'ASS_14' as any);
          $.player1.setControl(false);
          Hud.SwitchWidescreen(true);
          $.scplayer.setHeading(180.0);
          await asyncWait(0);

          World.ClearArea(378.4, -588.4, 24.5, 1.0, true);
          if (!Char.IsDead(cokeBaron)) {
            cokeBaron.giveWeapon(WeaponType.Mp5, 30000);
            cokeBaron.setObjNoObj();
            cokeBaron.clearWaitState();
            cokeBaron.setCoordinates(-378.4, -588.4, 24.5);
            cokeBaron.setPersonality(PedStat.ToughGuy);
            cokeBaron.setAnimGroup(AnimGroup.Player2Armed);
            World.ClearArea(-378.4, -575.7, 24.5, 1.0, true);
            await asyncWait(0);
            if (!Char.IsDead(cokeBaron)) {
              cokeBaron.setObjGotoCoordOnFoot(-378.4, -575.7);
            }
            baronWorldPos = $.scplayer.getOffsetInWorldCoords(0.0, 2.0, 0.0);
            if (!Char.IsDead($.buddy)) {
              $.buddy.setCoordinates(baronWorldPos.x, baronWorldPos.y, baronWorldPos.z);
            }
            $.barons_gun.delete();
          }

          Camera.SetFixedPosition(-377.054, -578.589, 24.429, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-377.288, -579.531, 24.668, SwitchType.JumpCut);
          if (!Char.IsDead(cokeBaron)) {
            cokeBaron.setObjGotoCoordOnFoot(-378.4, -575.7);
          }
          await asyncWait(2500);
          if (!Char.IsDead(cokeBaron)) {
            cokeBaron.setObjGotoCoordOnFoot(-378.4, -575.7);
          }
          if (Audio.HasMissionAudioLoaded(1)) {
            Audio.PlayMissionAudio(1);
            Text.PrintNow('ASS1_13', 4500, TextStyle.Middle);
          }
          await asyncWait(3500);
          if (!Char.IsDead(cokeBaron)) {
            cokeBaron.setObjGotoCoordOnFoot(-378.4, -575.7);
          }
          Camera.SetFixedPosition(-388.502, -583.468, 28.897, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-387.833, -582.797, 28.577, SwitchType.JumpCut);
          if (Audio.HasMissionAudioLoaded(2)) {
            Audio.PlayMissionAudio(2);
            Text.PrintNow('ASS1_14', 4500, TextStyle.Middle);
          }
          await asyncWait(3000);
          if (!Char.IsDead(cokeBaron)) {
            cokeBaron.setPersonality(PedStat.ToughGuy);
            cokeBaron.setOnlyDamagedByPlayer(true);
            cokeBaron.setThreatSearch(THREAT_PLAYER1);
            cokeBaron.setThreatSearch(THREAT_CIVMALE);
            cokeBaron.setObjKillPlayerOnFoot($.player1);
            $.player1.setControl(true);
            Hud.SwitchWidescreen(false);
            Camera.RestoreJumpcut();
            Audio.LoadMissionAudio(1, 'ASS_7' as any);
            theBaronsFinalCut = 1;
          }
        }

        if ($.bastards_lance === 0 && theBaronsFinalCut === 1 && !Char.IsDead($.buddy) && $.buddy.isShooting()) {
          if (Audio.HasMissionAudioLoaded(1)) {
            Audio.PlayMissionAudio(1);
            Text.PrintNow('ASS1_7', 4500, TextStyle.Middle);
            $.bastards_lance = 1;
          }
        }

        if (theBaronsFinalCut === 1 && $.diaz_hiding_behind_chair === 0 && !Char.IsDead(cokeBaron) && !cokeBaron.isHealthGreater(500)) {
          if (cokeBaron.locateOnFoot3D(-378.4, -575.7, 25.0, 5.0, 5.0, 4.0, false)) {
            cokeBaron.clearThreatSearch();
            cokeBaron.setObjRunToCoord(-378.5, -589.6);
          }
          if (cokeBaron.locateOnFoot3D(-378.5, -589.6, 25.0, 1.0, 1.0, 4.0, false)) {
            cokeBaron.setObjRunToCoord(-375.1, -595.5);
          }
          if (cokeBaron.locateOnFoot3D(-375.1, -595.5, 25.0, 1.0, 1.5, 4.0, false)) {
            cokeBaron.setObjRunToCoord(-378.6, -595.7);
          }
          if (cokeBaron.locateOnFoot3D(-378.6, -595.7, 25.0, 0.5, 0.5, 4.0, false)) {
            cokeBaron.turnToFacePlayer($.player1);
            cokeBaron.setThreatSearch(THREAT_PLAYER1);
            cokeBaron.setThreatSearch(THREAT_CIVMALE);
            cokeBaron.setObjKillPlayerOnFoot($.player1);
            $.diaz_hiding_behind_chair = 1;
          }
        }

        if ($.raise_the_alarm_diaz === 0) {
          if (!Char.IsDead(frontDoor1)) {
            checkGuardTriggeredAlarm(frontDoor1);
          }
          if (!Char.IsDead($.front_door2)) {
            checkGuardTriggeredAlarm($.front_door2);
          }
          checkGuardTriggeredAlarm(doorGoon3);
          checkGuardTriggeredAlarm(doorGoon4);
          checkGuardTriggeredAlarm(doorGoon5);
        }

        setAllGuardsObj3 = updateMainHallAlarm(
          doorGoon1, doorGoon2, doorGoon3, doorGoon4, doorGoon5, frontDoor1, theBaronsFinalCut, setAllGuardsObj3
        );
        updateBuddyFollow();
        if ($.in_the_mansion === 1) {
          $.player1.alterWantedLevel(0);
        }
      }

      Hud.ClearCounter($.$id.buddys_health);
      Camera.SetFadingColor(0, 0, 0);
      Camera.DoFade(1000, 0);
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }

      for (const ent of [
        doorGoon1, doorGoon2, doorGoon3, doorGoon4, doorGoon5,
        balconyFront1, balconyFront2, $.door_chat_gaurd1, $.door_chat_gaurd2,
        frontDoor1, $.front_door2, cokeBaron, $.buddy,
        $.grounds_gaurd1, $.grounds_gaurd2, $.grounds_gaurd3, $.grounds_gaurd4, $.grounds_gaurd5,
        $.grounds_gaurd6, $.grounds_gaurd7, $.grounds_gaurd8, $.grounds_gaurd9, $.grounds_gaurd10,
        $.grounds_gaurd11, $.grounds_gaurd12, $.grounds_gaurd13, $.grounds_gaurd14, $.grounds_gaurd15,
        $.maze_gaurd1, $.maze_gaurd2, $.maze_chat_gaurd1, $.maze_chat_gaurd2,
      ]) {
        ent?.delete();
      }

      if ($.scplayer.isOnAnyBike()) {
        $.stored_baron1_bike = $.player1.storeCarIsIn();
        if (!Car.IsDead($.stored_baron1_bike)) {
          $.scplayer.warpFromCarToCoord(-378.3, -592.4, 24.8);
          $.stored_baron1_bike.delete();
        }
      }

      await playAss2Cutscene();

      missionPassed = true;
      $.flag_baron_mission5_passed = 1;
      $.mansion_closed.delete();
      $.mansion_open = ScriptObject.CreateNoOffset(man_dooropen, -378.542, -554.006, 21.96);
      $.mansion_open.dontRemove();
      $.flag_open_mansion = 2;
      Game.SetMaxWantedLevel(6);
      $.heli2_cargen.switch(101);
      $.heli3_cargen.switch(101);
      $.heli4_cargen.switch(101);
      $.mansion_save_garage11.changeType(31);
      $.star_gun3 = Pickup.CreateWithAmmo(m4, PickupType.OnStreetSlow, 120, -330.9, -569.7, 11.6);
      $.star_gun4 = Pickup.CreateWithAmmo(chromegun, PickupType.OnStreetSlow, 50, -335.9, -569.5, 11.6);
      $.star_health3 = Pickup.Create(health, PickupType.OnStreet, -330.702, -573.366, 11.6);
      $.star_arm1 = Pickup.Create(bodyarmour, PickupType.OnStreet, -336.0, -573.7, 11.6);
      $.mansion_clothes = Pickup.CreateClothes(-384.5, -591.9, 25.3, 1);
      $.mansion_clothes_created = 1;
      $.gen_car51.switch(0);
      $.buddys_lambo.switch(101);
      $.m4_in_stock = 1;
      $.mp5_in_stock = 1;
      $.python_in_stock = 1;
      $.baron_contact_blip.remove();
      $.protect_contact_blip.remove();
      $.protect_contact_blip = Blip.AddSpriteForContactPoint(-378.3, -579.8, 24.5, RadarSprite.Tommy);
    },
    async () => {
      if (!missionPassed) {
        await handleBaron5Fail();
      }
      $.timer_mobile_start = Clock.GetGameTimer();
      releaseModels(...MISSION_MODELS);
      for (const ped of [
        doorGoon1, doorGoon2, doorGoon3, doorGoon4, doorGoon5,
        balconyFront1, balconyFront2, $.door_chat_gaurd1, $.door_chat_gaurd2,
        frontDoor1, $.front_door2, cokeBaron, $.buddy,
        $.grounds_gaurd1, $.grounds_gaurd2, $.grounds_gaurd3, $.grounds_gaurd4, $.grounds_gaurd5,
        $.grounds_gaurd6, $.grounds_gaurd7, $.grounds_gaurd8, $.grounds_gaurd9, $.grounds_gaurd10,
        $.grounds_gaurd11, $.grounds_gaurd12, $.grounds_gaurd13, $.grounds_gaurd14, $.grounds_gaurd15,
        $.maze_gaurd1, $.maze_gaurd2, $.maze_chat_gaurd1, $.maze_chat_gaurd2,
      ]) {
        ped?.markAsNoLongerNeeded();
      }
      Streaming.UnloadSpecialCharacter(4);
      Streaming.UnloadSpecialCharacter(5);
      cokeBaronBlip?.remove();
      $.buddy_blip.remove();
      $.barons_gun.delete();
      $.buddy.removeElegantly();
      Hud.ClearCounter($.$id.buddys_health);
      Audio.ClearMissionAudio(1);
      Audio.ClearMissionAudio(2);
      Path.SwitchPedRoadsOn(-271.6, -504.3, 0.0, -510.5, -661.2, 55.0);
      Path.SwitchPedRoadsOff(-396.4, -583.6, 15.0, -360.5, -555.6, 33.0);
      World.SetCarDensityMultiplier(1.0);
      World.SetPedDensityMultiplier(1.0);
    }
  );
}
