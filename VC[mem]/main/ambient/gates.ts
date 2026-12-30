import { ScriptSound } from '../../../.config/vc.enums.mts';
import { $ } from '../../utils';
import { type Vec3, vec3 } from '../../core/index.mts';

const HAITIAN_GATE_ZONE: { min: Vec3; max: Vec3 } = {
  min: vec3(-1107.0, 60.0, 5.0),
  max: vec3(-1121.0, 80.0, 15.0),
};
const HAITIAN_GATE_SOUND_POS: Vec3 = vec3(-1114.64, 72.85, 11.13);
const HAITIAN_GATE_OPEN_POS: Vec3 = vec3(-1114.5, 73.0, 10.1);
const HAITIAN_GATE_CLOSED_POS: Vec3 = vec3(-1114.5, 67.0, 10.1);

let andyHasControl = 0;
let gateSfx1 = 0;
let gateSfx2 = 0;
let notClunkedYet = 0;

function playGateClunk(): void {
  Sound.AddOneOffSound(
    HAITIAN_GATE_SOUND_POS.x,
    HAITIAN_GATE_SOUND_POS.y,
    HAITIAN_GATE_SOUND_POS.z,
    ScriptSound.SoundPoliceCellDoorClunk
  );
}

function startGateSlideSound(): void {
  $.gate_slide_loop = Sound.AddContinuous(
    HAITIAN_GATE_SOUND_POS.x,
    HAITIAN_GATE_SOUND_POS.y,
    HAITIAN_GATE_SOUND_POS.z,
    ScriptSound.SoundPoliceCellDoorSlidingLoop
  );
}

export async function startGates(): Promise<void> {
  let coords: { x: number; y: number; z: number };

  while (true) {
    await asyncWait(1000);
    if (andyHasControl !== 0 || !$.player1.isPlaying() || !$.player1.isInZone('HAITI')) {
      continue;
    }

    if (
      $.player1.isInArea3D(
        HAITIAN_GATE_ZONE.min.x,
        HAITIAN_GATE_ZONE.min.y,
        HAITIAN_GATE_ZONE.min.z,
        HAITIAN_GATE_ZONE.max.x,
        HAITIAN_GATE_ZONE.max.y,
        HAITIAN_GATE_ZONE.max.z,
        false
      )
    ) {
      if ($.player1.isInModel(voodoo) || $.player1.isInArea3D(-1115.6, 60.0, 5.0, -1121.0, 80.0, 15.0, false)) {
        if (gateSfx1 === 0) {
          playGateClunk();
          startGateSlideSound();
          gateSfx1 = 1;
        }
        while (!$.haitian_gate.slide(HAITIAN_GATE_OPEN_POS.x, HAITIAN_GATE_OPEN_POS.y, HAITIAN_GATE_OPEN_POS.z, 0.1, 0.1, 0.0, false)) {
          await asyncWait(0);
        }
        $.gate_slide_loop.remove();
        if (notClunkedYet === 1) {
          gateSfx2 = 0;
          notClunkedYet = 0;
        }
        if (gateSfx2 === 0) {
          playGateClunk();
          gateSfx2 = 1;
        }
      }
    } else {
      if (gateSfx1 === 1) {
        playGateClunk();
        startGateSlideSound();
      }
      while (!$.haitian_gate.slide(HAITIAN_GATE_CLOSED_POS.x, HAITIAN_GATE_CLOSED_POS.y, HAITIAN_GATE_CLOSED_POS.z, 0.1, 0.1, 0.0, true)) {
        await asyncWait(0);
      }
      $.gate_slide_loop.remove();
      coords = $.haitian_gate.getCoordinates();
      if (gateSfx2 === 1) {
        notClunkedYet = 1;
        if (coords.x === -1114.1 && coords.y === HAITIAN_GATE_CLOSED_POS.y && coords.z === HAITIAN_GATE_CLOSED_POS.z) {
          playGateClunk();
          gateSfx2 = 0;
          notClunkedYet = 0;
        }
      }
      gateSfx1 = 0;
    }
  }
}
