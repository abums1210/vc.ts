import { BlipDisplay, Property, RadarSprite } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

function addVicePointBlip(): void {
  $.vcptbuy_blip = Blip.AddShortRangeSpriteForContactPoint($.vcptbuyx, $.vcptbuyy, $.vcptbuyz, RadarSprite.Savehouse);
  $.vcptbuy_blip.changeDisplay(BlipDisplay.BlipOnly);
}

async function runBuyVicePoint(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(529.6626, 1272.155, 16.822, 131.5277),
    camPos: vec3(468.3571, 1259.4579, 21.8848),
    camLookAt: vec3(469.2978, 1259.7969, 21.8834),
    gxtKey: "VCPTBUY",
    price: $.vcptbuy_price,
    printMs: 5000,
    waitMs: 0,
    propertyId: Property.Vicepoint,
    onBeforeFadeOut: () => {
      $.vcptbuy_blip.remove();
      Stat.PlayerMadeProgress(1);
    },
    onDuringFadeOut: addVicePointBlip,
    onAfterPurchase: async () => {
      $.vice_point_3321_bought = 1;
      $.safehouse_created4 = 1;
      await asyncWait(2000);
      Text.PrintNow("BUYSAVE", 3000, 1);
      await asyncWait(3000);
    },
    onEarlyExit: addVicePointBlip,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuyVicePoint();
  } catch (e) {
    // no failed handler
  }
}
