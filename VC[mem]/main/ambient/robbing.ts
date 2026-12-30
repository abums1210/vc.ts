import { PedStat, PedType, ScriptSound, WaitState, WeaponType } from "../../../.config/vc.enums.mts";
import { type Vec3, loadSpecialChars, unloadSpecialChars, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

interface RobbableShop {
  slot: 1 | 2 | 3;
  locatePos: Vec3;
  locateRadius: Vec3;
  clerkPos: Vec3;
  clerkHeading: number | null;
  threatArea?: { min: Vec3; max: Vec3 };
  statFlagKey: keyof typeof $;
}

interface ShopZoneGroup {
  zone: string | null;
  requireMall: number | null;
  shops: RobbableShop[];
}

const SHOP_ZONES: ShopZoneGroup[] = [
  {
    zone: "BEACH3",
    requireMall: 0,
    shops: [
      {
        slot: 1,
        locatePos: vec3(449.7, 781.5, 12.2),
        locateRadius: vec3(30.0, 30.0, 30.0),
        clerkPos: vec3(450.0, 782.5, 12.2),
        clerkHeading: null,
        threatArea: { min: vec3(472.7, 800.4, 11.5), max: vec3(438.1, 779.0, 17.0) },
        statFlagKey: "robbed_shop_7",
      },
      {
        slot: 2,
        locatePos: vec3(383.2, 759.7, 11.0),
        locateRadius: vec3(30.0, 30.0, 30.0),
        clerkPos: vec3(383.2, 759.7, 11.0),
        clerkHeading: 180.0,
        statFlagKey: "robbed_shop_6",
      },
      {
        slot: 3,
        locatePos: vec3(379.9, 210.2, 10.6),
        locateRadius: vec3(30.0, 30.0, 30.0),
        clerkPos: vec3(379.9, 210.2, 10.6),
        clerkHeading: 280.0,
        statFlagKey: "robbed_shop_5",
      },
    ],
  },
  {
    zone: "HAITI",
    requireMall: null,
    shops: [
      {
        slot: 1,
        locatePos: vec3(-846.6, -72.6, 10.8),
        locateRadius: vec3(30.0, 30.0, 30.0),
        clerkPos: vec3(-846.6, -72.6, 10.8),
        clerkHeading: 166.0,
        statFlagKey: "robbed_shop_4",
      },
    ],
  },
  {
    zone: "DTOWN",
    requireMall: null,
    shops: [
      {
        slot: 1,
        locatePos: vec3(-830.4, 741.9, 10.6),
        locateRadius: vec3(30.0, 30.0, 30.0),
        clerkPos: vec3(-830.4, 741.9, 10.6),
        clerkHeading: 90.0,
        statFlagKey: "robbed_shop_3",
      },
      {
        slot: 2,
        locatePos: vec3(-854.3, 850.0, 10.6),
        locateRadius: vec3(30.0, 30.0, 30.0),
        clerkPos: vec3(-854.3, 850.0, 10.6),
        clerkHeading: 110.0,
        statFlagKey: "robbed_shop_2",
      },
    ],
  },
  {
    zone: "HAVANA",
    requireMall: null,
    shops: [
      {
        slot: 1,
        locatePos: vec3(-859.2, -632.7, 10.6),
        locateRadius: vec3(30.0, 30.0, 30.0),
        clerkPos: vec3(-858.8, -632.66, 10.6),
        clerkHeading: 193.0,
        statFlagKey: "robbed_shop_1",
      },
      {
        slot: 2,
        locatePos: vec3(-1167.1, -615.8, 11.0),
        locateRadius: vec3(30.0, 30.0, 30.0),
        clerkPos: vec3(-1167.1, -615.8, 11.0),
        clerkHeading: 90.0,
        statFlagKey: "robbed_shop_11",
      },
      {
        slot: 3,
        locatePos: vec3(-1192.2, -323.7, 11.1),
        locateRadius: vec3(30.0, 30.0, 30.0),
        clerkPos: vec3(-1192.2, -323.7, 11.1),
        clerkHeading: 90.0,
        statFlagKey: "robbed_shop_12",
      },
    ],
  },
  {
    zone: null,
    requireMall: 1,
    shops: [
      {
        slot: 1,
        locatePos: vec3(352.7, 1111.3, 24.5),
        locateRadius: vec3(30.0, 30.0, 15.0),
        clerkPos: vec3(352.7, 1111.3, 24.5),
        clerkHeading: 290.0,
        statFlagKey: "robbed_shop_8",
      },
      {
        slot: 2,
        locatePos: vec3(423.5, 1039.4, 18.1),
        locateRadius: vec3(30.0, 30.0, 15.0),
        clerkPos: vec3(423.5, 1039.4, 18.1),
        clerkHeading: 136.0,
        statFlagKey: "robbed_shop_9",
      },
      {
        slot: 3,
        locatePos: vec3(468.7, 1206.6, 19.0),
        locateRadius: vec3(30.0, 30.0, 15.0),
        clerkPos: vec3(468.7, 1206.6, 19.0),
        clerkHeading: 90.0,
        statFlagKey: "robbed_shop_10",
      },
    ],
  },
];

function getSlotCreated(slot: 1 | 2 | 3): number {
  if (slot === 1) return $.create_shop_keeper1;
  if (slot === 2) return $.create_shop_keeper2;
  return $.create_shop_keeper3;
}

function setSlotCreated(slot: 1 | 2 | 3, value: number): void {
  if (slot === 1) $.create_shop_keeper1 = value;
  else if (slot === 2) $.create_shop_keeper2 = value;
  else $.create_shop_keeper3 = value;
}

function getSlotTimeDiff(slot: 1 | 2 | 3): number {
  if (slot === 1) return $.time_difference3;
  if (slot === 2) return $.time_difference4;
  return $.time_difference5;
}

function updateSlotTimeDiff(slot: 1 | 2 | 3): number {
  let diff: number;
  if (slot === 1) {
    diff = $.current_time - $.time_since_murdering_shopkeeper3;
    $.time_difference3 = diff;
    return diff;
  }
  if (slot === 2) {
    diff = $.current_time - $.time_since_murdering_shopkeeper4;
    $.time_difference4 = diff;
    return diff;
  }
  diff = $.current_time - $.time_since_murdering_shopkeeper5;
  $.time_difference5 = diff;
  return diff;
}

async function loadShopKeeper(): Promise<void> {
  await loadSpecialChars([[16, "s_keep"]]);
  $.current_time = Clock.GetGameTimer();
  $.shop_bloke1.delete();
}

function setupShopKeeper(): void {
  $.shop_bloke1.setPersonality(PedStat.ToughGuy);
  $.shop_bloke1.clearThreatSearch();
  $.shop_bloke1.setStayInSamePlace(true);
  if ($.player1.isPlaying()) {
    $.shop_bloke1.lookAtPlayerAlways($.player1);
  }
}

function awardRobberyProgress(shop: RobbableShop): void {
  const store: Record<string, any> = $;
  if (store[shop.statFlagKey] === 0) {
    Stat.AddStoresKnockedOff(1);
    $.robbed_every_shop++;
    store[shop.statFlagKey] = 1;
  }
}

function duckShopRobbing(): void {
  let coords: Vec3;
  if ($.shop_bloke_hide === 0) {
    if ($.player1.isShooting() || $.shop_bloke1.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      $.shop_bloke_hide = 1;
    }
  } else if (!Char.IsDead($.shop_bloke1)) {
    $.shop_bloke1.setWaitState(WaitState.False, 0);
    $.shop_bloke1.setCrouch(true, 9999999);
    if ($.shop_alarm_played === 0) {
      coords = $.shop_bloke1.getCoordinates();
      $.shop_blokex = coords.x;
      $.shop_blokey = coords.y;
      $.shop_blokez = coords.z;
      $.shop_alarm = Sound.AddContinuous($.shop_blokex, $.shop_blokey, $.shop_blokez, ScriptSound.SoundBankAlarmLoop);
      $.player1.alterWantedLevelNoDrop(2);
      $.shop_alarm_played = 1;
    }
  }
}

function handleClerkThreatened(shop: RobbableShop): void {
  let offset: Vec3;
  if (Char.IsDead($.shop_bloke1)) return;

  if ($.player1.isTargetingChar($.shop_bloke1)) {
    if ($.shop_bloke_hide === 0) {
      $.shop_bloke1.stopLooking();
      if (!Char.IsDead($.shop_bloke1)) {
        $.shop_bloke1.setCrouch(false, 9999999);
        $.shop_bloke1.setWaitState(WaitState.False, 0);
        $.shop_bloke1.setWaitState(WaitState.PlayanimHandsUp, 9999999);
        offset = $.shop_bloke1.getOffsetInWorldCoords(0.0, 1.2, 0.0);
        $.shop_blokex = offset.x;
        $.shop_blokey = offset.y;
        $.shop_blokez = offset.z;
      }
      TIMERA = 0;
      $.shop_bloke_hide = 1;
    } else if ($.shop_alarm_played === 0) {
      if (TIMERA > 2000 && TIMERA < 6000 && $.robbed_money1_created === 0) {
        $.shop_blokez += 0.15;
        $.robbed_money1 = Pickup.CreateMoney($.shop_blokex, $.shop_blokey, $.shop_blokez, 50);
        Sound.AddOneOffSound($.shop_blokex, $.shop_blokey, $.shop_blokez, ScriptSound.SoundAmmunationBuyWeapon);
        awardRobberyProgress(shop);
        $.robbed_money1_created = 1;
      }
      if (TIMERA > 6000 && TIMERA < 10000 && $.robbed_money2_created === 0) {
        $.shop_blokey += 0.1;
        $.shop_blokex += 0.1;
        $.robbed_money2 = Pickup.CreateMoney($.shop_blokex, $.shop_blokey, $.shop_blokez, 100);
        Sound.AddOneOffSound($.shop_blokex, $.shop_blokey, $.shop_blokez, ScriptSound.SoundAmmunationBuyWeapon);
        $.player1.alterWantedLevelNoDrop(1);
        $.robbed_money2_created = 1;
      }
      if (TIMERA > 10000 && TIMERA < 14000 && $.robbed_money3_created === 0) {
        $.shop_blokey += 0.1;
        $.robbed_money3 = Pickup.CreateMoney($.shop_blokex, $.shop_blokey, $.shop_blokez, 250);
        Sound.AddOneOffSound($.shop_blokex, $.shop_blokey, $.shop_blokez, ScriptSound.SoundAmmunationBuyWeapon);
        $.player1.alterWantedLevelNoDrop(2);
        $.robbed_money3_created = 1;
      }
      if (TIMERA > 14000 && TIMERA < 20000 && $.robbed_money4_created === 0) {
        $.shop_blokey += 0.1;
        $.shop_blokex += 0.1;
        $.robbed_money4 = Pickup.CreateMoney($.shop_blokex, $.shop_blokey, $.shop_blokez, 600);
        Sound.AddOneOffSound($.shop_blokex, $.shop_blokey, $.shop_blokez, ScriptSound.SoundAmmunationBuyWeapon);
        $.player1.alterWantedLevelNoDrop(3);
        $.robbed_money4_created = 1;
      }
    }

    if ($.player1.isShooting() || $.shop_bloke1.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      duckShopRobbing();
    }
  } else {
    duckShopRobbing();
  }
}

function cleanupShopRobbing(): void {
  if ($.create_shop_keeper1 === 1 && (Char.IsDead($.shop_bloke1) || $.shop_bloke_hide === 1)) {
    if ($.time_difference3 > 60000) $.time_since_murdering_shopkeeper3 = Clock.GetGameTimer();
  }
  if ($.create_shop_keeper2 === 1 && (Char.IsDead($.shop_bloke1) || $.shop_bloke_hide === 1)) {
    if ($.time_difference4 > 60000) $.time_since_murdering_shopkeeper4 = Clock.GetGameTimer();
  }
  if ($.create_shop_keeper3 === 1 && (Char.IsDead($.shop_bloke1) || $.shop_bloke_hide === 1)) {
    if ($.time_difference5 > 60000) $.time_since_murdering_shopkeeper5 = Clock.GetGameTimer();
  }

  $.create_shop_keeper1 = 0;
  $.create_shop_keeper2 = 0;
  $.create_shop_keeper3 = 0;
  $.shop_bloke_hide = 0;
  $.shop_alarm_played = 0;
  $.robbed_money1_created = 0;
  $.robbed_money2_created = 0;
  $.robbed_money3_created = 0;
  $.robbed_money4_created = 0;
  $.robbed_money1.remove();
  $.robbed_money2.remove();
  $.robbed_money3.remove();
  $.robbed_money4.remove();
  unloadSpecialChars(16);
  $.shop_bloke1.delete();
  $.shop_alarm.remove();

  if (!$.player1.isPlaying()) {
    $.time_since_murdering_shopkeeper3 = -60000;
    $.time_since_murdering_shopkeeper4 = -60000;
    $.time_since_murdering_shopkeeper5 = -60000;
  }
}

async function handleShopRobbery(shop: RobbableShop): Promise<void> {
  let timeDiff: number, inThreatRange: boolean;

  if ($.player1.locateAnyMeans3D(
    shop.locatePos.x, shop.locatePos.y, shop.locatePos.z,
    shop.locateRadius.x, shop.locateRadius.y, shop.locateRadius.z,
    false
  )) {
    if (getSlotCreated(shop.slot) === 0) {
      await loadShopKeeper();
      timeDiff = updateSlotTimeDiff(shop.slot);
      if (timeDiff > 60000) {
        $.shop_bloke1 = Char.Create(PedType.CivMale, SPECIAL16, shop.clerkPos.x, shop.clerkPos.y, shop.clerkPos.z);
        if (shop.clerkHeading !== null) {
          $.shop_bloke1.setHeading(shop.clerkHeading);
        }
        setupShopKeeper();
      }
      setSlotCreated(shop.slot, 1);
    } else if (getSlotTimeDiff(shop.slot) > 60000) {
      if (!Char.IsDead($.shop_bloke1)) {
        if (shop.threatArea) {
          inThreatRange = $.player1.isInArea3D(
            shop.threatArea.min.x, shop.threatArea.min.y, shop.threatArea.min.z,
            shop.threatArea.max.x, shop.threatArea.max.y, shop.threatArea.max.z,
            false
          );
        } else {
          inThreatRange = $.player1.locateAnyMeans3D(
            shop.locatePos.x, shop.locatePos.y, shop.locatePos.z,
            8.0, 8.0, 6.0, false
          );
        }
        if (inThreatRange) {
          handleClerkThreatened(shop);
        }
      } else {
        $.player1.alterWantedLevelNoDrop(1);
      }
    }
  } else if (getSlotCreated(shop.slot) === 1) {
    cleanupShopRobbing();
  }
}

async function runShopZoneLoop(group: ShopZoneGroup): Promise<void> {
  let i: number, zoneMatch: boolean, mallMatch: boolean;

  while (true) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) {
      cleanupShopRobbing();
      continue;
    }

    zoneMatch = group.zone === null || $.player1.isInZone(group.zone);
    mallMatch = group.requireMall === null || $.flag_player_in_mall === group.requireMall;
    if (!zoneMatch || !mallMatch) continue;

    for (i = 0; i < group.shops.length; i++) {
      if (i > 0 && !$.player1.isPlaying()) break;
      await handleShopRobbery(group.shops[i]);
    }
  }
}

/** Initialize and run all 12 robbable store loops across 5 map zones. */
export async function startRobbing(): Promise<void> {
  let i: number;

  $.time_since_murdering_shopkeeper3 = -60000;
  $.time_since_murdering_shopkeeper4 = -60000;
  $.time_since_murdering_shopkeeper5 = -60000;
  $.create_shop_keeper1 = 0;
  $.shop_bloke_hide = 0;
  $.shop_alarm_played = 0;
  $.robbed_money1_created = 0;
  $.robbed_money2_created = 0;
  $.robbed_money3_created = 0;
  $.robbed_money4_created = 0;
  $.robbed_shop_1 = 0;
  $.robbed_shop_2 = 0;
  $.robbed_shop_3 = 0;
  $.robbed_shop_4 = 0;
  $.robbed_shop_5 = 0;
  $.robbed_shop_6 = 0;
  $.robbed_shop_7 = 0;
  $.robbed_shop_8 = 0;
  $.robbed_shop_9 = 0;
  $.robbed_shop_10 = 0;
  $.robbed_shop_11 = 0;
  $.robbed_shop_12 = 0;
  $.robbed_every_shop = 0;

  for (i = 0; i < SHOP_ZONES.length; i++) {
    runShopZoneLoop(SHOP_ZONES[i]);
  }
}
