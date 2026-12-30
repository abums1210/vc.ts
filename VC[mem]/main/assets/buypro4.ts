import { BlipDisplay, Property, RadarSprite } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";
import { cloth7 } from "../ambient/pickups.ts";

function addStripClubBlip(): void {
  $.strpbuy_blip = Blip.AddShortRangeSpriteForContactPoint($.strpbuyx, $.strpbuyy, $.strpbuyz, RadarSprite.Stripclub);
  $.strpbuy_blip.changeDisplay(BlipDisplay.BlipOnly);
  $.flag_membership = 1;
}

async function runBuyPolePosition(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(100.9297, -1470.6222, 9.3871, 218.0275),
    camPos: vec3(112.9674, -1486.2183, 11.2691),
    camLookAt: vec3(112.1791, -1485.6305, 11.4509),
    gxtKey: "STRPBUY",
    price: $.strpbuy_price,
    printMs: 5000,
    waitMs: 4000,
    propertyId: Property.StripClub,
    onBeforeFadeOut: () => {
      $.strpbuy_blip.remove();
      Stat.PlayerMadeProgress(1);
    },
    onDuringFadeOut: () => {
      addStripClubBlip();
      $.clothes_pickup8 = Pickup.CreateClothes(158.3, -1275.9, 10.6, 9);
      $.clothes8_created = 1;
      void cloth7();
    },
    onEarlyExit: addStripClubBlip,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuyPolePosition();
  } catch (e) {
    // no failed handler
  }
}
