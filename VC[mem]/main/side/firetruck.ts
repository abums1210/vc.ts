import {
  BlipDisplay,
  Button,
  CarMission,
  CounterDisplay,
  DrivingMode,
  PadId,
  ScriptSound,
  TextStyle,
  TimerDirection,
} from '../../../.config/vc.enums.mts';
import { type Vec3 } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface Rect2D {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface FireCarSlot {
  car: Car;
  fire: ScriptFire;
  blip: Blip | null;
  flag: number;
}

interface FirePedSlot {
  ped: Char;
  fire: ScriptFire | null;
  blip: Blip | null;
  flag: number;
}

interface FireSceneCoords {
  points: Vec3[];
  distFromPlayer: number;
}

const FIRE_CAR_MODELS = [
  SENTINEL,
  MOONBEAM,
  WASHING,
  LANDSTAL,
  PEREN,
  ADMIRAL,
  GLENDALE,
  OCEANIC,
  REGINA,
  PONY,
  TAXI,
  CABBIE,
  RUMPO,
  GANGBUR,
  PATRIOT,
  BURRITO,
  KAUFMAN,
  GREENWOO,
  SENTXS,
];

const FIRE_ZONES = [
  'VICE_C',
  'BEACH1',
  'BEACH2',
  'BEACH3',
  'GOLFC',
  'STARI',
  'DOCKS',
  'HAVANA',
  'HAITI',
  'PORNI',
  'DTOWN',
  'A_PORT',
];

const FIRE_BLOCKED_RECTS: Rect2D[] = [
  { minX: -1905.785, maxX: -1105.785, minY: 745.678, maxY: 1773.513 },
  { minX: -265.018, maxX: 170.188, minY: -275.942, maxY: 1689.059 },
  { minX: 164.191, maxX: 259.713, minY: -187.926, maxY: 631.97 },
  { minX: -731.729, maxX: -263.334, minY: -4.399, maxY: 62.853 },
  { minX: -180.88, maxX: 64.112, minY: -499.183, maxY: -417.519 },
  { minX: -762.855, maxX: -172.566, minY: -667.099, maxY: -224.382 },
];

const MAINLAND_LOCKED_RECTS: Rect2D[] = [
  { minX: -2327.212, maxX: -261.402, minY: -2027.821, maxY: 1894.426 },
  { minX: -265.018, maxX: 170.188, minY: -275.942, maxY: 1689.059 },
  { minX: -265.657, maxX: 36.828, minY: -729.217, maxY: -275.488 },
  { minX: 164.191, maxX: 259.713, minY: -187.926, maxY: 631.97 },
];

const fireCars: FireCarSlot[] = [];
const firePeds: FirePedSlot[] = [];

function initFiretruckState(): void {
  fireCars.length = 0;
  firePeds.length = 0;
  $.fire_time_limit = 0;
  $.score_ft = 0;
  $.displayed_timer = 0;
  $.fires_extinguished = 0;
  $.displayed_counter = 0;
  $.total_score = 0;
  $.mission_end_button_ft = 0;
  $.time_divider = 5.5;
  $.firetruck_level = 1;
  $.fail_firetruck_mission = 0;
  $.random_car_model = 0;
  $.intermediate_int = 0;
  $.players_car_health = 0;
  $.car_health_test_timer = 0;
}

function isPointInAnyRect(x: number, y: number, rects: Rect2D[]): boolean {
  let i, r;

  for (i = 0; i < rects.length; i++) {
    r = rects[i];
    if (x > r.minX && x < r.maxX && y > r.minY && y < r.maxY) {
      return true;
    }
  }
  return false;
}

function checkFiretruckCancel(): void {
  if ($.displayed_timer === 1 && $.fire_time_limit < 1) {
    Text.PrintNow('F_FAIL2', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }

  if (!$.player1.isInModel(FIRETRUK)) {
    Text.PrintNow('F_CANC', 3000, TextStyle.Middle);
    FAIL('mission_failed');
  }

  $.controlmode = Pad.GetControllerMode();
  if (Pad.IsButtonPressed(PadId.Pad1, $.controlmode === 3 ? Button.Square : Button.RightShock)) {
    $.mission_end_button_ft = 1;
  } else if ($.mission_end_button_ft === 1) {
    Text.PrintNow('F_CANC', 3000, TextStyle.Middle);
    FAIL('mission_failed');
  }
}

async function findFireSceneCoords(level: number): Promise<FireSceneCoords> {
  let randX, randY, node, road, dx, dy, dist, scale, p1: Vec3, p2: Vec3, p3: Vec3, playerCoords, playerDist;

  while (true) {
    checkFiretruckCancel();

    if ($.flag_baron_mission2_passed !== 0 && $.player1.isInArea2D(-1802.615, -1518.473, -270.134, 1591.896, false)) {
      randX = Math.RandomFloatInRange(-1802.615, -270.134);
      randY = Math.RandomFloatInRange(-1518.473, 1591.896);
    } else {
      randX = Math.RandomFloatInRange(-247.43, 683.41);
      randY = Math.RandomFloatInRange(-1813.62, 1308.102);
    }

    if (level < 5) {
      node = Path.GetClosestCarNode(randX, randY, 10.0);
      p1 = { x: node.nodeX, y: node.nodeY, z: node.nodeZ };
      p2 = { x: 0.0, y: 0.0, z: 0.0 };
      p3 = { x: 0.0, y: 0.0, z: 0.0 };
    } else if (level < 9) {
      road = Path.GetClosestStraightRoad(randX, randY, 10.0, 12.0, 500.0);
      if (road.node1X === 0.0 && road.node1Y === 0.0 && road.node2X === 0.0 && road.node2Y === 0.0) {
        await asyncWait(0);
        continue;
      }
      dx = road.node2X - road.node1X;
      dy = road.node2Y - road.node1Y;
      dist = Math.sqrt(dx * dx + dy * dy);
      scale = 12.0 / dist;
      p1 = { x: road.node1X, y: road.node1Y, z: road.node1Z + 0.5 };
      p2 = { x: road.node1X + dx * scale, y: road.node1Y + dy * scale, z: road.node2Z + 0.5 };
      p3 = { x: 0.0, y: 0.0, z: 0.0 };
    } else {
      road = Path.GetClosestStraightRoad(randX, randY, 10.0, 18.0, 500.0);
      if (road.node1X === 0.0 && road.node1Y === 0.0 && road.node2X === 0.0 && road.node2Y === 0.0) {
        await asyncWait(0);
        continue;
      }
      dx = road.node2X - road.node1X;
      dy = road.node2Y - road.node1Y;
      dist = Math.sqrt(dx * dx + dy * dy);
      scale = 18.0 / dist;
      p2 = { x: road.node1X, y: road.node1Y, z: road.node1Z + 0.5 };
      p3 = { x: road.node1X + dx * scale, y: road.node1Y + dy * scale, z: road.node2Z + 0.5 };
      p1 = {
        x: (p2.x - p3.x) / 2.0 + p3.x,
        y: (p2.y - p3.y) / 2.0 + p3.y,
        z: (p2.z - p3.z) / 2.0 + p3.z,
      };
    }

    if (p1.z < 7.0) {
      await asyncWait(0);
      continue;
    }

    playerCoords = $.player1.getCoordinates();
    playerDist = Math.GetDistanceBetweenCoords2D(playerCoords.x, playerCoords.y, p1.x, p1.y);
    if (playerDist < 150.0 || playerDist > 600.0) {
      await asyncWait(0);
      continue;
    }

    if (isPointInAnyRect(p1.x, p1.y, FIRE_BLOCKED_RECTS)) {
      await asyncWait(0);
      continue;
    }
    if ($.flag_baron_mission2_passed === 0 && isPointInAnyRect(p1.x, p1.y, MAINLAND_LOCKED_RECTS)) {
      await asyncWait(0);
      continue;
    }

    return { points: [p1, p2, p3], distFromPlayer: playerDist };
  }
}

function addFireCar(model: number, pos: Vec3, heading: number | null, faceTarget: Vec3 | null): Car {
  let car, blip, fire;

  car = Car.Create(model, pos.x, pos.y, pos.z);
  if (heading !== null) {
    car.setHeading(heading);
  } else if (faceTarget) {
    car.turnToFaceCoord(faceTarget.x, faceTarget.y);
    car.setForwardSpeed(20.0);
  }
  fire = ScriptFire.CreateCarFire(car);
  blip = Blip.AddForCar(car);
  blip.changeDisplay(BlipDisplay.BlipOnly);
  car.setUpsidedownNotDamaged(true);
  car.setMission(CarMission.StopForever);
  fireCars.push({ car, fire, blip, flag: 0 });
  ++$.fires_needing_extinguishing;
  return car;
}

function addFirePed(car: Car, seatIdx: number | null): void {
  let ped;

  ped = seatIdx === null ? Char.CreateRandomAsDriver(car) : Char.CreateRandomAsPassenger(car, seatIdx);
  ped.setOnlyDamagedByPlayer(true);
  firePeds.push({ ped, fire: null, blip: null, flag: 0 });
  ++$.fires_needing_extinguishing;
}

function announceFireZone(ped: Char, multipleCars: boolean): void {
  let i, zone, key;

  if (Char.IsDead(ped)) {
    return;
  }
  key = multipleCars ? 'F_STAR1' : 'F_START';
  for (i = 0; i < FIRE_ZONES.length; i++) {
    zone = FIRE_ZONES[i];
    if (ped.isInZone(zone)) {
      Text.PrintStringInStringNow(key, zone, 5000, TextStyle.Middle);
    }
  }
}

function registerFireExtinguished(): void {
  Stat.RegisterFireExtinguished();
  if ($.displayed_counter === 0) {
    Hud.DisplayCounterWithString($.$id.fires_extinguished, CounterDisplay.Number, 'F_EXTIN');
    $.displayed_counter = 1;
  }
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
  ++$.fires_extinguished;
  ++$.fires_extinguished_this_round;
}

function updateFireCar(slot: FireCarSlot): void {
  let health;

  if (slot.flag === 10) {
    return;
  }

  if (!Car.IsDead(slot.car)) {
    if (!slot.fire.isExtinguished()) {
      health = slot.car.getHealth();
      if ($.car_health_test_timer < $.game_timer) {
        if (health < 700) {
          slot.car.explode();
          Text.PrintNow('F_FAIL2', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
      } else {
        slot.car.setHealth(1000);
      }

      if (slot.flag === 0 && $.fires_extinguished_this_round === $.firetruck_level_minus_4) {
        slot.car.wanderRandomly();
        slot.car.setCruiseSpeed(20.0);
        slot.car.setDrivingStyle(DrivingMode.AvoidCars);
        slot.car.setOnlyDamagedByPlayer(true);
        slot.flag = 1;
      }
    } else {
      if (slot.blip) {
        slot.blip.remove();
        slot.blip = null;
      }
      slot.car.setAllOccupantsLeave();
      registerFireExtinguished();
      slot.flag = 10;
    }
  } else if (slot.car.isInWater()) {
    if (slot.blip) {
      slot.blip.remove();
      slot.blip = null;
    }
    slot.car.setAllOccupantsLeave();
    registerFireExtinguished();
    slot.flag = 10;
  } else {
    Text.PrintNow('F_FAIL2', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
}

function updateFirePed(slot: FirePedSlot): void {
  if (slot.flag >= 2) {
    return;
  }

  if (!Char.IsDead(slot.ped)) {
    if (slot.flag === 0 && !slot.ped.isInAnyCar()) {
      slot.fire = ScriptFire.CreateCharFire(slot.ped);
      slot.ped.setObjFleePlayerOnFootAlways($.player1);
      slot.blip = Blip.AddForChar(slot.ped);
      slot.blip.changeDisplay(BlipDisplay.BlipOnly);
      slot.flag = 1;
    } else if (slot.flag === 1 && slot.fire && slot.fire.isExtinguished()) {
      if (slot.blip) {
        slot.blip.remove();
        slot.blip = null;
      }
      registerFireExtinguished();
      slot.flag = 2;
    }
  } else if (slot.ped.isInWater() && slot.flag === 1) {
    if (slot.fire) {
      slot.fire.remove();
    }
    if (slot.blip) {
      slot.blip.remove();
      slot.blip = null;
    }
    registerFireExtinguished();
    slot.flag = 2;
  } else {
    Text.PrintNow('F_FAIL2', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
}

function clearFireSceneBlips(): void {
  let i;

  for (i = 0; i < fireCars.length; i++) {
    if (fireCars[i].blip) {
      fireCars[i].blip!.remove();
      fireCars[i].blip = null;
    }
  }
  for (i = 0; i < firePeds.length; i++) {
    if (firePeds[i].blip) {
      firePeds[i].blip!.remove();
      firePeds[i].blip = null;
    }
  }
}

async function runFiretruckLevels(): Promise<void> {
  let scene, car1, car2, car3, p2, p3, i, playerCar;

  while (true) {
    fireCars.length = 0;
    firePeds.length = 0;
    $.fires_needing_extinguishing = 0;
    $.fires_extinguished_this_round = 0;

    $.random_car_model = FIRE_CAR_MODELS[Math.RandomIntInRange(0, FIRE_CAR_MODELS.length)];
    Streaming.RequestModel($.random_car_model);

    scene = await findFireSceneCoords($.firetruck_level);
    $.fire_time_limit += Math.floor((scene.distFromPlayer / $.time_divider) * 1000.0);
    if ($.fires_extinguished === 0 && $.fire_time_limit < 50000) {
      $.fire_time_limit = 50000;
    }

    while (!Streaming.HasModelLoaded($.random_car_model)) {
      await asyncWait(0);
      checkFiretruckCancel();
    }

    car1 = addFireCar($.random_car_model, scene.points[0], Math.RandomFloatInRange(0.0, 359.9), null);
    addFirePed(car1, null);
    if ($.firetruck_level > 2) addFirePed(car1, 0);
    if ($.firetruck_level > 3) addFirePed(car1, 1);

    if ($.firetruck_level > 4) {
      p2 = {
        x: Math.RandomFloatInRange(scene.points[1].x - 5.0, scene.points[1].x + 5.0),
        y: Math.RandomFloatInRange(scene.points[1].y - 5.0, scene.points[1].y + 5.0),
        z: scene.points[1].z,
      };
      car2 = addFireCar($.random_car_model, p2, null, scene.points[0]);
      if ($.firetruck_level > 5) addFirePed(car2, null);
      if ($.firetruck_level > 6) addFirePed(car2, 0);
      if ($.firetruck_level > 7) addFirePed(car2, 1);
    }

    if ($.firetruck_level > 8) {
      p3 = {
        x: Math.RandomFloatInRange(scene.points[2].x - 5.0, scene.points[2].x + 5.0),
        y: Math.RandomFloatInRange(scene.points[2].y - 5.0, scene.points[2].y + 5.0),
        z: scene.points[2].z,
      };
      car3 = addFireCar($.random_car_model, p3, null, scene.points[0]);
      if ($.firetruck_level > 9) addFirePed(car3, null);
      if ($.firetruck_level > 10) addFirePed(car3, 0);
      if ($.firetruck_level > 11) addFirePed(car3, 1);
    }

    Streaming.MarkModelAsNoLongerNeeded($.random_car_model);
    announceFireZone(firePeds[0].ped, $.firetruck_level >= 5);
    Text.PrintWithNumber('FIRELVL', $.firetruck_level, 3000, TextStyle.Middle);

    if ($.firetruck_level === 1) {
      --$.fires_needing_extinguishing;
      firePeds[0].ped.delete();
      firePeds.length = 0;
    }

    $.controlmode = Pad.GetControllerMode();
    if ($.got_siren_help_before === 1) {
      Text.PrintHelp($.controlmode === 0 ? 'SIREN_1' : 'SIREN_2');
      $.got_siren_help_before = 2;
    } else if ($.got_siren_help_before === 0) {
      Text.PrintHelp($.controlmode === 3 ? 'SPRAY_4' : 'SPRAY_1');
      $.got_siren_help_before = 1;
    }

    if ($.displayed_timer === 0) {
      Hud.DisplayTimer($.$id.fire_time_limit, TimerDirection.Down);
      $.displayed_timer = 1;
    } else {
      Hud.FreezeTimer(false);
    }

    $.firetruck_level_minus_4 = $.firetruck_level - 4;
    $.car_health_test_timer = Clock.GetGameTimer() + 3000;

    while ($.fires_extinguished_this_round < $.fires_needing_extinguishing) {
      await asyncWait(0);
      $.game_timer = Clock.GetGameTimer();
      checkFiretruckCancel();

      for (i = 0; i < fireCars.length; i++) {
        updateFireCar(fireCars[i]);
      }
      for (i = 0; i < firePeds.length; i++) {
        updateFirePed(firePeds[i]);
      }
    }

    Hud.FreezeTimer(true);
    Text.PrintBig('F_PASS1', 5000, TextStyle.MiddleSmallerHigher);
    $.score_ft = $.firetruck_level * $.firetruck_level * 50;
    $.total_score += $.score_ft;
    Text.PrintWithNumberBig('REWARD', $.score_ft, 6000, TextStyle.BlueMiddleSmaller);
    $.player1.addScore($.score_ft);

    if ($.firetruck_level > 11 && $.done_firetruck_progress === 0) {
      $.player1.makeFireProof(true);
      Text.PrintHelp('FIREPRO');
      Stat.PlayerMadeProgress(1);
      Stat.RegisterOddjobMissionPassed();
      $.done_firetruck_progress = 1;
    }

    Stat.RegisterFireLevel($.firetruck_level);
    ++$.firetruck_level;
    World.RemoveAllScriptFires();
    clearFireSceneBlips();

    if ($.player1.isInAnyCar()) {
      playerCar = $.player1.storeCarIsIn();
      playerCar.setHealth(playerCar.getHealth() + 150);
    }

    for (i = 0; i < fireCars.length; i++) {
      fireCars[i].car.markAsNoLongerNeeded();
      if (!Car.IsDead(fireCars[i].car)) {
        fireCars[i].car.setOnlyDamagedByPlayer(false);
      }
    }
    for (i = 0; i < firePeds.length; i++) {
      firePeds[i].ped.markAsNoLongerNeeded();
    }
    Streaming.MarkModelAsNoLongerNeeded($.random_car_model);
  }
}

async function runFiretruckBody(): Promise<void> {
  ONMISSION = 1;
  $.flag_player_on_fire_mission = 1;
  await asyncWait(0);
  if ($.done_firetruck_progress === 0) {
    Stat.RegisterMissionGiven();
  }
  Text.LoadMissionText('FIRETRK');
  initFiretruckState();
  Game.SetWantedMultiplier(0.5);
  await runFiretruckLevels();
}

function cleanupFiretruck(): void {
  let i;

  Hud.ClearTimer($.$id.fire_time_limit);
  Hud.ClearCounter($.$id.fires_extinguished);
  Text.PrintBig('F_FAIL1', 5000, TextStyle.MiddleSmallerHigher);
  Text.PrintWithNumberBig('TSCORE', $.total_score, 6000, TextStyle.BlueMiddleSmaller);
  World.RemoveAllScriptFires();
  Game.SetWantedMultiplier(1.0);
  clearFireSceneBlips();

  for (i = 0; i < firePeds.length; i++) {
    if (!Char.IsDead(firePeds[i].ped)) {
      firePeds[i].ped.setOnlyDamagedByPlayer(false);
      firePeds[i].ped.explodeHead();
    }
  }
  for (i = 0; i < fireCars.length; i++) {
    if (!Car.IsDead(fireCars[i].car)) {
      fireCars[i].car.setOnlyDamagedByPlayer(false);
      fireCars[i].car.explode();
    }
  }

  if ($.random_car_model !== 0) {
    Streaming.MarkModelAsNoLongerNeeded($.random_car_model);
  }
  $.timer_mobile_start = Clock.GetGameTimer();
  ONMISSION = 0;
  $.flag_player_on_fire_mission = 0;
  Mission.Finish();
}

export default async function () {
  try {
    await runFiretruckBody();
  } catch (e) {
    // Firefighter mission ends via FAIL('mission_failed') with custom F_FAIL1/TSCORE banners in cleanup.
  } finally {
    cleanupFiretruck();
  }
}
