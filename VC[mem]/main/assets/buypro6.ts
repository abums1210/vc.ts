import { BlipDisplay, GarageType, Property, RadarSprite, SwitchType } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

function addLinksViewBlip(): void {
  $.lnkvbuy_blip = Blip.AddShortRangeSpriteForContactPoint($.lnkvbuyx, $.lnkvbuyy, $.lnkvbuyz, RadarSprite.Savehouse);
  $.lnkvbuy_blip.changeDisplay(BlipDisplay.BlipOnly);
}

async function runBuyLinksView(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(306.5728, 376.2928, 12.1856, 276.3156),
    camPos: vec3(241.4097, 420.0691, 10.388),
    camLookAt: vec3(242.141, 419.4232, 10.6071),
    gxtKey: "LNKVBUY",
    price: $.lnkvbuy_price,
    printMs: 5000,
    waitMs: 0,
    propertyId: Property.LinksView,
    onBeforeFadeOut: () => {
      $.lnkvbuy_blip.remove();
      Stat.PlayerMadeProgress(1);
    },
    onDuringFadeOut: addLinksViewBlip,
    onAfterPurchase: async () => {
      $.links_view_bought = 1;
      $.safehouse_created6 = 1;
      await asyncWait(2000);
      Text.PrintNow("BUYSAVE", 3000, 1);
      await asyncWait(3000);
      Camera.SetFixedPosition(313.6496, 390.976, 14.5314, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(313.0024, 391.738, 14.5534, SwitchType.JumpCut);
      Text.PrintNow("BUYGARG", 3000, 1);
      $.lnkvbuy_save_garage.changeType(GarageType.HideoutSix);
      await asyncWait(3000);
    },
    onEarlyExit: addLinksViewBlip,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuyLinksView();
  } catch (e) {
    // no failed handler
  }
}
