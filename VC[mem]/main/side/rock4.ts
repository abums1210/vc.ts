import { Fade, PedType, TextStyle } from '../../../.config/vc.enums.mts';
import { type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $ } from '../../utils';

const PSYCHO_SPAWN: Vec3 = { x: -874.6, y: 1053.0, z: 10.1 };

let psychoBlip: Blip | null = null;

async function runRock4Body(): Promise<void> {
  let psycho;

  psychoBlip = null;
  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, Fade.In);

  await loadModels(HMOCA);
  Text.PrintNow('RBM4_1', 5000, TextStyle.Middle);

  psycho = Char.Create(PedType.CivFemale, HMOCA, PSYCHO_SPAWN.x, PSYCHO_SPAWN.y, PSYCHO_SPAWN.z);
  psycho.clearThreatSearch();
  psycho.wanderDir(-1);
  psychoBlip = Blip.AddForChar(psycho);

  while (!Char.IsDead(psycho)) {
    await asyncWait(0);
    if ($.player1.locateAnyMeansChar3D(psycho, 20.0, 20.0, 20.0, false)) {
      psycho.setObjKillPlayerOnFoot($.player1);
    } else {
      psycho.setObjFleePlayerOnFootTillSafe($.player1);
    }
  }

  psychoBlip.remove();
  psychoBlip = null;
  $.flag_rock_mission4_passed = 1;
  if ($.rock_contact_blip) {
    $.rock_contact_blip.remove();
  }
}

function cleanupRock4(): void {
  if (psychoBlip) {
    psychoBlip.remove();
    psychoBlip = null;
  }
  releaseModels(HMOCA);
  $.timer_mobile_start = Clock.GetGameTimer();
}

export default async function () {
  await runMission(
    {
      name: 'side/rock4.ts',
      reward: 1000,
      progress: 1,
    },
    runRock4Body,
    cleanupRock4
  );
}
