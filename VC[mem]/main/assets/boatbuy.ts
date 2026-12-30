import { BlipDisplay, Fade, Property, RadarSprite, SwitchType } from "../../../.config/vc.enums.mts";
import { loadModels, releaseModels, runCutscene, transform, vec3, waitForFade } from "../../core/index.mts";
import { $ } from "../../utils";

let cutsceneBoat: ScriptObject;
let boatbuyBoat1: Car, boatbuyBoat2: Car;

export async function boatbuy(): Promise<void> {
  ONMISSION = 1;
  await asyncWait(0);
  $.boat_closed.delete();

  Text.LoadMissionText("BOATBUY");

  cutsceneBoat = ScriptObject.CreateNoOffset(dk_reef, -651.0, -1481.21, 16.647);
  cutsceneBoat.dontRemove();

  await runCutscene({
    name: "drug_1",
    offset: vec3(-690.0, -1568.0, 11.4),
    sceneLoadPos: vec3(-649.7202, -1482.0997, 14.9076),
    playerPos: transform(-633.2, -1488.8, 12.7, 250.0),
    uncompressedAnims: ["csplay", "csdwayn", "csjetro"],
    actors: [
      { slot: 1, specialId: SPECIAL01, model: "csplay", anim: "csplay" },
      { slot: 2, specialId: SPECIAL02, model: "csdwayn", anim: "csdwayn" },
      { slot: 3, specialId: SPECIAL03, model: "csjetro", anim: "csjetro" },
    ],
    lines: [
      { time: 142, key: "DRUG_1" },
      { time: 9838, key: "DRUG_2" },
      { time: 12335, key: "DRUG_3" },
      { time: 14831, key: "DRUG_4" },
      { time: 17624, key: "DRUG_5" },
      { time: 19626, key: "DRUG_6" },
      { time: 21916, key: "DRUG_7" },
      { time: 24845, key: "DRUG_8" },
      { time: 29051, key: "DRUG_9" },
      { time: 33053, key: "DRUG_10" },
      { time: 37627, key: "DRUG_11" },
      { time: 40309, key: "DRUG_12" },
      { time: 44071, key: "DRUG_13" },
    ],
    endTime: 45000,
  });

  releaseModels(CUTOBJ01, CUTOBJ02);
  await loadModels(JETMAX, SQUALO);

  boatbuyBoat1 = Car.Create(JETMAX, -586.6, -1512.2, 5.0);
  boatbuyBoat1.setHeading(253.0);
  boatbuyBoat2 = Car.Create(SQUALO, -581.2, -1503.2, 5.0);
  boatbuyBoat2.setHeading(250.0);

  await asyncWait(0);
  await asyncWait(0);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.In);
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);
  Streaming.LoadScene(-565.647, -1506.333, 8.906);
  Camera.SetFixedPosition(-564.65, -1506.31, 8.99, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-565.647, -1506.333, 8.906, SwitchType.JumpCut);
  await waitForFade();

  Audio.PlayMissionPassedTune(1);
  Text.PrintWithNumberBig("BOATBUY", $.boatbuy_price, 7000, 6);
  Stat.AddMoneySpentOnProperty($.boatbuy_price);
  Stat.SetPropertyAsOwned(Property.Boatyard);
  await asyncWait(7000);

  $.timer_mobile_start = Clock.GetGameTimer();
  Stat.PlayerMadeProgress(1);
  $.gen_car153.switch(101);
  $.gen_car154.switch(101);

  $.boatbuy_blip.remove();
  $.boatbuy_blip = Blip.AddShortRangeSpriteForContactPoint(-664.1, -1476.3, 13.8, RadarSprite.Boatyard);
  $.boatbuy_blip.changeDisplay(BlipDisplay.BlipOnly);

  Zone.SetPedInfo("BOATYRD", 1, 13, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
  Zone.SetPedInfo("BOATYRD", 0, 10, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
  Path.SwitchPedRoadsOn(-692.193, -1522.901, 0.0, -575.311, -1453.378, 30.0);

  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  await asyncWait(0);

  releaseModels(jetmax, squalo);
  ONMISSION = 0;
  Mission.Finish();
}
