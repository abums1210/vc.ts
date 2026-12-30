import { PickupType } from "../../../.config/vc.enums.mts";
import { type Vec3, fadeIn, fadeOut, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

interface TrophyDef {
  flagKey: keyof typeof $;
  expectedValue: number;
  targetKey: keyof typeof $;
  model: number;
  pos: Vec3;
}

interface ClothesEntry {
  tick: 2 | 3 | 4;
  createdFlagKey: keyof typeof $ | null;
  pickupKey: keyof typeof $;
  outfit: string;
  cost: number;
}

interface BonusWeaponEntry {
  flagKey: keyof typeof $;
  targetKey: keyof typeof $;
  model: number;
  ammo: number | null;
  pos: Vec3;
}

interface BonusLocation {
  tick: 5 | 6 | 7;
  zone: string;
  createdFlagKey: keyof typeof $;
  canSpawn: () => boolean;
  entries: BonusWeaponEntry[];
}

interface LiftWarp {
  trigger: Vec3;
  dest: Vec3;
  heading: number;
}

interface PackageRewardTier {
  count: number;
  helpKey: string;
  flagKey?: keyof typeof $;
  carGenKey?: keyof typeof $;
}

const HOTEL_TROPHIES: TrophyDef[] = [
  { flagKey: "flag_counter_mission2_passed", expectedValue: 1, targetKey: "moneybag1", model: moneybag, pos: vec3(228.934, -1269.593, 20.228) },
  { flagKey: "flag_phil_mission2_passed", expectedValue: 1, targetKey: "boomshine1", model: boomshine, pos: vec3(228.934, -1269.593, 20.228) },
  { flagKey: "flag_bankjob_mission4_passed", expectedValue: 1, targetKey: "hockeymask1", model: mask, pos: vec3(228.934, -1269.593, 20.228) },
  { flagKey: "flag_baron_mission5_passed", expectedValue: 1, targetKey: "coketotem1", model: coke_voodoo, pos: vec3(228.934, -1269.593, 20.228) },
  { flagKey: "flag_bankjob_mission2_passed", expectedValue: 1, targetKey: "shootingtrophy", model: trophy1, pos: vec3(228.934, -1269.593, 20.228) },
  { flagKey: "flag_lawyer_mission1_passed", expectedValue: 1, targetKey: "suitbag1", model: sutibag, pos: vec3(228.934, -1269.593, 20.228) },
  { flagKey: "flag_porn_mission4_passed", expectedValue: 1, targetKey: "pornoposter1", model: pornposters, pos: vec3(228.934, -1269.593, 20.228) },
];

const MANSION_TROPHIES: TrophyDef[] = [
  { flagKey: "flag_protect_mission1_passed", expectedValue: 0, targetKey: "initial_painting", model: frame1, pos: vec3(-378.394, -583.35, 27.078) },
  { flagKey: "flag_protect_mission1_passed", expectedValue: 1, targetKey: "new_painting", model: frame1damaged, pos: vec3(-378.374, -583.35, 27.078) },
  { flagKey: "earned_free_flame_thrower", expectedValue: 1, targetKey: "flamer", model: flame_tins, pos: vec3(-373.306, -593.374, 25.369) },
  { flagKey: "flag_sergio_mission2_passed", expectedValue: 1, targetKey: "helibox", model: heli_box, pos: vec3(-401.955, -566.672, 19.234) },
  { flagKey: "flag_pizza_mission_passed", expectedValue: 1, targetKey: "pizzbox", model: pizza_box1, pos: vec3(-406.211, -559.996, 18.654) },
  { flagKey: "flag_porn_mission4_passed", expectedValue: 1, targetKey: "pizzmess1", model: pizza_mess, pos: vec3(-383.088, -556.169, 18.95) },
  { flagKey: "flag_porn_mission4_passed", expectedValue: 1, targetKey: "pizzmess2", model: pizza_mess2, pos: vec3(-385.024, -570.197, 21.58) },
  { flagKey: "flag_porn_mission4_passed", expectedValue: 1, targetKey: "rubbish1", model: man_rubbish03, pos: vec3(-379.201, -568.813, 20.695) },
  { flagKey: "flag_porn_mission4_passed", expectedValue: 1, targetKey: "gash_bag1", model: gash_bags1, pos: vec3(-408.239, -563.1, 19.054) },
  { flagKey: "flag_porn_mission4_passed", expectedValue: 1, targetKey: "gash_bag2", model: gashbags2, pos: vec3(-383.019, -596.235, 25.037) },
  { flagKey: "flag_porn_mission3_passed", expectedValue: 1, targetKey: "photos", model: poloroids, pos: vec3(-374.306, -593.35, 26.475) },
  { flagKey: "flag_bankjob_mission4_passed", expectedValue: 1, targetKey: "gundocs", model: gun_docs, pos: vec3(-381.008, -594.382, 25.389) },
  { flagKey: "flag_sergio_mission3_passed", expectedValue: 1, targetKey: "shovel1", model: shovel, pos: vec3(-375.566, -555.54, 19.15) },
];

const CLOTHES_ENTRIES: ClothesEntry[] = [
  { tick: 2, createdFlagKey: "mansion_clothes_created", pickupKey: "mansion_clothes", outfit: "player", cost: 50 },
  { tick: 2, createdFlagKey: null, pickupKey: "starting_tracksuit", outfit: "play11", cost: 50 },
  { tick: 2, createdFlagKey: "created_final_shirt", pickupKey: "final_clothes", outfit: "play12", cost: 120 },
  { tick: 2, createdFlagKey: "safehouse_created2", pickupKey: "safehouse_clothes2", outfit: "player", cost: 50 },
  { tick: 3, createdFlagKey: "hotel_clothes_created", pickupKey: "clothes_pickup1", outfit: "player", cost: 50 },
  { tick: 3, createdFlagKey: "clothes2_created", pickupKey: "clothes_pickup2", outfit: "player2", cost: 100 },
  { tick: 3, createdFlagKey: "clothes3_created", pickupKey: "clothes_pickup3", outfit: "player3", cost: 80 },
  { tick: 3, createdFlagKey: "clothes4_created", pickupKey: "clothes_pickup4", outfit: "player4", cost: 40 },
  { tick: 3, createdFlagKey: "clothes5_created", pickupKey: "clothes_pickup5", outfit: "player5", cost: 70 },
  { tick: 3, createdFlagKey: "clothes6_created", pickupKey: "clothes_pickup6", outfit: "player6", cost: 90 },
  { tick: 4, createdFlagKey: "clothes7_created", pickupKey: "clothes_pickup7", outfit: "player8", cost: 120 },
  { tick: 4, createdFlagKey: "clothes8_created", pickupKey: "clothes_pickup8", outfit: "player9", cost: 30 },
  { tick: 4, createdFlagKey: "clothes9_created", pickupKey: "clothes_pickup9", outfit: "play10", cost: 100 },
  { tick: 4, createdFlagKey: "clothes13_created", pickupKey: "clothes_pickup13", outfit: "player7", cost: 120 },
];

const BONUS_LOCATIONS: BonusLocation[] = [
  {
    tick: 5,
    zone: "STARI",
    createdFlagKey: "bonus_weapons_created1",
    canSpawn: () => $.flag_baron_mission5_passed === 1,
    entries: [
      { flagKey: "earned_free_body_armour", targetKey: "bonus_armour1", model: bodyarmour, ammo: null, pos: vec3(-314.7, -551.2, 10.3) },
      { flagKey: "earned_free_chainsaw", targetKey: "bonus_gun1", model: chnsaw, ammo: null, pos: vec3(-310.7, -551.2, 10.3) },
      { flagKey: "earned_free_python", targetKey: "bonus_gun2", model: python, ammo: 24, pos: vec3(-306.7, -551.2, 10.3) },
      { flagKey: "earned_free_flame_thrower", targetKey: "bonus_gun3", model: flame, ammo: 60, pos: vec3(-302.7, -551.2, 10.3) },
      { flagKey: "earned_free_laserscope", targetKey: "bonus_gun4", model: laser, ammo: 28, pos: vec3(-298.7, -551.2, 10.3) },
      { flagKey: "earned_free_minigun", targetKey: "bonus_gun5", model: minigun, ammo: 500, pos: vec3(-294.7, -551.2, 10.3) },
      { flagKey: "earned_free_rocket", targetKey: "bonus_gun6", model: rocketla, ammo: 8, pos: vec3(-290.7, -551.2, 10.3) },
    ],
  },
  {
    tick: 6,
    zone: "BEACH1",
    createdFlagKey: "bonus_weapons_created2",
    canSpawn: () => $.flag_player_in_hotel === 1,
    entries: [
      { flagKey: "earned_free_body_armour", targetKey: "bonus_armour1", model: bodyarmour, ammo: null, pos: vec3(214.2, -1275.7, 19.2) },
      { flagKey: "earned_free_chainsaw", targetKey: "bonus_gun1", model: chnsaw, ammo: null, pos: vec3(210.2, -1274.7, 19.2) },
      { flagKey: "earned_free_python", targetKey: "bonus_gun2", model: python, ammo: 24, pos: vec3(206.2, -1273.7, 19.2) },
      { flagKey: "earned_free_flame_thrower", targetKey: "bonus_gun3", model: flame, ammo: 60, pos: vec3(224.2, -1273.1, 19.2) },
      { flagKey: "earned_free_laserscope", targetKey: "bonus_gun4", model: laser, ammo: 28, pos: vec3(228.2, -1279.2, 19.2) },
      { flagKey: "earned_free_minigun", targetKey: "bonus_gun5", model: minigun, ammo: 500, pos: vec3(226.0, -1268.6, 20.1) },
      { flagKey: "earned_free_rocket", targetKey: "bonus_gun6", model: rocketla, ammo: 8, pos: vec3(231.7, -1264.4, 20.1) },
    ],
  },
  {
    tick: 7,
    zone: "DTOWN",
    createdFlagKey: "bonus_weapons_created3",
    canSpawn: () => $.hyman_condo_bought === 1,
    entries: [
      { flagKey: "earned_free_body_armour", targetKey: "bonus_armour1", model: bodyarmour, ammo: null, pos: vec3(-813.1, 1344.7, 66.4) },
      { flagKey: "earned_free_chainsaw", targetKey: "bonus_gun1", model: chnsaw, ammo: null, pos: vec3(-817.1, 1344.7, 66.4) },
      { flagKey: "earned_free_python", targetKey: "bonus_gun2", model: python, ammo: 24, pos: vec3(-821.1, 1344.7, 66.4) },
      { flagKey: "earned_free_flame_thrower", targetKey: "bonus_gun3", model: flame, ammo: 60, pos: vec3(-825.1, 1344.7, 66.4) },
      { flagKey: "earned_free_laserscope", targetKey: "bonus_gun4", model: laser, ammo: 28, pos: vec3(-830.1, 1344.7, 66.4) },
      { flagKey: "earned_free_minigun", targetKey: "bonus_gun5", model: minigun, ammo: 500, pos: vec3(-833.1, 1344.7, 66.4) },
      { flagKey: "earned_free_rocket", targetKey: "bonus_gun6", model: rocketla, ammo: 8, pos: vec3(-839.0, 1351.6, 66.4) },
    ],
  },
];

const VCN_AND_OFFICE_LIFTS: LiftWarp[] = [
  { trigger: vec3(-557.1, 782.1, 21.8), dest: vec3(-556.1, 787.8, 96.5), heading: 100.5 },
  { trigger: vec3(-551.8, 787.4, 97.5), dest: vec3(-562.1, 782.0, 21.8), heading: 100.5 },
];

const HELIPAD_LIFTS: LiftWarp[] = [
  { trigger: vec3(-410.5, 1120.9, 10.1), dest: vec3(-446.9, 1128.3, 55.6), heading: 282.0 },
  { trigger: vec3(-451.1, 1128.1, 55.6), dest: vec3(-410.5, 1117.7, 10.0), heading: 179.6 },
];

const HYMAN_CONDO_LIFTS: LiftWarp[] = [
  { trigger: vec3(-830.9, 1312.4, 10.5), dest: vec3(-815.0, 1353.9, 65.4), heading: 87.2 },
  { trigger: vec3(-811.7, 1354.2, 66.4), dest: vec3(-829.6, 1308.8, 10.5), heading: 200.0 },
];

const PACKAGE_REWARD_TIERS: PackageRewardTier[] = [
  { count: 10, helpKey: "PICK1", flagKey: "earned_free_body_armour" },
  { count: 20, helpKey: "PICK3", flagKey: "earned_free_chainsaw" },
  { count: 30, helpKey: "PICK2", flagKey: "earned_free_python" },
  { count: 40, helpKey: "PICK4", flagKey: "earned_free_flame_thrower" },
  { count: 50, helpKey: "PICK5", flagKey: "earned_free_laserscope" },
  { count: 60, helpKey: "PICK6", flagKey: "earned_free_minigun" },
  { count: 70, helpKey: "PICK7", flagKey: "earned_free_rocket" },
  { count: 80, helpKey: "PICK8", carGenKey: "gen_car148" },
  { count: 90, helpKey: "PICK9", carGenKey: "gen_car149" },
];

function updateTrophySet(active: boolean, createdFlagKey: keyof typeof $, defs: TrophyDef[], extraSpawn?: () => void, extraCleanup?: () => void): void {
  const store: Record<string, any> = $;
  let i: number, def: TrophyDef;

  if (active) {
    if (store[createdFlagKey] === 0) {
      for (i = 0; i < defs.length; i++) {
        def = defs[i];
        if (store[def.flagKey] === def.expectedValue) {
          store[def.targetKey] = ScriptObject.CreateNoOffset(def.model, def.pos.x, def.pos.y, def.pos.z);
        }
      }
      if (extraSpawn) extraSpawn();
      store[createdFlagKey] = 1;
    }
  } else if (store[createdFlagKey] === 1) {
    for (i = 0; i < defs.length; i++) {
      store[defs[i].targetKey].delete();
    }
    if (extraCleanup) extraCleanup();
    store[createdFlagKey] = 0;
  }
}

function spawnMansionArenaTrophy(): void {
  if ($.mm_mission_passed_once === 1 && $.flag_kickstart_passed_1stime === 1 && $.done_ovalring_progress === 1) {
    $.trophys = ScriptObject.CreateNoOffset(trophies, -408.907, -560.001, 20.23);
  }
}

function cleanupMansionArenaTrophy(): void {
  $.trophys.delete();
}

async function beginClothesChange(): Promise<void> {
  $.flag_cell_nation = 1;
  if ($.player1.isPlaying()) {
    Camera.SetFadingColor(0, 0, 1);
    await fadeOut(500);
  } else {
    $.flag_cell_nation = 0;
  }

  if ($.player1.isPlaying()) {
    Game.SetEveryoneIgnorePlayer($.player1, true);
    $.player1.setControl(false);
  } else {
    $.flag_cell_nation = 0;
  }
}

function finishClothesChange(): void {
  if ($.player1.isPlaying()) {
    Streaming.LoadAllModelsNow();
    if ($.player1.isPlaying()) {
      $.scplayer.dress();
    }
    Game.SetEveryoneIgnorePlayer($.player1, false);
    if (!$.player1.isWantedLevelGreater(2)) {
      $.player1.clearWantedLevel();
    }
    $.player1.setControl(true);
    $.flag_cell_nation = 0;
    Camera.DoFade(500, 1);
    if ($.clothes_help_flag === 0) {
      Text.PrintHelp("CLT_HL2");
      $.clothes_help_flag = 1;
    } else {
      Text.PrintHelp("CLOHELP");
    }
  } else {
    $.flag_cell_nation = 0;
  }
}

async function processClothesTick(tick: 2 | 3 | 4): Promise<void> {
  const store: Record<string, any> = $;
  let i: number, entry: ClothesEntry;

  if ($.flag_cell_nation !== 0) return;

  for (i = 0; i < CLOTHES_ENTRIES.length; i++) {
    entry = CLOTHES_ENTRIES[i];
    if (entry.tick !== tick) continue;
    if (entry.createdFlagKey !== null && store[entry.createdFlagKey] !== 1) continue;
    if (!store[entry.pickupKey].hasBeenCollected()) continue;

    await beginClothesChange();
    if ($.player1.isPlaying()) {
      $.scplayer.undress(entry.outfit);
      Stat.AddMoneySpentOnClothes(entry.cost);
    }
    finishClothesChange();
  }
}

function removeBonusPickups(): void {
  $.bonus_armour1.remove();
  $.bonus_gun1.remove();
  $.bonus_gun2.remove();
  $.bonus_gun3.remove();
  $.bonus_gun4.remove();
  $.bonus_gun5.remove();
  $.bonus_gun6.remove();
}

function processBonusWeapons(loc: BonusLocation): void {
  const store: Record<string, any> = $;
  let i: number, entry: BonusWeaponEntry;

  if (!$.player1.isPlaying()) return;
  if (loc.tick === 5 && !loc.canSpawn()) return;

  if ($.player1.isInZone(loc.zone)) {
    if ((loc.tick === 5 || loc.canSpawn()) && store[loc.createdFlagKey] === 0) {
      for (i = 0; i < loc.entries.length; i++) {
        entry = loc.entries[i];
        if (store[entry.flagKey] !== 1) continue;
        if (entry.ammo === null) {
          store[entry.targetKey] = Pickup.Create(entry.model, PickupType.OnStreetSlow, entry.pos.x, entry.pos.y, entry.pos.z);
        } else {
          store[entry.targetKey] = Pickup.CreateWithAmmo(entry.model, PickupType.OnStreetSlow, entry.ammo, entry.pos.x, entry.pos.y, entry.pos.z);
        }
      }
      store[loc.createdFlagKey] = 1;
    }
  } else if (store[loc.createdFlagKey] === 1) {
    removeBonusPickups();
    store[loc.createdFlagKey] = 0;
  }
}

async function tryLiftWarps(warps: LiftWarp[]): Promise<void> {
  let i: number, warp: LiftWarp;

  if (!$.player1.isOnAnyBike() && !$.player1.isOnFoot()) return;

  for (i = 0; i < warps.length; i++) {
    warp = warps[i];
    if ($.player1.locateAnyMeans3D(warp.trigger.x, warp.trigger.y, warp.trigger.z, 2.5, 2.5, 2.5, false)) {
      Camera.SetFadingColor(0, 0, 1);
      await fadeOut(500);
      if ($.player1.isPlaying()) {
        $.player1.setCoordinates(warp.dest.x, warp.dest.y, warp.dest.z);
        $.player1.setHeading(warp.heading);
        Camera.SetInFrontOfPlayer();
      }
      Camera.DoFade(500, 1);
    }
  }
}

async function notifyOutfitDelivered(delayMs: number, gxtKey: string, secondDelayMs?: number, secondGxtKey?: string): Promise<void> {
  await asyncWait(delayMs);
  Text.PrintHelp(gxtKey);
  if (secondDelayMs !== undefined && secondGxtKey !== undefined) {
    await asyncWait(secondDelayMs);
    Text.PrintHelp(secondGxtKey);
  }
}

export async function cloth1(): Promise<void> {
  await notifyOutfitDelivered(5000, "CLOTH2", 10000, "CLOTH1");
}

export async function cloth2(): Promise<void> {
  await notifyOutfitDelivered(5000, "HELP25", 10000, "CLOTH3");
}

export async function cloth3(): Promise<void> {
  await notifyOutfitDelivered(5000, "CLOTH4");
}

export async function cloth4(): Promise<void> {
  await notifyOutfitDelivered(5000, "CLOTH5");
}

export async function cloth5(): Promise<void> {
  await notifyOutfitDelivered(5000, "CLOTH6");
}

export async function cloth6(): Promise<void> {
  await notifyOutfitDelivered(5000, "CLOTH7");
}

export async function cloth7(): Promise<void> {
  await notifyOutfitDelivered(20000, "CLOTH8");
}

export async function cloth8(): Promise<void> {
  await notifyOutfitDelivered(5000, "CLOTH9");
}

export async function cloth9(): Promise<void> {
  await notifyOutfitDelivered(5000, "CLOTH10");
}

async function checkPackages(): Promise<void> {
  const store: Record<string, any> = $;
  let i: number, tier: PackageRewardTier;

  await asyncWait(500);
  $.number_of_packages_collected = Game.GetCollectablesCollected();

  for (i = 0; i < PACKAGE_REWARD_TIERS.length; i++) {
    tier = PACKAGE_REWARD_TIERS[i];
    while ($.number_of_packages_collected < tier.count) {
      await asyncWait(500);
      $.number_of_packages_collected = Game.GetCollectablesCollected();
    }
    Stat.PlayerMadeProgress(1);
    Text.PrintHelp(tier.helpKey);
    if (tier.flagKey) store[tier.flagKey] = 1;
    if (tier.carGenKey) store[tier.carGenKey].switch(101);
  }

  while ($.number_of_packages_collected < 100) {
    await asyncWait(500);
    $.number_of_packages_collected = Game.GetCollectablesCollected();
  }

  await asyncWait(5000);
  Stat.PlayerMadeProgress(1);
  if ($.hunter_created === 0) {
    Text.PrintHelp("PICK10");
    $.gen_car150.switch(101);
    $.hunter_created = 1;
  } else {
    Text.PrintHelp("APACHE");
    $.south_beach_hunter.switch(101);
  }
}

async function runPickupsLoop(): Promise<void> {
  while (true) {
    await asyncWait(0);
    $.shit_counter++;

    if ($.shit_counter === 1 && $.player1.isPlaying()) {
      updateTrophySet($.flag_player_in_hotel === 1, "trophy_created", HOTEL_TROPHIES);
      updateTrophySet(
        $.flag_player_in_mansion === 1,
        "crap_created",
        MANSION_TROPHIES,
        spawnMansionArenaTrophy,
        cleanupMansionArenaTrophy
      );
    }

    if ($.shit_counter === 2 || $.shit_counter === 3 || $.shit_counter === 4) {
      await processClothesTick($.shit_counter);
    }

    if ($.shit_counter === 5) processBonusWeapons(BONUS_LOCATIONS[0]);
    if ($.shit_counter === 6) processBonusWeapons(BONUS_LOCATIONS[1]);
    if ($.shit_counter === 7) processBonusWeapons(BONUS_LOCATIONS[2]);

    if ($.shit_counter === 8 && $.player1.isPlaying() && $.player1.isInZone("DTOWN")) {
      if ($.flag_porn_mission4_passed === 1) {
        await tryLiftWarps(VCN_AND_OFFICE_LIFTS);
      }
      if ($.player1.isPlaying() && $.player1.isInZone("DTOWN")) {
        await tryLiftWarps(HELIPAD_LIFTS);
      }
    }

    if ($.shit_counter === 9 && $.player1.isPlaying() && $.hyman_condo_bought === 1 && $.player1.isInZone("DTOWN")) {
      await tryLiftWarps(HYMAN_CONDO_LIFTS);
    }

    if ($.shit_counter > 9) {
      $.shit_counter = 0;
    }
  }
}

/** Start the hidden package watcher, safehouse trophies, clothes pickups, and building lift warps. */
export async function startPickups(): Promise<void> {
  await asyncWait(100);
  void checkPackages();
  return await runPickupsLoop();
}
