import {
  BlipDisplay,
  CounterDisplay,
  Facing,
  Interior,
  ParticleObject,
  PedType,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Vec3,
  loadModels,
  releaseModels,
  runMission,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';
import { cloth8 } from '../ambient/pickups.ts';

interface BoatWaypoint {
  pos: Vec3;
  next: Vec3;
  speed?: number;
}

const THREAT_PLAYER1 = 1;
const ALL_CLEANUP_MODELS = [
  squalo,
  speeder,
  RUGER,
  marquis,
  CBa,
  UZI,
  TEC9,
  sparrow,
  ruger,
  barrel4,
];

const COK4A_LINES: CutsceneLine[] = [
  { time: 3123, key: 'COK4_A' },
  { time: 5921, key: 'COK4_B' },
  { time: 7616, key: 'COK4_C' },
  { time: 15656, key: 'COK4_D' },
  { time: 18764, key: 'COK4_E' },
  { time: 21799, key: 'COK4_F' },
  { time: 22980, key: 'COK4_G' },
  { time: 24759, key: 'COK4_H' },
  { time: 26995, key: 'COK4_I' },
  { time: 31939, key: 'COK4_J' },
  { time: 35149, key: 'COK4_K' },
  { time: 40362, key: 'COK4_L' },
  { time: 44300, key: 'COK4_M' },
  { time: 47740, key: 'COK4_N' },
  { time: 50131, key: 'COK4_O' },
];

const COK4A2_LINES: CutsceneLine[] = [
  { time: 4823, key: 'COK4_P' },
  { time: 8992, key: 'COK4_Q' },
  { time: 12753, key: 'COK4_R' },
  { time: 16046, key: 'COK4_S' },
  { time: 18611, key: 'COK4_T' },
  { time: 20832, key: 'COK4_U' },
  { time: 21443, key: 'COK4_V' },
];

const RACE_ROUTE_1: BoatWaypoint[] = [
  { pos: { x: 90.0, y: -664.2, z: 5.6 }, next: { x: 160.1, y: -639.0, z: 5.6 } },
  { pos: { x: 160.1, y: -639.0, z: 5.6 }, next: { x: 221.3, y: -567.0, z: 5.6 } },
  { pos: { x: 221.3, y: -567.0, z: 5.6 }, next: { x: 405.1, y: -286.6, z: 5.6 } },
  { pos: { x: 405.1, y: -286.6, z: 5.6 }, next: { x: 410.1, y: -1.9, z: 5.6 } },
  { pos: { x: 410.1, y: -1.9, z: 5.6 }, next: { x: 191.9, y: 236.0, z: 5.6 } },
  { pos: { x: 191.9, y: 236.0, z: 5.6 }, next: { x: 238.1, y: 324.6, z: 5.6 } },
  { pos: { x: 238.1, y: 324.6, z: 5.6 }, next: { x: 244.9, y: 434.8, z: 5.6 } },
  { pos: { x: 244.9, y: 434.8, z: 5.6 }, next: { x: 319.1, y: 520.7, z: 5.6 } },
  { pos: { x: 319.1, y: 520.7, z: 5.6 }, next: { x: 323.5, y: 596.6, z: 5.6 } },
  { pos: { x: 323.5, y: 596.6, z: 5.6 }, next: { x: 323.5, y: 596.6, z: 5.6 }, speed: 1.0 },
];

const RACE_ROUTE_2: BoatWaypoint[] = [
  { pos: { x: -116.7, y: -458.3, z: 5.6 }, next: { x: 25.6, y: -275.0, z: 5.6 } },
  { pos: { x: 25.6, y: -275.0, z: 5.6 }, next: { x: 130.2, y: -228.8, z: 5.6 }, speed: 35.0 },
  { pos: { x: 130.2, y: -228.8, z: 5.6 }, next: { x: 221.3, y: -130.2, z: 5.6 } },
  { pos: { x: 221.3, y: -130.2, z: 5.6 }, next: { x: 221.0, y: 56.5, z: 5.6 } },
  { pos: { x: 221.0, y: 56.5, z: 5.6 }, next: { x: 248.0, y: 183.5, z: 5.6 } },
  { pos: { x: 248.0, y: 183.5, z: 5.6 }, next: { x: 192.6, y: 242.7, z: 5.6 } },
  { pos: { x: 192.6, y: 242.7, z: 5.6 }, next: { x: 234.8, y: 329.3, z: 5.6 } },
  { pos: { x: 234.8, y: 329.3, z: 5.6 }, next: { x: 245.7, y: 436.0, z: 5.6 } },
  { pos: { x: 245.7, y: 436.0, z: 5.6 }, next: { x: 314.0, y: 516.4, z: 5.6 } },
  { pos: { x: 314.0, y: 516.4, z: 5.6 }, next: { x: 323.5, y: 596.6, z: 5.6 } },
  { pos: { x: 323.5, y: 596.6, z: 5.6 }, next: { x: 323.5, y: 596.6, z: 5.6 }, speed: 1.0 },
];

const RETURN_ROUTE: BoatWaypoint[] = [
  { pos: { x: 286.2, y: 482.0, z: 5.6 }, next: { x: 237.4, y: 427.9, z: 5.6 } },
  { pos: { x: 237.4, y: 427.9, z: 5.6 }, next: { x: 230.3, y: 315.9, z: 5.6 } },
  { pos: { x: 230.3, y: 315.9, z: 5.6 }, next: { x: 192.3, y: 233.3, z: 5.6 } },
  { pos: { x: 192.3, y: 233.3, z: 5.6 }, next: { x: 419.5, y: -21.8, z: 5.6 } },
  { pos: { x: 419.5, y: -21.8, z: 5.6 }, next: { x: 396.8, y: -304.7, z: 5.6 } },
  { pos: { x: 396.8, y: -304.7, z: 5.6 }, next: { x: 212.3, y: -588.7, z: 5.6 } },
  { pos: { x: 212.3, y: -588.7, z: 5.6 }, next: { x: 197.1, y: -617.8, z: 5.6 } },
  { pos: { x: 197.1, y: -617.8, z: 5.6 }, next: { x: 154.5, y: -638.7, z: 5.6 } },
  { pos: { x: 154.5, y: -638.7, z: 5.6 }, next: { x: 90.0, y: -664.2, z: 5.6 } },
  { pos: { x: 90.0, y: -664.2, z: 5.6 }, next: { x: -378.5, y: -660.0, z: 5.6 }, speed: 35.0 },
];

const JETTY_GUNMEN_POS: Vec3[] = [
  { x: 401.4, y: -171.0, z: 6.6 },
  { x: 400.7, y: -177.8, z: 6.6 },
  { x: 398.8, y: -190.8, z: 6.6 },
  { x: 399.6, y: -183.9, z: 6.6 },
];

function advanceBoatRoute(boat: Car, route: BoatWaypoint[]): void {
  let i: number;
  let wp: BoatWaypoint;

  for (i = 0; i < route.length; i++) {
    wp = route[i];
    if (boat.locate3D(wp.pos.x, wp.pos.y, wp.pos.z, 10.0, 10.0, 6.0, false)) {
      if (wp.speed !== undefined) {
        boat.setCruiseSpeed(wp.speed);
      }
      boat.goto(wp.next.x, wp.next.y, wp.next.z);
    }
  }
}

function updateFastboatHealth(): void {
  if (!Car.IsDead($.fastest_boat)) {
    $.fastboat_health = $.fastest_boat.getHealth();
    $.fastboat_health = $.fastboat_health / 15;
  }
}

function spawnJettyGunman(pos: Vec3): Char {
  let ped: Char;

  ped = Char.Create(PedType.CivMale, CBa, pos.x, pos.y, pos.z);
  ped.setStayInSamePlace(true);
  ped.setObjDestroyCar($.fastest_boat);
  ped.setThreatSearch(THREAT_PLAYER1);
  ped.lookAtPlayerAlways($.player1);
  ped.giveWeapon(WeaponType.Tec9, 30000);
  ped.setHealth(50);
  return ped;
}

async function playCok4aCutscene(): Promise<void> {
  let csTime: number, lineIdx: number, fxStage: number;

  Streaming.SetAreaVisible(Interior.Mansion);
  World.SetExtraColors(8, false);
  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSdiaz');
  Streaming.LoadSpecialModel(CUTOBJ01, 'dcfan');
  Streaming.LoadSpecialModel(CUTOBJ02, 'deagl');
  Streaming.LoadSpecialModel(CUTOBJ03, 'shotvcr');
  Streaming.LoadAllModelsNow();
  Streaming.LoadScene(-378.3, -591.9, 25.8);

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasModelLoaded(CUTOBJ01) ||
    !Streaming.HasModelLoaded(CUTOBJ02) ||
    !Streaming.HasModelLoaded(CUTOBJ03)
  ) {
    await asyncWait(0);
  }

  Cutscene.LoadUncompressedAnim('CSplay');
  Cutscene.LoadUncompressedAnim('csdiaz');
  Cutscene.LoadUncompressedAnim('dcfan');
  Cutscene.LoadUncompressedAnim('deagl');
  Cutscene.LoadUncompressedAnim('shotvcr');
  Cutscene.Load('cok_4a');
  Cutscene.SetOffset(-378.62, -552.676, 18.534);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_diaz = CutsceneObject.Create(SPECIAL02);
  $.cs_diaz.setAnim('csdiaz');
  $.cs_dcfan = CutsceneObject.Create(CUTOBJ01);
  Cutscene.SetAnimToLoop('dcfan');
  $.cs_dcfan.setAnim('dcfan');
  $.cs_deagl = CutsceneObject.Create(CUTOBJ02);
  $.cs_deagl.setAnim('deagl');
  $.cs_shotvcr = CutsceneObject.Create(CUTOBJ03);
  $.cs_shotvcr.setAnim('shotvcr');

  World.ClearArea(-412.3, -607.0, 16.2, 1.0, true);
  $.player1.setCoordinates(-412.3, -607.0, 16.2);
  $.player1.setHeading(180.0);

  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  fxStage = 0;
  csTime = Cutscene.GetTime();

  while (csTime < 56064) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < COK4A_LINES.length && csTime >= COK4A_LINES[lineIdx].time) {
      Text.PrintNow(COK4A_LINES[lineIdx].key, 10000, TextStyle.Middle);
      lineIdx += 1;
    }
    if (fxStage === 0 && csTime >= 14933) {
      if (!Cutscene.WasSkipped()) {
        Fx.AddBigGunFlash(-407.737, -559.252, 18.852, -404.218, -559.623, 18.5);
      }
      fxStage = 1;
    }
    if (fxStage === 1 && csTime >= 14966) {
      if (!Cutscene.WasSkipped()) {
        Fx.AddMovingParticleEffect(ParticleObject.FireballAndSmoke, -408.2, -559.9, 18.7, 0.05, 0.05, 0.05, 0.05, 0, 0, 0, 500);
      }
      fxStage = 2;
    }
    if (fxStage === 2 && csTime >= 15433) {
      if (!Cutscene.WasSkipped()) {
        Fx.AddBigGunFlash(-407.729, -559.322, 18.842, -408.281, -559.653, 18.5);
      }
      fxStage = 3;
    }
    if (csTime >= 52131) {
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
  Camera.SetBehindPlayer();
  World.ClearExtraColors(false);
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ02);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ03);
  World.RemoveParticleEffectsInArea(-406.8, -552.0, 25.0, -437.9, -569.4, 10.0);
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-412.3, -607.0, 16.2);
  await asyncWait(500);
  Camera.DoFade(1500, 1);
}

async function playCok4a2Cutscene(): Promise<void> {
  let csTime: number, lineIdx: number;

  $.breakout_timer_start = Clock.GetGameTimer();
  $.breakout_diff = 0;
  while (!$.player1.canStartMission() && $.breakout_diff < 5000) {
    await asyncWait(0);
    $.breakout_timer = Clock.GetGameTimer();
    $.breakout_diff = $.breakout_timer - $.breakout_timer_start;
  }

  $.player1.makeSafeForCutscene();
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1500, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  if (!Car.IsDead($.fastest_boat)) {
    $.fastest_boat.setCoordinates(-378.5, -659.5, 4.3);
    $.fastest_boat.setHeading(270.0);
    $.fastest_boat.freezePosition(true);
  }

  World.SwitchRubbish(false);
  Streaming.Switch(false);
  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSbuddy');
  Streaming.LoadSpecialCharacter(3, 'igbuddy');
  Streaming.LoadAllModelsNow();
  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('cok_4a2');
  World.ClearArea(-378.6, -552.6, 25.5, 15.0, true);
  World.ClearArea(-379.0, -564.6, 19.8, 15.0, true);
  World.SetPedDensityMultiplier(0.0);
  Cutscene.SetOffset(-378.62, -552.676, 18.534);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_buddy = CutsceneObject.Create(SPECIAL02);
  $.cs_buddy.setAnim('CSbuddy');
  $.cs_player.attachToVehicle($.fastest_boat);
  $.cs_buddy.attachToVehicle($.fastest_boat);

  World.ClearArea(-378.8, -656.8, 6.9, 2.0, true);
  if ($.player1.isInAnyCar()) {
    $.player1.warpFromCarToCoord(-378.8, -656.8, 6.9);
  } else {
    $.player1.setCoordinates(-378.8, -656.8, 6.9);
  }
  $.player1.setHeading(180.0);

  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  csTime = Cutscene.GetTime();
  while (csTime < 22984) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < COK4A2_LINES.length && csTime >= COK4A2_LINES[lineIdx].time) {
      Text.PrintNow(COK4A2_LINES[lineIdx].key, 10000, TextStyle.Middle);
      lineIdx += 1;
    }
    if (csTime >= 22443) {
      Text.ClearPrints();
    }
  }

  Camera.DoFade(1500, 0);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Streaming.LoadScene(-378.8, -656.8, 6.9);
  if (!Car.IsDead($.fastest_boat)) {
    $.fastest_boat.freezePosition(false);
  }
  World.SwitchRubbish(true);
  Cutscene.Clear();
  Camera.SetBehindPlayer();
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);

  if (!Car.IsDead($.fastest_boat)) {
    $.fastest_boat.setCoordinates(-378.5, -661.0, 4.3);
    $.buddy = Char.Create(PedType.CivMale, SPECIAL03, -380.0, -655.0, 6.9);
    $.buddy.clearThreatSearch();
    Char.SetThreatReactionRangeMultiplier(3.0);
    $.buddy.setSuffersCriticalHits(false);
    $.buddy.setAsPlayerFriend($.player1, true);
    $.buddy.setNeverTargeted(true);
    $.buddy.attachToCar($.fastest_boat, -0.7, 0.5, 1.4, Facing.Forward, 180.0, WeaponType.Ruger);
    $.buddy.setHeading(270.0);
  }
  await asyncWait(500);
  Camera.DoFade(1500, 1);
}

export default async function (): Promise<void> {
  let i: number, vanceDanceSampPlay: number;
  let cokeBoat1: Car, cokeBoat2: Car, cokeBoat3: Car, cokeBoat4: Car, cokeBoat: Car;
  let cokeBoatBlip: Blip;
  let boatPilot1: Char, boatPilot2: Char, boatPilot3: Char, boatPilot4: Char;
  let boatShooter1: Char, boatShooter3: Char, boatShooter4: Char;
  let playerPos: Vec3;

  cokeBoat1 = -1 as any;
  cokeBoat2 = -1 as any;
  cokeBoat3 = -1 as any;
  cokeBoat4 = -1 as any;
  cokeBoat = -1 as any;
  cokeBoatBlip = -1 as any;
  boatPilot1 = -1 as any;
  boatPilot2 = -1 as any;
  boatPilot3 = -1 as any;
  boatPilot4 = -1 as any;
  boatShooter1 = -1 as any;
  boatShooter3 = -1 as any;
  boatShooter4 = -1 as any;

  await runMission(
    {
      name: 'story/baron4.ts',
      textTable: 'BARON4',
      passedKey: 'COK_4',
      reward: 10000,
      progress: 1,
      dropoff: { x: -288.2, y: -487.5, z: 9.8, heading: 275.0 },
    },
    async () => {
      Weather.Force(WeatherType.Sunny);
      $.audio_is_loading = 0;
      $.audio_has_loaded = 0;
      $.first_two_samples = 0;
      $.second_two_samples = 0;
      $.third_two_samples = 0;
      $.jetty_chars_created = 0;
      $.boat_goto_coords = 0;
      $.you_want_some_samp = 0;
      $.eat_it_samp = 0;
      $.sleep_fish_samp = 0;
      $.created_coke_boat = 0;
      $.set_heli_chopper_off = 0;
      vanceDanceSampPlay = 0;

      await playCok4aCutscene();

      Text.PrintNow('COK4_31', 5000, TextStyle.BottomRight);
      cokeBoatBlip = Blip.AddForCoord(-378.6, -649.8, 10.6);
      $.sphere_cok4 = Sphere.Create(-378.6, -649.8, 10.6, 4.0);

      await loadModels(squalo, speeder, marquis, RUGER, CBa);
      $.fastest_boat = Car.Create(squalo, -378.5, -660.0, 5.6);
      $.fastest_boat.setHeading(270.0);

      while (!$.player1.locateAnyMeans3D(-378.5, -660.0, 5.6, 16.5, 11.5, 8.0, false)) {
        await asyncWait(0);
        if (Car.IsDead($.fastest_boat)) {
          Text.PrintNow('COK4_33', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }
      }
      $.sphere_cok4.remove();

      await playCok4a2Cutscene();

      if (Car.IsDead($.fastest_boat)) {
        FAIL('mission_failed');
      }
      $.fastest_boat_blip = Blip.AddForCar($.fastest_boat);
      cokeBoatBlip?.remove();
      $.player1.warpIntoCar($.fastest_boat);

      while (!$.player1.isInCar($.fastest_boat)) {
        await asyncWait(0);
        if (Car.IsDead($.fastest_boat)) {
          Text.PrintNow('COK4_33', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }
        if (Char.IsDead($.buddy)) {
          Text.PrintNow('COK2_26', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }
      }

      World.SetCarDensityMultiplier(0.0);
      World.SetPedDensityMultiplier(0.0);
      cokeBoatBlip?.remove();
      cokeBoatBlip = Blip.AddForCoord(324.0, 604.0, 6.0);
      $.fastest_boat_blip.remove();

      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      Audio.LoadMissionAudio(1, 'COK4_8' as any);
      Streaming.LoadScene(-274.6, -696.6, 9.1);
      Camera.SetFixedPosition(-275.577, -697.145, 9.22, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-274.699, -696.673, 9.139, SwitchType.JumpCut);

      cokeBoat1 = Car.Create(speeder, -295.5, -685.8, 5.6);
      boatPilot1 = Char.CreateInsideCar(cokeBoat1, PedType.CivMale, CBa);
      cokeBoat1.setHeading(270.0);
      cokeBoat1.goto(90.0, -664.2, 5.6);
      cokeBoat1.setCruiseSpeed(40.0);

      cokeBoat2 = Car.Create(speeder, -281.1, -737.5, 5.6);
      boatPilot2 = Char.CreateInsideCar(cokeBoat2, PedType.CivMale, CBa);
      cokeBoat2.setHeading(330.0);
      cokeBoat2.goto(-116.7, -458.3, 5.6);
      cokeBoat2.setCruiseSpeed(40.0);

      await asyncWait(1000);

      cokeBoat3 = Car.Create(speeder, -291.8, -750.9, 5.6);
      boatPilot3 = Char.CreateInsideCar(cokeBoat3, PedType.CivMale, CBa);
      cokeBoat3.setHeading(330.0);
      cokeBoat3.goto(-116.7, -458.3, 5.6);
      cokeBoat3.setCruiseSpeed(40.0);

      cokeBoat4 = Car.Create(speeder, -309.5, -686.4, 5.6);
      boatPilot4 = Char.CreateInsideCar(cokeBoat4, PedType.CivMale, CBa);
      cokeBoat4.setHeading(270.0);
      cokeBoat4.goto(90.0, -664.2, 5.6);
      cokeBoat4.setCruiseSpeed(40.0);

      if (Audio.HasMissionAudioLoaded(1)) {
        Audio.PlayMissionAudio(1);
        Text.PrintNow('COK4_8', 5000, TextStyle.BottomRight);
      }
      await asyncWait(2000);
      Text.PrintNow('COK4_28', 5000, TextStyle.BottomRight);
      await asyncWait(3000);

      if (!Car.IsDead($.fastest_boat)) {
        $.fastest_boat.setHeading(270.0);
        $.fastest_boat.setProofs(true, true, true, false, false);
      }
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      Camera.RestoreJumpcut();

      if (Car.IsDead($.fastest_boat)) {
        FAIL('mission_failed');
      }

      while (!$.player1.locateAnyMeans3D(324.0, 604.0, 6.0, 40.0, 40.0, 20.0, false) || !$.player1.isInCar($.fastest_boat)) {
        await asyncWait(0);
        if (Car.IsDead($.fastest_boat)) {
          FAIL('mission_failed');
        }
        if ($.fastest_boat.isUpsidedown() && !Char.IsDead($.buddy)) {
          $.buddy.detachFromCar();
        }
        if (Char.IsDead($.buddy)) {
          Text.PrintNow('COK2_26', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }
        for (const pilot of [boatPilot1, boatPilot2, boatPilot3, boatPilot4]) {
          if (!Char.IsDead(pilot) && pilot.locateAnyMeans3D(324.0, 604.0, 6.0, 30.0, 30.0, 20.0, false)) {
            Text.PrintNow('COK4_32', 5000, TextStyle.BottomRight);
            FAIL('mission_failed');
          }
        }
        if (!Char.IsDead($.buddy)) {
          for (const rival of [cokeBoat1, cokeBoat2, cokeBoat3, cokeBoat4]) {
            if (!Car.IsDead(rival) && $.buddy.locateAnyMeansCar2D(rival, 20.0, 20.0, false)) {
              $.buddy.setObjDestroyCar(rival);
              if (vanceDanceSampPlay === 0 && $.second_two_samples === 1) {
                if ($.audio_is_loading === 0) {
                  Audio.LoadMissionAudio(1, 'COK4_9A' as any);
                  $.audio_is_loading = 1;
                } else if (Audio.HasMissionAudioLoaded(1)) {
                  $.audio_has_loaded = 1;
                }
                if ($.audio_has_loaded === 1) {
                  Audio.PlayMissionAudio(1);
                  Text.PrintNow('COK4_9A', 5000, TextStyle.BottomRight);
                  vanceDanceSampPlay = 1;
                }
              }
            }
          }
        }
        if (TIMERA > 100) {
          if (!Car.IsDead(cokeBoat1)) {
            advanceBoatRoute(cokeBoat1, RACE_ROUTE_1);
          }
          if (!Car.IsDead(cokeBoat2)) {
            advanceBoatRoute(cokeBoat2, RACE_ROUTE_2);
          }
          if (!Car.IsDead(cokeBoat3)) {
            advanceBoatRoute(cokeBoat3, RACE_ROUTE_2);
          }
          if (!Car.IsDead(cokeBoat4)) {
            advanceBoatRoute(cokeBoat4, RACE_ROUTE_1);
          }
          TIMERA = 0;
        }
        if ($.first_two_samples === 0) {
          if ($.audio_is_loading === 0) {
            Audio.LoadMissionAudio(1, 'COK4_1' as any);
            Audio.LoadMissionAudio(2, 'COK4_3' as any);
            $.audio_is_loading = 1;
          } else if (Audio.HasMissionAudioLoaded(1) && Audio.HasMissionAudioLoaded(2)) {
            $.audio_has_loaded = 1;
          }
          if ($.audio_has_loaded === 1) {
            Audio.PlayMissionAudio(1);
            Text.PrintNow('COK4_1', 5000, TextStyle.BottomRight);
            if (Audio.HasMissionAudioFinished(1)) {
              Audio.PlayMissionAudio(2);
              Text.PrintNow('COK4_3', 5000, TextStyle.BottomRight);
              $.first_two_samples = 1;
              $.audio_is_loading = 0;
              $.audio_has_loaded = 0;
              TIMERB = 0;
            }
          }
        }
        if ($.first_two_samples === 1 && $.second_two_samples === 0 && TIMERB > 2000) {
          if ($.audio_is_loading === 0) {
            Audio.LoadMissionAudio(1, 'COK4_4' as any);
            Audio.LoadMissionAudio(2, 'COK4_5' as any);
            $.audio_is_loading = 1;
          } else if (Audio.HasMissionAudioLoaded(1) && Audio.HasMissionAudioLoaded(2)) {
            $.audio_has_loaded = 1;
          }
          if ($.audio_has_loaded === 1) {
            Audio.PlayMissionAudio(1);
            Text.PrintNow('COK4_4', 5000, TextStyle.BottomRight);
            if (Audio.HasMissionAudioFinished(1)) {
              await asyncWait(500);
              Audio.PlayMissionAudio(2);
              Text.PrintNow('COK4_5', 5000, TextStyle.BottomRight);
              $.second_two_samples = 1;
              $.audio_is_loading = 0;
              $.audio_has_loaded = 0;
              TIMERB = 0;
            }
          }
        }
        if ($.player1.locateAnyMeans3D(324.0, 604.0, 6.0, 200.0, 200.0, 20.0, false)) {
          if ($.created_coke_boat === 0) {
            cokeBoat = Car.Create(marquis, 324.0, 604.0, 6.0);
            cokeBoat.setHeading(60.0);
            $.coke_boat_blip_arrow = Blip.AddForCar(cokeBoat);
            $.coke_boat_blip_arrow.changeDisplay(BlipDisplay.MarkerOnly);
            $.created_coke_boat = 1;
          }
          if ($.created_coke_boat === 1 && Car.IsDead(cokeBoat)) {
            Text.PrintNow('COK4_33', 5000, TextStyle.BottomRight);
            FAIL('mission_failed');
          }
        }
      }

      cokeBoatBlip?.remove();
      $.mansion_blip = Blip.AddForCoord(-366.6, -660.1, 5.6);
      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      if (!Car.IsDead($.fastest_boat)) {
        $.fastest_boat.stop();
        $.fastest_boat.setCruiseSpeed(0.0);
      }

      Camera.SetFixedPosition(278.74, 579.153, 26.07, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(279.551, 579.66, 25.78, SwitchType.JumpCut);
      await asyncWait(500);
      Camera.DoFade(1500, 0);
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }
      await loadModels(sparrow, ruger, barrel4, TEC9, UZI);
      Camera.RestoreJumpcut();

      if (!Car.IsDead($.fastest_boat) && $.player1.isInCar($.fastest_boat)) {
        $.player1.warpFromCarToCoord(260.4, -1292.5, -100.0);
        $.fastest_boat.setHealth(1500);
      }
      $.buddy.delete();
      $.buddy = Char.CreateInsideCar($.fastest_boat, PedType.CivMale, SPECIAL03);
      $.buddy.setSuffersCriticalHits(false);
      $.buddy.clearThreatSearch();
      $.buddy.setAsPlayerFriend($.player1, true);
      $.scplayer.attachToCar($.fastest_boat, -0.8, 0.3, 1.7, Facing.Back, 181.0, WeaponType.Ruger);
      Hud.DisplayCounterWithString($.$id.fastboat_health, CounterDisplay.Bar, 'COK4_35');
      updateFastboatHealth();

      if (!Car.IsDead(cokeBoat1)) {
        cokeBoat1.setCoordinates(326.3, 570.9, 5.6);
        cokeBoat1.setHeading(140.0);
        cokeBoat1.goto(286.2, 482.0, 5.6);
        cokeBoat1.setCruiseSpeed(24.0);
        boatShooter1 = Char.Create(PedType.CivMale, CBa, 354.4, 595.0, 9.2);
        boatShooter1.attachToCar(cokeBoat1, -0.8, 0.3, 1.5, Facing.Forward, 181.0, WeaponType.Uzi);
        boatShooter1.setObjDestroyCar($.fastest_boat);
        cokeBoat1.setHealth(1000);
      }
      cokeBoat2?.delete();
      boatPilot2?.delete();
      if (!Car.IsDead(cokeBoat3)) {
        cokeBoat3.setCoordinates(333.0, 560.4, 5.6);
        cokeBoat3.setHeading(140.0);
        cokeBoat3.goto(286.2, 482.0, 5.6);
        cokeBoat3.setCruiseSpeed(24.0);
        boatShooter3 = Char.Create(PedType.CivMale, CBa, 354.4, 597.0, 9.2);
        boatShooter3.attachToCar(cokeBoat3, -0.8, 0.3, 1.5, Facing.Forward, 181.0, WeaponType.Uzi);
        boatShooter3.setObjDestroyCar($.fastest_boat);
        cokeBoat3.setHealth(1000);
      }
      if (!Car.IsDead(cokeBoat4)) {
        cokeBoat4.setCoordinates(292.0, 130.2, 5.6);
        cokeBoat4.setHeading(180.0);
        cokeBoat4.setCruiseSpeed(0.0);
        boatShooter4 = Char.Create(PedType.CivMale, CBa, 354.4, 598.0, 9.2);
        boatShooter4.attachToCar(cokeBoat4, -0.8, 0.3, 1.5, Facing.Forward, 181.0, WeaponType.Uzi);
        boatShooter4.setObjDestroyCar($.fastest_boat);
        cokeBoat4.setHealth(1000);
      }

      $.heli_chopper = Car.Create(sparrow, 473.9, 90.0, 65.0);
      $.heli_chopper.setHeading(180.0);
      $.heli_chopper.freezePosition(true);
      $.heli_chopper.setStabiliser(true);
      boatPilot2 = Char.CreateInsideCar($.heli_chopper, PedType.CivMale, CBa);
      $.boat_pilot5 = Char.Create(PedType.CivMale, CBa, -370.4, -655.0, 9.2);
      $.boat_pilot5.attachToCar($.heli_chopper, 0.8, 0.0, 0.5, Facing.Right, 180.0, WeaponType.Ruger);
      $.heli_chopper.gotoCoords(-231.6, -672.1, 50.0, 100);

      if (Car.IsDead($.fastest_boat)) {
        FAIL('mission_failed');
      }
      $.coke_boat_blip_arrow.remove();
      cokeBoat?.delete();
      releaseModels(marquis);

      $.fastest_boat.setCruiseSpeed(26.0);
      $.fastest_boat.setCoordinates(336.2, 540.9, 5.6);
      $.fastest_boat.setHeading(140.0);
      $.fastest_boat.setProofs(false, true, true, true, false);
      $.buddy.setProofs(false, true, true, true, false);
      $.fastest_boat.goto(286.2, 482.0, 5.6);

      await asyncWait(1500);
      Camera.DoFade(1500, 1);
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      Text.PrintNow('COK4_34', 5000, TextStyle.BottomRight);

      $.audio_is_loading = 0;
      $.audio_has_loaded = 0;
      $.first_two_samples = 0;
      $.second_two_samples = 0;
      $.third_two_samples = 0;
      TIMERB = 0;

      while (!$.player1.locateAnyMeans3D(-378.5, -660.0, 5.6, 16.0, 16.0, 6.0, false)) {
        await asyncWait(0);
        if (Car.IsDead($.fastest_boat)) {
          $.scplayer.detachFromCar();
          $.player1.explodeHead();
          FAIL('mission_failed');
        }
        if ($.fastest_boat.isUpsidedown()) {
          $.scplayer.detachFromCar();
        }
        if ((!$.fastest_boat.isInWater() && $.fastest_boat.isStopped()) || !$.fastest_boat.isHealthGreater(250)) {
          $.fastboat_health = Math.max(1, $.fastest_boat.getHealth() - 1);
          $.fastest_boat.setHealth($.fastboat_health);
        }
        if (Char.IsDead($.buddy)) {
          Text.PrintNow('COK2_26', 5000, TextStyle.BottomRight);
          FAIL('mission_failed');
        }
        updateFastboatHealth();

        if (TIMERA > 300) {
          if (!Char.IsDead(boatPilot1) && !Car.IsDead(cokeBoat1)) {
            if (Char.IsDead(boatPilot3)) {
              cokeBoat1.setCruiseSpeed($.player1.locateAnyMeansCar2D(cokeBoat1, 20.0, 20.0, false) ? 26.0 : 32.0);
            }
            advanceBoatRoute(cokeBoat1, RETURN_ROUTE);
          } else if (!Car.IsDead(cokeBoat1)) {
            cokeBoat1.setCruiseSpeed(0.0);
          }
          if (Char.IsDead(boatShooter1)) {
            boatShooter1.detachFromCar();
          }

          if (!Char.IsDead(boatPilot3) && !Car.IsDead(cokeBoat3)) {
            cokeBoat3.setCruiseSpeed($.player1.locateAnyMeansCar2D(cokeBoat3, 20.0, 20.0, false) ? 26.0 : 32.0);
            advanceBoatRoute(cokeBoat3, RETURN_ROUTE);
          } else if (!Car.IsDead(cokeBoat3)) {
            cokeBoat3.setCruiseSpeed(0.0);
          }
          if (Char.IsDead(boatShooter3)) {
            boatShooter3.detachFromCar();
          }

          if (!Char.IsDead(boatPilot4) && !Car.IsDead(cokeBoat4)) {
            if (TIMERB > 8000) {
              if ($.boat_goto_coords === 0) {
                cokeBoat4.goto(419.5, -21.8, 5.6);
                $.boat_goto_coords = 1;
              }
              cokeBoat4.setCruiseSpeed($.player1.locateAnyMeansCar2D(cokeBoat4, 20.0, 20.0, false) ? 30.0 : 19.0);
              advanceBoatRoute(cokeBoat4, RETURN_ROUTE);
            }
          } else if (!Car.IsDead(cokeBoat4)) {
            cokeBoat4.setCruiseSpeed(0.0);
          }
          if (Char.IsDead(boatShooter4)) {
            boatShooter4.detachFromCar();
          }

          if (!Car.IsDead($.fastest_boat)) {
            advanceBoatRoute($.fastest_boat, RETURN_ROUTE);
          }

          if ($.second_two_samples === 1 && !Car.IsDead($.heli_chopper)) {
            if ($.set_heli_chopper_off === 0) {
              $.heli_chopper.freezePosition(false);
              $.heli_chopper.setForwardSpeed(20.0);
              if (!Char.IsDead($.boat_pilot5)) {
                $.boat_pilot5.setObjDestroyCar($.fastest_boat);
                $.boat_pilot5.setAccuracy(40);
              } else {
                $.boat_pilot5.detachFromCar();
              }
              $.set_heli_chopper_off = 1;
            }
            playerPos = $.player1.getCoordinates();
            $.heli_chopper.gotoCoords(
              playerPos.x,
              playerPos.y - 4.0,
              playerPos.z + 10.0,
              !Char.IsDead(boatPilot2) ? 75 : 0
            );
          }
          TIMERA = 0;
        }

        if ($.first_two_samples === 0) {
          if ($.audio_is_loading === 0) {
            Audio.LoadMissionAudio(1, 'COK4_12' as any);
            Audio.LoadMissionAudio(2, 'COK4_13' as any);
            $.audio_is_loading = 1;
          } else if (Audio.HasMissionAudioLoaded(1) && Audio.HasMissionAudioLoaded(2)) {
            $.audio_has_loaded = 1;
          }
          if ($.audio_has_loaded === 1) {
            Audio.PlayMissionAudio(1);
            Text.PrintNow('COK4_12', 5000, TextStyle.BottomRight);
            if (Audio.HasMissionAudioFinished(1)) {
              await asyncWait(500);
              Audio.PlayMissionAudio(2);
              Text.PrintNow('COK4_13', 5000, TextStyle.BottomRight);
              $.first_two_samples = 1;
              $.audio_is_loading = 0;
              $.audio_has_loaded = 0;
            }
          }
        }

        if ($.player1.locateAnyMeans2D(416.0, -76.1, 40.0, 40.0, false)) {
          if ($.jetty_chars_created === 0 && !Car.IsDead($.fastest_boat)) {
            $.cok4_barrel1 = ScriptObject.Create(barrel4, 396.3, -178.9, 6.4);
            $.cok4_barrel2 = ScriptObject.Create(barrel4, 395.3, -184.6, 6.4);
            $.jetty_char1 = spawnJettyGunman(JETTY_GUNMEN_POS[0]);
            $.jetty_char2 = spawnJettyGunman(JETTY_GUNMEN_POS[1]);
            $.jetty_char3 = spawnJettyGunman(JETTY_GUNMEN_POS[2]);
            $.jetty_char4 = spawnJettyGunman(JETTY_GUNMEN_POS[3]);
            $.jetty_chars_created = 1;
          }
          if ($.first_two_samples === 1 && $.second_two_samples === 0) {
            if ($.audio_is_loading === 0) {
              Audio.LoadMissionAudio(1, 'COK4_20' as any);
              $.audio_is_loading = 1;
            } else if (Audio.HasMissionAudioLoaded(1)) {
              $.audio_has_loaded = 1;
            }
            if ($.audio_has_loaded === 1) {
              Audio.PlayMissionAudio(1);
              Text.PrintNow('COK4_20', 3000, TextStyle.BottomRight);
              if (Audio.HasMissionAudioFinished(1)) {
                $.second_two_samples = 1;
                $.audio_is_loading = 0;
                $.audio_has_loaded = 0;
              }
            }
          }
        }

        if (!Car.IsDead(cokeBoat4) && $.player1.locateAnyMeansCar2D(cokeBoat4, 65.0, 65.0, false)) {
          if ($.second_two_samples === 1 && $.third_two_samples === 0) {
            if ($.audio_is_loading === 0) {
              Audio.LoadMissionAudio(1, 'COK4_19' as any);
              $.audio_is_loading = 1;
            } else if (Audio.HasMissionAudioLoaded(1)) {
              $.audio_has_loaded = 1;
            }
            if ($.audio_has_loaded === 1) {
              Audio.PlayMissionAudio(1);
              Text.PrintNow('COK4_19', 2000, TextStyle.BottomRight);
              if (Audio.HasMissionAudioFinished(1)) {
                $.third_two_samples = 1;
                $.audio_is_loading = 0;
                $.audio_has_loaded = 0;
              }
            }
          }
        }

        if (TIMERB > 6000 && $.first_two_samples === 1) {
          if ($.player1.isShooting() && cokeBoat3.hasBeenDamagedByWeapon(WeaponType.Ruger) && $.eat_it_samp === 0) {
            if ($.audio_is_loading === 0) {
              Audio.LoadMissionAudio(2, 'COK4_16' as any);
              $.audio_is_loading = 1;
            } else if (Audio.HasMissionAudioLoaded(2)) {
              $.audio_has_loaded = 1;
            }
            if ($.audio_has_loaded === 1) {
              Audio.PlayMissionAudio(2);
              Text.PrintNow('COK4_16', 3000, TextStyle.BottomRight);
              if (Audio.HasMissionAudioFinished(2)) {
                $.eat_it_samp = 1;
                $.audio_is_loading = 0;
                $.audio_has_loaded = 0;
              }
            }
          }
          if (
            $.player1.isShooting() &&
            cokeBoat1.hasBeenDamagedByWeapon(WeaponType.Ruger) &&
            $.eat_it_samp === 1 &&
            $.sleep_fish_samp === 0
          ) {
            if ($.audio_is_loading === 0) {
              Audio.LoadMissionAudio(2, 'COK4_15' as any);
              $.audio_is_loading = 1;
            } else if (Audio.HasMissionAudioLoaded(2)) {
              $.audio_has_loaded = 1;
            }
            if ($.audio_has_loaded === 1) {
              Audio.PlayMissionAudio(2);
              Text.PrintNow('COK4_15', 3000, TextStyle.BottomRight);
              if (Audio.HasMissionAudioFinished(2)) {
                $.sleep_fish_samp = 1;
                $.audio_is_loading = 0;
                $.audio_has_loaded = 0;
              }
            }
          }
          if (
            $.third_two_samples === 1 &&
            $.player1.isShooting() &&
            cokeBoat4.hasBeenDamagedByWeapon(WeaponType.Ruger) &&
            $.you_want_some_samp === 0
          ) {
            if ($.audio_is_loading === 0) {
              Audio.LoadMissionAudio(2, 'COK4_14' as any);
              $.audio_is_loading = 1;
            } else if (Audio.HasMissionAudioLoaded(2)) {
              $.audio_has_loaded = 1;
            }
            if ($.audio_has_loaded === 1) {
              Audio.PlayMissionAudio(2);
              Text.PrintNow('COK4_14', 3000, TextStyle.BottomRight);
              $.jetty_char1.delete();
              $.jetty_char2.delete();
              $.jetty_char3.delete();
              $.jetty_char4.delete();
              $.cok4_barrel1.delete();
              $.cok4_barrel2.delete();
              if (Audio.HasMissionAudioFinished(2)) {
                $.you_want_some_samp = 1;
                $.audio_is_loading = 0;
                $.audio_has_loaded = 0;
              }
            }
          }
        }
      }

      if (!Car.IsDead($.fastest_boat)) {
        $.fastest_boat.stop();
        $.fastest_boat.setCruiseSpeed(0.0);
      }
      Camera.DoFade(1000, 0);
      Audio.LoadMissionAudio(1, 'COK4_24' as any);
      Audio.LoadMissionAudio(2, 'COK4_25' as any);
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }

      Streaming.LoadScene(-372.7, -656.7, 6.9);
      for (const ent of [
        cokeBoat1, cokeBoat2, cokeBoat3, cokeBoat4, $.heli_chopper,
        boatPilot1, boatPilot3, boatPilot4, $.boat_pilot5,
        boatShooter1, boatShooter3, boatShooter4,
        $.jetty_char1, $.jetty_char2, $.jetty_char3, $.jetty_char4,
      ]) {
        ent?.delete();
      }
      World.ClearArea(-366.1, -655.2, 6.9, 1.0, true);

      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      if (!Car.IsDead($.fastest_boat)) {
        $.scplayer.detachFromCar();
        $.fastest_boat.setHealth(1000);
        await asyncWait(0);
        World.ClearArea(-372.7, -656.7, 6.9, 1.0, true);
        $.player1.setCoordinates(-372.7, -656.7, 6.9);
        $.player1.setHeading(128.0);
        Camera.SetBehindPlayer();
        $.fastest_boat.setCoordinates(-378.5, -661.0, 5.6);
        $.fastest_boat.setHeading(90.0);
      }

      Camera.SetFixedPosition(-367.062, -660.511, 10.406, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-368.0, -660.319, 10.116, SwitchType.JumpCut);
      await asyncWait(500);
      Camera.DoFade(1000, 1);
      while (Camera.GetFadingStatus()) {
        await asyncWait(0);
      }

      while (!Audio.HasMissionAudioLoaded(1)) {
        await asyncWait(0);
      }
      Audio.PlayMissionAudio(1);
      Text.PrintNow('COK4_24', 5000, TextStyle.Middle);
      while (!Audio.HasMissionAudioFinished(1)) {
        await asyncWait(0);
      }

      Audio.LoadMissionAudio(1, 'COK4_26' as any);
      while (!Audio.HasMissionAudioLoaded(2)) {
        await asyncWait(0);
      }
      Audio.PlayMissionAudio(2);
      Text.PrintNow('COK4_25', 5000, TextStyle.Middle);
      while (!Audio.HasMissionAudioFinished(2)) {
        await asyncWait(0);
      }

      Audio.LoadMissionAudio(2, 'COK4_27' as any);
      while (!Audio.HasMissionAudioLoaded(1)) {
        await asyncWait(0);
      }
      Audio.PlayMissionAudio(1);
      Text.PrintNow('COK4_26', 5000, TextStyle.Middle);
      while (!Audio.HasMissionAudioFinished(1)) {
        await asyncWait(0);
      }

      while (!Audio.HasMissionAudioLoaded(2)) {
        await asyncWait(0);
      }
      Audio.PlayMissionAudio(2);
      Text.PrintNow('COK4_27', 5000, TextStyle.Middle);
      $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
      while (!Audio.HasMissionAudioFinished(2)) {
        await asyncWait(0);
      }

      $.scplayer.setWaitState(WaitState.False, 100);
      Text.ClearPrints();
      if (!Car.IsDead($.fastest_boat)) {
        $.fastest_boat.setCruiseSpeed(50.0);
        $.fastest_boat.goto(-354.3, -836.5, 5.6);
      }
      await asyncWait(3000);
      Camera.RestoreJumpcut();
      $.fastest_boat.delete();

      $.flag_baron_mission4_passed = 1;
      $.clothes_pickup9 = Pickup.CreateClothes(-917.4, 885.1, 11.0, 10);
      $.clothes9_created = 1;
      void cloth8();
      $.baron_contact_blip.remove();
    },
    () => {
      $.timer_mobile_start = Clock.GetGameTimer();
      releaseModels(...ALL_CLEANUP_MODELS);
      $.heli_chopper.markAsNoLongerNeeded();
      Weather.Release();
      $.scplayer.detachFromCar();
      $.buddy.removeElegantly();
      Audio.ClearMissionAudio(1);
      Audio.ClearMissionAudio(2);
      Streaming.UnloadSpecialCharacter(3);
      $.fastest_boat_blip.remove();
      cokeBoatBlip?.remove();
      $.mansion_blip.remove();
      $.coke_boat_blip_arrow.remove();
      Hud.ClearCounter($.$id.fastboat_health);
      World.SetCarDensityMultiplier(1.0);
      World.SetPedDensityMultiplier(1.0);
      Char.SetThreatReactionRangeMultiplier(0.0);
      $.sphere_cok4.remove();
    }
  );
}
