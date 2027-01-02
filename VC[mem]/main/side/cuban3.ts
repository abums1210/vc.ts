import {
  Button,
  CameraMode,
  ExplosionType,
  Fade,
  Interior,
  MissionAudioSlot,
  PadId,
  ParticleObject,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  RadioChannel,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type CutsceneLine, type Transform, type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface BoatGunnerSpec {
  boatIdx: 1 | 2;
  offset: Vec3;
  facing: number;
  weapon: WeaponType;
  heading?: number;
}

interface BackupDealerSpec {
  model: number;
  spawn: Transform;
  weapon: WeaponType;
}

const MISSION_MODELS: readonly number[] = [
  tropic,
  HNa,
  HNb,
  jetmax,
  uzi,
  SGa,
  grenade,
  dinghy,
  SGb,
  CBb,
  briefcase,
  ruger,
  buddyshot,
];

const CUB3_CUTSCENE_LINES: readonly CutsceneLine[] = [
  { time: 876, key: 'CUB3_A' },
  { time: 2635, key: 'CUB3_B' },
  { time: 5749, key: 'CUB3_C' },
  { time: 7227, key: 'CUB3_D' },
  { time: 10024, key: 'CUB3_E' },
  { time: 12109, key: 'CUB3_F' },
  { time: 13963, key: 'CUB3_G' },
  { time: 16044, key: 'CUB3_H' },
  { time: 18802, key: 'CUB3_I' },
  { time: 21689, key: 'CUB3_J' },
  { time: 23629, key: 'CUB3_K' },
  { time: 24851, key: 'CUB3_L' },
  { time: 26958, key: 'CUB3_M' },
  { time: 29060, key: 'CUB3_N' },
  { time: 33831, key: 'CUB3_O' },
  { time: 39459, key: 'CUB3_P' },
  { time: 42056, key: 'CUB3_Q' },
  { time: 47769, key: 'CUB3_R' },
];

const BOAT_GUNNER_SPECS: readonly BoatGunnerSpec[] = [
  { boatIdx: 1, offset: { x: 0.0, y: -4.0, z: 1.2 }, facing: 0, weapon: WeaponType.Uzi, heading: 102.4 },
  { boatIdx: 1, offset: { x: -2.3, y: 0.0, z: 2.0 }, facing: 3, weapon: WeaponType.Ruger },
  { boatIdx: 1, offset: { x: 0.2, y: -1.3, z: 3.8 }, facing: 3, weapon: WeaponType.Uzi, heading: 322.4 },
  { boatIdx: 2, offset: { x: 0.0, y: -4.0, z: 1.2 }, facing: 1, weapon: WeaponType.Uzi, heading: 227.4 },
  { boatIdx: 2, offset: { x: 2.3, y: 0.0, z: 2.0 }, facing: 2, weapon: WeaponType.Uzi, heading: 140.4 },
  { boatIdx: 2, offset: { x: 0.0, y: -1.3, z: 3.8 }, facing: 2, weapon: WeaponType.Ruger, heading: 140.4 },
];

const DEALER_RETREAT_PATHS: readonly (readonly [number, number][])[] = [
  [
    [-645.4, -278.9],
    [-648.7, -285.6],
    [-634.7, -303.2],
    [-641.0, -309.0],
  ],
  [
    [-645.4, -278.9],
    [-648.7, -285.6],
    [-646.9, -289.4],
    [-656.5, -290.5],
  ],
  [
    [-645.4, -278.9],
    [-648.7, -285.6],
    [-646.9, -289.4],
    [-643.5, -283.1],
  ],
];

const BACKUP_DEALER_SPECS: readonly BackupDealerSpec[] = [
  { model: SGb, spawn: { x: -629.9, y: -300.4, z: 11.0, heading: 66.4 }, weapon: WeaponType.Ruger },
  { model: SGa, spawn: { x: -627.3, y: -310.8, z: 12.1, heading: 69.4 }, weapon: WeaponType.Ruger },
  { model: SGa, spawn: { x: -631.1, y: -313.0, z: 12.1, heading: 49.2 }, weapon: WeaponType.Ruger },
  { model: SGa, spawn: { x: -648.6, y: -326.2, z: 11.0, heading: 2.7 }, weapon: WeaponType.Stubby },
  { model: SGa, spawn: { x: -608.5, y: -294.6, z: 11.0, heading: 46.2 }, weapon: WeaponType.Stubby },
  { model: SGa, spawn: { x: -592.6, y: -255.9, z: 9.5, heading: 10.7 }, weapon: WeaponType.Stubby },
];

async function playCub3Cutscene(): Promise<void> {
  let i: number;
  let csTime: number;

  Streaming.SetAreaVisible(Interior.CoffeeShop);
  Cutscene.DisableShadows();
  World.ClearAreaOfChars(-1174.8, -609.0, 10.4, -116.3, -632.5, 15.3);
  World.SetCarDensityMultiplier(0.0);
  World.SetPedDensityMultiplier(0.0);

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSpablo');
  Streaming.LoadSpecialCharacter(3, 'CSpapa');
  Streaming.LoadSpecialCharacter(4, 'CSpepe');
  Streaming.LoadSpecialCharacter(5, 'CSumbto');
  Streaming.LoadScene(-1169.0, -620.0, 10.791);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasSpecialCharacterLoaded(4) ||
    !Streaming.HasSpecialCharacterLoaded(5)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('cub_4');
  Cutscene.SetOffset(-1170.708, -608.327, 10.791);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_pablo = CutsceneObject.Create(SPECIAL02);
  $.cs_pablo.setAnim('CSpablo');
  $.cs_papa = CutsceneObject.Create(SPECIAL03);
  $.cs_papa.setAnim('CSpapa');
  $.cs_pepe = CutsceneObject.Create(SPECIAL04);
  $.cs_pepe.setAnim('CSpepe');
  $.cs_umbto = CutsceneObject.Create(SPECIAL05);
  $.cs_umbto.setAnim('CSumbto');

  World.ClearArea(-1170.9, -603.7, 10.6, 1.0, true);
  $.player1.setCoordinates(-1170.9, -603.7, 10.6);
  $.player1.setHeading(15.3);
  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  csTime = Cutscene.GetTime();
  for (i = 0; i < CUB3_CUTSCENE_LINES.length; i++) {
    while (csTime < CUB3_CUTSCENE_LINES[i].time) {
      await asyncWait(0);
      csTime = Cutscene.GetTime();
    }
    Text.PrintNow(CUB3_CUTSCENE_LINES[i].key, 10000, TextStyle.Middle);
  }
  while (csTime < 51904) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
  }

  Camera.DoFade(1500, Fade.Out);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.SwitchRubbish(true);
  Cutscene.Clear();
  for (i = 1; i <= 5; i++) {
    Streaming.UnloadSpecialCharacter(i);
  }
  Streaming.SetAreaVisible(Interior.MainMap);
  $.flag_player_in_cafe = 0;
  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);
}

function createGuardPed(pedType: PedType, model: number, spawn: Transform): Char {
  let ped: Char;

  ped = Char.Create(pedType, model, spawn.x, spawn.y, spawn.z);
  ped.setHeading(spawn.heading);
  ped.clearThreatSearch();
  ped.setPersonality(PedStat.ToughGuy);
  ped.setHeedThreats(true);
  ped.setStayInSamePlace(true);
  return ped;
}

async function playJettyAudioLine(
  slot: MissionAudioSlot,
  key: string,
  buttonState: { ready: boolean }
): Promise<boolean> {
  Text.PrintNow(key, 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && !Char.IsDead($.boat_driver)) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      if (buttonState.ready) {
        buttonState.ready = false;
        return true;
      }
    } else {
      buttonState.ready = true;
    }
  }
  Audio.ClearMissionAudio(slot);
  Text.ClearThisPrint(key);
  return false;
}

function advanceDealerRetreat(ped: Char, path: readonly [number, number][], stage: number): number {
  let target: readonly [number, number];

  if (Char.IsDead(ped) || stage >= 5) {
    return stage;
  }
  ped.clearThreatSearch();
  ped.setStayInSamePlace(false);
  ped.setRunning(true);

  if (stage === 0) {
    ped.setObjGotoCoordOnFoot(path[0][0], path[0][1]);
    return 1;
  }

  target = path[stage - 1];
  if (ped.locateAnyMeans2D(target[0], target[1], 2.0, 2.0, false)) {
    if (stage < path.length) {
      ped.setObjGotoCoordOnFoot(path[stage][0], path[stage][1]);
      return stage + 1;
    }
    ped.setObjNoObj();
    ped.turnToFaceCoord(-650.0, -269.1, 9.0);
    return 5;
  }
  ped.setObjGotoCoordOnFoot(target[0], target[1]);
  return stage;
}

async function runRicoJettyMeet(): Promise<Char[]> {
  let i: number;
  let buttonState: { ready: boolean };
  let skipped: boolean;
  let gunners: Char[];
  let ped: Char;
  let spec: BoatGunnerSpec;

  $.radar_blip_playrs_boat = Blip.AddForCoord(-725.4, -1166.8, 9.7);
  $.boat_driver = Char.Create(PedType.Gang1, CBb, -724.3, -1166.5, 9.7);
  $.boat_driver.setAsPlayerFriend($.player1, true);
  $.boat_driver.setHeading(103.3);
  Camera.DoFade(1500, Fade.In);
  Text.PrintNow('CUB3_07', 11000, TextStyle.Middle);

  while (!$.player1.locateOnFoot3D(-725.4, -1166.8, 9.7, 1.0, 1.0, 2.0, true)) {
    await asyncWait(0);
    if (Char.IsDead($.boat_driver)) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }

  World.ClearArea(-725.4, -1166.8, 9.7, 5.0, true);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Audio.SetRadioChannel(RadioChannel.RadioEspantoso, -1);

  $.playrs_boat = Car.Create(jetmax, -722.6, -1163.7, 5.0);
  $.playrs_boat.setHeading(32.0);
  $.playrs_boat.anchor(true);
  Camera.SetFixedPosition(-723.1, -1169.5, 10.2, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-726.4, -1164.6, 11.2, SwitchType.JumpCut);

  if (Char.IsDead($.boat_driver)) {
    Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
  $.scplayer.setObjNoObj();
  $.scplayer.turnToFaceChar($.boat_driver);
  $.boat_driver.turnToFacePlayer($.player1);
  await asyncWait(1000);

  $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
  buttonState = { ready: $.button_pressed === 1 };
  skipped = await playJettyAudioLine(MissionAudioSlot.Slot1, 'CUB3_01', buttonState);
  if (!skipped) {
    $.scplayer.setWaitState(WaitState.False, 100);
    if (Char.IsDead($.boat_driver)) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    $.boat_driver.setWaitState(WaitState.PlayAnimChat, 10000);
    skipped = await playJettyAudioLine(MissionAudioSlot.Slot2, 'CUB3_05', buttonState);
  }
  if (!skipped) {
    Camera.SetFixedPosition(-709.8, -1161.3, 11.0, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-724.3, -1166.5, 9.7, SwitchType.JumpCut);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB3_4' as unknown as number);
    while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
      await asyncWait(0);
    }
    await playJettyAudioLine(MissionAudioSlot.Slot2, 'CUB3_06', buttonState);
  }

  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  Text.ClearSmallPrints();
  if (Char.IsDead($.boat_driver)) {
    Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
  $.boat_driver.setWaitState(WaitState.False, 100);
  $.scplayer.setWaitState(WaitState.False, 100);
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);

  Camera.SetFadingColor(1, 1, 1);
  Camera.DoFade(1500, Fade.Out);
  if (
    !$.player1.hasGotWeapon(WeaponType.M4) &&
    !$.player1.hasGotWeapon(WeaponType.Sniper) &&
    !$.player1.hasGotWeapon(WeaponType.Laserscope)
  ) {
    $.player1.giveWeapon(WeaponType.Ruger, 30);
  }
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  $.boat_driver.delete();
  if (Car.IsDead($.playrs_boat)) {
    Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
  $.scplayer.attachToCar($.playrs_boat, 0.0, -0.4, 1.5, 2, 360.0, WeaponType.Unarmed);
  $.boat_driver = Char.CreateInsideCar($.playrs_boat, PedType.Gang1, CBb);
  $.boat_driver.setAsPlayerFriend($.player1, true);
  $.playrs_boat.goto(-754.0, -425.7, 6.6);
  $.boat_driver.setOnlyDamagedByPlayer(true);
  $.radar_blip_playrs_boat.remove();

  $.haitian_big_boat2 = Car.Create(tropic, -660.0, -269.1, 5.0);
  $.haitian_big_boat2.setHeading(134.0);
  $.haitian_big_boat2.anchor(true);
  $.haitian_big_boat1 = Car.Create(tropic, -647.0, -256.7, 5.0);
  $.haitian_big_boat1.setHeading(317.0);
  $.haitian_big_boat1.anchor(true);

  gunners = [];
  for (i = 0; i < BOAT_GUNNER_SPECS.length; i++) {
    spec = BOAT_GUNNER_SPECS[i];
    ped = Char.Create(PedType.Gang2, HNa, -647.0, -256.7, 5.0);
    ped.attachToCar(
      spec.boatIdx === 1 ? $.haitian_big_boat1 : $.haitian_big_boat2,
      spec.offset.x,
      spec.offset.y,
      spec.offset.z,
      spec.facing,
      360.0,
      spec.weapon
    );
    if (spec.heading !== undefined) {
      ped.setHeading(spec.heading);
    }
    ped.clearThreatSearch();
    ped.setPersonality(PedStat.ToughGuy);
    ped.setHeedThreats(true);
    gunners.push(ped);
  }

  $.haitian_with_money = createGuardPed(PedType.Gang2, HNb, { x: -649.9, y: -269.6, z: 8.5, heading: 229.2 });
  $.haitian_bodyguard1 = createGuardPed(PedType.Gang2, HNa, { x: -650.1, y: -267.7, z: 8.5, heading: 60.6 });
  $.haitian_bodyguard2 = createGuardPed(PedType.Gang2, HNa, { x: -651.6, y: -269.0, z: 8.5, heading: 222.9 });

  $.drug_dealer = createGuardPed(PedType.Gang3, SGb, { x: -648.8, y: -270.8, z: 8.5, heading: 49.2 });
  $.drug_dealer_bodyguard1 = createGuardPed(PedType.Gang3, SGa, { x: -647.4, y: -270.8, z: 8.5, heading: 34.2 });
  $.drug_dealer_bodyguard2 = createGuardPed(PedType.Gang3, SGa, { x: -649.3, y: -272.5, z: 8.5, heading: 33.0 });
  $.drug_dealer_sniper = createGuardPed(PedType.Gang3, SGa, { x: -621.9, y: -307.8, z: 25.9, heading: 35.4 });
  Game.SetCharsChatting($.haitian_with_money, $.drug_dealer, 5000000);

  $.playrs_boat.setCoordinates(-754.0, -425.7, 5.5);
  Camera.DoFade(1500, Fade.In);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Camera.SetFixedPosition(-743.5, -318.2, 11.0, 0.0, 0.0, 0.0);
  Camera.PointAtCar($.playrs_boat, CameraMode.Fixed, SwitchType.JumpCut);
  TIMERA = 0;

  return gunners;
}

async function runBoatApproachAndFight(gunners: Char[]): Promise<void> {
  let i: number;
  let boatLoc: number;
  let speechPlayed: boolean, moneyDropped: boolean;
  let dealerStage: number, guard1Stage: number, guard2Stage: number;
  let playerCoords: Vec3;

  boatLoc = 0;
  while (true) {
    await asyncWait(0);
    World.ClearAreaOfCars(-530.2, -186.3, 10.0, -791.8, -447.8, 0.0);

    if (Car.IsDead($.playrs_boat) || Char.IsDead($.boat_driver)) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if (boatLoc === 0) {
      if ($.playrs_boat.locate2D(-754.0, -425.7, 10.0, 10.0, false)) {
        $.playrs_boat.setCruiseSpeed(20.0);
      }
      if ($.playrs_boat.locate2D(-754.0, -425.7, 5.0, 5.0, false)) {
        $.playrs_boat.goto(-705.8, -304.5, 6.6);
        boatLoc = 1;
      }
    } else if (boatLoc === 1) {
      if ($.playrs_boat.locate2D(-705.8, -304.5, 10.0, 10.0, false)) {
        $.playrs_boat.setCruiseSpeed(12.0);
      }
      if ($.playrs_boat.locate2D(-705.8, -304.5, 5.0, 5.0, false)) {
        if (!Car.IsDead($.haitian_big_boat2)) {
          Camera.SetFixedPosition(-645.2, -269.7, 11.0, 0.0, 0.0, 0.0);
          Camera.PointAtPoint(-650.9, -269.9, 9.2, SwitchType.JumpCut);
        }
        $.playrs_boat.goto(-670.8, -263.8, 6.6);
        boatLoc = 2;
      }
    } else if (boatLoc === 2 && $.playrs_boat.locate2D(-670.8, -263.8, 10.0, 10.0, false)) {
      $.playrs_boat.goto(-666.3, -258.5, 6.6);
      boatLoc = 3;
    } else if (boatLoc === 3 && $.playrs_boat.locate2D(-666.3, -258.5, 10.0, 10.0, false)) {
      $.playrs_boat.stop();
      $.playrs_boat.anchor(true);
      boatLoc = 4;
    } else if (boatLoc === 4 && $.playrs_boat.locate2D(-666.3, -258.5, 2.0, 2.0, false)) {
      $.playrs_boat.stop();
      $.playrs_boat.anchor(true);
      $.scplayer.detachFromCar();
      Camera.RestoreJumpcut();
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      playerCoords = $.playrs_boat.getOffsetInWorldCoords(0.0, -0.4, 1.1);
      $.player1.setCoordinates(playerCoords.x, playerCoords.y, 6.6);
      $.player1.setHeading(213.7);
      await asyncWait(0);
      Camera.SetBehindPlayer();
      Text.PrintNow('CUB3_02', 5000, TextStyle.Middle);
      break;
    }
  }

  while (true) {
    await asyncWait(0);
    World.ClearAreaOfCars(-530.2, -186.3, 10.0, -791.8, -447.8, 0.0);

    if (Car.IsDead($.playrs_boat) || Char.IsDead($.boat_driver)) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if ($.player1.isShooting()) {
      Char.SetThreatReactionRangeMultiplier(5.0);
      if (!Char.IsDead($.drug_dealer)) {
        $.drug_dealer.setThreatSearch(256);
        $.drug_dealer.giveWeapon(WeaponType.Ruger, 30000);
      }
      if (!Char.IsDead($.drug_dealer_bodyguard1)) {
        $.drug_dealer_bodyguard1.setThreatSearch(256);
        $.drug_dealer_bodyguard1.giveWeapon(WeaponType.Ruger, 30000);
      }
      if (!Char.IsDead($.drug_dealer_bodyguard2)) {
        $.drug_dealer_bodyguard2.setThreatSearch(256);
        $.drug_dealer_bodyguard2.giveWeapon(WeaponType.Ruger, 30000);
      }
      if (!Char.IsDead($.drug_dealer_sniper)) {
        $.drug_dealer_sniper.setThreatSearch(256);
        $.drug_dealer_sniper.setThreatSearch(1);
        $.drug_dealer_sniper.giveWeapon(WeaponType.Ruger, 30000);
      }
      if (!Char.IsDead($.haitian_with_money)) $.haitian_with_money.setStayInSamePlace(false);
      if (!Char.IsDead($.haitian_bodyguard1)) {
        $.haitian_bodyguard1.setStayInSamePlace(false);
        $.haitian_bodyguard1.setObjGotoCoordOnFoot(-645.4, -278.9);
      }
      if (!Char.IsDead($.haitian_bodyguard2)) $.haitian_bodyguard2.setStayInSamePlace(false);
      for (i = 0; i < gunners.length; i++) {
        if (!Char.IsDead(gunners[i])) {
          gunners[i].setThreatSearch(1);
          gunners[i].turnToFaceCoord(-663.3, -253.8, 6.0);
          gunners[i].setObjKillPlayerOnFoot($.player1);
        }
      }
      break;
    }
  }

  speechPlayed = false;
  moneyDropped = false;
  dealerStage = 0;
  guard1Stage = 0;
  guard2Stage = 0;

  while (true) {
    await asyncWait(0);
    if (!speechPlayed) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB3_1' as unknown as number);
      while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
        await asyncWait(0);
      }
      Text.PrintNow('CUB3_08', 4000, TextStyle.Middle);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
        await asyncWait(0);
      }
      Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
      Text.ClearThisPrint('CUB3_08');
      speechPlayed = true;
    }

    if (Char.IsDead($.haitian_with_money)) {
      if (!moneyDropped) {
        $.dropped_money = Pickup.Create(briefcase, PickupType.Once, -650.4, -268.5, 9.0);
        $.dropped_money_blip = Blip.AddForCoord(-650.4, -268.5, 0.0);
        moneyDropped = true;
      }
      if (Char.IsDead($.haitian_bodyguard1) && Char.IsDead($.haitian_bodyguard2)) {
        if (gunners.every((g) => Char.IsDead(g))) {
          break;
        }
        dealerStage = advanceDealerRetreat($.drug_dealer, DEALER_RETREAT_PATHS[0], dealerStage);
        guard1Stage = advanceDealerRetreat($.drug_dealer_bodyguard1, DEALER_RETREAT_PATHS[1], guard1Stage);
        guard2Stage = advanceDealerRetreat($.drug_dealer_bodyguard2, DEALER_RETREAT_PATHS[2], guard2Stage);
      }
    }

    if (Char.IsDead($.boat_driver)) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (Car.IsDead($.playrs_boat)) {
      $.scplayer.explodeHead();
      FAIL('mission_failed');
    }

    if (Char.IsDead($.haitian_bodyguard1)) $.haitian_bodyguard1.markAsNoLongerNeeded();
    if (Char.IsDead($.haitian_bodyguard2)) $.haitian_bodyguard2.markAsNoLongerNeeded();
    for (i = 0; i < gunners.length; i++) {
      if (Char.IsDead(gunners[i])) gunners[i].markAsNoLongerNeeded();
    }
    if (Char.IsDead($.drug_dealer)) $.drug_dealer.markAsNoLongerNeeded();
    if (Char.IsDead($.drug_dealer_bodyguard1)) $.drug_dealer_bodyguard1.markAsNoLongerNeeded();
    if (Char.IsDead($.drug_dealer_bodyguard2)) $.drug_dealer_bodyguard2.markAsNoLongerNeeded();
  }
}

function positionDealerAtPost(ped: Char, x: number, y: number, z: number): void {
  if (!Char.IsDead(ped)) {
    if (!ped.locateAnyMeans2D(x, y, 2.0, 2.0, false)) {
      ped.setObjNoObj();
      ped.setCoordinates(x, y, z);
      ped.turnToFaceCoord(-650.0, -269.1, 9.0);
    }
  } else {
    ped.markAsNoLongerNeeded();
  }
}

function armDealerHostile(ped: Char): void {
  if (!Char.IsDead(ped)) {
    ped.setStayInSamePlace(true);
    ped.setThreatSearch(1);
    ped.giveWeapon(WeaponType.Ruger, 30000);
    ped.setObjKillPlayerOnFoot($.player1);
  }
}

async function runJettyLandingAndBriefcases(gunners: Char[]): Promise<void> {
  let i: number;
  let collectedCount: number, droppedFlag: number;
  let leaderPos: Vec3;
  let backups: Char[];
  let spec: BackupDealerSpec;
  let ped: Char;

  await asyncWait(1000);
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Camera.SetFixedPosition(-642.3, -241.4, 10.0, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-630.5, -261.4, 7.0, SwitchType.JumpCut);
  World.ClearAreaOfCars(-530.2, -186.3, 10.0, -791.8, -447.8, 0.0);
  Audio.SetRadioChannel(RadioChannel.RadioEspantoso, -1);

  if (Car.IsDead($.playrs_boat)) {
    Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
  $.scplayer.attachToCar($.playrs_boat, 0.0, -0.4, 1.5, 2, 360.0, WeaponType.Unarmed);
  $.playrs_boat.setCoordinates(-642.3, -230.4, 6.0);
  $.playrs_boat.setHeading(223.0);
  $.playrs_boat.anchor(false);
  $.playrs_boat.setCruiseSpeed(10.0);
  $.playrs_boat.goto(-632.1, -251.0, 6.5);

  positionDealerAtPost($.drug_dealer, -641.0, -309.0, 11.5);
  positionDealerAtPost($.drug_dealer_bodyguard1, -656.5, -290.5, 9.0);
  positionDealerAtPost($.drug_dealer_bodyguard2, -643.5, -283.1, 9.0);
  await asyncWait(1000);

  while (true) {
    await asyncWait(0);
    World.ClearAreaOfCars(-530.2, -186.3, 10.0, -791.8, -447.8, 0.0);
    if (Car.IsDead($.playrs_boat) || Char.IsDead($.boat_driver)) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if ($.playrs_boat.locate2D(-632.1, -251.0, 5.0, 5.0, false)) {
      break;
    }
  }

  $.playrs_boat.stop();
  $.playrs_boat.anchor(true);
  $.scplayer.detachFromCar();
  Camera.SetFadingColor(1, 1, 1);
  Camera.DoFade(500, Fade.Out);
  await asyncWait(600);

  $.player1.setCoordinates(-633.2, -263.6, 8.7);
  $.player1.setHeading(143.3);
  if (!Car.IsDead($.playrs_boat)) {
    $.playrs_boat.setCoordinates(-633.3, -256.2, 5.5);
    $.playrs_boat.setHeading(213.0);
  }
  armDealerHostile($.drug_dealer);
  armDealerHostile($.drug_dealer_bodyguard1);
  armDealerHostile($.drug_dealer_bodyguard2);

  backups = [];
  for (i = 0; i < BACKUP_DEALER_SPECS.length; i++) {
    spec = BACKUP_DEALER_SPECS[i];
    ped = createGuardPed(PedType.Gang3, spec.model, spec.spawn);
    ped.setThreatSearch(1);
    ped.giveWeapon(spec.weapon, 30000);
    ped.setObjKillPlayerOnFoot($.player1);
    backups.push(ped);
  }
  $.briefcase_dropped_1_blip = Blip.AddForCoord(-641.0, -309.0, 11.5);

  await asyncWait(600);
  Camera.DoFade(1500, Fade.In);
  await asyncWait(1600);
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Text.PrintNow('CUB3_03', 7000, TextStyle.Middle);

  collectedCount = 0;
  droppedFlag = 0;
  leaderPos = { x: 0, y: 0, z: 0 };
  while (collectedCount < 3) {
    await asyncWait(0);
    if (Char.IsDead($.boat_driver) || Car.IsDead($.playrs_boat)) {
      Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }

    if (Char.IsDead(backups[0])) {
      backups[0].markAsNoLongerNeeded();
      if (droppedFlag === 0) {
        $.briefcase_dropped_1 = Pickup.Create(briefcase, PickupType.Once, leaderPos.x, leaderPos.y - 1.0, leaderPos.z);
        $.briefcase_dropped_1_blip.remove();
        $.briefcase_dropped_1_blip = Blip.AddForCoord(leaderPos.x, leaderPos.y - 1.0, leaderPos.z);
        $.briefcase_dropped_2 = Pickup.Create(briefcase, PickupType.Once, leaderPos.x, leaderPos.y + 1.0, leaderPos.z);
        $.briefcase_dropped_2_blip = Blip.AddForCoord(leaderPos.x, leaderPos.y + 1.0, leaderPos.z);
        droppedFlag = 2;
      }
    } else {
      leaderPos = backups[0].getCoordinates();
    }

    if ($.dropped_money.hasBeenCollected()) {
      collectedCount += 1;
      $.dropped_money_blip.remove();
    }
    if (droppedFlag === 2) {
      if ($.briefcase_dropped_1.hasBeenCollected()) {
        collectedCount += 1;
        $.briefcase_dropped_1_blip.remove();
      }
      if ($.briefcase_dropped_2.hasBeenCollected()) {
        collectedCount += 1;
        $.briefcase_dropped_2_blip.remove();
      }
    }

    if (Char.IsDead($.drug_dealer)) $.drug_dealer.markAsNoLongerNeeded();
    if (Char.IsDead($.drug_dealer_bodyguard1)) $.drug_dealer_bodyguard1.markAsNoLongerNeeded();
    if (Char.IsDead($.drug_dealer_bodyguard2)) $.drug_dealer_bodyguard2.markAsNoLongerNeeded();
    for (i = 1; i < backups.length; i++) {
      if (Char.IsDead(backups[i])) backups[i].markAsNoLongerNeeded();
    }
  }

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  gunners[0].delete();
  gunners[1].delete();
  $.haitian_dinghy = Car.Create(dinghy, -635.5, -237.7, 5.5);
  $.haitian_dinghy.setHeading(159.0);
  $.haitian_dinghy.anchor(true);
  gunners[0] = Char.Create(PedType.Gang2, HNa, -635.5, -237.7, 6.0);
  gunners[0].attachToCar($.haitian_dinghy, 0.0, 1.8, 1.2, 0, 360.0, WeaponType.Grenade);
  gunners[1] = Char.Create(PedType.Gang2, HNa, -635.5, -237.7, 6.0);
  gunners[1].attachToCar($.haitian_dinghy, 0.4, -1.8, 1.2, 0, 360.0, WeaponType.Grenade);
  gunners[1].setWaitState(WaitState.PlayAnimDuck, 100000);
  $.haitian_dinghy.goto(-637.0, -239.0, 5.5);
  $.haitian_dinghy.setCruiseSpeed(0.0);

  if (!Char.IsDead($.boat_driver)) {
    $.boat_driver.setOnlyDamagedByPlayer(false);
  }
  Camera.SetFixedPosition(-627.6, -268.3, 12.0, 0.0, 0.0, 0.0);
  Camera.PointAtCar($.haitian_dinghy, CameraMode.Fixed, SwitchType.JumpCut);
  World.ClearAreaOfCars(-530.2, -186.3, 10.0, -791.8, -447.8, 0.0);
  while (!$.haitian_dinghy.locate2D(-637.0, -239.0, 2.0, 2.0, false)) {
    await asyncWait(0);
  }
  if (Car.IsDead($.haitian_dinghy)) {
    Text.PrintNow('CUB2_10', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
  $.haitian_dinghy.stop();
  $.haitian_dinghy.anchor(true);
  await asyncWait(2000);

  if (!Car.IsDead($.playrs_boat) && !Char.IsDead(gunners[0])) {
    gunners[0].setObjDestroyCar($.playrs_boat);
  }
  await asyncWait(2000);
  if (!Car.IsDead($.playrs_boat)) {
    $.playrs_boat.setCanBeDamaged(true);
    leaderPos = $.playrs_boat.getCoordinates();
    $.playrs_boat.explode();
    Fx.AddExplosion(leaderPos.x, leaderPos.y, leaderPos.z, ExplosionType.Rocket);
    Fx.AddExplosion(leaderPos.x, leaderPos.y, leaderPos.z, ExplosionType.HeliBomb);
    Fx.AddExplosion(leaderPos.x, leaderPos.y, leaderPos.z, ExplosionType.Molotov);
    Fx.AddExplosion(leaderPos.x, leaderPos.y, leaderPos.z, ExplosionType.Heli);
    Fx.AddMovingParticleEffect(ParticleObject.FireballAndSmoke, leaderPos.x, leaderPos.y, leaderPos.z, 0.1, 0.0, 0.2, 0.8, 0, 0, 0, 11000);
  }
  await asyncWait(2000);

  if (!Char.IsDead(gunners[0])) {
    gunners[0].detachFromCar();
    gunners[0].setCoordinates(-632.2, -264.0, 8.7);
    gunners[0].setHeading(183.0);
    gunners[0].clearThreatSearch();
    gunners[0].setPersonality(PedStat.ToughGuy);
    gunners[0].setHeedThreats(true);
    gunners[0].setThreatSearch(1);
    gunners[0].giveWeapon(WeaponType.Ruger, 30000);
    gunners[0].setObjKillPlayerOnFoot($.player1);
  }
  if (!Char.IsDead(gunners[1])) {
    gunners[1].setWaitState(WaitState.False, 100);
    gunners[1].detachFromCar();
    gunners[1].setCoordinates(-639.2, -272.0, 8.7);
    gunners[1].setHeading(183.0);
    gunners[1].clearThreatSearch();
    gunners[1].setPersonality(PedStat.ToughGuy);
    gunners[1].setHeedThreats(true);
    gunners[1].setThreatSearch(1);
    gunners[1].giveWeapon(WeaponType.Ruger, 30000);
    gunners[1].setObjKillPlayerOnFoot($.player1);
  }
  if (!Car.IsDead($.haitian_dinghy)) {
    $.haitian_dinghy.setCoordinates(-624.0, -257.7, 6.0);
    $.haitian_dinghy.setHeading(335.0);
  }

  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  $.cuban_base = Blip.AddForCoord(-1170.0, -603.4, 11.6);
  Text.PrintNow('CUB3_04', 7000, TextStyle.Middle);
  $.player1.alterWantedLevelNoDrop(4);
}

export default async function () {
  await runMission(
    {
      name: 'CUB_3',
      textTable: 'CUBAN3',
      passedKey: 'CUB_3',
      reward: 4000,
      dropoff: { x: -1173.5, y: -599.6, z: 10.2, heading: 277.1 },
    },
    async () => {
      let gunners: Char[];

      Text.ClearThisPrint('M_FAIL');
      $.button_pressed = 0;

      await playCub3Cutscene();
      Camera.SetFadingColor(0, 0, 0);
      await asyncWait(500);
      Camera.SetBehindPlayer();
      $.player1.setMood(PlayerMood.PissedOff, 60000);
      Game.SetThreatForPedType(PedType.Gang2, 1);

      await loadModels(...MISSION_MODELS);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'CUB3_2' as unknown as number);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'CUB3_3' as unknown as number);
      while (!Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) || !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
        await asyncWait(0);
      }

      gunners = await runRicoJettyMeet();
      await runBoatApproachAndFight(gunners);
      await runJettyLandingAndBriefcases(gunners);

      while (!$.player1.locateOnFoot3D(-1169.9, -607.8, 10.6, 2.0, 2.0, 2.0, true)) {
        await asyncWait(0);
        if (Char.IsDead($.drug_dealer)) $.drug_dealer.markAsNoLongerNeeded();
        if (Char.IsDead($.drug_dealer_bodyguard1)) $.drug_dealer_bodyguard1.markAsNoLongerNeeded();
        if (Char.IsDead($.drug_dealer_bodyguard2)) $.drug_dealer_bodyguard2.markAsNoLongerNeeded();
      }

      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      Camera.SetFixedPosition(-1171.0, -595.6, 14.2, 0.0, 0.0, 0.0);
      Camera.PointAtPlayer($.player1, CameraMode.Fixed, SwitchType.JumpCut);
      $.player1.setCoordinates(-1161.4, -620.2, 10.6);
      $.dummy_dude = Char.Create(PedType.CivMale, null as unknown as number, -1169.9, -607.8, 10.6);
      $.dummy_dude.turnToFaceCoord(-1169.7, -630.9, 11.0);
      $.dummy_dude.setObjRunToCoord(-1169.7, -630.9);
      while (!$.dummy_dude.locateOnFoot2D(-1169.7, -630.9, 2.0, 2.0, false)) {
        await asyncWait(0);
      }
      if (!Char.IsDead($.dummy_dude)) {
        $.dummy_dude.setObjNoObj();
      }
      await asyncWait(1000);
      $.dummy_dude.delete();
      Camera.RestoreJumpcut();
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      World.ClearArea(-1170.2, -603.9, 10.6, 20.0, true);

      Text.ClearPrints();
      $.flag_cuban_mission3_passed = 1;
    },
    () => {
      $.player1.setControl(true);
      Game.ClearThreatForPedType(PedType.Gang2, 1);
      releaseModels(...MISSION_MODELS);
      $.radar_blip_playrs_boat.remove();
      $.dropped_money_blip.remove();
      $.briefcase_dropped_1_blip.remove();
      $.briefcase_dropped_2_blip.remove();
      $.cuban_base.remove();
      $.dropped_money.remove();
      $.briefcase_dropped_1.remove();
      $.briefcase_dropped_2.remove();
      $.scplayer.detachFromCar();
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
