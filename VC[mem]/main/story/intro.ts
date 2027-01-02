import {
  Button,
  DrivingMode,
  Fade,
  Interior,
  MissionAudioSlot,
  PadId,
  PedType,
  RadioChannel,
  SwitchType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Vec3,
  clearArea,
  loadModels,
  loadSpecialChars,
  releaseModels,
  setFixedCamera,
  spawnVehicle,
  unloadSpecialChars,
  vec3,
} from '../../core/index.mts';
import { $ } from '../../utils';

interface DealLineEvent {
  time: number;
  key: string;
  duration?: number;
  clearOnly?: boolean;
}

interface DealGunFlash {
  time: number;
  origin: Vec3;
  target: Vec3;
}

const BISTRO_LINES: CutsceneLine[] = [
  { time: 1246, key: 'INT1_A' },
  { time: 2708, key: 'INT1_B' },
  { time: 4796, key: 'INT1_C' },
  { time: 7086, key: 'INT1_D' },
  { time: 8404, key: 'INT1_E' },
  { time: 10756, key: 'INT1_F' },
  { time: 12614, key: 'INT1_G' },
  { time: 14813, key: 'INT1_H' },
  { time: 18741, key: 'INT1_I' },
  { time: 21294, key: 'INT1_J' },
  { time: 24399, key: 'INT1_K' },
  { time: 26496, key: 'INT1_L' },
  { time: 31264, key: 'INT1_M' },
  { time: 32904, key: 'INT1_N' },
  { time: 35200, key: 'INT1_O' },
  { time: 36522, key: 'INT1_P' },
  { time: 41196, key: 'INT1_Q' },
  { time: 45232, key: 'INT1_R' },
  { time: 48992, key: 'INT1_S' },
  { time: 50206, key: 'INT1_T' },
  { time: 52509, key: 'INT1_U' },
  { time: 54340, key: 'INT1_V' },
  { time: 56291, key: 'INT1_W' },
  { time: 57900, key: 'INT1_X' },
  { time: 61168, key: 'INT1_Y' },
  { time: 62518, key: 'INT1_Z' },
  { time: 64169, key: 'INT1_A1' },
  { time: 65706, key: 'INT1_A2' },
];

const AIRPORT_LINES: CutsceneLine[] = [
  { time: 4860, key: 'INT2_A' },
  { time: 9600, key: 'INT2_B' },
  { time: 12342, key: 'INT2_C' },
  { time: 15840, key: 'INT2_D' },
  { time: 17556, key: 'INT2_E' },
  { time: 20640, key: 'INT2_F' },
  { time: 23018, key: 'INT2_G' },
  { time: 25863, key: 'INT2_H' },
  { time: 27624, key: 'INT2_I' },
  { time: 29348, key: 'INT2_J' },
];

const DEAL_LINES: DealLineEvent[] = [
  { time: 8743, key: 'INT3_A' },
  { time: 10784, key: 'INT3_B' },
  { time: 12040, key: 'INT3_C' },
  { time: 14488, key: 'INT3_D' },
  { time: 17072, key: 'INT3_D', clearOnly: true },
  { time: 35596, key: 'INT3_G' },
  { time: 36430, key: 'INT3_H' },
  { time: 39824, key: 'INT3_M' },
  { time: 40896, key: 'INT3_I' },
  { time: 42518, key: 'INT3_J' },
  { time: 46872, key: 'INT3_K' },
  { time: 52256, key: 'INT3_N', duration: 2000 },
  { time: 58736, key: 'INT3_L' },
  { time: 60800, key: '', clearOnly: true },
];

const ASSASSIN_A_ORIGIN: Vec3 = vec3(-684.222, -1577.189, 12.384);
const ASSASSIN_A_TARGET: Vec3 = vec3(-695.416, -1576.626, 12.415);

const DEAL_GUN_FLASHES: DealGunFlash[] = [
  { time: 51100, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 51233, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 51366, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 51500, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 51500, origin: vec3(-696.522, -1577.432, 12.826), target: vec3(-696.492, -1577.354, 12.815) },
  { time: 51633, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 51733, origin: vec3(-696.442, -1577.358, 12.765), target: vec3(-696.402, -1577.286, 12.749) },
  { time: 51766, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 51900, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 51966, origin: vec3(-696.448, -1577.274, 12.666), target: vec3(-696.405, -1577.206, 12.643) },
  { time: 52033, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 52033, origin: vec3(-696.354, -1578.122, 13.060), target: vec3(-695.836, -1577.301, 13.020) },
  { time: 52166, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 52200, origin: vec3(-696.437, -1577.235, 12.658), target: vec3(-696.391, -1577.170, 12.635) },
  { time: 52300, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 52433, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 52433, origin: vec3(-696.439, -1577.222, 12.653), target: vec3(-696.391, -1577.158, 12.630) },
  { time: 52566, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 52666, origin: vec3(-696.465, -1577.189, 12.648), target: vec3(-696.419, -1577.213, 12.625) },
  { time: 52700, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 52833, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 52900, origin: vec3(-696.576, -1577.111, 12.686), target: vec3(-696.538, -1577.040, 12.667) },
  { time: 52966, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 53100, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 53133, origin: vec3(-696.692, -1577.050, 12.703), target: vec3(-696.665, -1576.973, 12.686) },
  { time: 53233, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 53366, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
  { time: 53366, origin: vec3(-696.354, -1578.122, 13.060), target: vec3(-695.836, -1577.301, 13.020) },
  { time: 53366, origin: vec3(-696.781, -1576.899, 12.688), target: vec3(-696.676, -1576.918, 12.670) },
  { time: 53500, origin: ASSASSIN_A_ORIGIN, target: ASSASSIN_A_TARGET },
];

function checkSkipIntro(): boolean {
  if ($.skip_flag === 0) {
    if (!Pad.IsButtonPressed(PadId.Pad1, Button.Cross) && !Pad.IsButtonPressed(PadId.Pad1, Button.Start)) {
      $.skip_flag = 1;
    }
  }
  if ($.skip_flag === 1 && Cutscene.WasSkipped()) {
    $.skip_flag = 2;
    return true;
  }
  return $.skip_flag === 2;
}

function setHotelRoomVisibility(visible: boolean): void {
  World.SetVisibilityOfClosestObjectOfType(231.4, -1277.7, 19.0, 50.0, mob_mobroom2, visible);
  World.SetVisibilityOfClosestObjectOfType(231.4, -1277.7, 19.0, 50.0, mob_detailsb, visible);
}

async function loadSpecialCharsSkippable(entries: [number, string][]): Promise<boolean> {
  let i: number, ready: boolean;

  for (i = 0; i < entries.length; i++) {
    Streaming.LoadSpecialCharacter(entries[i][0], entries[i][1]);
  }
  while (true) {
    ready = true;
    for (i = 0; i < entries.length; i++) {
      if (!Streaming.HasSpecialCharacterLoaded(entries[i][0])) {
        ready = false;
        break;
      }
    }
    if (ready) {
      return false;
    }
    await asyncWait(0);
    if (checkSkipIntro()) {
      return true;
    }
  }
}

async function loadModelsSkippable(...models: number[]): Promise<boolean> {
  let i: number, ready: boolean;

  for (i = 0; i < models.length; i++) {
    Streaming.RequestModel(models[i]);
  }
  while (true) {
    ready = true;
    for (i = 0; i < models.length; i++) {
      if (!Streaming.HasModelLoaded(models[i])) {
        ready = false;
        break;
      }
    }
    if (ready) {
      return false;
    }
    await asyncWait(0);
    if (checkSkipIntro()) {
      return true;
    }
  }
}

async function waitFadeSkippable(): Promise<boolean> {
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (checkSkipIntro()) {
      return true;
    }
  }
  return false;
}

async function playMarcosBistroScene(): Promise<boolean> {
  let lineIdx: number;
  let csObj: CutsceneObject;

  Hud.LoadSplash('intro1');
  Camera.SetFadingColor(2, 2, 2);
  await asyncWait(250);

  Streaming.LoadSpecialModel(CUTOBJ01, 'svntray');
  Streaming.LoadSpecialModel(CUTOBJ02, 'drink');
  Streaming.LoadSpecialModel(CUTOBJ03, 'mbtbemp');
  Streaming.LoadSpecialModel(CUTOBJ04, 'schair');
  Streaming.Switch(false);
  World.SwitchRubbish(false);
  Streaming.SetAreaVisible(Interior.Hotel);
  setHotelRoomVisibility(true);
  Streaming.LoadScene(231.4, -1277.7, 19.0);
  World.SetExtraColors(16, false);
  Streaming.LoadAllModelsNow();

  if (
    await loadSpecialCharsSkippable([
      [1, 'sfrenda'],
      [2, 'sfrendb'],
      [3, 'CSsonny'],
      [4, 'sgoona'],
      [5, 'sgoonb'],
    ])
  ) {
    return true;
  }
  if (await loadModelsSkippable(CUTOBJ01, CUTOBJ02, CUTOBJ03, CUTOBJ04)) {
    return true;
  }

  Cutscene.Load('int_a');
  Cutscene.SetOffset(231.411, -1277.707, 19.069);
  Camera.SetNearClip(0.1);

  CutsceneObject.Create(SPECIAL01).setAnim('sfrenda');
  CutsceneObject.Create(SPECIAL02).setAnim('sfrendb');
  CutsceneObject.Create(SPECIAL03).setAnim('CSsonny');
  CutsceneObject.Create(SPECIAL04).setAnim('sgoona');
  CutsceneObject.Create(SPECIAL05).setAnim('sgoonb');
  CutsceneObject.Create(CUTOBJ01).setAnim('svntray');
  csObj = CutsceneObject.Create(CUTOBJ02);
  csObj.setAnim('drink01');
  CutsceneObject.Create(CUTOBJ02).setAnim('drink02');
  CutsceneObject.Create(CUTOBJ02).setAnim('drink03');
  CutsceneObject.Create(CUTOBJ03).setAnim('mbtbemp');
  CutsceneObject.Create(CUTOBJ04).setAnim('schair');

  Camera.DoFade(2000, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  $.cs_time = Cutscene.GetTime();
  while ($.cs_time < 68240) {
    while (lineIdx < BISTRO_LINES.length && $.cs_time >= BISTRO_LINES[lineIdx].time) {
      Text.PrintNow(BISTRO_LINES[lineIdx].key, 10000, 1);
      lineIdx++;
    }
    if ($.cs_time >= 66784) {
      Text.ClearPrints();
    }
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
    if (checkSkipIntro()) {
      return true;
    }
  }

  Text.ClearPrints();
  Camera.SetFadingColor(1, 1, 1);
  Camera.DoFade(2000, Fade.Out);
  if (await waitFadeSkippable()) {
    return true;
  }

  Cutscene.Clear();
  World.ClearExtraColors(false);
  World.SwitchRubbish(true);
  unloadSpecialChars(1, 2, 3, 4, 5);
  releaseModels(CUTOBJ01, CUTOBJ02, CUTOBJ03, CUTOBJ04);
  setHotelRoomVisibility(false);
  Streaming.SetAreaVisible(Interior.MainMap);
  await asyncWait(0);
  return false;
}

async function playAirportScene(): Promise<boolean> {
  let lineIdx: number, nearClipAdjusted: boolean;
  let csKen: CutsceneObject, csPlayer: CutsceneObject, csGoonA: CutsceneObject, csGoonB: CutsceneObject;
  let csCar: CutsceneObject;

  Cutscene.DisableShadows();
  Hud.LoadSplash('intro2');
  Camera.SetFadingColor(2, 2, 2);
  await asyncWait(250);

  Weather.ForceNow(WeatherType.ExtraSunny);
  Clock.SetTimeOfDay(12, 0);
  Streaming.LoadSpecialModel(CUTOBJ01, 'airplan');
  Streaming.LoadSpecialModel(CUTOBJ02, 'merced');
  Streaming.LoadSpecialModel(CUTOBJ03, 'brfcase');
  Streaming.LoadScene(-1592.0, -545.0, 15.0);
  Streaming.RequestCollision(-1654.0, -1388.0);
  Streaming.LoadAllModelsNow();

  if (
    await loadSpecialCharsSkippable([
      [1, 'CSken'],
      [2, 'CSplay'],
      [3, 'sgoona'],
      [4, 'sgoonb'],
    ])
  ) {
    return true;
  }
  if (await loadModelsSkippable(CUTOBJ01, CUTOBJ02, CUTOBJ03, ap_radar1_01, veg_palm04)) {
    return true;
  }

  $.player1.setCoordinates(-1654.0, -1388.0, -100.0);
  Cutscene.LoadUncompressedAnim('airplan');
  Cutscene.Load('int_m');
  Cutscene.SetOffset(-1601.536, -548.298, 13.679);

  csKen = CutsceneObject.Create(SPECIAL01);
  csKen.setAnim('csken');
  csPlayer = CutsceneObject.Create(SPECIAL02);
  csPlayer.setAnim('csplay');
  csGoonA = CutsceneObject.Create(SPECIAL03);
  csGoonA.setAnim('sgoona');
  csGoonB = CutsceneObject.Create(SPECIAL04);
  csGoonB.setAnim('sgoonb');
  CutsceneObject.Create(CUTOBJ01).setAnim('airplan');
  csCar = CutsceneObject.Create(CUTOBJ02);
  csCar.setAnim('merced');
  csCar.setDrawLast(true);
  CutsceneObject.Create(CUTOBJ03).setAnim('brfcase');

  csKen.attachToComponent(csCar, 'mercbod');
  csPlayer.attachToComponent(csCar, 'mercbod');
  csGoonA.attachToComponent(csCar, 'mercbod');
  csGoonB.attachToComponent(csCar, 'mercbod');

  Camera.DoFade(3000, Fade.In);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  nearClipAdjusted = false;
  $.cs_time = Cutscene.GetTime();
  while ($.cs_time < 30300) {
    if (!nearClipAdjusted && $.cs_time >= 6400) {
      Camera.SetNearClip(0.15);
      nearClipAdjusted = true;
    }
    while (lineIdx < AIRPORT_LINES.length && $.cs_time >= AIRPORT_LINES[lineIdx].time) {
      Text.PrintNow(AIRPORT_LINES[lineIdx].key, 10000, 1);
      lineIdx++;
    }
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
    if (checkSkipIntro()) {
      return true;
    }
  }

  Text.ClearPrints();
  Camera.SetFadingColor(1, 1, 1);
  Camera.DoFade(2000, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
    if ($.cs_time >= 33300) {
      Text.ClearPrints();
    }
    if (checkSkipIntro()) {
      return true;
    }
  }

  Text.ClearPrints();
  Cutscene.Clear();
  unloadSpecialChars(1, 2, 3, 4);
  releaseModels(CUTOBJ01, CUTOBJ02, CUTOBJ03, ap_radar1_01, veg_palm04);
  await asyncWait(0);
  return false;
}

async function playDealAmbushScene(): Promise<boolean> {
  let lineIdx: number, flashIdx: number, dustIntensity: number;
  let csKen: CutsceneObject, csChopper: CutsceneObject, csCar: CutsceneObject;
  let ev: DealLineEvent, flash: DealGunFlash;

  Hud.LoadSplash('intro3');
  Camera.SetFadingColor(2, 2, 2);
  await asyncWait(250);

  Weather.ForceNow(WeatherType.Sunny);
  Clock.SetTimeOfDay(20, 0);
  Streaming.LoadSpecialModel(CUTOBJ01, 'cs_chop');
  Streaming.LoadSpecialModel(CUTOBJ02, 'brfcase');
  Streaming.LoadSpecialModel(CUTOBJ03, 'delcase');
  Streaming.LoadSpecialModel(CUTOBJ04, 'merced');
  Streaming.RequestCollision(-692.0, -1559.0);
  $.player1.setCoordinates(-683.145, -1581.747, 11.530);
  Streaming.LoadScene(-692.0, -1559.0, 12.0);
  World.SetExtraColors(14, false);
  Streaming.LoadAllModelsNow();

  if (
    await loadSpecialCharsSkippable([
      [1, 'CSken'],
      [2, 'CSdeal'],
      [3, 'sgoona'],
      [4, 'sgoonb'],
      [5, 'CSassa'],
      [6, 'CSassb'],
      [7, 'CSassc'],
      [8, 'CSplay'],
    ])
  ) {
    return true;
  }
  if (
    await loadModelsSkippable(
      CUTOBJ01,
      CUTOBJ02,
      CUTOBJ03,
      CUTOBJ04,
      doc_craneeggs04,
      doc_crane_cab04,
      dockfuel07
    )
  ) {
    return true;
  }

  Cutscene.LoadUncompressedAnim('cs_chop');
  Cutscene.Load('int_d');
  Cutscene.SetOffset(-690.0, -1568.0, 11.44);

  CutsceneObject.Create(SPECIAL08).setAnim('csplay');
  csKen = CutsceneObject.Create(SPECIAL01);
  csKen.setAnim('CSken');
  CutsceneObject.Create(SPECIAL02).setAnim('CSdeal');
  CutsceneObject.Create(SPECIAL03).setAnim('sgoona');
  CutsceneObject.Create(SPECIAL04).setAnim('sgoonb');
  CutsceneObject.Create(SPECIAL05).setAnim('CSassa');
  CutsceneObject.Create(SPECIAL06).setAnim('CSassb');
  CutsceneObject.Create(SPECIAL07).setAnim('CSassc');

  csChopper = CutsceneObject.Create(CUTOBJ01);
  csChopper.setAnim('cs_chop');
  csChopper.setDrawLast(true);
  CutsceneObject.Create(CUTOBJ02).setAnim('brfcase');
  CutsceneObject.Create(CUTOBJ03).setAnim('delcase');
  csCar = CutsceneObject.Create(CUTOBJ04);
  csCar.setAnim('merced');
  csCar.setDrawLast(true);
  csKen.attachToComponent(csCar, 'Mercbod');

  Camera.DoFade(2000, Fade.In);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  flashIdx = 0;
  $.cs_time = Cutscene.GetTime();

  while ($.cs_time < 63212) {
    while (lineIdx < DEAL_LINES.length && $.cs_time >= DEAL_LINES[lineIdx].time) {
      ev = DEAL_LINES[lineIdx];
      if (ev.clearOnly) {
        if (ev.key) {
          Text.ClearThisPrint(ev.key);
        } else {
          Text.ClearPrints();
        }
      } else {
        Text.PrintNow(ev.key, ev.duration ?? 10000, 1);
      }
      lineIdx++;
    }

    while (flashIdx < DEAL_GUN_FLASHES.length && $.cs_time >= DEAL_GUN_FLASHES[flashIdx].time) {
      if (!Cutscene.WasSkipped()) {
        flash = DEAL_GUN_FLASHES[flashIdx];
        Fx.AddBigGunFlash(flash.origin.x, flash.origin.y, flash.origin.z, flash.target.x, flash.target.y, flash.target.z);
      }
      flashIdx++;
    }

    if ($.cs_time >= 6500 && $.cs_time < 57000) {
      if ($.cs_time >= 52256) {
        dustIntensity = 8;
      } else if ($.cs_time >= 52166) {
        dustIntensity = 6;
      } else if ($.cs_time >= 14488) {
        dustIntensity = 4;
      } else {
        dustIntensity = 8;
      }
      Cutscene.CreateDustEffectForHeli(csChopper, 10.0, dustIntensity);
    }

    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
    if (checkSkipIntro()) {
      return true;
    }
  }

  Camera.SetFadingColor(1, 1, 1);
  Camera.DoFade(2000, Fade.Out);
  if (await waitFadeSkippable()) {
    return true;
  }

  World.ClearExtraColors(false);
  Cutscene.Clear();
  unloadSpecialChars(1, 2, 3, 4, 5, 6, 7, 8);
  releaseModels(CUTOBJ01, CUTOBJ02, CUTOBJ03, CUTOBJ04, doc_craneeggs04, doc_crane_cab04, dockfuel07);
  await asyncWait(0);
  return false;
}

async function playPostIntroDrive(): Promise<void> {
  let i: number, playAudioStep: number, carPosStep: number, movedCam: number;
  let introCar: Car, introBike: Car, lawyer: Char;

  Hud.LoadSplash('intro4');
  Camera.SetFadingColor(2, 2, 2);
  if ($.skip_flag === 2) {
    Camera.DoFade(1000, Fade.Out);
    Text.ClearPrints();
    while (Camera.GetFadingStatus()) {
      await asyncWait(0);
    }
  }

  Weather.Release();
  Clock.SetTimeOfDay(21, 0);
  Cutscene.Clear();
  World.ClearExtraColors(false);
  Streaming.SetAreaVisible(Interior.MainMap);

  for (i = 1; i <= 21; i++) {
    Streaming.UnloadSpecialCharacter(i);
  }
  releaseModels(
    CUTOBJ01,
    CUTOBJ02,
    CUTOBJ03,
    CUTOBJ04,
    CUTOBJ05,
    doc_craneeggs04,
    doc_crane_cab04,
    dockfuel07,
    ap_radar1_01,
    veg_palm04
  );
  setHotelRoomVisibility(false);
  await asyncWait(0);

  Weather.Release();
  Clock.SetTimeOfDay(21, 0);
  playAudioStep = 0;
  carPosStep = 0;
  movedCam = 0;

  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'intro1' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'intro2' as any);
  while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }

  await loadModels(admiral, faggio);
  await loadSpecialChars([[10, 'IGKEN']]);

  World.ClearArea(114.2, -823.3, 9.7, 1.0, false);
  Streaming.RequestCollision(86.428, -852.238);
  Streaming.LoadScene(114.2, -823.3, 9.7);
  clearArea(vec3(86.428, -852.238, 9.325), 50.0, true);
  World.SetPedDensityMultiplier(0.0);
  World.SetCarDensityMultiplier(0.0);
  $.player1.setCoordinates(86.428, -852.238, 9.325);
  clearArea(vec3(86.485, -851.933, 10.0), 10.0, true);

  introCar = spawnVehicle(admiral, { x: 83.540, y: -851.669, z: 10.0, heading: 330.0 });
  introCar.setProofs(true, true, true, true, true);
  $.scplayer.setObjEnterCarAsPassenger(introCar);
  lawyer = Char.CreateInsideCar(introCar, PedType.CivMale, SPECIAL10);
  lawyer.clearThreatSearch();
  lawyer.setProofs(true, true, true, true, true);
  introCar.setIdle();
  introCar.changeColor(84, 84);

  introBike = spawnVehicle(faggio, { x: 127.4, y: -818.5, z: 9.5, heading: 250.6 });
  Audio.SetRadioChannel(RadioChannel.Ambient, -1);
  releaseModels(admiral, faggio);

  while (!$.scplayer.isInAnyCar()) {
    await asyncWait(0);
  }

  Camera.DoFade(1000, Fade.In);
  clearArea(vec3(116.583, -796.821, 11.423), 1.0, true);
  setFixedCamera(vec3(116.583, -796.821, 11.423), vec3(116.573, -797.821, 11.414), SwitchType.JumpCut);

  if (!Car.IsDead(introCar)) {
    introCar.setForwardSpeed(20.0);
    introCar.gotoCoordinates(103.1, -832.3, 9.317);
    introCar.setCruiseSpeed(30.0);
    introCar.setDrivingStyle(DrivingMode.AvoidCars);
    carPosStep = 1;
  }

  TIMERA = 0;
  TIMERB = 0;
  while (playAudioStep !== 8 || carPosStep !== 4) {
    await asyncWait(0);
    if (!Car.IsDead(introCar)) {
      if (carPosStep === 1 && TIMERB >= 30000) {
        if (!introCar.locate3D(132.600, -818.278, 9.446, 3.0, 3.0, 4.0, false)) {
          carPosStep = 3;
          introCar.setCoordinates(132.600, -818.278, 9.446);
          introCar.setHeading(206.0214);
        }
      }
      if (carPosStep === 1 && introCar.locate3D(103.1, -832.3, 9.317, 4.0, 4.0, 4.0, false)) {
        introCar.gotoCoordinates(113.371, -819.078, 9.317);
        carPosStep = 2;
      } else if (carPosStep === 2 && introCar.locate3D(113.371, -819.078, 9.317, 4.0, 4.0, 4.0, false)) {
        introCar.gotoCoordinates(132.600, -818.278, 9.446);
        carPosStep = 3;
      } else if (carPosStep === 3 && introCar.locate3D(132.600, -818.278, 9.446, 3.0, 3.0, 4.0, false)) {
        introCar.setCruiseSpeed(0.0);
        introCar.setIdle();
        carPosStep = 4;
      }
    }

    if (playAudioStep === 0) {
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Text.PrintNow('INTRO1', 10000, 1);
      TIMERA = 0;
      TIMERB = 0;
      playAudioStep = 1;
    }
    if (movedCam === 0 && TIMERB >= 2000) {
      World.ClearArea(104.880, -808.433, 12.108, 1.0, false);
      setFixedCamera(vec3(104.880, -808.433, 12.108), vec3(105.771, -808.888, 12.091), SwitchType.JumpCut);
      TIMERB = 0;
      movedCam = 1;
    }
    if (playAudioStep === 1 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      Text.ClearThisPrint('INTRO1');
      if (TIMERA >= 1000) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
        Text.PrintNow('INTRO2', 10000, 1);
        playAudioStep = 2;
      }
    }
    if (playAudioStep === 2) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'intro3' as any);
      playAudioStep = 3;
    }
    if (playAudioStep === 3 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
      Text.ClearThisPrint('INTRO2');
      playAudioStep = 4;
    }
    if (playAudioStep === 4 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'intro4' as any);
      TIMERA = 0;
      playAudioStep = 5;
    }
    if (playAudioStep === 5 && TIMERA >= 900) {
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Text.PrintNow('INTRO3', 10000, 1);
      playAudioStep = 6;
    }
    if (playAudioStep === 6 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      Text.ClearThisPrint('INTRO3');
      playAudioStep = 7;
    }
    if (playAudioStep === 7 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
      TIMERA = 0;
      playAudioStep = 8;
    }
  }

  while (TIMERA < 300) {
    await asyncWait(0);
  }
  Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
  Text.PrintNow('INTRO4', 10000, 1);
  await asyncWait(400);
  while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2)) {
    await asyncWait(0);
  }
  Text.ClearThisPrint('INTRO4');

  if (!Car.IsDead(introCar) && !Char.IsDead(lawyer)) {
    lawyer.setObjLeaveCar(introCar);
    while (!Char.IsDead(lawyer) && lawyer.isInAnyCar()) {
      await asyncWait(0);
    }
  }
  if (!Char.IsDead(lawyer)) {
    lawyer.setObjGotoCoordOnFoot(125.809, -815.263);
    lawyer.setRunning(true);
  }

  await asyncWait(1500);
  World.ClearArea(113.655, -815.814, 11.029, 1.0, false);
  setFixedCamera(vec3(113.655, -815.814, 11.029), vec3(114.307, -816.570, 11.083), SwitchType.JumpCut);

  if (!Char.IsDead(lawyer)) {
    lawyer.setIdle();
    lawyer.setObjNoObj();
    lawyer.setCoordinates(125.809, -815.263, 9.444);
    lawyer.setObjGotoCoordOnFoot(116.269, -825.438);
    lawyer.setRunning(true);
  }
  if (!$.scplayer.isInAnyCar()) {
    $.scplayer.setCoordinates(136.457, -817.37, 9.44);
  } else {
    $.scplayer.warpFromCarToCoord(136.457, -817.37, 9.44);
  }
  $.scplayer.setHeading(225.495);

  await asyncWait(1350);
  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  Text.ClearThisPrint('INTRO4');
  Audio.SetRadioChannel(RadioChannel.FlashFM, -1);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetPoliceIgnorePlayer($.player1, false);
  World.SwitchRubbish(true);
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);

  introCar.markAsNoLongerNeeded();
  introBike.markAsNoLongerNeeded();
  $.gen_car83.switch(101);
  lawyer.delete();

  $.flag_intro_passed = 1;
  ONMISSION = 0;
  if (!Car.IsDead(introCar)) {
    introCar.setProofs(false, false, false, false, false);
  }

  unloadSpecialChars(10);
  releaseModels(admiral, faggio);
  World.SetPedDensityMultiplier(1.0);
  World.SetCarDensityMultiplier(1.0);
  Hud.LoadSplash('splash1');
  Camera.SetFadingColor(0, 0, 0);
  Mission.Finish();
}

export default async function (): Promise<void> {
  let skipped: boolean;

  ONMISSION = 1;
  $.skip_flag = 0;
  await asyncWait(0);

  Camera.DoFade(0, Fade.Out);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.player1.setControl(false);
  Streaming.Switch(false);
  World.SwitchRubbish(false);
  Text.LoadMissionText('INTRO');
  $.player1.makeSafeForCutscene();

  skipped = await playMarcosBistroScene();
  if (!skipped) {
    skipped = await playAirportScene();
  }
  if (!skipped) {
    await playDealAmbushScene();
  }
  await playPostIntroDrive();
}
