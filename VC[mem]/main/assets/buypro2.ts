import { Property } from "../../../.config/vc.enums.mts";
import { runPropertyPurchase, transform, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

function restorePornContact(): void {
  $.porn_contact_blip = Blip.AddSpriteForContactPoint($.pornx, $.porny, $.pornz, $.the_porn_blip);
}

async function runBuyFilmStudio(): Promise<void> {
  await runPropertyPurchase({
    playerPos: transform(10.1629, 963.4605, 9.8996, 84.6334),
    camPos: vec3(75.8516, 976.8268, 41.9825),
    camLookAt: vec3(74.8664, 976.7122, 41.855),
    gxtKey: "PORNBUY",
    price: $.pornbuy_price,
    printMs: 5000,
    waitMs: 4000,
    propertyId: Property.FilmStudio,
    onBeforeFadeOut: () => {
      $.porn_contact_blip.remove();
      $.pornbuy_blip.remove();
      Stat.PlayerMadeProgress(1);
      Zone.SetPedInfo("PORNSTU", 1, 4, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
      Zone.SetPedInfo("PORNSTU", 0, 5, 0, 0, 0, 0, 0, 0, 1000, 0, 0, 0);
      Path.SwitchPedRoadsOn(-112.495, 920.349, 0.0, 9.705, 1025.694, 30.0);
    },
    onDuringFadeOut: () => {
      $.porn_north_gate_closed.delete();
      $.porn_south_gate_closed.delete();
      $.porn_north_gate_open = ScriptObject.CreateNoOffset(ci_gatesopen, 10.273, 963.308, 12.258);
      $.porn_north_gate_open.dontRemove();
      $.porn_south_gate_open = ScriptObject.CreateNoOffset(ci_backgateopen, -14.381, 884.12, 13.542);
      $.porn_south_gate_open.dontRemove();
      $.jetty_door_closed.delete();
      $.jetty_door_open = ScriptObject.CreateNoOffset(ci_jetygatesopen, -115.825, 1028.55, 11.334);
      $.jetty_door_open.dontRemove();
    },
    onAfterRestore: restorePornContact,
    onEarlyExit: restorePornContact,
  });
}

export default async function (): Promise<void> {
  try {
    await runBuyFilmStudio();
  } catch (e) {
    // no failed handler
  }
}
