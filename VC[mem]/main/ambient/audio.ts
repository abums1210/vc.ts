import { ScriptSound } from '../../../.config/vc.enums.mts';
import { $ } from '../../utils';
import { type Vec3, vec3 } from '../../core/index.mts';

const BIKER_BAR_POS: Vec3 = vec3(-596.018, 640.916, 12.0);
const MALIBU_POS: Vec3 = vec3(494.652, -83.347, 10.032);
const STRIP_POS: Vec3 = vec3(87.738, -1456.117, 11.0);
const CHURCH_POS: Vec3 = vec3(-76.074, -1528.485, 13.397);
const BEACH_FOUNTAIN_POS: Vec3 = vec3(-67.015, -1546.671, 11.485);
const PORNI_FOUNTAIN_POS: Vec3 = vec3(9.637, 1092.344, 17.211);

function setContinuousSound(
  active: boolean,
  pos: Vec3,
  soundId: ScriptSound | number,
  handleVar: keyof typeof $,
  flagVar: keyof typeof $
): void {
  if (active) {
    if ($[flagVar] == 0) {
      $[handleVar] = Sound.AddContinuous(pos.x, pos.y, pos.z, soundId) as any;
      $[flagVar] = 1 as any;
    }
  } else if ($[flagVar] == 1) {
    ($[handleVar] as Sound).remove();
    $[flagVar] = 0 as any;
  }
}

async function runAmbientAudioLoop(): Promise<void> {
  let time: { hours: number; minutes: number };
  let inDtown: boolean, inBeach3: boolean, inBeach1: boolean, inPorni: boolean;
  let isNight: boolean, isDay: boolean, isEvening: boolean;

  while (true) {
    await asyncWait(500);
    time = Clock.GetTimeOfDay();
    $.hours_s = time.hours;
    $.minutes_s = time.minutes;

    if (!$.player1.isPlaying()) {
      continue;
    }

    inDtown = $.player1.isInZone('DTOWN');
    inBeach3 = $.player1.isInZone('BEACH3');
    inBeach1 = $.player1.isInZone('BEACH1');
    inPorni = $.player1.isInZone('PORNI');

    isNight = $.hours_s >= 23 || $.hours_s < 7;
    isDay = $.hours_s >= 7 && $.hours_s < 15;
    isEvening = $.hours_s >= 15 && $.hours_s < 23;

    // Biker bar
    setContinuousSound(inDtown && $.flag_bikers_mission1_passed == 0, BIKER_BAR_POS, ScriptSound.SoundNewBuildingBar1, 'bike_bar_loop1', 'biker_bar_sound1_added');
    setContinuousSound(inDtown && $.flag_bikers_mission1_passed == 1 && $.flag_bikers_mission2_passed == 0, BIKER_BAR_POS, ScriptSound.SoundNewBuildingBar2, 'bike_bar_loop2', 'biker_bar_sound2_added');
    setContinuousSound(inDtown && $.flag_bikers_mission1_passed == 1 && $.flag_bikers_mission2_passed == 1 && $.flag_bikers_mission3_passed == 0, BIKER_BAR_POS, ScriptSound.SoundNewBuildingBar3, 'bike_bar_loop3', 'biker_bar_sound3_added');

    // Malibu Club
    setContinuousSound(inBeach3 && isNight, MALIBU_POS, ScriptSound.SoundNewBuildingMalibu1, 'malibu_loop1', 'malibu_sound1_playing');
    setContinuousSound(inBeach3 && isDay, MALIBU_POS, ScriptSound.SoundNewBuildingMalibu2, 'malibu_loop2', 'malibu_sound2_playing');
    setContinuousSound(inBeach3 && isEvening, MALIBU_POS, ScriptSound.SoundNewBuildingMalibu3, 'malibu_loop3', 'malibu_sound3_playing');

    // Pole Position, Church, and Beach fountain
    setContinuousSound(inBeach1 && isNight, STRIP_POS, ScriptSound.SoundNewBuildingStrip1, 'strip_loop1', 'strip_bar_sound1_playing');
    setContinuousSound(inBeach1 && isDay, STRIP_POS, ScriptSound.SoundNewBuildingStrip2, 'strip_loop2', 'strip_bar_sound2_playing');
    setContinuousSound(inBeach1 && isEvening, STRIP_POS, ScriptSound.SoundNewBuildingStrip3, 'strip_loop3', 'strip_bar_sound3_playing');
    setContinuousSound(inBeach1 && $.hours_s == 10, CHURCH_POS, ScriptSound.SoundNewBuildingChurch, 'church_loop1', 'church_sounds_added');
    setContinuousSound(inBeach1, BEACH_FOUNTAIN_POS, ScriptSound.SoundNewWaterfall, 'fountain_loop1', 'fountain_sound1_added');

    // Prawn Island fountain
    setContinuousSound(inPorni, PORNI_FOUNTAIN_POS, ScriptSound.SoundNewWaterfall, 'fountain_loop2', 'fountain_sound2_added');
  }
}

export async function startAudio(): Promise<void> {
  $.biker_bar_sound1_added = 0;
  $.biker_bar_sound2_added = 0;
  $.biker_bar_sound3_added = 0;
  $.malibu_sound1_playing = 0;
  $.malibu_sound2_playing = 0;
  $.malibu_sound3_playing = 0;
  $.strip_bar_sound1_playing = 0;
  $.strip_bar_sound2_playing = 0;
  $.strip_bar_sound3_playing = 0;
  $.church_sounds_added = 0;
  $.fountain_sound1_added = 0;
  $.fountain_sound2_added = 0;
  return await runAmbientAudioLoop();
}
