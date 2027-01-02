import {
  CameraMode,
  CarMission,
  ExplosionType,
  Fade,
  Interior,
  PedStat,
  PedType,
  RadarSprite,
  ScriptSound,
  SwitchType,
  TempAction,
  TextStyle,
  WaitState,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  clearArea,
  loadModels,
  releaseModels,
  runCutscene,
  runMission,
  setFixedCamera,
  spawnVehicle,
  vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';
import { cloth4 } from '../ambient/pickups.ts';

const THREAT_PLAYER1 = 1;
const THREAT_GANG_CUBAN = 128;
const THREAT_GANG_HAITIAN = 256;
const SERG2_DROPOFF: Transform = { x: 252.7968, y: -230.9387, z: 9.8638, heading: 333.9001 };
const SERG2_MODELS = [VOODOO, ROMERO, M4, HNA, HNB, faketarget, jw_coffin, tec9];

const MIN_X = -1090.0;
const MAX_X = -1030.0;
const MIN_Y = 0.0;
const MAX_Y = 90.0;
const PED4_X = -1055.0;
const PED4_Y = 26.0;
const PED5_X = -1064.0;
const PED5_Y = 40.0;

const TEX2_LINES: CutsceneLine[] = [
  { time: 574, key: 'TEX2_A' },
  { time: 4124, key: 'TEX2_B' },
  { time: 6167, key: 'TEX2_C' },
  { time: 6740, key: 'TEX2_D' },
  { time: 10018, key: 'TEX2_E' },
  { time: 14794, key: 'TEX2_F' },
  { time: 17966, key: 'TEX2_G' },
  { time: 20378, key: 'TEX2_H' },
  { time: 23680, key: 'TEX2_I' },
  { time: 28473, key: 'TEX2_J' },
  { time: 31827, key: 'TEX2_K' },
  { time: 35494, key: 'TEX2_L' },
  { time: 37278, key: 'TEX2_M' },
  { time: 40242, key: 'TEX2_N' },
];

const HEARSE_ROUTE: readonly Vec3[] = [
  vec3(-1062.0, -117.0, 11.0),
  vec3(-872.0, -284.0, 11.0),
  vec3(-854.0, -498.0, 11.0),
  vec3(154.0, -445.0, 11.0),
  vec3(321.0, -54.0, 11.0),
  vec3(410.0, 41.0, 11.0),
  vec3(295.0, 230.0, 11.0),
  vec3(-814.0, 36.0, 11.0),
];

let ped1: Char | undefined;
let ped2: Char | undefined;
let ped3: Char | undefined;
let ped4: Char | undefined;
let ped5: Char | undefined;
let ped6: Char | undefined;
let bodyguard1: Char | undefined;
let bodyguard2: Char | undefined;

async function playAveryLimoArrival(): Promise<void> {
  let pos: Vec3;

  clearArea(vec3(299.0, -205.0, 10.5), 5.0);
  clearArea(vec3(305.0, -219.5, 10.5), 10.0);
  Streaming.RequestCollision(299.0, -205.0);
  $.player1.setCoordinates(299.0, -205.0, 10.5);
  $.player1.setHeading(230.0);
  setFixedCamera(vec3(297.0, -204.7, 13.0), vec3(318.5, -219.23, 22.4));
  Streaming.LoadScene(270.0, -218.0, 13.4);
  await loadModels(stretch);

  clearArea(vec3(306.9, -241.65, 12.3), 15.0);
  $.scripted_cut_limo = spawnVehicle(stretch, { x: 306.9, y: -241.65, z: 12.3, heading: 0.0 });
  $.scripted_cut_limo.changeColor(0, 0);

  Hud.SwitchWidescreen(true);
  Camera.DoFade(1500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  if (!Car.IsDead($.scripted_cut_limo)) {
    $.scripted_cut_limo.setForwardSpeed(15.0);
    $.scripted_cut_limo.setTempAction(TempAction.GoForward, 8000);
  }
  TIMERA = 0;
  while (TIMERA < 1000) {
    await asyncWait(0);
  }
  if (!Car.IsDead($.scripted_cut_limo)) {
    Camera.PointAtCar($.scripted_cut_limo, CameraMode.Fixed, SwitchType.Interpolation);
  }
  TIMERA = 0;
  while (TIMERA < 3000) {
    await asyncWait(0);
  }
  if (!Car.IsDead($.scripted_cut_limo)) {
    pos = $.scripted_cut_limo.getCoordinates();
    $.vect_x = pos.x;
    $.vect_y = pos.y;
    $.vect_z = pos.z;
    $.scplayer.setObjGotoCoordOnFoot($.vect_x, $.vect_y);
  }
  Camera.DoFade(1500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  $.scripted_cut_limo.delete();
  releaseModels(stretch);
  Camera.Restore();
  $.scplayer.setObjNoObj();
  $.scplayer.setIdle();
}

async function runCubanClothesCutscene(): Promise<void> {
  Text.PrintNow('TEX_2C', 5000, TextStyle.Middle);
  $.cuban_clothes_blip = Blip.AddSpriteForCoord(
    $.clothes_shopx,
    $.clothes_shopy,
    $.clothes_shopz,
    RadarSprite.Tshirt
  );
  while (!$.player1.locateOnFoot3D($.clothes_shopx, $.clothes_shopy, $.clothes_shopz, 1.2, 1.2, 3.0, true)) {
    await asyncWait(0);
  }
  $.cuban_clothes_blip.remove();

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.player1.clearWantedLevel();
  $.scplayer.setObjGotoCoordOnFoot(-1026.1, -429.5);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.undress('player5');
    Streaming.LoadAllModelsNow();
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.dress();
    }
  }

  $.scplayer.setObjNoObj();
  $.player1.setCoordinates(-1023.5, -429.0, 10.0);
  $.player1.setHeading(280.0);
  Camera.RestoreJumpcut();
  Camera.SetInFrontOfPlayer();
  clearArea(vec3($.clothes_shopx, $.clothes_shopy, $.clothes_shopz), 1.0, false);
  $.scplayer.setObjGotoCoordOnFoot(-1019.4, -428.3);
  Camera.DoFade(1500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  $.scplayer.setObjNoObj();
  $.scplayer.setIdle();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
}

function spotted(): void {
  $.flag_spotted = 1;
  if ($.flag_print === 0) {
    Text.PrintNow('TEX_2A', 5000, TextStyle.Middle);
    Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
    $.flag_print = 1;
  }
}

function runChatPair(speaker: Char | undefined, listener: Char | undefined, bystander: Char | undefined, mult: number): void {
  if (!speaker || !listener || Char.IsDead(speaker) || Char.IsDead(listener)) {
    return;
  }
  $.chat_time = $.chat_rnd * mult;
  speaker.stopLooking();
  listener.stopLooking();
  speaker.setWaitState(WaitState.PlayAnimChat, $.chat_time);
  speaker.lookAtCharAlways(listener);
  listener.lookAtCharAlways(speaker);
  if (bystander && !Char.IsDead(bystander)) {
    bystander.stopLooking();
    bystander.lookAtCharAlways(speaker);
  }
  $.flag_chat = ($.flag_chat + 1) % 3;
}

function updatePedChat(): void {
  if ($.flag_alarm >= 2) {
    return;
  }
  $.timer_now = Clock.GetGameTimer();
  $.timer_dif = $.timer_now - $.timer_start;
  if ($.timer_dif > 9000) {
    $.timer_dif = 0;
    $.timer_start = $.timer_now;
  }
  $.chat_rnd = 1 + Math.floor(Math.random() * 12);
  $.chat_time = $.chat_rnd * 1000;

  if (
    ($.timer_dif < 3001 && $.flag_chat === 0) ||
    ($.timer_dif < 6001 && $.timer_dif > 3000 && $.flag_chat === 1) ||
    ($.timer_dif < 9001 && $.timer_dif > 6000 && $.flag_chat === 2)
  ) {
    if ($.chat_rnd > 0 && $.chat_rnd < 5) {
      runChatPair(ped6, $.ped_7, $.ped_8, 1000);
    } else if ($.chat_rnd > 4 && $.chat_rnd < 9) {
      runChatPair($.ped_7, $.ped_8, ped6, 1000);
    } else if ($.chat_rnd > 8 && $.chat_rnd < 13) {
      runChatPair($.ped_8, ped6, $.ped_7, 750);
    }
  }
}

function updateOstrich(): void {
  let idleGuards: (Char | undefined)[];
  let i: number;
  let g: Char | undefined;

  if ($.flag_alarm > 0 && $.flag_wait_state === 0) {
    idleGuards = [ped2, ped4, ped1, ped3, ped5];
    for (i = 0; i < idleGuards.length; i++) {
      g = idleGuards[i];
      if (g && !Char.IsDead(g)) {
        g.setWaitState(WaitState.False, 0);
      }
    }
    $.flag_wait_state = 1;
  }

  if ($.flag_alarm === 1 && $.flag_switch === 0) {
    if (ped2 && !Char.IsDead(ped2)) {
      ped2.setObjGotoPlayerOnFoot($.player1);
    }
    if (ped4 && !Char.IsDead(ped4)) {
      ped4.setObjGotoPlayerOnFoot($.player1);
    }
    if (ped1 && !Char.IsDead(ped1)) {
      ped1.lookAtPlayerAlways($.player1);
    }
    if (ped3 && !Char.IsDead(ped3)) {
      ped3.lookAtPlayerAlways($.player1);
    }
    if (ped5 && !Char.IsDead(ped5)) {
      ped5.lookAtPlayerAlways($.player1);
    }
    $.flag_switch = 1;
  }

  if ($.flag_alarm === 2 && $.flag_switch < 2) {
    $.timer_start = Clock.GetGameTimer();
    if (ped1 && !Char.IsDead(ped1)) {
      ped1.setWaitState(WaitState.PlayAnimDuck, 3500);
    }
    if (ped2 && !Char.IsDead(ped2)) {
      if ($.flag_alarm_check === 1) {
        ped2.setObjKillPlayerAnyMeans($.player1);
      } else {
        ped2.setWaitState(WaitState.PlayAnimDuck, 6000);
      }
    }
    if (ped3 && !Char.IsDead(ped3)) {
      ped3.setWaitState(WaitState.PlayAnimDuck, 6000);
    }
    if (ped4 && !Char.IsDead(ped4)) {
      if ($.flag_alarm_check === 1) {
        ped4.setObjKillPlayerAnyMeans($.player1);
      } else {
        ped4.setWaitState(WaitState.PlayAnimDuck, 6000);
      }
    }
    if (ped5 && !Char.IsDead(ped5)) {
      ped5.setWaitState(WaitState.PlayAnimDuck, 3500);
    }
    if (ped6 && !Char.IsDead(ped6)) {
      ped6.setWaitState(WaitState.False, 0);
      ped6.setWaitState(WaitState.PlayAnimDuck, 6000);
    }
    if (!Char.IsDead($.ped_7)) {
      $.ped_7.setWaitState(WaitState.False, 0);
      $.ped_7.setWaitState(WaitState.PlayAnimDuck, 3000);
    }
    if (!Char.IsDead($.ped_8)) {
      $.ped_8.setWaitState(WaitState.False, 0);
      $.ped_8.setWaitState(WaitState.PlayAnimDuck, 3500);
    }
    $.flag_switch = 2;
    $.flag_alarm = 3;
  }

  if ($.flag_alarm === 3 && $.flag_switch < 3) {
    $.timer_now = Clock.GetGameTimer();
    $.timer_dif = $.timer_now - $.timer_start;
    if ($.timer_dif > 4000 && $.flag_jobby === 0) {
      if (ped1 && !Char.IsDead(ped1)) {
        ped1.setObjKillPlayerAnyMeans($.player1);
      }
      if (ped5 && !Char.IsDead(ped5)) {
        ped5.setObjKillPlayerAnyMeans($.player1);
      }
      if (!Char.IsDead($.gang_1)) {
        $.gang_1.setObjKillPlayerAnyMeans($.player1);
      }
      if (!Char.IsDead($.gang_2)) {
        $.gang_2.setObjKillPlayerAnyMeans($.player1);
      }
      if (!Char.IsDead($.ped_7)) {
        $.ped_7.setObjNoObj();
        $.ped_7.setWaitState(WaitState.False, 0);
        $.ped_7.setRunning(true);
        if (!Car.IsDead($.car_4)) {
          $.ped_7.setObjEnterCarAsPassenger($.car_4);
        } else if (!Car.IsDead($.car_1)) {
          $.ped_7.setObjEnterCarAsPassenger($.car_1);
        }
      }
      if (!Char.IsDead($.ped_8)) {
        $.ped_8.setObjNoObj();
        $.ped_8.setWaitState(WaitState.False, 0);
        $.ped_8.giveWeapon(WeaponType.Tec9, 60);
        $.ped_8.setObjKillPlayerAnyMeans($.player1);
      }
      $.flag_jobby = 1;
    }
    if ($.timer_dif > 6500 && $.flag_jobby === 1) {
      if (ped3 && !Char.IsDead(ped3)) {
        ped3.setObjKillPlayerAnyMeans($.player1);
      }
      if (ped6 && !Char.IsDead(ped6)) {
        ped6.setObjNoObj();
        ped6.setWaitState(WaitState.False, 0);
        if (!Car.IsDead($.car_1)) {
          ped6.setRunning(true);
          ped6.setObjEnterCarAsPassenger($.car_1);
        } else {
          ped6.setObjFleeOnFootTillSafe();
        }
      }
      $.flag_jobby = 2;
      $.flag_switch = 3;
    }
  }
}

function checkAlarm(): void {
  let watchChars: (Char | undefined)[];
  let i: number;
  let c: Char | undefined;
  let dist: number;

  if ($.flag_alarm < 3) {
    watchChars = [$.driver_1, $.driver_3, $.driver_4, $.gang_1, $.gang_2, ped1, ped2, ped3, ped4, ped5, ped6, $.ped_7, $.ped_8];
    for (i = 0; i < watchChars.length; i++) {
      c = watchChars[i];
      if (c && Char.IsDead(c)) {
        $.flag_alarm = 2;
        c.markAsNoLongerNeeded();
      }
    }
  }

  if ($.flag_alarm_check !== 1) {
    return;
  }

  if ($.flag_alarm < 3 && $.player1.isWearing('player5')) {
    if (
      $.player1.isInModel(SANCHEZ) ||
      $.player1.isInModel(PIZZABOY) ||
      $.player1.isInModel(FAGGIO) ||
      !$.player1.isInAnyCar()
    ) {
      spotted();
      if ($.flag_alarm < 2) {
        $.flag_alarm = 1;
      }
    }
    if ($.player1.isInModel(FREEWAY) || $.player1.isInModel(PCJ600)) {
      spotted();
      $.flag_alarm = 1;
    }
  }

  dist = $.player1.isInAnyCar() && !$.player1.isOnAnyBike() ? 10.0 : 15.0;
  if (World.CheckForPedModelAroundPlayer($.player1, dist, dist, dist, HNA, HNB) && $.player1.isWearing('player5')) {
    spotted();
  }

  if ($.player1.isInModel(CUBAN) && $.flag_alarm < 3) {
    if ($.player1.isWearing('player5')) {
      spotted();
    }
    $.flag_alarm = 2;
  }
  if ($.player1.isShooting() && $.flag_alarm < 3) {
    $.flag_alarm = 2;
  }
  if (!Char.IsDead($.ped_7) && $.player1.locateAnyMeansChar3D($.ped_7, 20.0, 20.0, 20.0, false) && $.flag_alarm < 3) {
    if ($.player1.isWearing('player5')) {
      spotted();
    }
    $.flag_alarm = 2;
    if (!$.player1.isCurrentWeapon(WeaponType.Unarmed)) {
      $.flag_alarm = 3;
    }
  }
}

function updateTrafficDensity(): void {
  if (
    Char.IsDead($.ped_7) ||
    !$.player1.isInArea2D(MIN_X, MIN_Y, MAX_X, MAX_Y, false) ||
    !$.ped_7.isInArea2D(MIN_X, MIN_Y, MAX_X, MAX_Y, false)
  ) {
    World.SetCarDensityMultiplier(1.0);
  }
  if (!$.player1.isInZone('HAITI')) {
    bodyguard1?.markAsNoLongerNeeded();
    bodyguard2?.markAsNoLongerNeeded();
  }
}

function updateFlamingCoffins(): void {
  let carPos: Vec3;
  let backPos: Vec3;
  let groundZ: number;
  let coffinPos: Vec3;

  $.var_tex2_car.setCruiseSpeed($.player1.locateAnyMeansCar2D($.var_tex2_car, 20.0, 20.0, false) ? 30.0 : 20.0);

  if ($.flag_fire_bomber === 0) {
    World.SetCarDensityMultiplier(1.0);
    $.var_tex2_car.setHeavy(false);
    carPos = $.var_tex2_car.getCoordinates();
    backPos = $.var_tex2_car.getOffsetInWorldCoords(0.0, -15.0, 0.0);
    groundZ = World.GetGroundZFor3DCoord(backPos.x, backPos.y, backPos.z);
    if (groundZ < carPos.z && $.player1.locateAnyMeans2D(backPos.x, backPos.y, 8.0, 8.0, false)) {
      $.haitian_coffin = ScriptObject.Create(jw_coffin, carPos.x, carPos.y, carPos.z);
      $.haitian_coffin.setCollision(true);
      $.haitian_coffin.setDynamic(true);
      $.haitian_coffin.placeRelativeToCar($.var_tex2_car, 0.0, -0.6, 0.1);
      $.haitian_coffin.sortOutCollisionWithCar($.var_tex2_car);
      $.haitian_coffin.addToVelocity(
        backPos.x - carPos.x,
        backPos.y - carPos.y,
        backPos.z - carPos.z + 4.0
      );
      $.flag_fire_bomber = 1;
    }
  } else if ($.flag_fire_bomber === 1) {
    if ($.haitian_coffin.hasBeenDamaged()) {
      coffinPos = $.haitian_coffin.getCoordinates();
      Fx.AddExplosion(coffinPos.x, coffinPos.y, coffinPos.z, ExplosionType.Molotov);
      $.haitian_coffin.delete();
      $.flag_fire_bomber = 0;
    } else if (
      !$.scplayer.locateAnyMeansObject2D($.haitian_coffin, 15.0, 15.0, false) &&
      !$.haitian_coffin.isOnScreen()
    ) {
      $.haitian_coffin.delete();
      $.flag_fire_bomber = 2;
      $.timer_coffin_start = Clock.GetGameTimer();
    }
  } else if ($.flag_fire_bomber === 2) {
    $.timer_coffin_now = Clock.GetGameTimer();
    if ($.timer_coffin_now - $.timer_coffin_start > 3000) {
      $.flag_fire_bomber = 0;
    }
  }
}

function updateHearseRoutine(): void {
  let wp: Vec3;
  let nextIdx: number;

  if ($.flag_ped7 === 0) {
    $.var_tex2_car.setCruiseSpeed(15.0);
    $.var_tex2_car.setDrivingStyle(2);
    $.var_tex2_car.gotoCoordinates(HEARSE_ROUTE[0].x, HEARSE_ROUTE[0].y, HEARSE_ROUTE[0].z);
    $.var_tex2_car.addUpsidedownCheck();
    StuckCarCheck.Add($.var_tex2_car, 1.5, 2000);
    $.var_tex2_car.popBootUsingPhysics();
    if (!Car.IsDead($.car_1)) {
      $.car_1.setCruiseSpeed(30.0);
      $.car_1.setDrivingStyle(3);
      $.car_1.setMission(CarMission.RamPlayerFaraway);
    }
    $.flag_ped7 = 1;
    return;
  }

  if ($.flag_ped7 !== 1) {
    return;
  }

  if ($.timer_reset_tex2 === 1 && !StuckCarCheck.IsCarStuck($.var_tex2_car)) {
    $.timer_reset_tex2 = 0;
  }

  if (StuckCarCheck.IsCarStuck($.var_tex2_car)) {
    if ($.timer_reset_tex2 === 0) {
      $.timer_start_tex2 = Clock.GetGameTimer();
      $.timer_reset_tex2 = 1;
    } else {
      $.timer_current_tex2 = Clock.GetGameTimer();
      if ($.timer_current_tex2 - $.timer_start_tex2 > 3000) {
        $.var_tex2_car.setTempAction(TempAction.Reverse, 500);
        $.timer_reset_tex2 = 0;
      }
    }
  } else {
    wp = HEARSE_ROUTE[$.flag_route];
    if (wp && $.var_tex2_car.locate2D(wp.x, wp.y, 10.0, 10.0, false)) {
      nextIdx = $.flag_route === 7 ? 2 : $.flag_route + 1;
      wp = HEARSE_ROUTE[nextIdx];
      $.var_tex2_car.gotoCoordinates(wp.x, wp.y, wp.z);
      if ($.flag_route === 0) {
        $.var_tex2_car.setCruiseSpeed(25.0);
      }
      $.flag_route = nextIdx;
    }
  }

  if (!$.var_tex2_car.isHealthGreater(350) || $.var_tex2_car.isStuckOnRoof() || $.player1.isInCar($.var_tex2_car)) {
    $.ped_7.setObjFleePlayerOnFootTillSafe($.player1);
    $.var_tex2_car.setCruiseSpeed(0.0);
    if (!Char.IsDead($.driver_4)) {
      $.driver_4.giveWeapon(WeaponType.Tec9, 60);
      $.driver_4.setObjKillPlayerOnFoot($.player1);
    }
    $.flag_ped7 = 2;
  }
}

function createFuneralPed(model: number, x: number, y: number, z: number, heading: number, weapon: WeaponType, waitState: WaitState): Char {
  let ped: Char;

  ped = Char.Create(PedType.Gang2, model, x, y, z);
  ped.setPersonality(PedStat.ToughGuy);
  ped.setHeading(heading);
  ped.giveWeapon(weapon, 9999);
  ped.setWaitState(waitState, 999999);
  return ped;
}

async function serg2Body(): Promise<void> {
  Weather.ForceNow(WeatherType.Sunny);
  Weather.Release();

  $.flag_chat = 0;
  $.flag_alarm = 0;
  $.flag_switch = 0;
  $.flag_jobby = 0;
  $.flag_spotted = 0;
  $.flag_print = 0;
  $.flag_alarm_check = 0;
  $.flag_wait_state = 0;
  $.flag_ped6 = 0;
  $.flag_ped7 = 0;
  $.chat_rnd = 0;
  $.chat_time = 0;
  $.flag_fire_bomber = 0;
  $.flag_route = 0;
  $.flag_car4_dead = 0;
  $.flag_arm_ped7 = 0;

  $.clothes_shopx = -1021.94;
  $.clothes_shopy = -428.68;
  $.clothes_shopz = 10.0;
  $.ped_zed = 10.5;
  $.ped1_x = -1064.0;
  $.ped1_y = 57.0;
  $.ped2_x = -1056.0;
  $.ped2_y = 52.0;
  $.ped3_x = -1037.7;
  $.ped3_y = 70.0;
  $.ped_group_x = -1046.9;
  $.ped_group_y = 71.3;
  $.ped_group_heading = 60.0;
  $.timer_reset_tex2 = 0;
  $.timer_current_tex2 = 0;
  $.timer_start_tex2 = 0;
  $.tex2_time_dif = 0;

  await playAveryLimoArrival();

  await runCutscene({
    name: 'tex_2',
    offset: vec3(305.2, -211.9, 11.3),
    sceneLoadPos: vec3(305.2, -211.9, 11.3),
    playerPos: { x: 265.129, y: -234.531, z: 11.107, heading: 78.218376 },
    endTime: 43214,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSavery', anim: 'CSavery' },
      { slot: 3, specialId: SPECIAL03, model: 'CSdlove', anim: 'CSdlove' },
    ],
    objects: [{ cutObjId: CUTOBJ01, model: 'cs_limo', anim: 'cs_limo' }],
    lines: TEX2_LINES,
  });

  Streaming.SetAreaVisible(Interior.MainMap);
  Camera.DoFade(1500, Fade.In);
  Hud.SwitchWidescreen(false);

  await loadModels(HNA, HNB, tec9);

  if (!$.player1.isWearing('player5')) {
    await runCubanClothesCutscene();
  }

  Text.PrintNow('TEX_2D', 10000, TextStyle.Middle);
  Game.SetThreatForPedType(PedType.Gang2, THREAT_PLAYER1);
  $.mission_blip1 = Blip.AddForCoord($.ped_group_x, $.ped_group_y, 20.0);
  Path.SwitchRoadsOff(MIN_X, MIN_Y, 14.0, MAX_X, MAX_Y, 20.0);

  $.ground_z = 0.0;
  while ($.ground_z === 0.0) {
    await asyncWait(0);
    $.ground_z = World.GetGroundZFor3DCoord($.ped_group_x, $.ped_group_y, 50.0);
  }

  World.SetCarDensityMultiplier(0.0);
  await loadModels(ROMERO, VOODOO, faketarget, M4, jw_coffin);

  $.car_1 = spawnVehicle(VOODOO, { x: -1063.0, y: 40.0, z: 11.0, heading: 180.0 });
  $.car_1.changeColor(0, 0);
  $.driver_1 = Char.CreateInsideCar($.car_1, PedType.Gang2, HNB);
  $.driver_1.clearThreatSearch();
  $.car_1.setIdle();

  $.car_3 = spawnVehicle(ROMERO, { x: -1063.0, y: 55.0, z: 11.0, heading: 180.0 });
  $.car_3.changeColor(0, 0);
  $.driver_3 = Char.CreateInsideCar($.car_3, PedType.Gang2, HNA);
  $.driver_3.clearThreatSearch();
  $.car_3.setHealth(2000);
  $.car_3.setIdle();

  $.car_4 = spawnVehicle(ROMERO, { x: -1057.05, y: 69.64, z: 11.05, heading: 90.0 });
  $.car_4.setOnlyDamagedByPlayer(true);
  $.driver_4 = Char.CreateInsideCar($.car_4, PedType.Gang2, HNA);
  $.driver_4.clearThreatSearch();
  $.car_4.setIdle();
  $.car_4.setProofs(false, true, false, false, false);
  $.car_4.setHealth(1500);
  $.car_4.setHeavy(true);

  $.car_5 = spawnVehicle(VOODOO, { x: -1070.0, y: 18.6, z: 11.0, heading: 270.0 });
  $.gang_1 = Char.CreateInsideCar($.car_5, PedType.Gang2, HNB);
  $.gang_1.clearThreatSearch();
  $.car_5.setIdle();

  $.car_6 = spawnVehicle(VOODOO, { x: -1070.0, y: 75.4, z: 11.0, heading: 270.0 });
  $.gang_2 = Char.CreateInsideCar($.car_6, PedType.Gang2, HNB);
  $.gang_2.clearThreatSearch();
  $.car_6.setIdle();

  ped1 = createFuneralPed(HNB, $.ped1_x, $.ped1_y, $.ped_zed, 75.0, WeaponType.Tec9, WaitState.LookAbout);
  ped2 = createFuneralPed(HNA, $.ped2_x, $.ped2_y, $.ped_zed, 12.0, WeaponType.Tec9, WaitState.CrossRoadLook);
  ped3 = createFuneralPed(HNB, $.ped3_x, $.ped3_y, $.ped_zed, 280.0, WeaponType.M4, WaitState.LookAbout);
  ped3.clearThreatSearch();
  ped3.setThreatSearch(THREAT_PLAYER1);
  ped3.setHeedThreats(true);
  ped4 = createFuneralPed(HNA, PED4_X, PED4_Y, $.ped_zed, 165.0, WeaponType.Tec9, WaitState.LookAbout);
  ped5 = createFuneralPed(HNB, PED5_X, PED5_Y, $.ped_zed, 97.0, WeaponType.Tec9, WaitState.CrossRoadLook);

  bodyguard1 = createFuneralPed(HNA, -1047.8, 54.8, 13.3, 140.0, WeaponType.M4, WaitState.LookAbout);
  bodyguard1.setThreatSearch(THREAT_PLAYER1);
  bodyguard1.setStayInSamePlace(true);

  bodyguard2 = createFuneralPed(HNA, -1042.44, 64.96, 15.5, 80.0, WeaponType.M4, WaitState.LookAbout);
  bodyguard2.setThreatSearch(THREAT_PLAYER1);

  $.ped_7 = Char.Create(PedType.Gang2, HNA, $.ped_group_x, $.ped_group_y, $.ped_zed);
  $.ped_7.clearThreatSearch();
  $.ped_7.setHeading($.ped_group_heading);
  $.ped_7.setOnlyDamagedByPlayer(true);

  $.ped_group_x -= 1.0;
  $.ped_group_y += 1.0;
  ped6 = Char.Create(PedType.Gang2, HNB, $.ped_group_x, $.ped_group_y, $.ped_zed);
  ped6.clearThreatSearch();
  ped6.turnToFaceChar($.ped_7);

  $.ped_group_x += 1.0;
  $.ped_8 = Char.Create(PedType.Gang2, HNB, $.ped_group_x, $.ped_group_y, $.ped_zed);
  $.ped_8.clearThreatSearch();
  $.ped_8.turnToFaceChar($.ped_7);

  $.mission_blip1.remove();
  $.mission_blip1 = Blip.AddForChar($.ped_7);
  $.timer_start = Clock.GetGameTimer();

  while (!$.player1.isInArea2D(MIN_X, MIN_Y, MAX_X, MAX_Y, false) && $.flag_alarm === 0) {
    await asyncWait(0);
    checkAlarm();
    updatePedChat();
    updateOstrich();
    updateTrafficDensity();
  }

  $.flag_alarm_check = 1;

  while ($.flag_alarm === 0) {
    await asyncWait(0);
    checkAlarm();
    if (Char.IsDead($.ped_7)) {
      break;
    }
    updateOstrich();
    updatePedChat();
    updateTrafficDensity();
  }

  while (!$.player1.isDead() && !Char.IsDead($.ped_7)) {
    await asyncWait(0);
    checkAlarm();

    if (
      ($.player1.locateOnFoot2D($.ped_group_x, $.ped_group_y, 30.0, 40.0, false) ||
        $.player1.locateInCar2D($.ped_group_x, $.ped_group_y, 10.0, 15.0, false)) &&
      $.player1.isWearing('player5')
    ) {
      spotted();
    }

    if (!$.player1.isInArea2D(MIN_X, MIN_Y, MAX_X, MAX_Y, false) && $.flag_alarm < 2) {
      if (ped2 && !Char.IsDead(ped2)) {
        ped2.setObjGotoCoordOnFoot($.ped2_x, $.ped2_y);
      }
      if (ped4 && !Char.IsDead(ped4)) {
        ped4.setObjGotoCoordOnFoot(PED4_X, PED4_Y);
      }
    }

    updatePedChat();
    updateOstrich();

    if (!Car.IsDead($.car_4)) {
      if ($.ped_7.isInCar($.car_4)) {
        $.var_tex2_car = $.car_4;
        updateHearseRoutine();
        if (!$.ped_7.isInArea2D(MIN_X, MIN_Y, MAX_X, MAX_Y, false)) {
          updateFlamingCoffins();
        }
      }
    } else if (!Car.IsDead($.car_3)) {
      if ($.ped_7.locateAnyMeansCar2D($.car_3, 30.0, 30.0, false) && !$.ped_7.isInCar($.car_3)) {
        $.ped_7.setObjEnterCarAsDriver($.car_3);
      }
      if ($.ped_7.isInCar($.car_3)) {
        $.var_tex2_car = $.car_3;
        updateHearseRoutine();
        if (!$.ped_7.isInArea2D(MIN_X, MIN_Y, MAX_X, MAX_Y, false)) {
          updateFlamingCoffins();
        }
        if ($.flag_ped7 === 1 && !$.car_3.isHealthGreater(350)) {
          $.ped_7.setObjLeaveCar($.car_3);
          $.car_3.setCruiseSpeed(0.0);
          if (!Char.IsDead($.driver_3)) {
            $.driver_3.giveWeapon(WeaponType.Tec9, 60);
            $.driver_3.setObjKillPlayerOnFoot($.player1);
          }
          $.flag_ped7 = 2;
        }
        if ($.flag_ped7 === 0) {
          $.car_3.setCruiseSpeed(40.0);
          $.car_3.setDrivingStyle(3);
          $.car_3.wanderRandomly();
          $.flag_ped7 = 1;
        }
      }
    }

    if (Car.IsDead($.car_4) && $.flag_car4_dead === 0) {
      $.flag_ped7 = 0;
      $.flag_car4_dead = 1;
    }
    if ($.flag_ped7 === 2 && !$.ped_7.isInAnyCar()) {
      if ($.flag_arm_ped7 === 0) {
        $.ped_7.setThreatSearch(THREAT_PLAYER1);
        $.ped_7.setHeedThreats(true);
        $.ped_7.turnToFacePlayer($.player1);
        $.ped_7.giveWeapon(WeaponType.M4, 9999);
        $.flag_arm_ped7 = 1;
      }
      $.flag_ped7 = 3;
    }

    if ((!ped6 || Char.IsDead(ped6) || ped6.isInCar($.car_1)) && !Car.IsDead($.car_1) && $.flag_ped6 === 0) {
      $.car_1.setCruiseSpeed(40.0);
      $.car_1.setDrivingStyle(2);
      $.car_1.setMission(CarMission.RamPlayerFaraway);
      $.flag_ped6 = 1;
    }

    updateTrafficDensity();
  }

  $.mission_blip1.remove();
  $.flag_alarm = 3;
  $.timer_dif = 7000;
  updateOstrich();

  if ($.flag_spotted === 0) {
    Text.PrintNow('TEX_2B', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }

  while ($.player1.isInZone('HAITI')) {
    await asyncWait(0);
    updateTrafficDensity();
    Text.PrintNow('TEXEXIT', 1000, TextStyle.Middle);
  }

  $.clothes_pickup5 = Pickup.CreateClothes(-1025.2, -429.2, 10.8, 5);
  $.clothes5_created = 1;
  void cloth4();
  $.flag_sergio_mission3_passed = 1;
  Game.SetThreatForPedType(PedType.Gang2, THREAT_GANG_CUBAN);
  Game.SetThreatForPedType(PedType.Gang1, THREAT_GANG_HAITIAN);

  Zone.SetPedInfo('GHETTO1', 1, 13, 60, 100, 0, 0, 0, 0, 0, 0, 0, 20);
  Zone.SetPedInfo('GHETTO1', 0, 10, 80, 100, 0, 0, 0, 0, 0, 0, 0, 10);
  Zone.SetCarInfo('GHETTO1', 1, 12, 60, 100, 0, 0, 0, 0, 0, 0, 0, 10);
  Zone.SetCarInfo('GHETTO1', 0, 10, 80, 100, 0, 0, 0, 0, 0, 0, 0, 10);

  Zone.SetPedInfo('GHETTO2', 1, 13, 100, 60, 0, 0, 0, 0, 0, 0, 0, 20);
  Zone.SetPedInfo('GHETTO2', 0, 10, 100, 80, 0, 0, 0, 0, 0, 0, 0, 10);
  Zone.SetCarInfo('GHETTO2', 1, 12, 100, 60, 0, 0, 0, 0, 0, 0, 0, 10);
  Zone.SetCarInfo('GHETTO2', 0, 10, 100, 80, 0, 0, 0, 0, 0, 0, 0, 10);

  $.sergio_contact_blip.remove();
}

function serg2Cleanup(): void {
  let chars: (Char | undefined)[];
  let cars: Car[];
  let i: number;

  $.timer_mobile_start = Clock.GetGameTimer();
  World.SetCarDensityMultiplier(1.0);
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  Path.SwitchRoadsOn(MIN_X, MIN_Y, 14.0, MAX_X, MAX_Y, 20.0);
  Game.ClearThreatForPedType(PedType.Gang2, THREAT_PLAYER1);
  $.mission_blip1.remove();
  $.cuban_clothes_blip.remove();

  chars = [
    ped1,
    ped2,
    ped3,
    ped4,
    ped5,
    ped6,
    $.ped_7,
    $.ped_8,
    $.gang_1,
    $.gang_2,
    bodyguard1,
    bodyguard2,
    $.driver_1,
    $.driver_3,
    $.driver_4,
  ];
  for (i = 0; i < chars.length; i++) {
    if (chars[i] && !Char.IsDead(chars[i]!)) {
      chars[i]!.markAsNoLongerNeeded();
    }
  }

  cars = [$.car_1, $.car_3, $.car_4, $.car_5, $.car_6];
  for (i = 0; i < cars.length; i++) {
    if (!Car.IsDead(cars[i])) {
      cars[i].markAsNoLongerNeeded();
    }
  }

  releaseModels(...SERG2_MODELS);
}

export default async function (): Promise<void> {
  await runMission(
    {
      name: 'story/serg2.ts',
      textTable: 'SERG2',
      passedKey: 'TEX_2',
      reward: 2500,
      progress: 1,
      dropoff: SERG2_DROPOFF,
    },
    serg2Body,
    serg2Cleanup
  );
}
