import {
  AnimGroup,
  CarLock,
  DrivingMode,
  ExplosionType,
  Fade,
  Interior,
  MissionAudioSlot,
  ParticleObject,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  ScriptSound,
  TempAction,
  TextStyle,
  TimerDirection,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Transform, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface PepeDriveLine {
  audio: string;
  key: string;
  area?: { minX: number; minY: number; maxX: number; maxY: number };
  requireCar?: boolean;
  minTimerA?: number;
}

interface BombSpotSpec {
  triggerPos: Vec3;
  heading: number;
  dynPos: Vec3;
}

interface FactoryDefenderSpec {
  spawn: Transform;
  heading: number;
}

const MISSION_MODELS: readonly number[] = [HNa, HNb, CBb, CBa, 7, tec9, VOODOO, dynamite];

const CUB4_CUTSCENE_LINES: readonly CutsceneLine[] = [
  { time: 1888, key: 'CUB4_A' },
  { time: 5073, key: 'CUB4_B' },
  { time: 7958, key: 'CUB4_C' },
  { time: 9915, key: 'CUB4_D' },
  { time: 15514, key: 'CUB4_E' },
  { time: 17098, key: 'CUB4_F' },
  { time: 17491, key: 'CUB4_G' },
  { time: 21119, key: 'CUB4_H' },
  { time: 26363, key: 'CUB4_I' },
  { time: 31119, key: 'CUB4_J' },
  { time: 32804, key: 'CUB4_K' },
  { time: 36208, key: 'CUB4_L' },
  { time: 38251, key: 'CUB4_M' },
  { time: 41602, key: 'CUB4_N' },
  { time: 43148, key: 'CUB4_O' },
  { time: 44248, key: 'CUB4_P' },
  { time: 46776, key: 'CUB4_Q' },
  { time: 49338, key: 'CUB4_R' },
  { time: 53344, key: 'CUB4_S' },
  { time: 59927, key: 'CUB4_T' },
  { time: 62394, key: 'CUB4_U' },
  { time: 64830, key: 'CUB4_V' },
  { time: 68153, key: 'CUB4_W' },
];

const PEPE_DRIVE_LINES: readonly PepeDriveLine[] = [
  { audio: 'CUB4_11', key: 'CUB4_18', area: { minX: -1222.1, minY: -346.7, maxX: -996.3, maxY: -365.2 } },
  { audio: 'CUB4_13', key: 'CUB4_20', area: { minX: -989.3, minY: -436.5, maxX: -1011.2, maxY: -500.6 } },
  { audio: 'CUB4_12', key: 'CUB4_19', area: { minX: -1186.1, minY: -95.5, maxX: -1054.3, maxY: -51.6 } },
  { audio: 'CUB4_14', key: 'CUB4_21', area: { minX: -1063.6, minY: 101.9, maxX: -1078.9, maxY: 67.0 }, requireCar: true },
  { audio: 'CUB4_16', key: 'CUB4_23', minTimerA: 60000, requireCar: true },
  { audio: 'CUB4_15', key: 'CUB4_22', area: { minX: -1045.9, minY: 138.2, maxX: -1012.2, maxY: 198.7 }, requireCar: true },
];

const CONVOY_NODES_CAR2: readonly Vec3[] = [
  { x: -1126.1, y: 70.5, z: 10.8 },
  { x: -1140.9, y: 71.2, z: 10.8 },
  { x: -1160.0, y: 70.7, z: 11.3 },
  { x: -1180.2, y: 92.9, z: 11.3 },
];

const CONVOY_NODES_CAR3: readonly Vec3[] = [
  { x: -1126.1, y: 70.5, z: 10.8 },
  { x: -1140.9, y: 71.2, z: 10.8 },
  { x: -1160.0, y: 70.7, z: 10.8 },
  { x: -1166.2, y: 85.1, z: 10.8 },
];

const BOMB_SPOTS: readonly BombSpotSpec[] = [
  { triggerPos: { x: -1187.2, y: 103.0, z: 10.1 }, heading: 344.6, dynPos: { x: -1187.2, y: 104.2, z: 11.2 } },
  { triggerPos: { x: -1180.2, y: 81.2, z: 10.1 }, heading: 25.0, dynPos: { x: -1181.5, y: 82.1, z: 11.2 } },
  { triggerPos: { x: -1173.6, y: 70.2, z: 16.9 }, heading: 7.5, dynPos: { x: -1174.0, y: 71.1, z: 18.0 } },
];

const FACTORY_DEFENDER_SPECS: readonly FactoryDefenderSpec[] = [
  { spawn: { x: -1115.2, y: 67.0, z: 10.1, heading: 85.4 }, heading: 85.4 },
  { spawn: { x: -1182.3, y: 80.5, z: 10.1, heading: 355.1 }, heading: 355.1 },
  { spawn: { x: -1192.2, y: 102.7, z: 10.1, heading: 109.6 }, heading: 109.6 },
  { spawn: { x: -1183.4, y: 67.0, z: 16.9, heading: 12.0 }, heading: 12.0 },
  { spawn: { x: -1197.9, y: 82.5, z: 10.1, heading: 347.0 }, heading: 347.0 },
  { spawn: { x: -1189.0, y: 83.6, z: 10.1, heading: 20.0 }, heading: 20.0 },
  { spawn: { x: -1190.5, y: 68.5, z: 10.1, heading: 13.8 }, heading: 13.8 },
];

function addQuadExplosion(x: number, y: number, z: number): void {
  Fx.AddExplosion(x, y, z, ExplosionType.Rocket);
  Fx.AddExplosion(x, y, z, ExplosionType.HeliBomb);
  Fx.AddExplosion(x, y, z, ExplosionType.Molotov);
  Fx.AddExplosion(x, y, z, ExplosionType.Heli);
}

async function playCub4Cutscene(): Promise<void> {
  let i: number;
  let csTime: number;

  Streaming.SetAreaVisible(Interior.CoffeeShop);
  Cutscene.DisableShadows();
  World.ClearAreaOfChars(-1174.8, -609.0, 10.4, -116.3, -632.5, 15.3);
  World.SetCarDensityMultiplier(0.0);
  World.SetPedDensityMultiplier(0.0);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'mono16' as unknown as number);

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSumbto');
  Streaming.LoadSpecialCharacter(3, 'floozyb');
  Streaming.LoadSpecialCharacter(4, 'floozyc');
  Streaming.LoadSpecialCharacter(5, 'CSpapa');
  Streaming.LoadSpecialModel(CUTOBJ01, 'ccfan');
  Streaming.LoadSpecialModel(CUTOBJ02, 'espreso');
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

  Cutscene.Load('cub_3');
  Cutscene.SetOffset(-1170.708, -608.327, 10.791);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_umbto = CutsceneObject.Create(SPECIAL02);
  $.cs_umbto.setAnim('CSumbto');
  $.cs_floozyb = CutsceneObject.Create(SPECIAL03);
  $.cs_floozyb.setAnim('floozyb');
  $.cs_floozyc = CutsceneObject.Create(SPECIAL04);
  $.cs_floozyc.setAnim('floozyc');
  $.cs_papa = CutsceneObject.Create(SPECIAL05);
  $.cs_papa.setAnim('CSpapa');
  $.cc_fan1 = CutsceneObject.Create(CUTOBJ01);
  Cutscene.SetAnimToLoop('ccfan');
  $.cc_fan1.setAnim('ccfan');
  $.cs_espreso = CutsceneObject.Create(CUTOBJ02);
  $.cs_espreso.setAnim('espreso');

  World.ClearArea(-1170.9, -603.7, 10.6, 1.0, true);
  $.player1.setCoordinates(-1170.9, -603.7, 10.6);
  $.player1.setHeading(15.3);
  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  csTime = Cutscene.GetTime();
  for (i = 0; i < CUB4_CUTSCENE_LINES.length; i++) {
    while (csTime < CUB4_CUTSCENE_LINES[i].time) {
      await asyncWait(0);
      csTime = Cutscene.GetTime();
    }
    Text.PrintNow(CUB4_CUTSCENE_LINES[i].key, 10000, TextStyle.Middle);
  }
  while (csTime < 69153) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
  }
  Text.ClearPrints();
  while (csTime < 71424) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
  }

  Camera.DoFade(1500, Fade.Out);
  Text.ClearPrints();
  await asyncWait(1000);
  if (!Cutscene.WasSkipped() && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  }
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
  Streaming.SetAreaVisible(Interior.MainMap);
  $.flag_player_in_cafe = 0;
  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);
}

function createUndercoverCubanInCar(car: Car, model: number, seat?: number): Char {
  let ped: Char;

  ped = seat === undefined ? Char.CreateInsideCar(car, PedType.Gang8, model) : Char.CreateAsPassenger(car, PedType.Gang8, model, seat);
  ped.setAsPlayerFriend($.player1, true);
  ped.giveWeapon(WeaponType.Tec9, 30000);
  ped.clearThreatSearch();
  ped.setCantBeDraggedOut(true);
  ped.setNeverTargeted(true);
  return ped;
}

async function playPepeLine(
  slot: MissionAudioSlot,
  audio: string,
  key: string,
  finalMeet: boolean,
  drawSphere: boolean,
  requireCar: boolean
): Promise<void> {
  Audio.LoadMissionAudio(slot, audio as unknown as number);
  while (!Audio.HasMissionAudioLoaded(slot)) {
    await asyncWait(0);
    if (drawSphere && (!requireCar || (!Car.IsDead($.trojan_horse) && $.trojan_horse.isModel(VOODOO) && $.player1.isInCar($.trojan_horse)))) {
      if (!finalMeet) {
        Sphere.Draw(-1037.4, 172.3, 10.0, 3.0);
      } else {
        Sphere.Draw(-1084.1, 70.2, 10.8, 5.0);
      }
    }
  }
  Text.PrintNow(key, 5000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && !Char.IsDead($.cuban_trojan1)) {
    await asyncWait(0);
    if (drawSphere && (!requireCar || (!Car.IsDead($.trojan_horse) && $.trojan_horse.isModel(VOODOO) && $.player1.isInCar($.trojan_horse)))) {
      if (!finalMeet) {
        Sphere.Draw(-1037.4, 172.3, 10.0, 3.0);
      } else {
        Sphere.Draw(-1084.1, 70.2, 10.8, 5.0);
      }
    }
  }
  Audio.ClearMissionAudio(slot);
  Text.ClearThisPrint(key);
}

async function playMeetDialogBeat(slot: MissionAudioSlot, key: string): Promise<void> {
  Text.PrintNow(key, 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && !Char.IsDead($.cuban_trojan1)) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(slot);
  Text.ClearThisPrint(key);
}

function advanceConvoyCar(car: Car, nodes: readonly Vec3[], stage: number, isLead: boolean): number {
  let node: Vec3;

  if (stage >= 4) {
    return stage;
  }
  node = nodes[stage];
  if (!car.locate2D(node.x, node.y, 3.0, 3.0, false)) {
    car.gotoCoordinatesAccurate(node.x, node.y, node.z);
    car.setCruiseSpeed(stage === 3 ? 20.0 : 5.0);
    return stage;
  }
  if (stage === 3) {
    car.setTempAction(isLead ? TempAction.HandbrakeStraight : TempAction.HandbrakeTurnRight, 10000);
    car.setCruiseSpeed(0.0);
    if (isLead) {
      $.parking_place.remove();
      $.parking_place = Blip.AddForCoord(-1181.2, 83.8, 11.3);
      Text.PrintNow('CUB4_32', 5000, TextStyle.Middle);
    }
    return 4;
  }
  return stage + 1;
}

function updateCoverAttacker(ped: Char, x: number, y: number, heading: number): void {
  if (Char.IsDead(ped)) {
    return;
  }
  if (!ped.locateOnFoot2D(x, y, 1.0, 1.0, false)) {
    ped.setStayInSamePlace(false);
    ped.setObjRunToCoord(x, y);
  } else if (ped.isObjectivePassed()) {
    ped.setStayInSamePlace(true);
    ped.setHeading(heading);
  }
}

async function plantBombAtSpot(spot: BombSpotSpec, blip: Blip): Promise<ScriptObject> {
  let dyn: ScriptObject;
  let played: boolean;

  TIMERA = 0;
  played = false;
  while (TIMERA < 2100) {
    await asyncWait(0);
    if (!played) {
      $.player1.setControl(false);
      Game.SetEveryoneIgnorePlayer($.player1, true);
      $.scplayer.setHeading(spot.heading);
      Camera.SetBehindPlayer();
      $.scplayer.setWaitState(WaitState.Bomber, 2000);
      played = true;
    }
  }
  Sound.AddOneOffSound(spot.dynPos.x, spot.dynPos.y, spot.dynPos.z, ScriptSound.SoundImranArmBomb);
  dyn = ScriptObject.Create(dynamite, spot.dynPos.x, spot.dynPos.y, spot.dynPos.z);
  dyn.setCollision(false);
  dyn.setDynamic(false);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  blip.remove();
  return dyn;
}

async function runVoodooPickupAndConvoyMeet(): Promise<void> {
  let i: number;
  let inVoodoo: boolean, pepeInGroup: boolean, finalMeet: boolean;
  let printFlag: boolean, printFlag2: boolean;
  let linePlayed: boolean[];
  let line: PepeDriveLine;

  inVoodoo = false;
  pepeInGroup = true;
  finalMeet = false;
  printFlag = false;
  printFlag2 = false;
  linePlayed = new Array(PEPE_DRIVE_LINES.length).fill(false);

  while (true) {
    await asyncWait(0);

    if (!inVoodoo && $.player1.isInAnyCar()) {
      $.trojan_horse = $.player1.storeCarIsIn();
      if (!Car.IsDead($.trojan_horse)) {
        if ($.trojan_horse.isModel(VOODOO)) {
          Game.ClearThreatForPedType(PedType.Gang2, 1);
          $.meetingplace1_blip.remove();
          $.final_meeting_place_blip.remove();
          if (!Char.IsDead($.cuban_trojan1) && $.player1.locateAnyMeansChar3D($.cuban_trojan1, 8.0, 8.0, 8.0, false)) {
            await playPepeLine(MissionAudioSlot.Slot1, 'CUB4_6', 'CUB4_13', finalMeet, false, false);
            if (!finalMeet) {
              $.meetingplace1_blip = Blip.AddForCoord(-1037.4, 172.3, 10.0);
            } else {
              $.final_meeting_place_blip = Blip.AddForCoord(-1084.1, 70.2, 10.8);
            }
            if (!printFlag2) {
              Text.PrintNow('CUB4_27', 5000, TextStyle.Middle);
              printFlag2 = true;
            }
            inVoodoo = true;
          }
        } else {
          Game.SetThreatForPedType(PedType.Gang2, 1);
          $.trojan_horse.markAsNoLongerNeeded();
        }
      }
    }

    if (inVoodoo && !Car.IsDead($.trojan_horse)) {
      if ($.player1.isInCar($.trojan_horse)) {
        if (!finalMeet) {
          if (!Char.IsDead($.cuban_trojan1) && $.cuban_trojan1.isInPlayersGroup($.player1)) {
            if ($.player1.locateStoppedInCar3D(-1037.4, 172.3, 10.0, 3.0, 3.0, 10.0, true)) {
              $.meetingplace1_blip.remove();
              $.player1.setControl(false);
              Hud.SwitchWidescreen(true);
              World.ClearAreaOfCars(-1072.2, 70.7, 10.2, -1011.2, 200.7, 15.2);
              Camera.SetFixedPosition(-1029.6, 169.7, 13.1, 0.0, 0.0, 0.0);
              Camera.PointAtPoint(-1030.5, 170.0, 12.9, 2);
              if (!Car.IsDead($.trojan_horse2) && !Car.IsDead($.trojan_horse3)) {
                $.trojan_horse2.setDrivingStyle(DrivingMode.PloughThrough);
                $.trojan_horse3.setDrivingStyle(DrivingMode.PloughThrough);
              }
              Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB4_2' as unknown as number);
              Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB4_1' as unknown as number);
              while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
                await asyncWait(0);
              }
              await playMeetDialogBeat(MissionAudioSlot.Slot1, 'CUB4_08');
              await playMeetDialogBeat(MissionAudioSlot.Slot2, 'CUB4_07');
              Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB4_3' as unknown as number);
              Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB4_4' as unknown as number);
              while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
                await asyncWait(0);
              }
              await playMeetDialogBeat(MissionAudioSlot.Slot1, 'CUB4_09');
              if (!Car.IsDead($.trojan_horse2)) {
                $.trojan_horse2.setCruiseSpeed(10.0);
                $.trojan_horse2.gotoCoordinates(-1072.2, 70.7, 11.2);
              }
              await playMeetDialogBeat(MissionAudioSlot.Slot2, 'CUB4_10');
              Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB4_5' as unknown as number);
              Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB4_7' as unknown as number);
              while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
                await asyncWait(0);
              }
              await playMeetDialogBeat(MissionAudioSlot.Slot1, 'CUB4_11');
              if (!Car.IsDead($.trojan_horse3)) {
                $.trojan_horse3.setCruiseSpeed(10.0);
                $.trojan_horse3.gotoCoordinates(-1072.2, 70.7, 11.2);
              }
              await playMeetDialogBeat(MissionAudioSlot.Slot2, 'CUB4_14');
              await asyncWait(3000);
              Camera.RestoreJumpcut();
              $.player1.setControl(true);
              Hud.SwitchWidescreen(false);

              if (!Car.IsDead($.trojan_horse2)) {
                $.trojan_horse2.setCruiseSpeed(0.0);
                $.trojan_horse2.setCoordinates(-1101.2, 70.0, 10.8);
                $.trojan_horse2.setHeading(87.8);
              }
              if (!Car.IsDead($.trojan_horse3)) {
                $.trojan_horse3.setCruiseSpeed(0.0);
                $.trojan_horse3.setCoordinates(-1093.0, 70.6, 10.8);
                $.trojan_horse3.setHeading(90.6);
              }
              $.final_meeting_place_blip = Blip.AddForCoord(-1084.1, 70.2, 10.8);
              Text.PrintNow('CUB4_28', 5000, TextStyle.Middle);
              finalMeet = true;
            }
            printFlag = false;
          }
        } else if ($.player1.locateStoppedInCar3D(-1084.1, 70.2, 10.8, 5.0, 5.0, 10.0, true)) {
          $.final_meeting_place_blip.remove();
          break;
        }
      } else {
        if (!printFlag) {
          await playPepeLine(MissionAudioSlot.Slot1, 'CUB4_5A', 'CUB4_12', finalMeet, false, false);
          printFlag = true;
        }
        $.meetingplace1_blip.remove();
        $.final_meeting_place_blip.remove();
        inVoodoo = false;
      }
    }

    if (TIMERB > 5000) {
      if (Char.IsDead($.cuban_trojan1)) {
        Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
        FAIL('mission_failed');
      }
      if (pepeInGroup && !$.cuban_trojan1.isInPlayersGroup($.player1)) {
        Text.PrintNow('CUB4_24', 5000, TextStyle.Middle);
        $.meetingplace1_blip.remove();
        $.final_meeting_place_blip.remove();
        $.radar_blip_cuban_trojan1 = Blip.AddForChar($.cuban_trojan1);
        pepeInGroup = false;
      } else if (!pepeInGroup && $.player1.locateAnyMeansChar3D($.cuban_trojan1, 8.0, 8.0, 8.0, false)) {
        $.cuban_trojan1.followPlayer($.player1);
        $.radar_blip_cuban_trojan1.remove();
        $.meetingplace1_blip.remove();
        $.final_meeting_place_blip.remove();
        if (!$.player1.isInModel(VOODOO) && !printFlag) {
          await playPepeLine(MissionAudioSlot.Slot1, 'CUB4_5A', 'CUB4_12', finalMeet, false, false);
          printFlag = true;
        } else if ($.player1.isInModel(VOODOO)) {
          await playPepeLine(MissionAudioSlot.Slot1, 'CUB4_6', 'CUB4_13', finalMeet, false, false);
        }
        if (
          !Char.IsDead($.cuban_trojan1) &&
          $.cuban_trojan1.isInPlayersGroup($.player1) &&
          !Car.IsDead($.trojan_horse) &&
          $.trojan_horse.isModel(VOODOO) &&
          $.player1.isInCar($.trojan_horse)
        ) {
          if (!finalMeet) {
            $.meetingplace1_blip = Blip.AddForCoord(-1037.4, 172.3, 10.0);
          } else {
            $.final_meeting_place_blip = Blip.AddForCoord(-1084.1, 70.2, 10.8);
          }
        }
        pepeInGroup = true;
      }
      printFlag = false;
    }

    if (
      TIMERA > 5000 &&
      !Char.IsDead($.cuban_trojan1) &&
      $.cuban_trojan1.isInPlayersGroup($.player1) &&
      $.player1.locateAnyMeansChar3D($.cuban_trojan1, 8.0, 8.0, 8.0, false)
    ) {
      for (i = 0; i < PEPE_DRIVE_LINES.length; i++) {
        if (!linePlayed[i]) {
          line = PEPE_DRIVE_LINES[i];
          if (
            (!line.area || $.player1.isInArea2D(line.area.minX, line.area.minY, line.area.maxX, line.area.maxY, false)) &&
            (!line.minTimerA || TIMERA > line.minTimerA) &&
            (!line.requireCar || $.player1.isInAnyCar())
          ) {
            await playPepeLine(MissionAudioSlot.Slot1, line.audio, line.key, finalMeet, true, Boolean(line.requireCar));
            linePlayed[i] = true;
          }
        }
      }
    }

    if ($.player1.isShootingInArea(-1208.7, 42.5, -1077.4, 126.0, false)) {
      if (!Char.IsDead($.haitian_doorman)) $.haitian_doorman.setObjRunToCoord(-1170.9, 87.6);
      Text.PrintNow('CUB4_04', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (
      Char.IsDead($.cuban_trojan2) ||
      Char.IsDead($.cuban_trojan3) ||
      Char.IsDead($.cuban_trojan4) ||
      Char.IsDead($.cuban_trojan5) ||
      Car.IsDead($.trojan_horse2) ||
      Car.IsDead($.trojan_horse3)
    ) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (Char.IsDead($.haitian_doorman)) {
      Text.PrintNow('CUB4_04', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }
}

async function runGateAndParking(): Promise<void> {
  let doorFlag: number, car2Node: number, car3Node: number, walkEng: number;
  let engineersCreated: boolean, wavingDone: boolean, waivingEng: boolean, startedTimerB: boolean;

  Text.PrintNow('CUB4_03', 5000, TextStyle.Middle);
  if (!Car.IsDead($.trojan_horse2)) {
    $.trojan_horse2.gotoCoordinatesAccurate(-1108.8, 69.8, 10.8);
    $.trojan_horse2.setCruiseSpeed(2.0);
  }

  while (true) {
    await asyncWait(0);
    if (Car.IsDead($.trojan_horse2) || Char.IsDead($.cuban_trojan1) || Car.IsDead($.trojan_horse3)) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (!Car.IsDead($.trojan_horse) && !$.player1.isInCar($.trojan_horse)) {
      Text.PrintNow('CUB4_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if ($.player1.isShootingInArea(-1208.7, 42.5, -1077.4, 126.0, false)) {
      if (!Char.IsDead($.haitian_sniper)) $.haitian_sniper.setObjKillPlayerAnyMeans($.player1);
      if (!Char.IsDead($.haitian_doorman)) $.haitian_doorman.setObjRunToCoord(-1170.9, 87.6);
      Text.PrintNow('CUB4_09', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (Char.IsDead($.haitian_doorman)) {
      Text.PrintNow('CUB4_09', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if ($.trojan_horse2.locate2D(-1108.8, 69.8, 3.0, 3.0, false)) {
      break;
    }
  }

  doorFlag = 0;
  while (doorFlag < 2) {
    await asyncWait(0);
    if (Char.IsDead($.haitian_doorman)) {
      Text.PrintNow('CUB4_09', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (doorFlag === 0) {
      if (!$.haitian_doorman.locateOnFoot2D(-1115.6, 71.6, 2.0, 2.0, false)) {
        $.haitian_doorman.setStayInSamePlace(false);
        $.haitian_doorman.setObjGotoCoordOnFoot(-1115.6, 71.6);
      } else if ($.haitian_doorman.isObjectivePassed()) {
        $.haitian_doorman.setStayInSamePlace(true);
        $.haitian_doorman.setHeading(261.1);
        $.haitian_doorman.setWaitState(WaitState.PlayAnimTaxi, 1000);
        Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB4_8' as unknown as number);
        while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
          await asyncWait(0);
        }
        Text.PrintNow('CUB4_15', 4000, TextStyle.Middle);
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
        while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && !Char.IsDead($.haitian_doorman)) {
          await asyncWait(0);
        }
        Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
        Text.ClearThisPrint('CUB4_15');
        doorFlag = 1;
      }
    } else if (doorFlag === 1) {
      if (!$.haitian_doorman.locateOnFoot2D(-1116.8, 74.3, 2.0, 2.0, false)) {
        $.haitian_doorman.setStayInSamePlace(false);
        $.haitian_doorman.setObjGotoCoordOnFoot(-1116.8, 74.3);
      } else if ($.haitian_doorman.isObjectivePassed()) {
        $.haitian_doorman.setStayInSamePlace(true);
        $.haitian_doorman.setHeading(234.8);
        Sound.AddOneOffSound(-1114.64, 72.85, 11.13, ScriptSound.SoundPoliceCellDoorClunk);
        $.gate_slide_loop = Sound.AddContinuous(-1114.64, 72.85, 11.13, ScriptSound.SoundPoliceCellDoorSlidingLoop);
        while (!$.haitian_gate.slide(-1114.5, 73.0, 10.1, 0.1, 0.1, 0.0, false)) {
          await asyncWait(0);
        }
        $.gate_slide_loop.remove();
        doorFlag = 2;
      }
    }

    if ($.player1.isShootingInArea(-1208.7, 42.5, -1077.4, 126.0, false)) {
      if (!Char.IsDead($.haitian_sniper)) $.haitian_sniper.setObjKillPlayerAnyMeans($.player1);
      if (!Char.IsDead($.haitian_doorman)) $.haitian_doorman.setObjRunToCoord(-1170.9, 87.6);
      Text.PrintNow('CUB4_09', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (!Car.IsDead($.trojan_horse) && !$.player1.isInCar($.trojan_horse)) {
      Text.PrintNow('CUB4_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (
      Char.IsDead($.cuban_trojan1) ||
      Char.IsDead($.cuban_trojan2) ||
      Char.IsDead($.cuban_trojan3) ||
      Char.IsDead($.cuban_trojan4) ||
      Char.IsDead($.cuban_trojan5) ||
      Car.IsDead($.trojan_horse3)
    ) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }

  $.trojan_horse2.gotoCoordinatesAccurate(-1126.1, 70.5, 10.8);
  $.trojan_horse3.gotoCoordinatesAccurate(-1126.1, 70.5, 10.8);

  car2Node = 0;
  car3Node = 0;
  walkEng = 0;
  engineersCreated = false;
  wavingDone = false;
  waivingEng = false;
  startedTimerB = false;

  while (true) {
    await asyncWait(0);
    if (
      Char.IsDead($.cuban_trojan1) ||
      Char.IsDead($.cuban_trojan2) ||
      Char.IsDead($.cuban_trojan3) ||
      Char.IsDead($.cuban_trojan4) ||
      Char.IsDead($.cuban_trojan5) ||
      Car.IsDead($.trojan_horse2) ||
      Car.IsDead($.trojan_horse3)
    ) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if (!engineersCreated && $.trojan_horse2.locate2D(-1126.1, 70.5, 3.0, 3.0, false)) {
      $.haitian_engineer3 = Char.Create(PedType.Gang2, HNa, -1143.4, 84.5, 11.1);
      $.haitian_engineer3.setHeading(190.2);
      $.haitian_engineer3.giveWeapon(WeaponType.Tec9, 30000);
      $.haitian_engineer3.clearThreatSearch();
      $.haitian_engineer3.setPersonality(PedStat.ToughGuy);
      $.haitian_engineer3.setHeedThreats(true);

      $.haitian_engineer4 = Char.Create(PedType.Gang2, HNa, -1143.4, 83.3, 11.1);
      $.haitian_engineer4.setHeading(190.2);
      $.haitian_engineer4.giveWeapon(WeaponType.Tec9, 30000);
      $.haitian_engineer4.clearThreatSearch();
      $.haitian_engineer4.setPersonality(PedStat.ToughGuy);
      $.haitian_engineer4.setHeedThreats(true);

      $.hait_defender1 = Char.Create(PedType.Gang2, HNa, -1168.2, 106.7, 10.1);
      $.hait_defender1.setHeading(271.4);
      $.hait_defender1.giveWeapon(WeaponType.Tec9, 30000);
      $.hait_defender1.clearThreatSearch();
      $.hait_defender1.setPersonality(PedStat.ToughGuy);
      $.hait_defender1.setHeedThreats(true);

      $.hait_defender2 = Char.Create(PedType.Gang2, HNa, -1166.0, 107.1, 10.1);
      $.hait_defender2.setHeading(92.5);
      $.hait_defender2.giveWeapon(WeaponType.Tec9, 30000);
      $.hait_defender2.clearThreatSearch();
      $.hait_defender2.setPersonality(PedStat.ToughGuy);
      $.hait_defender2.setHeedThreats(true);
      Game.SetCharsChatting($.hait_defender1, $.hait_defender2, 100000);
      engineersCreated = true;
    }

    if (engineersCreated && !Char.IsDead($.haitian_engineer3) && !Char.IsDead($.haitian_engineer4)) {
      if (walkEng === 0 && $.trojan_horse2.isInArea2D(-1135.2, 73.2, -1130.8, 67.9, false)) {
        $.haitian_engineer3.setObjGotoCoordOnFoot(-1141.5, 73.5);
        $.haitian_engineer4.setObjGotoCoordOnFoot(-1141.5, 64.3);
        walkEng = 1;
      }
      if ($.haitian_engineer3.locateAnyMeans2D(-1141.5, 73.5, 2.0, 2.0, false)) {
        if (!startedTimerB) {
          TIMERB = 0;
          startedTimerB = true;
        }
        if (!waivingEng && $.player1.isInArea2D(-1135.2, 68.2, -1140.8, 73.9, false)) {
          $.haitian_engineer3.setWaitState(WaitState.PlayAnimTaxi, 800);
          TIMERB = 0;
          waivingEng = true;
        }
        if (TIMERB > 5000) {
          waivingEng = true;
        }
        if (waivingEng && walkEng === 1 && TIMERB > 800) {
          $.haitian_engineer3.setObjGotoCoordOnFoot(-1141.5, 61.9);
          walkEng = 2;
        }
      }
    }

    if (!wavingDone && !Car.IsDead($.trojan_horse) && !Char.IsDead($.haitian_doorman)) {
      if ($.trojan_horse.locate2D(-1114.6, 70.5, 5.0, 5.0, false)) {
        $.haitian_doorman.setWaitState(WaitState.PlayAnimTaxi, 800);
        wavingDone = true;
      }
    }

    if (!wavingDone && $.player1.isShootingInArea(-1208.7, 42.5, -1077.4, 126.0, false)) {
      if (!Char.IsDead($.haitian_sniper)) $.haitian_sniper.setObjKillPlayerAnyMeans($.player1);
      if (!Char.IsDead($.haitian_doorman)) $.haitian_doorman.setObjRunToCoord(-1170.9, 87.6);
    }

    car2Node = advanceConvoyCar($.trojan_horse2, CONVOY_NODES_CAR2, car2Node, true);
    car3Node = advanceConvoyCar($.trojan_horse3, CONVOY_NODES_CAR3, car3Node, false);

    if (
      (car2Node === 4 && $.trojan_horse.locate3D(-1181.2, 83.8, 11.3, 5.0, 5.0, 5.0, true)) ||
      (!Car.IsDead($.trojan_horse) && $.player1.isInArea2D(-1158.0, 61.1, -1199.6, 109.2, false) && !$.player1.isInCar($.trojan_horse))
    ) {
      break;
    }
  }
}

function spawnFactoryDefender(spec: FactoryDefenderSpec): Char {
  let ped: Char;

  ped = Char.Create(PedType.Gang2, HNa, spec.spawn.x, spec.spawn.y, spec.spawn.z);
  ped.setHeading(spec.heading);
  ped.giveWeapon(WeaponType.Tec9, 30000);
  ped.clearThreatSearch();
  ped.setPersonality(PedStat.ToughGuy);
  ped.setThreatSearch(128);
  ped.setThreatSearch(1);
  ped.setThreatSearch(64);
  ped.setHeedThreats(true);
  ped.setStayInSamePlace(true);
  return ped;
}

async function runBombPlantingAndEscape(): Promise<void> {
  let i: number;
  let bombsPlanted: number;
  let bombSet: boolean[];
  let timerShown: boolean;
  let dynObjects: ScriptObject[];
  let blips: Blip[];

  $.parking_place.remove();
  $.scplayer = $.player1.getChar();
  blips = BOMB_SPOTS.map((s) => Blip.AddForCoord(s.triggerPos.x, s.triggerPos.y, s.triggerPos.z));
  $.bombplace1 = blips[0];
  $.bombplace2 = blips[1];
  $.bombplace3 = blips[2];

  if (!Char.IsDead($.cuban_trojan1)) {
    $.cuban_trojan1.setThreatSearch(256);
    $.cuban_trojan1.setThreatSearch(64);
    $.cuban_trojan1.setOnlyDamagedByPlayer(false);
  }
  if (!Char.IsDead($.haitian_engineer3)) {
    $.haitian_engineer3.setThreatSearch(128);
    $.haitian_engineer3.setThreatSearch(1);
    $.haitian_engineer3.setThreatSearch(64);
    $.haitian_engineer3.setHeading(4.7);
    $.haitian_engineer3.setObjKillPlayerAnyMeans($.player1);
  }
  if (!Char.IsDead($.haitian_engineer4)) {
    $.haitian_engineer4.setThreatSearch(128);
    $.haitian_engineer4.setThreatSearch(1);
    $.haitian_engineer4.setThreatSearch(64);
    $.haitian_engineer4.setHeading(4.7);
    $.haitian_engineer4.setObjKillPlayerAnyMeans($.player1);
  }
  if (!Char.IsDead($.hait_defender1)) {
    $.hait_defender1.setThreatSearch(128);
    $.hait_defender1.setThreatSearch(1);
    $.hait_defender1.setThreatSearch(64);
    if (!Char.IsDead($.hait_defender2)) {
      Game.SetCharsChatting($.hait_defender1, $.hait_defender2, 100000);
    }
  }
  if (!Char.IsDead($.hait_defender2)) {
    $.hait_defender2.setThreatSearch(128);
    $.hait_defender2.setThreatSearch(1);
    $.hait_defender2.setThreatSearch(64);
  }
  if (!Char.IsDead($.haitian_doorman)) {
    $.haitian_doorman.setThreatSearch(128);
    $.haitian_doorman.setThreatSearch(1);
    $.haitian_doorman.setThreatSearch(64);
    $.haitian_doorman.setHeading(109.6);
    $.haitian_doorman.setStayInSamePlace(true);
  }

  $.haitian_doorman2 = spawnFactoryDefender(FACTORY_DEFENDER_SPECS[0]);
  $.hait_defender3 = spawnFactoryDefender(FACTORY_DEFENDER_SPECS[1]);
  $.hait_defender4 = spawnFactoryDefender(FACTORY_DEFENDER_SPECS[2]);
  $.hait_defender5 = spawnFactoryDefender(FACTORY_DEFENDER_SPECS[3]);
  $.random_haitian1 = spawnFactoryDefender(FACTORY_DEFENDER_SPECS[4]);
  $.random_haitian2 = spawnFactoryDefender(FACTORY_DEFENDER_SPECS[5]);
  $.random_haitian3 = spawnFactoryDefender(FACTORY_DEFENDER_SPECS[6]);

  if (!Car.IsDead($.trojan_horse2)) $.trojan_horse2.setOnlyDamagedByPlayer(true);
  if (!Car.IsDead($.trojan_horse3)) $.trojan_horse3.setOnlyDamagedByPlayer(true);
  Game.SetThreatForPedType(PedType.Gang2, 1);
  Game.SetThreatForPedType(PedType.Gang2, 16384);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB4_9' as unknown as number);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }
  Text.PrintNow('CUB4_16', 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Text.ClearThisPrint('CUB4_16');

  while (!$.haitian_gate.slide(-1114.5, 67.0, 10.1, 10.0, 10.0, 0.0, false)) {
    await asyncWait(0);
  }

  if (!Car.IsDead($.trojan_horse2)) {
    $.trojan_horse2.lockDoors(CarLock.Unlocked);
    $.trojan_horse2.setOnlyDamagedByPlayer(false);
    for (i = 0; i < 2; i++) {
      const ped = i === 0 ? $.cuban_trojan2 : $.cuban_trojan3;
      if (!Char.IsDead(ped)) {
        ped.setPersonality(PedStat.ToughGuy);
        ped.setObjLeaveCar($.trojan_horse2);
        ped.setThreatSearch(256);
        ped.setThreatSearch(64);
        ped.setThreatSearch(65536);
        ped.setObjRunToCoord(i === 0 ? -1184.6 : -1184.9, i === 0 ? 92.3 : 100.2);
      }
    }
  }
  if (!Car.IsDead($.trojan_horse3)) {
    $.trojan_horse3.lockDoors(CarLock.Unlocked);
    $.trojan_horse3.setOnlyDamagedByPlayer(false);
    for (i = 0; i < 2; i++) {
      const ped = i === 0 ? $.cuban_trojan4 : $.cuban_trojan5;
      if (!Char.IsDead(ped)) {
        ped.setPersonality(PedStat.ToughGuy);
        ped.setObjLeaveCar($.trojan_horse3);
        ped.setThreatSearch(256);
        ped.setThreatSearch(64);
        ped.setThreatSearch(65536);
        ped.setObjRunToCoord(i === 0 ? -1157.7 : -1157.5, i === 0 ? 73.5 : 69.5);
      }
    }
  }

  Text.PrintNow('CUB4_29', 5000, TextStyle.Middle);
  Text.Print('CUB4_02', 5000, TextStyle.Middle);
  Text.Print('CUB4_30', 5000, TextStyle.Middle);

  bombsPlanted = 0;
  bombSet = [false, false, false];
  timerShown = false;
  dynObjects = [];

  while (true) {
    await asyncWait(0);

    if (bombsPlanted < 3) {
      for (i = 0; i < BOMB_SPOTS.length; i++) {
        if (
          !bombSet[i] &&
          $.player1.locateStoppedOnFoot3D(
            BOMB_SPOTS[i].triggerPos.x,
            BOMB_SPOTS[i].triggerPos.y,
            BOMB_SPOTS[i].triggerPos.z,
            1.0,
            1.0,
            2.0,
            true
          )
        ) {
          dynObjects.push(await plantBombAtSpot(BOMB_SPOTS[i], blips[i]));
          bombSet[i] = true;
          bombsPlanted += 1;
        }
      }
      if (bombsPlanted === 1 && !timerShown) {
        Hud.DisplayTimer($.$id.bomb_timer, TimerDirection.Down);
        timerShown = true;
      }
      if (bombsPlanted === 3) {
        Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB4_10' as unknown as number);
        while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
          await asyncWait(0);
        }
        Text.PrintNow('CUB4_17', 5000, TextStyle.Middle);
        Text.Print('CUB4_31', 5000, TextStyle.Middle);
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
        while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
          await asyncWait(0);
        }
        Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
        Text.ClearThisPrint('CUB4_17');
        if (!Char.IsDead($.cuban_trojan2)) {
          $.cuban_trojan2.setStayInSamePlace(false);
          $.cuban_trojan2.followPlayer($.player1);
        }
        if (!Char.IsDead($.cuban_trojan3)) {
          $.cuban_trojan3.setStayInSamePlace(false);
          $.cuban_trojan3.followPlayer($.player1);
        }
        if (!Char.IsDead($.cuban_trojan4)) {
          $.cuban_trojan4.setStayInSamePlace(false);
          $.cuban_trojan4.followPlayer($.player1);
        }
        if (!Char.IsDead($.cuban_trojan5)) {
          $.cuban_trojan5.setStayInSamePlace(false);
          $.cuban_trojan5.followPlayer($.player1);
        }
      } else {
        updateCoverAttacker($.cuban_trojan2, -1184.6, 92.3, 256.8);
        updateCoverAttacker($.cuban_trojan3, -1184.9, 100.2, 257.4);
        updateCoverAttacker($.cuban_trojan4, -1157.7, 73.5, 256.8);
        updateCoverAttacker($.cuban_trojan5, -1157.5, 69.5, 257.4);
      }
    } else if (!$.player1.isInArea2D(-1077.4, 125.9, -1200.0, 47.9, false)) {
      break;
    }

    if (timerShown && $.bomb_timer === 0) {
      Text.PrintNow('CUB4_06', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (bombsPlanted < 3 && !$.player1.isInArea2D(-1111.6, 125.9, -1200.0, 47.9, false)) {
      Text.PrintNow('CUB4_06', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }

  for (i = 0; i < dynObjects.length; i++) {
    if (i === 0) $.dynamite1 = dynObjects[i];
    if (i === 1) $.dynamite2 = dynObjects[i];
    if (i === 2) $.dynamite3 = dynObjects[i];
  }
}

async function runFactoryDemolitionCutscene(): Promise<void> {
  let i: number;
  let panicCoords: readonly [number, number][];
  let ped: Char;
  let playerPos: Vec3;

  World.ClearArea(-1191.1, 84.8, 11.1, 50.0, true);
  Hud.ClearTimer($.$id.bomb_timer);
  if (!Char.IsDead($.haitian_engineer3)) $.haitian_engineer3.markAsNoLongerNeeded();
  if (!Char.IsDead($.haitian_engineer4)) $.haitian_engineer4.markAsNoLongerNeeded();
  if (!Char.IsDead($.hait_defender1)) $.hait_defender1.markAsNoLongerNeeded();
  if (!Char.IsDead($.hait_defender2)) $.hait_defender2.markAsNoLongerNeeded();
  if (!Char.IsDead($.random_haitian1)) $.random_haitian1.markAsNoLongerNeeded();
  if (!Char.IsDead($.random_haitian2)) $.random_haitian2.markAsNoLongerNeeded();
  if (!Char.IsDead($.random_haitian3)) $.random_haitian3.markAsNoLongerNeeded();
  if (!Car.IsDead($.trojan_horse2)) $.trojan_horse2.markAsNoLongerNeeded();

  $.haitian_engineer3 = Char.Create(PedType.Gang2, HNa, -1180.2, 81.2, 10.1);
  $.haitian_engineer3.setHeading(25.0);
  $.haitian_engineer3.setWaitState(WaitState.UseAtm, 999999);

  panicCoords = [
    [-1197.1, 70.3],
    [-1197.4, 74.9],
    [-1189.8, 81.2],
    [-1189.0, 83.6],
    [-1190.5, 68.5],
  ];
  for (i = 0; i < panicCoords.length; i++) {
    ped = Char.Create(PedType.Gang2, HNa, panicCoords[i][0], panicCoords[i][1], 10.1);
    ped.setAnimGroup(AnimGroup.PanicChunky);
    ped.setObjRunToCoord(-1169.6, 109.2);
  }
  $.trojan_horse2 = Car.Create(VOODOO, -1166.2, 85.1, 9.8);
  $.trojan_horse2.setHeading(112.8);

  await asyncWait(1000);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.player1.setVisible(false);
  Camera.SetFixedPosition(-1198.59, 75.79, 13.74, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1184.6, 74.4, 15.3, 2);
  await asyncWait(2000);

  addQuadExplosion(-1182.8, 76.7, 10.1);
  addQuadExplosion(-1175.8, 70.6, 16.9);
  Camera.Shake(900);
  await asyncWait(1000);

  Camera.SetFixedPosition(-1196.61, 68.74, 18.19, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1187.74, 83.15, 14.59, 2);
  await asyncWait(500);
  addQuadExplosion(-1182.8, 76.7, 10.1);
  addQuadExplosion(-1196.4, 101.8, 10.1);
  Camera.Shake(900);
  await asyncWait(1000);

  addQuadExplosion(-1182.8, 76.7, 10.1);
  addQuadExplosion(-1196.4, 101.8, 10.1);
  addQuadExplosion(-1181.4, 76.8, 17.3);
  addQuadExplosion(-1187.69, 102.0, 17.2);
  Camera.Shake(900);
  await asyncWait(1000);

  addQuadExplosion(-1182.8, 76.7, 10.1);
  addQuadExplosion(-1196.4, 101.8, 10.1);
  addQuadExplosion(-1181.4, 76.8, 17.3);
  Camera.Shake(300);
  await asyncWait(300);
  addQuadExplosion(-1187.69, 102.0, 17.2);
  addQuadExplosion(-1198.1, 103.2, 17.1);
  addQuadExplosion(-1198.1, 103.2, 10.1);
  Camera.Shake(900);
  await asyncWait(1000);

  addQuadExplosion(-1182.8, 76.7, 10.1);
  addQuadExplosion(-1196.4, 101.8, 10.1);
  addQuadExplosion(-1181.4, 76.8, 17.3);
  Camera.Shake(200);
  await asyncWait(200);
  addQuadExplosion(-1187.69, 102.0, 17.2);
  addQuadExplosion(-1198.1, 103.2, 17.1);
  addQuadExplosion(-1198.1, 103.2, 10.1);
  Camera.Shake(100);
  await asyncWait(100);
  addQuadExplosion(-1189.7, 83.6, 17.1);
  addQuadExplosion(-1189.7, 83.6, 10.1);
  Camera.Shake(1400);
  await asyncWait(1500);

  addQuadExplosion(-1182.8, 76.7, 10.1);
  addQuadExplosion(-1196.4, 101.8, 10.1);
  Camera.Shake(400);
  await asyncWait(400);
  addQuadExplosion(-1181.4, 76.8, 17.3);
  addQuadExplosion(-1187.69, 102.0, 17.2);
  addQuadExplosion(-1198.1, 103.2, 17.1);
  addQuadExplosion(-1198.1, 103.2, 10.1);
  Camera.Shake(300);
  await asyncWait(300);
  addQuadExplosion(-1189.7, 83.6, 17.1);
  addQuadExplosion(-1189.7, 83.6, 10.1);
  Camera.Shake(1400);
  await asyncWait(1500);

  addQuadExplosion(-1182.8, 76.7, 10.1);
  addQuadExplosion(-1196.4, 101.8, 10.1);
  Camera.Shake(200);
  await asyncWait(200);
  addQuadExplosion(-1181.4, 76.8, 17.3);
  addQuadExplosion(-1187.69, 102.0, 17.2);
  addQuadExplosion(-1198.1, 103.2, 17.1);
  addQuadExplosion(-1198.1, 103.2, 10.1);
  Camera.Shake(100);
  await asyncWait(100);
  addQuadExplosion(-1189.7, 83.6, 17.1);
  addQuadExplosion(-1189.7, 83.6, 10.1);
  Camera.Shake(900);
  await asyncWait(1000);

  Camera.SetFixedPosition(-1159.03, 108.49, 15.35, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1180.11, 90.65, 16.05, 2);
  addQuadExplosion(-1182.8, 76.7, 10.1);
  addQuadExplosion(-1196.4, 101.8, 10.1);
  addQuadExplosion(-1181.4, 76.8, 17.3);
  for (i = 0; i < 5; i++) {
    Fx.AddMovingParticleEffect(ParticleObject.DarkSmoke, -1184.97, 96.72, 11.13, 16.0, 0.0, 0.1, 5.0, 0, 0, 0, 11000);
  }
  Camera.Shake(600);
  await asyncWait(600);
  addQuadExplosion(-1187.69, 102.0, 17.2);
  addQuadExplosion(-1198.1, 103.2, 17.1);
  addQuadExplosion(-1198.1, 103.2, 10.1);
  addQuadExplosion(-1189.7, 83.6, 17.1);
  addQuadExplosion(-1189.7, 83.6, 10.1);
  Camera.Shake(200);
  await asyncWait(200);
  addQuadExplosion(-1197.0, 89.5, 17.1);
  addQuadExplosion(-1197.0, 89.5, 10.1);
  addQuadExplosion(-1196.61, 68.74, 18.19);
  Camera.Shake(1000);
  await asyncWait(1000);

  addQuadExplosion(-1171.06, 68.74, 20.34);
  addQuadExplosion(-1171.06, 74.74, 20.34);
  Camera.Shake(100);
  await asyncWait(100);
  addQuadExplosion(-1171.06, 79.74, 20.34);
  addQuadExplosion(-1171.06, 85.74, 20.34);
  Camera.Shake(100);
  await asyncWait(100);
  addQuadExplosion(-1171.06, 90.74, 20.34);
  addQuadExplosion(-1171.06, 96.74, 20.34);
  Camera.Shake(100);
  await asyncWait(100);
  addQuadExplosion(-1171.06, 103.74, 20.34);
  addQuadExplosion(-1179.06, 105.74, 20.34);
  Camera.Shake(100);
  await asyncWait(100);
  addQuadExplosion(-1188.06, 105.74, 20.34);

  if (!Car.IsDead($.trojan_horse2) && !$.player1.isInCar($.trojan_horse2)) {
    $.trojan_horse2.setCanBeDamaged(true);
    $.trojan_horse2.explode();
  }
  if (!Car.IsDead($.trojan_horse3) && !$.player1.isInCar($.trojan_horse3)) {
    $.trojan_horse3.setCanBeDamaged(true);
    $.trojan_horse3.explode();
  }

  Camera.SetFadingColor(255, 255, 255);
  Camera.DoFade(400, Fade.Out);
  Fx.AddExplosion(-1159.03, 108.49, 10.35, ExplosionType.Heli);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  if (!$.player1.isDead()) {
    World.SwapNearestBuildingModel(-1165.346, 85.534, 17.783, 80.0, build1, buildblown);
    World.SwapNearestBuildingModel(-1165.346, 85.534, 17.783, 80.0, hdrugfactoryint, hdrugfactorypol);
    World.SwapNearestBuildingModel(-1165.346, 85.534, 17.783, 80.0, LODLD1, lodldblown);
  }
  $.dynamite1.delete();
  $.dynamite2.delete();
  $.dynamite3.delete();
  $.bomb_timer = 0;
  Fx.AddExplosion(-1159.03, 108.49, 10.35, ExplosionType.Heli);
  Camera.DoFade(1600, Fade.In);
  await asyncWait(5000);
  playerPos = $.player1.getCoordinates();
  Streaming.LoadScene(playerPos.x, playerPos.y, playerPos.z);
}

export default async function () {
  await runMission(
    {
      name: 'CUB_4',
      textTable: 'CUBAN4',
      passedKey: 'CUB_4',
      reward: 10000,
      dropoff: { x: -1173.5, y: -599.6, z: 10.2, heading: 277.1 },
    },
    async () => {
      Text.ClearThisPrint('M_FAIL');
      $.bomb_timer = 46000;

      await playCub4Cutscene();
      Camera.SetFadingColor(0, 0, 0);
      await asyncWait(500);
      Camera.SetBehindPlayer();
      $.player1.setMood(PlayerMood.PissedOff, 60000);
      Game.SetThreatForPedType(PedType.Gang2, 1);

      await loadModels(...MISSION_MODELS);
      while (!$.haitian_gate.slide(-1114.5, 67.0, 10.1, 10.0, 10.0, 0.0, false)) {
        await asyncWait(0);
      }

      $.testy_car = Car.Create(VOODOO, -1071.3, -608.4, 9.7);
      $.cuban_trojan1 = Char.Create(PedType.Gang8, CBb, -1170.0, -607.0, 10.6);
      $.cuban_trojan1.setAsPlayerFriend($.player1, true);
      $.cuban_trojan1.giveWeapon(WeaponType.Tec9, 30000);
      $.cuban_trojan1.clearThreatSearch();
      $.cuban_trojan1.setOnlyDamagedByPlayer(true);
      $.cuban_trojan1.setCantBeDraggedOut(true);
      $.cuban_trojan1.setPersonality(PedStat.ToughGuy);
      $.cuban_trojan1.setHeedThreats(true);
      $.cuban_trojan1.setRunning(true);
      $.cuban_trojan1.setNeverTargeted(true);
      Camera.DoFade(1500, Fade.In);

      $.haitian_doorman = Char.Create(PedType.Gang2, HNa, -1116.8, 74.3, 10.1);
      $.haitian_doorman.setHeading(234.8);
      $.haitian_doorman.giveWeapon(WeaponType.Tec9, 30000);
      $.haitian_doorman.clearThreatSearch();
      $.haitian_doorman.setPersonality(PedStat.ToughGuy);
      $.haitian_doorman.setHeedThreats(true);
      $.haitian_doorman.setStayInSamePlace(true);

      $.haitian_sniper = Char.Create(PedType.Gang2, HNb, -1179.4, 71.2, 23.9);
      $.haitian_sniper.setHeading(270.0);
      $.haitian_sniper.giveWeapon(WeaponType.Sniper, 30000);
      $.haitian_sniper.clearThreatSearch();
      $.haitian_sniper.setPersonality(PedStat.ToughGuy);
      $.haitian_sniper.setHeedThreats(true);
      $.haitian_sniper.setStayInSamePlace(true);

      $.trojan_horse2 = Car.Create(VOODOO, -1044.5, 172.7, 9.8);
      $.trojan_horse2.setHeading(180.8);
      $.trojan_horse2.setOnlyDamagedByPlayer(true);
      $.trojan_horse2.setCruiseSpeed(0.0);
      $.trojan_horse2.lockDoors(CarLock.Locked);
      $.trojan_horse2.setDrivingStyle(2);
      $.cuban_trojan2 = createUndercoverCubanInCar($.trojan_horse2, CBb);
      $.cuban_trojan3 = createUndercoverCubanInCar($.trojan_horse2, CBa, 0);

      $.trojan_horse3 = Car.Create(VOODOO, -1040.4, 173.4, 9.9);
      $.trojan_horse3.setHeading(177.1);
      $.trojan_horse3.setOnlyDamagedByPlayer(true);
      $.trojan_horse3.setCruiseSpeed(0.0);
      $.trojan_horse3.lockDoors(CarLock.Locked);
      $.trojan_horse3.setDrivingStyle(2);
      $.cuban_trojan4 = createUndercoverCubanInCar($.trojan_horse3, CBa);
      $.cuban_trojan5 = createUndercoverCubanInCar($.trojan_horse3, CBa, 0);

      $.trojan_horse2.markAsConvoyCar(true);
      $.trojan_horse2.setStraightLineDistance(255);
      $.trojan_horse3.markAsConvoyCar(true);
      $.trojan_horse3.setStraightLineDistance(255);
      $.cuban_trojan1.followPlayer($.player1);

      TIMERA = 0;
      TIMERB = 0;
      Text.PrintNow('CUB4_26', 5000, TextStyle.Middle);

      await runVoodooPickupAndConvoyMeet();
      await runGateAndParking();
      await runBombPlantingAndEscape();
      await runFactoryDemolitionCutscene();

      Text.ClearPrints();
      while (!$.haitian_gate.slide(-1114.5, 73.0, 10.1, 10.0, 10.0, 0.0, false)) {
        await asyncWait(0);
      }
      $.cuban_contact_blip.remove();
      Zone.SetPedInfo('GHETTO1', 1, 13, 0, 100, 0, 0, 0, 0, 0, 0, 0, 20);
      Zone.SetPedInfo('GHETTO1', 0, 10, 0, 100, 0, 0, 0, 0, 0, 0, 0, 10);
      Zone.SetCarInfo('GHETTO1', 1, 12, 0, 100, 0, 0, 0, 0, 0, 0, 0, 10);
      Zone.SetCarInfo('GHETTO1', 0, 10, 0, 100, 0, 0, 0, 0, 0, 0, 0, 10);
      Zone.SetPedInfo('GHETTO2', 1, 13, 100, 0, 0, 0, 0, 0, 0, 0, 0, 20);
      Zone.SetPedInfo('GHETTO2', 0, 10, 100, 0, 0, 0, 0, 0, 0, 0, 0, 10);
      Zone.SetCarInfo('GHETTO2', 1, 12, 100, 0, 0, 0, 0, 0, 0, 0, 0, 10);
      Zone.SetCarInfo('GHETTO2', 0, 10, 100, 0, 0, 0, 0, 0, 0, 0, 0, 10);
      Game.ClearThreatForPedType(PedType.Gang2, 128);
      Game.ClearThreatForPedType(PedType.Gang1, 256);
      if ($.bomb_timer === 0) {
        $.haitbase_pickup = Pickup.CreateWithAmmo(minigun, PickupType.OnStreetSlow, 100, -1184.17, 102.62, 17.5);
        $.bomb_timer = 1;
      }
      $.flag_cuban_mission4_passed = 1;
    },
    () => {
      $.player1.setControl(true);
      Game.ClearThreatForPedType(PedType.Gang2, 16384);
      releaseModels(...MISSION_MODELS);
      Hud.ClearTimer($.$id.bomb_timer);
      $.meetingplace1_blip.remove();
      $.final_meeting_place_blip.remove();
      $.radar_blip_cuban_trojan1.remove();
      $.bombplace1.remove();
      $.bombplace2.remove();
      $.bombplace3.remove();
      $.parking_place.remove();
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
