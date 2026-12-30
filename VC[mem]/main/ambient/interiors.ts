import { Button, Fade, Interior, PadId, PedStat, PedType, SwitchType, WaitState, WeaponType } from "../../../.config/vc.enums.mts";
import { type Vec3, loadModels, loadSpecialChars, releaseModels, restoreCameraBehindPlayer, unloadSpecialChars, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

interface StripPedDef {
  key: keyof typeof $;
  pedType: PedType;
  model: number;
  pos: Vec3;
  heading: number;
  waitState?: WaitState;
  idle?: boolean;
}

interface MalibuDancerDef {
  key: keyof typeof $;
  pedType: PedType;
  model: number;
}

const THREAT_PLAYER1 = 1;

const STRIP_PEDS: StripPedDef[] = [
  { key: "bouncer_1", pedType: PedType.CivMale, model: HMOST, pos: vec3(89.8, -1456.2, 9.4), heading: 287.0 },
  { key: "bouncer_2", pedType: PedType.CivMale, model: WMYBU, pos: vec3(89.15, -1461.3, 9.6), heading: 48.7 },
  { key: "dancer_2", pedType: PedType.CivFemale, model: BFYPR, pos: vec3(79.67, -1461.34, 10.6), heading: 168.0, waitState: WaitState.Stripper },
  { key: "s_punter_6", pedType: PedType.CivMale, model: WMOST, pos: vec3(79.5, -1463.1, 9.6), heading: 5.0, waitState: 29 as WaitState },
  { key: "s_punter_1", pedType: PedType.CivMale, model: WMOCA, pos: vec3(87.3, -1462.85, 9.6), heading: 117.0 },
  { key: "dancer_3", pedType: PedType.CivFemale, model: WFYBE, pos: vec3(86.06, -1463.6, 10.4), heading: 295.0, waitState: WaitState.Stripper },
  { key: "s_punter_2", pedType: PedType.CivMale, model: BKb, pos: vec3(79.0, -1466.31, 9.6), heading: 58.0 },
  { key: "s_punter_3", pedType: PedType.CivMale, model: BKa, pos: vec3(77.46, -1466.06, 9.6), heading: 265.0 },
  { key: "dancer_5", pedType: PedType.CivFemale, model: WFOBE, pos: vec3(78.07, -1465.7, 10.4), heading: 168.0, waitState: WaitState.Stripper },
  { key: "s_punter_4", pedType: PedType.CivMale, model: BMYBB, pos: vec3(81.35, -1459.9, 9.6), heading: 5.0, waitState: 29 as WaitState },
  { key: "s_punter_5", pedType: PedType.CivMale, model: WMOBE, pos: vec3(83.4, -1458.9, 9.6), heading: 60.0, waitState: 29 as WaitState },
  { key: "dancer_1", pedType: PedType.CivFemale, model: WFYG1, pos: vec3(81.45, -1457.44, 10.6), heading: 210.0, waitState: WaitState.Stripper },
  { key: "bar_staff1", pedType: PedType.CivFemale, model: BFYRI, pos: vec3(88.6, -1450.0, 9.6), heading: 325.0, idle: true },
  { key: "bar_staff2", pedType: PedType.CivFemale, model: HFYMD, pos: vec3(91.44, -1455.3, 9.6), heading: 128.0, idle: true },
];

const MALIBU_DANCERS: MalibuDancerDef[] = [
  { key: "dancer_1", pedType: PedType.CivMale, model: CBa },
  { key: "dancer_2", pedType: PedType.CivFemale, model: BFYRI },
  { key: "dancer_3", pedType: PedType.CivFemale, model: HFYRI },
  { key: "dancer_4", pedType: PedType.CivFemale, model: BFYRI },
  { key: "dancer_5", pedType: PedType.CivMale, model: CBa },
  { key: "dancer_6", pedType: PedType.CivMale, model: BMYRI },
  { key: "dancer_7", pedType: PedType.CivMale, model: BMYBB },
  { key: "dancer_8", pedType: PedType.CivFemale, model: WFYG1 },
  { key: "dancer_9", pedType: PedType.CivFemale, model: BFYRI },
  { key: "dancer_10", pedType: PedType.CivFemale, model: HFYRI },
  { key: "dancer_11", pedType: PedType.CivFemale, model: BFYRI },
  { key: "dancer_12", pedType: PedType.CivFemale, model: WFYG1 },
  { key: "dancer_13", pedType: PedType.CivMale, model: BMYRI },
  { key: "dancer_14", pedType: PedType.CivMale, model: BMYBB },
  { key: "dancer_15", pedType: PedType.CivFemale, model: HFYRI },
  { key: "dancer_16", pedType: PedType.CivMale, model: BMYBB },
  { key: "dancer_17", pedType: PedType.CivFemale, model: WFYG1 },
  { key: "dancer_18", pedType: PedType.CivFemale, model: BFYRI },
  { key: "dancer_19", pedType: PedType.CivFemale, model: HFYRI },
  { key: "dancer_20", pedType: PedType.CivMale, model: BFYRI },
  { key: "dancer_21", pedType: PedType.CivMale, model: BMYRI },
  { key: "dancer_22", pedType: PedType.CivFemale, model: WFYG1 },
  { key: "dancer_23", pedType: PedType.CivFemale, model: HFYRI },
  { key: "dancer_24", pedType: PedType.CivFemale, model: WFYG1 },
  { key: "dancer_25", pedType: PedType.CivFemale, model: BFYRI },
];

const VILLAGE_PEOPLE: Array<{ key: keyof typeof $; model: number; pos: Vec3 }> = [
  { key: "dancer_26", model: FIREMAN, pos: vec3(474.0, -72.14, 9.5) },
  { key: "dancer_27", model: WMYCW, pos: vec3(473.2, -70.9, 9.5) },
  { key: "dancer_28", model: BKa, pos: vec3(472.4, -69.65, 9.5) },
  { key: "dancer_29", model: ARMY, pos: vec3(471.6, -68.4, 9.5) },
  { key: "dancer_30", model: COP, pos: vec3(470.8, -67.15, 9.5) },
];

const GROOVY_CAMS: Array<{ pos: Vec3; lookAt: Vec3 }> = [
  { pos: vec3(68.45, -1456.37, 12.0), lookAt: vec3(66.0, -1454.5, 10.5) },
  { pos: vec3(65.21, -1454.1, 9.56), lookAt: vec3(67.36, -1456.33, 11.58) },
  { pos: vec3(68.0, -1455.6, 10.0), lookAt: vec3(64.9, -1454.5, 10.89) },
  { pos: vec3(67.47, -1456.14, 10.0), lookAt: vec3(65.4, -1454.25, 11.37) },
  { pos: vec3(65.93, -1454.6, 11.65), lookAt: vec3(68.42, -1458.24, 8.36) },
];

function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function blowUpRcIfAt(x: number, y: number, z: number): void {
  $.player_car_interiors = Rc.GetCar($.player1);
  if (!Car.IsDead($.player_car_interiors) && $.player_car_interiors.locate3D(x, y, z, 1.5, 1.5, 3.0, false)) {
    Rc.BlowUpBuggy();
  }
}

function warpOutOfBikeTo(x: number, y: number, z: number): void {
  if ($.player1.isPlaying() && ($.player1.isOnAnyBike() || $.player1.isInModel(CADDY))) {
    $.player_car_interiors = $.player1.storeCarIsInNoSave();
    $.player1.warpFromCarToCoord(x, y, z);
    $.player_car_interiors.delete();
  }
}

function setVehicleOrPlayerHeading(heading: number): void {
  if (!$.player1.isPlaying()) return;
  if ($.player1.isOnAnyBike() || $.player1.isInModel(CADDY)) {
    $.player_car_interiors = $.player1.storeCarIsInNoSave();
    $.player_car_interiors.setHeading(heading);
  } else {
    $.player1.setHeading(heading);
  }
}

function stripAustralianWeapons(): void {
  const store: Record<string, any> = $;
  let slot: number, res: { weaponType: WeaponType; weaponAmmo: number; weaponModel: number };

  if (!Game.IsAustralian()) return;
  for (slot = 1; slot <= 9; slot++) {
    res = $.scplayer.getWeaponInSlot(slot);
    store[`jobby_${slot}`] = res.weaponType;
    store[`ammo_slot_${slot}`] = res.weaponAmmo;
    store[`weapon_model_slot_${slot}`] = res.weaponModel;
  }
  $.player1.removeAllWeapons();
}

async function restoreAustralianWeapons(): Promise<void> {
  const store: Record<string, any> = $;
  let slot: number, res: { weaponType: WeaponType; weaponAmmo: number; weaponModel: number }, model: number;

  if (!Game.IsAustralian()) return;
  for (slot = 1; slot <= 9; slot++) {
    res = $.scplayer.getWeaponInSlot(slot);
    $.stroop = res.weaponAmmo;
    $.weapon_strip = res.weaponModel;
    if ($.weapon_strip !== WeaponType.Unarmed) {
      model = store[`weapon_model_slot_${slot}`];
      $.weapon_strip = model;
      await loadModels(model);
      if ($.player1.isPlaying()) {
        $.player1.giveWeapon(store[`jobby_${slot}`], store[`ammo_slot_${slot}`]);
      }
      releaseModels(model);
    }
  }
}

async function transitionOut(): Promise<void> {
  if (!$.player1.isPlaying()) return;
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Camera.SetFadingColor(0, 0, 1);

  if ($.flag_player_on_bank_2 === 0 && $.flag_player_on_lawyer_2 === 0 && $.flag_player_on_counter_1 === 0) {
    Camera.DoFade(500, Fade.Out);
  } else if ($.flag_player_in_malibu === 1) {
    Camera.SetFadingColor(0, 0, 0);
    Camera.DoFade(1500, Fade.Out);
  } else {
    Camera.DoFade(500, Fade.Out);
  }

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    $.flag_eject = $.player1.isPlaying() ? 0 : 1;
    if ($.flag_player_in_stripclub === 1) await populateStripClub();
    if ($.flag_player_in_malibu === 1) await populateMalibuClub();
  }
  World.SetCarDensityMultiplier(0.0);
}

async function transitionIn(): Promise<void> {
  Camera.SetFadingColor(0, 0, 1);
  if ($.flag_player_on_bank_2 === 0 && $.flag_player_on_lawyer_2 === 0 && $.flag_player_on_counter_1 === 0) {
    Camera.DoFade(500, Fade.In);
  } else if ($.flag_player_in_malibu === 1) {
    Camera.SetFadingColor(0, 0, 0);
    Camera.DoFade(1500, Fade.In);
  } else {
    Camera.DoFade(500, Fade.In);
  }

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    $.flag_eject = $.player1.isPlaying() ? 0 : 1;
  }

  if ($.player1.isPlaying()) {
    $.player1.setControl(true);
    Game.SetEveryoneIgnorePlayer($.player1, false);
  }
}

function exitInteriorCommon(): void {
  World.ClearExtraColors(false);
  World.SetCarDensityMultiplier(1.0);
  World.SwitchRubbish(true);
  Streaming.SetAreaVisible(Interior.MainMap);
}

function cleanupInteriors(): void {
  if ($.flag_interiors_cleanup !== 0) return;
  World.SwitchRubbish(true);
  World.ClearExtraColors(false);
  Path.SwitchPedRoadsOff(-956.0, -355.0, 5.0, -898.0, -328.0, 25.0);
  Path.SwitchPedRoadsOff(-414.0, -597.0, 12.0, -332.0, -555.0, 30.0);
  Path.SwitchPedRoadsOff(474.0, 1250.0, 17.0, 356.0, 1003.0, 32.0);
  Path.SwitchPedRoadsOff(354.9, -483.1, 21.0, 406.0, -490.0, 0.0);
  Path.SwitchPedRoadsOff(468.0, -77.0, 0.0, 490.0, -54.0, 30.0);
  Zone.SetPedInfo("STREET2", 1, 14, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20);
  Zone.SetPedInfo("STREET2", 0, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10);

  $.flag_player_in_cafe = 0;
  $.flag_player_in_malibu = 0;
  $.flag_player_in_stripclub = 0;
  $.flag_player_in_mall = 0;
  $.flag_player_in_hotel = 0;
  $.flag_player_in_cop_shop = 0;
  $.flag_player_in_shooting_range = 0;
  $.flag_player_in_apartment3c = 0;
  $.flag_player_in_mansion = 0;
  World.SetCarDensityMultiplier(1.0);
  $.flag_interiors_cleanup = 1;
}

function makeHostile(ped: Char): void {
  if (Char.IsDead(ped)) return;
  ped.setWaitState(WaitState.False, 0);
  if ($.player1.isPlaying()) {
    ped.setObjKillPlayerOnFoot($.player1);
  }
}

function fleeStripClub(ped: Char): void {
  if (Char.IsDead(ped)) return;
  ped.setWaitState(WaitState.False, 0);
  ped.setObjRunToCoord(65.8, -1444.0);
  ped.markAsNoLongerNeeded();
}

async function alertStripBouncers(): Promise<void> {
  if ($.flag_arm_bouncers === 0) {
    await loadModels(bat);
    $.flag_arm_bouncers = 1;
  }
  if (!Game.IsAustralian() && !Char.IsDead($.bouncer_1)) $.bouncer_1.giveWeapon(WeaponType.BaseballBat, 0);
  makeHostile($.bouncer_1);
  if (!Game.IsAustralian() && !Char.IsDead($.bouncer_2)) $.bouncer_2.giveWeapon(WeaponType.BaseballBat, 0);
  makeHostile($.bouncer_2);
}

async function updateStripClubBehavior(): Promise<void> {
  if ($.player1.isPlaying()) {
    if (Char.IsDead($.bouncer_1) || Char.IsDead($.bouncer_2) || !$.bouncer_1.isHealthGreater(95) || !$.bouncer_2.isHealthGreater(95)) {
      await alertStripBouncers();
    }

    if (Char.IsDead($.dancer_2) || Char.IsDead($.s_punter_6) || !$.dancer_2.isHealthGreater(95) || !$.s_punter_6.isHealthGreater(95)) {
      if (!Char.IsDead($.s_punter_6)) $.s_punter_6.stopLooking();
      fleeStripClub($.s_punter_6);
      if ($.flag_arm_dancer2 === 0) {
        if (!Game.IsAustralian()) await loadModels(knifecur);
        if (!Char.IsDead($.dancer_2)) {
          if (!Game.IsAustralian()) $.dancer_2.giveWeapon(WeaponType.Knife, 0);
          makeHostile($.dancer_2);
        }
        $.flag_arm_dancer2 = 1;
      }
      await alertStripBouncers();
    }

    if (!Char.IsDead($.s_punter_1) && !Char.IsDead($.dancer_3) && $.s_punter_1.isHealthGreater(95) && $.dancer_3.isHealthGreater(95)) {
      $.s_punter_1.setWaitState($.ped_routine_2, 999999);
    } else {
      fleeStripClub($.s_punter_1);
      makeHostile($.dancer_3);
      await alertStripBouncers();
    }

    if (!Char.IsDead($.s_punter_2) && !Char.IsDead($.s_punter_3) && !Char.IsDead($.dancer_5) && $.s_punter_2.isHealthGreater(95) && $.s_punter_3.isHealthGreater(95) && $.dancer_5.isHealthGreater(95)) {
      $.s_punter_2.setWaitState($.ped_routine_2, 999999);
      $.s_punter_3.setWaitState($.ped_routine_2, 999999);
    } else {
      makeHostile($.s_punter_2);
      makeHostile($.s_punter_3);
      fleeStripClub($.dancer_5);
      await alertStripBouncers();
    }

    if (Char.IsDead($.s_punter_4) || Char.IsDead($.s_punter_5) || Char.IsDead($.dancer_1) || !$.s_punter_4.isHealthGreater(95) || !$.s_punter_5.isHealthGreater(95) || !$.dancer_1.isHealthGreater(95)) {
      makeHostile($.s_punter_4);
      makeHostile($.s_punter_5);
      fleeStripClub($.dancer_1);
      await alertStripBouncers();
    }

    if (!Char.IsDead($.bar_staff1) && !Char.IsDead($.bar_staff2) && $.bar_staff1.isHealthGreater(95) && $.bar_staff2.isHealthGreater(95)) {
      $.bar_staff1.setWaitState($.ped_routine_3, 999999);
      $.bar_staff2.setWaitState($.ped_routine_5, 999999);
    } else {
      if ($.flag_arm_barstaff === 0) {
        if (!Game.IsAustralian()) await loadModels(machete);
        if (!Char.IsDead($.bar_staff1)) {
          if (!Game.IsAustralian()) $.bar_staff1.giveWeapon(WeaponType.Machete, 0);
          makeHostile($.bar_staff1);
        }
        $.flag_arm_barstaff = 1;
      }
      makeHostile($.bar_staff2);
      await alertStripBouncers();
    }
  }
  $.timer_populate_start = Clock.GetGameTimer();
}

async function runPrivateDanceRoom(): Promise<void> {
  let stripperModel: string, camIdx: number;

  if (!$.player1.isPlaying()) return;
  ONMISSION = 1;
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Camera.SetNearClip(0.1);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) return;
  }

  if ($.counter_tittycash_spent < 100) stripperModel = "stripc";
  else if ($.counter_tittycash_spent < 200) stripperModel = "stripa";
  else stripperModel = "stripb";

  await loadSpecialChars([[19, stripperModel]]);
  $.dancer_4 = Char.Create(PedType.CivMale, SPECIAL19, 66.6, -1455.46, 9.56);
  $.dancer_4.setHeading(33.0);
  $.dancer_4.clearThreatSearch();
  $.dancer_4.setWaitState(WaitState.Stripper, 999999);

  if (!Char.IsDead($.scplayer)) {
    $.scplayer.setCoordinates(65.5, -1453.7, 9.6);
    $.scplayer.setWaitState($.ped_routine_2, 999999);
    $.scplayer.setHeading(210.0);
  }

  $.counter_strip_cam = 0;
  Camera.SetFixedPosition(GROOVY_CAMS[0].pos.x, GROOVY_CAMS[0].pos.y, GROOVY_CAMS[0].pos.z, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(GROOVY_CAMS[0].lookAt.x, GROOVY_CAMS[0].lookAt.y, GROOVY_CAMS[0].lookAt.z, SwitchType.JumpCut);
  Camera.DoFade(500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) return;
  }

  Text.PrintHelp("EXIT_1");
  TIMERA = 5000;
  while ($.player1.isScoreGreater(5)) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) return;
    $.scplayer.setWaitState($.ped_routine_2, 999999);

    if (TIMERA > 5000) {
      $.player1.addScore(-5);
      TIMERA = 0;
      $.counter_tittycash_spent += 5;
      ++$.counter_strip_cam;
      if ($.counter_strip_cam === 6) $.counter_strip_cam = 0;
      if ($.counter_strip_cam >= 1 && $.counter_strip_cam <= 5) {
        camIdx = $.counter_strip_cam - 1;
        Camera.SetFixedPosition(GROOVY_CAMS[camIdx].pos.x, GROOVY_CAMS[camIdx].pos.y, GROOVY_CAMS[camIdx].pos.z, 0.0, 0.0, 0.0);
        Camera.PointAtPoint(GROOVY_CAMS[camIdx].lookAt.x, GROOVY_CAMS[camIdx].lookAt.y, GROOVY_CAMS[camIdx].lookAt.z, SwitchType.JumpCut);
      }
    }

    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      while (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        await asyncWait(0);
        if (!$.player1.isPlaying()) return;
      }
      break;
    }
  }

  Text.PrintNow("STRIP_1", 5000, 1);
  Camera.DoFade(500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) return;
  }
  $.dancer_4.delete();
  unloadSpecialChars(19);
  Text.ClearHelp();

  if ($.counter_tittycash_spent > 299 && $.flag_strip_asset_cutscene === 0) {
    exitInteriorCommon();
    Streaming.LoadScene(93.3, -1472.14, $.strpbuyz);
    Camera.SetFixedPosition(103.0, -1488.0, 15.7, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(99.5, -1476.6, 16.75, SwitchType.JumpCut);
    $.strip_cash_pickup = Pickup.CreateProtection(93.3, -1472.14, $.strpbuyz, $.stripclub_revenue, $.stripclub_revenue);
    Camera.DoFade(1000, Fade.In);
    while (Camera.GetFadingStatus()) await asyncWait(0);
    TIMERA = 0;
    while (TIMERA < 2000) await asyncWait(0);
    Text.PrintBig("ASSET_C", 10000, 6);
    Text.PrintWithNumberNow("ASSET_D", $.stripclub_revenue, 10000, 1);
    Camera.PointAtPoint(93.3, -1472.14, $.strpbuyz, SwitchType.Interpolation);
    Audio.PlayMissionPassedTune(1);
    TIMERA = 0;
    while (TIMERA < 5000) await asyncWait(0);
    Camera.DoFade(500, Fade.Out);
    while (Camera.GetFadingStatus()) await asyncWait(0);
    Streaming.LoadScene(72.0, -1454.7, 9.45);
    $.strip_door_poledance.delete();
    Streaming.SetAreaVisible(Interior.StripClub);
    World.SetExtraColors(2, false);
    World.SetCarDensityMultiplier(0.1);
    World.SwitchRubbish(false);
    $.flag_strip_asset_cutscene = 1;
    ++$.counter_60_percent;
    Stat.PlayerMadeProgress(1);
  }

  if ($.player1.isPlaying()) {
    $.scplayer.setWaitState(WaitState.False, 0);
    $.player1.setCoordinates(72.0, -1454.7, 9.45);
    $.player1.setHeading(208.0);
  }
  Text.ClearPrints();
  restoreCameraBehindPlayer();
  Camera.DoFade(500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) return;
  }
  if ($.player1.isPlaying()) {
    $.player1.setControl(true);
    Game.SetEveryoneIgnorePlayer($.player1, false);
    ONMISSION = 0;
  }
}

async function runVipDanceCutscene(): Promise<void> {
  ONMISSION = 1;
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Camera.SetNearClip(0.1);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) return;
  }

  Streaming.Switch(false);
  await loadSpecialChars([[1, "CSplay"], [19, "stripa"]]);
  Streaming.LoadAllModelsNow();
  Cutscene.Load("STRIPA");
  Cutscene.SetOffset(69.5133, -1444.6984, 9.5255);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim("CSplay");
  $.private_dancer = CutsceneObject.Create(SPECIAL19);
  $.private_dancer.setAnim("stripa");

  if ($.player1.isPlaying()) {
    $.player1.setCoordinates(66.5, -1445.5, 9.6);
    $.player1.setHeading(220.0);
  }

  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  while ($.cs_time < 25000) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  Camera.DoFade(1500, Fade.Out);
  while (Camera.GetFadingStatus()) await asyncWait(0);
  while (!Cutscene.HasFinished()) await asyncWait(0);

  Cutscene.Clear();
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  Camera.SetInFrontOfPlayer();
  unloadSpecialChars(1, 19);
  Camera.DoFade(1500, Fade.In);
  ++$.counter_private_dancer;
  if ($.counter_private_dancer > 2) $.counter_private_dancer = 0;

  while (Camera.GetFadingStatus()) await asyncWait(0);
  if ($.player1.isPlaying()) {
    $.player1.setControl(true);
    Game.SetEveryoneIgnorePlayer($.player1, false);
    ONMISSION = 0;
  }
}

async function populateStripClub(): Promise<void> {
  const store: Record<string, any> = $;
  let i: number, def: StripPedDef, ped: Char;

  if ($.flag_player_in_stripclub === 1) {
    if ($.flag_strip_populate === 1) {
      await updateStripClubBehavior();
      if ($.player1.isPlaying() && $.player1.isScoreGreater(5) && ONMISSION === 0) {
        if ($.player1.locateOnFoot2D(69.3, -1455.9, 1.0, 1.0, true) && $.player1.canStartMission()) {
          await runPrivateDanceRoom();
        }
      }
      if ($.player1.isPlaying() && $.flag_strip_asset_cutscene === 1 && ONMISSION === 0) {
        if ($.player1.locateOnFoot2D(70.0, -1443.64, 1.0, 1.0, true) && $.player1.canStartMission()) {
          $.player1.makeSafeForCutscene();
          await runVipDanceCutscene();
        }
      }
      return;
    }

    if ($.flag_strip_populate === 0) {
      $.ped_routine_1 = 24;
      $.ped_routine_2 = 24;
      $.ped_routine_3 = 25;
      $.ped_routine_4 = 29;
      $.ped_routine_5 = 19;

      await loadModels(WFYG1, WFYBE, BFYPR, WFOBE, BFYRI, HFYMD, WMOCA, BKa, BKb, WMOST, WMOBE, BMYBB, HMOST, WMYBU);
      Streaming.RequestAnimation("RIOT");
      Streaming.RequestAnimation("STRIP");
      while (!Streaming.HasAnimationLoaded("RIOT") || !Streaming.HasAnimationLoaded("STRIP")) {
        Streaming.RequestAnimation("RIOT");
        Streaming.RequestAnimation("STRIP");
        await asyncWait(0);
      }

      for (i = 0; i < STRIP_PEDS.length; i++) {
        def = STRIP_PEDS[i];
        ped = Char.Create(def.pedType, def.model, def.pos.x, def.pos.y, def.pos.z);
        ped.setHeading(def.heading);
        ped.clearThreatSearch();
        if (def.waitState !== undefined) ped.setWaitState(def.waitState, 999999);
        if (def.idle) ped.setIdle();
        store[def.key] = ped;
      }

      await updateStripClubBehavior();
      $.flag_strip_populate = 1;
    }
  } else if ($.flag_strip_populate > 0) {
    while (!$.player1.isPlaying()) await asyncWait(0);
    for (i = 0; i < STRIP_PEDS.length; i++) {
      store[STRIP_PEDS[i].key].delete();
    }
    releaseModels(WFYG1, WFYBE, BFYPR, WFOBE, BFYRI, HFYMD, WMOCA, BKa, BKb, WMOST, WMOBE, BMYBB, HMOST, WMYBU, machete, knifecur);
    unloadSpecialChars(19, 18, 17);
    Streaming.RemoveAnimation("RIOT");
    Streaming.RemoveAnimation("STRIP");
    $.flag_arm_bouncers = 0;
    $.flag_launch_bouncers = 0;
    $.flag_arm_barstaff = 0;
    $.flag_strip_populate = 0;
  }
}

function setupMalibuDancer(ped: Char, heading: number): void {
  if ($.flag_ymca < 1) {
    ped.clearThreatSearch();
    ped.setHeedThreats(true);
    ped.setPersonality(PedStat.StreetGuy);
    ped.setWaitState(WaitState.Stripper, 999999);
  }
  if ($.flag_ymca < 2) {
    ped.setHeading(heading);
  }
}

function attackMalibuPlayer(): void {
  if (!$.player1.isPlaying()) return;
  if (!Char.IsDead($.bouncer_1)) $.bouncer_1.setObjKillPlayerOnFoot($.player1);
  if (!Char.IsDead($.bouncer_2)) $.bouncer_2.setObjKillPlayerOnFoot($.player1);
  if (!Char.IsDead($.bouncer_3)) $.bouncer_3.setObjKillPlayerOnFoot($.player1);
  if (!Char.IsDead($.bouncer_4)) $.bouncer_4.setObjKillPlayerOnFoot($.player1);
}

async function populateMalibuClub(): Promise<void> {
  const store: Record<string, any> = $;
  let i: number, def: MalibuDancerDef, ped: Char;

  if ($.flag_player_in_malibu === 1) {
    if ($.flag_malibu_populate === 0) {
      $.ped_routine_1 = 24;
      $.ped_routine_2 = 24;
      $.ped_routine_3 = 25;
      $.ped_routine_4 = 29;
      $.ped_routine_5 = 19;

      await loadModels(WFYG1, HFYRI, BFYRI, CBa, BMYRI, BMYBB, FIREMAN, WMYCW, ARMY, BKa, brassknuckle);
      await loadSpecialChars([[19, "BGa"]]);
      Streaming.RequestAnimation("STRIP");
      while (!Streaming.HasAnimationLoaded("STRIP")) {
        Streaming.RequestAnimation("STRIP");
        await asyncWait(0);
      }

      for (i = 0; i < MALIBU_DANCERS.length; i++) {
        await asyncWait(0);
        $.dancer_x = randomFloat(474.0, 481.0);
        $.dancer_y = randomFloat(-69.0, -61.0);
        $.radial_float = randomFloat(0.0, 360.0);
        ++$.counter_dancers;
        def = MALIBU_DANCERS[i];
        ped = Char.Create(def.pedType, def.model, $.dancer_x, $.dancer_y, $.dancer_z);
        setupMalibuDancer(ped, $.radial_float);
        store[def.key] = ped;
      }

      for (i = 0; i < VILLAGE_PEOPLE.length; i++) {
        ped = Char.Create(PedType.CivMale, VILLAGE_PEOPLE[i].model, VILLAGE_PEOPLE[i].pos.x, VILLAGE_PEOPLE[i].pos.y, VILLAGE_PEOPLE[i].pos.z);
        ped.setHeading(310.0);
        setupMalibuDancer(ped, $.radial_float);
        store[VILLAGE_PEOPLE[i].key] = ped;
      }

      $.bouncer_1 = Char.Create(PedType.CivMale, SPECIAL19, 487.8, -77.3, 10.5);
      $.bouncer_1.setHeading(55.0);
      $.bouncer_1.setPersonality(PedStat.Psycho);
      $.bouncer_1.giveWeapon(WeaponType.BrassKnuckles, 0);

      $.bouncer_2 = Char.Create(PedType.CivMale, SPECIAL19, 490.9, -74.4, 10.5);
      $.bouncer_2.setHeading(55.0);
      $.bouncer_2.setPersonality(PedStat.Psycho);
      $.bouncer_2.giveWeapon(WeaponType.BrassKnuckles, 0);

      if ($.flag_bought_malibu === 0) {
        $.bouncer_3 = Char.Create(PedType.CivMale, SPECIAL19, 463.2, -58.16, 10.5);
        $.bouncer_3.setHeading(250.0);
        $.bouncer_3.setPersonality(PedStat.Psycho);
        $.bouncer_3.setHealth(200);
        $.bouncer_3.giveWeapon(WeaponType.BrassKnuckles, 0);

        $.bouncer_4 = Char.Create(PedType.CivMale, SPECIAL19, 465.5, -51.7, 14.7);
        $.bouncer_4.setHeading(134.0);
        $.bouncer_4.setPersonality(PedStat.Psycho);
        $.bouncer_4.giveWeapon(WeaponType.BrassKnuckles, 0);

        $.bar_staff1 = Char.Create(PedType.CivFemale, BFYRI, 465.25, -54.66, 10.5);
        $.bar_staff1.setHeading(50.0);
        $.bar_staff1.setPersonality(PedStat.Psycho);
      } else {
        $.bouncer_3 = Char.Create(PedType.CivMale, SPECIAL19, 467.65, -60.36, 9.5);
        $.bouncer_3.setHeading(250.0);
        $.bouncer_3.setPersonality(PedStat.Psycho);
        $.bouncer_3.giveWeapon(WeaponType.BrassKnuckles, 0);

        $.bouncer_4 = Char.Create(PedType.CivMale, SPECIAL19, 468.0, -55.6, 10.5);
        $.bouncer_4.setHeading(60.0);
        $.bouncer_4.setPersonality(PedStat.Psycho);
        $.bouncer_4.giveWeapon(WeaponType.BrassKnuckles, 0);

        await loadSpecialChars([[18, "stripa"]]);
        $.bar_staff1 = Char.Create(PedType.CivFemale, SPECIAL18, 466.6, -54.56, 10.5);
        $.bar_staff1.setHeading(245.0);
        $.bar_staff1.setPersonality(PedStat.Psycho);
        $.bar_staff1.setWaitState(25, 8000);
      }
      TIMERA = 0;
      $.flag_malibu_populate = 1;
    }

    if ($.flag_malibu_populate === 1 && $.player1.isPlaying()) {
      if (($.player1.isShooting() || $.player1.isWantedLevelGreater(0)) && $.flag_bought_malibu === 0) {
        attackMalibuPlayer();
      }
      if (TIMERA > 10000 && $.flag_launch_bouncers === 0 && !Char.IsDead($.bar_staff1)) {
        $.bar_staff1.setWaitState(25, 8000);
      }
      if ($.flag_bought_malibu === 0 && $.flag_launch_bouncers === 0 && !Char.IsDead($.bar_staff1)) {
        if ($.player1.locateOnFoot3D(462.7, -57.3, 11.5, 1.5, 1.5, 2.0, false)) {
          await loadModels(buddyshot);
          if (!Char.IsDead($.bar_staff1) && $.player1.isPlaying()) {
            $.bar_staff1.giveWeapon(WeaponType.Stubby, 20);
            $.bar_staff1.setObjKillPlayerOnFoot($.player1);
          }
          attackMalibuPlayer();
          $.flag_launch_bouncers = 1;
        }
      }
      if (TIMERA > 10000) {
        $.flag_ymca = 1;
        $.radial_float = randomFloat(0.0, 360.0);
        for (i = 0; i < VILLAGE_PEOPLE.length; i++) {
          ped = store[VILLAGE_PEOPLE[i].key];
          if (!Char.IsDead(ped)) setupMalibuDancer(ped, $.radial_float);
        }
        TIMERA = 0;
      }
    }
  } else if ($.flag_malibu_populate > 0) {
    while (!$.player1.isPlaying()) await asyncWait(0);
    for (i = 0; i < MALIBU_DANCERS.length; i++) store[MALIBU_DANCERS[i].key].delete();
    for (i = 0; i < VILLAGE_PEOPLE.length; i++) store[VILLAGE_PEOPLE[i].key].delete();
    $.bar_staff1.delete();
    $.bouncer_1.delete();
    $.bouncer_2.delete();
    $.bouncer_3.delete();
    $.bouncer_4.delete();

    releaseModels(FIREMAN, WMYCW, ARMY, BKa, WFYG1, HFYRI, BFYRI, CBa, BMYRI, BMYBB, brassknuckle);
    unloadSpecialChars(19);
    if ($.flag_bought_malibu === 0) {
      if ($.flag_launch_bouncers === 1) releaseModels(buddyshot);
    } else {
      unloadSpecialChars(18);
    }
    Streaming.RemoveAnimation("STRIP");
    $.flag_malibu_populate = 0;
    $.counter_dancers = 0;
    $.dancer_x = 0.0;
    $.dancer_y = 0.0;
    $.radius = 0.0;
    $.radial_float = 0.0;
    $.flag_launch_bouncers = 0;
    $.flag_ymca = 0;
  }
}

function deleteMalibuDoormen(): void {
  if ($.flag_create_doorman === 1) {
    unloadSpecialChars(15);
    $.door_man1.removeElegantly();
    $.door_man2.removeElegantly();
    $.flag_create_doorman = 0;
    $.flag_launch_doorman = 0;
  }
}

async function handleMallDoor(
  rcPos: Vec3, triggerPos: Vec3, triggerRadius: Vec3,
  enterScene: Vec3, enterPos: Vec3, enterHeading: number,
  exitPos: Vec3, exitHeading: number
): Promise<boolean> {
  if ($.flag_player_in_mall === 0) {
    if ($.player1.isInRemoteMode()) {
      blowUpRcIfAt(rcPos.x, rcPos.y, rcPos.z);
    } else if ($.player1.locateAnyMeans3D(triggerPos.x, triggerPos.y, triggerPos.z, triggerRadius.x, triggerRadius.y, triggerRadius.z, false)) {
      if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike() && !$.player1.isInModel(CADDY)) return true;
      Text.PrintBig("MALL1", 3000, 2);
      await transitionOut();
      if ($.flag_eject === 0) {
        $.flag_player_in_mall = 1;
        Streaming.SetAreaVisible(Interior.Mall);
        Path.SwitchPedRoadsOn(474.0, 1250.0, 17.0, 356.0, 1003.0, 32.0);
        World.SwitchRubbish(false);
        Streaming.LoadScene(enterScene.x, enterScene.y, enterScene.z);
        $.player1.setCoordinates(enterPos.x, enterPos.y, enterPos.z);
        setVehicleOrPlayerHeading(enterHeading);
        World.SetExtraColors(6, false);
        World.SetCarDensityMultiplier(0.1);
        await transitionIn();
      } else {
        return true;
      }
    }
  }

  if ($.flag_player_in_mall === 1) {
    if ($.player1.locateAnyMeans3D(triggerPos.x, triggerPos.y, triggerPos.z, triggerRadius.x, triggerRadius.y, triggerRadius.z, false)) {
      if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike() && !$.player1.isInModel(CADDY)) return true;
      Text.PrintBig("BEACH3", 3000, 2);
      await transitionOut();
      if ($.flag_eject === 0) {
        $.flag_player_in_mall = 0;
        exitInteriorCommon();
        Path.SwitchPedRoadsOff(474.0, 1250.0, 17.0, 356.0, 1003.0, 32.0);
        World.ClearArea(exitPos.x, exitPos.y, exitPos.z, 1.0, false);
        Streaming.LoadScene(exitPos.x, exitPos.y, exitPos.z);
        $.player1.setCoordinates(exitPos.x, exitPos.y, exitPos.z);
        setVehicleOrPlayerHeading(exitHeading);
        await transitionIn();
      } else {
        return true;
      }
    }
  }
  return false;
}

/** Run the interior portals, lighting, door toggles, and club population loops. */
export async function startInteriors(): Promise<void> {
  $.flag_eject = 0;
  $.pooz_counter = 0;
  $.counter_private_dancer = 0;
  $.flag_player_on_rc_mission = 0;

  while (true) {
    await asyncWait(0);
    ++$.pooz_counter;

    if (!$.player1.isPlaying()) {
      cleanupInteriors();
      await populateStripClub();
      await populateMalibuClub();
      if ($.pooz_counter > 1) $.pooz_counter = 0;
      continue;
    }

    $.flag_interiors_cleanup = 0;

    // Strip Club (tick 1)
    if ($.pooz_counter === 1 && ($.player1.isInZone("BEACH1") || $.flag_player_on_rc_mission === 1) && $.flag_membership === 1) {
      if (ONMISSION === 0 && $.flag_strip_doors_open === 0) {
        $.strip_doors.delete();
        $.strip_doors = ScriptObject.CreateNoOffset(stripclbdropen, 97.203, -1469.731, 10.578);
        $.strip_doors.dontRemove();
        $.flag_strip_doors_open = 1;
        $.flag_strip_doors_closed = 0;
      } else if (ONMISSION !== 0 && $.flag_strip_doors_closed === 0) {
        $.strip_doors.delete();
        $.strip_doors = ScriptObject.CreateNoOffset(stripclbdrclsd, 97.203, -1469.731, 10.578);
        $.strip_doors.dontRemove();
        $.flag_strip_doors_closed = 1;
        $.flag_strip_doors_open = 0;
      }

      if ($.player1.isPlaying()) {
        if ($.flag_player_in_stripclub === 0 && ONMISSION === 0) {
          if ($.player1.isInRemoteMode()) {
            blowUpRcIfAt(95.3, -1468.3, 9.5);
          } else if ($.player1.locateAnyMeans3D(95.3, -1468.3, 9.5, 1.5, 1.5, 3.0, false)) {
            if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike() && !$.player1.isInModel(CADDY)) continue;
            $.flag_player_in_stripclub = 1;
            Text.PrintBig("STRIP", 3000, 2);
            await transitionOut();
            warpOutOfBikeTo(91.2, -1460.9, 10.0);
            stripAustralianWeapons();
            if ($.flag_eject !== 0) continue;
            Streaming.SetAreaVisible(Interior.StripClub);
            Streaming.LoadScene(91.2, -1460.9, 10.6);
            $.player1.setCoordinates(91.2, -1460.9, 10.0);
            $.player1.setHeading(40.0);
            World.SetExtraColors(2, false);
            World.SetCarDensityMultiplier(0.1);
            World.SwitchRubbish(false);
            await transitionIn();
          }
        }
        if ($.flag_player_in_stripclub === 1 && $.player1.locateAnyMeans3D(92.23, -1463.1, 9.5, 1.5, 1.5, 3.0, false)) {
          if ($.player1.isInAnyCar()) continue;
          Text.PrintBig("BEACH1", 3000, 2);
          await transitionOut();
          if ($.flag_eject !== 0) continue;
          $.flag_player_in_stripclub = 0;
          exitInteriorCommon();
          World.ClearArea(97.7, -1472.2, 10.5, 1.0, false);
          Streaming.LoadScene(97.7, -1472.2, 10.5);
          $.player1.setCoordinates(97.7, -1472.2, 9.7);
          $.player1.setHeading(280.0);
          Camera.SetInFrontOfPlayer();
          await restoreAustralianWeapons();
          await transitionIn();
        }
      }
    }

    // Ocean View Hotel (tick 2)
    if ($.pooz_counter === 2 && ($.player1.isInZone("BEACH1") || $.flag_player_on_rc_mission === 1)) {
      if ($.flag_player_in_hotel === 0) {
        if ($.player1.isInRemoteMode()) {
          blowUpRcIfAt(229.5, -1277.7, 11.5);
        } else if ($.player1.isInArea3D(222.0, -1274.0, 11.0, 229.0, -1280.7, 14.0, false)) {
          if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
          Text.PrintBig("HOTEL", 3000, 2);
          await transitionOut();
          warpOutOfBikeTo(225.0, -1277.3, 11.5);
          if ($.flag_eject !== 0) continue;
          $.flag_player_in_hotel = 1;
          Streaming.SetAreaVisible(Interior.Hotel);
          World.SwitchRubbish(false);
          Streaming.LoadScene(225.0, -1277.3, 12.0);
          $.player1.setCoordinates(225.0, -1277.3, 11.5);
          $.player1.setHeading(80.0);
          World.SetExtraColors(3, false);
          await transitionIn();
        }
      }
      if ($.flag_player_in_hotel === 1 && $.player1.isInArea3D(235.0, -1274.0, 11.0, 227.5, -1280.7, 16.0, false)) {
        if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
        Text.PrintBig("BEACH1", 3000, 2);
        await transitionOut();
        if ($.flag_eject !== 0) continue;
        exitInteriorCommon();
        $.flag_player_in_hotel = 0;
        World.ClearArea(233.5, -1278.45, 11.0, 1.0, false);
        Streaming.LoadScene(233.5, -1278.45, 11.0);
        $.player1.setCoordinates(233.5, -1278.45, 11.0);
        $.player1.setHeading(270.0);
        await transitionIn();
      }
    }

    // Apartment 3c (tick 1)
    if ($.pooz_counter === 1 && ($.player1.isInZone("BEACH1") || $.flag_player_on_rc_mission === 1)) {
      if ($.flag_player_in_apartment3c === 0) {
        if ($.player1.isInRemoteMode()) {
          blowUpRcIfAt(26.73, -1329.8, 13.0);
        } else if ($.player1.locateAnyMeans3D(26.95, -1328.3, 13.0, 1.0, 1.0, 2.0, false)) {
          warpOutOfBikeTo(27.19, -1327.0, 12.0);
          if ($.player1.isInAnyCar()) continue;
          Text.PrintBig("SCARF", 3000, 2);
          await transitionOut();
          if ($.flag_eject !== 0) continue;
          $.flag_player_in_apartment3c = 1;
          Streaming.SetAreaVisible(Interior.BikerBar);
          World.SwitchRubbish(false);
          Streaming.LoadScene(27.19, -1327.0, 12.0);
          $.player1.setCoordinates(27.19, -1327.0, 12.0);
          $.player1.setHeading(23.0);
          World.SetExtraColors(3, false);
          await transitionIn();
        }
      }
      if ($.flag_player_in_apartment3c === 1 && $.player1.locateAnyMeans3D(26.73, -1329.8, 13.0, 1.0, 1.0, 2.0, false)) {
        if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
        Text.PrintBig("BEACH1", 3000, 2);
        await transitionOut();
        if ($.flag_eject !== 0) continue;
        exitInteriorCommon();
        $.flag_player_in_apartment3c = 0;
        World.ClearArea(27.33, -1331.1, 11.8, 1.0, false);
        Streaming.LoadScene(27.33, -1331.1, 11.8);
        $.player1.setCoordinates(27.33, -1331.1, 11.8);
        $.player1.setHeading(160.0);
        Camera.SetInFrontOfPlayer();
        await transitionIn();
      }
    }

    // Police HQ (tick 1)
    if ($.pooz_counter === 1 && ($.player1.isInZone("BEACH2") || $.flag_player_on_rc_mission === 1)) {
      if (ONMISSION === 0 || $.flag_player_on_bank1_mission === 1 || $.flag_player_on_colonel1_mission === 1) {
        if ($.flag_cop_doors_open === 0) {
          $.cop_doors.delete();
          $.cop_doors = ScriptObject.CreateNoOffset(cop_dr_open, 396.458, -473.047, 12.6);
          $.cop_doors.dontRemove();
          $.flag_cop_doors_open = 1;
          $.flag_cop_doors_closed = 0;
        }
      } else if ($.flag_cop_doors_closed === 0) {
        $.cop_doors.delete();
        $.cop_doors = ScriptObject.CreateNoOffset(cop_dr_closed, 396.545, -472.883, 12.6);
        $.cop_doors.dontRemove();
        $.flag_cop_doors_closed = 1;
        $.flag_cop_doors_open = 0;
      }

      if ($.player1.isPlaying()) {
        if ((ONMISSION === 0 || $.flag_player_on_bank1_mission === 1 || $.flag_player_on_colonel1_mission === 1) && $.flag_player_in_cop_shop === 0) {
          if ($.player1.isInRemoteMode()) {
            blowUpRcIfAt(397.0, -472.0, 12.0);
          } else if ($.player1.isInAngledArea3D(399.0, -474.5, 11.0, 394.3, -470.8, 14.5, 2.5, false)) {
            if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
            Text.PrintBig("POL_HQ", 3000, 2);
            await transitionOut();
            warpOutOfBikeTo(393.8, -475.8, 11.4);
            if ($.flag_eject !== 0) continue;
            Streaming.SetAreaVisible(Interior.PoliceStation);
            $.flag_player_in_cop_shop = 1;
            if ($.flag_player_on_bank1_mission === 0) {
              Zone.SetPedInfo("STREET2", 1, 14, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1000);
              Zone.SetPedInfo("STREET2", 0, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1000);
              Path.SwitchPedRoadsOn(354.9, -483.1, 21.0, 406.0, -490.0, 0.0);
              Path.SwitchPedRoadsOn(376.66, -453.85, -10.0, 328.91, -504.02, 30.0);
              World.ClearArea(400.0, -486.5, 10.0, 5.0, true);
            }
            World.SwitchRubbish(false);
            Streaming.LoadScene(393.8, -475.8, 11.4);
            $.player1.setCoordinates(393.8, -475.8, 11.4);
            $.player1.setHeading(137.0);
            World.SetExtraColors(5, false);
            await transitionIn();
          }
        }
        if ($.flag_player_in_cop_shop === 1 && $.player1.isInAngledArea3D(399.3, -472.9, 11.0, 394.8, -469.3, 14.5, 1.5, false)) {
          if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
          Text.PrintBig("BEACH2", 3000, 2);
          await transitionOut();
          if ($.flag_eject !== 0) continue;
          exitInteriorCommon();
          Path.SwitchPedRoadsOff(354.9, -483.1, 21.0, 406.0, -490.0, 10.0);
          World.ClearArea(399.38, -468.6, 10.7, 1.0, false);
          $.flag_player_in_cop_shop = 0;
          if ($.flag_player_on_bank1_mission === 0) {
            Zone.SetPedInfo("STREET2", 1, 14, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20);
            Zone.SetPedInfo("STREET2", 0, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10);
            Path.SwitchPedRoadsOff(354.9, -483.1, 21.0, 406.0, -490.0, 0.0);
            Path.SwitchPedRoadsOff(376.66, -453.85, -10.0, 328.91, -504.02, 30.0);
          }
          Streaming.LoadScene(399.38, -468.6, 10.7);
          $.player1.setCoordinates(399.38, -468.6, 10.7);
          $.player1.setHeading(330.0);
          await transitionIn();
        }
      }
    }

    // The Malibu Club (tick 1)
    if ($.pooz_counter === 1) {
      if ($.player1.isInZone("BEACH3") || $.flag_player_on_rc_mission === 1) {
        if (ONMISSION === 0) {
          if ($.flag_player_in_malibu === 0) {
            $.ground_z = World.GetGroundZFor3DCoord(492.5, -76.17, 10.5);
            if ($.ground_z > 0.0) {
              if ($.flag_create_doorman === 0 && !Camera.IsPointOnScreen(489.6, -79.8, 10.5, 2.0) && !Camera.IsPointOnScreen(492.5, -76.17, 10.5, 2.0)) {
                await loadSpecialChars([[15, "BGb"]]);
                $.door_man1 = Char.Create(PedType.CivMale, SPECIAL15, 489.6, -79.8, 10.5);
                $.door_man1.setHeading(225.0);
                $.door_man1.setHealth(200);
                $.door_man1.clearThreatSearch();
                $.door_man1.setHeedThreats(true);
                $.door_man1.setPersonality(PedStat.StreetGuy);

                $.door_man2 = Char.Create(PedType.CivMale, SPECIAL15, 492.5, -76.17, 10.5);
                $.door_man2.setHeading(225.0);
                $.door_man2.setHealth(200);
                $.door_man2.clearThreatSearch();
                $.door_man2.setHeedThreats(true);
                $.door_man2.setPersonality(PedStat.StreetGuy);
                $.flag_create_doorman = 1;
              }
            } else {
              deleteMalibuDoormen();
            }
            if ($.flag_create_doorman === 1 && $.flag_launch_doorman === 0) {
              if (!Char.IsDead($.door_man1) && !$.door_man1.isHealthGreater(199) && !Char.IsDead($.door_man2)) {
                $.door_man2.setThreatSearch(THREAT_PLAYER1);
                $.flag_launch_doorman = 1;
              }
              if (!Char.IsDead($.door_man2) && !$.door_man2.isHealthGreater(199) && !Char.IsDead($.door_man1)) {
                $.door_man1.setThreatSearch(THREAT_PLAYER1);
                $.flag_launch_doorman = 1;
              }
            }
          } else {
            deleteMalibuDoormen();
          }

          if ($.flag_malibu_doors_open === 0) {
            $.malibu_doors.delete();
            $.malibu_doors = ScriptObject.CreateNoOffset(od_clbdr_open, 490.34, -77.017, 11.598);
            $.malibu_doors.dontRemove();
            $.flag_malibu_doors_open = 1;
            $.flag_malibu_doors_closed = 0;
          }
        } else {
          if ($.flag_malibu_doors_closed === 0 && $.flag_player_on_lawyer_2 === 0 && $.flag_player_on_counter_1 === 0) {
            $.malibu_doors.delete();
            $.malibu_doors = ScriptObject.CreateNoOffset(od_clbdr_close, 490.34, -77.017, 11.598);
            $.malibu_doors.dontRemove();
            $.flag_malibu_doors_closed = 1;
            $.flag_malibu_doors_open = 0;
          }
          deleteMalibuDoormen();
        }

        if ($.flag_kent_mission_active === 0 && $.player1.isPlaying()) {
          if ($.flag_player_in_malibu === 0 && ONMISSION === 0) {
            if ($.player1.isInRemoteMode()) {
              blowUpRcIfAt(491.0, -77.7, 10.4);
            } else if ($.player1.locateAnyMeans3D(491.0, -77.7, 10.4, 1.5, 1.5, 3.0, false)) {
              if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
              $.flag_player_in_malibu = 1;
              Text.PrintBig("MALIBU", 3000, 2);
              await transitionOut();
              warpOutOfBikeTo(484.2, -72.5, 9.5);
              if ($.flag_eject !== 0) continue;
              Streaming.SetAreaVisible(Interior.MalibuClub);
              Path.SwitchPedRoadsOn(468.0, -77.0, 0.0, 490.0, -54.0, 30.0);
              World.SwitchRubbish(false);
              Streaming.LoadScene(484.2, -72.5, 9.5);
              $.player1.setCoordinates(484.2, -72.5, 9.5);
              $.player1.setHeading(60.0);
              World.SetExtraColors(1, false);
              World.ClearArea(491.0, -77.7, 10.4, 1.0, true);
              if ($.flag_player_on_counter_1 === 0 && $.flag_player_on_lawyer_2 === 0) {
                await transitionIn();
              }
            }
          }
          if ($.flag_player_in_malibu === 1 && $.player1.locateAnyMeans3D(488.6, -75.4, 10.4, 1.5, 1.5, 3.0, false)) {
            if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
            if ($.flag_player_on_counter_1 === 0 && $.flag_player_on_lawyer_2 === 0) {
              await transitionOut();
              Text.PrintBig("BEACH3", 3000, 2);
            }
            if ($.flag_eject !== 0) continue;
            $.flag_player_in_malibu = 0;
            exitInteriorCommon();
            Path.SwitchPedRoadsOff(468.0, -77.0, 0.0, 490.0, -54.0, 30.0);
            World.ClearArea(493.1, -82.4, 10.8, 1.0, false);
            Streaming.LoadScene(493.1, -82.4, 10.8);
            $.player1.setCoordinates(493.1, -82.4, 9.8);
            $.player1.setHeading(220.0);
            await transitionIn();
          }
        }
      } else {
        deleteMalibuDoormen();
      }
    }

    // Cafe Robina (tick 2)
    if ($.pooz_counter === 2 && ($.player1.isInZone("HAVANA") || $.flag_player_on_rc_mission === 1)) {
      if ($.player1.isInRemoteMode()) {
        blowUpRcIfAt(-1170.0, -609.0, 11.0);
      } else if ($.flag_player_in_cafe === 0 && $.player1.locateAnyMeans3D(-1170.0, -609.0, 11.0, 1.5, 1.5, 3.0, false)) {
        if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
        Text.PrintBig("UMBERTO", 3000, 2);
        await transitionOut();
        warpOutOfBikeTo(-1170.0, -611.0, 11.0);
        if ($.flag_eject !== 0) continue;
        $.flag_player_in_cafe = 1;
        Streaming.SetAreaVisible(Interior.CoffeeShop);
        Streaming.LoadScene(-1170.0, -611.0, 11.0);
        World.ClearArea(-1170.0, -611.0, 11.0, 1.0, false);
        World.SwitchRubbish(false);
        $.player1.setCoordinates(-1170.0, -611.5, 11.0);
        $.player1.setHeading(180.0);
        await transitionIn();
      }
      if ($.flag_player_in_cafe === 1 && $.player1.locateAnyMeans3D(-1170.0, -606.5, 11.0, 1.5, 1.5, 3.0, false)) {
        if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
        Text.PrintBig("HAVANA", 3000, 2);
        await transitionOut();
        if ($.flag_eject !== 0) continue;
        $.flag_player_in_cafe = 0;
        exitInteriorCommon();
        World.ClearArea(-1170.0, -605.0, 11.0, 1.0, false);
        Streaming.LoadScene(-1170.0, -605.0, 11.0);
        $.player1.setCoordinates(-1170.0, -605.0, 11.0);
        $.player1.setHeading(0.0);
        Camera.SetInFrontOfPlayer();
        await transitionIn();
      }
    }

    // North Point Mall Doors 1-7
    if ($.player1.isInZone("BEACH3") || $.flag_player_on_rc_mission === 1) {
      if ($.pooz_counter === 2) {
        if (await handleMallDoor(vec3(449.76, 996.22, 18.4), vec3(448.8, 999.9, 18.4), vec3(3.5, 3.5, 3.0), vec3(448.3, 1030.0, 18.0), vec3(448.3, 1006.0, 18.0), 0.0, vec3(449.7, 992.2, 17.0), 180.0)) continue;
        if (await handleMallDoor(vec3(364.0, 1210.0, 24.0), vec3(367.8, 1210.3, 26.0), vec3(2.7, 2.7, 3.0), vec3(395.0, 1212.0, 24.4), vec3(372.0, 1210.0, 24.4), 270.0, vec3(364.0, 1210.0, 24.0), 90.0)) continue;
        if (await handleMallDoor(vec3(378.6, 1256.9, 17.5), vec3(380.6, 1253.5, 17.5), vec3(3.5, 3.5, 3.0), vec3(385.0, 1230.7, 18.0), vec3(380.0, 1246.7, 18.0), 180.0, vec3(378.0, 1263.6, 16.5), 0.0)) continue;
        if (await handleMallDoor(vec3(477.6, 1124.4, 16.3), vec3(474.5, 1124.0, 19.3), vec3(3.5, 3.5, 3.0), vec3(444.4, 1123.7, 17.0), vec3(467.4, 1123.7, 17.0), 90.0, vec3(482.0, 1124.5, 15.3), 0.0)) continue;
      } else if ($.pooz_counter === 1) {
        if (await handleMallDoor(vec3(379.1, 995.16, 17.4), vec3(380.1, 999.0, 19.4), vec3(3.5, 3.5, 3.0), vec3(380.0, 1026.4, 18.2), vec3(380.0, 1006.4, 18.2), 0.0, vec3(379.3, 991.4, 17.0), 180.0)) continue;
        if (await handleMallDoor(vec3(350.3, 1124.0, 17.4), vec3(353.3, 1124.5, 19.4), vec3(3.2, 3.2, 3.0), vec3(390.0, 1124.4, 17.5), vec3(363.0, 1124.4, 17.5), 270.0, vec3(344.5, 1123.5, 17.0), 90.0)) continue;
        if (await handleMallDoor(vec3(449.37, 1256.2, 17.2), vec3(448.0, 1253.0, 19.2), vec3(3.0, 3.0, 3.0), vec3(448.5, 1230.0, 18.0), vec3(448.5, 1245.0, 18.0), 180.0, vec3(449.0, 1263.0, 16.5), 0.0)) continue;
      }
    }

    // Downtown Shooting Range (tick 1)
    if ($.pooz_counter === 1 && ($.player1.isInZone("DTOWN") || $.flag_player_on_rc_mission === 1)) {
      if ($.flag_player_in_shooting_range === 0) {
        if ($.player1.isInRemoteMode()) {
          blowUpRcIfAt(-667.85, 1211.9, 11.0);
        } else if ($.player1.locateAnyMeans3D(-667.85, 1211.9, 11.0, 1.5, 1.5, 3.0, false)) {
          Text.PrintBig("RANGE", 3000, 2);
          await transitionOut();
          warpOutOfBikeTo(-667.8, 1221.0, 10.5);
          if ($.flag_eject !== 0) continue;
          Streaming.SetAreaVisible(Interior.RifleRange);
          $.flag_player_in_shooting_range = 1;
          World.SwitchRubbish(false);
          Streaming.LoadScene(-667.8, 1221.0, 11.0);
          $.player1.setCoordinates(-667.8, 1221.0, 10.3);
          $.player1.setHeading(0.0);
          World.SetExtraColors(7, false);
          if ($.flag_player_on_bank_2 === 0) await transitionIn();
        }
      }
      if ($.flag_player_in_shooting_range === 1 && $.player1.locateAnyMeans3D(-667.8, 1217.8, 11.0, 1.5, 1.5, 3.0, false)) {
        Text.PrintBig("DTOWN", 3000, 2);
        await transitionOut();
        if ($.flag_eject !== 0) continue;
        $.flag_player_in_shooting_range = 0;
        exitInteriorCommon();
        World.ClearArea(-667.8, 1210.0, 11.0, 1.0, false);
        Streaming.LoadScene(-667.8, 1210.0, 11.0);
        $.player1.setCoordinates(-667.8, 1210.0, 10.3);
        $.player1.setHeading(140.0);
        Camera.SetInFrontOfPlayer();
        await transitionIn();
      }
    }

    // Vercetti / Diaz Mansion (Starfish Island)
    if (($.player1.isInZone("STARI") || $.flag_player_on_rc_mission === 1) && $.flag_open_mansion > 0) {
      if ($.flag_open_mansion > 1 && $.pooz_counter === 1) {
        if ($.flag_player_in_mansion === 0) {
          if ($.player1.isInRemoteMode()) {
            blowUpRcIfAt(-378.5, -554.382, 18.3);
          } else if ($.player1.isInArea3D(-382.0, -558.5, 18.537, -375.0, -554.5, 24.537, false)) {
            Text.PrintBig($.flag_baron_mission5_passed === 0 ? "MANSION" : "TMANS", 3000, 2);
            await transitionOut();
            if ($.flag_eject !== 0) continue;
            Streaming.SetAreaVisible(Interior.Mansion);
            $.flag_player_in_mansion = 1;
            Path.SwitchPedRoadsOn(-414.0, -597.0, 12.0, -332.0, -555.0, 30.0);
            World.SwitchRubbish(false);
            Streaming.LoadScene(-378.5, -560.03, 19.0);
            $.player1.setCoordinates(-378.5, -560.0, 19.0);
            setVehicleOrPlayerHeading(190.0);
            World.SetExtraColors(8, false);
            await transitionIn();
          }
        }
        if ($.flag_player_in_mansion === 1 && $.player1.isInArea3D(-382.0, -554.5, 18.537, -375.0, -550.5, 24.537, false)) {
          Text.PrintBig("STARI", 3000, 2);
          await transitionOut();
          if ($.flag_eject !== 0) continue;
          exitInteriorCommon();
          $.flag_player_in_mansion = 0;
          Path.SwitchPedRoadsOff(-414.0, -597.0, 12.0, -332.0, -555.0, 30.0);
          World.ClearArea(-377.06, -545.43, 17.0, 1.0, false);
          Streaming.LoadScene(-377.06, -545.43, 17.0);
          $.player1.setCoordinates(-377.06, -545.43, 16.0);
          $.player1.setHeading(345.0);
          await transitionIn();
        }
      }

      // Mansion Rooftop (tick 2)
      if ($.pooz_counter === 2) {
        if ($.flag_player_in_mansion === 0) {
          if ($.player1.isInRemoteMode()) {
            blowUpRcIfAt(-331.0, -576.6, 36.5);
          } else if ($.player1.isInArea3D(-340.402, -579.221, 34.52, -331.269, -568.389, 38.113, false)) {
            if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
            Text.PrintBig($.flag_baron_mission5_passed === 0 ? "MANSION" : "TMANS", 3000, 2);
            await transitionOut();
            warpOutOfBikeTo(-329.24, -582.5, 34.5);
            if ($.flag_eject !== 0) continue;
            Streaming.SetAreaVisible(Interior.Mansion);
            $.flag_player_in_mansion = 1;
            Path.SwitchPedRoadsOn(-414.0, -597.0, 12.0, -332.0, -555.0, 30.0);
            World.SwitchRubbish(false);
            Streaming.LoadScene(-329.24, -582.5, 34.5);
            $.player1.setCoordinates(-329.24, -582.5, 34.5);
            $.player1.setHeading(270.0);
            World.SetExtraColors(8, false);
            await transitionIn();
          }
        }
        if ($.flag_player_in_mansion === 1 && $.player1.locateAnyMeans3D(-330.1, -578.9, 34.5, 2.0, 2.0, 3.0, false)) {
          Text.PrintBig("STARI", 3000, 2);
          await transitionOut();
          if ($.flag_eject !== 0) continue;
          exitInteriorCommon();
          $.flag_player_in_mansion = 0;
          Path.SwitchPedRoadsOff(-414.0, -597.0, 12.0, -332.0, -555.0, 30.0);
          World.ClearArea(-343.3, -572.8, 36.0, 1.0, false);
          Streaming.LoadScene(-343.3, -572.8, 36.0);
          $.player1.setCoordinates(-341.738, -573.984, 35.305);
          $.player1.setHeading(90.0);
          await transitionIn();
        }
      }

      // Mansion Pool Side (tick 1)
      if ($.pooz_counter === 1) {
        if ($.flag_player_in_mansion === 0) {
          if ($.player1.isInRemoteMode()) {
            blowUpRcIfAt(-354.0, -580.6, 11.0);
          } else if ($.player1.locateAnyMeans3D(-354.0, -580.6, 11.0, 1.5, 1.5, 3.0, false)) {
            if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike() && !$.player1.isInModel(CADDY)) continue;
            Text.PrintBig($.flag_baron_mission5_passed === 0 ? "MANSION" : "TMANS", 3000, 2);
            await transitionOut();
            if ($.flag_eject !== 0) continue;
            Streaming.SetAreaVisible(Interior.Mansion);
            $.flag_player_in_mansion = 1;
            Path.SwitchPedRoadsOn(-414.0, -597.0, 12.0, -332.0, -555.0, 30.0);
            World.SwitchRubbish(false);
            Streaming.LoadScene(-338.5, -578.8, 10.6);
            $.player1.setCoordinates(-338.5, -578.8, 10.6);
            setVehicleOrPlayerHeading(270.0);
            World.SetExtraColors(8, false);
            await transitionIn();
          }
        }
        if ($.flag_player_in_mansion === 1 && $.player1.locateAnyMeans3D(-346.3, -578.8, 10.6, 1.5, 1.5, 3.0, false)) {
          Text.PrintBig("STARI", 3000, 2);
          await transitionOut();
          if ($.flag_eject !== 0) continue;
          exitInteriorCommon();
          $.flag_player_in_mansion = 0;
          Path.SwitchPedRoadsOff(-414.0, -597.0, 12.0, -332.0, -555.0, 30.0);
          World.ClearArea(-354.0, -586.0, 10.6, 1.0, false);
          Streaming.LoadScene(-354.0, -586.0, 10.6);
          $.player1.setCoordinates(-354.0, -586.0, 10.6);
          setVehicleOrPlayerHeading(180.0);
          await transitionIn();
        }
      }
    }

    // El Banco Corrupto Grande (tick 2)
    if ($.flag_bankjob_mission4_passed === 1 && $.pooz_counter === 2 && ($.player1.isInZone("HAVANA") || $.flag_player_on_rc_mission === 1)) {
      if ($.player1.isInRemoteMode()) {
        blowUpRcIfAt(-896.5, -341.0, 13.4);
      } else if ($.player1.locateAnyMeans3D(-896.5, -341.0, 13.4, 1.4, 1.4, 3.0, false)) {
        if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike() && !$.player1.isInModel(CADDY)) continue;
        Text.PrintBig("BANKINT", 3000, 2);
        await transitionOut();
        warpOutOfBikeTo(-903.0, -341.0, 12.5);
        if ($.flag_eject !== 0) continue;
        Streaming.SetAreaVisible(Interior.Bank);
        World.SwitchRubbish(false);
        if (ONMISSION === 0) {
          Path.SwitchPedRoadsOn(-918.5, -355.0, 5.0, -898.0, -328.0, 16.0);
        }
        Streaming.LoadScene(-903.0, -341.0, 13.4);
        $.player1.setCoordinates(-903.0, -341.0, 12.5);
        $.flag_player_in_bank = 1;
        $.player1.setHeading(90.0);
        World.SetExtraColors(4, false);
        await transitionIn();
      }
      if ($.player1.locateAnyMeans3D(-900.0, -340.9, 13.4, 1.5, 1.5, 3.0, false)) {
        if ($.player1.isInAnyCar() && !$.player1.isOnAnyBike()) continue;
        Text.PrintBig("HAVANA", 3000, 2);
        await transitionOut();
        if ($.flag_eject !== 0) continue;
        exitInteriorCommon();
        Path.SwitchPedRoadsOff(-956.0, -355.0, 5.0, -898.0, -328.0, 25.0);
        World.ClearArea(-893.0, -341.0, 13.5, 1.0, false);
        Streaming.LoadScene(-893.0, -341.0, 13.5);
        $.player1.setCoordinates(-893.0, -341.0, 12.0);
        $.flag_player_in_bank = 0;
        $.player1.setHeading(270.0);
        Camera.SetInFrontOfPlayer();
        await transitionIn();
      }
    }

    await populateStripClub();
    await populateMalibuClub();
    if ($.pooz_counter > 1) $.pooz_counter = 0;
  }
}
