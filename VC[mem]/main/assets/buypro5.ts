import { BlipDisplay, GarageType, Property, RadarSprite, SwitchType } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

function addElSwankoBlip(): void {
  $.nbmnbuy_blip = Blip.AddShortRangeSpriteForContactPoint($.nbmnbuyx, $.nbmnbuyy, $.nbmnbuyz, RadarSprite.Savehouse);
  $.nbmnbuy_blip.changeDisplay(BlipDisplay.BlipOnly);
}

async function runBuyElSwanko(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(428.373, 608.9806, 11.6898, 0.0),
    camPos: vec3(415.9304, 640.0891, 12.9833),
    camLookAt: vec3(416.2365, 639.1425, 13.0847),
    gxtKey: "NBMNBUY",
    price: $.nbmnbuy_price,
    printMs: 5000,
    waitMs: 0,
    propertyId: Property.ElSwanko,
    onBeforeFadeOut: () => {
      $.nbmnbuy_blip.remove();
      Stat.PlayerMadeProgress(1);
    },
    onDuringFadeOut: addElSwankoBlip,
    onAfterPurchase: async () => {
      $.elswanko_bought = 1;
      $.safehouse_created5 = 1;
      await asyncWait(2000);
      Text.PrintNow("BUYSAVE", 3000, 1);
      await asyncWait(3000);
      Camera.SetFixedPosition(427.813, 650.6702, 15.3209, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(428.6758, 650.2003, 15.1346, SwitchType.JumpCut);
      Text.PrintNow("BUYGARG", 3000, 1);
      $.nbmnbuy_save_garage.changeType(GarageType.HideoutOne);
      await asyncWait(3000);
    },
    onEarlyExit: addElSwankoBlip,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuyElSwanko();
  } catch (e) {
    // no failed handler
  }
}
