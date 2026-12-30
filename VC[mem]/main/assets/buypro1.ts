import { Property } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

function restoreCounterContact(): void {
  $.counter_contact_blip = Blip.AddSpriteForContactPoint($.counterx, $.countery, $.counterz, $.the_counter_blip);
}

async function runBuyPrintworks(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(-1059.8411, -278.7214, 10.4044, 90.0),
    camPos: vec3(-1027.3385, -281.6154, 16.3511),
    camLookAt: vec3(-1028.1625, -281.0542, 16.273),
    gxtKey: "CNTBUY1",
    price: $.printworks_price,
    printMs: 4000,
    waitMs: 4000,
    propertyId: Property.Printworks,
    onBeforeFadeOut: () => {
      $.counter_contact_blip.remove();
      $.print_works_blip.remove();
      Stat.PlayerMadeProgress(1);
      Zone.SetPedInfo("PRINTWK", 1, 13, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
      Zone.SetPedInfo("PRINTWK", 0, 10, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
      Path.SwitchPedRoadsOn(-1176.038, -266.898, 0.0, -1012.796, -158.26, 30.0);
    },
    onAfterRestore: restoreCounterContact,
    onEarlyExit: restoreCounterContact,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuyPrintworks();
  } catch (e) {
    // no failed handler
  }
}
