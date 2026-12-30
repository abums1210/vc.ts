import { BlipDisplay, Property, RadarSprite } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

function addSkumoleBlip(): void {
  $.skumbuy_blip = Blip.AddShortRangeSpriteForContactPoint($.skumbuyx, $.skumbuyy, $.skumbuyz, RadarSprite.Savehouse);
  $.skumbuy_blip.changeDisplay(BlipDisplay.BlipOnly);
}

async function runBuySkumole(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(-559.9, 705.4, 19.8, 243.0),
    camPos: vec3(-570.4593, 708.1309, 24.3593),
    camLookAt: vec3(-569.6928, 707.5626, 24.0599),
    gxtKey: "SKUMBUY",
    price: $.skumbuy_price,
    printMs: 5000,
    waitMs: 0,
    propertyId: Property.SkumoleShack,
    onBeforeFadeOut: () => {
      $.skumbuy_blip.remove();
      Stat.PlayerMadeProgress(1);
    },
    onDuringFadeOut: addSkumoleBlip,
    onAfterPurchase: async () => {
      $.skumole_bought = 1;
      $.safehouse_created1 = 1;
      await asyncWait(2000);
      Text.PrintNow("BUYSAVE", 3000, 1);
      await asyncWait(3000);
    },
    onEarlyExit: addSkumoleBlip,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuySkumole();
  } catch (e) {
    // no failed handler
  }
}
