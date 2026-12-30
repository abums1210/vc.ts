import {
  Button,
  CounterDisplay,
  PadId,
  PedType,
  SwitchType,
  TextStyle,
} from '../../../.config/vc.enums.mts';
import {
  fadeIn,
  fadeOut,
  setFixedCamera,
  type Vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface IntroPrompt {
  gxt: string;
  minDelay: number;
}

interface ZonePrice {
  zone: string;
  cash: number;
  iceScore: number;
}

interface CustomerSlot {
  ped: Char | null;
  blip: Blip | null;
  active: boolean;
  startTime: number;
}

const INTRO_PROMPTS: IntroPrompt[] = [
  { gxt: 'ICC1_16', minDelay: 1000 },
  { gxt: 'ICC1_7', minDelay: 0 },
  { gxt: 'ICC1_8', minDelay: 0 },
  { gxt: 'ICC1_9', minDelay: 0 },
];

const HOSTILE_GANGS: PedType[] = [
  PedType.Gang2,
  PedType.Gang1,
  PedType.Gang3,
  PedType.Gang5,
  PedType.Gang6,
  PedType.Gang8,
];

const ZONE_PRICES: ZonePrice[] = [
  { zone: 'A_PORT', cash: 10, iceScore: 12 },
  { zone: 'STARI', cash: 15, iceScore: 18 },
  { zone: 'PORNI', cash: 12, iceScore: 14 },
  { zone: 'GOLFC', cash: 8, iceScore: 10 },
  { zone: 'DOCKS', cash: 8, iceScore: 10 },
  { zone: 'HAVANA', cash: 6, iceScore: 8 },
  { zone: 'HAITI', cash: 6, iceScore: 8 },
];

const DEFAULT_PRICE: ZonePrice = { zone: '', cash: 12, iceScore: 10 };

const customerSlots: CustomerSlot[] = [
  { ped: null, blip: null, active: false, startTime: 0 },
  { ped: null, blip: null, active: false, startTime: 0 },
  { ped: null, blip: null, active: false, startTime: 0 },
  { ped: null, blip: null, active: false, startTime: 0 },
];

/** Play the 4-prompt skippable intro cutscene for Mr. Whoopee. */
async function playIntroCutscene(): Promise<void> {
  let i: number, prompt: IntroPrompt;

  World.ClearArea(-868.1, -572.153, 10.11, 3.0, false);
  World.ClearArea(-859.749146, -571.028015, 11.112072, 1.0, false);
  setFixedCamera(
    { x: -859.749146, y: -571.028015, z: 14.112072 },
    { x: -860.673157, y: -571.14318, z: 13.747513 },
    SwitchType.JumpCut
  );

  for (i = 0; i < INTRO_PROMPTS.length; i++) {
    prompt = INTRO_PROMPTS[i];
    TIMERA = 0;
    while (TIMERA < 5000) {
      await asyncWait(0);
      Text.PrintNow(prompt.gxt, 5000, TextStyle.BottomRight);
      if (TIMERA > prompt.minDelay && Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        i = INTRO_PROMPTS.length;
        break;
      }
    }
  }

  Text.ClearPrints();
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Camera.RestoreJumpcut();
  TIMERB = 0;
}

/** Award zone-based cash and ice-cream score for a completed deal. */
function awardZoneSale(): void {
  let i: number, price: ZonePrice;

  $.dealsdone_ice++;
  $.wanted_level_counter_ice++;

  price = DEFAULT_PRICE;
  for (i = 0; i < ZONE_PRICES.length; i++) {
    if ($.player1.isInZone(ZONE_PRICES[i].zone)) {
      price = ZONE_PRICES[i];
      break;
    }
  }

  $.player1.addScore(price.cash);
  $.player_icescore += price.iceScore;
}

/** Release a customer slot's blip and ped reference. */
function releaseCustomerSlot(slot: CustomerSlot): void {
  slot.blip?.remove();
  slot.ped?.markAsNoLongerNeeded();
  slot.blip = null;
  slot.ped = null;
  slot.active = false;
}

/** Attempt to attract a nearby pedestrian into an idle customer slot; returns true if no ped was found. */
function trySpawnCustomer(slot: CustomerSlot, minX: number, minY: number, maxX: number, maxY: number): boolean {
  let ped: Char, accepted: number;

  if (slot.active) {
    return false;
  }

  ped = World.GetRandomIceCreamCustomerInArea(maxX, maxY, minX, minY, 1, 0, 1) as any;
  if (+ped === -1) {
    return true;
  }

  if (!Char.IsDead(ped)) {
    accepted = ped.setObjBuyIceCream($.icecream_car);
    if (accepted === 1) {
      slot.ped = ped;
      slot.blip = Blip.AddForChar(ped);
      slot.startTime = Clock.GetGameTimer();
      slot.active = true;
    } else {
      ped.markAsNoLongerNeeded();
    }
  }
  return false;
}

/** Check whether an active customer bought ice cream, timed out, or died. */
function updateCustomer(slot: CustomerSlot): void {
  let elapsed: number;

  if (!slot.active || !slot.ped) {
    return;
  }
  if (Char.IsDead(slot.ped)) {
    releaseCustomerSlot(slot);
    return;
  }

  elapsed = Clock.GetGameTimer() - slot.startTime;
  if (elapsed >= 50000) {
    releaseCustomerSlot(slot);
    return;
  }

  if (slot.ped.hasAttemptedAttractor()) {
    if (slot.ped.hasBoughtIceCream()) {
      awardZoneSale();
    }
    releaseCustomerSlot(slot);
  }
}

/** Run the Cherry Popper Factory distribution loop until the player exits or loses the van. */
async function runDistributionLoop(): Promise<void> {
  let i: number, pos: Vec3, noneFound: boolean, wantedLevel: number;

  while (true) {
    await asyncWait(0);

    if ($.starthating === 0 && !Car.IsDead($.icecream_car) && $.icecream_car.isIcecreamJingleOn()) {
      Hud.DisplayCounterWithString($.$id.dealsdone_ice, CounterDisplay.Number, 'ICC1_5');
      $.ganghateflag = 1;
      $.starthating = 1;
    }

    if ($.ganghateflag === 1) {
      for (i = 0; i < HOSTILE_GANGS.length; i++) {
        Game.SetThreatForPedType(HOSTILE_GANGS[i], 1);
      }
      $.ganghateflag = 2;
    }

    if (Car.IsDead($.icecream_car) || !$.player1.isInCar($.icecream_car)) {
      return;
    }

    if ($.player1.isStopped() && $.icecream_car.isIcecreamJingleOn()) {
      pos = $.player1.getCoordinates();
      $.playericex = pos.x;
      $.playericey = pos.y;
      $.playericez = pos.z;
      $.playericex1 = pos.x + 20.0;
      $.playericey1 = pos.y + 20.0;
      $.playericex2 = pos.x - 20.0;
      $.playericey2 = pos.y - 20.0;

      noneFound = true;
      for (i = 0; i < customerSlots.length; i++) {
        if (!trySpawnCustomer(customerSlots[i], $.playericex2, $.playericey2, $.playericex1, $.playericey1)) {
          noneFound = false;
        }
      }
      if (noneFound) {
        Text.PrintNow('ICC1_4', 1000, TextStyle.Middle);
      }
    }

    for (i = 0; i < customerSlots.length; i++) {
      updateCustomer(customerSlots[i]);
    }

    if ($.wanted_level_counter_ice >= 4) {
      wantedLevel = $.player1.storeWantedLevel() + 1;
      $.player1.alterWantedLevel(wantedLevel);
      $.wanted_level_counter_ice = 0;
    }
  }
}

/** Play the Cherry Popper asset-acquired cutscene if 50+ deals were completed for the first time. */
async function playAssetAcquiredCutscene(): Promise<void> {
  let pos: Vec3;

  if ($.assetnoticegot !== 0 || $.dealsdone_ice <= 49) {
    return;
  }

  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  $.player1.clearWantedLevel();
  Game.SetEveryoneIgnorePlayer($.player1, true);
  await asyncWait(1000);

  Camera.DoFade(1000, 0);
  Streaming.LoadScene(-839.512, -582.021, 24.777);
  pos = $.player1.getCoordinates();
  $.playericex = pos.x;
  $.playericey = pos.y;
  $.playericez = pos.z;
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Camera.DoFade(1000, 1);
  setFixedCamera({ x: -839.512, y: -582.021, z: 24.777 }, { x: -840.451, y: -581.759, z: 24.553 }, SwitchType.JumpCut);
  $.icecream_cash_pickup = Pickup.CreateProtection($.icebuyx, $.icebuyy, $.icebuyz, $.icecream_revenue, $.icecream_revenue);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  Text.PrintBig('ICE_AT1', 5000, TextStyle.BlueMiddleSmaller);
  await asyncWait(5000);
  Text.PrintWithNumberNow('ICE_AT2', $.icecream_revenue, 6000, TextStyle.Middle);
  await asyncWait(6000);

  await fadeOut(1000);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  Streaming.LoadScene($.playericex, $.playericey, $.playericez);
  $.counter_60_percent++;
  await fadeIn(1000);

  Stat.PlayerMadeProgress(1);
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Stat.RegisterMissionPassed('CREAM');
  Audio.PlayMissionPassedTune(1);
  $.icecream_asset_acquired = 1;
  $.assetnoticegot = 1;
}

async function body(): Promise<void> {
  let i: number;

  ONMISSION = 1;
  if ($.assetnoticegot === 0) {
    Stat.RegisterMissionGiven();
  }
  await asyncWait(0);
  Text.LoadMissionText('ICECRE1');

  $.ganghateflag = 0;
  $.starthating = 0;
  $.icecreamped1_flag = 0;
  $.icecreamped2_flag = 0;
  $.icecreamped3_flag = 0;
  $.icecreamped4_flag = 0;
  $.dealsdone_ice = 0;
  $.player_icescore = 0;
  $.wanted_level_counter_ice = 0;
  for (i = 0; i < customerSlots.length; i++) {
    customerSlots[i].ped = null;
    customerSlots[i].blip = null;
    customerSlots[i].active = false;
    customerSlots[i].startTime = 0;
  }

  if (!$.player1.isInAnyCar()) {
    return FAIL('mission_failed');
  }
  $.icecream_car = $.player1.storeCarIsInNoSave();

  await playIntroCutscene();
  await runDistributionLoop();
  await playAssetAcquiredCutscene();
}

function cleanup(): void {
  let i: number;

  ONMISSION = 0;
  Text.PrintBig('ICC1_17', 5000, TextStyle.MiddleSmallerHigher);
  Text.PrintWithNumberBig('ICC1_19', $.dealsdone_ice, 5000, TextStyle.BlueMiddleSmaller);

  for (i = 0; i < HOSTILE_GANGS.length; i++) {
    if (HOSTILE_GANGS[i] === PedType.Gang2 && $.flag_cuban_mission4_passed === 1) {
      continue;
    }
    Game.ClearThreatForPedType(HOSTILE_GANGS[i], 1);
  }

  for (i = 0; i < customerSlots.length; i++) {
    releaseCustomerSlot(customerSlots[i]);
  }
  Hud.ClearCounter($.$id.dealsdone_ice);
  Stat.AddIceCreamsSold($.dealsdone_ice);
  Stat.RegisterHighestScore(2, $.dealsdone_ice);
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in assets/icecream1.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
  } finally {
    cleanup();
  }
}
