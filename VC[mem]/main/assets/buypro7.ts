import { BlipDisplay, GarageType, Property, RadarSprite, SwitchType } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

function addHymanCondoBlip(): void {
  $.hycobuy_blip = Blip.AddShortRangeSpriteForContactPoint($.hycobuyx, $.hycobuyy, $.hycobuyz, RadarSprite.Savehouse);
  $.hycobuy_blip.changeDisplay(BlipDisplay.BlipOnly);
}

async function runBuyHymanCondo(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(-833.811, 1304.0696, 10.5131, 200.4458),
    camPos: vec3(-905.0276, 1352.5636, 50.7682),
    camLookAt: vec3(-904.088, 1352.2612, 50.9287),
    gxtKey: "HYCOBUY",
    price: $.hycobuy_price,
    printMs: 5000,
    waitMs: 0,
    propertyId: Property.HymanCondo,
    onBeforeFadeOut: () => {
      $.hycobuy_blip.remove();
      Stat.PlayerMadeProgress(1);
    },
    onDuringFadeOut: addHymanCondoBlip,
    onAfterPurchase: async () => {
      $.hyman_condo_bought = 1;
      $.safehouse_clothes2 = Pickup.CreateClothes(-820.2, 1364.1, 66.4, 1);
      $.safehouse_created2 = 1;
      await asyncWait(2000);
      Text.PrintNow("BUYSAVE", 3000, 1);
      await asyncWait(3000);
      Camera.SetFixedPosition(-848.3207, 1292.8352, 11.4866, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-847.6996, 1293.6107, 11.5998, SwitchType.JumpCut);
      Text.PrintNow("BUYGARS", 3000, 1);
      $.hycobuy_save_garage1.changeType(GarageType.HideoutTwo);
      $.hycobuy_save_garage2.changeType(GarageType.HideoutThree);
      $.hycobuy_save_garage3.changeType(GarageType.HideoutFour);
      await asyncWait(3000);
    },
    onEarlyExit: addHymanCondoBlip,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuyHymanCondo();
  } catch (e) {
    // no failed handler
  }
}
