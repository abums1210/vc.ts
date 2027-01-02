import {
  BlipDisplay,
  Button,
  CarLock,
  CounterDisplay,
  DrivingMode,
  ExplosionType,
  Fade,
  Interior,
  PadId,
  PedType,
  PlayerMood,
  ScriptSound,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Transform, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL, timed } from '../../utils';

interface CubanCrewSpec {
  spawn: Transform;
  model: number;
  idleWaitState: WaitState | null;
  attackDelayMs: number;
  boatKind: 'speeder' | 'jetmax' | 'coastg';
  isDriver: boolean;
  waypoints: Array<{ x: number; y: number }>;
  attachOffset: Vec3 | null;
}

interface CubanCrewRuntime {
  flag: number;
  timer: number;
}

const FACING_BACK = 2;

const HAIT2_MODELS = [TOPFUN, RCBARON, SPEEDER, JETMAX, COASTG, CUBAN, CBA, CBB, RUGER];

const TOPFUN_SPAWN: Transform = { x: -808.9448, y: -162.9215, z: 10.0458, heading: 0.0 };
const RC_SPAWN: Transform = { x: -812.0, y: -168.0, z: 10.0457, heading: 180.0 };

const HAIT2_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 4054, key: 'HAT2_1' },
  { time: 7163, key: 'HAT2_2' },
  { time: 11419, key: 'HAT2_3' },
  { time: 13873, key: 'HAT2_4' },
  { time: 16370, key: 'HAT2_5' },
  { time: 22166, key: 'HAT2_6' },
  { time: 28339, key: 'HAT2_7' },
  { time: 30139, key: 'HAT2_8' },
  { time: 34861, key: 'HAT2_9' },
  { time: 37790, key: 'HAT2_10' },
  { time: 42538, key: 'HAT2_11' },
  { time: 51176, key: 'HAT2_12' },
];

const BOAT_ROUTE_POINTS: Vec3[] = [
  { x: -555.308, y: -141.189, z: 6.0 },
  { x: -626.792, y: -78.237, z: 6.0 },
  { x: -649.263, y: -5.788, z: 6.0 },
  { x: -602.947, y: 296.718, z: 6.0 },
  { x: -587.552, y: 427.51, z: 6.0 },
  { x: -528.738, y: 507.634, z: 6.0 },
  { x: -443.897, y: 470.554, z: 6.0 },
  { x: -490.341, y: 377.161, z: 6.0 },
  { x: -602.947, y: 296.718, z: 6.0 },
  { x: -649.263, y: -5.788, z: 6.0 },
  { x: -749.833, y: -327.552, z: 6.0 },
  { x: -750.703, y: -447.009, z: 6.0 },
  { x: -739.379, y: -573.229, z: 6.0 },
  { x: -743.073, y: -674.655, z: 6.0 },
  { x: -710.041, y: -787.354, z: 6.0 },
  { x: -600.638, y: -835.484, z: 6.0 },
  { x: -509.722, y: -756.564, z: 6.0 },
  { x: -571.734, y: -697.569, z: 6.0 },
  { x: -661.336, y: -662.576, z: 6.0 },
  { x: -739.379, y: -573.229, z: 6.0 },
  { x: -750.703, y: -447.009, z: 6.0 },
  { x: -749.833, y: -327.552, z: 6.0 },
  { x: -649.263, y: -5.788, z: 6.0 },
];

const CUBAN_CAR_ROUTE: Vec3[] = [
  { x: -508.7597, y: -311.8881, z: 10.4693 },
  { x: -523.6951, y: -342.9825, z: 10.9509 },
  { x: -761.7885, y: -492.003, z: 14.0889 },
  { x: -942.2122, y: -278.2615, z: 10.3119 },
  { x: -1067.2872, y: -1.6537, z: 11.2119 },
  { x: -964.8415, y: 321.9443, z: 11.0549 },
  { x: -863.3309, y: -261.5879, z: 10.7002 },
  { x: -942.2122, y: -278.2615, z: 10.3119 },
];

const CUBAN_CREW_SPECS: CubanCrewSpec[] = [
  {
    spawn: { x: -535.1575, y: -233.1016, z: 7.2104, heading: 27.113 },
    model: CBA,
    idleWaitState: null,
    attackDelayMs: 3500,
    boatKind: 'speeder',
    isDriver: true,
    waypoints: [{ x: -535.0269, y: -230.2825 }],
    attachOffset: null,
  },
  {
    spawn: { x: -538.0, y: -235.1073, z: 7.2104, heading: 273.988 },
    model: CBA,
    idleWaitState: WaitState.UseAtm,
    attackDelayMs: 3700,
    boatKind: 'speeder',
    isDriver: false,
    waypoints: [
      { x: -537.8747, y: -233.085 },
      { x: -535.1575, y: -233.1016 },
      { x: -535.0269, y: -230.2825 },
    ],
    attachOffset: { x: 0.6462, y: 1.4897, z: 1.3333 },
  },
  {
    spawn: { x: -528.9341, y: -237.8728, z: 7.2056, heading: 6.0796 },
    model: CBB,
    idleWaitState: null,
    attackDelayMs: 3900,
    boatKind: 'speeder',
    isDriver: false,
    waypoints: [
      { x: -535.1575, y: -233.1016 },
      { x: -535.0269, y: -230.2825 },
    ],
    attachOffset: { x: -0.6107, y: 1.4015, z: 1.3205 },
  },
  {
    spawn: { x: -527.7787, y: -236.5049, z: 7.2104, heading: 93.2798 },
    model: CBB,
    idleWaitState: WaitState.SitIdle,
    attackDelayMs: 1200,
    boatKind: 'jetmax',
    isDriver: true,
    waypoints: [
      { x: -524.5031, y: -232.6815 },
      { x: -524.4131, y: -229.7234 },
    ],
    attachOffset: null,
  },
  {
    spawn: { x: -519.8645, y: -242.7792, z: 9.5542, heading: 244.8008 },
    model: CBA,
    idleWaitState: WaitState.CrossRoadLook,
    attackDelayMs: 1500,
    boatKind: 'jetmax',
    isDriver: false,
    waypoints: [
      { x: -524.5031, y: -232.6815 },
      { x: -524.4131, y: -229.7234 },
    ],
    attachOffset: { x: 0.2534, y: -0.2957, z: 1.4395 },
  },
  {
    spawn: { x: -517.9925, y: -243.0342, z: 9.5542, heading: 118.988 },
    model: CBA,
    idleWaitState: null,
    attackDelayMs: 1800,
    boatKind: 'coastg',
    isDriver: true,
    waypoints: [
      { x: -521.9704, y: -240.8421 },
      { x: -522.0861, y: -235.0635 },
      { x: -517.2231, y: -232.8405 },
      { x: -515.7076, y: -230.4083 },
    ],
    attachOffset: null,
  },
  {
    spawn: { x: -509.3864, y: -237.7915, z: 7.2103, heading: 6.0796 },
    model: CBB,
    idleWaitState: WaitState.UseAtm,
    attackDelayMs: 4100,
    boatKind: 'coastg',
    isDriver: false,
    waypoints: [
      { x: -512.1264, y: -237.3874 },
      { x: -512.0654, y: -232.852 },
      { x: -513.3506, y: -230.3167 },
    ],
    attachOffset: { x: -0.1968, y: 2.0053, z: 0.8746 },
  },
  {
    spawn: { x: -519.7886, y: -244.7169, z: 9.5542, heading: 357.2437 },
    model: CBB,
    idleWaitState: null,
    attackDelayMs: 3400,
    boatKind: 'coastg',
    isDriver: false,
    waypoints: [
      { x: -521.9704, y: -240.8421 },
      { x: -522.0861, y: -235.0635 },
      { x: -517.2231, y: -232.8405 },
      { x: -515.7076, y: -230.4083 },
    ],
    attachOffset: { x: 0.0444, y: -1.8993, z: 1.0885 },
  },
];

const crewRuntime: CubanCrewRuntime[] = [];

function initHait2State(): void {
  let i;

  $.flag_player_on_rc_mission = 1;
  $.rc_plane = -1 as any;
  $.no_of_rc_planes_left = 3;
  $.circle_button_pressed = 0;
  $.circle_button_timer = 0;
  $.detonation_timer = 0;
  $.bomb_is_primed_flag = 0;
  $.next_bomb_timer = 0;
  $.player_attacking_flag = 0;
  $.boat_route_counter = 0;
  $.new_boat_using_gosub = 0;
  $.dead_cubans = 0;
  $.button_pressed = 0;
  $.help_counter_h2 = 0;
  $.help_timer_h2 = 0;
  $.player_run_out_of_planes_timer = 0;
  $.player_run_out_of_planes = 0;
  $.cuban_dude13_flag = 0;
  $.cuban_dude13_timer = 0;
  $.cuban_jetmax_flag = 0;
  $.cuban_speeder_flag = 0;
  $.cuban_coastg_flag = 0;
  $.cubangang_car_flag = 0;

  crewRuntime.length = 0;
  for (i = 0; i < CUBAN_CREW_SPECS.length; i++) {
    crewRuntime.push({ flag: 0, timer: 0 });
  }
}

function getCrewChar(index: number): Char {
  if (index === 0) return $.cuban_dude01;
  if (index === 1) return $.cuban_dude02;
  if (index === 2) return $.cuban_dude03;
  if (index === 3) return $.cuban_dude04;
  if (index === 4) return $.cuban_dude05;
  if (index === 5) return $.cuban_dude06;
  if (index === 6) return $.cuban_dude07;
  return $.cuban_dude08;
}

function setCrewChar(index: number, ped: Char): void {
  if (index === 0) $.cuban_dude01 = ped;
  else if (index === 1) $.cuban_dude02 = ped;
  else if (index === 2) $.cuban_dude03 = ped;
  else if (index === 3) $.cuban_dude04 = ped;
  else if (index === 4) $.cuban_dude05 = ped;
  else if (index === 5) $.cuban_dude06 = ped;
  else if (index === 6) $.cuban_dude07 = ped;
  else $.cuban_dude08 = ped;
}

function getCrewBlip(index: number): Blip {
  if (index === 0) return $.cuban_dude01_blip;
  if (index === 1) return $.cuban_dude02_blip;
  if (index === 2) return $.cuban_dude03_blip;
  if (index === 3) return $.cuban_dude04_blip;
  if (index === 4) return $.cuban_dude05_blip;
  if (index === 5) return $.cuban_dude06_blip;
  if (index === 6) return $.cuban_dude07_blip;
  return $.cuban_dude08_blip;
}

function setCrewBlip(index: number, blip: Blip): void {
  if (index === 0) $.cuban_dude01_blip = blip;
  else if (index === 1) $.cuban_dude02_blip = blip;
  else if (index === 2) $.cuban_dude03_blip = blip;
  else if (index === 3) $.cuban_dude04_blip = blip;
  else if (index === 4) $.cuban_dude05_blip = blip;
  else if (index === 5) $.cuban_dude06_blip = blip;
  else if (index === 6) $.cuban_dude07_blip = blip;
  else $.cuban_dude08_blip = blip;
}

function getBoatForKind(kind: 'speeder' | 'jetmax' | 'coastg'): Car {
  if (kind === 'speeder') return $.cuban_speeder;
  if (kind === 'jetmax') return $.cuban_jetmax;
  return $.cuban_coastg;
}

async function playHait2Cutscene(): Promise<void> {
  let lineIdx;
  let line;

  Streaming.SetAreaVisible(Interior.PoliceStation);
  World.SetExtraColors(13, false);
  Streaming.LoadSpecialCharacter(1, 'csplay');
  Streaming.LoadSpecialCharacter(2, 'apoulet');
  Streaming.LoadSpecialModel(CUTOBJ01, 'htable');
  Streaming.LoadSpecialModel(CUTOBJ02, 'drugpak');
  Streaming.LoadSpecialModel(CUTOBJ03, 'kettle');
  Streaming.LoadScene(-962.799, 148.391, 8.355);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasModelLoaded(CUTOBJ01) ||
    !Streaming.HasModelLoaded(CUTOBJ02) ||
    !Streaming.HasModelLoaded(CUTOBJ03)
  ) {
    await asyncWait(0);
  }

  Camera.SetNearClip(0.1);
  World.SetExtraColors(13, false);
  Cutscene.Load('HAT_2');
  Cutscene.SetOffset(-962.799, 148.391, 8.355);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('csplay');
  $.cs_ken = CutsceneObject.Create(SPECIAL02);
  $.cs_ken.setAnim('apoulet');
  $.cs_htable = CutsceneObject.Create(CUTOBJ01);
  $.cs_htable.setAnim('htable');
  $.cs_drugpak = CutsceneObject.Create(CUTOBJ02);
  $.cs_drugpak.setAnim('drugpak');
  $.cs_kettle = CutsceneObject.Create(CUTOBJ03);
  $.cs_kettle.setAnim('kettle');

  World.ClearArea(-962.53, 141.69, 8.25, 1.0, true);
  $.player1.setCoordinates(-962.53, 141.69, 8.25);
  $.player1.setHeading(183.42);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  for (lineIdx = 0; lineIdx < HAIT2_CUTSCENE_LINES.length; lineIdx++) {
    line = HAIT2_CUTSCENE_LINES[lineIdx];
    while ($.cs_time < line.time) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
  }

  while ($.cs_time < 56400) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.Out);
  Text.ClearPrints();

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  while (!Cutscene.HasFinished()) {
    await asyncWait(0);
  }

  World.ClearExtraColors(false);
  Streaming.SetAreaVisible(Interior.MainMap);
  World.SwitchRubbish(true);
  Cutscene.Clear();
  Camera.SetBehindPlayer();

  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ02);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ03);
}

async function waitForPreviewShot(durationMs: number): Promise<boolean> {
  $.game_timer = Clock.GetGameTimer();
  $.timer = $.game_timer + durationMs;
  while ($.game_timer < $.timer) {
    await asyncWait(0);
    $.game_timer = Clock.GetGameTimer();
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      if ($.button_pressed === 1) {
        $.button_pressed = 0;
        return true;
      }
    } else if ($.button_pressed === 0) {
      $.button_pressed = 1;
    }
  }
  return false;
}

async function waitForTopfunAndRunPreview(): Promise<void> {
  let i, spec, ped, skipped;

  Text.PrintNow('HAT2_B1', 15000, TextStyle.Middle);
  $.plane_carrier = Car.Create(TOPFUN, TOPFUN_SPAWN.x, TOPFUN_SPAWN.y, TOPFUN_SPAWN.z);
  $.plane_carrier.setHeading(TOPFUN_SPAWN.heading);
  $.plane_carrier_blip = Blip.AddForCar($.plane_carrier);
  $.plane_carrier.freezePosition(true);

  while (!$.player1.isSittingInCar($.plane_carrier)) {
    await asyncWait(0);
    if (Car.IsDead($.plane_carrier)) {
      FAIL('mission_failed');
    }
  }

  $.plane_carrier_blip.remove();

  $.cuban_jetmax = Car.Create(JETMAX, -524.3332, -227.5792, 5.3);
  $.cuban_jetmax.setHeading(25.0);
  $.cuban_jetmax.anchor(true);
  $.cuban_jetmax.setCruiseSpeed(12.0);
  $.cuban_jetmax_blip = Blip.AddForCar($.cuban_jetmax);

  $.cuban_speeder = Car.Create(SPEEDER, -533.5898, -230.4594, 5.3);
  $.cuban_speeder.setHeading(88.4134);
  $.cuban_speeder.anchor(true);
  $.cuban_speeder.setCruiseSpeed(12.0);

  $.cuban_coastg = Car.Create(COASTG, -514.9578, -230.6103, 5.3);
  $.cuban_coastg.setHeading(265.6394);
  $.cuban_coastg.anchor(true);
  $.cuban_coastg.setCruiseSpeed(12.0);

  $.cubangang_car = Car.Create(CUBAN, -524.328, -255.0365, 9.534);
  $.cubangang_car.setHeading(183.1269);

  for (i = 0; i < CUBAN_CREW_SPECS.length; i++) {
    spec = CUBAN_CREW_SPECS[i];
    ped = Char.Create(PedType.CivMale, spec.model, spec.spawn.x, spec.spawn.y, spec.spawn.z);
    ped.setHeading(spec.spawn.heading);
    ped.setStayInSamePlace(true);
    ped.clearThreatSearch();
    if (spec.idleWaitState !== null) {
      ped.setWaitState(spec.idleWaitState, 100);
    }
    setCrewChar(i, ped);
  }
  Game.SetCharsChatting($.cuban_dude06, $.cuban_dude08, 600000000);

  $.cuban_dude13 = Char.Create(PedType.CivMale, CBB, -524.5753, -251.0094, 9.537);
  $.cuban_dude13.setHeading(185.2318);
  $.cuban_dude13.setStayInSamePlace(true);
  $.cuban_dude13.clearThreatSearch();
  $.cuban_dude13.setWaitState(WaitState.UseAtm, 100);

  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetAllCarsCanBeDamaged(false);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.In);

  Hud.SwitchWidescreen(true);
  Camera.SetFixedPosition(-552.6316, -220.1019, 22.1608, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-551.9008, -220.5808, 21.6745, SwitchType.JumpCut);
  Streaming.LoadScene(-524.1709, -234.6104, 8.1665);
  Text.PrintNow('HAT2_B2', 4500, TextStyle.Middle);

  skipped = await waitForPreviewShot(4500);
  if (!skipped) {
    Camera.SetFixedPosition(-541.3336, -237.3457, 9.8484, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-540.4141, -237.0497, 9.5899, SwitchType.JumpCut);
    Text.PrintNow('HAT2_B4', 4000, TextStyle.Middle);
    await waitForPreviewShot(4000);
  }

  $.button_pressed = 0;
  if (Car.IsDead($.plane_carrier)) {
    FAIL('mission_failed');
  }
  $.plane_carrier.setCoordinates(TOPFUN_SPAWN.x, TOPFUN_SPAWN.y, TOPFUN_SPAWN.z);
  $.player1.setControl(true);
  Camera.RestoreJumpcut();
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Hud.SwitchWidescreen(false);
  Game.SetAllCarsCanBeDamaged(true);
}

function cancelRcPlane(disableControl: boolean): void {
  if (+$.rc_plane === -1) {
    return;
  }
  Rc.RemoveBuggy();
  if (disableControl) {
    $.player1.setControl(false);
  }
  if (ScriptObject.DoesExist($.primed_bomb_1)) {
    $.primed_bomb_1.markAsNoLongerNeeded();
  }
  if (ScriptObject.DoesExist($.falling_bomb_1)) {
    $.falling_bomb_1.markAsNoLongerNeeded();
  }
  $.primed_bomb_1 = -1 as any;
  $.falling_bomb_1 = -1 as any;
  $.rc_plane = -1 as any;
  $.circle_button_pressed = 0;
}

function revealDockTargets(): void {
  let i, ped, blip;

  for (i = 0; i < CUBAN_CREW_SPECS.length; i++) {
    ped = getCrewChar(i);
    if (!Char.IsDead(ped)) {
      blip = Blip.AddForChar(ped);
      blip.changeDisplay(BlipDisplay.BlipOnly);
      blip.changeScale(2);
      setCrewBlip(i, blip);
    }
  }

  if (!Car.IsDead($.cuban_jetmax)) {
    if ($.cuban_jetmax_blip) {
      $.cuban_jetmax_blip.remove();
    }
    $.cuban_jetmax_blip = Blip.AddForCar($.cuban_jetmax);
  }
  if (!Car.IsDead($.cuban_speeder)) {
    if ($.cuban_speeder_blip) {
      $.cuban_speeder_blip.remove();
    }
    $.cuban_speeder_blip = Blip.AddForCar($.cuban_speeder);
  }
  if (!Car.IsDead($.cuban_coastg)) {
    if ($.cuban_coastg_blip) {
      $.cuban_coastg_blip.remove();
    }
    $.cuban_coastg_blip = Blip.AddForCar($.cuban_coastg);
  }
  if (!Char.IsDead($.cuban_dude13)) {
    $.cuban_dude13_blip = Blip.AddForChar($.cuban_dude13);
    $.cuban_dude13_blip.changeDisplay(BlipDisplay.BlipOnly);
    $.cuban_dude13_blip.changeScale(2);
  }

  $.player_attacking_flag = 1;
}

function updateRcPlaneAndBombs(): void {
  let coords;

  if ($.player_run_out_of_planes !== 0) {
    if ($.player_run_out_of_planes_timer < $.game_timer) {
      FAIL('mission_failed');
    }
    return;
  }

  if ($.player1.isSittingInCar($.plane_carrier)) {
    if (!$.player1.isInRemoteMode()) {
      if ($.no_of_rc_planes_left !== 0) {
        if (!World.IsPointObscuredByAMissionEntity(RC_SPAWN.x, RC_SPAWN.y, RC_SPAWN.z, 0.6, 0.6, 1.0)) {
          Rc.GiveModelToPlayer($.player1, RC_SPAWN.x, RC_SPAWN.y, RC_SPAWN.z, RC_SPAWN.heading, rcbaron);
          --$.no_of_rc_planes_left;
          if ($.no_of_rc_planes_left === 2) {
            Hud.DisplayCounterWithString($.$id.no_of_rc_planes_left, CounterDisplay.Number, 'HAT2_B9');
          }
          $.rc_plane = Rc.GetCar($.player1);
          Rc.SetEnableDetonate(false);
          Game.SetPoliceIgnorePlayer($.player1, true);
          $.player1.clearWantedLevel();
          $.player1.setControl(true);
        } else {
          return;
        }
      } else {
        Text.PrintNow('HAT2_B8', 5000, TextStyle.Middle);
        $.player_run_out_of_planes = 1;
        $.player_run_out_of_planes_timer = $.game_timer + 2000;
        return;
      }
    }

    if ($.player1.isInRemoteMode()) {
      if ($.help_counter_h2 === 0) {
        Text.ClearHelp();
        $.controlmode = Pad.GetControllerMode();
        Text.PrintHelp($.controlmode === 3 ? 'PLANE_4' : 'PLANE_H');
        $.help_counter_h2++;
        $.help_timer_h2 = $.game_timer + 6000;
      } else if ($.help_counter_h2 === 1 && $.help_timer_h2 < $.game_timer) {
        Text.ClearHelp();
        $.controlmode = Pad.GetControllerMode();
        Text.PrintHelp($.controlmode === 3 ? 'BOLLOX' : 'HAT2_B3');
        $.help_counter_h2++;
      }

      if (!Car.IsDead($.rc_plane)) {
        if ($.player1.locateInCarCar2D($.rc_plane, 500.0, 750.0, false)) {
          if (!$.player1.locateInCarCar2D($.rc_plane, 450.0, 700.0, false)) {
            Text.PrintNow('HAT2_B6', 100, TextStyle.Middle);
          }
          $.bomb_is_primed_flag = 0;
          coords = $.rc_plane.getCoordinates();
          $.grenade_x = coords.x;
          $.grenade_y = coords.y;
          $.grenade_z = coords.z;

          if (!ScriptObject.DoesExist($.primed_bomb_1)) {
            if ($.game_timer > $.next_bomb_timer) {
              $.primed_bomb_1 = ScriptObject.Create(rcbomb, $.grenade_x, $.grenade_y, $.grenade_z);
              $.primed_bomb_1.setCollision(false);
              $.primed_bomb_1.setDynamic(false);
              $.primed_bomb_z = 0.0;
            }
          } else {
            $.ground_z = World.GetGroundZFor3DCoord($.grenade_x, $.grenade_y, $.grenade_z);
            $.distance_to_ground = $.grenade_z - $.ground_z;
            if ($.distance_to_ground > 0.5) {
              World.SetVisibilityOfClosestObjectOfType($.grenade_x, $.grenade_y, $.grenade_z, 10.0, rcbomb, true);
              $.primed_bomb_z -= timed(0.05);
              if ($.primed_bomb_z < -0.5) {
                $.primed_bomb_z = -0.5;
                $.bomb_is_primed_flag = 1;
              }
            } else {
              $.primed_bomb_z = ($.distance_to_ground - 1.0) * -1.0;
              if ($.primed_bomb_z > 0.0) {
                $.primed_bomb_z = 0.0;
                World.SetVisibilityOfClosestObjectOfType($.grenade_x, $.grenade_y, $.grenade_z, 10.0, rcbomb, false);
              }
            }
            $.primed_bomb_1.placeRelativeToCar($.rc_plane, 0.0, 0.0, $.primed_bomb_z);
          }

          if (Pad.IsInCarFireButtonPressed()) {
            if ($.circle_button_pressed === 0 && $.bomb_is_primed_flag === 1) {
              $.primed_bomb_z -= 0.5;
              $.primed_bomb_1.placeRelativeToCar($.rc_plane, 0.0, 0.0, $.primed_bomb_z);
              $.primed_bomb_1.setDynamic(true);
              $.primed_bomb_1.setCollision(true);
              $.primed_bomb_1.addToVelocity(0.0, 0.0, 0.0);
              $.next_bomb_timer = $.game_timer + 500;
              $.falling_bomb_1 = $.primed_bomb_1;
              $.primed_bomb_1 = -1 as any;
              $.falling_bomb_1.setRecordsCollisions(true);
              $.circle_button_timer = $.game_timer + 250;
              $.detonation_timer = $.game_timer + 3000;
              $.circle_button_pressed = 1;
            }
          } else if ($.circle_button_pressed === 2 && $.game_timer > $.circle_button_timer) {
            $.circle_button_pressed = 0;
          }
        } else {
          cancelRcPlane(true);
        }
      } else {
        cancelRcPlane(false);
      }

      if (Pad.IsButtonPressed(PadId.Pad1, Button.Triangle)) {
        if ($.button_pressed === 1) {
          if (+$.rc_plane !== -1) {
            Text.PrintNow('RCCANX', 2000, TextStyle.Middle);
            cancelRcPlane(false);
          }
          $.button_pressed = 0;
        }
      } else if ($.button_pressed === 0) {
        $.button_pressed = 1;
      }
    }
  } else {
    cancelRcPlane(false);
  }

  if ($.circle_button_pressed === 1 && ScriptObject.DoesExist($.falling_bomb_1)) {
    coords = $.falling_bomb_1.getCoordinates();
    $.grenade_x = coords.x;
    $.grenade_y = coords.y;
    $.grenade_z = coords.z;
    $.ground_z = World.GetGroundZFor3DCoord($.grenade_x, $.grenade_y, $.grenade_z) + 0.5;
    if ($.ground_z < 6.0) {
      $.ground_z = 6.0;
    }
    if ($.falling_bomb_1.hasCollidedWithAnything() || $.game_timer > $.detonation_timer || $.falling_bomb_1.isInWater()) {
      $.falling_bomb_1.setRecordsCollisions(false);
      Fx.AddExplosion($.grenade_x, $.grenade_y, $.grenade_z, ExplosionType.Grenade);
      $.falling_bomb_1.markAsNoLongerNeeded();
      $.falling_bomb_1 = -1 as any;
      $.circle_button_pressed = 2;
    }
  }

  if ($.player_attacking_flag === 0 && ScriptObject.DoesExist($.falling_bomb_1)) {
    if (
      $.falling_bomb_1.isInArea3D(-554.2964, -277.5887, 0.0, -492.513, -212.6366, 20.0, false) ||
      $.player1.isInArea3D(-554.2964, -277.5887, 0.0, -492.513, -212.6366, 20.0, false)
    ) {
      revealDockTargets();
    }
  }
}

function isBoatDriverOrGunnerAlive(boatKind: 'speeder' | 'jetmax' | 'coastg', selfIdx: number): boolean {
  let i, spec;

  for (i = 0; i < selfIdx; i++) {
    spec = CUBAN_CREW_SPECS[i];
    if (spec.boatKind === boatKind && !Char.IsDead(getCrewChar(i))) {
      return true;
    }
  }
  return false;
}

function updateCubanCrew(): void {
  let i, spec, state, ped, blip, boat, finalStep, wpIdx, wp;

  for (i = 0; i < CUBAN_CREW_SPECS.length; i++) {
    spec = CUBAN_CREW_SPECS[i];
    state = crewRuntime[i];
    ped = getCrewChar(i);
    blip = getCrewBlip(i);
    boat = getBoatForKind(spec.boatKind);
    finalStep = spec.waypoints.length + 1;

    if (Char.IsDead(ped)) {
      if (state.flag !== -10) {
        if (blip) {
          blip.remove();
        }
        if (!spec.isDriver) {
          ped.detachFromCar();
        }
        Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
        state.flag = -10;
      }
      ++$.dead_cubans;
      continue;
    }

    if ($.player_attacking_flag !== 1) {
      if (spec.idleWaitState !== null) {
        ped.setWaitState(spec.idleWaitState, 100);
      }
      continue;
    }

    if (state.flag === 0) {
      if (spec.idleWaitState !== null) {
        ped.setWaitState(WaitState.False, 17);
      }
      ped.giveWeapon(WeaponType.Ruger, 9999);
      if (!Car.IsDead($.rc_plane)) {
        ped.setObjDestroyCar($.rc_plane);
        state.timer = $.game_timer + spec.attackDelayMs;
      } else {
        state.timer = $.game_timer - 100;
      }
      state.flag = 1;
    }

    if (state.flag === 1) {
      if (!Car.IsDead($.rc_plane)) {
        ped.setObjDestroyCar($.rc_plane);
      }
      if ($.game_timer > state.timer) {
        if (!Car.IsDead(boat)) {
          ped.setObjNoObj();
          ped.setObjRunToCoord(spec.waypoints[0].x, spec.waypoints[0].y);
          if (spec.waypoints.length === 1) {
            state.timer = $.game_timer + 700;
          }
          state.flag = 2;
        } else {
          state.flag = 100;
        }
      }
    }

    if (state.flag >= 2 && state.flag < finalStep) {
      wpIdx = state.flag - 2;
      if (wpIdx < spec.waypoints.length - 1) {
        wp = spec.waypoints[wpIdx];
        if (ped.locateOnFoot2D(wp.x, wp.y, 1.0, 1.0, false)) {
          if (!Car.IsDead(boat)) {
            wp = spec.waypoints[wpIdx + 1];
            ped.setObjRunToCoord(wp.x, wp.y);
            if (wpIdx + 1 === spec.waypoints.length - 1) {
              state.timer = $.game_timer + 700;
            }
            state.flag++;
          } else {
            state.flag = 100;
          }
        }
      }
    }

    if (state.flag === finalStep) {
      if (!Car.IsDead(boat) && boat.isHealthGreater(250)) {
        if ($.game_timer > state.timer) {
          if (!spec.isDriver && spec.attachOffset && isBoatDriverOrGunnerAlive(spec.boatKind, i)) {
            ped.attachToCar(
              boat,
              spec.attachOffset.x,
              spec.attachOffset.y,
              spec.attachOffset.z,
              FACING_BACK,
              360.0,
              WeaponType.Ruger
            );
            if (blip) {
              blip.remove();
            }
            state.flag = 100;
          } else {
            if (blip) {
              blip.remove();
            }
            ped.delete();
            ped = Char.CreateInsideCar(boat, PedType.CivMale, spec.model);
            setCrewChar(i, ped);
            state.flag = finalStep + 1;
          }
        }
      } else {
        state.flag = 100;
      }
    }

    if (state.flag === 100 && !Car.IsDead($.rc_plane)) {
      ped.setObjDestroyCar($.rc_plane);
    }
  }
}

function updateCubanCarEscaper(): void {
  let wp;

  if (!Char.IsDead($.cuban_dude13)) {
    if ($.player_attacking_flag === 1) {
      if ($.cuban_dude13_flag === 0) {
        $.cuban_dude13.setWaitState(WaitState.False, 17);
        $.cuban_dude13.giveWeapon(WeaponType.Ruger, 9999);
        if (!Car.IsDead($.rc_plane)) {
          $.cuban_dude13.setObjDestroyCar($.rc_plane);
          $.cuban_dude13_timer = $.game_timer + 7000;
        } else {
          $.cuban_dude13_timer = $.game_timer - 100;
        }
        $.cuban_dude13_flag = 1;
      }
      if ($.cuban_dude13_flag === 2) {
        if (!Car.IsDead($.rc_plane)) {
          $.cuban_dude13.setObjDestroyCar($.rc_plane);
        }
        if ($.game_timer > $.cuban_dude13_timer) {
          if (!Car.IsDead($.cubangang_car) && $.cubangang_car.isHealthGreater(250)) {
            $.cuban_dude13.setObjNoObj();
            $.cuban_dude13_blip.changeDisplay(BlipDisplay.Both);
            $.cuban_dude01_blip.changeScale(3);
            Text.PrintNow('HAT2_B7', 6000, TextStyle.Middle);
            $.cuban_dude13.setObjEnterCarAsDriver($.cubangang_car);
            $.cuban_dude13_flag = 3;
          } else {
            $.cuban_dude13_flag = 100;
          }
        }
      }
      if ($.cuban_dude13_flag === 3) {
        if (!Car.IsDead($.cubangang_car) && $.cubangang_car.isHealthGreater(250)) {
          if ($.cuban_dude13.isInCar($.cubangang_car)) {
            $.cuban_dude13_flag = 4;
          }
        } else {
          $.cuban_dude13_flag = 100;
        }
      }
      if ($.cuban_dude13_flag === 100 && !Car.IsDead($.rc_plane)) {
        $.cuban_dude13.setObjDestroyCar($.rc_plane);
      }
    }
  } else {
    if ($.cuban_dude13_flag !== -10) {
      if ($.cuban_dude13_blip) {
        $.cuban_dude13_blip.remove();
      }
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      $.cuban_dude13_flag = -10;
    }
    ++$.dead_cubans;
  }

  if (!Car.IsDead($.cubangang_car)) {
    if ($.cubangang_car_flag === 0) {
      if ($.cuban_dude13_flag === 4 && !Char.IsDead($.cuban_dude13)) {
        wp = CUBAN_CAR_ROUTE[0];
        $.cubangang_car.setStraightLineDistance(200);
        $.cubangang_car.gotoCoordinatesAccurate(wp.x, wp.y, wp.z);
        $.cubangang_car.setCruiseSpeed(15.0);
        $.cubangang_car.setDrivingStyle(DrivingMode.AvoidCars);
        $.cubangang_car_flag = 1;
      }
    } else {
      wp = CUBAN_CAR_ROUTE[$.cubangang_car_flag - 1];
      if ($.cubangang_car.locate2D(wp.x, wp.y, $.cubangang_car_flag === 2 ? 4.0 : 6.0, $.cubangang_car_flag === 2 ? 4.0 : 6.0, false)) {
        if ($.cubangang_car_flag === 2) {
          $.cubangang_car.setStraightLineDistance(20);
          $.cubangang_car.setCruiseSpeed(20.0);
        }
        wp = CUBAN_CAR_ROUTE[$.cubangang_car_flag];
        $.cubangang_car.gotoCoordinatesAccurate(wp.x, wp.y, wp.z);
        $.cubangang_car_flag = $.cubangang_car_flag === 7 ? 4 : $.cubangang_car_flag + 1;
      }
    }
  }

  if (Car.IsDead($.cuban_jetmax) && Car.IsDead($.cuban_speeder) && Car.IsDead($.cuban_coastg)) {
    if ($.cuban_dude13_flag === 1) {
      $.cuban_dude13_flag = 2;
    }
  }
}

function advanceLeadBoatRoute(boat: Car): void {
  let pt, nextPt;

  if ($.boat_route_counter === 0) {
    pt = BOAT_ROUTE_POINTS[0];
    boat.goto(pt.x, pt.y, pt.z);
    $.boat_route_counter = 1;
    $.new_boat_using_gosub = 0;
    return;
  }

  pt = BOAT_ROUTE_POINTS[$.boat_route_counter - 1];
  if (boat.locate3D(pt.x, pt.y, pt.z, 6.0, 6.0, 6.0, false) || $.new_boat_using_gosub === 1) {
    nextPt = BOAT_ROUTE_POINTS[$.boat_route_counter];
    boat.goto(nextPt.x, nextPt.y, nextPt.z);
    $.boat_route_counter = $.boat_route_counter === 22 ? 3 : $.boat_route_counter + 1;
    $.new_boat_using_gosub = 0;
  }
}

function matchBoatHeading(boat: Car, leader: Car, currentHeading: number): void {
  let leaderHeading, diff, nextHeading;

  leaderHeading = leader.getHeading();
  nextHeading = currentHeading;
  diff = leaderHeading - nextHeading;
  if (diff < -180.0) {
    diff += 360.0;
  }
  if (diff > 180.0) {
    diff -= 360.0;
  }
  if (diff < 0.0) {
    nextHeading += timed(1.0);
  } else {
    nextHeading -= timed(1.0);
  }
  if (diff > 5.0 || diff < -5.0) {
    boat.setHeading(nextHeading);
  }
}

function followLeaderBoat(boat: Car, leader: Car, offset: Vec3, use3DClose: boolean): void {
  let target, isClose;

  target = leader.getOffsetInWorldCoords(offset.x, offset.y, offset.z);
  isClose = use3DClose
    ? boat.locate3D(target.x, target.y, 6.0, 5.0, 5.0, 5.0, false)
    : boat.locate2D(target.x, target.y, 4.0, 4.0, false);

  if (isClose) {
    boat.setCruiseSpeed(2.0);
    matchBoatHeading(boat, leader, boat.getHeading());
  } else if (boat.locate2D(target.x, target.y, 10.0, 10.0, false)) {
    boat.setCruiseSpeed(12.0);
    matchBoatHeading(boat, leader, boat.getHeading());
  } else {
    boat.setCruiseSpeed(20.0);
  }
  boat.goto(target.x, target.y, 6.0);
}

function updateBoats(): void {
  if (!Car.IsDead($.cuban_jetmax)) {
    if ($.cuban_jetmax_flag === 0) {
      if (
        (crewRuntime[3].flag === 4 || Char.IsDead($.cuban_dude04)) &&
        (crewRuntime[4].flag === 4 || crewRuntime[4].flag === 100 || Char.IsDead($.cuban_dude05)) &&
        (crewRuntime[3].flag === 4 || crewRuntime[4].flag === 4)
      ) {
        $.cuban_jetmax_flag = 1;
        Text.PrintNow('HAT2_B5', 5000, TextStyle.Middle);
        $.cuban_jetmax_blip.remove();
        $.cuban_jetmax_blip = Blip.AddForCar($.cuban_jetmax);
      }
    }
    if ($.cuban_jetmax_flag === 1) {
      advanceLeadBoatRoute($.cuban_jetmax);
    }
  } else {
    if ($.cuban_jetmax_blip) {
      $.cuban_jetmax_blip.remove();
    }
    ++$.dead_cubans;
  }

  if (!Car.IsDead($.cuban_speeder)) {
    if ($.cuban_speeder_flag === 0) {
      if (
        (crewRuntime[0].flag === 3 || Char.IsDead($.cuban_dude01)) &&
        (crewRuntime[1].flag === 5 || crewRuntime[1].flag === 100 || Char.IsDead($.cuban_dude02)) &&
        (crewRuntime[2].flag === 4 || crewRuntime[2].flag === 100 || Char.IsDead($.cuban_dude03)) &&
        (crewRuntime[0].flag === 3 || crewRuntime[1].flag === 5 || crewRuntime[2].flag === 4)
      ) {
        $.cuban_speeder_flag = 1;
        Text.PrintNow('HAT2_B5', 5000, TextStyle.Middle);
        if ($.cuban_speeder_blip) {
          $.cuban_speeder_blip.remove();
        }
        $.cuban_speeder_blip = Blip.AddForCar($.cuban_speeder);
      }
    }
    if ($.cuban_speeder_flag === 1 && ($.cuban_jetmax_flag > 0 || Car.IsDead($.cuban_jetmax))) {
      if (!Car.IsDead($.cuban_jetmax)) {
        followLeaderBoat($.cuban_speeder, $.cuban_jetmax, { x: -10.879, y: -15.176, z: 0.0 }, true);
      } else {
        if ($.boat_route_counter !== 0) {
          --$.boat_route_counter;
          $.new_boat_using_gosub = 1;
        }
        $.cuban_speeder.setCruiseSpeed(12.0);
        $.cuban_speeder_flag = 2;
      }
    }
    if ($.cuban_speeder_flag === 2) {
      advanceLeadBoatRoute($.cuban_speeder);
    }
  } else {
    if ($.cuban_speeder_blip) {
      $.cuban_speeder_blip.remove();
    }
    ++$.dead_cubans;
  }

  if (!Car.IsDead($.cuban_coastg)) {
    if ($.cuban_coastg_flag === 0) {
      if (
        (crewRuntime[5].flag === 6 || Char.IsDead($.cuban_dude06)) &&
        (crewRuntime[6].flag === 7 || crewRuntime[6].flag === 100 || Char.IsDead($.cuban_dude07)) &&
        (crewRuntime[7].flag === 6 || crewRuntime[7].flag === 100 || Char.IsDead($.cuban_dude08)) &&
        (crewRuntime[5].flag === 6 || crewRuntime[6].flag === 7 || crewRuntime[7].flag === 6)
      ) {
        $.cuban_coastg_flag = 1;
        Text.PrintNow('HAT2_B5', 5000, TextStyle.Middle);
        if ($.cuban_coastg_blip) {
          $.cuban_coastg_blip.remove();
        }
        $.cuban_coastg_blip = Blip.AddForCar($.cuban_coastg);
      }
    }
    if ($.cuban_coastg_flag === 1) {
      if (!Car.IsDead($.cuban_jetmax)) {
        followLeaderBoat($.cuban_coastg, $.cuban_jetmax, { x: 11.702, y: -13.377, z: 0.0 }, true);
      } else if (!Car.IsDead($.cuban_speeder)) {
        followLeaderBoat($.cuban_coastg, $.cuban_speeder, { x: 11.702, y: -13.377, z: 0.0 }, false);
      } else {
        if ($.boat_route_counter !== 0) {
          --$.boat_route_counter;
          $.new_boat_using_gosub = 1;
        }
        $.cuban_coastg.setCruiseSpeed(12.0);
        $.cuban_coastg_flag = 2;
      }
    }
    if ($.cuban_coastg_flag === 2) {
      advanceLeadBoatRoute($.cuban_coastg);
    }
  } else {
    if ($.cuban_coastg_blip) {
      $.cuban_coastg_blip.remove();
    }
    ++$.dead_cubans;
  }
}

async function runHait2Body(): Promise<void> {
  initHait2State();
  await playHait2Cutscene();

  $.player1.setMood(PlayerMood.Calm, 60000);
  Streaming.LoadScene(-962.53, 141.69, 8.25);
  await loadModels(...HAIT2_MODELS);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.In);

  await waitForTopfunAndRunPreview();

  while (!$.player1.isDead()) {
    await asyncWait(0);
    $.game_timer = Clock.GetGameTimer();
    if (Car.IsDead($.plane_carrier)) {
      FAIL('mission_failed');
    }

    updateRcPlaneAndBombs();
    $.dead_cubans = 0;
    updateCubanCrew();
    updateCubanCarEscaper();
    updateBoats();

    if ($.dead_cubans === 12) {
      $.flag_haitian_mission2_passed = 1;
      if (Game.IsGerman() && $.haitian_contact_blip) {
        $.haitian_contact_blip.remove();
      }
      return;
    }
  }
}

function cleanupHait2(): void {
  let i, blip;

  cancelRcPlane(false);
  if (!Car.IsDead($.plane_carrier)) {
    $.plane_carrier.lockDoors(CarLock.Unlocked);
  }

  releaseModels(...HAIT2_MODELS);

  if ($.plane_carrier_blip) $.plane_carrier_blip.remove();
  if ($.cuban_jetmax_blip) $.cuban_jetmax_blip.remove();
  if ($.cuban_speeder_blip) $.cuban_speeder_blip.remove();
  if ($.cuban_coastg_blip) $.cuban_coastg_blip.remove();
  for (i = 0; i < CUBAN_CREW_SPECS.length; i++) {
    blip = getCrewBlip(i);
    if (blip) {
      blip.remove();
    }
  }
  if ($.cuban_dude13_blip) $.cuban_dude13_blip.remove();

  $.timer_mobile_start = Clock.GetGameTimer();
  Hud.ClearCounter($.$id.no_of_rc_planes_left);
  $.flag_player_on_rc_mission = 0;
}

export default async function () {
  await runMission(
    {
      name: 'side/hait2.ts',
      textTable: 'HAIT2',
      passedKey: 'HAT_2',
      reward: 2000,
      progress: 1,
      dropoff: { x: -957.904, y: 122.843, z: 8.278, heading: 356.948 },
    },
    runHait2Body,
    cleanupHait2
  );
}
