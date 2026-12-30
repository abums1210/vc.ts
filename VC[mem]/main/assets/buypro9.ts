import { BlipDisplay, Property, RadarSprite } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

function addWashingtonBlip(): void {
  $.washbuy_blip = Blip.AddShortRangeSpriteForContactPoint($.washbuyx, $.washbuyy, $.washbuyz, RadarSprite.Savehouse);
  $.washbuy_blip.changeDisplay(BlipDisplay.BlipOnly);
}

async function runBuyWashington(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(90.781, -806.1213, 10.3349, 238.8605),
    camPos: vec3(57.5999, -681.8762, 10.4095),
    camLookAt: vec3(57.8653, -682.802, 10.6787),
    gxtKey: "WASHBUY",
    price: $.washbuy_price,
    printMs: 5000,
    waitMs: 0,
    propertyId: Property.WashingtonStreet,
    onBeforeFadeOut: () => {
      $.washbuy_blip.remove();
      Stat.PlayerMadeProgress(1);
    },
    onDuringFadeOut: addWashingtonBlip,
    onAfterPurchase: async () => {
      $.washington_1102_bought = 1;
      $.safehouse_created3 = 1;
      await asyncWait(2000);
      Text.PrintNow("BUYSAVE", 3000, 1);
      await asyncWait(3000);
    },
    onEarlyExit: addWashingtonBlip,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuyWashington();
  } catch (e) {
    // no failed handler
  }
}
