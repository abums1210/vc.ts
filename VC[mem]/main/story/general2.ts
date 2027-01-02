import {
  Button,
  Fade,
  HudObject,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  RadarSprite,
  ScriptSound,
  TempAction,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec2,
  type Vec3,
  clearArea,
  createObjectAt,
  loadModels,
  loadSpecialChars,
  releaseModels,
  runCutscene,
  runMission,
  setFixedCamera,
  spawnVehicle,
  unloadSpecialChars,
  vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

const THREAT_PLAYER1 = 1;
const GEN2_DROPOFF: Transform = { x: -163.0, y: -1439.4, z: 9.0, heading: 201.5 };
const YACHT_CUTSCENE_MODELS = [
  yt_main_body,
  yt_main_body2,
  yt_doors14,
  yt_tmp_boat,
  lodmain_body,
  big_poly_tings,
  yt_gangplnk_tmp,
];
const GEN2_MODELS = [PCJ600, COLT45, UZI];

const COL2_LINES: CutsceneLine[] = [
  { time: 5347, key: 'COL2_A' },
  { time: 9864, key: 'COL2_B' },
  { time: 13052, key: 'COL2_C' },
  { time: 14891, key: 'COL2_D' },
  { time: 20085, key: 'COL2_E' },
  { time: 24630, key: 'COL2_F' },
  { time: 26918, key: 'COL2_G' },
  { time: 33020, key: 'COL2_H' },
  { time: 38898, key: 'COL2_I' },
  { time: 40828, key: 'COL2_J' },
  { time: 44168, key: 'COL2_K' },
];

const AGENT_SPAWNS: readonly Vec3[] = [
  vec3(4.6792, -951.7053, 20.733),
  vec3(2.1545, -954.6406, 20.733),
  vec3(2.5231, -924.9479, 9.3967),
  vec3(5.3188, -924.7693, 9.3965),
  vec3(18.9999, -928.7729, 15.0727),
  vec3(-15.6727, -929.0634, 15.066),
  vec3(-10.2667, -937.9695, 9.4077),
  vec3(-9.9934, -939.7717, 9.4492),
  vec3(-15.225, -949.0593, 15.072),
];

const SELLER_SPRINT_WAYPOINTS: readonly Vec2[] = [
  { x: 1.8336, y: -938.0876 },
  { x: -11.6307, y: -938.0319 },
  { x: -11.4825, y: -935.4515 },
  { x: 1.7873, y: -928.6034 },
  { x: 5.9929, y: -904.009 },
  { x: 40.2117, y: -897.6254 },
];

let theSeller: Char | undefined;
let frenchAgents: (Char | undefined)[] = [];
let theSellersCar: Car | undefined;
let thePlayersCar: Car | undefined;
let theChips: Pickup | undefined;

function armFrenchAgent(agent: Char): void {
  agent.setHeedThreats(true);
  agent.setPersonality(PedStat.ToughGuy);
  agent.setThreatSearch(THREAT_PLAYER1);
  agent.giveWeapon(WeaponType.Pistol, 999);
  agent.setObjKillPlayerOnFoot($.player1);
}

function releaseFrenchAgents(): void {
  let i: number;

  for (i = 0; i < frenchAgents.length; i++) {
    frenchAgents[i]?.markAsNoLongerNeeded();
  }
  $.mall_shootout_counter = 14;
}

function updateHelpPrompts(): void {
  if ($.ammunation_help_flag === 0 && $.ammunation_help_timer < $.game_timer) {
    Text.ClearHelp();
    Text.PrintHelp('AMMUHLP');
    $.weapon_shop1_blip.remove();
    $.weapon_shop1_blip = Blip.AddSpriteForCoord($.ammu1x, $.ammu1y, $.ammu1z, RadarSprite.Gun);
    Hud.FlashObject(HudObject.Radar);
    $.ammunation_help_timer = $.game_timer + 3000;
    $.ammunation_help_flag = 1;
  } else if ($.ammunation_help_flag === 1 && $.game_timer > $.ammunation_help_timer) {
    Hud.FlashObject(-1);
    $.ammunation_help_flag = 2;
  }

  if ($.done_blip_help === 0 && $.player1.locateAnyMeans2D(3.353, -938.9778, 100.0, 100.0, false)) {
    Text.ClearHelp();
    Text.PrintHelp('BLIPHLP');
    Hud.FlashObject(HudObject.Radar);
    $.timer = $.game_timer + 3000;
    $.done_blip_help = 1;
  } else if ($.done_blip_help === 1 && $.game_timer > $.timer) {
    Hud.FlashObject(-1);
    $.done_blip_help = 2;
  }
}

function updateMallDialogue(seller: Char): void {
  let i: number;
  let agent: Char;

  if ($.mall_shootout_counter > 1 && $.mall_shootout_counter < 12) {
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      if ($.button_pressed === 1) {
        Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
        Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
        Text.ClearSmallPrints();
        if ($.mall_shootout_counter < 5) {
          frenchAgents[0] = Char.Create(PedType.CivMale, SPECIAL01, 4.2931, -947.4683, 20.733);
          frenchAgents[1] = Char.Create(PedType.CivMale, SPECIAL01, 2.4581, -947.4636, 20.733);
        }
        if ($.mall_shootout_counter < 9) {
          frenchAgents[2] = Char.Create(PedType.CivMale, SPECIAL01, 2.7139, -936.8358, 9.3967);
          frenchAgents[3] = Char.Create(PedType.CivMale, SPECIAL01, 4.6123, -937.3372, 9.3965);
        }
        if ($.mall_shootout_counter < 11) {
          seller.setUsePednodeSeek(false);
          seller.setOnlyDamagedByPlayer(false);
          seller.setCoordinates(-8.3703, -934.7144, 9.4119);
          seller.setUsePednodeSeek(false);
          seller.setObjSprintToCoord(1.7873, -928.6034);
          seller.setUsePednodeSeek(false);
          $.the_seller_counter = 4;
        }
        $.mall_shootout_counter = 12;
        $.mall_shootout_timer = $.game_timer - 500;
        $.button_pressed = 2;
      }
    } else if ($.button_pressed === 0) {
      $.button_pressed = 1;
    }
  }

  if ($.mall_shootout_counter === 12) {
    if (
      (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) || $.button_pressed === 2) &&
      (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2) || $.button_pressed === 2) &&
      $.game_timer > $.mall_shootout_timer
    ) {
      $.player1.setControl(true);
      $.scplayer.turnToFaceCoord(-2.3434, -939.0732, 15.4658);
      Game.SetEveryoneIgnorePlayer($.player1, false);
      Hud.SwitchWidescreen(false);
      Game.SetAllCarsCanBeDamaged(true);
      Camera.SetBehindPlayer();
      Camera.RestoreJumpcut();
      if ($.button_pressed !== 2) {
        Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
      }
      $.is_audio_in_use = 0;

      for (i = 4; i < AGENT_SPAWNS.length; i++) {
        agent = Char.Create(
          PedType.CivMale,
          SPECIAL01,
          AGENT_SPAWNS[i].x,
          AGENT_SPAWNS[i].y,
          AGENT_SPAWNS[i].z
        );
        armFrenchAgent(agent);
        frenchAgents[i] = agent;
      }
      for (i = 0; i < 4; i++) {
        if (frenchAgents[i] && !Char.IsDead(frenchAgents[i]!)) {
          armFrenchAgent(frenchAgents[i]!);
        }
      }

      if (!Char.IsDead(seller)) {
        $.the_seller_blip = Blip.AddForChar(seller);
        Text.PrintNow('COL2_B2', 10000, TextStyle.Middle);
        theSellersCar = spawnVehicle(PCJ600, { x: 41.7295, y: -897.1017, z: 9.3919, heading: 359.1412 });
        thePlayersCar = spawnVehicle(PCJ600, { x: 36.1736, y: -895.8868, z: 9.3919, heading: 266.8658 });
      }
      $.mall_shootout_counter = 13;
    }
  } else if ($.mall_shootout_counter === 11) {
    if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2) && $.game_timer > $.mall_shootout_timer) {
      setFixedCamera(vec3(-16.767, -942.2947, 10.064), vec3(-15.8789, -941.8711, 10.2422));
      clearArea(vec3(-5.4288, -939.4909, 13.0343), 10.0, false);
      Path.SwitchPedRoadsOn(0.778, -944.7307, 14.4913, 7.0235, -931.7332, 23.0981);
      $.mall_shootout_timer = $.game_timer + 2000;
      $.mall_shootout_counter = 12;
    }
  } else if ($.mall_shootout_counter === 10) {
    if (
      Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) &&
      Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) &&
      $.game_timer > $.mall_shootout_timer
    ) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL2_8' as any);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Text.PrintNow('COL2_9', 5000, TextStyle.Middle);
      $.the_seller_counter = 0;
      $.mall_shootout_timer = $.game_timer + 2000;
      $.mall_shootout_counter = 11;
    }
  } else if ($.mall_shootout_counter === 9) {
    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
      setFixedCamera(vec3(2.7282, -949.3295, 23.6051), vec3(2.7581, -948.4955, 23.054));
      if (frenchAgents[0] && !Char.IsDead(frenchAgents[0])) {
        frenchAgents[0].setCoordinates(4.2931, -947.4683, -100.0);
        frenchAgents[0].setObjNoObj();
        frenchAgents[0].turnToFacePlayer($.player1);
        frenchAgents[0].setObjAimGunAtChar($.scplayer);
      }
      if (frenchAgents[1] && !Char.IsDead(frenchAgents[1])) {
        frenchAgents[1].setCoordinates(2.4581, -947.4636, -100.0);
        frenchAgents[1].setObjNoObj();
        frenchAgents[1].turnToFacePlayer($.player1);
        frenchAgents[1].setObjAimGunAtChar($.scplayer);
      }
      Text.PrintNow('COL2_6A', 5000, TextStyle.Middle);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL2_9' as any);
      $.mall_shootout_timer = $.game_timer + 1000;
      $.mall_shootout_counter = 10;
    }
  } else if ($.mall_shootout_counter === 8) {
    frenchAgents[2] = Char.Create(PedType.CivMale, SPECIAL01, AGENT_SPAWNS[2].x, AGENT_SPAWNS[2].y, AGENT_SPAWNS[2].z);
    frenchAgents[3] = Char.Create(PedType.CivMale, SPECIAL01, AGENT_SPAWNS[3].x, AGENT_SPAWNS[3].y, AGENT_SPAWNS[3].z);
    frenchAgents[2].setUsePednodeSeek(false);
    frenchAgents[2].setObjGotoCoordOnFoot(2.7139, -936.8358);
    frenchAgents[2].setUsePednodeSeek(false);
    frenchAgents[3].setUsePednodeSeek(false);
    frenchAgents[3].setObjGotoCoordOnFoot(4.6123, -937.3372);
    frenchAgents[3].setUsePednodeSeek(false);
    $.mall_shootout_counter = 9;
  } else if ($.mall_shootout_counter === 7) {
    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      Text.PrintNow('COL2_5', 2000, TextStyle.Middle);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL2_6a' as any);
      seller.setObjGotoPlayerOnFoot($.player1);
      $.mall_shootout_timer = $.game_timer + 700;
      $.mall_shootout_counter = 8;
    }
  } else if ($.mall_shootout_counter === 6) {
    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)) {
      Text.PrintNow('COL2_4', 3000, TextStyle.Middle);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL2_5' as any);
      $.mall_shootout_timer = $.game_timer + 4000;
      $.mall_shootout_counter = 7;
    }
  } else if ($.mall_shootout_counter === 5) {
    if (Audio.HasMissionAudioFinished(MissionAudioSlot.Slot2) && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
      Text.PrintNow('COL2_3', 2000, TextStyle.Middle);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL2_4' as any);
      $.mall_shootout_counter = 6;
    }
  } else if ($.mall_shootout_counter === 4) {
    if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2) && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      setFixedCamera(vec3(3.8965, -930.553, 16.1132), vec3(3.8828, -931.5497, 16.1934));
      seller.turnToFacePlayer($.player1);
      Text.PrintNow('COL2_2', 5000, TextStyle.Middle);
      Audio.PlayMissionAudio(MissionAudioSlot.Slot2);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL2_3' as any);
      frenchAgents[0] = Char.Create(PedType.CivMale, SPECIAL01, AGENT_SPAWNS[0].x, AGENT_SPAWNS[0].y, AGENT_SPAWNS[0].z);
      frenchAgents[1] = Char.Create(PedType.CivMale, SPECIAL01, AGENT_SPAWNS[1].x, AGENT_SPAWNS[1].y, AGENT_SPAWNS[1].z);
      frenchAgents[0].setUsePednodeSeek(false);
      frenchAgents[0].setObjGotoCoordOnFoot(4.2931, -947.4683);
      frenchAgents[0].setUsePednodeSeek(false);
      frenchAgents[1].setUsePednodeSeek(false);
      frenchAgents[1].setObjGotoCoordOnFoot(2.4581, -947.4636);
      frenchAgents[1].setUsePednodeSeek(false);
      $.mall_shootout_timer = $.game_timer + 1000;
      $.mall_shootout_counter = 5;
    }
  } else if ($.mall_shootout_counter === 3 && $.game_timer > $.mall_shootout_timer) {
    $.the_seller_heading = seller.getHeading() - 12.0;
    if ($.the_seller_heading < 115.6022) {
      $.the_seller_heading = 115.6022;
      if (Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
        $.mall_shootout_timer = $.game_timer + 1500;
        $.mall_shootout_counter = 4;
        Text.PrintNow('COL2_1', 5000, TextStyle.Middle);
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      }
    }
    seller.setHeading($.the_seller_heading);
    seller.stopLooking();
    seller.lookAtPlayerAlways($.player1);
  } else if ($.mall_shootout_counter === 2 && $.game_timer > $.mall_shootout_timer) {
    seller.setWaitState(WaitState.CrossRoadLook, 900);
    $.mall_shootout_timer = $.game_timer + 1000;
    $.mall_shootout_counter = 3;
  } else if ($.mall_shootout_counter === 1) {
    $.mall_shootout_timer = $.game_timer + 500;
    $.mall_shootout_counter = 2;
  } else if ($.mall_shootout_counter === 0 && $.player1.locateOnFootChar3D(seller, 3.0, 3.0, 2.0, false)) {
    $.the_seller_blip.remove();
    $.player1.setControl(false);
    Game.SetEveryoneIgnorePlayer($.player1, true);
    Hud.SwitchWidescreen(true);
    Game.SetAllCarsCanBeDamaged(false);
    seller.setObjNoObj();
    clearArea(vec3(4.1929, -938.9565, 15.076), 5.0);
    $.player1.setCoordinates(3.0914, -938.557, 15.076);
    $.player1.turnToFaceChar(seller);
    setFixedCamera(vec3(8.1222, -935.515, 17.0304), vec3(7.3126, -936.0714, 16.8437));
    seller.setCoordinates(6.1112, -937.0656, 15.076);
    seller.setHeading(262.8159);
    Path.SwitchPedRoadsOff(0.778, -944.7307, 14.4913, 7.0235, -931.7332, 23.0981);
    clearArea(vec3(3.6782, -939.0247, 16.0038), 6.0, false);
    $.weapon_shop1_blip.remove();
    $.weapon_shop1_blip = Blip.AddShortRangeSpriteForCoord($.ammu1x, $.ammu1y, $.ammu1z, RadarSprite.Gun);
    $.mall_shootout_counter = 1;
  }
}

function advanceSellerAudio(
  seller: Char,
  flag: number,
  audioKey: string,
  setPosition: boolean,
  doneValue: number,
  triggerNow = true
): number {
  let pos: Vec3;

  if (flag === 0 && triggerNow && $.is_audio_in_use === 0) {
    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, audioKey as any);
    $.is_audio_in_use = 1;
    return 1;
  }
  if (flag === 1 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    if (setPosition) {
      pos = seller.getCoordinates();
      Audio.SetMissionAudioPosition(MissionAudioSlot.Slot1, pos.x, pos.y, pos.z);
    }
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
    return 2;
  }
  if (flag === 2 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    $.is_audio_in_use = 0;
    return doneValue;
  }
  return flag;
}

function updateSellerChase(seller: Char): void {
  let pos: Vec3;
  let playerPos: Vec3;
  let sellerPos: Vec3;
  let dx: number;
  let dy: number;
  let dist: number;
  let speed: number;
  let wp: Vec2;

  pos = seller.getCoordinates();
  $.the_seller_x = pos.x;
  $.the_seller_y = pos.y;
  $.the_seller_z = pos.z;

  if ($.the_seller_counter === 0) {
    seller.setUsePednodeSeek(false);
    seller.setObjSprintToCoord(SELLER_SPRINT_WAYPOINTS[0].x, SELLER_SPRINT_WAYPOINTS[0].y);
    seller.setUsePednodeSeek(false);
    seller.setOnlyDamagedByPlayer(false);
    $.the_seller_counter = 1;
  } else if ($.the_seller_counter >= 1 && $.the_seller_counter <= 5) {
    wp = SELLER_SPRINT_WAYPOINTS[$.the_seller_counter - 1];
    if (seller.locateOnFoot2D(wp.x, wp.y, 1.0, 1.0, false)) {
      wp = SELLER_SPRINT_WAYPOINTS[$.the_seller_counter];
      seller.setObjSprintToCoord(wp.x, wp.y);
      seller.setUsePednodeSeek(false);
      $.the_seller_counter++;
    }
  } else if ($.the_seller_counter === 6) {
    wp = SELLER_SPRINT_WAYPOINTS[5];
    if (seller.locateOnFoot2D(wp.x, wp.y, 1.0, 1.0, false) && theSellersCar && !Car.IsDead(theSellersCar)) {
      seller.setRunning(true);
      seller.setUsePednodeSeek(true);
      seller.setObjEnterCarAsDriver(theSellersCar);
      $.the_seller_counter = 7;
    }
  }

  if ($.mall_shootout_counter > 13 && $.the_seller_counter === 7) {
    if (theSellersCar && !Car.IsDead(theSellersCar)) {
      if (seller.isInCar(theSellersCar)) {
        theSellersCar.gotoCoordinates(267.4104, 1287.8461, 16.1968);
        theSellersCar.setCruiseSpeed(25.0);
        theSellersCar.setDrivingStyle(2);
        if ($.audio_2_flag === 0) {
          $.audio_2_flag = 1;
          $.audio_2_timeout = $.game_timer + 6000;
        }
        $.the_seller_counter = 8;
      }
    } else {
      if (!seller.isCurrentWeapon(WeaponType.Uzi)) {
        seller.giveWeapon(WeaponType.Uzi, 9999);
        seller.setObjNoObj();
      }
      if ($.audio_4_flag === 0) {
        $.audio_4_flag = 1;
        $.audio_4_timeout = $.game_timer + 6000;
      }
      seller.setObjKillPlayerOnFoot($.player1);
    }
  }

  if ($.the_seller_counter > 7 && theSellersCar && !Car.IsDead(theSellersCar) && seller.isInCar(theSellersCar)) {
    playerPos = $.player1.getCoordinates();
    sellerPos = seller.getCoordinates();
    dx = playerPos.x - sellerPos.x;
    dy = playerPos.y - sellerPos.y;
    dist = Math.sqrt(dx * dx + dy * dy);
    speed = Math.min(38.0, Math.max(10.0, 800.0 / dist));
    theSellersCar.setCruiseSpeed(speed);
  }

  if ($.the_seller_counter === 8) {
    if (!seller.isInAnyCar()) {
      if (theSellersCar && !Car.IsDead(theSellersCar)) {
        if ($.audio_3_flag === 0) {
          $.audio_3_flag = 1;
          $.audio_3_timeout = $.game_timer + 6000;
        }
        seller.setObjEnterCarAsDriver(theSellersCar);
        $.the_seller_counter = 9;
      } else {
        seller.setObjFleePlayerOnFootAlways($.player1);
        if ($.audio_5_flag === 0) {
          $.audio_5_flag = 1;
          $.audio_5_timeout = $.game_timer + 6000;
        }
      }
    } else if (theSellersCar && !Car.IsDead(theSellersCar)) {
      if ($.destination_counter === 0 && theSellersCar.locate2D(267.4104, 1287.8461, 15.0, 15.0, false)) {
        theSellersCar.setTempAction(TempAction.TurnLeft, 200);
        $.destination_timer = $.game_timer + 199;
        $.destination_counter = 1;
      } else if ($.destination_counter === 1 && $.game_timer > $.destination_timer) {
        theSellersCar.setTempAction(TempAction.HandbrakeTurnLeft, 5000);
        $.destination_counter = 2;
      } else if ($.destination_counter === 2 && theSellersCar.isStopped()) {
        theSellersCar.setTempAction(TempAction.Wait, 5000);
        seller.setObjSprintToCoord(266.123, 1297.0134);
        seller.setUsePednodeSeek(false);
        $.the_seller_counter = 10;
        $.destination_counter = 3;
      }
    }
  } else if ($.the_seller_counter === 9) {
    if (theSellersCar && !Car.IsDead(theSellersCar)) {
      if (seller.isInCar(theSellersCar)) {
        theSellersCar.setCruiseSpeed(25.0);
        theSellersCar.setDrivingStyle(2);
        theSellersCar.gotoCoordinates(267.4104, 1287.8461, 16.1968);
        $.the_seller_counter = 8;
      }
    } else {
      if (!seller.isCurrentWeapon(WeaponType.Uzi)) {
        seller.giveWeapon(WeaponType.Uzi, 9999);
        seller.setObjNoObj();
      }
      if ($.audio_4_flag === 0) {
        $.audio_4_flag = 1;
        $.audio_4_timeout = $.game_timer + 6000;
      }
      seller.setObjKillPlayerOnFoot($.player1);
    }
  } else if ($.the_seller_counter === 10) {
    if ($.destination_counter < 4 && seller.locateOnFoot2D(266.123, 1297.0134, 1.0, 1.0, false)) {
      seller.setObjSprintToCoord(264.7184, 1307.3624);
      seller.setUsePednodeSeek(false);
      $.destination_counter = 4;
    } else if ($.destination_counter === 4 && seller.locateOnFoot2D(264.7184, 1307.3624, 1.0, 1.0, false)) {
      seller.delete();
      Text.PrintNow('COL2_F4', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }

  $.audio_1_flag = advanceSellerAudio(seller, $.audio_1_flag, 'COL2_7', false, 3);
  if ($.audio_2_flag > 0) {
    $.audio_2_flag = advanceSellerAudio(seller, $.audio_2_flag - 1, 'COL2_10', true, -1) + 1;
  }
  if ($.audio_3_flag > 0) {
    $.audio_3_flag = advanceSellerAudio(seller, $.audio_3_flag - 1, 'COL2_11', true, -1) + 1;
  }
  if ($.audio_4_flag > 0) {
    $.audio_4_flag = advanceSellerAudio(seller, $.audio_4_flag - 1, 'COL2_12', true, 3) + 1;
  }
  if ($.audio_5_flag > 0) {
    $.audio_5_flag = advanceSellerAudio(seller, $.audio_5_flag - 1, 'COL2_13', true, 3) + 1;
  }

  if ($.player1.locateAnyMeansChar2D(seller, 15.0, 15.0, false)) {
    if ($.player_close_to_seller === 0) {
      $.player_close_to_seller = 1;
    }
  } else {
    $.player_close_to_seller = 0;
  }

  if ($.mall_shootout_counter > 12) {
    if ($.player_close_to_seller === 1 && $.audio_6_flag === 0 && $.is_audio_in_use === 0) {
      $.audio_6_flag = advanceSellerAudio(seller, 0, 'COL2_14', false, 3);
      $.player_close_to_seller = 2;
    } else if ($.audio_6_flag === 1 || $.audio_6_flag === 2) {
      $.audio_6_flag = advanceSellerAudio(seller, $.audio_6_flag, 'COL2_14', false, 3);
    }

    if ($.player_close_to_seller === 1 && $.audio_7_flag === 0 && $.is_audio_in_use === 0) {
      $.audio_7_flag = advanceSellerAudio(seller, 0, 'COL2_15', false, 3);
      $.player_close_to_seller = 2;
    } else if ($.audio_7_flag === 1 || $.audio_7_flag === 2) {
      $.audio_7_flag = advanceSellerAudio(seller, $.audio_7_flag, 'COL2_15', false, 3);
    }

    if ($.player_close_to_seller === 1 && $.audio_8_flag === 0 && $.is_audio_in_use === 0) {
      $.audio_8_flag = advanceSellerAudio(seller, 0, 'COL2_16', false, 3);
      $.player_close_to_seller = 2;
    } else if ($.audio_8_flag === 1 || $.audio_8_flag === 2) {
      $.audio_8_flag = advanceSellerAudio(seller, $.audio_8_flag, 'COL2_16', false, 3);
    }
  }
}

async function runPierDropoffCutscene(): Promise<void> {
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetAllCarsCanBeDamaged(false);
  await asyncWait(0);
  await asyncWait(0);

  setFixedCamera(vec3(-245.1924, -1364.166, 8.6417), vec3(-246.0084, -1363.5885, 8.6193));
  $.player1.setCoordinates(-245.002, -1360.8174, 7.0786);
  Hud.SwitchWidescreen(true);
  $.scplayer.setObjRunToCoord(-258.4183, -1360.6534);
  await asyncWait(1000);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1000, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  $.scplayer.setObjNoObj();
  clearArea(vec3(-244.2799, -1360.6704, 7.0786), 1.0);
  $.player1.setCoordinates(-244.2799, -1360.6704, 7.0786);
  $.player1.setHeading(279.1362);
  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  Hud.SwitchWidescreen(false);
  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1000, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
}

async function general2Body(): Promise<void> {
  let yachtPos: Vec3;
  let csOffset: Vec3;
  let pickupPos: Vec3;

  $.mall_shootout_counter = 0;
  $.mall_shootout_timer = 0;
  $.the_seller_counter = -1;
  $.chips_pickup_flag = 0;
  $.done_blip_help = 0;
  $.timer = 0;
  $.ground_z = 0.0;
  $.destination_counter = 0;
  $.destination_timer = 0;
  $.done_wanted_level = 0;
  $.is_audio_in_use = 1;
  $.audio_1_flag = 0;
  $.audio_2_flag = 0;
  $.audio_3_flag = 0;
  $.audio_4_flag = 0;
  $.audio_5_flag = 0;
  $.audio_6_flag = 0;
  $.audio_7_flag = 0;
  $.audio_8_flag = 0;
  $.player_close_to_seller = 2;
  $.ammunation_help_flag = 0;
  $.button_pressed = 0;

  theSeller = undefined;
  frenchAgents = new Array(9).fill(undefined);
  theSellersCar = undefined;
  thePlayersCar = undefined;
  theChips = undefined;

  yachtPos = $.the_yacht.getCoordinates();
  csOffset = vec3(yachtPos.x + 0.003, yachtPos.y - 1.381, yachtPos.z + 3.149);
  await loadModels(...YACHT_CUTSCENE_MODELS);
  $.the_yacht3 = createObjectAt(big_poly_tings, yachtPos);

  await runCutscene({
    name: 'COL_2',
    offset: csOffset,
    sceneLoadPos: vec3(-244.2799, -1360.6704, 7.0786),
    playerPos: { x: -244.2799, y: -1360.6704, z: 7.0786, heading: 279.1362 },
    nearClip: 0.3,
    fadeInMs: 1500,
    fadeOutMs: 1500,
    endTime: 48182,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'csplay', anim: 'csplay' },
      { slot: 2, specialId: SPECIAL02, model: 'cscolo', anim: 'cscolo' },
      { slot: 3, specialId: SPECIAL03, model: 'cgonb', anim: 'cgonb' },
      { slot: 4, specialId: SPECIAL04, model: 'cservrb', anim: 'cservrb' },
    ],
    lines: COL2_LINES,
  });

  $.the_yacht3.delete();
  releaseModels(...YACHT_CUTSCENE_MODELS);

  $.player1.setMood(PlayerMood.Calm, 60000);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL2_1' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL2_2' as any);
  await loadSpecialChars([
    [1, 'fsfa'],
    [2, 'courier'],
  ]);
  await loadModels(...GEN2_MODELS);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.In);
  Text.PrintNow('COL2_B1', 15000, TextStyle.Middle);
  $.ammunation_help_timer = Clock.GetGameTimer() + 20000;

  theSeller = Char.Create(PedType.CivMale, SPECIAL02, 6.1112, -937.0656, 15.076);
  theSeller.setOnlyDamagedByPlayer(true);
  theSeller.setUsePednodeSeek(false);
  theSeller.setHeading(262.8159);
  theSeller.clearThreatSearch();
  theSeller.setStayInSamePlace(true);
  theSeller.setPersonality(PedStat.ToughGuy);
  theSeller.shutUp(true);

  Char.SetEnterCarRangeMultiplier(6.0);
  $.the_seller_blip = Blip.AddForChar(theSeller);

  while (true) {
    await asyncWait(0);
    $.game_timer = Clock.GetGameTimer();

    if ($.chips_pickup_flag > 0 && $.done_wanted_level === 0) {
      $.player1.alterWantedLevelNoDrop(2);
      $.done_wanted_level = 1;
    }

    if ($.mall_shootout_counter < 12) {
      if (Char.IsDead(theSeller)) {
        Text.PrintNow('COL2_F1', 5000, TextStyle.Middle);
        FAIL('mission_failed');
      }
      if ($.mall_shootout_counter < 1) {
        if (!theSeller.isHealthGreater(95)) {
          theSeller.giveWeapon(WeaponType.Uzi, 9999);
          theSeller.setObjKillPlayerOnFoot($.player1);
        }
      } else {
        theSeller.removeAllWeapons();
      }
    }

    updateHelpPrompts();
    updateMallDialogue(theSeller);

    if (
      $.mall_shootout_counter === 13 &&
      (!$.player1.isInArea3D(-39.0665, -968.8087, 9.4111, 47.3099, -909.2296, 33.5801, false) ||
        (!Char.IsDead(theSeller) && $.the_seller_counter === 7 && theSeller.isOnScreen()))
    ) {
      releaseFrenchAgents();
    }

    if ($.mall_shootout_counter > 12 && !$.player1.locateAnyMeans2D(36.1736, -895.8868, 120.0, 120.0, false)) {
      thePlayersCar?.markAsNoLongerNeeded();
    }

    if ($.mall_shootout_counter > 10) {
      if (!Char.IsDead(theSeller)) {
        updateSellerChase(theSeller);
      } else {
        if ($.chips_pickup_flag === 0) {
          Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
          Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
          if (theSeller.isInWater()) {
            Text.PrintNow('COL2_F3', 5000, TextStyle.Middle);
            FAIL('mission_failed');
          }
          Text.PrintNow('COL2_F2', 5000, TextStyle.Middle);
          $.the_seller_blip.remove();
          if (Char.DoesExist(theSeller)) {
            pickupPos = World.GetDeadCharPickupCoords(theSeller);
            theChips = Pickup.Create(briefcase, PickupType.Once, pickupPos.x, pickupPos.y, pickupPos.z);
          } else {
            theChips = Pickup.Create(briefcase, PickupType.Once, $.the_seller_x, $.the_seller_y, $.the_seller_z);
          }
          $.the_seller_blip = Blip.AddForPickup(theChips);
          $.chips_pickup_flag = 1;
        }

        if ($.chips_pickup_flag === 1 && theChips?.hasBeenCollected()) {
          $.chips_pickup_flag = 2;
          $.the_seller_blip.remove();
          $.the_seller_blip = Blip.AddForCoord(-245.002, -1360.8174, 7.0786);
          Text.PrintNow('COL2_B3', 5000, TextStyle.Middle);
          Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
        }

        if (
          $.chips_pickup_flag === 2 &&
          $.player1.locateOnFoot3D(-245.002, -1360.8174, 7.0786, 2.0, 2.0, 3.0, true)
        ) {
          await runPierDropoffCutscene();
          break;
        }
      }
    }
  }

  $.flag_general_mission2_passed = 1;
  $.shotgun_in_stock = 1;
}

function general2Cleanup(): void {
  let i: number;

  if ($.chips_pickup_flag === 1) {
    theChips?.remove();
  }
  theSeller?.removeElegantly();
  for (i = 0; i < frenchAgents.length; i++) {
    frenchAgents[i]?.removeElegantly();
  }

  $.weapon_shop1_blip.remove();
  $.weapon_shop1_blip = Blip.AddShortRangeSpriteForCoord($.ammu1x, $.ammu1y, $.ammu1z, RadarSprite.Gun);
  $.the_seller_blip.remove();
  Path.SwitchPedRoadsOn(0.778, -944.7307, 14.4913, 7.0235, -931.7332, 23.0981);

  releaseModels(...GEN2_MODELS);
  unloadSpecialChars(1, 2);
  $.timer_mobile_start = Clock.GetGameTimer();
}

export default async function (): Promise<void> {
  await runMission(
    {
      name: 'story/general2.ts',
      textTable: 'GENERA2',
      passedKey: 'COL_2',
      reward: 500,
      progress: 1,
      dropoff: GEN2_DROPOFF,
    },
    general2Body,
    general2Cleanup
  );
}
