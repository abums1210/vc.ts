import {
  BlipColor,
  CoronaType,
  CounterDisplay,
  ExplosionType,
  FlareType,
  ParticleObject,
  PlayerMood,
  ScriptSound,
  TextStyle,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  loadModels,
  releaseModels,
  runCutscene,
  runMission,
  type Transform,
  type Vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface FlyerRoute {
  start: Vec3;
  end: Vec3;
  state: number;
  blip: Blip | null;
}

const DROPOFF: Transform = { x: 21.489, y: 966.28, z: 9.5, heading: 172.7 };

let flyerRoutes: FlyerRoute[] = [];

/** Create the 6 flyer distribution routes with start and end coordinates. */
function initFlyerRoutes(): FlyerRoute[] {
  return [
    { start: { x: -703.0, y: -1496.0, z: 45.0 }, end: { x: -872.0, y: -574.0, z: 55.0 }, state: 0, blip: null },
    { start: { x: -601.0, y: 660.0, z: 44.0 }, end: { x: -354.2, y: 1088.0, z: 47.0 }, state: 0, blip: null },
    { start: { x: -464.2, y: 1459.3, z: 40.0 }, end: { x: -861.4, y: 1084.8, z: 54.5 }, state: 0, blip: null },
    { start: { x: -872.8, y: 805.8, z: 35.0 }, end: { x: -1070.8, y: 88.0, z: 35.0 }, state: 0, blip: null },
    { start: { x: -1130.2, y: -182.7, z: 36.0 }, end: { x: -1433.8, y: -807.1, z: 45.5 }, state: 0, blip: null },
    { start: { x: -867.4, y: -343.2, z: 40.0 }, end: { x: -771.9, y: 304.6, z: 50.1 }, state: 0, blip: null },
  ];
}

/** Play the Film Studio intro cutscene (porn_2) and spawn the Skimmer seaplane. */
async function playStudioIntroCutscene(): Promise<void> {
  let isAussie: boolean, lines: { time: number; key: string }[];

  isAussie = Game.IsAustralian();
  lines = [
    { time: 6922, key: 'POR2_A' },
    { time: 8243, key: 'POR2_B' },
    { time: 13374, key: 'POR2_C' },
    { time: 17692, key: 'POR2_D' },
    { time: 21037, key: 'POR2_E' },
    { time: 23916, key: 'POR2_F' },
    { time: 26964, key: 'POR2_G' },
    { time: 28660, key: 'POR2_Q' },
    { time: 30017, key: 'POR2_H' },
    { time: 33395, key: 'POR2_I' },
    { time: 35819, key: 'POR2_J' },
    { time: 38651, key: 'POR2_K' },
    { time: 40472, key: 'POR2_L' },
    { time: 43374, key: 'POR2_M' },
    { time: 46300, key: 'POR2_N' },
    { time: 47862, key: 'POR2_O' },
  ];
  if (!isAussie) {
    lines.push({ time: 49597, key: 'POR2_P' });
  }

  await runCutscene({
    name: 'porn_2',
    offset: { x: -69.128, y: 920.965, z: 9.764 },
    sceneLoadPos: { x: -86.0, y: 929.0, z: 9.764 },
    playerPos: { x: -66.0, y: 933.04, z: 10.2, heading: 275.6 },
    fadeInMs: 1500,
    fadeOutMs: 1500,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSdirec', anim: 'CSdirec' },
      { slot: 3, specialId: SPECIAL03, model: 'CSMerc', anim: 'CSMerc' },
      { slot: 4, specialId: SPECIAL04, model: 'crewa', anim: 'crewa' },
      { slot: 5, specialId: SPECIAL05, model: 'crewb', anim: 'crewb' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'scenery', anim: 'scenery' },
      { cutObjId: CUTOBJ02, model: 'drchair', anim: 'drchair' },
    ],
    lines,
    endTime: isAussie ? 49697 : 53376,
  });

  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);
  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Streaming.LoadScene(-67.0, 939.297, 10.94);
  Camera.SetBehindPlayer();
  $.player1.setMood(PlayerMood.Calm, 60000);

  await loadModels(SKIMMER);
  Weather.ForceNow(WeatherType.ExtraSunny);

  $.dildodo = Car.Create(SKIMMER, -141.1, 1030.4, 7.5);
  $.dildodo.setHeading(180.0);
  $.blip_dildodo = Blip.AddForCar($.dildodo);

  Camera.DoFade(1500, 1);
  Text.PrintNow('POR2_01', 7000, TextStyle.Middle);
  Text.Print('POR2_05', 5000, TextStyle.Middle);
}

/** Remove all route blips and re-add active or available route blips. */
function refreshRouteBlips(): void {
  let i: number, activeIdx: number, route: FlyerRoute;

  activeIdx = -1;
  for (i = 0; i < flyerRoutes.length; i++) {
    flyerRoutes[i].blip?.remove();
    flyerRoutes[i].blip = null;
    if (flyerRoutes[i].state === 1) {
      activeIdx = i;
    }
  }

  if (activeIdx !== -1) {
    route = flyerRoutes[activeIdx];
    route.blip = Blip.AddForCoord(route.end.x, route.end.y, route.end.z);
    route.blip.changeColor(BlipColor.Red);
    return;
  }

  for (i = 0; i < flyerRoutes.length; i++) {
    route = flyerRoutes[i];
    if (route.state === 0) {
      route.blip = Blip.AddForCoord(route.start.x, route.start.y, route.start.z);
      route.blip.changeColor(BlipColor.LightBlue);
    }
  }
}

/** Spawn flyer particle trails beneath the Skimmer. */
function spawnFlyerBurst(count: number): void {
  let i: number, pos: Vec3;

  for (i = 0; i < count; i++) {
    pos = $.dildodo.getOffsetInWorldCoords(0.0, -2.0, -2.0);
    Fx.CreateSingleParticle(ParticleObject.DryIce, pos.x, pos.y, pos.z, 0.0, 0.0, 0.0, 0.8);
  }
}

/** Wait until the player boards the Skimmer seaplane. */
async function waitForPlayerInSkimmer(): Promise<void> {
  while (true) {
    await asyncWait(0);
    if (Car.IsDead($.dildodo)) {
      return FAIL('mission_failed');
    }
    if ($.player1.isInCar($.dildodo)) {
      $.blip_dildodo.remove();
      Text.PrintNow('POR2_02', 5000, TextStyle.Middle);
      Text.Print('POR2_03', 5000, TextStyle.Middle);
      refreshRouteBlips();
      TIMERA = 0;
      TIMERB = 0;
      Hud.DisplayCounterWithString($.$id.dildo_fuel, CounterDisplay.Bar, 'DILDO');
      return;
    }
  }
}

/** Fly through all 6 flyer routes before running out of fuel or exiting too long. */
async function runFlyerDistribution(): Promise<void> {
  let i: number, route: FlyerRoute, pos: Vec3, bursts: number, timeLimit: number, now: number;

  while ($.dildo_check_counter > 0) {
    await asyncWait(0);
    if (Car.IsDead($.dildodo)) {
      return FAIL('mission_failed');
    }

    if ($.player1.isInCar($.dildodo) && $.plane_help_done === 0) {
      $.controlmode = Pad.GetControllerMode();
      Text.PrintHelp($.controlmode === 3 ? 'PLANE_4' : 'PLANE_H');
      $.plane_help_done = 1;
    }

    if ($.particle_effect_ok === 0) {
      for (i = 0; i < flyerRoutes.length; i++) {
        route = flyerRoutes[i];
        if (route.state !== 0) {
          continue;
        }
        if (!$.player1.locateAnyMeans3D(route.start.x, route.start.y, route.start.z, 10.0, 10.0, 10.0, false)) {
          Fx.DrawCorona(route.start.x, route.start.y, route.start.z, 5.5, CoronaType.Circle, FlareType.None, 0, 0, 255);
        } else {
          Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
          route.state = 1;
          $.particle_effect_ok = 1;
          refreshRouteBlips();
          break;
        }
      }
    } else {
      bursts = Math.floor(Math.random() * 6) + 1;
      if (bursts <= 3) {
        spawnFlyerBurst(bursts);
      }
      for (i = 0; i < flyerRoutes.length; i++) {
        route = flyerRoutes[i];
        if (route.state !== 1) {
          continue;
        }
        if (!$.player1.locateAnyMeans3D(route.end.x, route.end.y, route.end.z, 10.0, 10.0, 10.0, false)) {
          Fx.DrawCorona(route.end.x, route.end.y, route.end.z, 5.5, CoronaType.Circle, FlareType.None, 255, 0, 0);
        } else {
          $.dildo_check_counter--;
          Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
          route.state = 2;
          $.particle_effect_ok = 0;
          refreshRouteBlips();
          break;
        }
      }
    }

    if (!$.player1.isInCar($.dildodo)) {
      $.p2game_timer = Clock.GetGameTimer();
      timeLimit = $.dildo_fuel * 5000;
      if ($.p2game_time_flag === 0) {
        $.p2game_timer_start = $.p2game_timer;
        $.p2copcar_timer = timeLimit > 30000 ? 30000 : timeLimit;
        $.p2game_time_flag = 1;
      }
      now = Clock.GetGameTimer();
      $.p2copcar_timer -= now - $.p2game_timer_start;
      $.p2game_timer_start = now;
      $.p2timer_in_secs = $.p2copcar_timer / 1000;
      Text.PrintWithNumberNow('PORN2_9', $.p2timer_in_secs, 200, TextStyle.Middle);
      if ($.p2timer_in_secs < 1) {
        if ($.p2in_copcar_nice_timer < $.p2game_timer) {
          Text.PrintNow('TAXI2', 3000, TextStyle.Middle);
          return FAIL('mission_failed');
        }
      } else {
        $.p2in_copcar_nice_timer = $.p2game_timer + 1000;
      }
    } else {
      $.p2game_time_flag = 0;
    }

    if ($.dildodo.isUpsidedown() && $.dildodo.isStopped()) {
      $.flag_dildodo_upsidedown = 1;
    }
    if (!$.player1.isInCar($.dildodo) && $.flag_player_not_in_dildodo === 0 && $.flag_dildodo_upsidedown === 0) {
      $.blip_dildodo = Blip.AddForCar($.dildodo);
      for (i = 0; i < flyerRoutes.length; i++) {
        flyerRoutes[i].blip?.remove();
        flyerRoutes[i].blip = null;
      }
      $.flag_player_not_in_dildodo = 1;
    } else if ($.player1.isInCar($.dildodo) && $.flag_player_not_in_dildodo === 1) {
      $.blip_dildodo.remove();
      refreshRouteBlips();
      Text.ClearPrints();
      $.flag_player_not_in_dildodo = 0;
    }

    if ($.dildo_fuel === 0) {
      if ($.player1.isInCar($.dildodo)) {
        $.player1.setControl(false);
      }
      if (TIMERB > 3000) {
        $.dildodo.setCanBeDamaged(true);
        $.dildodo.explode();
        pos = $.dildodo.getCoordinates();
        Fx.AddExplosion(pos.x, pos.y, pos.z, ExplosionType.Rocket);
        Fx.AddExplosion(pos.x, pos.y, pos.z, ExplosionType.HeliBomb);
        Fx.AddExplosion(pos.x, pos.y, pos.z, ExplosionType.Molotov);
        Fx.AddExplosion(pos.x, pos.y, pos.z, ExplosionType.Heli);
        Fx.AddMovingParticleEffect(ParticleObject.FireballAndSmoke, pos.x, pos.y, pos.z, 0.1, 0.0, 0.2, 0.8, 0, 0, 0, 11000);
        return FAIL('mission_failed');
      }
    }

    if ($.dildo_fuel > 0) {
      if (TIMERB > 5000) {
        $.dildo_fuel--;
        TIMERB = 0;
      }
      if ($.dildo_fuel < 10) {
        if (!Car.IsDead($.dildodo) && $.player1.isInCar($.dildodo)) {
          Text.PrintNow('POR2_04', 5000, TextStyle.Middle);
        } else {
          Text.ClearThisPrint('POR2_04');
        }
        if (TIMERA > 1000) {
          pos = $.dildodo.getCoordinates();
          Sound.AddOneOffSound(pos.x, pos.y, pos.z, ScriptSound.SoundSeaplaneLowFuel);
          TIMERA = 0;
        }
      }
    }
  }

  Text.ClearPrints();
  World.AddPornLeafletToRubbish(true);
  $.gen_car100.switch(101);
  $.flag_porn_mission2_passed = 1;
}

async function body(): Promise<void> {
  Text.ClearThisPrint('M_FAIL');
  $.dildo_check_counter = 6;
  $.particle_effect_ok = 0;
  $.dildo_fuel = 100;
  $.flag_player_not_in_dildodo = 0;
  $.flag_dildodo_upsidedown = 0;
  $.p2game_time_flag = 0;
  $.p2in_copcar_nice_timer = 0;
  flyerRoutes = initFlyerRoutes();

  await playStudioIntroCutscene();
  await waitForPlayerInSkimmer();
  await runFlyerDistribution();
}

function cleanup(): void {
  let i: number;

  $.player1.setControl(true);
  releaseModels(SKIMMER);
  Hud.ClearCounter($.$id.dildo_check_counter);
  Hud.ClearCounter($.$id.dildo_fuel);
  $.blip_dildodo?.remove();
  for (i = 0; i < flyerRoutes.length; i++) {
    flyerRoutes[i].blip?.remove();
    flyerRoutes[i].blip = null;
  }
  $.timer_mobile_start = Clock.GetGameTimer();
  Weather.Release();
}

export default async function (): Promise<void> {
  await runMission(
    {
      name: 'assets/porn2.ts',
      textTable: 'PORN2',
      dropoff: DROPOFF,
      reward: 2000,
      passedKey: 'PORN_2',
      progress: 1,
    },
    body,
    cleanup
  );
}
