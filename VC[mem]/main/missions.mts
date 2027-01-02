import { Interior } from "../../.config/vc.enums.mts";
import { type Vec3 } from "../core/index.mts";
import {
  $,
  bankjob_script_cut,
  baron_script_cut,
  biker_script_cut,
  counter_script_cut,
  cuban_script_cut,
  general_script_cut,
  get_fading_status,
  haitian_script_cut,
  kent_script_cut,
  lawyer_script_cut,
  make_player_safe,
  phil_script_cut,
  porn_script_cut,
  rock_script_cut,
  taxiwar_script_cut,
} from "../utils";

export type MissionCategory = "Story" | "Assets" | "Gangs" | "Side" | "Stadium" | "RC" | "Properties";

export interface MissionStartSetup {
  pos: () => Vec3;
  interior?: Interior;
  vehicleModel?: number;
  heading?: number;
}

export interface MissionDefinition {
  name: string;
  scriptPath: string;
  category: MissionCategory;
  startSetup?: MissionStartSetup;
  checkpoints?: readonly string[];
  canStart(): Promise<boolean>;
  beforeMission?(firstTime: boolean): Promise<void | boolean>;
  afterMission?(): Promise<void>;
  onPassed?(): void;
  onFailed?(): void;
}

function staticPos(x: number, y: number, z: number): () => Vec3 {
  return function () {
    return { x, y, z };
  };
}

function makeTitleBefore(gxtKey: string, style: number = 2): () => Promise<void> {
  return async function () {
    Text.PrintBig(gxtKey, 15000, style);
  };
}

function makeSafeTitleBefore(gxtKey: string): () => Promise<void> {
  return async function () {
    await make_player_safe();
    Text.PrintBig(gxtKey, 15000, 2);
    await get_fading_status();
  };
}

function makeCutsceneBefore(cutsceneFn: () => Promise<void>, gxtKey: string): () => Promise<void> {
  return async function () {
    await cutsceneFn();
    await make_player_safe();
    Text.PrintBig(gxtKey, 15000, 2);
    await get_fading_status();
  };
}

function makePropertyBuyBefore(gxtKey: string): () => Promise<void> {
  return async function () {
    $.player1.makeSafeForCutscene();
    Camera.SetFadingColor(0, 0, 0);
    Camera.DoFade(1500, 0);
    Streaming.Switch(false);
    Text.PrintBig(gxtKey, 6000, 2);
    await get_fading_status();
  };
}

function makeTaxiWarBefore(gxtKey: string): () => Promise<void> {
  return async function () {
    $.been_in_a_taxi_before = 1;
    await taxiwar_script_cut();
    Text.PrintBig(gxtKey, 15000, 2);
    $.flag_taxi1_mission_launched = 1;
  };
}

function makeStadiumBefore(gxtKey: string): () => Promise<void> {
  return async function () {
    ONMISSION = 1;
    Camera.SetFadingColor(0, 0, 0);
    Camera.DoFade(1500, 0);
    Text.PrintBig(gxtKey, 15000, 2);
    await get_fading_status();
  };
}

function makeRcBefore(gxtKey: string): () => Promise<void> {
  return async function () {
    $.player1.setControl(false);
    Camera.SetFadingColor(0, 0, 0);
    Camera.DoFade(1500, 0);
    Text.PrintBig(gxtKey, 15000, 2);
    await get_fading_status();
  };
}

function getVehicleMissionButton(): number {
  return $.controlmode == 3 ? 14 : 19;
}

export const missions: MissionDefinition[] = [
  // =========================================================================
  // STORY MISSIONS
  // =========================================================================
  {
    scriptPath: "./story/intro.ts",
    name: "Intro Movie",
    category: "Story",
    async canStart() {
      return !$._flag_intro_passed && !$.flag_intro_passed;
    },
    async afterMission() {
      $._flag_intro_passed = 1;
      $.flag_intro_passed = 1;
    },
  },
  {
    scriptPath: "./story/hotel.ts",
    name: "An Old Friend",
    category: "Story",
    startSetup: { pos: () => ({ x: $.hotelx, y: $.hotely, z: $.hotelz }), interior: Interior.Hotel },
    async canStart() {
      if ($.flag_hotel_mission1_passed == 1) {
        return false;
      }
      return $.player1.locateOnFoot3D($.hotelx, $.hotely, $.hotelz, 1.4, 1.8, 1.5, false);
    },
    async beforeMission() {
      Hud.SwitchWidescreen(true);
      Camera.SetFixedPosition(219.726, -1282.485, 12.530, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(218.872, -1282.988, 12.392, 2);
      $.player1.setHeading(100.0);
      $.scplayer.setObjGotoCoordOnFoot(204.3, -1288.7);
      TIMERA = 0;
      while (!(TIMERA > 1000)) {
        await asyncWait(0);
        if ($.player1.isPlaying() && $.player1.locateOnFoot3D(204.2, -1287.8, 14.4, 2.0, 2.0, 2.0, false)) {
          $.scplayer.setObjGotoCoordOnFoot(203.0, -1294.5);
        }
      }
      await make_player_safe();
      Text.PrintBig("INT_B", 15000, 2);
      await get_fading_status();
    },
  },

  // Ken Rosenberg (Lawyer)
  {
    scriptPath: "./story/lawyer1.ts",
    name: "The Party",
    category: "Story",
    startSetup: { pos: () => ({ x: $.lawyerx, y: $.lawyery, z: $.lawyerz }) },
    checkpoints: ["Start", "Get Clothes", "Drive to Yacht", "Escort Mercedes"],
    async canStart() {
      return $.flag_hotel_mission1_passed != 0 && $.flag_lawyer_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.lawyerx, $.lawyery, $.lawyerz, 1.2, 1.2, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(lawyer_script_cut, "LAW_1"),
  },
  {
    scriptPath: "./story/lawyer2.ts",
    name: "Back Alley Brawl",
    category: "Story",
    startSetup: { pos: () => ({ x: $.lawyerx, y: $.lawyery, z: $.lawyerz }) },
    async canStart() {
      return $.flag_lawyer_mission1_passed != 0 && $.flag_lawyer_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.lawyerx, $.lawyery, $.lawyerz, 1.2, 1.2, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(lawyer_script_cut, "LAW_2"),
  },
  {
    scriptPath: "./story/lawyer3.ts",
    name: "Jury Fury",
    category: "Story",
    startSetup: { pos: () => ({ x: $.lawyerx, y: $.lawyery, z: $.lawyerz }) },
    async canStart() {
      return $.flag_lawyer_mission2_passed != 0 && $.flag_lawyer_mission3_passed != 1 &&
        $.player1.locateOnFoot3D($.lawyerx, $.lawyery, $.lawyerz, 1.2, 1.2, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(lawyer_script_cut, "LAW_3"),
  },
  {
    scriptPath: "./story/lawyer4.ts",
    name: "Riot",
    category: "Story",
    startSetup: { pos: () => ({ x: $.lawyerx, y: $.lawyery, z: $.lawyerz }) },
    async canStart() {
      return $.flag_lawyer_mission3_passed != 0 && $.flag_lawyer_mission4_passed != 1 &&
        $.player1.locateOnFoot3D($.lawyerx, $.lawyery, $.lawyerz, 1.2, 1.2, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(lawyer_script_cut, "LAW_4"),
  },

  // Colonel Cortez (General)
  {
    scriptPath: "./story/general1.ts",
    name: "Treacherous Swine",
    category: "Story",
    startSetup: { pos: () => ({ x: $.generalx, y: $.generaly, z: $.generalz }) },
    async canStart() {
      return $.flag_lawyer_mission1_passed != 0 && $.flag_general_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.generalx, $.generaly, $.generalz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(general_script_cut, "COL_1"),
  },
  {
    scriptPath: "./story/general2.ts",
    name: "Mall Shootout",
    category: "Story",
    startSetup: { pos: () => ({ x: $.generalx, y: $.generaly, z: $.generalz }) },
    async canStart() {
      return $.flag_general_mission1_passed != 0 && $.flag_general_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.generalx, $.generaly, $.generalz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(general_script_cut, "COL_2"),
  },
  {
    scriptPath: "./story/general3.ts",
    name: "Guardian Angels",
    category: "Story",
    startSetup: { pos: () => ({ x: $.generalx, y: $.generaly, z: $.generalz }) },
    async canStart() {
      return $.flag_general_mission2_passed != 0 && $.flag_general_mission3_passed != 1 &&
        $.player1.locateOnFoot3D($.generalx, $.generaly, $.generalz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(general_script_cut, "COL_3"),
  },
  {
    scriptPath: "./story/general4.ts",
    name: "Sir, Yes Sir!",
    category: "Story",
    startSetup: { pos: () => ({ x: $.generalx, y: $.generaly, z: $.generalz }) },
    async canStart() {
      return $.flag_general_mission3_passed != 0 && $.flag_general_mission4_passed != 1 &&
        $.player1.locateOnFoot3D($.generalx, $.generaly, $.generalz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(general_script_cut, "COL_4"),
  },
  {
    scriptPath: "./story/general5.ts",
    name: "All Hands On Deck!",
    category: "Story",
    startSetup: { pos: () => ({ x: $.generalx, y: $.generaly, z: $.generalz }) },
    async canStart() {
      return $.flag_general_mission4_passed != 0 && $.flag_general_mission5_passed != 1 &&
        $.player1.locateOnFoot3D($.generalx, $.generaly, $.generalz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(general_script_cut, "COL_5"),
  },

  // Ricardo Diaz (Baron)
  {
    scriptPath: "./story/baron1.ts",
    name: "The Chase",
    category: "Story",
    startSetup: { pos: () => ({ x: $.baronx, y: $.barony, z: $.baronz }) },
    async canStart() {
      return $.flag_general_mission2_passed != 0 && $.flag_baron_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.baronx, $.barony, $.baronz, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(baron_script_cut, "COK_1"),
  },
  {
    scriptPath: "./story/baron2.ts",
    name: "Phnom Penh '86",
    category: "Story",
    startSetup: { pos: () => ({ x: $.baronx, y: $.barony, z: $.baronz }) },
    async canStart() {
      return $.flag_baron_mission1_passed != 0 && $.flag_baron_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.baronx, $.barony, $.baronz, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(baron_script_cut, "COK_2"),
  },
  {
    scriptPath: "./story/baron3.ts",
    name: "The Fastest Boat",
    category: "Story",
    startSetup: { pos: () => ({ x: $.baronx, y: $.barony, z: $.baronz }) },
    async canStart() {
      return $.flag_baron_mission2_passed != 0 && $.flag_baron_mission3_passed != 1 &&
        $.player1.locateOnFoot3D($.baronx, $.barony, $.baronz, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(baron_script_cut, "COK_3"),
  },
  {
    scriptPath: "./story/baron4.ts",
    name: "Supply & Demand",
    category: "Story",
    startSetup: { pos: () => ({ x: $.baronx, y: $.barony, z: $.baronz }) },
    async canStart() {
      return $.flag_baron_mission3_passed != 0 && $.flag_baron_mission4_passed != 1 &&
        $.player1.locateOnFoot3D($.baronx, $.barony, $.baronz, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(baron_script_cut, "COK_4"),
  },

  // Kent Paul
  {
    scriptPath: "./story/kent1.ts",
    name: "Death Row",
    category: "Story",
    startSetup: { pos: staticPos(491.0, -77.7, 10.4), interior: Interior.MalibuClub },
    async canStart() {
      return $.flag_baron_mission4_passed != 0 && $.flag_kent_mission1_passed != 1 &&
        $.player1.locateOnFoot3D(491.0, -77.7, 10.4, 2.5, 2.5, 2.5, false);
    },
    beforeMission: makeCutsceneBefore(kent_script_cut, "KENT_1"),
  },

  // Rub Out
  {
    scriptPath: "./story/baron5.ts",
    name: "Rub Out",
    category: "Story",
    startSetup: { pos: () => ({ x: $.baron2x, y: $.baron2y, z: $.baron2z }) },
    async canStart() {
      return $.flag_baron_mission4_passed != 0 && $.flag_kent_mission1_passed != 0 && $.flag_baron_mission5_passed != 1 &&
        $.player1.locateOnFoot3D($.baron2x, $.baron2y, $.baron2z, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeSafeTitleBefore("ASS_1"),
  },

  // Avery Carrington (Sergio)
  {
    scriptPath: "./story/serg1.ts",
    name: "Four Iron",
    category: "Story",
    startSetup: { pos: () => ({ x: $.sergiox, y: $.sergioy, z: $.sergioz }) },
    async canStart() {
      return $.flag_lawyer_mission4_passed != 0 && $.flag_sergio_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.sergiox, $.sergioy, $.sergioz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeSafeTitleBefore("TEX_1"),
  },
  {
    scriptPath: "./story/serg3.ts",
    name: "Demolition Man",
    category: "Story",
    startSetup: { pos: () => ({ x: $.sergiox, y: $.sergioy, z: $.sergioz }) },
    async canStart() {
      return $.flag_sergio_mission1_passed != 0 && $.flag_sergio_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.sergiox, $.sergioy, $.sergioz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeSafeTitleBefore("TEX_3"),
  },
  {
    scriptPath: "./story/serg2.ts",
    name: "Two Bit Hit",
    category: "Story",
    startSetup: { pos: () => ({ x: $.sergiox, y: $.sergioy, z: $.sergioz }) },
    async canStart() {
      return $.flag_sergio_mission2_passed != 0 && $.flag_baron_mission2_passed != 0 && $.flag_sergio_mission3_passed != 1 &&
        $.player1.locateOnFoot3D($.sergiox, $.sergioy, $.sergioz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeSafeTitleBefore("TEX_2"),
  },

  // Tommy Vercetti Estate (Protection Ring)
  {
    scriptPath: "./story/prot1.ts",
    name: "Shakedown",
    category: "Story",
    startSetup: { pos: staticPos(-378.3, -579.8, 24.5), interior: Interior.Mansion },
    async canStart() {
      return $.flag_baron_mission5_passed != 0 && $.flag_protect_mission1_passed != 1 &&
        $.player1.locateOnFoot3D(-378.3, -579.8, 24.5, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeSafeTitleBefore("BUD_1"),
  },
  {
    scriptPath: "./story/prot2.ts",
    name: "Bar Brawl",
    category: "Story",
    startSetup: { pos: staticPos(-397.4, -561.3, 18.7), interior: Interior.Mansion },
    async canStart() {
      return $.flag_protect_mission1_passed != 0 && $.flag_protect_mission2_passed != 1 &&
        $.player1.locateOnFoot3D(-397.4, -561.3, 18.7, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeSafeTitleBefore("BUD_2"),
  },
  {
    scriptPath: "./story/prot3.ts",
    name: "Cop Land",
    category: "Story",
    startSetup: { pos: staticPos(-348.5, -541.8, 16.4), interior: Interior.Mansion },
    async canStart() {
      return $.flag_protect_mission2_passed != 0 && $.flag_protect_mission3_passed != 1 &&
        $.player1.locateOnFoot3D(-348.5, -541.8, 16.4, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeSafeTitleBefore("BUD_3"),
  },

  // Finale
  {
    scriptPath: "./story/cap_1.ts",
    name: "Cap the Collector",
    category: "Story",
    startSetup: { pos: () => ({ x: $.counterx, y: $.countery, z: $.counterz }) },
    async canStart() {
      return $.flag_counter_mission2_passed != 0 && $.flag_finale_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.counterx, $.countery, $.counterz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(counter_script_cut, "CAP_1"),
  },
  {
    scriptPath: "./story/finale.ts",
    name: "Keep Your Friends Close...",
    category: "Story",
    startSetup: { pos: staticPos(-378.3, -579.8, 24.5), interior: Interior.Mansion },
    async canStart() {
      if ($.flag_finale_mission1_passed == 0 || $.flag_finale_mission2_passed == 1) {
        return false;
      }
      if (!$.player1.locateOnFoot3D(-378.3, -579.8, 24.5, 1.5, 2.0, 2.0, false)) {
        $.got_money_help_print = 0;
        return false;
      }
      if (!$.player1.isScoreGreater(1000)) {
        if ($.got_money_help_print == 0) {
          Text.PrintHelp("FIN_B6");
          $.got_money_help_print = 1;
        }
        return false;
      }
      return true;
    },
    beforeMission: makeSafeTitleBefore("FIN_1"),
  },

  // =========================================================================
  // PROPERTIES: Purchases & Asset Cutscenes
  // =========================================================================
  {
    scriptPath: "./assets/buypro1.ts",
    name: "Buy Print Works",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $._flag_bought_printworks == 0 && $.print_works_pickup.hasBeenCollected();
    },
    async afterMission() {
      $._flag_bought_printworks = 1;
    },
  },
  {
    scriptPath: "./assets/buypro2.ts",
    name: "Buy Film Studio",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $._flag_bought_filmstudio == 0 && $.pornbuy_pickup.hasBeenCollected();
    },
    async afterMission() {
      $._flag_bought_filmstudio = 1;
    },
  },
  {
    scriptPath: "./assets/buypro3.ts",
    name: "Buy Malibu Club",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $.flag_bought_malibu == 0 && $.bankbuy_pickup.hasBeenCollected();
    },
  },
  {
    scriptPath: "./assets/buypro4.ts",
    name: "Buy Pole Position Club",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $._flag_bought_poleposition == 0 && $.strpbuy_pickup.hasBeenCollected();
    },
    async afterMission() {
      $._flag_bought_poleposition = 1;
    },
  },
  {
    scriptPath: "./assets/buypro5.ts",
    name: "Buy El Swanko Casa",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $.elswanko_bought == 0 && $.nbmnbuy_pickup.hasBeenCollected();
    },
  },
  {
    scriptPath: "./assets/buypro6.ts",
    name: "Buy Links View Apartment",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $.links_view_bought == 0 && $.lnkvbuy_pickup.hasBeenCollected();
    },
  },
  {
    scriptPath: "./assets/buypro7.ts",
    name: "Buy Hyman Condo",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $.hyman_condo_bought == 0 && $.hycobuy_pickup.hasBeenCollected();
    },
  },
  {
    scriptPath: "./assets/buypro8.ts",
    name: "Buy Ocean Heights Apartment",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $.ocean_heights_bought == 0 && $.ochebuy_pickup.hasBeenCollected();
    },
  },
  {
    scriptPath: "./assets/buypro9.ts",
    name: "Buy 1102 Washington Street",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $.washington_1102_bought == 0 && $.washbuy_pickup.hasBeenCollected();
    },
  },
  {
    scriptPath: "./assets/buypro10.ts",
    name: "Buy Vice Point",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $.vice_point_3321_bought == 0 && $.vcptbuy_pickup.hasBeenCollected();
    },
  },
  {
    scriptPath: "./assets/buypro11.ts",
    name: "Buy Skumole Shack",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $.skumole_bought == 0 && $.skumbuy_pickup.hasBeenCollected();
    },
  },
  {
    scriptPath: "./assets/carbuy.ts",
    name: "Buy Sunshine Autos",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $._flag_bought_carshowroom == 0 && $.carbuy_pickup.hasBeenCollected();
    },
    beforeMission: makePropertyBuyBefore("SUNSHIN"),
    async afterMission() {
      $._flag_bought_carshowroom = 1;
    },
  },
  {
    scriptPath: "./assets/icecut.ts",
    name: "Buy Cherry Popper Ice Cream",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $._flag_bought_icecream == 0 && $.icebuy_pickup.hasBeenCollected();
    },
    beforeMission: makePropertyBuyBefore("CHERRYP"),
    async afterMission() {
      $._flag_bought_icecream = 1;
    },
  },
  {
    scriptPath: "./assets/taxicut.ts",
    name: "Buy Kaufman Cabs",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $._flag_bought_taxico == 0 && $.taxibuy_pickup.hasBeenCollected();
    },
    beforeMission: makePropertyBuyBefore("KAUFCAB"),
    async afterMission() {
      $._flag_bought_taxico = 1;
    },
  },
  {
    scriptPath: "./assets/boatbuy.ts",
    name: "Buy Boatyard",
    category: "Properties",
    async canStart() {
      return $.flag_protect_mission1_passed == 1 && $._flag_bought_boatyard == 0 && $.boatbuy_pickup.hasBeenCollected();
    },
    beforeMission: makePropertyBuyBefore("BOATYAR"),
    async afterMission() {
      $._flag_bought_boatyard = 1;
    },
  },

  // =========================================================================
  // ASSETS: Malibu, Film Studio, Print Works, Kaufman, Sunshine, Ice, Boat
  // =========================================================================
  {
    scriptPath: "./assets/bankj1.ts",
    name: "No Escape?",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.bankjobx, y: $.bankjoby, z: $.bankjobz }), interior: Interior.MalibuClub },
    async canStart() {
      return $.flag_bought_malibu != 0 && $.flag_bankjob_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.bankjobx, $.bankjoby, $.bankjobz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(bankjob_script_cut, "BANK_1"),
  },
  {
    scriptPath: "./assets/bankj2.ts",
    name: "The Shootist",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.bankjobx, y: $.bankjoby, z: $.bankjobz }), interior: Interior.MalibuClub },
    async canStart() {
      return $.flag_bankjob_mission1_passed != 0 && $.flag_bankjob_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.bankjobx, $.bankjoby, $.bankjobz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(bankjob_script_cut, "BANK_2"),
  },
  {
    scriptPath: "./assets/bankj3.ts",
    name: "The Driver",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.bankjobx, y: $.bankjoby, z: $.bankjobz }), interior: Interior.MalibuClub },
    async canStart() {
      return $.flag_bankjob_mission2_passed != 0 && $.flag_bankjob_mission3_passed != 1 &&
        $.player1.locateOnFoot3D($.bankjobx, $.bankjoby, $.bankjobz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(bankjob_script_cut, "BANK_3"),
  },
  {
    scriptPath: "./assets/bankj4.ts",
    name: "The Job",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.bankjobx, y: $.bankjoby, z: $.bankjobz }), interior: Interior.MalibuClub },
    async canStart() {
      return $.flag_bankjob_mission3_passed != 0 && $.flag_bankjob_mission4_passed != 1 &&
        $.player1.locateOnFoot3D($.bankjobx, $.bankjoby, $.bankjobz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(bankjob_script_cut, "BANK_4"),
  },

  // InterGlobal Films
  {
    scriptPath: "./assets/porn1.ts",
    name: "Recruitment Drive",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.pornx, y: $.porny, z: $.pornz }) },
    async canStart() {
      return $._flag_bought_filmstudio != 0 && $.flag_porn_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.pornx, $.porny, $.pornz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(porn_script_cut, "PORN_1"),
  },
  {
    scriptPath: "./assets/porn2.ts",
    name: "Dildo Dodo",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.pornx, y: $.porny, z: $.pornz }) },
    async canStart() {
      return $.flag_porn_mission1_passed != 0 && $.flag_porn_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.pornx, $.porny, $.pornz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(porn_script_cut, "PORN_2"),
  },
  {
    scriptPath: "./assets/porn3.ts",
    name: "Martha's Mug Shot",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.pornx, y: $.porny, z: $.pornz }) },
    async canStart() {
      return $.flag_porn_mission2_passed != 0 && $.flag_porn_mission3_passed != 1 &&
        $.player1.locateOnFoot3D($.pornx, $.porny, $.pornz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(porn_script_cut, "PORN_3"),
  },
  {
    scriptPath: "./assets/porn4.ts",
    name: "G-Spotlight",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.pornx, y: $.porny, z: $.pornz }) },
    async canStart() {
      return $.flag_porn_mission3_passed != 0 && $.flag_porn_mission4_passed != 1 &&
        $.player1.locateOnFoot3D($.pornx, $.porny, $.pornz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(porn_script_cut, "PORN_4"),
  },

  // Print Works
  {
    scriptPath: "./assets/count1.ts",
    name: "Spilling the Beans",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.counterx, y: $.countery, z: $.counterz }) },
    async canStart() {
      return $._flag_bought_printworks != 0 && $.flag_counter_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.counterx, $.countery, $.counterz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(counter_script_cut, "CNT_1"),
  },
  {
    scriptPath: "./assets/count2.ts",
    name: "Hit the Courier",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.counterx, y: $.countery, z: $.counterz }) },
    async canStart() {
      return $.flag_counter_mission1_passed != 0 && $.flag_counter_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.counterx, $.countery, $.counterz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(counter_script_cut, "CNT_2"),
  },

  // Kaufman Cabs
  {
    scriptPath: "./assets/taxiwar1.ts",
    name: "V.I.P.",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.taxiwarx, y: $.taxiwary, z: $.taxiwarz }), vehicleModel: kaufman },
    async canStart() {
      return $._flag_bought_taxico != 0 && $.flag_taxiwar_mission1_passed != 1 &&
        $.player1.isInModel(kaufman) && $.player1.locateInCar3D($.taxiwarx, $.taxiwary, $.taxiwarz, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeTaxiWarBefore("TAXI_1"),
  },
  {
    scriptPath: "./assets/taxiwar2.ts",
    name: "Friendly Rivalry",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.taxiwarx, y: $.taxiwary, z: $.taxiwarz }), vehicleModel: kaufman },
    async canStart() {
      return $.flag_taxiwar_mission1_passed != 0 && $.flag_taxiwar_mission2_passed != 1 &&
        $.player1.isInModel(kaufman) && $.player1.locateInCar3D($.taxiwarx, $.taxiwary, $.taxiwarz, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeTaxiWarBefore("TAXI_2"),
  },
  {
    scriptPath: "./assets/taxiwar3.ts",
    name: "Cabmaggedon",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.taxiwarx, y: $.taxiwary, z: $.taxiwarz }), vehicleModel: kaufman },
    async canStart() {
      return $.flag_taxiwar_mission2_passed != 0 && $.flag_taxiwar_mission3_passed != 1 &&
        $.player1.isInModel(kaufman) && $.player1.locateInCar3D($.taxiwarx, $.taxiwary, $.taxiwarz, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeTaxiWarBefore("TAXI_3"),
  },

  // Sunshine Autos Street Races
  {
    scriptPath: "./assets/races.ts",
    name: "Sunshine Autos Races",
    category: "Assets",
    startSetup: { pos: staticPos(-967.7050, -827.3005, 5.7702) },
    async canStart() {
      return $._flag_bought_carshowroom == 1 && $.player1.locateOnFoot3D(-967.7050, -827.3005, 5.7702, 1.5, 2.0, 2.0, false);
    },
  },

  // Cherry Popper Distribution
  {
    scriptPath: "./assets/icecream1.ts",
    name: "Distribution",
    category: "Assets",
    startSetup: { pos: () => ({ x: $.icecreamx, y: $.icecreamy, z: $.icecreamz }), vehicleModel: mrwhoop },
    async canStart() {
      return $._flag_bought_icecream == 1 && $.player1.isInModel(mrwhoop) &&
        $.player1.locateInCar3D($.icecreamx, $.icecreamy, $.icecreamz, 2.0, 2.0, 2.0, false);
    },
    async beforeMission() {
      Text.PrintBig("CREAM", 15000, 2);
      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
    },
  },

  // Boatyard Checkpoint Charlie
  {
    scriptPath: "./assets/cokerun.ts",
    name: "Checkpoint Charlie",
    category: "Assets",
    startSetup: { pos: staticPos(-585.8, -1506.8, 5.0), vehicleModel: squalo },
    async canStart() {
      if ($._flag_bought_boatyard == 0) {
        return false;
      }
      if ($.player1.isInModel(squalo) || $.player1.isInModel(jetmax)) {
        if (!$.player1.locateAnyMeans3D(-585.8, -1506.8, 5.0, 14.0, 14.0, 4.0, false)) {
          $.cokerun_trigger = 1;
          return false;
        }
        return $.cokerun_trigger == 0;
      }
      return false;
    },
    async beforeMission() {
      Camera.SetFadingColor(0, 0, 0);
      Camera.DoFade(1000, 0);
      Text.PrintBig("BOAT_N", 15000, 2);
      $.player1.setControl(false);
      await get_fading_status();
    },
  },

  // =========================================================================
  // GANGS & CHARACTERS: Phil Cassidy, Bikers, Cubans, Haitians, Love Fist
  // =========================================================================
  {
    scriptPath: "./side/phil1.ts",
    name: "Gun Runner",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.philx, y: $.phily, z: $.philz }) },
    async canStart() {
      return $.flag_bankjob_mission4_passed != 0 && $.flag_phil_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.philx, $.phily, $.philz, 1.5, 1.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(phil_script_cut, "PHIL_1"),
  },
  {
    scriptPath: "./side/phil2.ts",
    name: "Boomshine Saigon",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.philx, y: $.phily, z: $.philz }) },
    async canStart() {
      return $.flag_phil_mission1_passed != 0 && $.flag_phil_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.philx, $.phily, $.philz, 1.5, 1.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(phil_script_cut, "PHIL_2"),
  },
  {
    scriptPath: "./side/bike1.ts",
    name: "Alloy Wheels of Steel",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.bikersx, y: $.bikersy, z: $.bikersz }) },
    async canStart() {
      return $.flag_rock_mission2_passed != 0 && $.flag_bikers_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.bikersx, $.bikersy, $.bikersz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(biker_script_cut, "BIKE_1"),
  },
  {
    scriptPath: "./side/bike2.ts",
    name: "Messing with the Man",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.bikersx, y: $.bikersy, z: $.bikersz }) },
    async canStart() {
      return $.flag_bikers_mission1_passed != 0 && $.flag_bikers_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.bikersx, $.bikersy, $.bikersz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(biker_script_cut, "BIKE_2"),
  },
  {
    scriptPath: "./side/bike3.ts",
    name: "Hog Tied",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.bikersx, y: $.bikersy, z: $.bikersz }) },
    async canStart() {
      return $.flag_bikers_mission2_passed != 0 && $.flag_bikers_mission3_passed != 1 &&
        $.player1.locateOnFoot3D($.bikersx, $.bikersy, $.bikersz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(biker_script_cut, "BIKE_3"),
  },
  {
    scriptPath: "./side/cuban1.ts",
    name: "Stunt Boat Challenge",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.cubanx, y: $.cubany, z: $.cubanz }) },
    async canStart() {
      return $.flag_sergio_mission1_passed != 0 && $.flag_cuban_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.cubanx, $.cubany, $.cubanz, 2.0, 2.2, 3.0, false);
    },
    beforeMission: makeCutsceneBefore(cuban_script_cut, "CUB_1"),
  },
  {
    scriptPath: "./side/cuban2.ts",
    name: "Cannon Fodder",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.cubanx, y: $.cubany, z: $.cubanz }) },
    async canStart() {
      return $.flag_cuban_mission1_passed != 0 && $.flag_cuban_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.cubanx, $.cubany, $.cubanz, 2.0, 2.2, 3.0, false);
    },
    beforeMission: makeCutsceneBefore(cuban_script_cut, "CUB_2"),
  },
  {
    scriptPath: "./side/cuban3.ts",
    name: "Naval Engagement",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.cubanx, y: $.cubany, z: $.cubanz }) },
    async canStart() {
      return $.flag_cuban_mission2_passed != 0 && $.flag_cuban_mission3_passed != 1 &&
        $.player1.locateOnFoot3D($.cubanx, $.cubany, $.cubanz, 2.0, 2.2, 3.0, false);
    },
    beforeMission: makeCutsceneBefore(cuban_script_cut, "CUB_3"),
  },
  {
    scriptPath: "./side/cuban4.ts",
    name: "Trojan Voodoo",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.cubanx, y: $.cubany, z: $.cubanz }) },
    async canStart() {
      if ($.flag_cuban_mission3_passed == 0 || $.flag_cuban_mission4_passed == 1) {
        return false;
      }
      if (Game.IsGerman() ? $.flag_haitian_mission2_passed == 0 : $.flag_haitian_mission3_passed == 0) {
        return false;
      }
      return $.player1.locateOnFoot3D($.cubanx, $.cubany, $.cubanz, 2.0, 2.2, 3.0, false);
    },
    beforeMission: makeCutsceneBefore(cuban_script_cut, "CUB_4"),
  },
  {
    scriptPath: "./side/hait1.ts",
    name: "Juju Scramble",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.haitianx, y: $.haitiany, z: $.haitianz }) },
    async canStart() {
      return $.flag_sergio_mission1_passed != 0 && $.flag_haitian_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.haitianx, $.haitiany, $.haitianz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(haitian_script_cut, "HAT_1"),
  },
  {
    scriptPath: "./side/hait2.ts",
    name: "Bombs Away!",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.haitianx, y: $.haitiany, z: $.haitianz }) },
    async canStart() {
      return $.flag_haitian_mission1_passed != 0 && $.flag_haitian_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.haitianx, $.haitiany, $.haitianz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(haitian_script_cut, "HAT_2"),
  },
  {
    scriptPath: "./side/hait3.ts",
    name: "Dirty Lickin's",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.haitianx, y: $.haitiany, z: $.haitianz }) },
    async canStart() {
      return $.flag_haitian_mission2_passed != 0 && $.flag_haitian_mission3_passed != 1 &&
        $.player1.locateOnFoot3D($.haitianx, $.haitiany, $.haitianz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(haitian_script_cut, "HAT_3"),
  },
  {
    scriptPath: "./side/rock1.ts",
    name: "Love Juice",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.rockx, y: $.rocky, z: $.rockz }) },
    async canStart() {
      return $.flag_kent_mission1_passed != 0 && $.flag_rock_mission1_passed != 1 &&
        $.player1.locateOnFoot3D($.rockx, $.rocky, $.rockz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(rock_script_cut, "ROCK_1"),
  },
  {
    scriptPath: "./side/rock2.ts",
    name: "Psycho Killer",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.rockx, y: $.rocky, z: $.rockz }) },
    async canStart() {
      return $.flag_rock_mission1_passed != 0 && $.flag_rock_mission2_passed != 1 &&
        $.player1.locateOnFoot3D($.rockx, $.rocky, $.rockz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(rock_script_cut, "ROCK_2"),
  },
  {
    scriptPath: "./side/rock3.ts",
    name: "Publicity Tour",
    category: "Gangs",
    startSetup: { pos: () => ({ x: $.rockx, y: $.rocky, z: $.rockz }) },
    async canStart() {
      return $.flag_rock_mission2_passed != 0 && $.flag_bikers_mission3_passed != 0 && $.flag_rock_mission3_passed != 1 &&
        $.player1.locateOnFoot3D($.rockx, $.rocky, $.rockz, 1.5, 2.0, 2.0, false);
    },
    beforeMission: makeCutsceneBefore(rock_script_cut, "ROCK_3"),
  },

  // =========================================================================
  // SIDE MISSIONS: Assassinations, Range, R3 Oddjobs, Checkpoint Courses
  // =========================================================================
  {
    scriptPath: "./side/assin1.ts",
    name: "Road Kill",
    category: "Side",
    startSetup: { pos: () => ({ x: $.ass_1_x, y: $.ass_1_y, z: $.ass_1_z }) },
    async canStart() {
      return $.flag_lawyer_mission4_passed != 0 && $.flag_assin_mission1_passed != 1 &&
        $.player1.locateStoppedOnFoot3D($.ass_1_x, $.ass_1_y, $.ass_1_z, 1.0, 1.0, 2.0, false);
    },
    async beforeMission() {
      ONMISSION = 1;
      $.assin_phone1.turnOff();
      $.player1.setControl(false);
      Camera.SetFadingColor(0, 0, 0);
      Camera.DoFade(1500, 0);
      Text.PrintBig("JOB_1", 15000, 2);
      await get_fading_status();
    },
  },
  {
    scriptPath: "./side/assin2.ts",
    name: "Waste the Wife",
    category: "Side",
    startSetup: { pos: () => ({ x: $.ass_2_x, y: $.ass_2_y, z: $.ass_2_z }) },
    async canStart() {
      return $.flag_assin_mission1_passed != 0 && $.flag_assin_mission2_passed != 1 &&
        $.player1.locateStoppedOnFoot3D($.ass_2_x, $.ass_2_y, $.ass_2_z, 1.0, 1.0, 2.0, false);
    },
    async beforeMission() {
      ONMISSION = 1;
      $.assin_phone2.turnOff();
      $.player1.setControl(false);
      Camera.SetFadingColor(0, 0, 0);
      Camera.DoFade(1500, 0);
      Text.PrintBig("JOB_2", 15000, 2);
      await get_fading_status();
    },
  },
  {
    scriptPath: "./side/assin3.ts",
    name: "Autocide",
    category: "Side",
    startSetup: { pos: () => ({ x: $.ass_3_x, y: $.ass_3_y, z: $.ass_3_z }) },
    async canStart() {
      return $.flag_assin_mission2_passed != 0 && $.flag_assin_mission3_passed != 1 &&
        $.player1.locateStoppedOnFoot3D($.ass_3_x, $.ass_3_y, $.ass_3_z, 1.0, 1.0, 2.0, false);
    },
    async beforeMission() {
      ONMISSION = 1;
      $.assin_phone3.turnOff();
      $.player1.setControl(false);
      Camera.SetFadingColor(0, 0, 0);
      Camera.DoFade(1500, 0);
      Text.PrintBig("JOB_3", 15000, 2);
      await get_fading_status();
    },
  },
  {
    scriptPath: "./side/assin4.ts",
    name: "Check Out at the Check In",
    category: "Side",
    startSetup: { pos: () => ({ x: $.ass_4_x, y: $.ass_4_y, z: $.ass_4_z }) },
    async canStart() {
      return $.flag_assin_mission3_passed != 0 && $.flag_assin_mission4_passed != 1 &&
        $.player1.locateStoppedOnFoot3D($.ass_4_x, $.ass_4_y, $.ass_4_z, 1.0, 1.0, 2.0, false);
    },
    async beforeMission() {
      ONMISSION = 1;
      $.assin_phone4.turnOff();
      $.player1.setControl(false);
      Camera.SetFadingColor(0, 0, 0);
      Camera.DoFade(1500, 0);
      Text.PrintBig("JOB_4", 15000, 2);
      await get_fading_status();
    },
  },
  {
    scriptPath: "./side/assin5.ts",
    name: "Loose Ends",
    category: "Side",
    startSetup: { pos: () => ({ x: $.ass_5_x, y: $.ass_5_y, z: $.ass_5_z }) },
    async canStart() {
      return $.flag_assin_mission4_passed != 0 && $.flag_assin_mission5_passed != 1 &&
        $.player1.locateStoppedOnFoot3D($.ass_5_x, $.ass_5_y, $.ass_5_z, 1.0, 1.0, 2.0, false);
    },
    async beforeMission() {
      ONMISSION = 1;
      $.assin_phone5.turnOff();
      $.player1.setControl(false);
      Camera.SetFadingColor(0, 0, 0);
      Camera.DoFade(1500, 0);
      Text.PrintBig("JOB_5", 15000, 2);
      await get_fading_status();
    },
  },
  {
    scriptPath: "./side/range.ts",
    name: "Shooting Range",
    category: "Side",
    startSetup: { pos: staticPos(-665.63, 1231.863, 10.1) },
    async canStart() {
      return $.flag_bankjob_mission2_passed == 1 && $.player1.locateOnFoot3D(-665.63, 1231.863, 10.1, 1.0, 1.0, 2.0, true);
    },
    async beforeMission() {
      ONMISSION = 1;
      $.player1.setControl(false);
      Camera.SetFadingColor(0, 0, 0);
      Camera.DoFade(1500, 0);
      await get_fading_status();
    },
  },
  {
    scriptPath: "./side/taxi1.ts",
    name: "Taxi Driver",
    category: "Side",
    startSetup: { pos: staticPos(225.0, -1265.0, 10.5), vehicleModel: taxi },
    async canStart() {
      return $.player1.isInTaxi() && Pad.IsButtonPressed(0, getVehicleMissionButton());
    },
    async beforeMission() {
      Text.PrintBig("TAXI_M", 6000, 5);
      $.flag_taxi1_mission_launched = 1;
    },
  },
  {
    scriptPath: "./side/ambulance.ts",
    name: "Paramedic",
    category: "Side",
    startSetup: { pos: staticPos(-820.0, 1150.0, 11.0), vehicleModel: ambulan },
    async canStart() {
      return $.player1.isInModel(ambulan) && Pad.IsButtonPressed(0, getVehicleMissionButton());
    },
    async beforeMission() {
      Text.PrintBig("AMBUL_M", 6000, 5);
      $.been_in_ambulance_before = 1;
    },
  },
  {
    scriptPath: "./side/firetruck.ts",
    name: "Firefighter",
    category: "Side",
    startSetup: { pos: staticPos(-630.0, 770.0, 11.0), vehicleModel: firetruk },
    async canStart() {
      return $.player1.isInModel(firetruk) && Pad.IsButtonPressed(0, getVehicleMissionButton());
    },
    async beforeMission() {
      Text.PrintBig("FIRE_M", 6000, 5);
      $.been_in_a_firetruk_before = 1;
    },
  },
  {
    scriptPath: "./side/copcar.ts",
    name: "Vigilante",
    category: "Side",
    startSetup: { pos: staticPos(395.0, -490.0, 10.5), vehicleModel: police },
    async canStart() {
      if (!$.scplayer.isInAnyPoliceVehicle() && !$.player1.isInModel(HUNTER) && !$.player1.isInModel(FBICAR)) {
        return false;
      }
      return Pad.IsButtonPressed(0, getVehicleMissionButton());
    },
    async beforeMission() {
      if ($.player1.isInModel(HUNTER)) {
        Text.PrintBig("COP_M3", 6000, 5);
      } else if ($.player1.isInModel(CHEETAH)) {
        Text.PrintBig("COP_M2", 6000, 5);
      } else {
        Text.PrintBig("COP_M", 6000, 5);
      }
      $.been_in_a_copcar_before = 1;
    },
  },
  {
    scriptPath: "./side/pizza.ts",
    name: "Pizza Boy",
    category: "Side",
    startSetup: { pos: staticPos(-904.1, 808.7, 11.0), vehicleModel: pizzaboy },
    async canStart() {
      if (!$.player1.isInModel(pizzaboy)) {
        $.flag_pizza_trigger = 0;
        return false;
      }
      if (
        !$.player1.isInArea3D(-894.1, 798.7, 1.0, -914.1, 818.7, 21.0, false) &&
        !$.player1.isInArea3D(-1018.7, 78.6, 1.2, -1038.7, 98.6, 21.2, false) &&
        !$.player1.isInArea3D(403.8, 87.7, 0.9, 423.8, 107.7, 20.9, false)
      ) {
        $.flag_pizza_trigger = 1;
        return false;
      }
      return $.flag_pizza_mission_passed == 0 && $.flag_pizza_trigger == 0;
    },
    beforeMission: makeTitleBefore("PIZ1_A"),
  },

  // =========================================================================
  // STADIUM: Hyman Memorial Stadium
  // =========================================================================
  {
    scriptPath: "./side/ovalring.ts",
    name: "Hotring",
    category: "Stadium",
    startSetup: { pos: staticPos(-1110.3314, 1331.0956, 20.1119) },
    async canStart() {
      return $.day_counter == 0 && $.player1.locateOnFoot3D(-1110.3314, 1331.0956, 20.1119, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeStadiumBefore("HOTRNG"),
  },
  {
    scriptPath: "./side/mm.ts",
    name: "Bloodring",
    category: "Stadium",
    startSetup: { pos: staticPos(-1110.3314, 1331.0956, 20.1119) },
    async canStart() {
      return $.day_counter == 1 && $.player1.locateOnFoot3D(-1110.3314, 1331.0956, 20.1119, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeStadiumBefore("BLODRNG"),
  },
  {
    scriptPath: "./side/kickstart.ts",
    name: "Dirtring",
    category: "Stadium",
    startSetup: { pos: staticPos(-1110.3314, 1331.0956, 20.1119) },
    async canStart() {
      return $.day_counter == 2 && $.player1.locateOnFoot3D(-1110.3314, 1331.0956, 20.1119, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeStadiumBefore("DIRTRNG"),
  },

  // Off-road & Checkpoint Courses
  {
    scriptPath: "./side/bmx_1.ts",
    name: "Trial by Dirt",
    category: "Side",
    startSetup: { pos: staticPos(-425.0, 1410.0, 10.5), vehicleModel: sanchez },
    async canStart() {
      if (!$.player1.isInModel(sanchez)) {
        if (!$.player1.isInModel(landstal)) {
          $.bmx_1_trigger = 0;
        }
        return false;
      }
      if (!$.player1.isInArea3D(-430.0, 1405.0, 8.5, -420.0, 1415.0, 12.5, false)) {
        $.bmx_1_trigger = 1;
        return false;
      }
      return $.bmx_1_trigger == 0;
    },
    beforeMission: makeTitleBefore("BMX_1"),
  },
  {
    scriptPath: "./side/bmx_2.ts",
    name: "Test Track",
    category: "Side",
    startSetup: { pos: staticPos(-425.0, 1410.0, 10.5), vehicleModel: landstal },
    async canStart() {
      if (!$.player1.isInModel(landstal)) {
        if (!$.player1.isInModel(sanchez)) {
          $.bmx_1_trigger = 0;
        }
        return false;
      }
      if (!$.player1.isInArea3D(-430.0, 1405.0, 8.5, -420.0, 1415.0, 12.5, false)) {
        $.bmx_1_trigger = 1;
        return false;
      }
      return $.bmx_1_trigger == 0;
    },
    beforeMission: makeTitleBefore("BMX_2"),
  },
  {
    scriptPath: "./side/miami_4x4_1.ts",
    name: "PCJ Playground",
    category: "Side",
    startSetup: { pos: staticPos(507.4, -308.8, 12.5), vehicleModel: pcj600 },
    async canStart() {
      if (!$.player1.isInAnyCar()) {
        $.flag_4x4one_trigger = 0;
        return false;
      }
      if (!$.player1.isInZone("BEACH3") || !$.player1.isInModel(pcj600)) {
        return false;
      }
      if (!$.player1.isInArea3D(504.4, -311.8, 12.0, 510.4, -305.8, 14.0, false)) {
        $.flag_4x4one_trigger = 1;
        return false;
      }
      return $.flag_4x4one_trigger == 0;
    },
    beforeMission: makeTitleBefore("T4X4_1"),
  },
  {
    scriptPath: "./side/carpark_1.ts",
    name: "Cone Crazy",
    category: "Side",
    startSetup: { pos: staticPos(127.5, -1157.5, 29.0), vehicleModel: STALLION },
    async canStart() {
      if (!$.player1.isInModel(STALLION)) {
        $.flag_carpark1_trigger = 0;
        return false;
      }
      if (!$.player1.isInArea3D(125.0, -1155.0, 27.0, 130.0, -1160.0, 33.0, false)) {
        $.flag_carpark1_trigger = 1;
        return false;
      }
      return $.flag_carpark1_trigger == 0;
    },
    beforeMission: makeTitleBefore("MM_1"),
  },

  // Chopper Checkpoints
  {
    scriptPath: "./side/heli1.ts",
    name: "Ocean Beach Chopper Checkpoint",
    category: "Side",
    startSetup: { pos: () => ({ x: $.heli1x, y: $.heli1y, z: $.heli1z }), vehicleModel: SPARROW },
    async canStart() {
      return $.player1.isInModel(SPARROW) && $.player1.locateInCar3D($.heli1x, $.heli1y, $.heli1z, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeTitleBefore("HELI_1", 5),
  },
  {
    scriptPath: "./side/heli2.ts",
    name: "Vice Point Chopper Checkpoint",
    category: "Side",
    startSetup: { pos: () => ({ x: $.heli2x, y: $.heli2y, z: $.heli2z }), vehicleModel: SPARROW },
    async canStart() {
      return $.player1.isInModel(SPARROW) && $.player1.locateInCar3D($.heli2x, $.heli2y, $.heli2z, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeTitleBefore("HELI_2", 5),
  },
  {
    scriptPath: "./side/heli3.ts",
    name: "Little Haiti Chopper Checkpoint",
    category: "Side",
    startSetup: { pos: () => ({ x: $.heli3x, y: $.heli3y, z: $.heli3z }), vehicleModel: sparrow },
    async canStart() {
      return $.player1.isInModel(sparrow) && $.player1.locateInCar3D($.heli3x, $.heli3y, $.heli3z, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeTitleBefore("HELI_3", 5),
  },
  {
    scriptPath: "./side/heli4.ts",
    name: "Downtown Chopper Checkpoint",
    category: "Side",
    startSetup: { pos: () => ({ x: $.heli4x, y: $.heli4y, z: $.heli4z }), vehicleModel: sparrow },
    async canStart() {
      return $.player1.isInModel(sparrow) && $.player1.locateInCar3D($.heli4x, $.heli4y, $.heli4z, 2.0, 2.0, 2.0, false);
    },
    beforeMission: makeTitleBefore("HELI_4", 5),
  },

  // =========================================================================
  // RC: Top Fun Missions
  // =========================================================================
  {
    scriptPath: "./side/rcheli1.ts",
    name: "RC Raider Pickup",
    category: "RC",
    startSetup: { pos: staticPos(-1235.1, -1235.7, 15.0), vehicleModel: topfun },
    async canStart() {
      if (!$.player1.isInModel(topfun)) {
        $.has_player_just_done_rcheli_mission = 0;
        return false;
      }
      return $.has_player_just_done_rcheli_mission == 0 &&
        $.player1.locateAnyMeans2D(-1235.1, -1235.7, 4.0, 4.0, false) &&
        $.player1.isSittingInAnyCar();
    },
    beforeMission: makeRcBefore("RCH1_11"),
  },
  {
    scriptPath: "./side/rcrace1.ts",
    name: "RC Bandit Race",
    category: "RC",
    startSetup: { pos: staticPos(718.4650, 701.3998, 11.5), vehicleModel: topfun },
    async canStart() {
      if (!$.player1.isInModel(topfun)) {
        $.has_player_just_done_rcrace_mission = 0;
        return false;
      }
      return $.has_player_just_done_rcrace_mission == 0 &&
        $.player1.locateAnyMeans2D(718.4650, 701.3998, 3.0, 3.0, false) &&
        $.player1.isSittingInAnyCar();
    },
    beforeMission: makeRcBefore("RCR1_5"),
  },
  {
    scriptPath: "./side/rcplne1.ts",
    name: "RC Baron Race",
    category: "RC",
    startSetup: { pos: staticPos(307.917, 1254.622, 27.595), vehicleModel: topfun },
    async canStart() {
      if (!$.player1.isInModel(topfun)) {
        $.has_player_just_done_rcplane_mission = 0;
        return false;
      }
      return $.has_player_just_done_rcplane_mission == 0 &&
        $.player1.locateAnyMeans3D(307.917, 1254.622, 27.595, 4.0, 4.0, 4.0, false) &&
        $.player1.isSittingInAnyCar();
    },
    beforeMission: makeRcBefore("RCPL1_7"),
  },
];
