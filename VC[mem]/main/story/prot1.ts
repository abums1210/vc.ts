import {
  BlipDisplay,
  Button,
  Interior,
  PadId,
  PickupType,
  PlayerMood,
  RadarSprite,
  ScriptSound,
  SwitchType,
  TextStyle,
  TimerDirection,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Vec3,
  loadModels,
  releaseModels,
  runMission,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface GlassPaneSpec {
  blipPos: Vec3;
  shatterZ: number;
}

interface ShopGroupSpec {
  panes: GlassPaneSpec[];
  cues: { slot: number; audio: string; key: string }[];
}

const BUD1_LINES: CutsceneLine[] = [
  { time: 498, key: 'PRO1_A' },
  { time: 3470, key: 'PRO1_B' },
  { time: 7473, key: 'PRO1_C' },
  { time: 11644, key: 'PRO1_D' },
  { time: 12448, key: 'PRO1_E' },
  { time: 16477, key: 'PRO1_F' },
  { time: 18657, key: 'PRO1_G' },
  { time: 21849, key: 'PRO1_I' },
  { time: 26212, key: 'PRO1_J' },
  { time: 30323, key: 'PRO1_K' },
  { time: 34351, key: 'PRO1_L' },
  { time: 36310, key: 'PRO1_M' },
  { time: 40077, key: 'PRO1_N' },
];

const SHOP_GROUPS: ShopGroupSpec[] = [
  {
    panes: [
      { blipPos: { x: 459.9, y: 1004.1, z: 18.1 }, shatterZ: 19.7 },
      { blipPos: { x: 467.2, y: 1012.0, z: 18.1 }, shatterZ: 19.7 },
    ],
    cues: [
      { slot: 1, audio: 'BUD1_1', key: 'PRO1_04' },
      { slot: 2, audio: 'BUD1_9', key: 'PRO1_09' },
    ],
  },
  {
    panes: [
      { blipPos: { x: 457.5, y: 1197.6, z: 18.1 }, shatterZ: 19.7 },
      { blipPos: { x: 463.8, y: 1207.4, z: 18.1 }, shatterZ: 19.7 },
      { blipPos: { x: 466.8, y: 1211.8, z: 18.1 }, shatterZ: 19.7 },
    ],
    cues: [{ slot: 1, audio: 'BUD1_2', key: 'PRO1_05' }],
  },
  {
    panes: [
      { blipPos: { x: 369.9, y: 1222.0, z: 18.1 }, shatterZ: 19.7 },
      { blipPos: { x: 369.9, y: 1212.2, z: 18.1 }, shatterZ: 19.7 },
    ],
    cues: [
      { slot: 1, audio: 'BUD1_3', key: 'PRO1_06' },
      { slot: 2, audio: 'BUD1_10', key: 'PRO1_10' },
    ],
  },
  {
    panes: [
      { blipPos: { x: 356.5, y: 1120.0, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 356.6, y: 1115.5, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 361.1, y: 1110.2, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 364.2, y: 1107.2, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 367.0, y: 1104.2, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 369.2, y: 1101.7, z: 24.5 }, shatterZ: 25.7 },
    ],
    cues: [{ slot: 1, audio: 'BUD1_4', key: 'PRO1_07' }],
  },
  {
    panes: [
      { blipPos: { x: 403.1, y: 1022.0, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 403.1, y: 1033.0, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 406.7, y: 1041.0, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 421.0, y: 1041.0, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 425.1, y: 1035.7, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 425.1, y: 1021.8, z: 24.5 }, shatterZ: 25.7 },
      { blipPos: { x: 403.1, y: 1024.6, z: 18.1 }, shatterZ: 19.7 },
      { blipPos: { x: 403.1, y: 1033.0, z: 18.1 }, shatterZ: 19.7 },
      { blipPos: { x: 406.7, y: 1041.0, z: 18.1 }, shatterZ: 19.7 },
      { blipPos: { x: 421.0, y: 1041.0, z: 18.1 }, shatterZ: 19.7 },
      { blipPos: { x: 425.1, y: 1035.7, z: 18.1 }, shatterZ: 19.7 },
      { blipPos: { x: 425.1, y: 1021.8, z: 18.1 }, shatterZ: 19.7 },
    ],
    cues: [{ slot: 1, audio: 'BUD1_5', key: 'PRO1_08' }],
  },
];

async function playBud1Cutscene(): Promise<void> {
  let csTime: number, lineIdx: number;

  Streaming.SetAreaVisible(Interior.Mansion);
  $.flag_player_in_mansion = 1;
  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSken');
  Streaming.LoadSpecialCharacter(3, 'CSbuddy');
  Streaming.LoadSpecialCharacter(4, 'CSavery');
  Streaming.LoadScene(-378.62, -552.676, 18.534);
  Streaming.LoadAllModelsNow();

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasSpecialCharacterLoaded(3) ||
    !Streaming.HasSpecialCharacterLoaded(4)
  ) {
    await asyncWait(0);
  }

  Cutscene.Load('bud_1');
  World.ClearArea(-378.6, -552.6, 25.5, 15.0, true);
  World.ClearArea(-379.0, -564.6, 19.8, 15.0, true);
  World.SetPedDensityMultiplier(0.0);
  Cutscene.SetOffset(-378.62, -552.676, 18.534);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_ken = CutsceneObject.Create(SPECIAL02);
  $.cs_ken.setAnim('CSken');
  $.cs_buddy = CutsceneObject.Create(SPECIAL03);
  $.cs_buddy.setAnim('CSbuddy');
  $.cs_avery = CutsceneObject.Create(SPECIAL04);
  $.cs_avery.setAnim('CSavery');

  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  csTime = Cutscene.GetTime();
  while (csTime < 42112) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < BUD1_LINES.length && csTime >= BUD1_LINES[lineIdx].time) {
      Text.PrintNow(BUD1_LINES[lineIdx].key, 10000, TextStyle.Middle);
      lineIdx += 1;
    }
    if (csTime >= 41077) {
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
  Streaming.UnloadSpecialCharacter(3);
  Streaming.UnloadSpecialCharacter(4);
  World.SetPedDensityMultiplier(1.0);
  World.SetCarDensityMultiplier(1.0);
  $.flag_player_in_mansion = 0;
  Streaming.SetAreaVisible(Interior.MainMap);
}

async function playShopCue(slot: number, audio: string, key: string): Promise<void> {
  Audio.LoadMissionAudio(slot, audio as any);
  while (!Audio.HasMissionAudioLoaded(slot)) {
    await asyncWait(0);
  }
  Text.PrintNow(key, 4000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot)) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(slot);
  Text.ClearThisPrint(key);
}

function createPropertyBlipAndPickup(x: number, y: number, z: number, price: number, key: string): { blip: Blip; pickup: Pickup } {
  let blip: Blip;
  let pickup: Pickup;

  blip = Blip.AddShortRangeSpriteForContactPoint(x, y, z, RadarSprite.Property);
  blip.changeDisplay(BlipDisplay.BlipOnly);
  pickup = Pickup.CreateForSaleProperty(x, y, z, price, key);
  return { blip, pickup };
}

function unlockAllAssetProperties(): void {
  let res: { blip: Blip; pickup: Pickup };

  $.print_works_pickup.remove();
  res = createPropertyBlipAndPickup($.printbuyx, $.printbuyy, $.printbuyz, $.printworks_price, 'PRNT_L');
  $.print_works_blip = res.blip;
  $.print_works_pickup = res.pickup;

  $.carbuy_pickup.remove();
  res = createPropertyBlipAndPickup($.carbuyx, $.carbuyy, $.carbuyz, $.carbuy_price, 'CAR_L');
  $.carbuy_blip = res.blip;
  $.carbuy_pickup = res.pickup;

  $.pornbuy_pickup.remove();
  res = createPropertyBlipAndPickup($.pornbuyx, $.pornbuyy, $.pornbuyz, $.pornbuy_price, 'PORN_L');
  $.pornbuy_blip = res.blip;
  $.pornbuy_pickup = res.pickup;

  $.icebuy_pickup.remove();
  res = createPropertyBlipAndPickup($.icebuyx, $.icebuyy, $.icebuyz, $.icebuy_price, 'ICE_L');
  $.icebuy_blip = res.blip;
  $.icebuy_pickup = res.pickup;

  $.taxibuy_pickup.remove();
  res = createPropertyBlipAndPickup($.taxibuyx, $.taxibuyy, $.taxibuyz, $.taxibuy_price, 'TAXI_L');
  $.taxibuy_blip = res.blip;
  $.taxibuy_pickup = res.pickup;

  $.bankbuy_pickup.remove();
  res = createPropertyBlipAndPickup($.bankbuyx, $.bankbuyy, $.bankbuyz, $.bankbuy_price, 'BANK_L');
  $.bankbuy_blip = res.blip;
  $.bankbuy_pickup = res.pickup;

  $.boatbuy_pickup.remove();
  res = createPropertyBlipAndPickup($.boatbuyx, $.boatbuyy, $.boatbuyz, $.boatbuy_price, 'BOAT_L');
  $.boatbuy_blip = res.blip;
  $.boatbuy_pickup = res.pickup;

  $.strpbuy_pickup.remove();
  res = createPropertyBlipAndPickup($.strpbuyx, $.strpbuyy, $.strpbuyz, $.strpbuy_price, 'STRP_L');
  $.strpbuy_blip = res.blip;
  $.strpbuy_pickup = res.pickup;
}

async function playPropertyTutorialCutscene(): Promise<void> {
  let playerPos: Vec3;

  $.player1.setControl(false);
  Game.SetPoliceIgnorePlayer($.player1, true);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Camera.DoFade(1500, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Hud.SwitchWidescreen(true);
  Clock.SetTimeOfDay(22, 0);
  if ($.flag_player_in_mall === 1) {
    Streaming.SetAreaVisible(Interior.MainMap);
  }
  World.SetCarDensityMultiplier(0.0);
  World.SetPedDensityMultiplier(0.0);
  Streaming.LoadScene(475.4, -67.8, 19.6);
  Camera.DoFade(1500, 1);
  Camera.SetFixedPosition(524.9, -88.8, 15.6, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(498.2, -74.0, 13.6, SwitchType.JumpCut);

  skipPropCut: {
    TIMERB = 0;
    Text.PrintNow('BUYP1', 8000, TextStyle.Middle);
    while (TIMERB <= 8000) {
      await asyncWait(0);
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        break skipPropCut;
      }
    }
    TIMERB = 0;
    Camera.SetFixedPosition(495.7, -79.5, 12.6, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(488.6, -79.7, 12.3, SwitchType.JumpCut);
    Text.PrintNow('BUYP2', 8000, TextStyle.Middle);
    while (TIMERB <= 8000) {
      await asyncWait(0);
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        break skipPropCut;
      }
    }
    TIMERB = 0;
    Text.PrintNow('BUYP3', 8000, TextStyle.Middle);
    while (TIMERB <= 8000) {
      await asyncWait(0);
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        break skipPropCut;
      }
    }
  }

  Camera.DoFade(1000, 0);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  if ($.flag_player_in_mall === 1) {
    Streaming.SetAreaVisible(Interior.Mall);
  }
  World.SetCarDensityMultiplier(1.0);
  World.SetPedDensityMultiplier(1.0);
  playerPos = $.player1.getCoordinates();
  Streaming.LoadScene(playerPos.x, playerPos.y, playerPos.z);
  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Camera.DoFade(1000, 1);
  $.player1.clearWantedLevel();
}

export default async function (): Promise<void> {
  let i: number, j: number, wantedTier: number;
  let glassBlips: Blip[][];
  let glassSmashed: boolean[][];
  let shopCounts: number[];
  let shopCuesPlayed: boolean[];
  let group: ShopGroupSpec;
  let pane: GlassPaneSpec;

  glassBlips = [];
  glassSmashed = [];
  shopCounts = [0, 0, 0, 0, 0];
  shopCuesPlayed = [false, false, false, false, false];

  await runMission(
    {
      name: 'story/prot1.ts',
      textTable: 'PROT1',
      passedKey: 'BUD_1',
      reward: 2000,
      progress: 1,
      dropoff: { x: -288.2, y: -487.5, z: 9.8, heading: 275.0 },
    },
    async () => {
      Text.ClearThisPrint('M_FAIL');
      $.ram_raid_goals = 0;
      $.ram_time = 301000;
      $.all_shops_rammed = 0;
      $.prot1_print_flag = 0;
      wantedTier = 0;

      await playBud1Cutscene();

      Camera.SetFadingColor(0, 0, 0);
      await asyncWait(500);
      Streaming.LoadScene(-375.9, -510.6, 16.2);
      $.player1.setCoordinates(-375.9, -544.6, 16.2);
      $.player1.setHeading(360.0);
      Camera.SetBehindPlayer();
      $.player1.setMood(PlayerMood.Wisecracking, 60000);
      $.weapon_shop2_blip.remove();
      $.hardware_shop2.remove();

      await loadModels(stinger);
      $.free_stinger = Car.Create(stinger, -345.3, -524.6, 11.5);
      $.ram_raid_gun = Pickup.CreateWithAmmo(uzi, PickupType.Once, 250, -347.8, -527.2, 12.7);
      Camera.DoFade(1500, 1);

      Text.PrintNow('PRO1_11', 5000, TextStyle.Middle);
      Text.Print('PRO1_01', 5000, TextStyle.Middle);
      Text.Print('PRO1_13', 5000, TextStyle.Middle);
      $.player1.setAutoAim(false);

      for (i = 0; i < SHOP_GROUPS.length; i++) {
        group = SHOP_GROUPS[i];
        glassBlips[i] = [];
        glassSmashed[i] = [];
        for (j = 0; j < group.panes.length; j++) {
          pane = group.panes[j];
          glassBlips[i][j] = Blip.AddForCoord(pane.blipPos.x, pane.blipPos.y, pane.blipPos.z);
          glassSmashed[i][j] = false;
        }
      }

      Hud.DisplayTimer($.$id.ram_time, TimerDirection.Down);

      while (true) {
        await asyncWait(0);

        if ($.flag_player_in_mall === 1) {
          if ($.prot1_print_flag === 0) {
            Text.PrintNow('PRO1_12', 5000, TextStyle.Middle);
            $.prot1_print_flag = 1;
          }

          if ($.all_shops_rammed === 25) {
            $.ram_raid_goals = 1;
          } else {
            for (i = 0; i < SHOP_GROUPS.length; i++) {
              group = SHOP_GROUPS[i];
              if (shopCounts[i] < group.panes.length) {
                for (j = 0; j < group.panes.length; j++) {
                  if (!glassSmashed[i][j]) {
                    pane = group.panes[j];
                    if (World.HasGlassBeenShatteredNearby(pane.blipPos.x, pane.blipPos.y, pane.shatterZ)) {
                      glassSmashed[i][j] = true;
                      shopCounts[i] += 1;
                      $.all_shops_rammed += 1;
                      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
                      glassBlips[i][j].remove();
                    }
                  }
                }
              }
              if (shopCounts[i] === group.panes.length && !shopCuesPlayed[i]) {
                shopCuesPlayed[i] = true;
                for (j = 0; j < group.cues.length; j++) {
                  await playShopCue(group.cues[j].slot, group.cues[j].audio, group.cues[j].key);
                }
              }
            }

            if ($.all_shops_rammed > 4 && wantedTier < 1) {
              $.player1.alterWantedLevelNoDrop(1);
              wantedTier = 1;
            }
            if ($.all_shops_rammed > 9 && wantedTier < 2) {
              $.player1.alterWantedLevelNoDrop(2);
              wantedTier = 2;
            }
            if ($.all_shops_rammed > 14 && wantedTier < 3) {
              $.player1.alterWantedLevelNoDrop(3);
              wantedTier = 3;
            }
            if ($.all_shops_rammed > 19 && wantedTier < 4) {
              $.player1.alterWantedLevelNoDrop(4);
              wantedTier = 4;
            }
            if ($.all_shops_rammed > 24 && wantedTier < 5) {
              $.player1.alterWantedLevelNoDrop(5);
              wantedTier = 5;
            }
          }
        }

        if ($.ram_time === 0) {
          Text.PrintNow('PRO1_03', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }

        if ($.ram_raid_goals === 1) {
          unlockAllAssetProperties();
          await playPropertyTutorialCutscene();
          break;
        }
      }

      Text.ClearPrints();
      $.protect_contact_blip.remove();
      $.protect_contact_blip = Blip.AddSpriteForContactPoint(-397.4, -561.3, 18.7, RadarSprite.Tommy);
      $.laser_in_stock = 1;
      $.flag_protect_mission1_passed = 1;
    },
    () => {
      $.player1.setAutoAim(true);
      $.weapon_shop2_blip.remove();
      $.hardware_shop2.remove();
      $.weapon_shop2_blip = Blip.AddShortRangeSpriteForCoord(364.8, 1051.5, 21.0, RadarSprite.Gun);
      $.hardware_shop2 = Blip.AddShortRangeSpriteForCoord(364.8, 1086.5, 21.0, RadarSprite.Hardware);
      for (i = 0; i < glassBlips.length; i++) {
        for (j = 0; j < glassBlips[i].length; j++) {
          glassBlips[i][j].remove();
        }
      }
      if (!$.ram_raid_gun.hasBeenCollected()) {
        $.ram_raid_gun.remove();
      }
      releaseModels(stinger);
      $.player1.setControl(true);
      Hud.ClearTimer($.$id.ram_time);
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
