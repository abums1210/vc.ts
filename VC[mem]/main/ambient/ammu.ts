import { Button, PadId, PedStat, PedType, ScriptSound, SwitchType, WaitState, WeaponSlot, WeaponType } from "../../../.config/vc.enums.mts";
import { type Vec3, loadSpecialChars, restoreCameraBehindPlayer, unloadSpecialChars, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

interface DisplayProp {
  targetKey: keyof typeof $;
  model: number;
  pos: Vec3;
  heading?: number;
  rotation?: Vec3;
}

interface AmmuItem {
  gxtKey: string;
  cost: number;
  camPos: Vec3;
  lookAt: Vec3;
  stockFlagKey?: keyof typeof $;
  isArmour?: boolean;
  weaponType?: WeaponType;
  ammo?: number;
  slot?: WeaponSlot;
  conflictWeapons?: WeaponType[];
  equipOnBuy?: boolean;
}

interface AmmuShopDef {
  zone: string | null;
  requireMall?: number;
  areaBounds?: [Vec3, Vec3];
  shopPos: () => Vec3;
  clerkPos: Vec3;
  clerkHeading?: number;
  clerkWeaponModel: number;
  clerkWeaponType: WeaponType;
  threatMin: Vec3;
  threatMax: Vec3;
  checkBank2Flag?: boolean;
  displayProps: DisplayProp[];
  items: AmmuItem[];
}

interface HardwareItem {
  gxtKey: string;
  cost: number;
  camPos: Vec3;
  lookAt: Vec3;
  weaponType: WeaponType;
  stockFlagKey?: keyof typeof $;
}

interface HardwareShopDef {
  zone: string | null;
  requireMall?: number;
  areaBounds?: [Vec3, Vec3];
  locateRadius?: Vec3;
  shopPos: () => Vec3;
  markerSphere: boolean;
  clerkPos: Vec3;
  clerkHeading: number;
  threatMin: Vec3;
  threatMax: Vec3;
  statFlagKey: keyof typeof $;
  displayProps: DisplayProp[];
  items: HardwareItem[];
}

const AMMU_SHOPS: AmmuShopDef[] = [
  // Ocean Beach Ammu-Nation
  {
    zone: "BEACH1",
    shopPos: () => vec3($.ammu1x, $.ammu1y, $.ammu1z),
    clerkPos: vec3(-62.5, -1485.1, 9.6),
    clerkWeaponModel: ingramsl,
    clerkWeaponType: WeaponType.SilencedIngram,
    threatMin: vec3(-57.7, -1468.8, 13.4),
    threatMax: vec3(-69.1, -1487.2, 9.0),
    displayProps: [
      { targetKey: "ammu_gun1", model: colt45, pos: vec3(-60.793, -1488.141, 12.24), rotation: vec3(0.0, 8.0, 0.0) },
      { targetKey: "ammu_gun2", model: ingramsl, pos: vec3(-62.293, -1488.241, 12.223), rotation: vec3(0.0, 2.0, 0.0) },
      { targetKey: "ammu_gun3", model: chromegun, pos: vec3(-63.993, -1488.241, 12.24), rotation: vec3(0.0, 7.0, 0.0) },
      { targetKey: "ammu_gun4", model: ruger, pos: vec3(-65.393, -1488.221, 12.18) },
      { targetKey: "ammu_gun5", model: bodyarmour, pos: vec3(-66.629, -1488.0, 12.113) },
    ],
    items: [
      {
        gxtKey: "PISTOL", cost: 100,
        camPos: vec3(-60.508, -1486.245, 12.428), lookAt: vec3(-60.593, -1487.241, 12.433),
        weaponType: WeaponType.Pistol, ammo: 68, slot: WeaponSlot.Slot4,
        conflictWeapons: [WeaponType.Python], equipOnBuy: true,
      },
      {
        gxtKey: "INGRAM", cost: 300,
        camPos: vec3(-62.008, -1486.245, 12.428), lookAt: vec3(-62.093, -1487.241, 12.433),
        weaponType: WeaponType.SilencedIngram, ammo: 120, slot: WeaponSlot.Slot6,
        conflictWeapons: [WeaponType.Mp5, WeaponType.Uzi, WeaponType.Tec9], equipOnBuy: true,
      },
      {
        gxtKey: "SHOTGN1", cost: 500, stockFlagKey: "shotgun_in_stock",
        camPos: vec3(-63.508, -1486.245, 12.428), lookAt: vec3(-63.593, -1487.241, 12.433),
        weaponType: WeaponType.Shotgun, ammo: 32, slot: WeaponSlot.Slot5,
        conflictWeapons: [WeaponType.Spas12, WeaponType.Stubby], equipOnBuy: true,
      },
      {
        gxtKey: "RUGER", cost: 1000, stockFlagKey: "ruger_in_stock",
        camPos: vec3(-65.008, -1486.245, 12.428), lookAt: vec3(-65.093, -1487.241, 12.433),
        weaponType: WeaponType.Ruger, ammo: 150, slot: WeaponSlot.Slot7,
        conflictWeapons: [WeaponType.M4], equipOnBuy: true,
      },
      {
        gxtKey: "ARMOUR", cost: 200, stockFlagKey: "armour_in_stock",
        camPos: vec3(-66.508, -1486.245, 12.428), lookAt: vec3(-66.593, -1487.241, 12.433),
        isArmour: true,
      },
    ],
  },
  // North Point Mall Ammu-Nation
  {
    zone: null,
    requireMall: 1,
    areaBounds: [vec3(357.7, 1016.6, 30.1), vec3(410.4, 1110.4, 16.0)],
    shopPos: () => vec3($.ammu2x, $.ammu2y, $.ammu2z),
    clerkPos: vec3(366.1, 1052.2, 18.2),
    clerkWeaponModel: uzi,
    clerkWeaponType: WeaponType.Uzi,
    threatMin: vec3(369.9, 1068.7, 22.3),
    threatMax: vec3(359.8, 1048.5, 18.1),
    displayProps: [
      { targetKey: "ammu_gun1", model: colt45, pos: vec3(367.0, 1049.5, 21.09), rotation: vec3(0.0, 8.0, 0.0) },
      { targetKey: "ammu_gun2", model: uzi, pos: vec3(366.0, 1049.5, 21.05), rotation: vec3(0.0, 4.0, 0.0) },
      { targetKey: "ammu_gun3", model: buddyshot, pos: vec3(364.9, 1049.5, 21.067), rotation: vec3(0.0, 9.0, 0.0) },
      { targetKey: "ammu_gun4", model: 7, pos: vec3(363.9, 1049.5, 21.05), rotation: vec3(0.0, 5.0, 0.0) },
      { targetKey: "ammu_gun5", model: grenade, pos: vec3(363.1, 1049.5, 20.76) },
      { targetKey: "ammu_gun6", model: grenade, pos: vec3(363.0, 1049.5, 20.72) },
      { targetKey: "ammu_gun7", model: bodyarmour, pos: vec3(362.1, 1049.5, 20.9) },
    ],
    items: [
      {
        gxtKey: "PISTOL", cost: 100,
        camPos: vec3(367.203, 1051.161, 21.269), lookAt: vec3(367.152, 1050.163, 21.291),
        weaponType: WeaponType.Pistol, ammo: 68, slot: WeaponSlot.Slot4,
        conflictWeapons: [WeaponType.Python], equipOnBuy: true,
      },
      {
        gxtKey: "UZI", cost: 400,
        camPos: vec3(366.203, 1051.161, 21.269), lookAt: vec3(366.152, 1050.163, 21.291),
        weaponType: WeaponType.Uzi, ammo: 120, slot: WeaponSlot.Slot6,
        conflictWeapons: [WeaponType.Mp5, WeaponType.SilencedIngram, WeaponType.Tec9], equipOnBuy: true,
      },
      {
        gxtKey: "SHOTGN3", cost: 600, stockFlagKey: "stubby_in_stock",
        camPos: vec3(365.203, 1051.161, 21.269), lookAt: vec3(365.152, 1050.163, 21.291),
        weaponType: WeaponType.Stubby, ammo: 20, slot: WeaponSlot.Slot5,
        conflictWeapons: [WeaponType.Spas12, WeaponType.Shotgun], equipOnBuy: true,
      },
      {
        gxtKey: "SNIPE", cost: 1500, stockFlagKey: "sniper_in_stock",
        camPos: vec3(364.203, 1051.161, 21.269), lookAt: vec3(364.152, 1050.163, 21.291),
        weaponType: WeaponType.Sniper, ammo: 40, slot: WeaponSlot.Slot9,
        conflictWeapons: [WeaponType.Laserscope], equipOnBuy: true,
      },
      {
        gxtKey: "GRENADE", cost: 300,
        camPos: vec3(363.203, 1051.161, 21.269), lookAt: vec3(363.152, 1050.163, 21.291),
        weaponType: WeaponType.Grenade, ammo: 8, slot: WeaponSlot.Slot3,
        conflictWeapons: [WeaponType.DetonatorGrenade, WeaponType.Molotov, WeaponType.Teargas], equipOnBuy: false,
      },
      {
        gxtKey: "ARMOUR", cost: 200, stockFlagKey: "armour_in_stock",
        camPos: vec3(362.203, 1051.161, 21.269), lookAt: vec3(362.152, 1050.163, 21.291),
        isArmour: true,
      },
    ],
  },
  // Downtown Ammu-Nation
  {
    zone: "DTOWN",
    shopPos: () => vec3($.ammu3x, $.ammu3y, $.ammu3z),
    clerkPos: vec3(-679.97, 1203.5, 10.0),
    clerkHeading: 270.0,
    clerkWeaponModel: python,
    clerkWeaponType: WeaponType.Python,
    threatMin: vec3(-684.5, 1199.3, 16.9),
    threatMax: vec3(-663.8, 1211.1, 10.0),
    checkBank2Flag: true,
    displayProps: [
      { targetKey: "ammu_gun1", model: python, pos: vec3(-683.6, 1200.549, 12.93), rotation: vec3(0.0, 4.0, 90.0) },
      { targetKey: "ammu_gun2", model: mp5lng, pos: vec3(-683.6, 1202.049, 12.86), rotation: vec3(0.0, 8.0, 95.0) },
      { targetKey: "ammu_gun3", model: shotgspa, pos: vec3(-683.6, 1203.449, 12.91), rotation: vec3(0.0, 9.0, 95.0) },
      { targetKey: "ammu_gun4", model: m4, pos: vec3(-683.6, 1205.049, 12.88), rotation: vec3(0.0, 3.0, 95.0) },
      { targetKey: "ammu_gun5", model: laser, pos: vec3(-683.6, 1206.549, 12.81), rotation: vec3(0.0, 2.0, 95.0) },
      { targetKey: "ammu_gun6", model: bodyarmour, pos: vec3(-683.5, 1208.189, 12.809), heading: 90.0 },
    ],
    items: [
      {
        gxtKey: "PYTHON", cost: 2000, stockFlagKey: "python_in_stock",
        camPos: vec3(-682.161, 1200.594, 13.133), lookAt: vec3(-683.155, 1200.697, 13.171),
        weaponType: WeaponType.Python, ammo: 24, slot: WeaponSlot.Slot4,
        conflictWeapons: [WeaponType.Pistol], equipOnBuy: true,
      },
      {
        gxtKey: "MP5", cost: 3000, stockFlagKey: "mp5_in_stock",
        camPos: vec3(-682.161, 1202.094, 13.133), lookAt: vec3(-683.155, 1202.197, 13.171),
        weaponType: WeaponType.Mp5, ammo: 120, slot: WeaponSlot.Slot6,
        conflictWeapons: [WeaponType.Uzi, WeaponType.SilencedIngram, WeaponType.Tec9], equipOnBuy: true,
      },
      {
        gxtKey: "SHOTGN2", cost: 4000, stockFlagKey: "spaz_in_stock",
        camPos: vec3(-682.161, 1203.594, 13.133), lookAt: vec3(-683.155, 1203.697, 13.171),
        weaponType: WeaponType.Spas12, ammo: 28, slot: WeaponSlot.Slot5,
        conflictWeapons: [WeaponType.Stubby, WeaponType.Shotgun], equipOnBuy: true,
      },
      {
        gxtKey: "M4", cost: 5000, stockFlagKey: "m4_in_stock",
        camPos: vec3(-682.161, 1205.094, 13.133), lookAt: vec3(-683.155, 1205.197, 13.171),
        weaponType: WeaponType.M4, ammo: 150, slot: WeaponSlot.Slot7,
        conflictWeapons: [WeaponType.Ruger], equipOnBuy: true,
      },
      {
        gxtKey: "LASER", cost: 6000, stockFlagKey: "laser_in_stock",
        camPos: vec3(-682.161, 1206.594, 13.133), lookAt: vec3(-683.155, 1206.697, 13.171),
        weaponType: WeaponType.Laserscope, ammo: 28, slot: WeaponSlot.Slot9,
        conflictWeapons: [WeaponType.Sniper], equipOnBuy: false,
      },
      {
        gxtKey: "ARMOUR", cost: 200,
        camPos: vec3(-682.161, 1208.094, 13.133), lookAt: vec3(-683.155, 1208.197, 13.171),
        isArmour: true,
      },
    ],
  },
];

const HARDWARE_SHOPS: HardwareShopDef[] = [
  // Washington Beach Hardware
  {
    zone: "BEACH2",
    locateRadius: vec3(35.0, 35.0, 30.0),
    shopPos: () => vec3($.hard1x, $.hard1y, $.hard1z),
    markerSphere: true,
    clerkPos: vec3(202.4, -471.1, 10.1),
    clerkHeading: 180.1,
    threatMin: vec3(190.0, -481.0, 15.7),
    threatMax: vec3(209.6, -468.5, 10.0),
    statFlagKey: "robbed_hardshop_1",
    displayProps: [
      { targetKey: "hard_weapon1", model: screwdriver, pos: vec3(201.508, -469.297, 13.79) },
      { targetKey: "hard_weapon2", model: hammer, pos: vec3(202.508, -469.297, 13.73), rotation: vec3(0.0, 4.0, 0.0) },
      { targetKey: "hard_weapon3", model: cleaver, pos: vec3(203.508, -469.297, 13.77) },
      { targetKey: "hard_weapon4", model: bat, pos: vec3(204.606, -469.297, 13.91), rotation: vec3(85.0, 0.0, 90.0) },
      { targetKey: "hard_weapon5", model: machete, pos: vec3(205.858, -469.297, 14.0), rotation: vec3(0.0, 90.0, 0.0) },
    ],
    items: [
      { gxtKey: "SCREWD", cost: 10, camPos: vec3(201.616, -470.795, 14.284), lookAt: vec3(201.608, -469.797, 14.217), weaponType: WeaponType.Screwdriver },
      { gxtKey: "HAMMER", cost: 20, camPos: vec3(202.616, -470.795, 14.284), lookAt: vec3(202.608, -469.797, 14.217), weaponType: WeaponType.Hammer },
      { gxtKey: "CLEVER", cost: 50, camPos: vec3(203.616, -470.795, 14.284), lookAt: vec3(203.608, -469.797, 14.217), weaponType: WeaponType.Cleaver },
      { gxtKey: "BASEBAT", cost: 80, camPos: vec3(204.816, -470.795, 14.284), lookAt: vec3(204.808, -469.797, 14.217), weaponType: WeaponType.BaseballBat, stockFlagKey: "bbat_in_stock" },
      { gxtKey: "MACHETE", cost: 100, camPos: vec3(206.116, -470.795, 14.284), lookAt: vec3(206.108, -469.797, 14.217), weaponType: WeaponType.Machete, stockFlagKey: "machete_in_stock" },
    ],
  },
  // North Point Mall Hardware (Tooled Up)
  {
    zone: null,
    requireMall: 1,
    areaBounds: [vec3(357.7, 1016.6, 30.1), vec3(410.4, 1110.4, 16.0)],
    shopPos: () => vec3($.hard2x, $.hard2y, $.hard2z),
    markerSphere: false,
    clerkPos: vec3(364.5, 1074.3, 18.0),
    clerkHeading: 358.1,
    threatMin: vec3(369.9, 1089.8, 22.3),
    threatMax: vec3(359.8, 1071.7, 18.1),
    statFlagKey: "robbed_hardshop_2",
    displayProps: [
      { targetKey: "hard_weapon1", model: screwdriver, pos: vec3(365.96, 1072.8, 20.68) },
      { targetKey: "hard_weapon2", model: hammer, pos: vec3(364.96, 1072.8, 20.669), rotation: vec3(0.0, 4.0, 0.0) },
      { targetKey: "hard_weapon3", model: cleaver, pos: vec3(363.96, 1072.8, 20.729) },
      { targetKey: "hard_weapon4", model: knifecur, pos: vec3(362.92, 1072.8, 20.639) },
      { targetKey: "hard_weapon5", model: katana, pos: vec3(362.0, 1072.8, 20.75), rotation: vec3(0.0, -20.0, 0.0) },
    ],
    items: [
      { gxtKey: "SCREWD", cost: 10, camPos: vec3(366.1, 1074.719, 21.062), lookAt: vec3(366.089, 1073.72, 21.084), weaponType: WeaponType.Screwdriver },
      { gxtKey: "HAMMER", cost: 20, camPos: vec3(365.1, 1074.719, 21.062), lookAt: vec3(365.089, 1073.72, 21.084), weaponType: WeaponType.Hammer },
      { gxtKey: "CLEVER", cost: 50, camPos: vec3(364.1, 1074.719, 21.062), lookAt: vec3(364.089, 1073.72, 21.084), weaponType: WeaponType.Cleaver },
      { gxtKey: "KNIFE", cost: 90, camPos: vec3(363.1, 1074.719, 21.062), lookAt: vec3(363.089, 1073.72, 21.084), weaponType: WeaponType.Knife },
      { gxtKey: "KATANA", cost: 300, camPos: vec3(362.1, 1074.719, 21.062), lookAt: vec3(362.089, 1073.72, 21.084), weaponType: WeaponType.Katana, stockFlagKey: "katana_in_stock" },
    ],
  },
  // Little Havana Hardware (Screw This)
  {
    zone: "HAVANA",
    locateRadius: vec3(35.0, 35.0, 20.0),
    shopPos: () => vec3($.hard3x, $.hard3y, $.hard3z),
    markerSphere: false,
    clerkPos: vec3(-963.8, -692.3, 10.3),
    clerkHeading: 90.0,
    threatMin: vec3(-981.0, -688.0, 15.1),
    threatMax: vec3(-959.8, -696.0, 10.1),
    statFlagKey: "robbed_hardshop_3",
    displayProps: [
      { targetKey: "hard_weapon1", model: screwdriver, pos: vec3(-961.0, -689.87, 14.08), heading: 270.0 },
      { targetKey: "hard_weapon2", model: hammer, pos: vec3(-960.95, -690.88, 14.032), rotation: vec3(0.0, 4.0, 270.0) },
      { targetKey: "hard_weapon3", model: cleaver, pos: vec3(-960.95, -691.9, 14.08), heading: 270.0 },
      { targetKey: "hard_weapon4", model: machete, pos: vec3(-960.8, -693.0, 14.08), heading: 270.0 },
      { targetKey: "hard_weapon5", model: chnsaw, pos: vec3(-960.8, -694.0, 14.162), heading: 270.0 },
    ],
    items: [
      { gxtKey: "SCREWD", cost: 10, camPos: vec3(-962.483, -690.104, 14.47), lookAt: vec3(-961.485, -690.029, 14.481), weaponType: WeaponType.Screwdriver },
      { gxtKey: "HAMMER", cost: 20, camPos: vec3(-962.483, -691.104, 14.47), lookAt: vec3(-961.485, -691.029, 14.481), weaponType: WeaponType.Hammer },
      { gxtKey: "CLEVER", cost: 50, camPos: vec3(-962.483, -692.104, 14.47), lookAt: vec3(-961.485, -692.029, 14.481), weaponType: WeaponType.Cleaver },
      { gxtKey: "MACHETE", cost: 100, camPos: vec3(-962.483, -693.204, 14.47), lookAt: vec3(-961.485, -693.129, 14.481), weaponType: WeaponType.Machete },
      { gxtKey: "CHAINSA", cost: 500, camPos: vec3(-962.483, -694.504, 14.47), lookAt: vec3(-961.485, -694.429, 14.481), weaponType: WeaponType.Chainsaw },
    ],
  },
];

function spawnDisplayProps(props: DisplayProp[]): void {
  const store: Record<string, any> = $;
  let i: number, prop: DisplayProp, obj: ScriptObject;

  for (i = 0; i < props.length; i++) {
    prop = props[i];
    obj = ScriptObject.Create(prop.model, prop.pos.x, prop.pos.y, prop.pos.z);
    obj.setDynamic(false);
    if (prop.rotation) obj.setRotation(prop.rotation.x, prop.rotation.y, prop.rotation.z);
    if (prop.heading !== undefined) obj.setHeading(prop.heading);
    store[prop.targetKey] = obj;
  }
}

async function playShopSound(soundId: ScriptSound): Promise<void> {
  let coords: Vec3;

  if ($.player1.isPlaying()) {
    coords = $.player1.getCoordinates();
    $.playera_x = coords.x;
    $.playera_y = coords.y;
    $.playera_z = coords.z;
    Sound.AddOneOffSound($.playera_x, $.playera_y, $.playera_z, soundId);
  }
  while (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
    await asyncWait(0);
  }
}

async function pollShopInput(itemCount: number, exitPos: Vec3, isHardware: boolean): Promise<void> {
  let sticks: { leftStickX: number; leftStickY: number; rightStickX: number; rightStickY: number };

  Text.PrintHelpForever("GUN_H1");
  sticks = Pad.GetPositionOfAnalogueSticks(PadId.Pad1);
  $.lstickx = sticks.leftStickX;
  $.lsticky = sticks.leftStickY;
  $.rstickx = sticks.rightStickX;
  $.rsticky = sticks.rightStickY;

  if (Pad.IsButtonPressed(PadId.Pad1, Button.DpadLeft) || $.lstickx < -100) {
    $.dpad_statex -= 1;
  }
  if (Pad.IsButtonPressed(PadId.Pad1, Button.DpadRight) || $.lstickx > 100) {
    $.dpad_statex += 1;
  }

  if ($.dpad_statex < 0) $.dpad_statex = itemCount - 1;
  if ($.dpad_statex >= itemCount) $.dpad_statex = 0;

  if (Pad.IsButtonPressed(PadId.Pad1, Button.Triangle)) {
    while (Pad.IsButtonPressed(PadId.Pad1, Button.Triangle)) {
      await asyncWait(0);
    }
    if ($.player1.isPlaying()) {
      restoreCameraBehindPlayer();
      Text.ClearHelp();
      $.player1.setCoordinates(exitPos.x, exitPos.y, exitPos.z);
      if ($.player1.isPlaying()) {
        $.scplayer.freezePosition(false);
        $.player1.setControl(true);
      }
      $.flag_cell_nation = 0;
      if (isHardware) {
        $.in_shopping_mode2 = 1;
      } else {
        $.in_shopping_mode1 = 1;
      }
    }
  }
}

function handleAmmuClerkHostile(): void {
  if (Char.IsDead($.ammu_shop_bloke1)) return;
  if (($.player1.isShooting() || $.ammu_shop_bloke1.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) && $.ammu_bloke_kill_player === 0) {
    if ($.player1.isPlaying()) {
      $.ammu_shop_bloke1.setObjKillPlayerOnFoot($.player1);
    }
    $.ammu_bloke_kill_player = 1;
  }
}

function duckHardwareClerk(): void {
  let coords: Vec3;

  if ($.hard_bloke_hide === 0) {
    if ($.player1.isShooting() || $.hard_shop_bloke1.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      $.hard_bloke_hide = 1;
    }
  } else if (!Char.IsDead($.hard_shop_bloke1)) {
    $.hard_shop_bloke1.setWaitState(WaitState.False, 0);
    $.hard_shop_bloke1.setCrouch(true, 9999999);
    if ($.shop_alarm_played === 0) {
      $.hard_shop_bloke1.stopLooking();
      coords = $.hard_shop_bloke1.getCoordinates();
      $.shop_blokex = coords.x;
      $.shop_blokey = coords.y;
      $.shop_blokez = coords.z;
      $.shop_alarm = Sound.AddContinuous($.shop_blokex, $.shop_blokey, $.shop_blokez, ScriptSound.SoundBankAlarmLoop);
      $.player1.alterWantedLevelNoDrop(2);
      $.shop_alarm_played = 1;
    }
  }
}

function awardHardwareRobberyStat(shop: HardwareShopDef): void {
  const store: Record<string, any> = $;
  if (store[shop.statFlagKey] === 0) {
    Stat.AddStoresKnockedOff(1);
    $.robbed_every_shop++;
    store[shop.statFlagKey] = 1;
  }
}

function handleHardwareClerkThreatened(shop: HardwareShopDef): void {
  let offset: Vec3;

  if (Char.IsDead($.hard_shop_bloke1)) return;

  if ($.player1.isTargetingChar($.hard_shop_bloke1)) {
    if ($.hard_bloke_hide === 0) {
      $.hard_shop_bloke1.stopLooking();
      if (!Char.IsDead($.hard_shop_bloke1)) {
        $.hard_shop_bloke1.setCrouch(false, 9999999);
        $.hard_shop_bloke1.setWaitState(WaitState.False, 0);
        $.hard_shop_bloke1.setWaitState(WaitState.PlayanimHandsUp, 9999999);
        offset = $.hard_shop_bloke1.getOffsetInWorldCoords(0.0, 1.2, 0.0);
        $.shop_blokex = offset.x;
        $.shop_blokey = offset.y;
        $.shop_blokez = offset.z;
      }
      TIMERA = 0;
      $.hard_bloke_hide = 1;
    } else {
      if (TIMERA > 2000 && TIMERA < 6000 && $.robbed_money1_created === 0) {
        $.robbed_money1 = Pickup.CreateMoney($.shop_blokex, $.shop_blokey, $.shop_blokez, 50);
        Sound.AddOneOffSound($.shop_blokex, $.shop_blokey, $.shop_blokez, ScriptSound.SoundAmmunationBuyWeapon);
        awardHardwareRobberyStat(shop);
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

    if ($.player1.isShooting() || $.hard_shop_bloke1.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
      duckHardwareClerk();
    }
  } else {
    duckHardwareClerk();
  }
}

function cleanupAmmuShop(): void {
  if (Char.IsDead($.ammu_shop_bloke1) && $.time_difference1 > 30000) {
    $.time_since_murdering_shopkeeper1 = Clock.GetGameTimer();
  }
  $.ammu_shop_bloke1.delete();
  unloadSpecialChars(21);
  if ($.player1.isPlaying()) {
    $.scplayer.freezePosition(false);
  }
  $.ammu_gun1.delete();
  $.ammu_gun2.delete();
  $.ammu_gun3.delete();
  $.ammu_gun4.delete();
  $.ammu_gun5.delete();
  $.ammu_gun6.delete();
  $.ammu_gun7.delete();
  $.ammu_bloke_kill_player = 0;
  $.camera_ammu1 = 0;
  $.hands_up_before = 0;
  $.shop_alarm.remove();

  if (!$.player1.isPlaying()) {
    $.time_since_murdering_shopkeeper1 = -30000;
  }
}

function cleanupHardwareShop(): void {
  if ((Char.IsDead($.hard_shop_bloke1) || $.hard_bloke_hide === 1) && $.time_difference2 > 60000) {
    $.time_since_murdering_shopkeeper2 = Clock.GetGameTimer();
  }
  $.hard_shop_bloke1.delete();
  $.hard_weapon1.delete();
  $.hard_weapon2.delete();
  $.hard_weapon3.delete();
  $.hard_weapon4.delete();
  $.hard_weapon5.delete();
  unloadSpecialChars(16);
  if ($.player1.isPlaying()) {
    $.scplayer.freezePosition(false);
  }
  $.robbed_money1_created = 0;
  $.robbed_money2_created = 0;
  $.robbed_money3_created = 0;
  $.robbed_money4_created = 0;
  $.hard_bloke_hide = 0;
  $.camera_hard1 = 0;
  $.hands_up_before = 0;
  $.shop_alarm_played = 0;
  $.shop_alarm.remove();

  if (!$.player1.isPlaying()) {
    $.time_since_murdering_shopkeeper2 = -60000;
  }
}

function resetSmallShopState(isHardware: boolean): void {
  if (isHardware) {
    $.in_shopping_mode2 = 0;
  } else {
    $.in_shopping_mode1 = 0;
  }
  $.dpad_statex = 0;
  $.special_ammu_audio = 0;
  $.first_interpolate = 0;
  Text.ClearHelp();
}

function hasAnyConflictWeapon(weapons?: WeaponType[]): boolean {
  let i: number;
  if (!weapons) return false;
  for (i = 0; i < weapons.length; i++) {
    if ($.player1.hasGotWeapon(weapons[i])) return true;
  }
  return false;
}

async function runAmmuShopLoop(shop: AmmuShopDef): Promise<void> {
  const store: Record<string, any> = $;
  let pos: Vec3, inArea: boolean, itemIdx: number, item: AmmuItem, inStock: boolean,
      slotInfo: { weaponType: WeaponType; weaponAmmo: number; weaponModel: number };

  while (true) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) {
      cleanupAmmuShop();
      continue;
    }

    if (shop.zone !== null && !$.player1.isInZone(shop.zone)) continue;
    if (shop.requireMall !== undefined && $.flag_player_in_mall !== shop.requireMall) continue;

    pos = shop.shopPos();
    if (shop.areaBounds) {
      inArea = $.player1.isInArea3D(
        shop.areaBounds[0].x, shop.areaBounds[0].y, shop.areaBounds[0].z,
        shop.areaBounds[1].x, shop.areaBounds[1].y, shop.areaBounds[1].z,
        false
      );
    } else {
      inArea = $.player1.locateAnyMeans3D(pos.x, pos.y, pos.z, 35.0, 35.0, 20.0, false);
    }

    if (!inArea) {
      if ($.camera_ammu1 === 1) cleanupAmmuShop();
      continue;
    }

    if ($.camera_ammu1 === 0) {
      await loadSpecialChars([[21, "sam"]]);
      $.current_time = Clock.GetGameTimer();
      $.ammu_shop_bloke1.delete();
      $.time_difference1 = $.current_time - $.time_since_murdering_shopkeeper1;
      spawnDisplayProps(shop.displayProps);

      if ($.time_difference1 > 30000) {
        $.ammu_shop_bloke1 = Char.Create(PedType.CivMale, SPECIAL21, shop.clerkPos.x, shop.clerkPos.y, shop.clerkPos.z);
        if (shop.clerkHeading !== undefined) {
          $.ammu_shop_bloke1.setHeading(shop.clerkHeading);
        }
        $.ammu_shop_bloke1.clearThreatSearch();
        $.ammu_shop_bloke1.setStayInSamePlace(true);
        await asyncWait(1500);
        if ($.player1.isPlaying() && !Char.IsDead($.ammu_shop_bloke1)) {
          $.ammu_shop_bloke1.setPersonality(PedStat.ToughGuy);
          if (Streaming.HasModelLoaded(shop.clerkWeaponModel)) {
            $.ammu_shop_bloke1.giveWeapon(shop.clerkWeaponType, 9999);
          }
          if ($.player1.isPlaying()) {
            $.ammu_shop_bloke1.lookAtPlayerAlways($.player1);
          }
        }
      }
      $.camera_ammu1 = 1;
    } else if ($.player1.isInArea3D(shop.threatMin.x, shop.threatMin.y, shop.threatMin.z, shop.threatMax.x, shop.threatMax.y, shop.threatMax.z, false)) {
      handleAmmuClerkHostile();
    }

    if (shop.checkBank2Flag && $.flag_player_on_bank_2 !== 0) continue;
    if (Char.IsDead($.ammu_shop_bloke1) || $.ammu_bloke_kill_player !== 0 || $.flag_cell_nation !== 0) continue;

    $.frenzy_status_ammu = KillFrenzy.ReadStatus();
    if ($.frenzy_status_ammu === 1) continue;

    if ($.player1.locateStoppedOnFoot3D(pos.x, pos.y, pos.z, 1.0, 1.0, 2.0, true)) {
      if ($.special_ammu_audio === 0) $.special_ammu_audio = 1;

      while ($.in_shopping_mode1 === 0) {
        $.flag_cell_nation = 1;
        await asyncWait(0);
        if (!$.player1.isPlaying()) continue;

        itemIdx = $.dpad_statex;
        if (itemIdx < 0 || itemIdx >= shop.items.length) {
          itemIdx = 0;
          $.dpad_statex = 0;
        }
        item = shop.items[itemIdx];

        if (itemIdx === 0) {
          $.player1.setControl(false);
          if (!Char.IsDead($.ammu_shop_bloke1)) {
            $.player1.turnToFaceChar($.ammu_shop_bloke1);
          }
        }
        Camera.SetFixedPosition(item.camPos.x, item.camPos.y, item.camPos.z, 0.0, 0.0, 0.0);
        Camera.PointAtPoint(item.lookAt.x, item.lookAt.y, item.lookAt.z, SwitchType.Interpolation);
        if (itemIdx === 0) {
          if ($.first_interpolate === 0) {
            Camera.SetInterpolationParameters(0.0, 1200);
            $.first_interpolate = 1;
          } else {
            Camera.SetInterpolationParameters(0.0, 800);
          }
        } else {
          Camera.SetInterpolationParameters(0.0, 800);
          $.in_this_state1 = 0;
          $.in_this_state2 = 0;
        }
        $.second_interpolate = 0;
        await asyncWait(800);

        if ($.player1.isPlaying()) {
          $.player1.setCoordinates(pos.x, pos.y, pos.z);
          if (itemIdx === 0) $.scplayer.freezePosition(true);
        }

        while ($.dpad_statex === itemIdx) {
          await asyncWait(0);
          inStock = !item.stockFlagKey || store[item.stockFlagKey] === 1;
          Text.PrintBig(item.gxtKey, item.gxtKey === "PYTHON" ? 2000 : 1000, 4);
          if (!inStock) {
            Text.PrintNow("STOCK", 1000, 1);
          } else {
            Text.PrintWithNumberNow("G_COST", item.cost, 1000, 1);
          }

          if (!$.player1.isPlaying()) continue;

          await pollShopInput(shop.items.length, pos, false);

          if (item.isArmour) {
            $.players_armour = $.scplayer.getArmor();
            if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
              if (inStock && $.player1.isScoreGreater(item.cost - 1)) {
                if ($.players_armour < 100 || ($.done_copcar_progress === 1 && $.players_armour < 200)) {
                  $.player1.addArmour(200);
                  await playShopSound(ScriptSound.SoundAmmunationBuyWeapon);
                  $.player1.addScore(-item.cost);
                  Stat.AddMoneySpentOnWeapons(item.cost);
                  await asyncWait(300);
                }
              } else {
                await playShopSound(ScriptSound.SoundAmmunationBuyWeaponDenied);
              }
            }
          } else if (item.weaponType !== undefined && item.slot !== undefined && item.ammo !== undefined) {
            slotInfo = $.scplayer.getWeaponInSlot(item.slot);
            $.what_weapontype = slotInfo.weaponType;
            $.returnedammo = slotInfo.weaponAmmo;
            $.what_model = slotInfo.weaponModel;
            if ($.returnedammo > 0) {
              $.player1.setCurrentWeapon($.what_weapontype);
            }
            if (inStock && hasAnyConflictWeapon(item.conflictWeapons)) {
              Text.PrintWithNumberNow("HELP54", item.cost, 1000, 1);
            }
            if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
              if (inStock) {
                $.returnedammo = $.player1.getAmmoInWeapon(item.weaponType);
                if ($.player1.isScoreGreater(item.cost - 1)) {
                  if ($.returnedammo < 9999) {
                    $.player1.giveWeapon(item.weaponType, item.ammo);
                    if ($.returnedammo > 9999) {
                      $.player1.giveWeapon(item.weaponType, 9999);
                    }
                    if (item.equipOnBuy) {
                      $.player1.setCurrentWeapon(item.weaponType);
                    }
                    await playShopSound(ScriptSound.SoundAmmunationBuyWeapon);
                    $.player1.addScore(-item.cost);
                    Stat.AddMoneySpentOnWeapons(item.cost);
                    await asyncWait(300);
                  }
                } else {
                  await playShopSound(ScriptSound.SoundAmmunationBuyWeaponDenied);
                }
              } else {
                await playShopSound(ScriptSound.SoundAmmunationBuyWeaponDenied);
              }
            }
          }

          if (Number($.in_shopping_mode1) === 1) break;
        }
      }
    } else if ($.in_shopping_mode1 === 1 && $.player1.isPlaying()) {
      resetSmallShopState(false);
    }
  }
}

async function runHardwareShopLoop(shop: HardwareShopDef): Promise<void> {
  const store: Record<string, any> = $;
  let pos: Vec3, inArea: boolean, itemIdx: number, item: HardwareItem, inStock: boolean,
      slotInfo: { weaponType: WeaponType; weaponAmmo: number; weaponModel: number };

  while (true) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) {
      cleanupHardwareShop();
      continue;
    }

    if (shop.zone !== null && !$.player1.isInZone(shop.zone)) continue;
    if (shop.requireMall !== undefined && $.flag_player_in_mall !== shop.requireMall) continue;

    pos = shop.shopPos();
    if (shop.areaBounds) {
      inArea = $.player1.isInArea3D(
        shop.areaBounds[0].x, shop.areaBounds[0].y, shop.areaBounds[0].z,
        shop.areaBounds[1].x, shop.areaBounds[1].y, shop.areaBounds[1].z,
        false
      );
    } else if (shop.locateRadius) {
      inArea = $.player1.locateAnyMeans3D(pos.x, pos.y, pos.z, shop.locateRadius.x, shop.locateRadius.y, shop.locateRadius.z, false);
    } else {
      inArea = false;
    }

    if (!inArea) {
      if ($.camera_hard1 === 1) cleanupHardwareShop();
      continue;
    }

    if ($.camera_hard1 === 0) {
      await loadSpecialChars([[16, "s_keep"]]);
      $.current_time = Clock.GetGameTimer();
      $.hard_shop_bloke1.delete();
      $.time_difference2 = $.current_time - $.time_since_murdering_shopkeeper2;
      spawnDisplayProps(shop.displayProps);

      if ($.time_difference2 > 60000) {
        $.hard_shop_bloke1 = Char.Create(PedType.CivMale, SPECIAL16, shop.clerkPos.x, shop.clerkPos.y, shop.clerkPos.z);
        $.hard_shop_bloke1.setHeading(shop.clerkHeading);
        if (!Char.IsDead($.hard_shop_bloke1)) {
          $.hard_shop_bloke1.setPersonality(PedStat.ToughGuy);
          $.hard_shop_bloke1.clearThreatSearch();
          $.hard_shop_bloke1.setStayInSamePlace(true);
          if ($.player1.isPlaying()) {
            $.hard_shop_bloke1.lookAtPlayerAlways($.player1);
          }
        }
      }
      $.camera_hard1 = 1;
    } else if ($.player1.isInArea3D(shop.threatMin.x, shop.threatMin.y, shop.threatMin.z, shop.threatMax.x, shop.threatMax.y, shop.threatMax.z, false)) {
      handleHardwareClerkThreatened(shop);
    }

    if (Char.IsDead($.hard_shop_bloke1) || $.hard_bloke_hide !== 0 || $.flag_cell_nation !== 0) continue;

    $.frenzy_status_ammu = KillFrenzy.ReadStatus();
    if ($.frenzy_status_ammu === 1) continue;

    if ($.player1.locateStoppedOnFoot3D(pos.x, pos.y, pos.z, 1.0, 1.0, 2.0, true)) {
      if ($.special_ammu_audio === 0) $.special_ammu_audio = 1;

      while ($.in_shopping_mode2 === 0) {
        $.flag_cell_nation = 1;
        await asyncWait(0);
        if (!$.player1.isPlaying()) continue;

        itemIdx = $.dpad_statex;
        if (itemIdx < 0 || itemIdx >= shop.items.length) {
          itemIdx = 0;
          $.dpad_statex = 0;
        }
        item = shop.items[itemIdx];

        if (itemIdx === 0) {
          $.player1.setControl(false);
          if (!Char.IsDead($.hard_shop_bloke1)) {
            $.player1.turnToFaceChar($.hard_shop_bloke1);
          }
        }
        Camera.SetFixedPosition(item.camPos.x, item.camPos.y, item.camPos.z, 0.0, 0.0, 0.0);
        Camera.PointAtPoint(item.lookAt.x, item.lookAt.y, item.lookAt.z, SwitchType.Interpolation);
        if (itemIdx === 0) {
          if ($.first_interpolate === 0) {
            Camera.SetInterpolationParameters(0.0, 1200);
            $.first_interpolate = 1;
          } else {
            Camera.SetInterpolationParameters(0.0, 800);
          }
        } else {
          Camera.SetInterpolationParameters(0.0, 800);
        }
        $.second_interpolate = 0;
        await asyncWait(800);

        if ($.player1.isPlaying()) {
          $.player1.setCoordinates(pos.x, pos.y, pos.z);
          if (itemIdx === 0) $.scplayer.freezePosition(true);
        }

        while ($.dpad_statex === itemIdx) {
          await asyncWait(0);
          inStock = !item.stockFlagKey || store[item.stockFlagKey] === 1;
          Text.PrintBig(item.gxtKey, 1000, 4);
          if (!inStock) {
            Text.PrintNow("STOCK", 1000, 1);
          } else {
            Text.PrintWithNumberNow("G_COST", item.cost, 1000, 1);
          }

          if (!$.player1.isPlaying()) continue;

          await pollShopInput(shop.items.length, pos, true);
          if (inStock) {
            $.cost_of_tool = item.cost;
            slotInfo = $.scplayer.getWeaponInSlot(WeaponSlot.Slot2);
            $.what_weapontype = slotInfo.weaponType;
            $.returnedammo = slotInfo.weaponAmmo;
            $.what_model = slotInfo.weaponModel;
            $.player1.setCurrentWeapon($.what_weapontype);
            if ($.what_weapontype !== WeaponType.Unarmed) {
              Text.PrintWithNumberNow("HELP54", $.cost_of_tool, 1000, 1);
            }
          }

          if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
            if (inStock && $.player1.isScoreGreater(item.cost - 1) && !$.player1.isCurrentWeapon(item.weaponType)) {
              $.player1.giveWeapon(item.weaponType, 0);
              $.player1.setCurrentWeapon(item.weaponType);
              await playShopSound(ScriptSound.SoundAmmunationBuyWeapon);
              $.player1.addScore(-item.cost);
              Stat.AddMoneySpentOnWeapons(item.cost);
              await asyncWait(300);
            } else {
              await playShopSound(ScriptSound.SoundAmmunationBuyWeaponDenied);
            }
          }

          if (Number($.in_shopping_mode2) === 1) break;
        }
      }
    } else if ($.in_shopping_mode2 === 1 && $.player1.isPlaying()) {
      resetSmallShopState(true);
    }
  }
}

/** Launch all 3 Ammu-Nation weapon shops and 3 hardware stores. */
export async function startAmmu(): Promise<void> {
  let i: number;

  for (i = 0; i < AMMU_SHOPS.length; i++) {
    runAmmuShopLoop(AMMU_SHOPS[i]);
  }
  for (i = 0; i < HARDWARE_SHOPS.length; i++) {
    runHardwareShopLoop(HARDWARE_SHOPS[i]);
  }
}
