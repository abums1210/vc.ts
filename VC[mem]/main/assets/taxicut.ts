import { Fade, Property, SwitchType } from "../../../.config/vc.enums.mts";
import { loadModels, loadSpecialChars, releaseModels, transform, unloadSpecialChars, vec3, waitForFade } from "../../core/index.mts";
import { $ } from "../../utils";

let csDisp: CutsceneObject, csCdrivra: CutsceneObject, csCdrivrb: CutsceneObject;
let kaufmanCab: Car;

const TAXI_CUTSCENE_LINES: Array<[number, string]> = [
  [10228, "TAXC_A"], [11538, "TAXC_B"], [15232, "TAXC_C"], [19887, "TAXC_D"],
  [22198, "TAXC_E"], [27570, "TAXC_F"], [30477, "TAXC_G"], [33933, "TAXC_H"],
  [36327, "TAXC_I"], [38262, "TAXC_J"], [43042, "TAXC_K"], [45254, "TAXC_L"],
  [46583, "TAXC_M"], [48993, "TAXC_N"], [51083, "TAXC_O"], [52858, "TAXC_P"],
  [55674, "TAXC_Q"], [57991, "TAXC_R"], [59837, "TAXC_S"], [62496, "TAXC_T"],
  [64179, "TAXC_U"], [65671, "TAXC_V"], [68752, "TAXC_W"], [70262, "TAXC_X"],
  [71555, "TAXC_Y"], [73865, "TAXC_Z"], [76173, "TAXC_A1"],
];

async function runBuyKaufmanCabs(): Promise<void> {
  let i: number;

  ONMISSION = 1;
  $.taxi_closed.delete();
  await asyncWait(0);

  Text.LoadMissionText("TAXICUT");
  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.player1.setControl(false);
  Streaming.Switch(false);
  World.SwitchRubbish(false);
  Cutscene.DisableShadows();

  await loadModels(KAUFMAN);
  World.ClearArea(-1001.7, 198.8, 11.4, 4.0, true);
  kaufmanCab = Car.Create(KAUFMAN, -1001.7, 198.8, 11.3);
  kaufmanCab.setHeading(180.0);

  await loadSpecialChars([[1, "CSplay"], [2, "CSdoris"], [3, "cdrivra"], [4, "cdrivrb"]]);
  Streaming.LoadAllModelsNow();

  Cutscene.Load("tax_1");
  Cutscene.SetOffset(-1002.4, 202.0, 10.4);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim("CSplay");
  csDisp = CutsceneObject.Create(SPECIAL02);
  csDisp.setAnim("CSdoris");
  csCdrivra = CutsceneObject.Create(SPECIAL03);
  csCdrivra.setAnim("cdrivra");
  csCdrivrb = CutsceneObject.Create(SPECIAL04);
  csCdrivrb.setAnim("cdrivrb");

  World.ClearArea(-999.1, 193.0, 10.4, 1.0, true);
  $.player1.setCoordinates(-999.1, 193.0, 10.4);
  $.player1.setHeading(80.0);

  await asyncWait(700);
  Camera.DoFade(1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  for (i = 0; i < TAXI_CUTSCENE_LINES.length; i++) {
    while ($.cs_time < TAXI_CUTSCENE_LINES[i][0]) {
      await asyncWait(0);
      $.cs_time = Cutscene.GetTime();
    }
    Text.PrintNow(TAXI_CUTSCENE_LINES[i][1], 10000, 1);
  }

  while ($.cs_time < 81852) {
    await asyncWait(0);
    $.cs_time = Cutscene.GetTime();
  }

  Camera.DoFade(1500, Fade.Out);
  Text.ClearPrints();
  await waitForFade();

  World.SwitchRubbish(true);
  Cutscene.Clear();
  Streaming.LoadScene(-999.1, 193.0, 10.4);
  unloadSpecialChars(1, 2, 3, 4);
  releaseModels(KAUFMAN);
  $.flag_taxicut_mission1_passed = 1;

  await asyncWait(1000);
  Hud.SwitchWidescreen(true);
  Camera.DoFade(1500, Fade.In);
  $.player1.setControl(false);
  Streaming.LoadScene(-1017.904, 207.165, 15.09);
  Camera.SetFixedPosition(-1018.54, 207.931, 15.185, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1017.904, 207.165, 15.09, SwitchType.JumpCut);
  Audio.PlayMissionPassedTune(1);

  Text.PrintWithNumberBig("TAXIBUY", $.taxibuy_price, 7000, 6);
  Stat.AddMoneySpentOnProperty($.taxibuy_price);
  Stat.SetPropertyAsOwned(Property.Taxico);
  await asyncWait(7000);

  ONMISSION = 0;
  $.timer_mobile_start = Clock.GetGameTimer();
  $.taxibuy_blip.remove();
  $.taxiwar_contact_blip.remove();
  $.taxiwar_contact_blip = Blip.AddSpriteForContactPoint($.taxiwarx, $.taxiwary, $.taxiwarz, $.the_taxiwar_blip);

  Stat.PlayerMadeProgress(1);
  Camera.RestoreJumpcut();
  Zone.SetPedInfo("KAUFCAB", 1, 13, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
  Zone.SetPedInfo("KAUFCAB", 0, 10, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
  Path.SwitchPedRoadsOn(-1012.06, 181.561, 0.0, -982.06, 216.561, 30.0);
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await runBuyKaufmanCabs();
  } catch (e) {
    // no failed handler
  }
}
