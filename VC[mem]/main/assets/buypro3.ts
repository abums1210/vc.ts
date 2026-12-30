import { Property } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

function unlockMalibuContact(): void {
  $.bankjob_contact_blip = Blip.AddSpriteForContactPoint($.bankjobx, $.bankjoby, $.bankjobz, $.the_bankjob_blip);
  $.flag_bought_malibu = 1;
}

async function runBuyMalibu(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(495.651, -84.2263, 8.9929, 47.6086),
    camPos: vec3(505.4001, -107.8699, 12.9888),
    camLookAt: vec3(504.9025, -107.0028, 12.9664),
    gxtKey: "BANKBUY",
    price: $.bankbuy_price,
    printMs: 5000,
    waitMs: 4000,
    propertyId: Property.Malibu,
    onBeforeFadeOut: () => {
      $.bankjob_contact_blip.remove();
      $.bankbuy_blip.remove();
      Stat.PlayerMadeProgress(1);
    },
    onAfterRestore: unlockMalibuContact,
    onEarlyExit: unlockMalibuContact,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuyMalibu();
  } catch (e) {
    // no failed handler
  }
}
