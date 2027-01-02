import {
  Button,
  CameraMode,
  CarLock,
  CarMission,
  ExplosionType,
  Interior,
  PadId,
  ParticleObject,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  RadarSprite,
  ScriptSound,
  SwitchType,
  TempAction,
  TextStyle,
  TimerDirection,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Vec3,
  loadModels,
  releaseModels,
  runMission,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface DbpGuardSpec {
  model: number;
  pos: Vec3;
  heading: number;
  stay: boolean;
  crouch: boolean;
}

interface BikerState {
  ped: Char;
  blip: Blip;
  bike: Car;
  stage: number;
  offBike: number;
  cruiseSpeed: number;
}

const THREAT_PLAYER1 = 1;
const THREAT_GANG_PLAYER = 8192;

const MISSION_MODELS = [
  uzi,
  brassknuckle,
  m4,
  pcj600,
  oceanic,
  sentinel,
  GDa,
  GDb,
  HMOST,
  securica,
];

const BUD2_LINES: CutsceneLine[] = [
  { time: 5914, key: 'PRO2_A' },
  { time: 7399, key: 'PRO2_B' },
  { time: 9756, key: 'PRO2_C' },
  { time: 12705, key: 'PRO2_D' },
  { time: 16592, key: 'PRO2_E' },
  { time: 19312, key: 'PRO2_F' },
  { time: 21275, key: 'PRO2_G' },
];

const SHOPKEEP_LINES: { audio: string; key: string; speaker: 'player' | 'shopkeep' }[] = [
  { audio: 'BUD2_2', key: 'PRO2_02', speaker: 'player' },
  { audio: 'BUD2_3', key: 'PRO2_03', speaker: 'shopkeep' },
  { audio: 'BUD2_4', key: 'PRO2_04', speaker: 'shopkeep' },
  { audio: 'BUD2_5', key: 'PRO2_05', speaker: 'shopkeep' },
  { audio: 'BUD2_6', key: 'PRO2_06', speaker: 'player' },
  { audio: 'BUD2_7', key: 'PRO2_07', speaker: 'shopkeep' },
];

const DBP_GUARD_SPECS: DbpGuardSpec[] = [
  { model: GDb, pos: { x: 353.4, y: -732.9, z: 9.6 }, heading: 339.7, stay: true, crouch: false },
  { model: GDa, pos: { x: 350.6, y: -731.9, z: 9.6 }, heading: 339.2, stay: true, crouch: false },
  { model: GDa, pos: { x: 349.1, y: -726.2, z: 9.6 }, heading: 148.2, stay: false, crouch: true },
  { model: GDb, pos: { x: 343.7, y: -725.2, z: 9.2 }, heading: 190.7, stay: false, crouch: false },
  { model: GDa, pos: { x: 343.2, y: -726.4, z: 9.2 }, heading: 1.8, stay: false, crouch: false },
];

const BIKE_CHASE_WAYPOINTS: Vec3[] = [
  { x: 391.7, y: -743.9, z: 10.9 },
  { x: 300.3, y: -955.4, z: 10.8 },
  { x: 285.3, y: -1048.8, z: 11.3 },
  { x: 257.9, y: -1206.8, z: 11.3 },
  { x: 234.4, y: -1326.1, z: 11.3 },
  { x: 220.7, y: -1398.6, z: 11.3 },
  { x: 169.0, y: -1525.2, z: 11.3 },
  { x: 192.8, y: -1583.0, z: 11.3 },
  { x: 240.5, y: -1689.2, z: 11.3 },
];

async function playBud2Cutscene(): Promise<void> {
  let csTime: number, lineIdx: number;

  Streaming.SetAreaVisible(Interior.Mansion);
  $.health_pickup.remove();
  $.flag_player_in_mansion = 1;

  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSbuddy');
  Streaming.LoadSpecialCharacter(3, 'dgoona');
  Streaming.LoadSpecialCharacter(4, 'dgoonc');
  Streaming.LoadSpecialCharacter(5, 'CSavery');
  Streaming.LoadSpecialModel(CUTOBJ01, 'dcfan');
  Streaming.LoadSpecialModel(CUTOBJ02, 'drink');
  Streaming.LoadScene(-378.62, -552.676, 18.534);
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

  Cutscene.Load('bud_2');
  World.ClearArea(-378.6, -552.6, 25.5, 15.0, true);
  World.ClearArea(-379.0, -564.6, 19.8, 15.0, true);
  World.SetPedDensityMultiplier(0.0);
  Cutscene.SetOffset(-378.62, -552.676, 18.534);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_buddy = CutsceneObject.Create(SPECIAL02);
  $.cs_buddy.setAnim('CSbuddy');
  $.cs_dgoona = CutsceneObject.Create(SPECIAL03);
  $.cs_dgoona.setAnim('dgoona');
  $.cs_dgoonc = CutsceneObject.Create(SPECIAL04);
  $.cs_dgoonc.setAnim('dgoonc');
  $.cs_avery = CutsceneObject.Create(SPECIAL05);
  $.cs_avery.setAnim('CSavery');
  $.cs_dcfan = CutsceneObject.Create(CUTOBJ01);
  Cutscene.SetAnimToLoop('dcfan');
  $.cs_dcfan.setAnim('dcfan');
  $.cs_drink01 = CutsceneObject.Create(CUTOBJ02);
  $.cs_drink01.setAnim('drink01');
  $.cs_drink02 = CutsceneObject.Create(CUTOBJ02);
  $.cs_drink02.setAnim('drink02');
  $.cs_drink03 = CutsceneObject.Create(CUTOBJ02);
  $.cs_drink03.setAnim('drink03');

  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  csTime = Cutscene.GetTime();
  while (csTime < 22784) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < BUD2_LINES.length && csTime >= BUD2_LINES[lineIdx].time) {
      Text.PrintNow(BUD2_LINES[lineIdx].key, 10000, TextStyle.Middle);
      lineIdx += 1;
    }
    if (csTime >= 22275) {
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
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.UnloadSpecialCharacter(5);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ02);

  $.health_pickup = Pickup.Create(health, PickupType.OnStreet, -406.2503, -566.4947, 19.5804);
  World.SetPedDensityMultiplier(1.0);
  World.SetCarDensityMultiplier(1.0);
  Streaming.SetAreaVisible(Interior.MainMap);
  $.flag_player_in_mansion = 0;
}

function spawnProtCuban(specialId: number, x: number, y: number, z: number): Char {
  let ped: Char;

  ped = Char.Create(PedType.Gang7, specialId, x, y, z);
  ped.setAsPlayerFriend($.player1, true);
  ped.giveWeapon(WeaponType.Uzi, 30000);
  ped.clearThreatSearch();
  ped.setOnlyDamagedByPlayer(true);
  ped.setCantBeDraggedOut(true);
  ped.setPersonality(PedStat.ToughGuy);
  ped.setHeedThreats(true);
  ped.setHeading(281.0);
  ped.followPlayer($.player1);
  ped.setRunning(true);
  return ped;
}

function spawnDbpGuard(spec: DbpGuardSpec): { ped: Char; blip: Blip } {
  let ped: Char;
  let blip: Blip;

  ped = Char.Create(PedType.Gang5, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
  ped.setHeading(spec.heading);
  ped.giveWeapon(WeaponType.Uzi, 30000);
  ped.clearThreatSearch();
  ped.setPersonality(PedStat.ToughGuy);
  blip = Blip.AddForChar(ped);
  if (spec.stay) {
    ped.setStayInSamePlace(true);
  }
  ped.setAccuracy(90);
  ped.setHealth(150);
  if (spec.crouch) {
    ped.setCrouch(true, 86400000);
  }
  return { ped, blip };
}

async function playShopkeepDialogue(): Promise<void> {
  let i: number;
  let line: { audio: string; key: string; speaker: 'player' | 'shopkeep' };

  $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
  for (i = 0; i < SHOPKEEP_LINES.length; i++) {
    line = SHOPKEEP_LINES[i];
    if (line.speaker === 'player') {
      if (!Char.IsDead($.shop_keep)) {
        $.shop_keep.setWaitState(WaitState.False, 100);
      }
      $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
    } else {
      $.scplayer.setWaitState(WaitState.False, 100);
      if (!Char.IsDead($.shop_keep)) {
        $.shop_keep.setWaitState(WaitState.PlayAnimChat, 20000);
      }
    }

    Audio.LoadMissionAudio(1, line.audio as any);
    while (!Audio.HasMissionAudioLoaded(1)) {
      await asyncWait(0);
    }
    Text.PrintNow(line.key, 4000, TextStyle.Middle);
    Audio.PlayMissionAudio(1);
    while (!Audio.HasMissionAudioFinished(1) && (line.speaker === 'player' || !Char.IsDead($.shop_keep))) {
      await asyncWait(0);
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        if ($.button_pressed === 1) {
          $.button_pressed = 0;
          return;
        }
      } else if ($.button_pressed === 0) {
        $.button_pressed = 1;
      }
    }
    Audio.ClearMissionAudio(1);
    Text.ClearThisPrint(line.key);
  }
}

function updateFleeingBiker(state: BikerState): void {
  let wp: Vec3;

  if (Char.IsDead(state.ped)) {
    state.blip.remove();
    return;
  }

  if (Car.IsDead(state.bike)) {
    state.bike.markAsNoLongerNeeded();
    state.ped.setObjKillPlayerAnyMeans($.player1);
    return;
  }

  if (state.ped.isInCar(state.bike)) {
    if (state.stage > 9) {
      state.stage = 9;
    }
    if (state.stage <= 8) {
      wp = BIKE_CHASE_WAYPOINTS[state.stage];
      if (state.offBike === 1) {
        state.ped.setObjNoObj();
        state.bike.gotoCoordinatesAccurate(wp.x, wp.y, wp.z);
        state.bike.setCruiseSpeed(state.cruiseSpeed);
        state.offBike = 0;
      }
      if (state.bike.locate2D(wp.x, wp.y, state.stage === 8 ? 9.0 : 7.0, state.stage === 8 ? 9.0 : 7.0, false)) {
        if (state.stage === 8) {
          state.bike.setTempAction(TempAction.HandbrakeStraight, 10000);
          state.bike.setCruiseSpeed(0.0);
          state.bike.setOnlyDamagedByPlayer(false);
          state.stage = 9;
        } else {
          state.stage += 1;
          wp = BIKE_CHASE_WAYPOINTS[state.stage];
          state.bike.gotoCoordinatesAccurate(wp.x, wp.y, wp.z);
          if (state.stage === 8) {
            state.bike.setCruiseSpeed(15.0);
          }
        }
      }
    }
    if (state.stage === 9) {
      state.ped.setObjLeaveCar(state.bike);
      state.ped.setObjRunToCoord(258.7, -1703.0);
      TIMERA = 0;
      state.stage = 10;
    }
    return;
  }

  if (state.stage < 9) {
    if ($.player1.locateAnyMeansChar2D(state.ped, 10.0, 10.0, false)) {
      state.ped.setObjKillPlayerAnyMeans($.player1);
    } else if (state.ped.locateAnyMeansCar2D(state.bike, 30.0, 30.0, false)) {
      state.ped.setObjEnterCarAsDriver(state.bike);
    } else {
      state.ped.setObjKillPlayerAnyMeans($.player1);
    }
    state.offBike = 1;
  } else if (state.stage === 10) {
    if (!state.ped.locateAnyMeans2D(454.3, -1727.9, 5.0, 5.0, false)) {
      if (TIMERA > 500) {
        if (!state.ped.isWanderPathClear(454.3, -1727.9, 9.0, 1.0)) {
          state.ped.followPath(454.3, -1727.9, 9.0, 1.0, 1);
        }
        TIMERA = 0;
      }
    } else {
      state.ped.setObjNoObj();
      state.ped.setStayInSamePlace(true);
      state.ped.setObjKillPlayerOnFoot($.player1);
      state.stage = 12;
    }
  }
}

export default async function (): Promise<void> {
  let i: number;
  let dbpGuards: Char[];
  let dbpBlips: Blip[];
  let dbpControlling: number[];
  let res: { ped: Char; blip: Blip };
  let biker1: BikerState, biker2: BikerState;

  dbpGuards = [];
  dbpBlips = [];
  dbpControlling = [0, 0, 0];

  await runMission(
    {
      name: 'story/prot2.ts',
      textTable: 'PROT2',
      passedKey: 'BUD_2',
      reward: 4000,
      progress: 1,
      dropoff: { x: -288.2, y: -487.5, z: 9.8, heading: 275.0 },
    },
    async () => {
      Text.ClearThisPrint('M_FAIL');
      $.security_coming_to_get_you = 0;
      $.guard2_out_of_news_bar = 0;
      $.button_pressed = 0;
      $.prot2_speech = 0;
      $.controlling_bike1 = 0;
      $.controlling_bike2 = 0;
      $.dbp_time = 301000;
      $.bonus_flags = 0;

      await playBud2Cutscene();

      Camera.SetFadingColor(0, 0, 0);
      await asyncWait(500);
      $.player1.setCoordinates(-375.9, -544.6, 16.2);
      Streaming.LoadScene(-375.9, -510.6, 16.2);
      $.player1.setHeading(360.0);
      Camera.SetBehindPlayer();
      $.player1.setMood(PlayerMood.PissedOff, 60000);

      await loadModels(...MISSION_MODELS);

      $.prot_cuban1 = spawnProtCuban(SPECIAL03, -368.8, -544.8, 16.2);
      $.prot_cuban2 = spawnProtCuban(SPECIAL04, -370.9, -546.8, 16.2);
      $.free_sentinel = Car.Create(sentinel, -345.3, -524.6, 11.5);
      Camera.DoFade(1500, 1);

      Text.PrintNow('PRO2_01', 11000, TextStyle.Middle);

      $.shop_defend_guard4 = Char.CreateRandom(236.8, -1244.0, 10.9);
      $.shop_defend_guard4.setHeading(320.4);
      $.shop_defend_guard5 = Char.CreateRandom(237.5, -1243.0, 10.9);
      $.shop_defend_guard5.setHeading(140.3);
      Game.SetCharsChatting($.shop_defend_guard4, $.shop_defend_guard5, 86400000);

      $.shop_defend_guard1 = Char.Create(PedType.Gang5, GDa, 243.1, -1243.4, 10.0);
      $.shop_defend_guard1.setHeading(0.9);
      $.shop_defend_guard1.giveWeapon(WeaponType.Uzi, 10000);
      $.shop_defend_guard1.clearThreatSearch();
      $.shop_defend_guard1.setPersonality(PedStat.ToughGuy);
      $.shop_defend_guard1_blip = Blip.AddForChar($.shop_defend_guard1);
      $.shop_defend_guard1.setStayInSamePlace(true);

      $.shop_defend_guard2 = Char.Create(PedType.Gang5, GDb, 243.2, -1239.9, 10.0);
      $.shop_defend_guard2.setHeading(194.6);
      $.shop_defend_guard2.giveWeapon(WeaponType.Uzi, 10000);
      $.shop_defend_guard2.clearThreatSearch();
      $.shop_defend_guard2.setPersonality(PedStat.ToughGuy);
      $.shop_defend_guard2_blip = Blip.AddForChar($.shop_defend_guard2);
      $.shop_defend_guard2.setStayInSamePlace(true);
      Game.SetCharsChatting($.shop_defend_guard2, $.shop_defend_guard1, 86400000);

      while (true) {
        await asyncWait(0);
        if ($.security_coming_to_get_you === 1) {
          if (!Char.IsDead($.shop_defend_guard4)) {
            $.shop_defend_guard4.markAsNoLongerNeeded();
          }
          if (!Char.IsDead($.shop_defend_guard5)) {
            $.shop_defend_guard5.markAsNoLongerNeeded();
          }
        }
        if ($.security_coming_to_get_you === 0) {
          if (!Char.IsDead($.shop_defend_guard1) && $.player1.isTargetingChar($.shop_defend_guard1)) {
            $.security_coming_to_get_you = 1;
          }
          if (!Char.IsDead($.shop_defend_guard2) && $.player1.isTargetingChar($.shop_defend_guard2)) {
            $.security_coming_to_get_you = 1;
          }
        }

        if (
          $.prot2_speech === 0 &&
          !Char.IsDead($.prot_cuban1) &&
          $.prot_cuban1.isInPlayersGroup($.player1) &&
          $.player1.isInAnyCar() &&
          !$.prot_cuban1.isSittingInAnyCar() &&
          !$.player1.isOnAnyBike() &&
          !$.player1.isInAnyHeli()
        ) {
          Audio.LoadMissionAudio(1, 'BUD2_1' as any);
          while (!Audio.HasMissionAudioLoaded(1)) {
            await asyncWait(0);
          }
          Text.PrintNow('PRO2_11', 4000, TextStyle.Middle);
          Audio.PlayMissionAudio(1);
          while (!Audio.HasMissionAudioFinished(1) && !Char.IsDead($.prot_cuban1)) {
            await asyncWait(0);
          }
          Audio.ClearMissionAudio(1);
          Text.ClearThisPrint('PRO2_11');
          $.prot2_speech = 1;
        }

        if (!Char.IsDead($.shop_defend_guard1)) {
          if (!$.shop_defend_guard1.isHealthGreater(95) && $.security_coming_to_get_you === 0) {
            $.security_coming_to_get_you = 1;
          }
          if ($.security_coming_to_get_you === 1) {
            $.shop_defend_guard1.setStayInSamePlace(false);
            $.shop_defend_guard1.setThreatSearch(THREAT_PLAYER1);
            $.shop_defend_guard1.setThreatSearch(THREAT_GANG_PLAYER);
            $.shop_defend_guard1.setObjKillPlayerOnFoot($.player1);
          }
        } else {
          if ($.security_coming_to_get_you === 0) {
            $.security_coming_to_get_you = 1;
          }
          $.shop_defend_guard1_blip.remove();
          $.shop_defend_guard1.markAsNoLongerNeeded();
        }

        if (!Char.IsDead($.shop_defend_guard2)) {
          if (!$.shop_defend_guard2.isHealthGreater(95) && $.security_coming_to_get_you === 0) {
            $.security_coming_to_get_you = 1;
          }
          if ($.security_coming_to_get_you === 1) {
            $.shop_defend_guard2.setStayInSamePlace(false);
            if ($.guard2_out_of_news_bar === 0) {
              if (!$.shop_defend_guard2.locateAnyMeans2D(240.2, -1241.8, 1.0, 1.0, false)) {
                $.shop_defend_guard2.setObjRunToCoord(240.2, -1241.8);
              } else {
                $.shop_defend_guard2.setObjRunToCoord(242.9, -1241.5);
                $.guard2_out_of_news_bar = 1;
              }
            } else if ($.guard2_out_of_news_bar === 1) {
              if (!$.shop_defend_guard2.locateAnyMeans2D(242.9, -1241.5, 1.0, 1.0, false)) {
                $.shop_defend_guard2.setObjRunToCoord(242.9, -1241.5);
              } else {
                $.shop_defend_guard2.setObjFleePlayerOnFootAlways($.player1);
                $.guard2_out_of_news_bar = 2;
              }
            }
          }
        } else {
          if ($.security_coming_to_get_you === 0) {
            $.security_coming_to_get_you = 1;
          }
          $.shop_defend_guard2_blip.remove();
          $.shop_defend_guard2.markAsNoLongerNeeded();
        }

        if (Char.IsDead($.shop_defend_guard1) && Char.IsDead($.shop_defend_guard2)) {
          if ($.player1.locateStoppedOnFoot3D(240.9, -1241.8, 10.8, 1.0, 1.0, 2.0, true)) {
            $.player1.setControl(false);
            Hud.SwitchWidescreen(true);
            $.news_cafe_blip.remove();
            Text.ClearSmallPrints();
            $.shop_keep = Char.Create(PedType.CivMale, HMOST, 235.6, -1236.0, 13.3);
            $.shop_keep.clearThreatSearch();
            $.shop_keep.setObjGotoCharOnFoot($.scplayer);
            $.scplayer.turnToFaceCoord(233.1, -1240.6, 11.9);
            $.shop_keep.setNeverTargeted(true);
            Camera.SetFixedPosition(245.88, -1241.78, 13.24, 0.0, 0.0, 0.0);
            Camera.PointAtPoint(240.75, -1241.51, 11.93, SwitchType.JumpCut);
            TIMERA = 0;

            while (!Char.IsDead($.shop_keep)) {
              await asyncWait(0);
              for (const cuban of [$.prot_cuban1, $.prot_cuban2]) {
                if (!Char.IsDead(cuban) && cuban.locateOnFootChar2D($.shop_keep, 5.0, 5.0, false)) {
                  cuban.leaveGroup();
                  cuban.setHeedThreats(false);
                  cuban.setStayInSamePlace(true);
                }
              }
              if ($.scplayer.locateOnFootChar2D($.shop_keep, 2.0, 2.0, false) || TIMERA > 2000) {
                await asyncWait(500);
                if (!Char.IsDead($.shop_keep)) {
                  $.shop_keep.setObjNoObj();
                  $.shop_keep.turnToFacePlayer($.player1);
                  $.scplayer.turnToFaceChar($.shop_keep);
                }
                await playShopkeepDialogue();
                break;
              }
            }

            Text.ClearSmallPrints();
            Audio.ClearMissionAudio(1);
            Audio.ClearMissionAudio(2);
            $.scplayer.setWaitState(WaitState.False, 100);
            if (!Char.IsDead($.shop_keep)) {
              $.shop_keep.setWaitState(WaitState.False, 100);
            }
            for (const cuban of [$.prot_cuban1, $.prot_cuban2]) {
              if (!Char.IsDead(cuban)) {
                cuban.setHeedThreats(true);
                cuban.setStayInSamePlace(false);
                cuban.followPlayer($.player1);
              }
            }
            $.scplayer.setObjNoObj();
            if (!Char.IsDead($.shop_keep)) {
              $.shop_keep.setObjNoObj();
            }
            Camera.RestoreJumpcut();
            $.player1.setControl(true);
            Hud.SwitchWidescreen(false);
            Text.PrintNow('PRO2_08', 11000, TextStyle.Middle);
            Hud.DisplayTimer($.$id.dbp_time, TimerDirection.Down);
            $.security_coming_to_get_you = 0;
            break;
          } else if ($.security_coming_to_get_you === 1) {
            Text.PrintNow('PRO2_09', 11000, TextStyle.Middle);
            $.news_cafe_blip = Blip.AddForCoord(240.9, -1241.8, 10.8);
            $.security_coming_to_get_you = 2;
          }
        }
      }

      $.fucked_oceanic = Car.Create(oceanic, 346.8, -727.1, 9.1);
      $.fucked_oceanic.setHeading(247.9);
      $.fucked_oceanic.popBoot();
      $.fake_briefcase = ScriptObject.Create(briefcase, 346.8, -727.1, 9.1);
      $.fake_briefcase1 = ScriptObject.Create(briefcase, 346.8, -727.1, 9.1);
      $.fake_briefcase2 = ScriptObject.Create(briefcase, 346.8, -727.1, 9.1);
      $.fake_briefcase.setCollision(false);
      $.fake_briefcase1.setCollision(false);
      $.fake_briefcase2.setCollision(false);

      for (i = 0; i < DBP_GUARD_SPECS.length; i++) {
        res = spawnDbpGuard(DBP_GUARD_SPECS[i]);
        dbpGuards[i] = res.ped;
        dbpBlips[i] = res.blip;
      }
      $.shop_defend_guard1 = dbpGuards[0];
      $.shop_defend_guard2 = dbpGuards[1];
      $.shop_defend_guard3 = dbpGuards[2];
      $.shop_defend_guard4 = dbpGuards[3];
      $.shop_defend_guard5 = dbpGuards[4];
      $.shop_defend_guard1_blip = dbpBlips[0];
      $.shop_defend_guard2_blip = dbpBlips[1];
      $.shop_defend_guard3_blip = dbpBlips[2];
      $.shop_defend_guard4_blip = dbpBlips[3];
      $.shop_defend_guard5_blip = dbpBlips[4];
      Game.SetCharsChatting(dbpGuards[3], dbpGuards[4], 86400000);
      TIMERB = 0;

      while (true) {
        await asyncWait(0);
        if ($.dbp_time === 0) {
          Text.PrintNow('TAXI2', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
        if (!Car.IsDead($.fucked_oceanic)) {
          if ($.player1.isInCar($.fucked_oceanic) && $.security_coming_to_get_you === 0) {
            $.security_coming_to_get_you = 1;
          }
          $.fake_briefcase.placeRelativeToCar($.fucked_oceanic, 0.0, -2.0, 0.0);
          $.fake_briefcase1.placeRelativeToCar($.fucked_oceanic, 0.0, -2.2, 0.0);
          $.fake_briefcase2.placeRelativeToCar($.fucked_oceanic, 0.0, -2.4, 0.0);
        }

        if (!Char.IsDead(dbpGuards[0]) && TIMERA > 500 && dbpGuards[0].hasSpottedPlayer($.player1)) {
          $.security_coming_to_get_you = 1;
          TIMERB = 0;
        }

        for (i = 0; i < dbpGuards.length; i++) {
          if (!Char.IsDead(dbpGuards[i])) {
            if (!dbpGuards[i].isHealthGreater(95) && $.security_coming_to_get_you === 0) {
              $.security_coming_to_get_you = 1;
            }
            if ($.security_coming_to_get_you === 1) {
              if (i < 2) {
                dbpGuards[i].setThreatSearch(THREAT_PLAYER1);
                dbpGuards[i].setThreatSearch(THREAT_GANG_PLAYER);
                dbpGuards[i].setObjKillPlayerOnFoot($.player1);
              } else {
                if (dbpControlling[i - 2] === 0) {
                  dbpGuards[i].setStayInSamePlace(false);
                  dbpGuards[i].setThreatSearch(THREAT_PLAYER1);
                  dbpGuards[i].setThreatSearch(THREAT_GANG_PLAYER);
                  dbpGuards[i].setObjRunToCoord(355.6, -726.0);
                  dbpControlling[i - 2] = 2;
                } else if (dbpControlling[i - 2] === 2 && dbpGuards[i].locateAnyMeans2D(355.6, -726.0, 2.0, 2.0, false)) {
                  dbpGuards[i].setObjNoObj();
                  dbpGuards[i].setObjKillPlayerOnFoot($.player1);
                  dbpControlling[i - 2] = 3;
                }
              }
            }
          } else {
            $.security_coming_to_get_you = 1;
            dbpBlips[i].remove();
            dbpGuards[i].markAsNoLongerNeeded();
          }
        }

        if (
          Char.IsDead(dbpGuards[0]) &&
          Char.IsDead(dbpGuards[1]) &&
          Char.IsDead(dbpGuards[2]) &&
          Char.IsDead(dbpGuards[3]) &&
          Char.IsDead(dbpGuards[4])
        ) {
          $.fucked_oceanic.markAsNoLongerNeeded();
          $.security_coming_to_get_you = 0;
          break;
        }
      }

      await asyncWait(2000);
      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      World.ClearAreaOfCars(347.3, -703.4, 5.0, 397.4, -773.0, 20.0);
      Camera.SetFixedPosition(353.54, -719.07, 13.89, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(365.18, -730.36, 10.99, SwitchType.JumpCut);
      $.scplayer.setObjRunToCoord(356.8, -724.7);
      await asyncWait(1000);

      Fx.AddExplosion(366.4, -730.3, 9.0, ExplosionType.Rocket);
      Fx.AddExplosion(366.4, -730.3, 9.0, ExplosionType.HeliBomb);
      Fx.AddExplosion(366.4, -730.3, 9.0, ExplosionType.Heli);
      Fx.AddMovingParticleEffect(ParticleObject.FireballAndSmoke, 366.4, -730.3, 9.0, 0.1, 0.0, 0.2, 0.8, 0, 0, 0, 11000);
      await asyncWait(500);

      $.security_gang_leader_bike = Car.Create(pcj600, 359.0, -742.1, 10.0);
      $.security_gang_leader_bike.setHeading(332.8);
      $.security_gang_leader_bike.setDrivingStyle(2);
      $.security_gang_leader_bike.setCruiseSpeed(0.0);
      $.security_gang_leader_bike.setOnlyDamagedByPlayer(true);
      $.security_gang_leader_bike.setProofs(true, true, true, true, true);

      $.shop_defend_guard1 = Char.CreateInsideCar($.security_gang_leader_bike, PedType.CivFemale, GDb);
      $.shop_defend_guard1.giveWeapon(WeaponType.M4, 30000);
      $.shop_defend_guard1.clearThreatSearch();
      $.shop_defend_guard1.setPersonality(PedStat.ToughGuy);
      $.shop_defend_guard1.setThreatSearch(THREAT_PLAYER1);
      $.shop_defend_guard1.setThreatSearch(THREAT_GANG_PLAYER);
      $.shop_defend_guard1.setRunning(true);
      $.shop_defend_guard1.setProofs(true, true, true, true, true);
      $.shop_defend_guard1.setOnlyDamagedByPlayer(true);
      $.shop_defend_guard1.setHealth(150);
      $.shop_defend_guard1_blip = Blip.AddForChar($.shop_defend_guard1);
      $.shop_defend_guard1.setHeedThreats(true);

      $.no2_bike = Car.Create(pcj600, 357.5, -745.2, 10.0);
      $.no2_bike.setHeading(332.8);
      $.no2_bike.setDrivingStyle(3);
      $.no2_bike.setCruiseSpeed(0.0);
      $.no2_bike.setOnlyDamagedByPlayer(true);
      $.no2_bike.setProofs(true, true, true, true, true);

      $.shop_defend_guard2 = Char.CreateInsideCar($.no2_bike, PedType.CivFemale, GDa);
      $.shop_defend_guard2.giveWeapon(WeaponType.M4, 30000);
      $.shop_defend_guard2.clearThreatSearch();
      $.shop_defend_guard2.setPersonality(PedStat.ToughGuy);
      $.shop_defend_guard2.setThreatSearch(THREAT_PLAYER1);
      $.shop_defend_guard2.setThreatSearch(THREAT_GANG_PLAYER);
      $.shop_defend_guard2.setRunning(true);
      $.shop_defend_guard2.setProofs(true, true, true, true, true);
      $.shop_defend_guard2.setOnlyDamagedByPlayer(true);
      $.shop_defend_guard2.setHealth(150);
      $.shop_defend_guard2_blip = Blip.AddForChar($.shop_defend_guard2);
      $.shop_defend_guard2.setHeedThreats(true);

      $.security_gang_leader_bike.markAsConvoyCar(true);
      $.security_gang_leader_bike.setStraightLineDistance(255);
      $.no2_bike.markAsConvoyCar(true);
      $.no2_bike.setStraightLineDistance(255);

      $.dbpvan = Car.Create(securica, 250.8, -1292.2, 10.0);
      $.dbpvan.setHeading(347.7);
      $.dbpvan.setDrivingStyle(2);
      $.dbpvan.setCruiseSpeed(0.0);
      $.dbpvan.setStraightLineDistance(15);
      $.dbpvan.lockDoors(CarLock.Locked);
      $.dbpvan_driver = Char.CreateInsideCar($.dbpvan, PedType.CivFemale, GDa);
      $.dbpvan_driver.giveWeapon(WeaponType.M4, 30000);
      $.dbpvan_driver.clearThreatSearch();
      $.dbpvan_driver.setPersonality(PedStat.ToughGuy);
      $.dbpvan_driver.setThreatSearch(THREAT_PLAYER1);
      $.dbpvan_driver.setThreatSearch(THREAT_GANG_PLAYER);
      $.dbpvan_driver.setRunning(true);

      if (!Car.IsDead($.security_gang_leader_bike)) {
        $.security_gang_leader_bike.gotoCoordinates(368.4, -726.3, 10.1);
        $.security_gang_leader_bike.setCruiseSpeed(25.0);
        Camera.PointAtCar($.security_gang_leader_bike, CameraMode.Fixed, SwitchType.JumpCut);
      }
      if (!Car.IsDead($.no2_bike)) {
        $.no2_bike.gotoCoordinates(368.4, -726.3, 10.1);
        $.no2_bike.setCruiseSpeed(15.0);
      }

      TIMERA = 0;
      while (TIMERA <= 5000 && ($.controlling_bike1 === 0 || $.controlling_bike2 === 0)) {
        await asyncWait(0);
        if (!Car.IsDead($.security_gang_leader_bike) && $.security_gang_leader_bike.locate2D(368.4, -726.3, 2.0, 2.0, false)) {
          $.security_gang_leader_bike.gotoCoordinates(391.7, -743.9, 10.9);
          $.controlling_bike1 = 1;
        }
        if (!Car.IsDead($.no2_bike) && $.no2_bike.locate2D(368.4, -726.3, 2.0, 2.0, false)) {
          $.no2_bike.gotoCoordinates(391.7, -743.9, 10.9);
          $.no2_bike.setCruiseSpeed(23.0);
          $.controlling_bike2 = 1;
        }
      }

      $.security_coming_to_get_you = 0;
      if ($.controlling_bike1 === 0) {
        $.security_gang_leader_bike.gotoCoordinates(391.7, -743.9, 10.9);
      }
      if ($.controlling_bike2 === 0) {
        $.no2_bike.gotoCoordinates(391.7, -743.9, 10.9);
      }
      for (const car of [$.security_gang_leader_bike, $.no2_bike]) {
        if (!Car.IsDead(car)) {
          car.setProofs(false, false, false, false, false);
        }
      }
      for (const ped of [$.shop_defend_guard1, $.shop_defend_guard2]) {
        if (!Char.IsDead(ped)) {
          ped.setProofs(false, false, false, false, false);
        }
      }

      await asyncWait(2000);
      $.scplayer.setObjNoObj();
      Text.PrintNow('PRO2_10', 5000, TextStyle.Middle);
      Char.SetEnterCarRangeMultiplier(3.5);
      Camera.RestoreJumpcut();
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);
      if (!Car.IsDead($.dbpvan)) {
        $.dbpvan.setCruiseSpeed(100.0);
        $.dbpvan.setMission(CarMission.RamPlayerFaraway);
      }

      biker1 = {
        ped: $.shop_defend_guard1,
        blip: $.shop_defend_guard1_blip,
        bike: $.security_gang_leader_bike,
        stage: 0,
        offBike: 0,
        cruiseSpeed: 25.0,
      };
      biker2 = {
        ped: $.shop_defend_guard2,
        blip: $.shop_defend_guard2_blip,
        bike: $.no2_bike,
        stage: 0,
        offBike: 0,
        cruiseSpeed: 23.0,
      };

      while (!Char.IsDead($.shop_defend_guard1) || !Char.IsDead($.shop_defend_guard2)) {
        await asyncWait(0);
        if ($.bonus_flags === 0 && Car.IsDead($.dbpvan)) {
          Text.PrintWithNumberBig('BONUS', 1000, 1000, TextStyle.Middle);
          Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
          $.player1.addScore(1000);
          $.bonus_flags = 1;
        }
        if ($.dbp_time === 0) {
          Text.PrintNow('TAXI2', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
        if (!Car.IsDead($.fucked_oceanic)) {
          $.fake_briefcase.placeRelativeToCar($.fucked_oceanic, 0.0, -2.0, 0.0);
          $.fake_briefcase1.placeRelativeToCar($.fucked_oceanic, 0.0, -2.2, 0.0);
          $.fake_briefcase2.placeRelativeToCar($.fucked_oceanic, 0.0, -2.4, 0.0);
        }
        updateFleeingBiker(biker1);
        updateFleeingBiker(biker2);
      }

      Text.ClearPrints();
      $.protect_contact_blip.remove();
      $.protect_contact_blip = Blip.AddSpriteForContactPoint(-348.5, -541.8, 16.4, RadarSprite.Tommy);
      $.flag_protect_mission2_passed = 1;
      $.spaz_in_stock = 1;
    },
    () => {
      $.player1.setControl(true);
      Hud.ClearTimer($.$id.dbp_time);
      releaseModels(...MISSION_MODELS);
      $.prot_cuban1.removeElegantly();
      $.prot_cuban2.removeElegantly();
      Streaming.UnloadSpecialCharacter(3);
      Streaming.UnloadSpecialCharacter(4);
      $.shop_defend_guard1_blip.remove();
      $.shop_defend_guard2_blip.remove();
      $.shop_defend_guard3_blip.remove();
      $.shop_defend_guard4_blip.remove();
      $.shop_defend_guard5_blip.remove();
      $.news_cafe_blip.remove();
      $.fake_briefcase.delete();
      $.fake_briefcase1.delete();
      $.fake_briefcase2.delete();
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
