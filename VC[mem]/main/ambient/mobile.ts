import { Button, PadId, RadarSprite } from "../../../.config/vc.enums.mts";
import { loadModels, releaseModels } from "../../core/index.mts";
import { $ } from "../../utils";

type PhoneLine = [audio: string, gxtKey: string];

function makeSeqLines(audioPrefix: string, gxtPrefix: string, letters: string): PhoneLine[] {
  const lines: PhoneLine[] = [];
  let i: number, ch: string;

  for (i = 0; i < letters.length; i++) {
    ch = letters[i];
    lines.push([`${audioPrefix}${ch.toLowerCase()}`, `${gxtPrefix}${ch.toUpperCase()}`]);
  }
  return lines;
}

function updateMobileTimer(): void {
  $.timer_mobile_now = Clock.GetGameTimer();
  $.timer_mobile_diff = $.timer_mobile_now - $.timer_mobile_start;
}

function checkCallInterrupted(): void {
  if (!$.player1.isPlaying()) {
    $.flag_player_answered_phone = 2;
    return;
  }
  if ($.scplayer.isDrowningInWater() || !$.scplayer.isOnFoot()) {
    $.flag_player_answered_phone = 2;
    return;
  }
  if ($.flag_player_answered_phone === 0 && $.ring_a_ding_ding > 0) {
    if (Pad.IsButtonPressed(PadId.Pad1, Button.LeftShoulder1) && $.player1.canStartMission()) {
      $.flag_player_answered_phone = 1;
    }
  }
}

async function loadAndPlayAudio(): Promise<void> {
  while (!Audio.HasMissionAudioLoaded($.audio_slot_mobile)) {
    await asyncWait(0);
    checkCallInterrupted();
    if ($.flag_player_answered_phone === 2 || ($.flag_player_answered_phone === 1 && $.ring_a_ding_ding > 0 && $.audio_slot_mobile === 1 && Pad.IsButtonPressed(PadId.Pad1, Button.LeftShoulder1))) {
      return;
    }
    if (!$.player1.isPlaying() || $.scplayer.isDrowningInWater() || !$.scplayer.isOnFoot()) {
      return;
    }
  }
  Audio.PlayMissionAudio($.audio_slot_mobile);
}

async function waitAudioFinished(): Promise<void> {
  while (!Audio.HasMissionAudioFinished($.audio_slot_mobile)) {
    await asyncWait(0);
    checkCallInterrupted();
    if ($.flag_player_answered_phone === 2) return;
    if ($.flag_player_answered_phone === 1 && $.ring_a_ding_ding > 0) {
      // During ring phase, answering interrupts the ringtone immediately.
      if (Pad.IsButtonPressed(PadId.Pad1, Button.LeftShoulder1)) return;
    }
  }
}

async function answerPhone(): Promise<void> {
  $.timer_mobile_start = Clock.GetGameTimer();
  while (Pad.IsButtonPressed(PadId.Pad1, Button.LeftShoulder1)) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) {
      $.flag_player_answered_phone = 2;
      return;
    }
  }
  Text.ClearHelp();
  Audio.ClearMissionAudio($.audio_slot_mobile);
  if ($.player1.isPlaying()) {
    Game.SetEveryoneIgnorePlayer($.player1, true);
    $.player1.shutUp(true);
    await loadModels(cellphone);
    checkCallInterrupted();
    if ($.flag_player_answered_phone === 2) {
      releaseModels(cellphone);
      return;
    }
    $.scplayer.setAnsweringMobile(true);
    TIMERA = 0;
    while (TIMERA < 1000) {
      await asyncWait(0);
      if (!$.player1.isPlaying()) {
        $.flag_player_answered_phone = 2;
        return;
      }
    }
  }
}

async function ringPhone(): Promise<void> {
  $.audio_slot_mobile = 1;
  $.ring_a_ding_ding = 0;

  Text.PrintHelpForever("ANSWER");
  ONMISSION = 1;
  $.flag_cell_nation = 1;

  while ($.ring_a_ding_ding < 7 && $.flag_player_answered_phone < 2) {
    await asyncWait(0);
    Audio.LoadMissionAudio($.audio_slot_mobile, "mobring" as any);
    await loadAndPlayAudio();
    ++$.ring_a_ding_ding;
    if ($.flag_player_answered_phone === 1 && $.ring_a_ding_ding > 0) {
      await answerPhone();
      return;
    }
    await waitAudioFinished();
    if ($.flag_player_answered_phone === 1 && $.ring_a_ding_ding > 0) {
      await answerPhone();
      return;
    }
    $.mobile_pause = 0;
    while ($.mobile_pause < 40) {
      await asyncWait(0);
      checkCallInterrupted();
      if ($.flag_player_answered_phone === 1) {
        await answerPhone();
        return;
      }
      ++$.mobile_pause;
    }
  }
  $.timer_mobile_start = Clock.GetGameTimer();
}

async function playPhoneLines(lines: PhoneLine[]): Promise<void> {
  let i: number;

  if ($.flag_player_answered_phone !== 1) return;
  $.audio_slot_mobile = 1;
  for (i = 0; i < lines.length; i++) {
    Audio.LoadMissionAudio($.audio_slot_mobile, lines[i][0] as any);
    await loadAndPlayAudio();
    Text.PrintNow(lines[i][1], 10000, 1);
    await waitAudioFinished();
  }
  Text.ClearPrints();
}

function cleanupMobileCall(): void {
  $.flag_cell_nation = 0;
  Audio.ClearMissionAudio(1);
  Audio.ClearMissionAudio(2);
  $.flag_player_answered_phone = 0;
  $.flag_mobile_timer = 0;
  if ($.player1.isPlaying()) {
    $.scplayer.setAnsweringMobile(false);
    $.player1.setControl(true);
    Game.SetEveryoneIgnorePlayer($.player1, false);
    $.player1.shutUp(false);
  }
  $.timer_mobile_start = Clock.GetGameTimer();
  $.timer_mobile_diff = 0;
  updateMobileTimer();
  Text.ClearPrints();
  if ($.flag_new_cont === 0) {
    Text.ClearHelp();
  } else {
    $.flag_new_cont = 0;
  }
  releaseModels(cellphone);
  ONMISSION = 0;
}

async function triggerCall(lines: PhoneLine[], onAnswered: () => void, preHelpKey?: string): Promise<void> {
  if (preHelpKey) {
    Text.PrintHelp(preHelpKey);
  }
  await ringPhone();
  await playPhoneLines(lines);
  if ($.flag_player_answered_phone === 1) {
    onAnswered();
  }
  cleanupMobileCall();
}

function isNearAnyPropertyMarker(): boolean {
  const markers: Array<[number, number, number]> = [
    [$.printbuyx, $.printbuyy, $.printbuyz],
    [$.carbuyx, $.carbuyy, $.carbuyz],
    [$.pornbuyx, $.pornbuyy, $.pornbuyz],
    [$.icebuyx, $.icebuyy, $.icebuyz],
    [$.taxibuyx, $.taxibuyy, $.taxibuyz],
    [$.bankbuyx, $.bankbuyy, $.bankbuyz],
    [$.boatbuyx, $.boatbuyy, $.boatbuyz],
  ];
  let i: number;

  for (i = 0; i < markers.length; i++) {
    if ($.player1.locateOnFoot3D(markers[i][0], markers[i][1], markers[i][2], 4.0, 4.0, 4.0, false)) {
      return true;
    }
  }
  return false;
}

/** Run the main cell-phone call scheduler loop. */
export async function startMobile(): Promise<void> {
  if ($.call_delay === 0) {
    $.call_delay = 20000;
  }

  while (true) {
    await asyncWait(0);

    if (ONMISSION === 0 && $.flag_mobile_timer === 0) {
      $.timer_mobile_start = Clock.GetGameTimer();
      $.flag_mobile_timer = 1;
    }

    if ($.flag_lawyer_mission2_passed !== 1) continue;

    if (!$.player1.isPlaying()) {
      $.flag_cell_nation = 0;
      continue;
    }

    if (!$.scplayer.isOnFoot() || ONMISSION !== 0 || $.flag_cell_nation !== 0) continue;

    updateMobileTimer();
    if ($.player1.isWantedLevelGreater(0) || $.timer_mobile_diff <= $.call_delay) continue;
    if (isNearAnyPropertyMarker()) continue;

    // Leo's partner calls Leo's phone
    if ($.flag_mob_52 === 0) {
      await triggerCall(makeSeqLines("mob_52", "MOB52_", "abcdefgh"), () => {
        $.flag_mob_52 = 1;
      }, "ANSWER");
      continue;
    }

    if ($.flag_general_mission5_passed === 1) {
      $.flag_colonel_left_town = 1;
    }

    if ($.flag_colonel_left_town === 0) {
      if ($.flag_mob_24 === 0 && $.flag_lawyer_mission4_passed === 1) {
        await triggerCall(makeSeqLines("mob_24", "MOB_24", "abcdefgh"), () => {
          $.flag_mob_24 = 1;
          $.general_contact_blip.remove();
          $.general_contact_blip = Blip.AddSpriteForContactPoint($.generalx, $.generaly, $.generalz, RadarSprite.Cortez);
          Text.PrintHelp("NEWCONT");
          $.flag_new_cont = 1;
        });
        continue;
      }

      if ($.flag_mob_70 === 0 && $.flag_baron_mission2_passed === 1) {
        await triggerCall(makeSeqLines("mob_70", "MOB_70", "ab"), () => {
          $.flag_mob_70 = 1;
          $.general_contact_blip.remove();
          $.general_contact_blip = Blip.AddSpriteForContactPoint($.generalx, $.generaly, $.generalz, RadarSprite.Cortez);
        });
        continue;
      }

      if ($.flag_mob_25 === 0 && $.flag_general_mission4_passed === 1 && $.flag_general_mission5_passed === 0 && $.flag_kent_mission1_passed === 1) {
        await triggerCall(makeSeqLines("mob_25", "MOB_25", "abcd"), () => {
          $.flag_mob_25 = 1;
          $.general_contact_blip.remove();
          $.general_contact_blip = Blip.AddSpriteForContactPoint($.generalx, $.generaly, $.generalz, RadarSprite.Cortez);
        });
        continue;
      }
    } else {
      if ($.flag_mob_18 === 0 && $.flag_finale_mission2_passed === 1) {
        await triggerCall(makeSeqLines("mob_18", "MOB_18", "abcdefg"), () => {
          $.flag_mob_18 = 1;
        });
        continue;
      }

      if ($.flag_mob_71 === 0 && $.flag_mob_18 === 1 && $.flag_finale_mission2_passed === 1) {
        await triggerCall([
          ["mob_71a", "MOB21_A"], ["mob_71b", "MOB21_B"], ["mob_71c", "MOB21_G"], ["mob_71d", "MOB21_H"],
          ["mob_71e", "MOB21_I"], ["mob_71f", "MOB21_K"], ["mob_71g", "MOB21_M"], ["mob_71h", "MOB21_N"],
          ["mob_71i", "MOB21_O"], ["mob_71j", "MOB21_P"], ["mob_71k", "MOB21_Q"], ["mob_71l", "MOB21_R"],
          ["mob_71m", "MOB21_T"], ["mob_71n", "MOB21_U"],
        ], () => {
          $.flag_mob_71 = 1;
        });
        continue;
      }
    }

    if ($.flag_baron_mission5_passed === 1) {
      $.flag_diaz_dead = 1;
    }

    if ($.flag_diaz_dead === 0 && $.flag_mob_62 === 0 && $.flag_general_mission3_passed === 1) {
      await triggerCall(makeSeqLines("mob_62", "MOB_62", "abcd"), () => {
        $.flag_mob_62 = 1;
        Path.SwitchPedRoadsOn(-230.0, -464.5, 10.0, 56.85, -459.8, 20.0);
        Path.SwitchRoadsOn(-230.0, -464.5, 10.0, 165.85, -459.8, 20.0);
        $.star_gate_2.delete();
        $.star_gate_2 = ScriptObject.CreateNoOffset(comgate2open, -183.824, -473.223, 12.615);
        $.star_gate_2.dontRemove();
        $.baron_contact_blip.remove();
        $.baron_contact_blip = Blip.AddSpriteForContactPoint($.baronx, $.barony, $.baronz, $.the_baron_blip);
      });
      continue;
    }

    if ($.flag_mob_20 === 0 && $.flag_general_mission5_passed === 1) {
      await triggerCall(makeSeqLines("mob_20", "MOB_20", "abcde"), () => {
        $.flag_mob_20 = 1;
      });
      continue;
    }

    if ($.flag_mob_01 === 0 && $.flag_mob_46 === 1 && $.flag_baron_mission4_passed === 1 && $.flag_general_mission4_passed === 1) {
      await triggerCall(makeSeqLines("mob_01", "MOB_01", "abc"), () => {
        $.flag_mob_01 = 1;
        $.kent_contact_blip.remove();
        $.kent_contact_blip = Blip.AddSpriteForContactPoint(491.0, -77.7, 10.4, $.the_kent_blip);
        $.flag_kent_mission_active = 1;
      });
      continue;
    }

    if ($.flag_mob_02 === 0 && $.flag_counter_mission2_passed === 1 && $.flag_protect_mission3_passed === 1 && $.counter_60_percent > 6) {
      await triggerCall(makeSeqLines("mob_02", "MOB_02", "abc"), () => {
        $.flag_mob_02 = 1;
        $.printworks_cash_pickup.remove();
        $.counter_contact_blip.remove();
        $.counter_contact_blip = Blip.AddSpriteForContactPoint($.counterx, $.countery, $.counterz, $.the_counter_blip);
      });
      continue;
    }

    if ($.flag_mob_68 === 0 && $.flag_baron_mission5_passed === 1) {
      await triggerCall(makeSeqLines("mob_68", "MOB_68", "abcd"), () => {
        $.flag_mob_68 = 1;
        $.rock_contact_blip = Blip.AddSpriteForContactPoint($.rockx, $.rocky, $.rockz, $.the_rock_blip);
      });
      continue;
    }

    if ($.flag_mob_04 === 0 && $.flag_rock_mission1_passed === 1) {
      await triggerCall(makeSeqLines("mob_04", "MOB_04", "abcd"), () => {
        $.flag_mob_04 = 1;
        $.bikers_contact_blip = Blip.AddSpriteForContactPoint($.bikersx, $.bikersy, $.bikersz, $.the_biker_blip);
      });
      continue;
    }

    if ($.flag_mob_05 === 0 && $.flag_bikers_mission3_passed === 1) {
      await triggerCall(makeSeqLines("mob_05", "MOB_05", "abcd"), () => {
        $.flag_mob_05 = 1;
      });
      continue;
    }

    if ($.flag_mob_26 === 0 && $.flag_rock_mission3_passed === 1) {
      await triggerCall(makeSeqLines("mob_26", "MOB_26", "abcde"), () => {
        $.flag_mob_26 = 1;
      });
      continue;
    }

    if ($.flag_mob_09 === 0 && $.flag_sergio_mission3_passed === 1) {
      await triggerCall(makeSeqLines("mob_09", "MOB_09", "abcdef"), () => {
        $.flag_mob_09 = 1;
        $.cuban_contact_blip.remove();
        $.cuban_contact_blip = Blip.AddSpriteForContactPoint($.cubanx, $.cubany, $.cubanz, $.the_cuban_blip);
      });
      continue;
    }

    if ($.flag_mob_06 === 0 && $.flag_cuban_mission1_passed === 1) {
      await triggerCall(makeSeqLines("mob_06", "MOB_06", "abc"), () => {
        $.flag_mob_06 = 1;
        $.haitian_contact_blip = Blip.AddSpriteForContactPoint($.haitianx, $.haitiany, $.haitianz, $.the_haitian_blip);
      });
      continue;
    }

    if ($.flag_mob_66 === 0 && $.flag_haitian_mission3_passed === 1 && $.player1.isPlaying() && $.player1.isInZone("HAITI")) {
      await triggerCall(makeSeqLines("mob_66", "MOB_66", "ab"), () => {
        $.flag_mob_66 = 1;
      });
      continue;
    }

    if ($.flag_mob_08 === 0 && $.flag_first_asset_complete === 1) {
      await triggerCall(makeSeqLines("mob_08", "MOB_08", "abcdefg"), () => {
        $.flag_mob_08 = 1;
      });
      continue;
    }

    if ($.flag_mob_11 === 0 && $.flag_protect_mission1_passed === 1 && $.flag_lawyer_mission4_passed === 1) {
      await triggerCall(makeSeqLines("mob_11", "MOB_11", "abcdef"), () => {
        $.flag_mob_11 = 1;
      });
      continue;
    }

    if ($.flag_mob_14 === 0 && $.flag_first_asset_complete === 1) {
      await triggerCall(makeSeqLines("mob_14", "MOB_14", "abcdefgh"), () => {
        $.flag_mob_14 = 1;
      });
      continue;
    }

    if ($.flag_mob_30 === 0 && $.flag_cuban_mission4_passed === 1) {
      await triggerCall(makeSeqLines("mob_30", "MOB_30", "abcdef"), () => {
        $.flag_mob_30 = 1;
      });
      continue;
    }

    if ($.flag_mob_34 === 0 && $.flag_bankjob_mission4_passed === 1) {
      await triggerCall(makeSeqLines("mob_34", "MOB_34", "abcd"), () => {
        $.flag_mob_34 = 1;
        $.phil_contact_blip = Blip.AddSpriteForContactPoint($.philx, $.phily, $.philz, $.the_phil_blip);
      });
      continue;
    }

    if ($.flag_mob_33 === 0 && $.flag_phil_mission1_passed === 1) {
      await triggerCall(makeSeqLines("mob_33", "MOB_33", "abcd"), () => {
        $.flag_mob_33 = 1;
        $.phil_contact_blip = Blip.AddSpriteForContactPoint($.philx, $.phily, $.philz, $.the_phil_blip);
      });
      continue;
    }

    if ($.flag_mob_36 === 0 && $.flag_phil_mission2_passed === 1) {
      await triggerCall(makeSeqLines("mob_36", "MOB_36", "abc"), () => {
        $.flag_mob_36 = 1;
      });
      continue;
    }

    if ($.flag_mob_16 === 0 && $.flag_porn_mission4_passed === 1) {
      await triggerCall(makeSeqLines("mob_16", "MOB_16", "abcdefg"), () => {
        $.flag_mob_16 = 1;
      });
      continue;
    }

    // Sonny / Lance storyline calls
    if ($.flag_finale_mission2_passed === 1) {
      $.flag_sonny_lance_dead = 1;
    }

    if ($.flag_sonny_lance_dead === 0) {
      if ($.flag_mob_46 === 0 && $.flag_baron_mission4_passed === 1 && !$.player1.isInZone("STARI")) {
        await triggerCall(makeSeqLines("mob_46", "MOB46_", "abcdefgh"), () => {
          $.flag_mob_46 = 1;
        });
        continue;
      }

      if ($.flag_mob_40 === 0 && $.flag_lawyer_mission3_passed === 1) {
        await triggerCall(makeSeqLines("mob_40", "MOB_40", "abcdefghi"), () => {
          $.flag_mob_40 = 1;
        });
        continue;
      }

      if ($.flag_mob_41 === 0 && $.flag_mob_40 === 1 && $.flag_baron_mission5_passed === 1) {
        await triggerCall(makeSeqLines("mob_41", "MOB_41", "abcdefgh"), () => {
          $.flag_mob_41 = 1;
        });
        continue;
      }

      if ($.flag_mob_42 === 0 && $.flag_mob_41 === 1 && ($.flag_counter_mission1_passed === 1 || $.flag_porn_mission1_passed === 1)) {
        await triggerCall(makeSeqLines("mob_42", "MOB_42", "abcde"), () => {
          $.flag_mob_42 = 1;
        });
        continue;
      }

      if ($.flag_mob_43 === 0 && $.flag_mob_42 === 1 && $.flag_bankjob_mission4_passed === 1 && $.flag_counter_mission2_passed === 1) {
        await triggerCall(makeSeqLines("mob_43", "MOB_43", "abcdefgh"), () => {
          $.flag_mob_43 = 1;
        });
        continue;
      }

      if ($.flag_mob_45 === 0 && $.flag_protect_mission2_passed === 1) {
        await triggerCall(makeSeqLines("mob_45", "MOB45_", "abcdefghijklmn"), () => {
          $.flag_mob_45 = 1;
        });
        continue;
      }

      if ($.flag_mob_72 === 0 && $.flag_protect_mission3_passed === 1) {
        await triggerCall(makeSeqLines("mob_72", "MOB_72", "abcdefg"), () => {
          $.flag_mob_72 = 1;
        });
        continue;
      }

      if ($.flag_mob_47 === 0 && $.flag_finale_mission1_passed === 1) {
        await triggerCall([["mob_47a", "MOB_47A"]], () => {
          $.flag_mob_47 = 1;
          $.protect_contact_blip.remove();
          $.protect_contact_blip = Blip.AddSpriteForContactPoint(-378.3, -579.8, 24.5, $.the_protection_blip);
        });
        continue;
      }
    } else {
      if ($.flag_mob_63 === 0 && $.player1.isPlaying() && $.player1.isInZone("HAVANA")) {
        await triggerCall(makeSeqLines("mob_63", "MOB_63", "abcdefghij"), () => {
          $.flag_mob_63 = 1;
          $.call_delay = 60000;
        });
        continue;
      }

      if ($.flag_mob_17 === 0 && $.player1.isPlaying() && $.player1.isInZone("STARI")) {
        await triggerCall([
          ["mob_17a", "MOB_17A"], ["mob_17b", "MOB_17B"], ["mob_17c", "MOB_17C"], ["mob_17d", "MOB_17D"],
          ["mob_17e", "MOB_17F"], ["mob_17g", "MOB_17G"], ["mob_17h", "MOB_17H"], ["mob_17i", "MOB_17I"],
          ["mob_17j", "MOB_17J"], ["mob_17k", "MOB_17K"], ["mob_17l", "MOB_17L"],
        ], () => {
          $.flag_mob_17 = 1;
        });
        continue;
      }

      if ($.flag_mob_73 === 0 && $.player1.isPlaying() && $.player1.isInZone("PORNI")) {
        await triggerCall([
          ["mob_73a", "MOB_73A"], ["mob_73c", "MOB_73C"], ["mob_73d", "MOB_73D"],
          ["mob_73f", "MOB_73F"], ["mob_73g", "MOB_73G"], ["mob_73i", "MOB_73I"],
        ], () => {
          $.flag_mob_73 = 1;
        });
        continue;
      }
    }

    // Payphone assassination missions
    if ($.flag_lawyer_mission3_passed === 1 && $.flag_mob_99 === 0) {
      await triggerCall([["mob_99a", "MOB_99A"]], () => {
        $.flag_mob_99 = 1;
        $.assasin_contact_blip.remove();
        $.assasin_contact_blip = Blip.AddSpriteForContactPoint($.ass_1_x, $.ass_1_y, $.ass_1_z, $.the_assasin_blip);
      });
      continue;
    }

    if ($.flag_general_mission2_passed === 1 && $.flag_assin_mission1_passed === 1 && $.flag_mob_99 === 1 && $.flag_mob_98 === 0) {
      await triggerCall([["mob_98a", "MOB_98A"]], () => {
        $.flag_mob_98 = 1;
        $.assasin_contact_blip.remove();
        $.assasin_contact_blip = Blip.AddSpriteForContactPoint($.ass_2_x, $.ass_2_y, $.ass_2_z, $.the_assasin_blip);
      });
      continue;
    }

    if ($.flag_baron_mission3_passed === 1 && $.flag_assin_mission2_passed === 1 && $.flag_mob_98 === 1 && $.flag_mob_97 === 0) {
      await triggerCall([["mob_99a", "MOB_99A"]], () => {
        $.flag_mob_97 = 1;
        $.assasin_contact_blip.remove();
        $.assasin_contact_blip = Blip.AddSpriteForContactPoint($.ass_3_x, $.ass_3_y, $.ass_3_z, $.the_assasin_blip);
      });
      continue;
    }

    if ($.flag_protect_mission1_passed === 1 && $.flag_assin_mission3_passed === 1 && $.flag_mob_97 === 1 && $.flag_mob_96 === 0) {
      await triggerCall([["mob_96a", "MOB_96A"]], () => {
        $.flag_mob_96 = 1;
        $.assasin_contact_blip.remove();
        $.assasin_contact_blip = Blip.AddSpriteForContactPoint($.ass_4_x, $.ass_4_y, $.ass_4_z, $.the_assasin_blip);
      });
      continue;
    }

    if ($.flag_bankjob_mission2_passed === 1 && $.flag_assin_mission4_passed === 1 && $.flag_mob_96 === 1 && $.flag_mob_95 === 0) {
      await triggerCall([["mob_95a", "MOB_95A"]], () => {
        $.flag_mob_95 = 1;
        $.assasin_contact_blip.remove();
        $.assasin_contact_blip = Blip.AddSpriteForContactPoint($.ass_5_x, $.ass_5_y, $.ass_5_z, $.the_assasin_blip);
      });
      continue;
    }
  }
}
