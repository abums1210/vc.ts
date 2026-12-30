import './utils/constants.mts';
import {
  AnnouncementTrack,
  Button,
  Fade,
  GangType,
  GarageType,
  HudObject,
  Interior,
  PadId,
  PedStat,
  PedType,
  PickupType,
  RadarSprite,
  ScriptSound,
  SwitchType,
  WaitState,
  WeaponType,
  WeatherType,
} from '../.config/vc.enums.mts';
import { $, run_on_newgame, verbose, wait_for } from './utils';
import {
  CASH_PICKUP_COORDS,
  CONTACT_COORDS,
  CURRENT_SAVE_SCHEMA_VERSION,
  PROPERTY_BUY_COORDS,
  SAFEHOUSE_BUY_COORDS,
  type Transform,
  type Vec2,
  type Vec3,
  addContactBlip,
  addShortRangeContactBlip,
  clearArea,
  createObjectAt,
  createPickupAt,
  locatePlayerAnyMeans,
  locatePlayerOnFoot,
  migrateSave,
  restoreCameraBehindPlayer,
  setFixedCamera,
  setPlayerTransform,
  spawnPed,
  syncStaticCoordsToGlobals,
  transform,
  vec2,
  vec3,
  waitForFade,
} from './core/index.mts';
import { inital } from './main/ambient/inital.ts';
import { startInteriors } from './main/ambient/interiors.ts';
import { startPickups } from './main/ambient/pickups.ts';
import { startCargen } from './main/ambient/cargen.ts';
import { startRampage } from './main/ambient/rampage.ts';
import { startSecurity } from './main/ambient/security.ts';
import { startRobbing } from './main/ambient/robbing.ts';
import { startImport } from './main/ambient/import.ts';
import { startAudio } from './main/ambient/audio.ts';
import { startGates } from './main/ambient/gates.ts';
import { startAmmu } from './main/ambient/ammu.ts';
import { startMobile } from './main/ambient/mobile.ts';
import { startBus } from './main/ambient/bus.ts';
import { startHj } from './main/ambient/hj.ts';
import { startUsj } from './main/ambient/usj.ts';
import { startJunkfud } from './main/ambient/junkfud.ts';

interface CarGenDef {
  varKey: keyof typeof $;
  pos: Transform;
  model: number;
  forceSpawn: boolean;
}

interface ContactBlipDef {
  varKey: keyof typeof $;
  pos: Vec3;
  sprite: RadarSprite;
}

interface PropertyDef {
  varKey: keyof typeof $;
  pos: Vec3;
  key: string;
  blipKey?: keyof typeof $;
  priceKey?: keyof typeof $;
}

interface GarageDef {
  varKey: keyof typeof $;
  x1: number;
  y1: number;
  z1: number;
  x2: number;
  y2: number;
  x3: number;
  y3: number;
  z2: number;
  type: GarageType;
  rotating?: boolean;
  noCam?: boolean;
  maxCars?: number;
}

interface SafehouseSaveDef {
  zone: string;
  pickupPos: Vec3;
  spawnPos: Transform;
  pickupVar: keyof typeof $;
  removeFlagVar: keyof typeof $;
  clearRadius?: number;
  isHotel?: boolean;
}

interface BodyguardSpot {
  spawn: Transform;
  locate: Vec2;
  charVar?: keyof typeof $;
}

// ---------------------------------------------------------------------------
// Data Tables
// ---------------------------------------------------------------------------

const POLICE_BRIBE_LOCATIONS: { varKey: keyof typeof $; pos: Vec3 }[] = [
  { varKey: 'beach_bribe1', pos: vec3(393.9, -60.2, 11.5) },
  { varKey: 'beach_bribe2', pos: vec3(116.0, -1313.1, 4.4) },
  { varKey: 'beach_bribe3', pos: vec3(393.7, -660.6, 10.7) },
  { varKey: 'beach_bribe4', pos: vec3(470.7, 70.1, 10.8) },
  { varKey: 'beach_bribe5', pos: vec3(382.7, 364.1, 10.8) },
  { varKey: 'beach_bribe6', pos: vec3(422.4, 971.2, 12.1) },
  { varKey: 'porn_bribe1', pos: vec3(89.1, 887.4, 10.5) },
  { varKey: 'main_bribe1', pos: vec3(-822.7, 1304.5, 11.7) },
  { varKey: 'main_bribe2', pos: vec3(-900.69, 251.4, 17.1) },
  { varKey: 'main_bribe3', pos: vec3(-973.7, 61.0, 10.4) },
  { varKey: 'main_bribe4', pos: vec3(-937.9, -114.1, 17.0) },
  { varKey: 'main_bribe5', pos: vec3(-1015.9, -627.9, 11.2) },
  { varKey: 'main_bribe6', pos: vec3(-906.3, -834.0, 15.7) },
];

const PRIZE_CAR_GENERATORS: CarGenDef[] = [
  { varKey: 'deluxo_prize_car_gen', pos: transform(-1022.6, -868.6, 12.2, 175.0), model: deluxo, forceSpawn: true },
  { varKey: 'sabretur_prize_car_gen', pos: transform(-1014.1, -869.4, 12.2, 188.0), model: sabretur, forceSpawn: true },
  { varKey: 'sandking_prize_car_gen', pos: transform(-1014.3, -868.8, 17.9, 195.0), model: sandking, forceSpawn: true },
  { varKey: 'hotring_prize_car_gen', pos: transform(-1023.2, -868.1, 17.9, 172.0), model: hotring, forceSpawn: true },
  { varKey: 'gen_car148', pos: transform(-379.0, -632.1, 10.2, 187.2), model: seaspar, forceSpawn: false },
  { varKey: 'gen_car149', pos: transform(-1720.3, -239.6, 14.8, 92.0), model: rhino, forceSpawn: false },
  { varKey: 'gen_car150', pos: transform(-1681.2, -103.7, 14.7, 180.0), model: hunter, forceSpawn: false },
  { varKey: 'south_beach_hunter', pos: transform(-72.4, -1607.9, 12.7, 0.0), model: hunter, forceSpawn: false },
];

const ASSASSIN_PHONE_LOCATIONS: { varKey: keyof typeof $; pos: Vec2 }[] = [
  { varKey: 'assin_phone1', pos: vec2(36.90384674, -1023.300232) },
  { varKey: 'assin_phone2', pos: vec2(482.453, 244.221) },
  { varKey: 'assin_phone3', pos: vec2(38.3409996, -1023.300232) },
  { varKey: 'assin_phone4', pos: vec2(-1482.801147, -825.258728) },
  { varKey: 'assin_phone5', pos: vec2(-976.7705, -530.5467) },
];

const CONTACT_BLIPS: ContactBlipDef[] = [
  { varKey: 'lawyer_contact_blip', pos: CONTACT_COORDS.lawyer, sprite: RadarSprite.Lawyer },
  { varKey: 'kent_contact_blip', pos: vec3(491.0, -77.7, 10.4), sprite: RadarSprite.Kent },
  { varKey: 'bikers_contact_blip', pos: CONTACT_COORDS.bikers, sprite: RadarSprite.Bikers },
  { varKey: 'rock_contact_blip', pos: CONTACT_COORDS.rock, sprite: RadarSprite.Lovefist },
  { varKey: 'cuban_contact_blip', pos: CONTACT_COORDS.cuban, sprite: RadarSprite.Cubans },
  { varKey: 'haitian_contact_blip', pos: CONTACT_COORDS.haitian, sprite: RadarSprite.Haitians },
  { varKey: 'assasin_contact_blip', pos: vec3(-853.0, -302.0, 10.0), sprite: RadarSprite.Phone },
  { varKey: 'bankjob_contact_blip', pos: CONTACT_COORDS.bankjob, sprite: RadarSprite.Malibuclub },
  { varKey: 'phil_contact_blip', pos: CONTACT_COORDS.phil, sprite: RadarSprite.Phil },
  { varKey: 'porn_contact_blip', pos: CONTACT_COORDS.porn, sprite: RadarSprite.Film },
  { varKey: 'protect_contact_blip', pos: CONTACT_COORDS.baron, sprite: RadarSprite.Tommy },
  { varKey: 'counter_contact_blip', pos: CONTACT_COORDS.counter, sprite: RadarSprite.Printworks },
  { varKey: 'baron_contact_blip', pos: CONTACT_COORDS.baron, sprite: RadarSprite.Diaz },
  { varKey: 'sergio_contact_blip', pos: CONTACT_COORDS.sergio, sprite: RadarSprite.Avery },
  { varKey: 'taxiwar_contact_blip', pos: CONTACT_COORDS.taxiwar, sprite: RadarSprite.Kcabs },
  { varKey: 'general_contact_blip', pos: CONTACT_COORDS.general, sprite: RadarSprite.Cortez },
];

const HELP_INFO_PICKUPS: { varKey: keyof typeof $; pos: Vec3 }[] = [
  { varKey: 'wasted_help1', pos: vec3(493.5, 703.1, 12.1) },
  { varKey: 'wasted_help2', pos: vec3(-108.3, -974.4, 10.4) },
  { varKey: 'busted_help1', pos: vec3(508.9, 506.8, 11.3) },
  { varKey: 'busted_help2', pos: vec3(398.8, -469.7, 11.7) },
];

const LOCKED_PROPERTIES: PropertyDef[] = [
  { varKey: 'print_works_pickup', pos: PROPERTY_BUY_COORDS.printbuy, key: 'PRNT_NO' },
  { varKey: 'carbuy_pickup', pos: PROPERTY_BUY_COORDS.carbuy, key: 'CAR_NO' },
  { varKey: 'pornbuy_pickup', pos: PROPERTY_BUY_COORDS.pornbuy, key: 'PORN_NO' },
  { varKey: 'icebuy_pickup', pos: PROPERTY_BUY_COORDS.icebuy, key: 'ICE_NO' },
  { varKey: 'taxibuy_pickup', pos: PROPERTY_BUY_COORDS.taxibuy, key: 'TAXI_NO' },
  { varKey: 'bankbuy_pickup', pos: PROPERTY_BUY_COORDS.bankbuy, key: 'BANK_NO' },
  { varKey: 'boatbuy_pickup', pos: PROPERTY_BUY_COORDS.boatbuy, key: 'BOAT_NO' },
  { varKey: 'strpbuy_pickup', pos: PROPERTY_BUY_COORDS.strpbuy, key: 'STRP_NO' },
];

const FOR_SALE_PROPERTIES: PropertyDef[] = [
  { varKey: 'nbmnbuy_pickup', blipKey: 'nbmnbuy_blip', priceKey: 'nbmnbuy_price', pos: SAFEHOUSE_BUY_COORDS.nbmnbuy, key: 'NBMN_L' },
  { varKey: 'lnkvbuy_pickup', blipKey: 'lnkvbuy_blip', priceKey: 'lnkvbuy_price', pos: SAFEHOUSE_BUY_COORDS.lnkvbuy, key: 'LNKV_L' },
  { varKey: 'hycobuy_pickup', blipKey: 'hycobuy_blip', priceKey: 'hycobuy_price', pos: SAFEHOUSE_BUY_COORDS.hycobuy, key: 'HYCO_L' },
  { varKey: 'ochebuy_pickup', blipKey: 'ochebuy_blip', priceKey: 'ochebuy_price', pos: SAFEHOUSE_BUY_COORDS.ochebuy, key: 'OCHE_L' },
  { varKey: 'washbuy_pickup', blipKey: 'washbuy_blip', priceKey: 'washbuy_price', pos: SAFEHOUSE_BUY_COORDS.washbuy, key: 'WASH_L' },
  { varKey: 'vcptbuy_pickup', blipKey: 'vcptbuy_blip', priceKey: 'vcptbuy_price', pos: SAFEHOUSE_BUY_COORDS.vcptbuy, key: 'VCPT_L' },
  { varKey: 'skumbuy_pickup', blipKey: 'skumbuy_blip', priceKey: 'skumbuy_price', pos: SAFEHOUSE_BUY_COORDS.skumbuy, key: 'SKUM_L' },
];

const WORLD_GARAGES: GarageDef[] = [
  { varKey: 'respray_garage1', x1: -914.129, y1: -1263.54, z1: 10.706, x2: -907.137, y2: -1246.626, x3: -906.3, y3: -1266.9, z2: 14.421, type: GarageType.Respray },
  { varKey: 'respray_garage2', x1: -1014.341, y1: -857.732, z1: 6.325, x2: -1001.315, y2: -857.732, x3: -1014.341, y3: -841.532, z2: 10.885, type: GarageType.Respray, rotating: true },
  { varKey: 'respray_garage3', x1: -886.157, y1: -115.158, z1: 9.992, x2: -882.699, y2: -108.312, x3: -876.7, y3: -119.83, z2: 15.58, type: GarageType.Respray },
  { varKey: 'respray_garage4', x1: 323.9, y1: 427.4, z1: 10.0, x2: 326.3, y2: 434.5, x3: 313.9, y3: 430.53, z2: 15.7, type: GarageType.Respray },
  { varKey: 'respray_garage5', x1: -7.55, y1: -1253.77, z1: 9.322, x2: -7.55, y2: -1261.2, x3: 2.64, y3: -1253.7, z2: 14.4, type: GarageType.Respray },
  { varKey: 'garage_col4_dropoff', x1: -1056.05, y1: -469.668, z1: 10.053, x2: -1054.074, y2: -486.611, x3: -1038.966, y3: -467.675, z2: 14.753, type: GarageType.Mission, rotating: true },
  { varKey: 'garage_col4_destination', x1: -823.448, y1: -1488.083, z1: 10.852, x2: -834.686, y2: -1515.899, x3: -842.0, y3: -1481.0, z2: 16.165, type: GarageType.ForScriptToOpenForCar, noCam: true, rotating: true },
  { varKey: 'collect_all_cars1', x1: -966.016, y1: -861.529, z1: 5.761, x2: -978.454, y2: -861.529, x3: -966.016, y3: -841.683, z2: 11.273, type: GarageType.Mission, noCam: true, rotating: true },
  { varKey: 'bud3_garage', x1: 449.137, y1: 340.002, z1: 10.794, x2: 465.42, y2: 340.002, x3: 465.43, y3: 326.187, z2: 14.7, type: GarageType.ForScriptToOpenAndClose, rotating: true },
  { varKey: 'bomb_garage', x1: -1163.248, y1: -1407.282, z1: 10.157, x2: -1178.292, y2: -1400.939, x3: -1159.338, y3: -1397.813, z2: 16.989, type: GarageType.BombShop3 },
  { varKey: 'lnkvbuy_save_garage', x1: 303.998, y1: 400.718, z1: 12.025, x2: 298.697, y2: 402.389, x3: 301.281, y3: 410.584, z2: 16.044, type: GarageType.Mission, noCam: true, rotating: true, maxCars: 1 },
  { varKey: 'hycobuy_save_garage1', x1: -848.225, y1: 1303.119, z1: 10.421, x2: -853.657, y2: 1318.901, x3: -836.832, y3: 1307.033, z2: 15.816, type: GarageType.Mission, noCam: true, maxCars: 4 },
  { varKey: 'hycobuy_save_garage2', x1: -825.466, y1: 1311.499, z1: 10.537, x2: -828.66, y2: 1320.791, x3: -817.159, y3: 1314.355, z2: 15.061, type: GarageType.Mission, noCam: true, maxCars: 2 },
  { varKey: 'hycobuy_save_garage3', x1: -816.37, y1: 1314.69, z1: 10.582, x2: -808.09, y2: 1317.46, x3: -819.54, y3: 1324.01, z2: 15.061, type: GarageType.Mission, noCam: true, maxCars: 2 },
  { varKey: 'ochebuy_save_garage', x1: 27.143, y1: -1483.954, z1: 9.423, x2: 22.611, y2: -1483.384, x3: 21.365, y3: -1490.59, z2: 12.994, type: GarageType.Mission, rotating: true, noCam: true, maxCars: 1 },
  { varKey: 'nbmnbuy_save_garage', x1: 450.136, y1: 641.029, z1: 10.112, x2: 450.136, y2: 635.726, x3: 457.977, y3: 641.029, z2: 13.092, type: GarageType.Mission, rotating: true, noCam: true, maxCars: 1 },
  { varKey: 'carbuy_save_garage1', x1: -981.654, y1: -802.265, z1: 6.325, x2: -991.127, y2: -802.265, x3: -981.654, y3: -821.865, z2: 10.73, type: GarageType.Mission, rotating: true, noCam: true, maxCars: 2 },
  { varKey: 'carbuy_save_garage2', x1: -992.416, y1: -802.265, z1: 6.325, x2: -1001.889, y2: -802.265, x3: -992.416, y3: -821.865, z2: 10.73, type: GarageType.Mission, rotating: true, noCam: true, maxCars: 2 },
  { varKey: 'carbuy_save_garage3', x1: -1003.771, y1: -802.265, z1: 6.325, x2: -1013.244, y2: -802.265, x3: -1003.771, y3: -821.865, z2: 10.73, type: GarageType.Mission, rotating: true, noCam: true, maxCars: 2 },
  { varKey: 'carbuy_save_garage4', x1: -1015.436, y1: -802.265, z1: 6.325, x2: -1024.909, y2: -802.265, x3: -1015.436, y3: -821.865, z2: 10.73, type: GarageType.Mission, rotating: true, noCam: true, maxCars: 2 },
  { varKey: 'mansion_save_garage11', x1: -362.12, y1: -550.214, z1: 11.722, x2: -362.12, y2: -539.484, x3: -353.12, y3: -550.214, z2: 15.16, type: GarageType.Mission, rotating: true, noCam: true, maxCars: 2 },
];

const SAFEHOUSE_SAVES: Record<string, SafehouseSaveDef> = {
  hotel: { zone: 'BEACH1', pickupPos: vec3(219.3, -1273.5, 11.5), spawnPos: transform(223.1, -1276.7, 11.0, 258.0), pickupVar: 'hotel_save_pickup', removeFlagVar: 'remove_hotel_pickup', isHotel: true },
  mansion: { zone: 'STARI', pickupPos: vec3(-378.3, -597.2, 25.8), spawnPos: transform(-378.5, -589.1, 24.6, 0.0), pickupVar: 'mansion_save_pickup', removeFlagVar: 'remove_mansion_pickup' },
  carshow: { zone: 'HAVANA', pickupPos: vec3(-1033.8, -846.9, 13.0), spawnPos: transform(-1028.3, -851.9, 12.3, 226.0), pickupVar: 'carshow_save_pickup', removeFlagVar: 'remove_carshow_pickup' },
  taxiwar: { zone: 'HAITI', pickupPos: vec3(-992.7, 193.4, 11.4), spawnPos: transform(-996.5, 194.1, 10.6, 80.0), pickupVar: 'taxiwar_save_pickup', removeFlagVar: 'remove_taxiwar_save_pickup' },
  strpbuy: { zone: 'BEACH1', pickupPos: PROPERTY_BUY_COORDS.strpbuy, spawnPos: transform(100.9297, -1470.6222, 9.3871, 218.0275), pickupVar: 'strpbuy_pickup', removeFlagVar: 'remove_strpbuy_pickup' },
  boatbuy: { zone: 'DOCKS', pickupPos: vec3(-664.1, -1476.3, 13.8), spawnPos: transform(-660.0, -1477.8, 13.0, 248.0), pickupVar: 'boatbuy_pickup', removeFlagVar: 'remove_boatbuy_pickup' },
  icecream: { zone: 'HAVANA', pickupPos: vec3(-878.5, -575.1, 11.2), spawnPos: transform(-872.0, -573.4, 10.4, 277.0), pickupVar: 'icebuy_pickup', removeFlagVar: 'remove_icecream_pickup' },
  printers: { zone: 'HAVANA', pickupPos: vec3(-1059.6, -282.2, 11.2), spawnPos: transform(-1056.7, -279.7, 10.6, 273.0), pickupVar: 'printers_pickup', removeFlagVar: 'remove_printers_pickup' },
  porn: { zone: 'PORNI', pickupPos: vec3(0.0, 957.9, 11.1), spawnPos: transform(1.4, 960.7, 10.2, 274.3), pickupVar: 'porn_pickup', removeFlagVar: 'remove_porn_pickup' },
  malibu: { zone: 'BEACH3', pickupPos: vec3(499.5, -66.9, 11.4), spawnPos: transform(492.0, -80.6, 10.7, 224.5), pickupVar: 'malibu_pickup', removeFlagVar: 'remove_malibu_pickup', clearRadius: 0.5 },
  nbmn: { zone: 'BEACH3', pickupPos: SAFEHOUSE_BUY_COORDS.nbmnbuy, spawnPos: transform(428.4, 609.1, 12.0, 0.0), pickupVar: 'nbmnbuy_pickup', removeFlagVar: 'remove_nbmnbuy_pickup' },
  lnkv: { zone: 'BEACH3', pickupPos: SAFEHOUSE_BUY_COORDS.lnkvbuy, spawnPos: transform(306.5728, 376.2928, 12.1856, 276.3156), pickupVar: 'lnkvbuy_pickup', removeFlagVar: 'remove_lnkvbuy_pickup' },
  hyco: { zone: 'DTOWN', pickupPos: SAFEHOUSE_BUY_COORDS.hycobuy, spawnPos: transform(-833.811, 1304.0696, 10.5131, 200.4458), pickupVar: 'hycobuy_pickup', removeFlagVar: 'remove_hycobuy_pickup' },
  wash: { zone: 'BEACH2', pickupPos: SAFEHOUSE_BUY_COORDS.washbuy, spawnPos: transform(90.781, -806.1213, 10.3349, 238.8605), pickupVar: 'washbuy_pickup', removeFlagVar: 'remove_washbuy_pickup' },
  oche: { zone: 'BEACH1', pickupPos: SAFEHOUSE_BUY_COORDS.ochebuy, spawnPos: transform(14.4571, -1498.5939, 12.1974, 353.8286), pickupVar: 'ochebuy_pickup', removeFlagVar: 'remove_ochebuy_pickup' },
  vcpt: { zone: 'BEACH3', pickupPos: SAFEHOUSE_BUY_COORDS.vcptbuy, spawnPos: transform(529.6626, 1272.155, 16.822, 131.5277), pickupVar: 'vcptbuy_pickup', removeFlagVar: 'remove_vcptbuy_pickup' },
  skum: { zone: 'DTOWN', pickupPos: vec3(-562.8, 699.7, 20.6), spawnPos: transform(-559.9, 705.4, 19.8, 243.0), pickupVar: 'skumbuy_pickup', removeFlagVar: 'remove_skumbuy_pickup' },
};

const AMBIENT_BANK_CASH_POSITIONS: Vec3[] = [
  vec3(-965.2795, -334.6384, 15.0),
  vec3(-965.3696, -333.3853, 15.0),
  vec3(-927.4954, -339.4821, 17.2),
  vec3(-930.0884, -339.5698, 17.2),
  vec3(-932.9709, -339.4713, 17.2),
];

const BODYGUARD_SPOTS: BodyguardSpot[] = [
  { spawn: transform(-403.7998, -558.5297, 17.9388, 170.5255), locate: vec2(-403.7675, -559.4329), charVar: 'gang_member_1' },
  { spawn: transform(-401.1314, -565.7331, 18.5404, 100.8949), locate: vec2(-402.1638, -565.7678) },
  { spawn: transform(-404.3082, -561.7204, 17.9388, 7.0257), locate: vec2(-404.3812, -561.1186) },
];

const STADIUM_POSTER_MODELS: number[] = [dthotring_a, dtbloodring_a, dtdirtring_a];
const STADIUM_POSTER_POS: Vec3 = vec3(-1037.08, 1340.258, 36.552);

// ---------------------------------------------------------------------------
// Module State
// ---------------------------------------------------------------------------

let createdAmbbankStuff = 0;
let setupArmyBaseStuff = 0;
let ambbankCash: Pickup[] = [];
let ambbankAlarm: Sound;

// ---------------------------------------------------------------------------
// World Progress & Ambient Loops
// ---------------------------------------------------------------------------

async function monitorWorldProgress(): Promise<void> {
  while (true) {
    await asyncWait(1000);
    if (!$.player1.isPlaying()) {
      continue;
    }

    if (ONMISSION == 0 && $.serg_mission3_start == 0) {
      if ($.flag_sergio_mission2_passed == 1 && $.flag_baron_mission2_passed == 1) {
        $.sergio_contact_blip.remove();
        $.sergio_contact_blip = addContactBlip(CONTACT_COORDS.sergio, RadarSprite.Avery);
        $.serg_mission3_start = 1;
      }
    }

    if ($.game_percentage < 100.0) {
      $.game_percentage = Stat.GetProgressPercentage();
    } else if ($.created_final_shirt == 0) {
      $.final_clothes = Pickup.CreateClothes(-382.6, -585.9, 25.3, 12);
      Text.PrintHelp('CUNTY');
      $.player1.increaseMaxHealth(50);
      $.player1.increaseMaxArmor(50);
      $.player1.addArmour(200);
      $.player1.setHealth(200);
      await asyncWait(5000);
      Text.PrintHelp('HELP61');
      $.created_final_shirt = 1;
    }

    if ($.robbed_every_shop == 15) {
      Stat.PlayerMadeProgress(1);
      $.robbed_every_shop = -1;
    }
  }
}

async function runAmbientBankLoop(): Promise<void> {
  let i: number;
  while (true) {
    await asyncWait($.mission_trigger_wait_time);

    if ($.flag_player_in_bank == 1) {
      if ($.player1.isPlaying() && createdAmbbankStuff == 0) {
        if (locatePlayerAnyMeans($.player1, vec3(-926.8099, -327.8378, 13.3894), vec3(4.0, 4.0, 4.0))) {
          $.player1.alterWantedLevelNoDrop(4);
          ambbankCash = [];
          for (i = 0; i < AMBIENT_BANK_CASH_POSITIONS.length; i++) {
            ambbankCash.push(
              Pickup.CreateMoney(
                AMBIENT_BANK_CASH_POSITIONS[i].x,
                AMBIENT_BANK_CASH_POSITIONS[i].y,
                AMBIENT_BANK_CASH_POSITIONS[i].z,
                500
              )
            );
          }
          ambbankAlarm = Sound.AddContinuous(-923.4324, -333.2397, 14.3816, ScriptSound.SoundBankAlarmLoop);
          createdAmbbankStuff = 1;
        }
      }
    } else if (createdAmbbankStuff == 1) {
      ambbankAlarm.remove();
      for (i = 0; i < ambbankCash.length; i++) {
        ambbankCash[i].remove();
      }
      ambbankCash = [];
      createdAmbbankStuff = 0;
    }
  }
}

function releaseBodyguard(
  spotIdx: number,
  chars: Char[],
  flags: number[],
  blips: Sphere[]
): void {
  if (flags[spotIdx] === 0) {
    return;
  }
  chars[spotIdx]?.markAsNoLongerNeeded();
  if (!$.player1.isPlaying() || !$.player1.isInInfoZone('gang1')) {
    flags[spotIdx] = 0;
  }
  blips[spotIdx]?.remove();
}

function updateBodyguardSpot(
  spotIdx: number,
  spot: BodyguardSpot,
  chars: Char[],
  flags: number[],
  blips: Sphere[]
): void {
  let ped: Char;
  if (ONMISSION != 0 || !$.player1.isPlaying()) {
    releaseBodyguard(spotIdx, chars, flags, blips);
    return;
  }

  if ($.player1.isInInfoZone('gang1')) {
    if (
      $.player1.isScoreGreater(6000) &&
      flags[spotIdx] === 0 &&
      Streaming.HasModelLoaded(PGA) &&
      Streaming.HasModelLoaded(UZI) &&
      !Camera.IsPointOnScreen(spot.spawn.x, spot.spawn.y, spot.spawn.z, 1.0)
    ) {
      ped = spawnPed(PedType.CivMale, PGA, spot.spawn);
      ped.setAsPlayerFriend($.player1, true);
      ped.setPersonality(PedStat.ToughGuy);
      ped.clearThreatSearch();
      ped.setNeverTargeted(true);
      ped.giveWeapon(WeaponType.Uzi, 9999);
      ped.setWaitState(WaitState.SitIdle, 60000000);
      ped.dontRemove();
      ped.setRunning(true);
      ped.setHealth(250);
      ped.setAccuracy(80);
      ped.setCanBeShotInVehicle(false);
      ped.setSuffersCriticalHits(false);
      chars[spotIdx] = ped;
      if (spot.charVar) {
        $[spot.charVar] = ped as any;
      }
      blips[spotIdx] = Sphere.Create(spot.locate.x, spot.locate.y, spot.spawn.z, 0.75);
      flags[spotIdx] = 1;
    }
  } else if (flags[spotIdx] < 2) {
    chars[spotIdx]?.markAsNoLongerNeeded();
    flags[spotIdx] = 0;
    blips[spotIdx]?.remove();
  }

  if (flags[spotIdx] === 1) {
    if (!Char.IsDead(chars[spotIdx])) {
      if (locatePlayerAnyMeans($.player1, vec3(spot.locate.x, spot.locate.y, spot.spawn.z), vec3(1.0, 1.0, 2.0))) {
        if ($.player1.isScoreGreater(2000)) {
          $.player1.addScore(-2000);
        }
        chars[spotIdx].followPlayer($.player1);
        chars[spotIdx].clearWaitState();
        blips[spotIdx].remove();
        flags[spotIdx] = 2;
      }
    } else {
      releaseBodyguard(spotIdx, chars, flags, blips);
    }
  }

  if (flags[spotIdx] === 2) {
    if (!Char.IsDead(chars[spotIdx]) && $.player1.locateAnyMeansChar2D(chars[spotIdx], 100.0, 100.0, false)) {
      if (!chars[spotIdx].isInPlayersGroup($.player1)) {
        chars[spotIdx].followPlayer($.player1);
      }
    } else {
      releaseBodyguard(spotIdx, chars, flags, blips);
    }
  }
}

async function runBodyguardLoop(): Promise<void> {
  let chars: Char[], flags: number[], blips: Sphere[], i: number;
  chars = [-1 as any, -1 as any, -1 as any];
  flags = [0, 0, 0];
  blips = [0 as any, 0 as any, 0 as any];
  $.gang_member_1 = -1 as any;
  $.percentage_of_game_complete = 0.0;

  while (true) {
    await asyncWait($.mission_trigger_wait_time);
    $.percentage_of_game_complete = Stat.GetProgressPercentage();

    while ($.percentage_of_game_complete == 100.0) {
      for (i = 0; i < BODYGUARD_SPOTS.length; i++) {
        await asyncWait(100);
        updateBodyguardSpot(i, BODYGUARD_SPOTS[i], chars, flags, blips);
      }
    }
  }
}

async function runArmyBaseLoop(): Promise<void> {
  while (true) {
    await asyncWait($.mission_trigger_wait_time);
    if (!$.player1.isPlaying()) {
      continue;
    }

    if ($.player1.isInInfoZone('AIRPORT') || $.player1.isInInfoZone('ARMYBAS')) {
      if (setupArmyBaseStuff === 0) {
        Gang.SetPedModels(GangType.Street, ARMY, ARMY);
        Game.SetThreatForPedType(PedType.Gang3, 1);
        Gang.SetWeapons(GangType.Street, WeaponType.M4, WeaponType.M4);
        Gang.SetAttackPlayerWithCops(GangType.Street, true);
        Streaming.RequestModel(ARMY);
        setupArmyBaseStuff = 1;
      }
      if (setupArmyBaseStuff === 1) {
        if (
          $.player1.isInModel(HUNTER) ||
          $.player1.isWearing('player6') ||
          $.player1.isInArea2D(-1682.2396, -179.9125, -1600.4482, -150.8878, false)
        ) {
          Game.ClearThreatForPedType(PedType.Gang3, 1);
        } else {
          Game.SetThreatForPedType(PedType.Gang3, 1);
        }
      }
    } else if (setupArmyBaseStuff === 1) {
      Gang.SetPedModels(GangType.Street, SGA, SGB);
      Game.ClearThreatForPedType(PedType.Gang3, 1);
      Gang.SetWeapons(GangType.Street, WeaponType.Pistol, WeaponType.Unarmed);
      Gang.SetAttackPlayerWithCops(GangType.Street, false);
      await asyncWait(0);
      await asyncWait(0);
      await asyncWait(0);
      if ($.flag_player_on_army_ped_mission == 0) {
        Streaming.MarkModelAsNoLongerNeeded(ARMY);
      }
      setupArmyBaseStuff = 0;
    }
  }
}

async function runStadiumLoop(): Promise<void> {
  let time: { hours: number; minutes: number };
  while (true) {
    await asyncWait($.mission_trigger_wait_time);
    time = Clock.GetTimeOfDay();
    $.hours_s = time.hours;
    $.minutes_s = time.minutes;

    if ($.hours_s > 19) {
      if (ONMISSION == 0) {
        if ($.player1.isPlaying() && $.player1.canStartMission()) {
          if ($.day_flag == 0) {
            $.day_flag = 1;
          }
          if ($.flag_stadium_doors == 1) {
            $.stadium_door_1.setHeading(90.0);
            $.stadium_door_2.setHeading(-90.0);
            $.flag_stadium_doors = 0;
          }
        }
      } else if ($.flag_stadium_doors == 0 && $.player1.isPlaying()) {
        if (!$.player1.isInArea3D(-1118.978, 1326.515, 19.076, -1108.978, 1335.515, 23.076, false)) {
          $.stadium_door_1.setHeading(0.0);
          $.stadium_door_2.setHeading(0.0);
          $.flag_stadium_doors = 1;
        }
      }
    } else {
      if ($.flag_stadium_doors == 0 && $.player1.isPlaying()) {
        if (!$.player1.isInArea3D(-1118.978, 1326.515, 19.076, -1108.978, 1335.515, 23.076, false)) {
          $.stadium_door_1.setHeading(0.0);
          $.stadium_door_2.setHeading(0.0);
          $.flag_stadium_doors = 1;
        }
      }
      if ($.day_flag == 1) {
        $.day_counter = ($.day_counter + 1) % 3;
        $.stadium_poster.delete();
        $.stadium_poster = createObjectAt(STADIUM_POSTER_MODELS[$.day_counter], STADIUM_POSTER_POS, true);
        World.SetTonightsEvent($.day_counter);
        $.day_flag = 0;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Safehouse Save Loops (16 properties unified)
// ---------------------------------------------------------------------------

async function runSaveMenuSequence(): Promise<void> {
  ONMISSION = 1;
  $.player1.setControl(false);
  Game.ActivateSaveMenu();
  await asyncWait(0);
  while (!Game.HasSaveGameFinished()) {
    await asyncWait(0);
  }
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(1000, Fade.Out);
  if ($.player1.isPlaying()) {
    $.player1.setHealth(200);
    $.player1.setControl(false);
  }
}

async function finishSaveRestore(): Promise<void> {
  if ($.player1.isPlaying()) {
    restoreCameraBehindPlayer();
  }
  await asyncWait(500);
  if ($.player1.isPlaying()) {
    $.player1.setControl(true);
    ONMISSION = 0;
  }
}

async function runSafehouseSaveLoop(def: SafehouseSaveDef): Promise<void> {
  let pickup: Pickup, hotelSpawn: Transform;
  hotelSpawn = transform(220.3, -1275.5, 11.0, 121.0);

  while (true) {
    await asyncWait(250);
    if (!$.player1.isPlaying() || !$.player1.isInZone(def.zone) || !$.player1.canStartMission()) {
      continue;
    }

    if (ONMISSION == 0) {
      if ($[def.removeFlagVar] == 0) {
        $[def.pickupVar] = createPickupAt(pickupsave, PickupType.Once, def.pickupPos) as any;
        $[def.removeFlagVar] = 1 as any;
      }

      pickup = $[def.pickupVar] as Pickup;
      if (pickup.hasBeenCollected()) {
        await runSaveMenuSequence();
        if ($.player1.isPlaying()) {
          pickup.remove();
          $[def.pickupVar] = createPickupAt(pickupsave, PickupType.Once, def.pickupPos) as any;
          Camera.DoFade(1000, Fade.In);

          if (def.isHotel && $.flag_hotel_mission1_passed == 0) {
            clearArea(hotelSpawn, 1.0);
            setPlayerTransform($.player1, hotelSpawn);
            setFixedCamera(vec3(223.301, -1277.655, 13.822), vec3(222.563, -1278.279, 13.565));
            Text.PrintHelp('HELP19');
            TIMERA = 0;
            while (TIMERA <= 2000) {
              await asyncWait(0);
              if (TIMERA > 500 && Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
                break;
              }
            }
            restoreCameraBehindPlayer();
          } else {
            clearArea(def.spawnPos, def.clearRadius ?? 1.0);
            setPlayerTransform($.player1, def.spawnPos);
          }
        }
        await finishSaveRestore();
      }
    } else if ($[def.removeFlagVar] == 1) {
      ($[def.pickupVar] as Pickup).remove();
      $[def.removeFlagVar] = 0 as any;
    }
  }
}

// ---------------------------------------------------------------------------
// Onboarding & Game Help Loop
// ---------------------------------------------------------------------------

async function runGameHelpLoop(): Promise<void> {
  while (true) {
    await asyncWait(0);
    if (!$.player1.isPlaying() || $.flag_intro_passed != 1) {
      continue;
    }

    if ($.print_first_help == 0) {
      await asyncWait(500);
      $.controlmode = Pad.GetControllerMode();
      Text.PrintHelp($.controlmode == 2 ? 'HELP26' : 'HELP21');
      await asyncWait(5000);
      Text.PrintHelp('HELP42');
      $.goto_hotel_contact_blip = Blip.AddForContactPoint(240.4, -1280.2, 10.0);
      Hud.FlashObject(HudObject.Radar);
      await asyncWait(3000);
      Hud.FlashObject(-1);
      TIMERB = 0;
      await asyncWait(3000);
      $.print_first_help = 1;
    } else {
      if ($.stop_in_marker == 0 && locatePlayerAnyMeans($.player1, vec3(240.4, -1280.2, 10.0), vec3(25.0, 25.0, 5.0))) {
        Text.PrintHelp('HELP44');
        await asyncWait(3000);
        $.stop_in_marker = 1;
      }

      if ($.player1.isPlaying()) {
        if ($.car_help_played == 0 && $.player1.isInAnyCar()) {
          await asyncWait(1000);
          $.controlmode = Pad.GetControllerMode();
          Text.PrintHelp($.controlmode == 3 ? 'HELP4_D' : 'HELP4_A');
          await asyncWait(4000);
          $.controlmode = Pad.GetControllerMode();
          Text.PrintHelp($.controlmode == 1 || $.controlmode == 3 ? 'HELP36' : 'HELP35');
          await asyncWait(4000);
          $.controlmode = Pad.GetControllerMode();
          Text.PrintHelp($.controlmode == 3 ? 'HELP5_D' : 'HELP5_A');
          await asyncWait(4000);
          $.controlmode = Pad.GetControllerMode();
          if ($.controlmode == 0 || $.controlmode == 1) Text.PrintHelp('HELP6_A');
          if ($.controlmode == 2) Text.PrintHelp('HELP6_C');
          if ($.controlmode == 3) Text.PrintHelp('HELP6_D');
          await asyncWait(4000);
          $.car_help_played = 1;
        } else if ($.storm_warning == 1) {
          if ($.player1.isPlaying() && $.player1.isOnAnyBike() && $.bike_help == 0) {
            await asyncWait(2000);
            if ($.player1.isPlaying()) {
              Text.PrintHelp($.controlmode == 0 ? 'HELP27' : 'HELP28');
            }
            $.bike_help = 1;
          }
          if ($.player1.isPlaying() && $.player1.isInAnyCar() && $.drive_by_help == 0) {
            if (
              $.player1.isCurrentWeapon(WeaponType.Tec9) ||
              $.player1.isCurrentWeapon(WeaponType.Uzi) ||
              $.player1.isCurrentWeapon(WeaponType.SilencedIngram) ||
              $.player1.isCurrentWeapon(WeaponType.Mp5)
            ) {
              Text.PrintHelp('HELP31');
              await asyncWait(5000);
              $.controlmode = Pad.GetControllerMode();
              Text.PrintHelp($.controlmode == 3 ? 'HELP33' : 'HELP32');
              await asyncWait(5000);
              Text.PrintHelp('HELP34');
              $.drive_by_help = 1;
            }
          }
        }
      }
    }

    if ($.player1.isPlaying() && $.print_save_game_help == 0 && $.view_of_ocean_view == 0) {
      if (
        $.player1.locateStoppedInCar3D(240.4, -1280.2, 10.0, 4.0, 4.0, 3.0, false) ||
        locatePlayerOnFoot($.player1, vec3(240.4, -1280.2, 10.0), vec3(4.0, 4.0, 3.0))
      ) {
        $.player1.setControl(false);
        setFixedCamera(vec3(264.334, -1311.16, 10.297), vec3(263.577, -1310.574, 10.589));
        await asyncWait(1000);
        Text.PrintHelp('HELP16');
        await asyncWait(3000);
        if ($.player1.isPlaying()) {
          $.player1.setControl(true);
        }
        restoreCameraBehindPlayer();
        $.goto_hotel_contact_blip.remove();
        if ($.flag_hotel_mission1_passed == 0) {
          $.goto_hotel_contact_blip = Blip.AddForContactPoint(CONTACT_COORDS.hotel.x, CONTACT_COORDS.hotel.y, CONTACT_COORDS.hotel.z);
        }
        $.view_of_ocean_view = 1;
      }
    }

    if ($.print_save_game_help == 0 && ONMISSION == 0 && $.flag_player_in_hotel == 1 && $.player1.isPlaying()) {
      if (locatePlayerAnyMeans($.player1, vec3(225.0, -1277.3, 11.5), vec3(2.5, 2.5, 3.0))) {
        $.goto_hotel_contact_blip.remove();
        if ($.flag_hotel_mission1_passed == 0) {
          $.goto_hotel_contact_blip = Blip.AddForContactPoint(CONTACT_COORDS.hotel.x, CONTACT_COORDS.hotel.y, CONTACT_COORDS.hotel.z);
        }
        $.player1.setControl(false);
        setFixedCamera(vec3(223.301, -1277.655, 13.822), vec3(222.578, -1277.013, 13.565));

        saveHelpSeq: {
          Text.PrintHelp('S_PROMP');
          TIMERA = 0;
          while (TIMERA <= 1000) {
            await asyncWait(0);
            if ($.player1.isPlaying()) $.player1.setControl(false);
          }
          TIMERA = 0;
          while (TIMERA <= 2000) {
            await asyncWait(0);
            if ($.player1.isPlaying()) $.player1.setControl(false);
            if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) break saveHelpSeq;
          }
          Camera.SetInterpolationParameters(0.0, 1500);
          setFixedCamera(vec3(223.301, -1277.655, 13.822), vec3(222.563, -1278.279, 13.565), SwitchType.Interpolation);
          TIMERA = 0;
          while (TIMERA <= 1500) {
            await asyncWait(0);
            if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) break saveHelpSeq;
          }
          Text.PrintHelp('HELP19');
          TIMERA = 0;
          while (TIMERA <= 4000) {
            await asyncWait(0);
            if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) break saveHelpSeq;
          }
        }

        if ($.player1.isPlaying()) {
          $.player1.setControl(true);
        }
        restoreCameraBehindPlayer();
        $.print_save_game_help = 1;
      }
    }

    if ($.flag_hotel_mission1_passed == 1 && $.print_help_for_radar == 0) {
      addShortRangeContactBlip(vec3(219.8, -1273.5, 11.0), RadarSprite.Savehouse);
      $.hotel_contact_blip = addShortRangeContactBlip(vec3(219.8, -1273.5, 11.0), RadarSprite.Savehouse);
      $.hotel_contact_blip.changeDisplay(2);
      if ($.player1.isPlaying()) $.player1.setControl(false);
      await waitForFade();
      if ($.player1.isPlaying()) $.scplayer.setObjNoObj();
      if ($.player1.isPlaying()) $.player1.setControl(true);
      Text.PrintHelp('HELP14');
      Hud.FlashObject(HudObject.Radar);
      await asyncWait(2000);
      Hud.FlashObject(-1);
      $.print_help_for_radar = 1;
    }

    if ($.print_help_for_radar == 1 && $.car_help_played == 1 && $.camera_help_played == 0) {
      await asyncWait(4000);
      $.controlmode = Pad.GetControllerMode();
      Text.PrintHelp($.controlmode == 1 ? 'HELP57' : 'HELP56');
      $.camera_help_played = 1;
    }

    if (
      $.drive_by_help == 1 &&
      $.bike_help == 1 &&
      $.print_help_for_radar == 1 &&
      $.camera_help_played == 1 &&
      $.police_bribe_help == 1 &&
      $.wanted_help == 1 &&
      $.wasted_help == 1
    ) {
      $.wasted_help1.remove();
      $.wasted_help2.remove();
      $.busted_help1.remove();
      $.busted_help2.remove();
      return;
    }

    if ($.flag_baron_mission2_passed == 1) {
      $.wasted_help1.remove();
      $.wasted_help2.remove();
      $.busted_help1.remove();
      $.busted_help2.remove();
      await asyncWait(3000);
      Text.PrintHelp('BRID_OP');
      return;
    }

    if ($.wasted_help == 0 && ($.wasted_help1.hasBeenCollected() || $.wasted_help2.hasBeenCollected())) {
      if ($.player1.isPlaying()) {
        $.wasted_help1.remove();
        $.wasted_help2.remove();
        Text.PrintHelp('HEAL_B');
        await asyncWait(5000);
        Text.PrintHelp('HEAL_C');
        await asyncWait(5000);
        Text.PrintHelp('HEAL_E');
        $.wasted_help = 1;
      }
    }

    if ($.wanted_help == 0 && ($.busted_help1.hasBeenCollected() || $.busted_help2.hasBeenCollected())) {
      if ($.player1.isPlaying()) {
        $.busted_help1.remove();
        $.busted_help2.remove();
        Text.PrintHelp('WANT_G');
        await asyncWait(5000);
        Text.PrintHelp('WANT_H');
        await asyncWait(5000);
        Text.PrintHelp('WANT_I');
        await asyncWait(5000);
        Text.PrintHelp('WANT_A');
        await asyncWait(5000);
        Text.PrintHelp('WANT_B');
        await asyncWait(5000);
        Text.PrintHelp('WANT_F');
        $.wanted_help = 1;
      }
    }

    if ($.police_bribe_help == 0) {
      if (
        $.beach_bribe1.hasBeenCollected() ||
        $.beach_bribe2.hasBeenCollected() ||
        $.beach_bribe3.hasBeenCollected() ||
        $.beach_bribe4.hasBeenCollected() ||
        $.beach_bribe5.hasBeenCollected() ||
        $.beach_bribe6.hasBeenCollected() ||
        $.porn_bribe1.hasBeenCollected() ||
        $.main_bribe1.hasBeenCollected() ||
        $.main_bribe2.hasBeenCollected() ||
        $.main_bribe3.hasBeenCollected() ||
        $.main_bribe4.hasBeenCollected() ||
        $.main_bribe5.hasBeenCollected() ||
        $.main_bribe6.hasBeenCollected()
      ) {
        if ($.player1.isPlaying()) {
          Text.PrintHelp('BRIBE1');
          $.police_bribe_help = 1;
        }
      }
    }

    if ($.wanted_star_help == 0 && Hud.AreWantedStarsFlashing()) {
      await asyncWait(5000);
      if ($.player1.isPlaying()) {
        Text.PrintHelp('WANT_L');
        $.wanted_star_help = 1;
      }
    }

    if ($.car_help_played == 1 && $.storm_warning == 0 && $.player1.isPlaying() && $.player1.isInAnyCar()) {
      Audio.PlayAnnouncement(AnnouncementTrack.BridgeClosed);
      Text.PrintHelp('BRID_CL');
      $.storm_warning = 1;
    }
  }
}

// ---------------------------------------------------------------------------
// New-Game World Setup
// ---------------------------------------------------------------------------

function createWorldGarages(): void {
  let i: number, g: GarageDef, handle: Garage;
  for (i = 0; i < WORLD_GARAGES.length; i++) {
    g = WORLD_GARAGES[i];
    handle = Garage.Create(g.x1, g.y1, g.z1, g.x2, g.y2, g.x3, g.y3, g.z2, g.type);
    if (g.rotating) handle.setRotatingDoor();
    if (g.noCam) handle.noSpecialCameraForThisGarage();
    if (g.maxCars !== undefined) handle.setMaximumNumberOfCars(g.maxCars);
    $[g.varKey] = handle as any;
  }
}

function initPropertyPrices(): void {
  $.boatbuy_price = 10000;
  $.boatyard_revenue = 2000;
  $.boatyard_asset_acquired = 0;

  $.icebuy_price = 20000;
  $.icecream_revenue = 3000;
  $.icecream_asset_acquired = 0;

  $.strpbuy_price = 30000;
  $.stripclub_revenue = 4000;
  $.stripclub_asset_acquired = 0;

  $.taxibuy_price = 40000;
  $.taxifirm_revenue = 5000;
  $.taxifirm_asset_acquired = 0;

  $.carbuy_price = 50000;
  $.showroom_revenue = 1500;
  $.showroom_asset_acquired = 0;

  $.pornbuy_price = 60000;
  $.porn_revenue = 7000;
  $.porn_asset_acquired = 0;

  $.printworks_price = 70000;
  $.printworks_revenue = 8000;

  $.bankbuy_price = 120000;
  $.malibu_revenue = 10000;
  $.malibu_asset_acquired = 0;

  $.skumbuy_price = 1000;
  $.vcptbuy_price = 2500;
  $.washbuy_price = 3000;
  $.lnkvbuy_price = 6000;
  $.ochebuy_price = 7000;
  $.nbmnbuy_price = 8000;
  $.hycobuy_price = 14000;
}

async function initNewGameWorld(): Promise<void> {
  let i: number, gen: CarGenerator, blip: Blip, prop: PropertyDef, yachtPos: Vec3;

  verbose('[*] Starting a new game.');
  Camera.DoFade(0, Fade.Out);
  Stat.SetTotalNumberOfMissions(0);
  Stat.SetProgressTotal(0);
  Game.SetMaxWantedLevel(4);
  Game.SetCollectableTotal(0);
  Clock.SetTimeOfDay(22, 0);

  Streaming.RequestCollision(83.0, -849.8);
  Streaming.LoadScene(83.0, -849.8, 9.3);

  await inital();
  await asyncWait(0);

  $.stadium_door_1 = createObjectAt(dtn_staddoora, vec3(-1109.615, 1330.097, 20.372), true);
  $.stadium_door_2 = createObjectAt(dtn_staddoorb, vec3(-1109.615, 1331.932, 20.372), true);
  $.stadium_poster = createObjectAt(dthotring_a, STADIUM_POSTER_POS, true);
  $.remove_carshow_pickup = 0;

  for (i = 0; i < POLICE_BRIBE_LOCATIONS.length; i++) {
    $[POLICE_BRIBE_LOCATIONS[i].varKey] = createPickupAt(bribe, PickupType.OnStreetSlow, POLICE_BRIBE_LOCATIONS[i].pos) as any;
  }

  for (i = 0; i < PRIZE_CAR_GENERATORS.length; i++) {
    gen = CarGenerator.Create(
      PRIZE_CAR_GENERATORS[i].pos.x,
      PRIZE_CAR_GENERATORS[i].pos.y,
      PRIZE_CAR_GENERATORS[i].pos.z,
      PRIZE_CAR_GENERATORS[i].pos.heading,
      PRIZE_CAR_GENERATORS[i].model,
      -1,
      -1,
      PRIZE_CAR_GENERATORS[i].forceSpawn,
      0,
      0,
      0,
      10000
    );
    gen.switch(0);
    $[PRIZE_CAR_GENERATORS[i].varKey] = gen as any;
  }

  $.porn_north_gate_closed = createObjectAt(ci_gatesclosed, vec3(11.697, 963.176, 12.258), true);
  $.porn_south_gate_closed = createObjectAt(ci_backgateclose, vec3(-11.853, 884.06, 13.542), true);

  for (i = 0; i < ASSASSIN_PHONE_LOCATIONS.length; i++) {
    $[ASSASSIN_PHONE_LOCATIONS[i].varKey] = Phone.Grab(
      ASSASSIN_PHONE_LOCATIONS[i].pos.x,
      ASSASSIN_PHONE_LOCATIONS[i].pos.y
    ) as any;
  }

  syncStaticCoordsToGlobals();

  $.the_sergio_blip = RadarSprite.Avery;
  $.the_taxiwar_blip = RadarSprite.Kcabs;
  $.the_lawyer_blip = RadarSprite.Lawyer;
  $.the_kent_blip = RadarSprite.Kent;
  $.the_general_blip = RadarSprite.Cortez;
  $.the_baron_blip = RadarSprite.Diaz;
  $.the_bankjob_blip = RadarSprite.Malibuclub;
  $.the_phil_blip = RadarSprite.Phil;
  $.the_porn_blip = RadarSprite.Film;
  $.the_protection_blip = RadarSprite.Tommy;
  $.the_counter_blip = RadarSprite.Printworks;
  $.the_biker_blip = RadarSprite.Bikers;
  $.the_rock_blip = RadarSprite.Lovefist;
  $.the_cuban_blip = RadarSprite.Cubans;
  $.the_haitian_blip = RadarSprite.Haitians;
  $.the_assasin_blip = RadarSprite.Phone;

  for (i = 0; i < CONTACT_BLIPS.length; i++) {
    blip = addContactBlip(CONTACT_BLIPS[i].pos, CONTACT_BLIPS[i].sprite);
    blip.remove();
    $[CONTACT_BLIPS[i].varKey] = blip as any;
  }

  initPropertyPrices();

  for (i = 0; i < HELP_INFO_PICKUPS.length; i++) {
    $[HELP_INFO_PICKUPS[i].varKey] = createPickupAt(INFO, PickupType.Once, HELP_INFO_PICKUPS[i].pos) as any;
  }

  for (i = 0; i < LOCKED_PROPERTIES.length; i++) {
    prop = LOCKED_PROPERTIES[i];
    $[prop.varKey] = Pickup.CreateLockedProperty(prop.pos.x, prop.pos.y, prop.pos.z, prop.key) as any;
  }

  for (i = 0; i < FOR_SALE_PROPERTIES.length; i++) {
    prop = FOR_SALE_PROPERTIES[i];
    $[prop.varKey] = Pickup.CreateForSaleProperty(prop.pos.x, prop.pos.y, prop.pos.z, $[prop.priceKey!] as number, prop.key) as any;
    blip = addShortRangeContactBlip(prop.pos, RadarSprite.Property);
    blip.remove();
    $[prop.blipKey!] = blip as any;
  }

  createWorldGarages();

  $.spray_taxi = Blip.AddSpriteForCoord($.spray_taxi_indx, $.spray_taxi_indy, $.spray_taxi_indz, RadarSprite.Spray);
  $.spray_taxi.remove();

  // Colonel Cortez's yacht
  await asyncWait(0);
  $.the_path_spline = ObjectPath.Initialise(0, 90.0);
  yachtPos = vec3(-375.499, -1322.31, 9.81124);
  $.the_yacht = createObjectAt(yt_main_body, yachtPos, true);
  $.the_yacht2 = createObjectAt(yt_main_body2, yachtPos, true);
  $.the_yacht4 = createObjectAt(yt_doors14, yachtPos, true);
  $.the_yacht5 = createObjectAt(yt_tmp_boat, yachtPos, true);
  $.the_yacht6 = createObjectAt(lodmain_body, yachtPos, true);

  new ObjectPath(+$.the_yacht).start($.the_path_spline as any);
  new ObjectPath(+$.the_yacht2).start($.the_path_spline as any);
  new ObjectPath(+$.the_yacht4).start($.the_path_spline as any);
  new ObjectPath(+$.the_yacht5).start($.the_path_spline as any);
  new ObjectPath(+$.the_yacht6).start($.the_path_spline as any);
  $.the_path_spline.setSpeed(0.0);

  await asyncWait(0);
  await asyncWait(0);

  $.the_yacht8 = createObjectAt(yacht_chunk_kb, vec3($.the_yacht_x, $.the_yacht_y, $.the_yacht_z), true);
  $.the_yacht7 = createObjectAt(yt_gangplnk_tmp, vec3($.the_yacht_x, $.the_yacht_y, $.the_yacht_z), true);
  $.save_schema_version = CURRENT_SAVE_SCHEMA_VERSION;
}

// ---------------------------------------------------------------------------
// Entry Point & Lifecycle
// ---------------------------------------------------------------------------

async function startWhen(cond: () => boolean, fn: () => Promise<void>): Promise<void> {
  while (!cond()) {
    await asyncWait(1000);
  }
  return await fn();
}

export async function main(): Promise<void> {
  await run_on_newgame(initNewGameWorld);
  await wait_for('_flag_intro_passed');
  await asyncWait(0);

  if ($._flag_is_loaded_game) {
    verbose('[*] Restoring loaded save game.');
    migrateSave();
    ONMISSION = 0;
    if ($.remove_hotel_pickup == 1) {
      $.hotel_save_pickup.remove();
      $.remove_hotel_pickup = 0;
    }
    if ($.player1.isPlaying()) {
      if (locatePlayerOnFoot($.player1, vec3(219.3, -1273.5, 11.5), vec3(1.5, 1.5, 2.0))) {
        clearArea(SAFEHOUSE_SAVES.hotel.spawnPos, 1.0);
        setPlayerTransform($.player1, SAFEHOUSE_SAVES.hotel.spawnPos);
      }
      restoreCameraBehindPlayer();
      $.player1.setControl(true);
      Camera.DoFade(1000, Fade.In);
    }
  } else if ($.player1.isPlaying()) {
    Weather.ForceNow(WeatherType.Sunny);
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.undress('player');
      Streaming.LoadAllModelsNow();
      if (!Char.IsDead($.scplayer)) {
        $.scplayer.dress();
      }
    }
    Camera.DoFade(1000, Fade.In);
    if ($.player1.isPlaying()) {
      Streaming.SetAreaVisible(Interior.MainMap);
      $.player1.setControl(true);
    }
    Weather.Release();
    $._flag_is_loaded_game = 1;
  }

  runSafehouseSaveLoop(SAFEHOUSE_SAVES.hotel);
  runStadiumLoop();
  setupArmyBaseStuff = 0;
  runArmyBaseLoop();

  startWhen(() => $.flag_bankjob_mission4_passed == 1, () => {
    createdAmbbankStuff = 0;
    return runAmbientBankLoop();
  });
  startWhen(() => $.flag_finale_mission2_passed == 1, runBodyguardLoop);
  startWhen(() => $.flag_baron_mission5_passed == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.mansion));
  startWhen(() => $._flag_bought_printworks == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.printers));
  startWhen(() => $._flag_bought_filmstudio == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.porn));
  startWhen(() => $.flag_bought_malibu == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.malibu));
  startWhen(() => $._flag_bought_poleposition == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.strpbuy));
  startWhen(() => $.elswanko_bought == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.nbmn));
  startWhen(() => $.links_view_bought == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.lnkv));
  startWhen(() => $.hyman_condo_bought == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.hyco));
  startWhen(() => $.ocean_heights_bought == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.oche));
  startWhen(() => $.washington_1102_bought == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.wash));
  startWhen(() => $.vice_point_3321_bought == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.vcpt));
  startWhen(() => $.skumole_bought == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.skum));
  startWhen(() => $._flag_bought_carshowroom == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.carshow));
  startWhen(() => $._flag_bought_icecream == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.icecream));
  startWhen(() => $._flag_bought_taxico == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.taxiwar));
  startWhen(() => $._flag_bought_boatyard == 1, () => runSafehouseSaveLoop(SAFEHOUSE_SAVES.boatbuy));

  runGameHelpLoop();
  startInteriors();
  startSecurity();
  startRobbing();
  startImport();
  startPickups();
  startCargen();
  startRampage();
  startAudio();
  startGates();
  startAmmu();
  startMobile();
  startBus();
  startHj();
  startUsj();
  startJunkfud();

  return await monitorWorldProgress();
}

main();
