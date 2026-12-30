import { PedStat, PedType, ScriptSound, WaitState } from "../../../.config/vc.enums.mts";
import { type Vec3, loadSpecialChars, unloadSpecialChars, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

interface FoodStall {
  pedKey: keyof typeof $;
  blobKey: keyof typeof $;
  areaFlagKey: keyof typeof $;
  audioType: 1 | 2 | 3 | 4;
  pedPos: Vec3;
  pedHeading: number;
  markerPos: Vec3;
}

const THREAT_GUN = 1048576;
const THREAT_EXPLOSION = 8388608;

const MALL_EAST_STALLS: FoodStall[] = [
  { pedKey: "fastfud_1", blobKey: "fud_blob1", areaFlagKey: "flag_fud1_area", audioType: 1, pedPos: vec3(445.8, 1098.5, 18.25), pedHeading: 46.0, markerPos: vec3(445.66, 1100.54, 18.3) },
  { pedKey: "fastfud_2", blobKey: "fud_blob2", areaFlagKey: "flag_fud2_area", audioType: 2, pedPos: vec3(435.46, 1104.0, 18.27), pedHeading: 350.0, markerPos: vec3(436.75, 1105.8, 18.2) },
  { pedKey: "fastfud_3", blobKey: "fud_blob3", areaFlagKey: "flag_fud3_area", audioType: 3, pedPos: vec3(433.0, 1140.5, 18.29), pedHeading: 215.0, markerPos: vec3(434.5, 1139.3, 18.2) },
  { pedKey: "fastfud_4", blobKey: "fud_blob4", areaFlagKey: "flag_fud4_area", audioType: 4, pedPos: vec3(451.4, 1148.42, 18.23), pedHeading: 173.0, markerPos: vec3(451.24, 1146.5, 18.24) },
];

const MALL_WEST_STALLS: FoodStall[] = [
  { pedKey: "fastfud_5", blobKey: "fud_blob5", areaFlagKey: "flag_fud5_area", audioType: 1, pedPos: vec3(375.9, 1149.7, 18.6), pedHeading: 224.0, markerPos: vec3(375.76, 1147.7, 18.6) },
  { pedKey: "fastfud_6", blobKey: "fud_blob6", areaFlagKey: "flag_fud6_area", audioType: 2, pedPos: vec3(395.0, 1141.2, 18.55), pedHeading: 165.0, markerPos: vec3(394.16, 1139.12, 18.6) },
  { pedKey: "fastfud_7", blobKey: "fud_blob7", areaFlagKey: "flag_fud7_area", audioType: 3, pedPos: vec3(394.4, 1107.6, 18.6), pedHeading: 49.0, markerPos: vec3(392.96, 1108.7, 18.55) },
  { pedKey: "fastfud_8", blobKey: "fud_blob8", areaFlagKey: "flag_fud8_area", audioType: 4, pedPos: vec3(375.87, 1099.75, 18.57), pedHeading: 344.0, markerPos: vec3(376.47, 1101.7, 18.58) },
];

const HAITI_STALL: FoodStall = {
  pedKey: "fastfud_ht1", blobKey: "fud_blob1", areaFlagKey: "flag_fud1_area", audioType: 2,
  pedPos: vec3(-1039.5, 80.0, 10.6), pedHeading: 80.0, markerPos: vec3(-1041.3, 80.45, 10.6),
};

const DTOWN_STALL: FoodStall = {
  pedKey: "fastfud_dt", blobKey: "fud_blob1", areaFlagKey: "flag_fud1_area", audioType: 2,
  pedPos: vec3(-904.7, 800.4, 10.5), pedHeading: 270.0, markerPos: vec3(-903.0, 800.3, 10.5),
};

const VPOINT_STALL: FoodStall = {
  pedKey: "fastfud_vp", blobKey: "fud_blob1", areaFlagKey: "flag_fud1_area", audioType: 2,
  pedPos: vec3(419.4, 89.7, 10.3), pedHeading: 250.0, markerPos: vec3(421.1, 88.8, 10.5),
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function setupClerkThreat(ped: Char): void {
  ped.clearThreatSearch();
  ped.setThreatSearch(THREAT_GUN);
  ped.setThreatSearch(THREAT_EXPLOSION);
  ped.setCrouchWhenThreatened(true);
  ped.setStayInSamePlace(true);
}

async function playStallClip(audioName: string): Promise<void> {
  Audio.LoadMissionAudio(2, audioName as any);
  while (!Audio.HasMissionAudioLoaded(2)) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) return;
  }
  Audio.PlayMissionAudio(2);
  while (!Audio.HasMissionAudioFinished(2)) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) return;
  }
  Text.ClearPrints();
}

async function handleFoodPurchase(): Promise<void> {
  let replyRoll: number;

  $.flag_cell_nation = 1;
  if (!Char.IsDead($.ped_control)) {
    if ($.player1.isPlaying() && !Char.IsDead($.ped_control)) {
      $.player1.setControl(false);
      Game.SetEveryoneIgnorePlayer($.player1, true);
      $.scplayer.turnToFaceChar($.ped_control);
    }

    if (ONMISSION === 0) {
      if ($.player1.isPlaying() && !Char.IsDead($.ped_control)) {
        $.player_gimme_int = randomInt(1, 15);
        await playStallClip(`gimme${pad2($.player_gimme_int)}`);
      }
      if ($.player1.isPlaying() && !Char.IsDead($.ped_control) && ONMISSION === 0) {
        replyRoll = randomInt(1, 30);
        $.fastfud_reply_int = replyRoll;
        if (replyRoll < 11) {
          if ($.flag_fud_audio === 1) {
            $.fastfud_reply_int = randomInt(1, 12);
            await playStallClip(`burg_${pad2($.fastfud_reply_int)}`);
          } else if ($.flag_fud_audio === 2) {
            $.fastfud_reply_int = randomInt(1, 9);
            await playStallClip(`crust${pad2($.fastfud_reply_int)}`);
          } else if ($.flag_fud_audio === 3) {
            $.fastfud_reply_int = randomInt(1, 8);
            await playStallClip(`shaft${pad2($.fastfud_reply_int)}`);
          } else if ($.flag_fud_audio === 4) {
            $.fastfud_reply_int = randomInt(1, 8);
            await playStallClip(`band_${pad2($.fastfud_reply_int)}`);
          }
        } else {
          $.fastfud_reply_int = randomInt(1, 20);
          await playStallClip(`fud_${pad2($.fastfud_reply_int)}`);
        }
      }
    }

    if ($.player1.isPlaying() && !Char.IsDead($.ped_control)) {
      $.fud_health = $.player1.getHealth() * -1 + 100;
      $.player_score_fud = $.player1.storeScore();
      if ($.fud_health > $.player_score_fud) {
        $.fud_health = $.player_score_fud;
      }
      $.fud_health = $.fud_health * -1;
      $.player1.addScore($.fud_health);
      $.player1.setHealth(100);
      Sound.AddOneOffSound($.fud_x, $.fud_y, $.fud_z, ScriptSound.SoundPartMissionComplete);
    }

    if ($.player1.isPlaying()) {
      $.player1.setControl(true);
      Game.SetEveryoneIgnorePlayer($.player1, false);
    }
  }
  $.flag_cell_nation = 0;
}

async function spawnStallGroup(stalls: FoodStall[]): Promise<void> {
  const store: Record<string, any> = $;
  let i: number, stall: FoodStall, ped: Char;

  await loadSpecialChars([[20, "burger"]]);
  for (i = 0; i < stalls.length; i++) {
    stall = stalls[i];
    ped = Char.Create(PedType.CivMale, SPECIAL20, stall.pedPos.x, stall.pedPos.y, stall.pedPos.z);
    ped.setHeading(stall.pedHeading);
    $.ped_control = ped;
    setupClerkThreat(ped);
    store[stall.pedKey] = ped;
    store[stall.blobKey].remove();
    store[stall.blobKey] = Sphere.Create(stall.markerPos.x, stall.markerPos.y, stall.markerPos.z, 1.0);
  }
}

async function pollStallGroup(stalls: FoodStall[]): Promise<boolean> {
  const store: Record<string, any> = $;
  let i: number, stall: FoodStall, ped: Char;

  for (i = 0; i < stalls.length; i++) {
    if (!$.player1.isPlaying()) continue;
    stall = stalls[i];
    ped = store[stall.pedKey];

    if (!Char.IsDead(ped) && $.player1.isScoreGreater(0) && !$.player1.isHealthGreater(99)) {
      if ($.player1.locateOnFoot3D(stall.markerPos.x, stall.markerPos.y, stall.markerPos.z, 1.0, 1.0, 2.0, false)) {
        if (store[stall.areaFlagKey] === 0) {
          store[stall.areaFlagKey] = 1;
          store[stall.blobKey].remove();
          $.flag_fud_audio = stall.audioType;
          $.ped_control = ped;
          await handleFoodPurchase();
          return true;
        }
      } else if (store[stall.areaFlagKey] === 1) {
        store[stall.blobKey].remove();
        store[stall.blobKey] = Sphere.Create(stall.markerPos.x, stall.markerPos.y, stall.markerPos.z, 1.0);
        store[stall.areaFlagKey] = 0;
      }
    } else {
      store[stall.areaFlagKey] = 1;
      store[stall.blobKey].remove();
    }
  }
  return false;
}

function deleteAllFoodPeds(): void {
  $.fastfud_1.delete();
  $.fastfud_2.delete();
  $.fastfud_3.delete();
  $.fastfud_4.delete();
  $.fastfud_5.delete();
  $.fastfud_6.delete();
  $.fastfud_7.delete();
  $.fastfud_8.delete();
  $.fastfud_vp.delete();
  $.fastfud_dt.delete();
  $.fastfud_ht1.delete();
  $.fastfud_ht2.delete();
  $.fud_blob1.remove();
  $.fud_blob2.remove();
  $.fud_blob3.remove();
  $.fud_blob4.remove();
  $.fud_blob5.remove();
  $.fud_blob6.remove();
  $.fud_blob7.remove();
  $.fud_blob8.remove();
  unloadSpecialChars(20);
}

function cleanupFoodStalls(): void {
  let coords: Vec3;

  if ($.player1.isPlaying()) {
    coords = $.player1.getCoordinates();
    $.fud_x = coords.x;
    $.fud_y = coords.y;
    $.fud_z = coords.z;
  } else {
    deleteAllFoodPeds();
    $.flag_create_mall_fuddies_1 = 0;
    $.flag_create_mall_fuddies_2 = 0;
    $.flag_create_haiti_fuddies = 0;
    $.flag_create_dtown_fuddies = 0;
    $.flag_create_vpoint_fuddies = 0;
  }

  if ($.flag_create_mall_fuddies_1 === 1 && ($.fud_x < 410.0 || $.flag_player_in_mall === 0)) {
    $.fastfud_1.delete();
    $.fastfud_2.delete();
    $.fastfud_3.delete();
    $.fastfud_4.delete();
    $.fud_blob1.remove();
    $.fud_blob2.remove();
    $.fud_blob3.remove();
    $.fud_blob4.remove();
    unloadSpecialChars(20);
    $.flag_create_mall_fuddies_1 = 0;
  }

  if ($.flag_create_mall_fuddies_2 === 1 && ($.fud_x > 415.0 || $.flag_player_in_mall === 0)) {
    $.fastfud_5.delete();
    $.fastfud_6.delete();
    $.fastfud_7.delete();
    $.fastfud_8.delete();
    $.fud_blob5.remove();
    $.fud_blob6.remove();
    $.fud_blob7.remove();
    $.fud_blob8.remove();
    unloadSpecialChars(20);
    $.flag_create_mall_fuddies_2 = 0;
  }

  if ($.flag_create_haiti_fuddies === 1 && $.flag_player_in_haiti === 0) {
    $.fastfud_ht1.delete();
    $.fastfud_ht2.delete();
    unloadSpecialChars(20);
    $.fud_blob1.remove();
    $.flag_create_haiti_fuddies = 0;
  }

  if ($.flag_create_dtown_fuddies === 1 && $.flag_player_in_downtown === 0) {
    $.fastfud_dt.delete();
    unloadSpecialChars(20);
    $.fud_blob1.remove();
    $.flag_create_dtown_fuddies = 0;
  }

  if ($.flag_create_vpoint_fuddies === 1 && $.flag_player_in_vpoint === 0) {
    $.fastfud_vp.delete();
    unloadSpecialChars(20);
    $.fud_blob1.remove();
    $.flag_create_vpoint_fuddies = 0;
  }
}

/** Run the fast food vendor loop across North Point Mall, Little Haiti, Downtown, and Vice Point. */
export async function startJunkfud(): Promise<void> {
  let coords: Vec3;

  while (true) {
    await asyncWait(0);

    if ($.player1.isPlaying()) {
      ++$.fud_count;
      coords = $.player1.getCoordinates();
      $.fud_x = coords.x;
      $.fud_y = coords.y;
      $.fud_z = coords.z;

      // North Point Mall
      if ($.fud_count === 1) {
        if ($.player1.isInZone("BEACH3") && $.flag_player_in_mall === 1) {
          if ($.fud_x > 415.0) {
            if ($.flag_create_mall_fuddies_1 === 1 && $.flag_cell_nation === 0) {
              if (await pollStallGroup(MALL_EAST_STALLS)) continue;
            }
            if ($.flag_create_mall_fuddies_1 === 0) {
              await spawnStallGroup(MALL_EAST_STALLS);
              $.flag_create_mall_fuddies_1 = 1;
            }
          } else {
            cleanupFoodStalls();
          }

          if ($.fud_x < 410.0) {
            if ($.flag_create_mall_fuddies_2 === 1 && $.flag_cell_nation === 0) {
              if (await pollStallGroup(MALL_WEST_STALLS)) continue;
            }
            if ($.flag_create_mall_fuddies_2 === 0) {
              await spawnStallGroup(MALL_WEST_STALLS);
              $.flag_create_mall_fuddies_2 = 1;
            }
          } else {
            cleanupFoodStalls();
          }
        } else {
          cleanupFoodStalls();
        }
      }

      // Little Haiti
      if ($.fud_count === 2 && $.player1.isPlaying()) {
        if ($.player1.isInZone("HAITI")) {
          $.flag_player_in_haiti = 1;
          $.ground_z = World.GetGroundZFor3DCoord(-1039.5, 80.0, 50.0);
          if ($.ground_z > 0.0) {
            if ($.flag_create_haiti_fuddies === 0) {
              await spawnStallGroup([HAITI_STALL]);
              if (Streaming.HasModelLoaded(HNB)) {
                $.fastfud_ht2 = Char.Create(PedType.CivMale, HNB, -1036.2, 77.5, 10.6);
                $.fastfud_ht2.setHeading(190.0);
                $.fastfud_ht2.clearThreatSearch();
                $.fastfud_ht2.setWaitState(WaitState.LookAccident, 999999);
              }
              $.flag_create_haiti_fuddies = 1;
            }
            if ($.flag_create_haiti_fuddies === 1 && $.flag_cell_nation === 0) {
              if (await pollStallGroup([HAITI_STALL])) continue;
            }
          } else {
            cleanupFoodStalls();
          }
        } else {
          $.flag_player_in_haiti = 0;
          cleanupFoodStalls();
        }
      }

      // Downtown
      if ($.fud_count === 1 && $.player1.isPlaying()) {
        if ($.player1.isInZone("DTOWN")) {
          $.flag_player_in_downtown = 1;
          $.ground_z = World.GetGroundZFor3DCoord(-591.4, 651.23, 10.5);
          if ($.ground_z > 0.0) {
            if (Streaming.HasModelLoaded(BKa) && $.flag_create_biker_dude === 0) {
              $.biker_doorman1 = Char.Create(PedType.CivMale, BKa, -591.4, 651.23, 10.5);
              $.biker_doorman1.setHeading(25.0);
              $.biker_doorman1.setHealth(150);
              $.biker_doorman1.clearThreatSearch();
              $.biker_doorman1.setHeedThreats(true);
              $.biker_doorman1.setPersonality(PedStat.StreetGuy);
              $.flag_create_biker_dude = 1;
            }
          } else if ($.flag_create_biker_dude === 1) {
            $.biker_doorman1.delete();
            $.flag_create_biker_dude = 0;
          }

          $.ground_z = World.GetGroundZFor3DCoord(-904.7, 800.4, 10.5);
          if ($.ground_z > 0.0) {
            if ($.flag_create_dtown_fuddies === 0) {
              await spawnStallGroup([DTOWN_STALL]);
              $.flag_create_dtown_fuddies = 1;
            }
            if ($.flag_create_dtown_fuddies === 1 && $.flag_cell_nation === 0) {
              if (await pollStallGroup([DTOWN_STALL])) continue;
            }
          } else {
            cleanupFoodStalls();
          }
        } else {
          if ($.flag_create_biker_dude === 1) {
            $.biker_doorman1.delete();
            $.flag_create_biker_dude = 0;
          }
          $.flag_player_in_downtown = 0;
          cleanupFoodStalls();
        }
      }

      // Vice Point
      if ($.fud_count === 2 && $.player1.isPlaying()) {
        if ($.player1.isInZone("BEACH3")) {
          $.flag_player_in_vpoint = 1;
          $.ground_z = World.GetGroundZFor3DCoord(419.4, 89.7, 50.0);
          if ($.ground_z > 0.0) {
            if ($.flag_create_vpoint_fuddies === 0) {
              await spawnStallGroup([VPOINT_STALL]);
              $.flag_create_vpoint_fuddies = 1;
            }
            if ($.flag_create_vpoint_fuddies === 1 && $.flag_cell_nation === 0) {
              if (await pollStallGroup([VPOINT_STALL])) continue;
            }
          } else {
            cleanupFoodStalls();
          }
        } else {
          $.flag_player_in_vpoint = 0;
          cleanupFoodStalls();
        }
      }
    } else {
      cleanupFoodStalls();
    }

    if ($.fud_count > 1) {
      $.fud_count = 0;
    }
  }
}
