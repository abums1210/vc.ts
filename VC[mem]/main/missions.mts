import { $, bankjob_script_cut, baron_script_cut, biker_script_cut, counter_script_cut, cuban_script_cut, general_script_cut, get_fading_status, haitian_script_cut, kent_script_cut, lawyer_script_cut, make_player_safe, phil_script_cut, porn_script_cut, rock_script_cut, taxiwar_script_cut } from '../utils';

export interface MissionDefinition {
    name: string;
    scriptPath: string;
    canStart(): Promise<boolean>;
    beforeMission?(firstTime: boolean): Promise<void | boolean>;
    afterMission?(): Promise<void>;
    onPassed?(): void;
    onFailed?(): void;
}

export const missions: MissionDefinition[] = [
    {
        scriptPath: './story/intro.ts',
        name: 'Intro Movie',
        async canStart() {
            return !$._flag_intro_passed && !$.flag_intro_passed;
        },
        async afterMission() {
            $._flag_intro_passed = 1;
            $.flag_intro_passed = 1;
        },
    },
    {
        scriptPath: './story/hotel.ts',
        name: 'An Old Friend',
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
                if ($.player1.isPlaying()) {
                    if ($.player1.locateOnFoot3D(204.2, -1287.8, 14.4, 2.0, 2.0, 2.0, false)) {
                        $.scplayer.setObjGotoCoordOnFoot(203.0, -1294.5);
                    }
                }
            }
            await make_player_safe();
            Text.PrintBig('INT_B', 15000, 2);
            await get_fading_status();
        },
    },
    // Ken Rosenberg (Lawyer)
    {
        scriptPath: './story/lawyer1.ts',
        name: 'The Party',
        async canStart() {
            if ($.flag_hotel_mission1_passed == 0 || $.flag_lawyer_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.lawyerx, $.lawyery, $.lawyerz, 1.2, 1.2, 2.0, false);
        },
        async beforeMission() {
            await lawyer_script_cut();
            await make_player_safe();
            Text.PrintBig('LAW_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/lawyer2.ts',
        name: 'Back Alley Brawl',
        async canStart() {
            if ($.flag_lawyer_mission1_passed == 0 || $.flag_lawyer_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.lawyerx, $.lawyery, $.lawyerz, 1.2, 1.2, 2.0, false);
        },
        async beforeMission() {
            await lawyer_script_cut();
            await make_player_safe();
            Text.PrintBig('LAW_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/lawyer3.ts',
        name: 'Jury Fury',
        async canStart() {
            if ($.flag_lawyer_mission2_passed == 0 || $.flag_lawyer_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.lawyerx, $.lawyery, $.lawyerz, 1.2, 1.2, 2.0, false);
        },
        async beforeMission() {
            await lawyer_script_cut();
            await make_player_safe();
            Text.PrintBig('LAW_3', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/lawyer4.ts',
        name: 'Riot',
        async canStart() {
            if ($.flag_lawyer_mission3_passed == 0 || $.flag_lawyer_mission4_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.lawyerx, $.lawyery, $.lawyerz, 1.2, 1.2, 2.0, false);
        },
        async beforeMission() {
            await lawyer_script_cut();
            await make_player_safe();
            Text.PrintBig('LAW_4', 15000, 2);
            await get_fading_status();
        },
    },
    // Colonel Cortez (General)
    {
        scriptPath: './story/general1.ts',
        name: 'Treacherous Swine',
        async canStart() {
            if ($.flag_lawyer_mission1_passed == 0 || $.flag_general_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.generalx, $.generaly, $.generalz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await general_script_cut();
            await make_player_safe();
            Text.PrintBig('COL_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/general2.ts',
        name: 'Mall Shootout',
        async canStart() {
            if ($.flag_general_mission1_passed == 0 || $.flag_general_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.generalx, $.generaly, $.generalz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await general_script_cut();
            await make_player_safe();
            Text.PrintBig('COL_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/general3.ts',
        name: 'Guardian Angels',
        async canStart() {
            if ($.flag_general_mission2_passed == 0 || $.flag_general_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.generalx, $.generaly, $.generalz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await general_script_cut();
            await make_player_safe();
            Text.PrintBig('COL_3', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/general4.ts',
        name: 'Sir, Yes Sir!',
        async canStart() {
            if ($.flag_general_mission3_passed == 0 || $.flag_general_mission4_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.generalx, $.generaly, $.generalz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await general_script_cut();
            await make_player_safe();
            Text.PrintBig('COL_4', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/general5.ts',
        name: 'All Hands On Deck!',
        async canStart() {
            if ($.flag_general_mission4_passed == 0 || $.flag_general_mission5_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.generalx, $.generaly, $.generalz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await general_script_cut();
            await make_player_safe();
            Text.PrintBig('COL_5', 15000, 2);
            await get_fading_status();
        },
    },
    // Ricardo Diaz (Baron)
    {
        scriptPath: './story/baron1.ts',
        name: 'The Chase',
        async canStart() {
            if ($.flag_general_mission2_passed == 0 || $.flag_baron_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.baronx, $.barony, $.baronz, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            await baron_script_cut();
            await make_player_safe();
            Text.PrintBig('COK_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/baron2.ts',
        name: "Phnom Penh '86",
        async canStart() {
            if ($.flag_baron_mission1_passed == 0 || $.flag_baron_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.baronx, $.barony, $.baronz, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            await baron_script_cut();
            await make_player_safe();
            Text.PrintBig('COK_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/baron3.ts',
        name: 'The Fastest Boat',
        async canStart() {
            if ($.flag_baron_mission2_passed == 0 || $.flag_baron_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.baronx, $.barony, $.baronz, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            await baron_script_cut();
            await make_player_safe();
            Text.PrintBig('COK_3', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/baron4.ts',
        name: 'Supply & Demand',
        async canStart() {
            if ($.flag_baron_mission3_passed == 0 || $.flag_baron_mission4_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.baronx, $.barony, $.baronz, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            await baron_script_cut();
            await make_player_safe();
            Text.PrintBig('COK_4', 15000, 2);
            await get_fading_status();
        },
    },
    // Kent Paul
    {
        scriptPath: './story/kent1.ts',
        name: 'Death Row',
        async canStart() {
            if ($.flag_baron_mission4_passed == 0 || $.flag_kent_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D(491.0, -77.7, 10.4, 2.5, 2.5, 2.5, false);
        },
        async beforeMission() {
            await kent_script_cut();
            await make_player_safe();
            Text.PrintBig('KENT_1', 15000, 2);
            await get_fading_status();
        },
    },
    // Rub Out
    {
        scriptPath: './story/baron5.ts',
        name: 'Rub Out',
        async canStart() {
            if ($.flag_baron_mission4_passed == 0 || $.flag_kent_mission1_passed == 0 || $.flag_baron_mission5_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.baron2x, $.baron2y, $.baron2z, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            await make_player_safe();
            Text.PrintBig('ASS_1', 15000, 2);
            await get_fading_status();
        },
    },
    // Avery Carrington (Sergio)
    {
        scriptPath: './story/serg1.ts',
        name: 'Four Iron',
        async canStart() {
            if ($.flag_lawyer_mission4_passed == 0 || $.flag_sergio_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.sergiox, $.sergioy, $.sergioz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await make_player_safe();
            Text.PrintBig('TEX_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/serg3.ts',
        name: 'Demolition Man',
        async canStart() {
            if ($.flag_sergio_mission1_passed == 0 || $.flag_sergio_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.sergiox, $.sergioy, $.sergioz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await make_player_safe();
            Text.PrintBig('TEX_3', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/serg2.ts',
        name: 'Two Bit Hit',
        async canStart() {
            if ($.flag_sergio_mission2_passed == 0 || $.flag_baron_mission2_passed == 0 || $.flag_sergio_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.sergiox, $.sergioy, $.sergioz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await make_player_safe();
            Text.PrintBig('TEX_2', 15000, 2);
            await get_fading_status();
        },
    },
    // Tommy Vercetti Estate (Protection Ring)
    {
        scriptPath: './story/prot1.ts',
        name: 'Shakedown',
        async canStart() {
            if ($.flag_baron_mission5_passed == 0 || $.flag_protect_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D(-378.3, -579.8, 24.5, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await make_player_safe();
            Text.PrintBig('BUD_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/prot2.ts',
        name: 'Bar Brawl',
        async canStart() {
            if ($.flag_protect_mission1_passed == 0 || $.flag_protect_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D(-397.4, -561.3, 18.7, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await make_player_safe();
            Text.PrintBig('BUD_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/prot3.ts',
        name: 'Cop Land',
        async canStart() {
            if ($.flag_protect_mission2_passed == 0 || $.flag_protect_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D(-348.5, -541.8, 16.4, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await make_player_safe();
            Text.PrintBig('BUD_3', 15000, 2);
            await get_fading_status();
        },
    },
    // Finale
    {
        scriptPath: './story/cap_1.ts',
        name: 'Cap the Collector',
        async canStart() {
            if ($.flag_counter_mission2_passed == 0 || $.flag_finale_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.counterx, $.countery, $.counterz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await counter_script_cut();
            await make_player_safe();
            Text.PrintBig('CAP_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './story/finale.ts',
        name: 'Keep Your Friends Close...',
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
                    Text.PrintHelp('FIN_B6');
                    $.got_money_help_print = 1;
                }
                return false;
            }
            return true;
        },
        async beforeMission() {
            await make_player_safe();
            Text.PrintBig('FIN_1', 15000, 2);
            await get_fading_status();
        },
    },
    // =========================================================================
    // ASSETS: Property Purchases & Cutscenes
    // =========================================================================
    {
        scriptPath: './assets/buypro1.ts',
        name: 'Buy Print Works',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $._flag_bought_printworks == 0 && $.print_works_pickup.hasBeenCollected();
        },
        async afterMission() {
            $._flag_bought_printworks = 1;
        },
    },
    {
        scriptPath: './assets/buypro2.ts',
        name: 'Buy Film Studio',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $._flag_bought_filmstudio == 0 && $.pornbuy_pickup.hasBeenCollected();
        },
        async afterMission() {
            $._flag_bought_filmstudio = 1;
        },
    },
    {
        scriptPath: './assets/buypro3.ts',
        name: 'Buy Malibu Club',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $.flag_bought_malibu == 0 && $.bankbuy_pickup.hasBeenCollected();
        },
    },
    {
        scriptPath: './assets/buypro4.ts',
        name: 'Buy Pole Position Club',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $._flag_bought_poleposition == 0 && $.strpbuy_pickup.hasBeenCollected();
        },
        async afterMission() {
            $._flag_bought_poleposition = 1;
        },
    },
    {
        scriptPath: './assets/buypro5.ts',
        name: 'Buy El Swanko Casa',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $.elswanko_bought == 0 && $.nbmnbuy_pickup.hasBeenCollected();
        },
    },
    {
        scriptPath: './assets/buypro6.ts',
        name: 'Buy Links View Apartment',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $.links_view_bought == 0 && $.lnkvbuy_pickup.hasBeenCollected();
        },
    },
    {
        scriptPath: './assets/buypro7.ts',
        name: 'Buy Hyman Condo',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $.hyman_condo_bought == 0 && $.hycobuy_pickup.hasBeenCollected();
        },
    },
    {
        scriptPath: './assets/buypro8.ts',
        name: 'Buy Ocean Heights Apartment',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $.ocean_heights_bought == 0 && $.ochebuy_pickup.hasBeenCollected();
        },
    },
    {
        scriptPath: './assets/buypro9.ts',
        name: 'Buy 1102 Washington Street',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $.washington_1102_bought == 0 && $.washbuy_pickup.hasBeenCollected();
        },
    },
    {
        scriptPath: './assets/buypro10.ts',
        name: 'Buy Vice Point',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $.vice_point_3321_bought == 0 && $.vcptbuy_pickup.hasBeenCollected();
        },
    },
    {
        scriptPath: './assets/buypro11.ts',
        name: 'Buy Skumole Shack',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $.skumole_bought == 0 && $.skumbuy_pickup.hasBeenCollected();
        },
    },
    {
        scriptPath: './assets/carbuy.ts',
        name: 'Buy Sunshine Autos',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $._flag_bought_carshowroom == 0 && $.carbuy_pickup.hasBeenCollected();
        },
        async beforeMission() {
            $.player1.makeSafeForCutscene();
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Streaming.Switch(false);
            Text.PrintBig('SUNSHIN', 6000, 2);
            await get_fading_status();
        },
        async afterMission() {
            $._flag_bought_carshowroom = 1;
        },
    },
    {
        scriptPath: './assets/icecut.ts',
        name: 'Buy Cherry Popper Ice Cream',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $._flag_bought_icecream == 0 && $.icebuy_pickup.hasBeenCollected();
        },
        async beforeMission() {
            $.player1.makeSafeForCutscene();
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Streaming.Switch(false);
            Text.PrintBig('CHERRYP', 6000, 2);
            await get_fading_status();
        },
        async afterMission() {
            $._flag_bought_icecream = 1;
        },
    },
    {
        scriptPath: './assets/taxicut.ts',
        name: 'Buy Kaufman Cabs',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $._flag_bought_taxico == 0 && $.taxibuy_pickup.hasBeenCollected();
        },
        async beforeMission() {
            $.player1.makeSafeForCutscene();
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Streaming.Switch(false);
            Text.PrintBig('KAUFCAB', 6000, 2);
            await get_fading_status();
        },
        async afterMission() {
            $._flag_bought_taxico = 1;
        },
    },
    {
        scriptPath: './assets/boatbuy.ts',
        name: 'Buy Boatyard',
        async canStart() {
            return $.flag_protect_mission1_passed == 1 && $._flag_bought_boatyard == 0 && $.boatbuy_pickup.hasBeenCollected();
        },
        async beforeMission() {
            $.player1.makeSafeForCutscene();
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Streaming.Switch(false);
            Text.PrintBig('BOATYAR', 6000, 2);
            await get_fading_status();
        },
        async afterMission() {
            $._flag_bought_boatyard = 1;
        },
    },
    // Malibu Club
    {
        scriptPath: './assets/bankj1.ts',
        name: 'No Escape?',
        async canStart() {
            if ($.flag_bought_malibu == 0 || $.flag_bankjob_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.bankjobx, $.bankjoby, $.bankjobz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await bankjob_script_cut();
            await make_player_safe();
            Text.PrintBig('BANK_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './assets/bankj2.ts',
        name: 'The Shootist',
        async canStart() {
            if ($.flag_bankjob_mission1_passed == 0 || $.flag_bankjob_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.bankjobx, $.bankjoby, $.bankjobz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await bankjob_script_cut();
            await make_player_safe();
            Text.PrintBig('BANK_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './assets/bankj3.ts',
        name: 'The Driver',
        async canStart() {
            if ($.flag_bankjob_mission2_passed == 0 || $.flag_bankjob_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.bankjobx, $.bankjoby, $.bankjobz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await bankjob_script_cut();
            await make_player_safe();
            Text.PrintBig('BANK_3', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './assets/bankj4.ts',
        name: 'The Job',
        async canStart() {
            if ($.flag_bankjob_mission3_passed == 0 || $.flag_bankjob_mission4_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.bankjobx, $.bankjoby, $.bankjobz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await bankjob_script_cut();
            await make_player_safe();
            Text.PrintBig('BANK_4', 15000, 2);
            await get_fading_status();
        },
    },
    // InterGlobal Films (Porn Studio)
    {
        scriptPath: './assets/porn1.ts',
        name: 'Recruitment Drive',
        async canStart() {
            if ($._flag_bought_filmstudio == 0 || $.flag_porn_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.pornx, $.porny, $.pornz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await porn_script_cut();
            await make_player_safe();
            Text.PrintBig('PORN_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './assets/porn2.ts',
        name: 'Dildo Dodo',
        async canStart() {
            if ($.flag_porn_mission1_passed == 0 || $.flag_porn_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.pornx, $.porny, $.pornz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await porn_script_cut();
            await make_player_safe();
            Text.PrintBig('PORN_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './assets/porn3.ts',
        name: 'Martha\'s Mug Shot',
        async canStart() {
            if ($.flag_porn_mission2_passed == 0 || $.flag_porn_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.pornx, $.porny, $.pornz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await porn_script_cut();
            await make_player_safe();
            Text.PrintBig('PORN_3', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './assets/porn4.ts',
        name: 'G-Spotlight',
        async canStart() {
            if ($.flag_porn_mission3_passed == 0 || $.flag_porn_mission4_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.pornx, $.porny, $.pornz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await porn_script_cut();
            await make_player_safe();
            Text.PrintBig('PORN_4', 15000, 2);
            await get_fading_status();
        },
    },
    // Print Works
    {
        scriptPath: './assets/count1.ts',
        name: 'Spilling the Beans',
        async canStart() {
            if ($._flag_bought_printworks == 0 || $.flag_counter_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.counterx, $.countery, $.counterz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await counter_script_cut();
            await make_player_safe();
            Text.PrintBig('CNT_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './assets/count2.ts',
        name: 'Hit the Courier',
        async canStart() {
            if ($.flag_counter_mission1_passed == 0 || $.flag_counter_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.counterx, $.countery, $.counterz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await counter_script_cut();
            await make_player_safe();
            Text.PrintBig('CNT_2', 15000, 2);
            await get_fading_status();
        },
    },
    // Kaufman Cabs
    {
        scriptPath: './assets/taxiwar1.ts',
        name: 'V.I.P.',
        async canStart() {
            if ($._flag_bought_taxico == 0 || $.flag_taxiwar_mission1_passed == 1) {
                return false;
            }
            return $.player1.isInModel(kaufman) && $.player1.locateInCar3D($.taxiwarx, $.taxiwary, $.taxiwarz, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            $.been_in_a_taxi_before = 1;
            await taxiwar_script_cut();
            Text.PrintBig('TAXI_1', 15000, 2);
            $.flag_taxi1_mission_launched = 1;
        },
    },
    {
        scriptPath: './assets/taxiwar2.ts',
        name: 'Friendly Rivalry',
        async canStart() {
            if ($.flag_taxiwar_mission1_passed == 0 || $.flag_taxiwar_mission2_passed == 1) {
                return false;
            }
            return $.player1.isInModel(kaufman) && $.player1.locateInCar3D($.taxiwarx, $.taxiwary, $.taxiwarz, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            $.been_in_a_taxi_before = 1;
            await taxiwar_script_cut();
            Text.PrintBig('TAXI_2', 15000, 2);
            $.flag_taxi1_mission_launched = 1;
        },
    },
    {
        scriptPath: './assets/taxiwar3.ts',
        name: 'Cabmaggedon',
        async canStart() {
            if ($.flag_taxiwar_mission2_passed == 0 || $.flag_taxiwar_mission3_passed == 1) {
                return false;
            }
            return $.player1.isInModel(kaufman) && $.player1.locateInCar3D($.taxiwarx, $.taxiwary, $.taxiwarz, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            $.been_in_a_taxi_before = 1;
            await taxiwar_script_cut();
            Text.PrintBig('TAXI_3', 15000, 2);
            $.flag_taxi1_mission_launched = 1;
        },
    },
    // Sunshine Autos Street Races
    {
        scriptPath: './assets/races.ts',
        name: 'Sunshine Autos Races',
        async canStart() {
            return $._flag_bought_carshowroom == 1 && $.player1.locateOnFoot3D(-967.7050, -827.3005, 5.7702, 1.5, 2.0, 2.0, false);
        },
    },
    // Cherry Popper Distribution
    {
        scriptPath: './assets/icecream1.ts',
        name: 'Distribution',
        async canStart() {
            return $._flag_bought_icecream == 1 && $.player1.isInModel(mrwhoop) && $.player1.locateInCar3D($.icecreamx, $.icecreamy, $.icecreamz, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            Text.PrintBig('CREAM', 15000, 2);
            $.player1.setControl(false);
            Hud.SwitchWidescreen(true);
        },
    },
    // Boatyard Checkpoint Charlie
    {
        scriptPath: './assets/cokerun.ts',
        name: 'Checkpoint Charlie',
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
            Text.PrintBig('BOAT_N', 15000, 2);
            $.player1.setControl(false);
            await get_fading_status();
        },
    },
    // =========================================================================
    // SIDE MISSIONS: Phil Cassidy, Bikers, Cubans, Haitians, Love Fist
    // =========================================================================
    {
        scriptPath: './side/phil1.ts',
        name: 'Gun Runner',
        async canStart() {
            if ($.flag_bankjob_mission4_passed == 0 || $.flag_phil_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.philx, $.phily, $.philz, 1.5, 1.0, 2.0, false);
        },
        async beforeMission() {
            await phil_script_cut();
            await make_player_safe();
            Text.PrintBig('PHIL_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/phil2.ts',
        name: 'Boomshine Saigon',
        async canStart() {
            if ($.flag_phil_mission1_passed == 0 || $.flag_phil_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.philx, $.phily, $.philz, 1.5, 1.0, 2.0, false);
        },
        async beforeMission() {
            await phil_script_cut();
            await make_player_safe();
            Text.PrintBig('PHIL_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/bike1.ts',
        name: 'Alloy Wheels of Steel',
        async canStart() {
            if ($.flag_rock_mission2_passed == 0 || $.flag_bikers_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.bikersx, $.bikersy, $.bikersz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await biker_script_cut();
            await make_player_safe();
            Text.PrintBig('BIKE_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/bike2.ts',
        name: 'Messing with the Man',
        async canStart() {
            if ($.flag_bikers_mission1_passed == 0 || $.flag_bikers_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.bikersx, $.bikersy, $.bikersz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await biker_script_cut();
            await make_player_safe();
            Text.PrintBig('BIKE_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/bike3.ts',
        name: 'Hog Tied',
        async canStart() {
            if ($.flag_bikers_mission2_passed == 0 || $.flag_bikers_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.bikersx, $.bikersy, $.bikersz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await biker_script_cut();
            await make_player_safe();
            Text.PrintBig('BIKE_3', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/cuban1.ts',
        name: 'Stunt Boat Challenge',
        async canStart() {
            if ($.flag_sergio_mission1_passed == 0 || $.flag_cuban_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.cubanx, $.cubany, $.cubanz, 2.0, 2.2, 3.0, false);
        },
        async beforeMission() {
            await cuban_script_cut();
            await make_player_safe();
            Text.PrintBig('CUB_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/cuban2.ts',
        name: 'Cannon Fodder',
        async canStart() {
            if ($.flag_cuban_mission1_passed == 0 || $.flag_cuban_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.cubanx, $.cubany, $.cubanz, 2.0, 2.2, 3.0, false);
        },
        async beforeMission() {
            await cuban_script_cut();
            await make_player_safe();
            Text.PrintBig('CUB_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/cuban3.ts',
        name: 'Naval Engagement',
        async canStart() {
            if ($.flag_cuban_mission2_passed == 0 || $.flag_cuban_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.cubanx, $.cubany, $.cubanz, 2.0, 2.2, 3.0, false);
        },
        async beforeMission() {
            await cuban_script_cut();
            await make_player_safe();
            Text.PrintBig('CUB_3', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/cuban4.ts',
        name: 'Trojan Voodoo',
        async canStart() {
            if ($.flag_cuban_mission3_passed == 0 || $.flag_cuban_mission4_passed == 1) {
                return false;
            }
            if (Game.IsGerman() ? $.flag_haitian_mission2_passed == 0 : $.flag_haitian_mission3_passed == 0) {
                return false;
            }
            return $.player1.locateOnFoot3D($.cubanx, $.cubany, $.cubanz, 2.0, 2.2, 3.0, false);
        },
        async beforeMission() {
            await cuban_script_cut();
            await make_player_safe();
            Text.PrintBig('CUB_4', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/hait1.ts',
        name: 'Juju Scramble',
        async canStart() {
            if ($.flag_sergio_mission1_passed == 0 || $.flag_haitian_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.haitianx, $.haitiany, $.haitianz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await haitian_script_cut();
            await make_player_safe();
            Text.PrintBig('HAT_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/hait2.ts',
        name: 'Bombs Away!',
        async canStart() {
            if ($.flag_haitian_mission1_passed == 0 || $.flag_haitian_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.haitianx, $.haitiany, $.haitianz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await haitian_script_cut();
            await make_player_safe();
            Text.PrintBig('HAT_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/hait3.ts',
        name: 'Dirty Lickin\'s',
        async canStart() {
            if ($.flag_haitian_mission2_passed == 0 || $.flag_haitian_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.haitianx, $.haitiany, $.haitianz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await haitian_script_cut();
            await make_player_safe();
            Text.PrintBig('HAT_3', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/rock1.ts',
        name: 'Love Juice',
        async canStart() {
            if ($.flag_kent_mission1_passed == 0 || $.flag_rock_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.rockx, $.rocky, $.rockz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await rock_script_cut();
            await make_player_safe();
            Text.PrintBig('ROCK_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/rock2.ts',
        name: 'Psycho Killer',
        async canStart() {
            if ($.flag_rock_mission1_passed == 0 || $.flag_rock_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.rockx, $.rocky, $.rockz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await rock_script_cut();
            await make_player_safe();
            Text.PrintBig('ROCK_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/rock3.ts',
        name: 'Publicity Tour',
        async canStart() {
            if ($.flag_rock_mission2_passed == 0 || $.flag_bikers_mission3_passed == 0 || $.flag_rock_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateOnFoot3D($.rockx, $.rocky, $.rockz, 1.5, 2.0, 2.0, false);
        },
        async beforeMission() {
            await rock_script_cut();
            await make_player_safe();
            Text.PrintBig('ROCK_3', 15000, 2);
            await get_fading_status();
        },
    },
    // Payphone Assassinations
    {
        scriptPath: './side/assin1.ts',
        name: 'Road Kill',
        async canStart() {
            if ($.flag_lawyer_mission4_passed == 0 || $.flag_assin_mission1_passed == 1) {
                return false;
            }
            return $.player1.locateStoppedOnFoot3D($.ass_1_x, $.ass_1_y, $.ass_1_z, 1.0, 1.0, 2.0, false);
        },
        async beforeMission() {
            ONMISSION = 1;
            $.assin_phone1.turnOff();
            $.player1.setControl(false);
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('JOB_1', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/assin2.ts',
        name: 'Waste the Wife',
        async canStart() {
            if ($.flag_assin_mission1_passed == 0 || $.flag_assin_mission2_passed == 1) {
                return false;
            }
            return $.player1.locateStoppedOnFoot3D($.ass_2_x, $.ass_2_y, $.ass_2_z, 1.0, 1.0, 2.0, false);
        },
        async beforeMission() {
            ONMISSION = 1;
            $.assin_phone2.turnOff();
            $.player1.setControl(false);
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('JOB_2', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/assin3.ts',
        name: 'Autocide',
        async canStart() {
            if ($.flag_assin_mission2_passed == 0 || $.flag_assin_mission3_passed == 1) {
                return false;
            }
            return $.player1.locateStoppedOnFoot3D($.ass_3_x, $.ass_3_y, $.ass_3_z, 1.0, 1.0, 2.0, false);
        },
        async beforeMission() {
            ONMISSION = 1;
            $.assin_phone3.turnOff();
            $.player1.setControl(false);
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('JOB_3', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/assin4.ts',
        name: 'Check Out at the Check In',
        async canStart() {
            if ($.flag_assin_mission3_passed == 0 || $.flag_assin_mission4_passed == 1) {
                return false;
            }
            return $.player1.locateStoppedOnFoot3D($.ass_4_x, $.ass_4_y, $.ass_4_z, 1.0, 1.0, 2.0, false);
        },
        async beforeMission() {
            ONMISSION = 1;
            $.assin_phone4.turnOff();
            $.player1.setControl(false);
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('JOB_4', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/assin5.ts',
        name: 'Loose Ends',
        async canStart() {
            if ($.flag_assin_mission4_passed == 0 || $.flag_assin_mission5_passed == 1) {
                return false;
            }
            return $.player1.locateStoppedOnFoot3D($.ass_5_x, $.ass_5_y, $.ass_5_z, 1.0, 1.0, 2.0, false);
        },
        async beforeMission() {
            ONMISSION = 1;
            $.assin_phone5.turnOff();
            $.player1.setControl(false);
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('JOB_5', 15000, 2);
            await get_fading_status();
        },
    },
    // Shooting Range
    {
        scriptPath: './side/range.ts',
        name: 'Shooting Range',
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
    // Oddjobs (Vehicle Missions)
    {
        scriptPath: './side/taxi1.ts',
        name: 'Taxi Driver',
        async canStart() {
            if (!$.player1.isInTaxi()) {
                return false;
            }
            const btn = $.controlmode == 3 ? 14 /* SQUARE */ : 19 /* RIGHTSHOCK */;
            return Pad.IsButtonPressed(0, btn);
        },
        async beforeMission() {
            Text.PrintBig('TAXI_M', 6000, 5);
            $.flag_taxi1_mission_launched = 1;
        },
    },
    {
        scriptPath: './side/ambulance.ts',
        name: 'Paramedic',
        async canStart() {
            if (!$.player1.isInModel(ambulan)) {
                return false;
            }
            const btn = $.controlmode == 3 ? 14 /* SQUARE */ : 19 /* RIGHTSHOCK */;
            return Pad.IsButtonPressed(0, btn);
        },
        async beforeMission() {
            Text.PrintBig('AMBUL_M', 6000, 5);
            $.been_in_ambulance_before = 1;
        },
    },
    {
        scriptPath: './side/firetruck.ts',
        name: 'Firefighter',
        async canStart() {
            if (!$.player1.isInModel(firetruk)) {
                return false;
            }
            const btn = $.controlmode == 3 ? 14 /* SQUARE */ : 19 /* RIGHTSHOCK */;
            return Pad.IsButtonPressed(0, btn);
        },
        async beforeMission() {
            Text.PrintBig('FIRE_M', 6000, 5);
            $.been_in_a_firetruk_before = 1;
        },
    },
    {
        scriptPath: './side/copcar.ts',
        name: 'Vigilante',
        async canStart() {
            if (!$.scplayer.isInAnyPoliceVehicle() && !$.player1.isInModel(HUNTER) && !$.player1.isInModel(FBICAR)) {
                return false;
            }
            const btn = $.controlmode == 3 ? 14 /* SQUARE */ : 19 /* RIGHTSHOCK */;
            return Pad.IsButtonPressed(0, btn);
        },
        async beforeMission() {
            if ($.player1.isInModel(HUNTER)) {
                Text.PrintBig('COP_M3', 6000, 5);
            } else if ($.player1.isInModel(CHEETAH)) {
                Text.PrintBig('COP_M2', 6000, 5);
            } else {
                Text.PrintBig('COP_M', 6000, 5);
            }
            $.been_in_a_copcar_before = 1;
        },
    },
    {
        scriptPath: './side/pizza.ts',
        name: 'Pizza Boy',
        async canStart() {
            if (!$.player1.isInModel(pizzaboy)) {
                $.flag_pizza_trigger = 0;
                return false;
            }
            if (!$.player1.isInArea3D(-894.1, 798.7, 1.0, -914.1, 818.7, 21.0, false) &&
                !$.player1.isInArea3D(-1018.7, 78.6, 1.2, -1038.7, 98.6, 21.2, false) &&
                !$.player1.isInArea3D(403.8, 87.7, 0.9, 423.8, 107.7, 20.9, false)) {
                $.flag_pizza_trigger = 1;
                return false;
            }
            return $.flag_pizza_mission_passed == 0 && $.flag_pizza_trigger == 0;
        },
        async beforeMission() {
            Text.PrintBig('PIZ1_A', 15000, 2);
        },
    },
    // Hyman Memorial Stadium
    {
        scriptPath: './side/ovalring.ts',
        name: 'Hotring',
        async canStart() {
            return $.day_counter == 0 && $.player1.locateOnFoot3D(-1110.3314, 1331.0956, 20.1119, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            ONMISSION = 1;
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('HOTRNG', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/mm.ts',
        name: 'Bloodring',
        async canStart() {
            return $.day_counter == 1 && $.player1.locateOnFoot3D(-1110.3314, 1331.0956, 20.1119, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            ONMISSION = 1;
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('BLODRNG', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/kickstart.ts',
        name: 'Dirtring',
        async canStart() {
            return $.day_counter == 2 && $.player1.locateOnFoot3D(-1110.3314, 1331.0956, 20.1119, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            ONMISSION = 1;
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('DIRTRNG', 15000, 2);
            await get_fading_status();
        },
    },
    // Off-road & Checkpoint Courses
    {
        scriptPath: './side/bmx_1.ts',
        name: 'Trial by Dirt',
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
        async beforeMission() {
            Text.PrintBig('BMX_1', 15000, 2);
        },
    },
    {
        scriptPath: './side/bmx_2.ts',
        name: 'Test Track',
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
        async beforeMission() {
            Text.PrintBig('BMX_2', 15000, 2);
        },
    },
    {
        scriptPath: './side/miami_4x4_1.ts',
        name: 'PCJ Playground',
        async canStart() {
            if (!$.player1.isInAnyCar()) {
                $.flag_4x4one_trigger = 0;
                return false;
            }
            if (!$.player1.isInZone('BEACH3') || !$.player1.isInModel(pcj600)) {
                return false;
            }
            if (!$.player1.isInArea3D(504.4, -311.8, 12.0, 510.4, -305.8, 14.0, false)) {
                $.flag_4x4one_trigger = 1;
                return false;
            }
            return $.flag_4x4one_trigger == 0;
        },
        async beforeMission() {
            Text.PrintBig('T4X4_1', 15000, 2);
        },
    },
    {
        scriptPath: './side/carpark_1.ts',
        name: 'Cone Crazy',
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
        async beforeMission() {
            Text.PrintBig('MM_1', 15000, 2);
        },
    },
    // Chopper Checkpoints
    {
        scriptPath: './side/heli1.ts',
        name: 'Ocean Beach Chopper Checkpoint',
        async canStart() {
            return $.player1.isInModel(SPARROW) && $.player1.locateInCar3D($.heli1x, $.heli1y, $.heli1z, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            Text.PrintBig('HELI_1', 15000, 5);
        },
    },
    {
        scriptPath: './side/heli2.ts',
        name: 'Vice Point Chopper Checkpoint',
        async canStart() {
            return $.player1.isInModel(SPARROW) && $.player1.locateInCar3D($.heli2x, $.heli2y, $.heli2z, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            Text.PrintBig('HELI_2', 15000, 5);
        },
    },
    {
        scriptPath: './side/heli3.ts',
        name: 'Little Haiti Chopper Checkpoint',
        async canStart() {
            return $.player1.isInModel(sparrow) && $.player1.locateInCar3D($.heli3x, $.heli3y, $.heli3z, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            Text.PrintBig('HELI_3', 15000, 5);
        },
    },
    {
        scriptPath: './side/heli4.ts',
        name: 'Downtown Chopper Checkpoint',
        async canStart() {
            return $.player1.isInModel(sparrow) && $.player1.locateInCar3D($.heli4x, $.heli4y, $.heli4z, 2.0, 2.0, 2.0, false);
        },
        async beforeMission() {
            Text.PrintBig('HELI_4', 15000, 5);
        },
    },
    // Top Fun RC Missions
    {
        scriptPath: './side/rcheli1.ts',
        name: 'RC Raider Pickup',
        async canStart() {
            if (!$.player1.isInModel(topfun)) {
                $.has_player_just_done_rcheli_mission = 0;
                return false;
            }
            return $.has_player_just_done_rcheli_mission == 0 && $.player1.locateAnyMeans2D(-1235.1, -1235.7, 4.0, 4.0, false) && $.player1.isSittingInAnyCar();
        },
        async beforeMission() {
            $.player1.setControl(false);
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('RCH1_11', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/rcrace1.ts',
        name: 'RC Bandit Race',
        async canStart() {
            if (!$.player1.isInModel(topfun)) {
                $.has_player_just_done_rcrace_mission = 0;
                return false;
            }
            return $.has_player_just_done_rcrace_mission == 0 && $.player1.locateAnyMeans2D(718.4650, 701.3998, 3.0, 3.0, false) && $.player1.isSittingInAnyCar();
        },
        async beforeMission() {
            $.player1.setControl(false);
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('RCR1_5', 15000, 2);
            await get_fading_status();
        },
    },
    {
        scriptPath: './side/rcplne1.ts',
        name: 'RC Baron Race',
        async canStart() {
            if (!$.player1.isInModel(topfun)) {
                $.has_player_just_done_rcplane_mission = 0;
                return false;
            }
            return $.has_player_just_done_rcplane_mission == 0 && $.player1.locateAnyMeans3D(307.917, 1254.622, 27.595, 4.0, 4.0, 4.0, false) && $.player1.isSittingInAnyCar();
        },
        async beforeMission() {
            $.player1.setControl(false);
            Camera.SetFadingColor(0, 0, 0);
            Camera.DoFade(1500, 0);
            Text.PrintBig('RCPL1_7', 15000, 2);
            await get_fading_status();
        },
    },
];
