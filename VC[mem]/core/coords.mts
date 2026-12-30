import { $ } from '../utils';
import { type Vec3, vec3 } from './types.mts';

/** Static story/contact mission trigger coordinates. */
export const CONTACT_COORDS = {
  hotel: vec3(209.5, -1288.9, 12.4),
  lawyer: vec3(119.2, -826.9, 9.7),
  kent: vec3(488.6, -75.4, 10.4),
  general: vec3(-246.6, -1360.5, 7.3),
  baron: vec3(-378.5, -551.3, 18.2),
  baron2: vec3(-244.6, -491.3, 10.6),
  sergio: vec3(257.1, -231.7, 10.0),
  bankjob: vec3(463.9, -58.5, 10.5),
  phil: vec3(-1101.1, 343.2, 10.2),
  porn: vec3(-69.4, 932.7, 9.9),
  counter: vec3(-1062.6, -278.8, 11.0),
  bikers: vec3(-597.3, 652.9, 10.0),
  rock: vec3(-875.5, 1159.3, 10.2),
  cuban: vec3(-1170.0, -606.9, 10.6),
  haitian: vec3(-962.4, 143.0, 8.2),
  taxiwar: vec3(-1003.1, 207.0, 10.0),
  icecream: vec3(-865.9, -571.9, 11.0),
} as const;

/** Static safehouse purchase pickup coordinates. */
export const SAFEHOUSE_BUY_COORDS = {
  lnkvbuy: vec3(304.5, 376.3, 12.7),
  hycobuy: vec3(-834.8, 1306.9, 11.0),
  ochebuy: vec3(14.0, -1500.7, 12.7),
  washbuy: vec3(88.5, -804.7, 11.2),
  vcptbuy: vec3(531.4, 1273.7, 17.6),
  skumbuy: vec3(-560.1, 703.6, 20.5),
  nbmnbuy: vec3(428.4, 605.9, 12.2),
} as const;

/** Static asset property purchase pickup coordinates. */
export const PROPERTY_BUY_COORDS = {
  printbuy: vec3(-1059.6, -274.5, 11.4),
  carbuy: vec3(-1007.3, -869.9, 12.8),
  pornbuy: vec3(15.2, 962.6, 10.9),
  icebuy: vec3(-864.3, -576.6, 11.0),
  taxibuy: vec3(-1011.7, 203.9, 11.2),
  bankbuy: vec3(487.2, -81.5, 11.4),
  boatbuy: vec3(-685.8, -1495.6, 12.5),
  strpbuy: vec3(99.5, -1468.5, 9.9),
} as const;

/** Static asset cash-revenue pickup coordinates. */
export const CASH_PICKUP_COORDS = {
  porncash: vec3(-1.9, 959.9, 10.9),
  boatcash: vec3(-640.8, -1491.8, 13.7),
  taxicash: vec3(-997.1, 189.8, 11.4),
} as const;

/** Static weapon and hardware shop coordinates. */
export const SHOP_COORDS = {
  ammu1: vec3(-63.4, -1481.8, 9.4),
  ammu2: vec3(364.9, 1055.7, 18.2),
  ammu3: vec3(-677.0, 1205.6, 10.0),
  hard1: vec3(202.7, -474.1, 10.1),
  hard2: vec3(364.9, 1078.0, 18.0),
  hard3: vec3(-967.5, -693.2, 10.3),
} as const;

/** Static chopper checkpoint race start coordinates. */
export const HELI_COORDS = {
  heli1: vec3(-569.1451, 851.0923, 22.8402),
  heli2: vec3(28.4463, -1311.7614, 16.4712),
  heli3: vec3(375.845, 332.9194, 11.5155),
  heli4: vec3(-886.5938, 236.5693, 13.9773),
} as const;

/** Static assassin payphone coordinates. */
export const ASSASSIN_PHONE_COORDS = {
  ass1: vec3(36.798, -1024.404, 9.451),
  ass2: vec3(482.5293, 244.276, 10.09),
  ass3: vec3(38.244, -1024.251, 9.451),
  ass4: vec3(-1481.8719, -825.3049, 13.8777),
  ass5: vec3(-978.0145, -530.7043, 9.9513),
} as const;

export const BMX_START_COORD: Vec3 = vec3(-425.0, 1410.0, 10.0);

export const LEGACY_SAVE_COORDS = {
  indSave: vec3(893.5, -306.1, -100.0),
  comSave: vec3(103.0, -484.2, -100.0),
  subSave: vec3(-665.0, -6.5, -100.0),
  sprayTaxiInd: vec3(925.0, -359.5, -100.0),
  sprayTaxiCom: vec3(379.0, -493.8, -100.0),
  sprayTaxiSub: vec3(-1128.0, 32.58, -100.0),
} as const;

function writeVec3(setFn: (v: Vec3) => void, v: Vec3): void {
  setFn(v);
}

/** Populate legacy `$` global float coordinates so un-migrated scripts work on new games & loaded saves. */
export function syncStaticCoordsToGlobals(): void {
  $.one_sixteenth = 0.0625;
  $.one_thirtysecond = $.one_sixteenth / 2.0;
  $.one_sixtyfourth = $.one_thirtysecond / 2.0;

  $.bmx_1_x = BMX_START_COORD.x;
  $.bmx_1_y = BMX_START_COORD.y;
  $.bmx_1_z = BMX_START_COORD.z;

  $.heli1x = HELI_COORDS.heli1.x;
  $.heli1y = HELI_COORDS.heli1.y;
  $.heli1z = HELI_COORDS.heli1.z;
  $.heli2x = HELI_COORDS.heli2.x;
  $.heli2y = HELI_COORDS.heli2.y;
  $.heli2z = HELI_COORDS.heli2.z;
  $.heli3x = HELI_COORDS.heli3.x;
  $.heli3y = HELI_COORDS.heli3.y;
  $.heli3z = HELI_COORDS.heli3.z;
  $.heli4x = HELI_COORDS.heli4.x;
  $.heli4y = HELI_COORDS.heli4.y;
  $.heli4z = HELI_COORDS.heli4.z;

  $.baron2x = CONTACT_COORDS.baron2.x;
  $.baron2y = CONTACT_COORDS.baron2.y;
  $.baron2z = CONTACT_COORDS.baron2.z;

  $.ammu1x = SHOP_COORDS.ammu1.x;
  $.ammu1y = SHOP_COORDS.ammu1.y;
  $.ammu1z = SHOP_COORDS.ammu1.z;
  $.ammu2x = SHOP_COORDS.ammu2.x;
  $.ammu2y = SHOP_COORDS.ammu2.y;
  $.ammu2z = SHOP_COORDS.ammu2.z;
  $.ammu3x = SHOP_COORDS.ammu3.x;
  $.ammu3y = SHOP_COORDS.ammu3.y;
  $.ammu3z = SHOP_COORDS.ammu3.z;

  $.hard1x = SHOP_COORDS.hard1.x;
  $.hard1y = SHOP_COORDS.hard1.y;
  $.hard1z = SHOP_COORDS.hard1.z;
  $.hard2x = SHOP_COORDS.hard2.x;
  $.hard2y = SHOP_COORDS.hard2.y;
  $.hard2z = SHOP_COORDS.hard2.z;
  $.hard3x = SHOP_COORDS.hard3.x;
  $.hard3y = SHOP_COORDS.hard3.y;
  $.hard3z = SHOP_COORDS.hard3.z;

  $.ass_1_x = ASSASSIN_PHONE_COORDS.ass1.x;
  $.ass_1_y = ASSASSIN_PHONE_COORDS.ass1.y;
  $.ass_1_z = ASSASSIN_PHONE_COORDS.ass1.z;
  $.ass_2_x = ASSASSIN_PHONE_COORDS.ass2.x;
  $.ass_2_y = ASSASSIN_PHONE_COORDS.ass2.y;
  $.ass_2_z = ASSASSIN_PHONE_COORDS.ass2.z;
  $.ass_3_x = ASSASSIN_PHONE_COORDS.ass3.x;
  $.ass_3_y = ASSASSIN_PHONE_COORDS.ass3.y;
  $.ass_3_z = ASSASSIN_PHONE_COORDS.ass3.z;
  $.ass_4_x = ASSASSIN_PHONE_COORDS.ass4.x;
  $.ass_4_y = ASSASSIN_PHONE_COORDS.ass4.y;
  $.ass_4_z = ASSASSIN_PHONE_COORDS.ass4.z;
  $.ass_5_x = ASSASSIN_PHONE_COORDS.ass5.x;
  $.ass_5_y = ASSASSIN_PHONE_COORDS.ass5.y;
  $.ass_5_z = ASSASSIN_PHONE_COORDS.ass5.z;

  $.ind_savex = LEGACY_SAVE_COORDS.indSave.x;
  $.ind_savey = LEGACY_SAVE_COORDS.indSave.y;
  $.ind_savez = LEGACY_SAVE_COORDS.indSave.z;
  $.com_savex = LEGACY_SAVE_COORDS.comSave.x;
  $.com_savey = LEGACY_SAVE_COORDS.comSave.y;
  $.com_savez = LEGACY_SAVE_COORDS.comSave.z;
  $.sub_savex = LEGACY_SAVE_COORDS.subSave.x;
  $.sub_savey = LEGACY_SAVE_COORDS.subSave.y;
  $.sub_savez = LEGACY_SAVE_COORDS.subSave.z;

  $.spray_taxi_indx = LEGACY_SAVE_COORDS.sprayTaxiInd.x;
  $.spray_taxi_indy = LEGACY_SAVE_COORDS.sprayTaxiInd.y;
  $.spray_taxi_indz = LEGACY_SAVE_COORDS.sprayTaxiInd.z;
  $.spray_taxi_comx = LEGACY_SAVE_COORDS.sprayTaxiCom.x;
  $.spray_taxi_comy = LEGACY_SAVE_COORDS.sprayTaxiCom.y;
  $.spray_taxi_comz = LEGACY_SAVE_COORDS.sprayTaxiCom.z;
  $.spray_taxi_subx = LEGACY_SAVE_COORDS.sprayTaxiSub.x;
  $.spray_taxi_suby = LEGACY_SAVE_COORDS.sprayTaxiSub.y;
  $.spray_taxi_subz = LEGACY_SAVE_COORDS.sprayTaxiSub.z;

  $.lnkvbuyx = SAFEHOUSE_BUY_COORDS.lnkvbuy.x;
  $.lnkvbuyy = SAFEHOUSE_BUY_COORDS.lnkvbuy.y;
  $.lnkvbuyz = SAFEHOUSE_BUY_COORDS.lnkvbuy.z;
  $.hycobuyx = SAFEHOUSE_BUY_COORDS.hycobuy.x;
  $.hycobuyy = SAFEHOUSE_BUY_COORDS.hycobuy.y;
  $.hycobuyz = SAFEHOUSE_BUY_COORDS.hycobuy.z;
  $.ochebuyx = SAFEHOUSE_BUY_COORDS.ochebuy.x;
  $.ochebuyy = SAFEHOUSE_BUY_COORDS.ochebuy.y;
  $.ochebuyz = SAFEHOUSE_BUY_COORDS.ochebuy.z;
  $.washbuyx = SAFEHOUSE_BUY_COORDS.washbuy.x;
  $.washbuyy = SAFEHOUSE_BUY_COORDS.washbuy.y;
  $.washbuyz = SAFEHOUSE_BUY_COORDS.washbuy.z;
  $.vcptbuyx = SAFEHOUSE_BUY_COORDS.vcptbuy.x;
  $.vcptbuyy = SAFEHOUSE_BUY_COORDS.vcptbuy.y;
  $.vcptbuyz = SAFEHOUSE_BUY_COORDS.vcptbuy.z;
  $.skumbuyx = SAFEHOUSE_BUY_COORDS.skumbuy.x;
  $.skumbuyy = SAFEHOUSE_BUY_COORDS.skumbuy.y;
  $.skumbuyz = SAFEHOUSE_BUY_COORDS.skumbuy.z;
  $.nbmnbuyx = SAFEHOUSE_BUY_COORDS.nbmnbuy.x;
  $.nbmnbuyy = SAFEHOUSE_BUY_COORDS.nbmnbuy.y;
  $.nbmnbuyz = SAFEHOUSE_BUY_COORDS.nbmnbuy.z;

  $.hotelx = CONTACT_COORDS.hotel.x;
  $.hotely = CONTACT_COORDS.hotel.y;
  $.hotelz = CONTACT_COORDS.hotel.z;
  $.sergiox = CONTACT_COORDS.sergio.x;
  $.sergioy = CONTACT_COORDS.sergio.y;
  $.sergioz = CONTACT_COORDS.sergio.z;
  $.generalx = CONTACT_COORDS.general.x;
  $.generaly = CONTACT_COORDS.general.y;
  $.generalz = CONTACT_COORDS.general.z;
  $.baronx = CONTACT_COORDS.baron.x;
  $.barony = CONTACT_COORDS.baron.y;
  $.baronz = CONTACT_COORDS.baron.z;
  $.bankjobx = CONTACT_COORDS.bankjob.x;
  $.bankjoby = CONTACT_COORDS.bankjob.y;
  $.bankjobz = CONTACT_COORDS.bankjob.z;
  $.philx = CONTACT_COORDS.phil.x;
  $.phily = CONTACT_COORDS.phil.y;
  $.philz = CONTACT_COORDS.phil.z;
  $.pornx = CONTACT_COORDS.porn.x;
  $.porny = CONTACT_COORDS.porn.y;
  $.pornz = CONTACT_COORDS.porn.z;
  $.counterx = CONTACT_COORDS.counter.x;
  $.countery = CONTACT_COORDS.counter.y;
  $.counterz = CONTACT_COORDS.counter.z;
  $.lawyerx = CONTACT_COORDS.lawyer.x;
  $.lawyery = CONTACT_COORDS.lawyer.y;
  $.lawyerz = CONTACT_COORDS.lawyer.z;
  $.kentx = CONTACT_COORDS.kent.x;
  $.kenty = CONTACT_COORDS.kent.y;
  $.kentz = CONTACT_COORDS.kent.z;
  $.bikersx = CONTACT_COORDS.bikers.x;
  $.bikersy = CONTACT_COORDS.bikers.y;
  $.bikersz = CONTACT_COORDS.bikers.z;
  $.rockx = CONTACT_COORDS.rock.x;
  $.rocky = CONTACT_COORDS.rock.y;
  $.rockz = CONTACT_COORDS.rock.z;
  $.cubanx = CONTACT_COORDS.cuban.x;
  $.cubany = CONTACT_COORDS.cuban.y;
  $.cubanz = CONTACT_COORDS.cuban.z;
  $.haitianx = CONTACT_COORDS.haitian.x;
  $.haitiany = CONTACT_COORDS.haitian.y;
  $.haitianz = CONTACT_COORDS.haitian.z;
  $.taxiwarx = CONTACT_COORDS.taxiwar.x;
  $.taxiwary = CONTACT_COORDS.taxiwar.y;
  $.taxiwarz = CONTACT_COORDS.taxiwar.z;
  $.icecreamx = CONTACT_COORDS.icecream.x;
  $.icecreamy = CONTACT_COORDS.icecream.y;
  $.icecreamz = CONTACT_COORDS.icecream.z;

  $.printbuyx = PROPERTY_BUY_COORDS.printbuy.x;
  $.printbuyy = PROPERTY_BUY_COORDS.printbuy.y;
  $.printbuyz = PROPERTY_BUY_COORDS.printbuy.z;
  $.carbuyx = PROPERTY_BUY_COORDS.carbuy.x;
  $.carbuyy = PROPERTY_BUY_COORDS.carbuy.y;
  $.carbuyz = PROPERTY_BUY_COORDS.carbuy.z;
  $.pornbuyx = PROPERTY_BUY_COORDS.pornbuy.x;
  $.pornbuyy = PROPERTY_BUY_COORDS.pornbuy.y;
  $.pornbuyz = PROPERTY_BUY_COORDS.pornbuy.z;
  $.icebuyx = PROPERTY_BUY_COORDS.icebuy.x;
  $.icebuyy = PROPERTY_BUY_COORDS.icebuy.y;
  $.icebuyz = PROPERTY_BUY_COORDS.icebuy.z;
  $.taxibuyx = PROPERTY_BUY_COORDS.taxibuy.x;
  $.taxibuyy = PROPERTY_BUY_COORDS.taxibuy.y;
  $.taxibuyz = PROPERTY_BUY_COORDS.taxibuy.z;
  $.bankbuyx = PROPERTY_BUY_COORDS.bankbuy.x;
  $.bankbuyy = PROPERTY_BUY_COORDS.bankbuy.y;
  $.bankbuyz = PROPERTY_BUY_COORDS.bankbuy.z;
  $.boatbuyx = PROPERTY_BUY_COORDS.boatbuy.x;
  $.boatbuyy = PROPERTY_BUY_COORDS.boatbuy.y;
  $.boatbuyz = PROPERTY_BUY_COORDS.boatbuy.z;
  $.strpbuyx = PROPERTY_BUY_COORDS.strpbuy.x;
  $.strpbuyy = PROPERTY_BUY_COORDS.strpbuy.y;
  $.strpbuyz = PROPERTY_BUY_COORDS.strpbuy.z;

  $.porncashx = CASH_PICKUP_COORDS.porncash.x;
  $.porncashy = CASH_PICKUP_COORDS.porncash.y;
  $.porncashz = CASH_PICKUP_COORDS.porncash.z;
  $.boatcashx = CASH_PICKUP_COORDS.boatcash.x;
  $.boatcashy = CASH_PICKUP_COORDS.boatcash.y;
  $.boatcashz = CASH_PICKUP_COORDS.boatcash.z;
  $.taxicashx = CASH_PICKUP_COORDS.taxicash.x;
  $.taxicashy = CASH_PICKUP_COORDS.taxicash.y;
  $.taxicashz = CASH_PICKUP_COORDS.taxicash.z;
}

export { writeVec3 };
