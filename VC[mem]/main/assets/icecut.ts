import { BlipDisplay, Fade, MissionAudioSlot, Property, RadarSprite, SwitchType } from "../../../.config/vc.enums.mts";
import { loadModels, loadSpecialChars, releaseModels, unloadSpecialChars, waitForFade } from "../../core/index.mts";
import { $ } from "../../utils";

const ICE_CUTSCENE_LINES: Array<[number, string]> = [
  [6929, "ICC1_A"], [8306, "ICC1_B"], [10381, "ICC1_C"], [13633, "ICC1_D"],
  [14189, "ICC1_E"], [15441, "ICC1_F"], [16881, "ICC1_G"], [20281, "ICC1_H"],
  [25045, "ICC1_I"], [29698, "ICC1_J"], [32513, "ICC1_K"], [35215, "ICC1_L"],
  [38544, "ICC1_M"], [40042, "ICC1_N"], [41685, "ICC1_O"], [43879, "ICC1_P"],
  [48927, "ICC1_Q"], [51501, "ICC1_R"], [55814, "ICC1_S"], [59535, "ICC1_T"],
  [60379, "ICC1_U"], [62496, "ICC1_V"], [64801, "ICC1_W"], [68699, "ICC1_X"],
  [72778, "ICC1_Y"], [78390, "ICC1_Z"],
];

async function runBuyCherryPopper(): Promise<void> {
  let i: number;

  ONMISSION = 1;
  await asyncWait(0);
  Text.LoadMissionText("ICECUT");

  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.player1.setControl(false);
  Streaming.Switch(false);
  World.SwitchRubbish(false);

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, "mono_5" as any);
  Streaming.LoadSpecialModel(CUTOBJ01, "mcane");
  Streaming.LoadAllModelsNow();
  Streaming.LoadScene(-873.5121, -574.0815, 10.1528);

  await loadSpecialChars([[1, "CSplay"], [2, "CSMaude"]]);
  await loadModels(CUTOBJ01, mrwhoop);

  $.icecut_van1 = Car.Create(mrwhoop, -877.8974, -562.5469, 10.2353);
  $.icecut_van1.setHeading(184.4191);

  Cutscene.Load("ice_1");
  Cutscene.SetOffset(-873.5121, -574.0815, 10.1528);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim("CSplay");
  $.cs_maude = CutsceneObject.Create(SPECIAL02);
  $.cs_maude.setAnim("CSMaude");
  $.mcane = CutsceneObject.Create(CUTOBJ01);
  $.mcane.attachToBone($.cs_maude, 34);

  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  for (i = 0; i < ICE_CUTSCENE_LINES.length; i++) {
    while ($.cs_time < ICE_CUTSCENE_LINES[i][0]) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(ICE_CUTSCENE_LINES[i][1], 10000, 1);
  }

  while ($.cs_time < 81000) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  World.SwitchRubbish(true);
  Camera.DoFade(1500, Fade.Out);
  Text.ClearPrints();
  await asyncWait(1000);

  if (!Cutscene.WasSkipped() && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
  }

  Text.ClearPrints();
  await waitForFade();

  World.SwitchRubbish(true);
  Streaming.LoadScene(-839.512, -582.021, 24.777);
  unloadSpecialChars(1, 2);
  releaseModels(CUTOBJ01);
  $.icecut_van1.markAsNoLongerNeeded();
  $.icecut_van1.delete();
  $.flag_icecut_mission1_passed = 1;

  Stat.AddMoneySpentOnProperty($.icebuy_price);
  $.gen_car12.switch(101);
  $.icebuy_blip.remove();
  $.icebuy_blip = Blip.AddShortRangeSpriteForContactPoint(-878.5, -575.1, 11.2, RadarSprite.Ice);
  $.icebuy_blip.changeDisplay(BlipDisplay.BlipOnly);

  Zone.SetPedInfo("ICCREAM", 1, 13, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
  Zone.SetPedInfo("ICCREAM", 0, 10, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
  Path.SwitchPedRoadsOn(-896.098, -593.101, 0.0, -855.09, -548.64, 30.0);
  Stat.SetPropertyAsOwned(Property.IceCream);

  await asyncWait(1000);
  Camera.DoFade(1500, Fade.In);
  $.ice_door.slide(-866.689, -572.095, 15.573, 0.0, 0.0, 4.5, false);

  World.ClearArea(-874.324, -565.683, 11.194, 1.0, true);
  $.player1.setCoordinates(-874.324, -565.683, 11.194);
  $.player1.setHeading(183.398);
  $.ice_door.markAsNoLongerNeeded();

  Camera.SetFixedPosition(-839.512, -582.021, 24.777, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-840.451, -581.759, 24.553, SwitchType.JumpCut);
  Audio.PlayMissionPassedTune(1);
  Text.PrintWithNumberBig("ICEBUY", $.icebuy_price, 7000, 6);
  await asyncWait(7000);

  ONMISSION = 0;
  Stat.PlayerMadeProgress(1);
  Cutscene.Clear();
  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await runBuyCherryPopper();
  } catch (e) {
    // no failed handler
  }
}
