import {
  CounterDisplay,
  Fade,
  Interior,
  PlayerMood,
  ScriptSound,
  TimerDirection,
} from "../../../.config/vc.enums.mts";
import { CutsceneLine, runCutscene, runMission } from "../../core/index.mts";
import { $, FAIL } from "../../utils";

const BIKE2_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 3004, key: "BM2_A" },
  { time: 5135, key: "BM2_B" },
  { time: 6423, key: "BM2_C" },
  { time: 8568, key: "BM2_D" },
  { time: 10974, key: "BM2_E" },
  { time: 12703, key: "BM2_F" },
  { time: 14662, key: "BM2_G" },
  { time: 18829, key: "BM2_H" },
  { time: 21584, key: "BM2_I" },
  { time: 24017, key: "BM2_J" },
  { time: 28016, key: "BM2_K" },
  { time: 30132, key: "BM2_L" },
  { time: 34034, key: "BM2_M" },
  { time: 36593, key: "BM2_N" },
  { time: 38862, key: "BM2_O" },
  { time: 41401, key: "BM2_P" },
  { time: 44782, key: "BM2_Q" },
  { time: 49441, key: "BM2_R" },
];

async function runBike2Mission(): Promise<void> {
  let wantedAdjusted = false, gotHint = false;
  let havoc = 0;

  $.chaosmeter_bike2 = 0;
  $.timer_bike2 = 121000;

  World.SetExtraColors(15, false);
  await runCutscene({
    name: "bike_3",
    offset: { x: -602.052, y: 636.289, z: 10.636 },
    areaVisible: Interior.BikerBar,
    sceneLoadPos: { x: -597.02, y: 642.46, z: 11.0 },
    playerPos: { x: -597.25, y: 655.87, z: 10.06, heading: 0.0 },
    actors: [
      { slot: 1, specialId: SPECIAL01, model: "CSbigm", anim: "CSbigm" },
      { slot: 2, specialId: SPECIAL02, model: "CSplay", anim: "CSplay" },
      { slot: 3, specialId: SPECIAL03, model: "mgoona", anim: "mgoona" },
      { slot: 4, specialId: SPECIAL04, model: "mserver", anim: "mserver" },
    ],
    lines: BIKE2_CUTSCENE_LINES,
    endTime: 50560,
  });
  World.ClearExtraColors(false);
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-597.25, 655.87, 10.06);

  $.player1.setMood(PlayerMood.Angry, 60000);
  Camera.SetFadingColor(0, 0, 0);
  await asyncWait(500);
  Camera.DoFade(1500, Fade.In);

  Text.PrintNow("BM2_2", 5000, 1);
  Hud.DisplayCounterWithString($.$id.chaosmeter_bike2, CounterDisplay.Bar, "BM2_1");
  Game.SetWantedMultiplier(3.0);
  TIMERA = 0;
  Hud.DisplayTimer($.$id.timer_bike2, TimerDirection.Down);

  while ($.chaosmeter_bike2 < 100) {
    await asyncWait(0);
    if ($.timer_bike2 === 0) {
      Text.PrintNow("BM2_4", 5000, 1);
      FAIL("mission_failed");
    }

    if (!wantedAdjusted && $.player1.isWantedLevelGreater(2)) {
      Game.SetWantedMultiplier(1.0);
      wantedAdjusted = true;
    }

    havoc = $.player1.getHavoc();
    if (havoc >= 25) {
      if ($.chaosmeter_bike2 <= 99) {
        $.chaosmeter_bike2 += 5;
        Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      } else {
        $.chaosmeter_bike2 = 100;
      }
      if (!gotHint) {
        Text.PrintNow("BM2_3", 5000, 1);
        gotHint = true;
      }
      $.player1.resetHavoc();
    }
  }

  $.flag_bikers_mission2_passed = 1;
  Stat.RegisterMissionPassed("BIKE_2");
  Stat.PlayerMadeProgress(1);
  Audio.PlayMissionPassedTune(1);

  if ($.biker_bar_sound1_added === 1) {
    $.bike_bar_loop1.remove();
    $.biker_bar_sound1_added = 0;
  }
  if ($.biker_bar_sound2_added === 1) {
    $.bike_bar_loop2.remove();
    $.biker_bar_sound2_added = 0;
  }
  if ($.biker_bar_sound3_added === 1) {
    $.bike_bar_loop3.remove();
    $.biker_bar_sound3_added = 0;
  }
  $.bike_bar_loop3 = Sound.AddContinuous(-596.018, 640.916, 12.0, ScriptSound.SoundNewBuildingBar3);
  $.biker_bar_sound3_added = 1;

  Text.PrintWithNumberBig("M_PASS", 2000, 5000, 1);
  $.player1.addScore(2000);
}

async function cleanupBike2(): Promise<void> {
  Hud.ClearTimer($.$id.timer_bike2);
  Hud.ClearCounter($.$id.chaosmeter_bike2);
}

export default async function () {
  await runMission(
    {
      name: "side/bike2.ts",
      textTable: "BIKE2",
      dropoff: { x: -609.723, y: 658.861, z: 9.908, heading: 279.440 },
    },
    runBike2Mission,
    cleanupBike2,
  );
}
