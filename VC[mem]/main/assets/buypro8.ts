import { BlipDisplay, GarageType, Property, RadarSprite, SwitchType } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

function addOceanHeightsBlip(): void {
  $.ochebuy_blip = Blip.AddShortRangeSpriteForContactPoint($.ochebuyx, $.ochebuyy, $.ochebuyz, RadarSprite.Savehouse);
  $.ochebuy_blip.changeDisplay(BlipDisplay.BlipOnly);
}

async function runBuyOceanHeights(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(14.4571, -1498.5939, 12.1974, 353.8286),
    camPos: vec3(-9.9202, -1467.0503, 10.114),
    camLookAt: vec3(-9.376, -1467.8127, 10.4639),
    gxtKey: "OCHEBUY",
    price: $.ochebuy_price,
    printMs: 5000,
    waitMs: 0,
    propertyId: Property.OceanHeights,
    onBeforeFadeOut: () => {
      $.ochebuy_blip.remove();
      Stat.PlayerMadeProgress(1);
    },
    onDuringFadeOut: addOceanHeightsBlip,
    onAfterPurchase: async () => {
      $.ocean_heights_bought = 1;
      $.safehouse_created7 = 1;
      await asyncWait(2000);
      Text.PrintNow("BUYSAVE", 3000, 1);
      await asyncWait(3000);
      Camera.SetFixedPosition(17.7346, -1467.6738, 18.6329, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(18.0802, -1468.5117, 18.2106, SwitchType.JumpCut);
      Text.PrintNow("BUYGARG", 3000, 1);
      $.ochebuy_save_garage.changeType(GarageType.HideoutFive);
      await asyncWait(3000);
    },
    onEarlyExit: addOceanHeightsBlip,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuyOceanHeights();
  } catch (e) {
    // no failed handler
  }
}
