import { BlipDisplay, Fade, GarageType, Property, RadarSprite, SwitchType } from "../../../.config/vc.enums.mts";
import { fadeIn, fadeOut, loadModels, releaseModels, runCutscene, transform, vec3, waitForFade } from "../../core/index.mts";
import { $ } from "../../utils";

async function runBuyCarShowroom(): Promise<void> {
  ONMISSION = 1;
  await asyncWait(0);

  Text.LoadMissionText("CARBUY");

  await loadModels(SENTINEL);
  $.showroom_car1 = Car.Create(SENTINEL, -1033.2114, -856.8564, 12.0452);
  $.showroom_car1.setHeading(210.278);
  releaseModels(SENTINEL);

  await runCutscene({
    name: "CAR_1",
    offset: vec3(-1018.647, -877.935, 12.045),
    playerPos: transform(-1007.3034, -869.9353, 11.8668, 30.0),
    actors: [
      { slot: 1, specialId: SPECIAL01, model: "csplay", anim: "csplay" },
      { slot: 2, specialId: SPECIAL02, model: "csbj", anim: "csbj" },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: "hlrycar", anim: "hlrycar" },
    ],
    lines: [
      { time: 976, key: "CAR1_1" },
      { time: 4506, key: "CAR1_2" },
      { time: 6299, key: "CAR1_3" },
      { time: 7695, key: "CAR1_4" },
      { time: 10390, key: "CAR1_5" },
      { time: 13170, key: "CAR1_6" },
      { time: 14855, key: "CAR1_7" },
      { time: 16114, key: "CAR1_8" },
      { time: 18118, key: "CAR1_9" },
      { time: 22505, key: "CAR1_10" },
      { time: 23989, key: "CAR1_11" },
      { time: 26958, key: "CAR1_12" },
      { time: 35538, key: "CAR1_13" },
      { time: 39241, key: "CAR1_14" },
      { time: 43374, key: "CAR1_15" },
      { time: 45142, key: "CAR1_16" },
      { time: 48422, key: "CAR1_17" },
      { time: 50000, key: "CAR1_18" },
    ],
    endTime: 53504,
  });

  await asyncWait(0);
  await asyncWait(0);

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  Game.SetAllCarsCanBeDamaged(false);

  Camera.SetFixedPosition(-1017.0237, -922.2878, 19.0987, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(-1017.0441, -921.3013, 18.9361, SwitchType.JumpCut);
  Camera.SetGenerateCarsAround(true);
  Camera.SetFadingColor(0, 0, 1);
  await fadeIn(1500);

  Audio.PlayMissionPassedTune(1);
  Text.PrintWithNumberBig("CARBUY", $.carbuy_price, 7000, 6);
  Stat.AddMoneySpentOnProperty($.carbuy_price);
  Stat.SetPropertyAsOwned(Property.CarShowroom);
  $.carbuy_save_garage1.changeType(GarageType.HideoutSeven);
  $.carbuy_save_garage2.changeType(GarageType.HideoutEight);
  $.carbuy_save_garage3.changeType(GarageType.HideoutNine);
  $.carbuy_save_garage4.changeType(GarageType.HideoutTen);

  await asyncWait(5000);
  Camera.SetFadingColor(0, 0, 1);
  await fadeOut(1500);

  $.races_blip = Blip.AddForContactPoint(-967.705, -827.3005, 5.7702);
  $.races_blip.changeDisplay(BlipDisplay.MarkerOnly);
  Stat.PlayerMadeProgress(1);
  $.timer_mobile_start = Clock.GetGameTimer();

  $.carbuy_blip.remove();
  $.carbuy_blip = Blip.AddShortRangeSpriteForContactPoint($.carbuyx, $.carbuyy, $.carbuyz, RadarSprite.Sunyard);
  $.carbuy_blip.changeDisplay(BlipDisplay.BlipOnly);

  $.import_export_sign1 = ScriptObject.CreateNoOffset(lh_imp_exp01, -981.754, -841.278, 8.586);
  $.import_export_sign1.dontRemove();
  Zone.SetPedInfo("CARYRD", 1, 13, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
  Zone.SetPedInfo("CARYRD", 0, 5, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
  Path.SwitchPedRoadsOn(-1031.494, -902.312, 0.0, -949.479, -821.592, 30.0);
  $.collect_all_cars1.changeType(GarageType.CollectCars1);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(1500, Fade.In);
  Camera.SetGenerateCarsAround(false);
  Camera.RestoreJumpcut();
  ONMISSION = 0;
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await runBuyCarShowroom();
  } catch (e) {
    // no failed handler
  }
}
