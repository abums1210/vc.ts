import {
  Button,
  CounterDisplay,
  PadId,
  ScriptSound,
  TimerDirection,
  WaitState,
} from "../../../.config/vc.enums.mts";
import { Vec3, loadModels, releaseModels } from "../../core/index.mts";
import { $, FAIL } from "../../utils";

interface PizzaShopArea {
  zone: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  shop: Vec3;
}

interface Rect2D {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface ShopSpeechLine {
  audio: string;
  text: string;
}

interface CustomerSlot {
  ped: Char | null;
  blip: Blip | null;
  active: boolean;
}

interface PizzaState {
  moped: Car | null;
  mopedBlip: Blip | null;
  shopBlip: Blip | null;
  shopIndex: number;
  shopPos: Vec3;
  customers: CustomerSlot[];
  pizzaBoxes: (ScriptObject | null)[];
  pizzaGoals: number;
  customersCreated: number;
  pizzasDelivered: number;
  totalDeliveredStat: number;
  goBackToShop: boolean;
  pizzaThrownHeld: boolean;
  outOfPizzasPrompted: boolean;
  helpPlayed: boolean;
  speechPlayed: boolean;
  offMoped: boolean;
  mopedUpsideDown: boolean;
  failReason: 0 | 1 | 2 | 3;
}

const MAX_CUSTOMERS = 10;
const MAX_PIZZAS = 6;
const PIZZA_TIME_LIMIT_MS = 301000;

const PIZZA_SHOPS: PizzaShopArea[] = [
  { zone: "DTOWN", minX: -1050.4, maxX: -160.9, minY: -160.0, maxY: 1600.7, shop: { x: -908.0, y: 809.3, z: 10.5 } },
  { zone: "HAITI", minX: -1200.4, maxX: -800.9, minY: -660.0, maxY: 300.7, shop: { x: -1028.9, y: 82.7, z: 10.7 } },
  { zone: "BEACH3", minX: -100.9, maxX: 1000.4, minY: -300.7, maxY: 800.5, shop: { x: 411.6, y: 97.8, z: 10.4 } },
];

const PIZZA_BLOCKED_RECTS: Rect2D[] = [
  { minX: 333.358, maxX: 435.544, minY: -557.261, maxY: -433.179 },   // Police Station Beach South
  { minX: -64.434, maxX: 81.544, minY: -995.198, maxY: -896.662 },    // Mall Beach South
  { minX: 446.491, maxX: 599.769, minY: -92.564, maxY: 53.415 },      // Malibu
  { minX: -82.682, maxX: 234.821, minY: -272.607, maxY: 406.194 },    // Golf Course 1
  { minX: -290.702, maxX: 282.265, minY: 398.714, maxY: 661.476 },    // Golf Course 2
  { minX: -728.193, maxX: -67.639, minY: -20.866, maxY: 99.566 },     // Bridge
  { minX: -516.97, maxX: -188.518, minY: -667.97, maxY: -507.393 },   // Mansion
  { minX: -710.393, maxX: -579.012, minY: -1416.112, maxY: -1211.742 }, // Tanker
  { minX: 333.358, maxX: 493.934, minY: 991.328, maxY: 1261.389 },   // Big Mall
  { minX: -790.682, maxX: -626.456, minY: 1196.908, maxY: 1306.392 }, // Behind Ammunation Downtown
  { minX: -1173.877, maxX: -1027.898, minY: 237.098, maxY: 415.922 }, // Phil's Yard
  { minX: -1389.195, maxX: -1199.422, minY: -47.561, maxY: 229.799 }, // Buddy Yard
  { minX: -1571.667, maxX: -1290.658, minY: -1007.371, maxY: -784.753 }, // Airport Terminal
];

const PIZZA_SHOP_SPEECH: ShopSpeechLine[] = [
  { audio: "piss_01", text: "PIZ1_13" },
  { audio: "piss_02", text: "PIZ1_14" },
  { audio: "piss_03", text: "PIZ1_15" },
  { audio: "piss_04", text: "PIZ1_16" },
  { audio: "piss_05", text: "PIZ1_17" },
  { audio: "piss_06", text: "PIZ1_18" },
  { audio: "piss_07", text: "PIZ1_19" },
  { audio: "piss_08", text: "PIZ1_20" },
  { audio: "piss_09", text: "PIZ1_21" },
  { audio: "piss_10", text: "PIZ1_22" },
  { audio: "piss_11", text: "PIZ1_23" },
  { audio: "piss_12", text: "PIZ1_24" },
  { audio: "piss_13", text: "PIZ1_25" },
  { audio: "piss_14", text: "PIZ1_26" },
  { audio: "piss_15", text: "PIZ1_27" },
  { audio: "piss_16", text: "PIZ1_28" },
  { audio: "piss_17", text: "PIZ1_29" },
  { audio: "piss_18", text: "PIZ1_30" },
  { audio: "piss_19", text: "PIZ1_31" },
];

let pizzaState: PizzaState | null = null;

function removeBlipSafe(blip: Blip | null): null {
  if (blip) {
    blip.remove();
  }
  return null;
}

function createInitialState(): PizzaState {
  let customers: CustomerSlot[] = [];
  let pizzaBoxes: (ScriptObject | null)[] = [];
  let i = 0;

  for (i = 0; i < MAX_CUSTOMERS; i++) {
    customers.push({ ped: null, blip: null, active: false });
  }
  for (i = 0; i < MAX_PIZZAS; i++) {
    pizzaBoxes.push(null);
  }

  return {
    moped: null,
    mopedBlip: null,
    shopBlip: null,
    shopIndex: -1,
    shopPos: { x: 0.0, y: 0.0, z: 0.0 },
    customers,
    pizzaBoxes,
    pizzaGoals: 1,
    customersCreated: 0,
    pizzasDelivered: 0,
    totalDeliveredStat: 0,
    goBackToShop: false,
    pizzaThrownHeld: false,
    outOfPizzasPrompted: false,
    helpPlayed: false,
    speechPlayed: false,
    offMoped: false,
    mopedUpsideDown: false,
    failReason: 0,
  };
}

function isPointInBlockedRect(x: number, y: number): boolean {
  let i = 0;

  for (i = 0; i < PIZZA_BLOCKED_RECTS.length; i++) {
    if (
      x > PIZZA_BLOCKED_RECTS[i].minX &&
      x < PIZZA_BLOCKED_RECTS[i].maxX &&
      y > PIZZA_BLOCKED_RECTS[i].minY &&
      y < PIZZA_BLOCKED_RECTS[i].maxY
    ) {
      return true;
    }
  }
  return false;
}

function checkFailReason(state: PizzaState): boolean {
  if (state.failReason === 1) {
    Text.PrintNow("PIZ1_07", 5000, 1);
    return true;
  }
  if (state.failReason === 2) {
    Text.PrintNow("PIZ1_09", 5000, 1);
    return true;
  }
  if (state.failReason === 3) {
    Text.PrintNow("PIZ1_32", 5000, 1);
    return true;
  }
  return false;
}

function checkPlayerQuit(state: PizzaState): void {
  if (!state.offMoped && Pad.IsButtonPressed(PadId.Pad1, Button.RightShock)) {
    Text.ClearPrints();
    state.failReason = 3;
  }
}

function checkDyingCustomers(state: PizzaState): void {
  let i = 0;
  let slot: CustomerSlot;

  for (i = 0; i < MAX_CUSTOMERS; i++) {
    slot = state.customers[i];
    if (slot.active && slot.ped && Char.IsDead(slot.ped)) {
      state.failReason = 1;
      return;
    }
  }
}

function removeAllCustomerBlips(state: PizzaState): void {
  let i = 0;

  for (i = 0; i < MAX_CUSTOMERS; i++) {
    state.customers[i].blip = removeBlipSafe(state.customers[i].blip);
  }
}

function restoreActiveCustomerBlips(state: PizzaState): void {
  let i = 0;
  let slot: CustomerSlot;

  for (i = 0; i < MAX_CUSTOMERS; i++) {
    slot = state.customers[i];
    if (slot.active && slot.ped && !Char.IsDead(slot.ped)) {
      slot.blip = removeBlipSafe(slot.blip);
      slot.blip = Blip.AddForChar(slot.ped);
    }
  }
}

function checkPlayerOnMoped(state: PizzaState): void {
  let moped: Car | null = state.moped;

  if (!moped || Car.IsDead(moped)) {
    state.failReason = 2;
    return;
  }

  if (moped.isUpsidedown() && moped.isStopped()) {
    state.mopedUpsideDown = true;
  }

  if (!$.player1.isInCar(moped) && !state.offMoped && !state.mopedUpsideDown) {
    Text.PrintNow("PIZ1_11", 5000, 1);
    state.mopedBlip = Blip.AddForCar(moped);
    removeAllCustomerBlips(state);
    state.shopBlip = removeBlipSafe(state.shopBlip);
    state.offMoped = true;
  }

  if ($.player1.isInCar(moped) && state.offMoped) {
    state.mopedBlip = removeBlipSafe(state.mopedBlip);
    if (!state.goBackToShop) {
      restoreActiveCustomerBlips(state);
    } else {
      state.shopBlip = removeBlipSafe(state.shopBlip);
      state.shopBlip = Blip.AddForCoord(state.shopPos.x, state.shopPos.y, -100.0);
    }
    Text.ClearPrints();
    state.offMoped = false;
  }
}

async function findCustomerLocation(state: PizzaState): Promise<Vec3> {
  let playerPos: Vec3 = { x: 0.0, y: 0.0, z: 0.0 };
  let randX = 0.0, randY = 0.0, distPlayer = 0.0, distShop = 0.0;
  let area: PizzaShopArea;
  let node: { nodeX: number; nodeY: number; nodeZ: number };
  let i = 0, tooClose = false;
  let slot: CustomerSlot;

  while (true) {
    await asyncWait(0);
    playerPos = $.player1.getCoordinates();

    if (state.shopIndex >= 0 && state.shopIndex < PIZZA_SHOPS.length) {
      area = PIZZA_SHOPS[state.shopIndex];
      randX = Math.RandomFloatInRange(area.minX, area.maxX);
      randY = Math.RandomFloatInRange(area.minY, area.maxY);
      state.shopPos = { ...area.shop };
    }

    node = Path.GetClosestCharNode(randX, randY, playerPos.z);
    if (node.nodeZ < 8.0 || node.nodeZ > 12.0) {
      continue;
    }
    if (isPointInBlockedRect(node.nodeX, node.nodeY)) {
      continue;
    }

    distPlayer = Math.GetDistanceBetweenCoords2D(playerPos.x, playerPos.y, node.nodeX, node.nodeY);
    if (distPlayer < 120.0) {
      continue;
    }

    distShop = Math.GetDistanceBetweenCoords2D(state.shopPos.x, state.shopPos.y, node.nodeX, node.nodeY);
    if (distShop < 100.0) {
      continue;
    }

    tooClose = false;
    for (i = 0; i < MAX_CUSTOMERS; i++) {
      slot = state.customers[i];
      if (slot.active && slot.ped && !Char.IsDead(slot.ped)) {
        if (slot.ped.locateAnyMeans2D(node.nodeX, node.nodeY, 25.0, 25.0, false)) {
          tooClose = true;
          break;
        }
      }
    }
    if (tooClose) {
      continue;
    }

    return { x: node.nodeX, y: node.nodeY, z: node.nodeZ };
  }
}

function createCustomerInSlot(state: PizzaState, pos: Vec3): void {
  let i = 0;
  let ped: Char;
  let heading = 0.0;

  for (i = 0; i < state.pizzaGoals && i < MAX_CUSTOMERS; i++) {
    if (!state.customers[i].active) {
      ped = Char.CreateRandom(pos.x, pos.y, pos.z);
      heading = Math.RandomFloatInRange(0.0, 359.9);
      ped.setHeading(heading);
      ped.clearThreatSearch();
      ped.setObjWaitOnFoot();
      state.customers[i].ped = ped;
      state.customers[i].blip = Blip.AddForChar(ped);
      state.customers[i].active = true;
      return;
    }
  }
}

function throwPizza(state: PizzaState, side: 1 | -1): void {
  let box: ScriptObject;
  let heading = 0.0, rad = 0.0, vx = 0.0, vy = 0.0;
  let slotIdx = 0;

  if (state.pizzaThrownHeld || !state.moped || $.total_pizzas_thrown <= 0) {
    return;
  }

  box = ScriptObject.CreateNoOffset(pizzabox, 0.0, 0.0, 100.0);
  box.placeRelativeToCar(state.moped, side * 0.7, 0.0, 0.7);
  box.setCollision(true);
  box.setDynamic(true);

  heading = $.player1.getHeading();
  rad = (heading * Math.PI) / 180.0;
  vx = Math.cos(rad) * (12.0 * side);
  vy = Math.sin(rad) * (12.0 * side);
  box.addToVelocity(vx, vy, 5.0);

  slotIdx = MAX_PIZZAS - $.total_pizzas_thrown;
  if (slotIdx >= 0 && slotIdx < MAX_PIZZAS) {
    if (state.pizzaBoxes[slotIdx]) {
      state.pizzaBoxes[slotIdx]!.markAsNoLongerNeeded();
    }
    state.pizzaBoxes[slotIdx] = box;
  }

  $.total_pizzas_thrown--;
  state.pizzaThrownHeld = true;
}

async function releaseThrownPizzasAndSpeak(state: PizzaState): Promise<void> {
  let i = 0, roll = 0;
  let line: ShopSpeechLine;

  for (i = 0; i < MAX_PIZZAS; i++) {
    if (state.pizzaBoxes[i]) {
      state.pizzaBoxes[i]!.markAsNoLongerNeeded();
      state.pizzaBoxes[i] = null;
    }
  }

  if (state.speechPlayed) {
    return;
  }

  roll = Math.RandomIntInRange(1, 20);
  if (roll >= 1 && roll <= PIZZA_SHOP_SPEECH.length) {
    line = PIZZA_SHOP_SPEECH[roll - 1];
    Audio.LoadMissionAudio(1, line.audio as any);
    while (!Audio.HasMissionAudioLoaded(1)) {
      await asyncWait(0);
    }
    Text.PrintNow(line.text, 4000, 1);
    Audio.PlayMissionAudio(1);
    while (!Audio.HasMissionAudioFinished(1)) {
      await asyncWait(0);
    }
    Audio.ClearMissionAudio(1);
    Text.ClearThisPrint(line.text);
  }
  state.speechPlayed = true;
}

async function catchPizzaForCustomer(state: PizzaState, customer: Char): Promise<number> {
  let i = 0;
  let box: ScriptObject | null = null;
  let boxPos: Vec3;

  for (i = 0; i < MAX_PIZZAS; i++) {
    box = state.pizzaBoxes[i];
    if (!box || !ScriptObject.DoesExist(box)) {
      continue;
    }
    if (Char.IsDead(customer)) {
      state.failReason = 1;
      return -1;
    }
    if (customer.locateOnFootObject2D(box, 2.0, 2.0, false)) {
      await asyncWait(20);
      TIMERB = 0;
      while (TIMERB <= 3000) {
        await asyncWait(0);
        if (!Char.IsDead(customer)) {
          if (ScriptObject.DoesExist(box)) {
            boxPos = box.getCoordinates();
            customer.setObjRunToCoord(boxPos.x, boxPos.y);
            if (customer.locateOnFootObject2D(box, 2.0, 2.0, false)) {
              break;
            }
          }
        } else {
          state.failReason = 1;
        }
        checkPlayerOnMoped(state);
        checkPlayerQuit(state);
      }
      return i;
    }
  }

  return -1;
}

async function deliverPizzas(state: PizzaState): Promise<void> {
  let i = 0, caughtBoxIdx = -1;
  let slot: CustomerSlot;
  let circlePressed = false;

  if (state.moped && !Car.IsDead(state.moped) && $.player1.isInCar(state.moped)) {
    circlePressed = Pad.IsButtonPressed(PadId.Pad1, Button.Circle);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.RightShoulder2)) {
      if (circlePressed) {
        throwPizza(state, 1);
      } else {
        state.pizzaThrownHeld = false;
      }
    }
    if (Pad.IsButtonPressed(PadId.Pad1, Button.LeftShoulder2)) {
      if (circlePressed) {
        throwPizza(state, -1);
      } else {
        state.pizzaThrownHeld = false;
      }
    }
  }

  for (i = 0; i < MAX_CUSTOMERS; i++) {
    slot = state.customers[i];
    if (!slot.active || !slot.ped) {
      continue;
    }
    if (Char.IsDead(slot.ped)) {
      state.failReason = 1;
      continue;
    }

    caughtBoxIdx = await catchPizzaForCustomer(state, slot.ped);
    if (caughtBoxIdx >= 0) {
      if (!Char.IsDead(slot.ped)) {
        slot.ped.setWaitState(WaitState.PlayAnimDuck, 500);
      } else {
        state.failReason = 1;
      }
      await asyncWait(500);

      if (state.pizzaBoxes[caughtBoxIdx]) {
        state.pizzaBoxes[caughtBoxIdx]!.delete();
        state.pizzaBoxes[caughtBoxIdx] = null;
      }

      slot.ped.markAsNoLongerNeeded();
      slot.ped = null;
      slot.blip = removeBlipSafe(slot.blip);
      slot.active = false;

      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      Text.PrintNow("PIZ1_34", 5000, 1);
      $.player1.addScore(10);
      state.pizzasDelivered++;
      state.totalDeliveredStat++;
    }
  }

  checkPlayerOnMoped(state);
}

async function runPizzaMission(): Promise<void> {
  let state: PizzaState = createInitialState();
  let i = 0;
  let custPos: Vec3;

  pizzaState = state;
  Text.ClearThisPrint("M_FAIL");
  ONMISSION = 1;
  await asyncWait(0);

  if ($.flag_pizza_mission_passed === 0) {
    Stat.RegisterMissionGiven();
  }

  Text.LoadMissionText("PIZZA");
  $.customer_complaint_time = PIZZA_TIME_LIMIT_MS;
  $.total_pizzas_thrown = MAX_PIZZAS;

  await loadModels(pizzabox);

  $.gen_car6.switch(0);
  $.gen_car4.switch(0);
  $.gen_car2.switch(0);
  $.player1.setCanDoDriveBy(false);

  if ($.player1.isInAnyCar()) {
    state.moped = $.player1.storeCarIsIn();
  } else {
    Text.PrintNow("PIZ1_32", 5000, 1);
    return FAIL("mission_failed");
  }

  Hud.DisplayTimer($.$id.customer_complaint_time, TimerDirection.Down);
  Hud.DisplayCounterWithString($.$id.total_pizzas_thrown, CounterDisplay.Number, "PIZ1_12");

  for (i = 0; i < PIZZA_SHOPS.length; i++) {
    if ($.player1.isInZone(PIZZA_SHOPS[i].zone)) {
      state.shopIndex = i;
      state.shopPos = { ...PIZZA_SHOPS[i].shop };
    }
  }

  Text.Print("PIZ1_01", 7000, 1);
  Text.Print("PIZ1_05", 7000, 1);
  TIMERA = 0;

  while (true) {
    await asyncWait(0);

    if (state.pizzaGoals === 1 && !state.helpPlayed && TIMERA > 13999) {
      Text.PrintHelp("PIZ1_06");
      state.helpPlayed = true;
    }

    if (state.moped && !Car.IsDead(state.moped) && $.player1.isInCar(state.moped)) {
      if ($.player1.locateStoppedInCar3D(state.shopPos.x, state.shopPos.y, state.shopPos.z, 3.0, 3.0, 3.0, false)) {
        if (TIMERA > 14000 && $.total_pizzas_thrown > 0) {
          Text.ClearPrints();
          $.total_pizzas_thrown = MAX_PIZZAS;
          await releaseThrownPizzasAndSpeak(state);
          state.outOfPizzasPrompted = false;
          TIMERA = 0;
        }
      }
    }

    if ($.customer_complaint_time === 0) {
      Text.PrintNow("PIZ1_08", 5000, 1);
      return FAIL("mission_failed");
    }

    while (state.customersCreated < state.pizzaGoals) {
      await asyncWait(0);
      custPos = await findCustomerLocation(state);
      createCustomerInSlot(state, custPos);
      state.customersCreated++;
      if (checkFailReason(state)) {
        return FAIL("mission_failed");
      }
      checkPlayerOnMoped(state);
      checkPlayerQuit(state);
      checkDyingCustomers(state);
    }

    if (checkFailReason(state)) {
      return FAIL("mission_failed");
    }
    checkPlayerOnMoped(state);
    checkPlayerQuit(state);
    checkDyingCustomers(state);

    if (!state.goBackToShop) {
      if (state.pizzasDelivered === state.pizzaGoals) {
        if (!state.offMoped) {
          Text.PrintNow("PIZ1_33", 7000, 1);
          state.shopBlip = removeBlipSafe(state.shopBlip);
          state.shopBlip = Blip.AddForCoord(state.shopPos.x, state.shopPos.y, -100.0);
          state.goBackToShop = true;
        }
      } else if ($.total_pizzas_thrown > 0) {
        await deliverPizzas(state);
      } else {
        await deliverPizzas(state);
        if (!state.outOfPizzasPrompted) {
          Text.PrintNow("PIZ1_02", 5000, 1);
          state.outOfPizzasPrompted = true;
        }
        removeAllCustomerBlips(state);
        state.shopBlip = removeBlipSafe(state.shopBlip);
        if (!state.offMoped) {
          state.shopBlip = Blip.AddForCoord(state.shopPos.x, state.shopPos.y, -100.0);
          if ($.player1.locateStoppedInCar3D(state.shopPos.x, state.shopPos.y, state.shopPos.z, 5.0, 5.0, 5.0, true)) {
            restoreActiveCustomerBlips(state);
            state.shopBlip = removeBlipSafe(state.shopBlip);
            state.speechPlayed = false;
            $.total_pizzas_thrown = MAX_PIZZAS;
            await releaseThrownPizzasAndSpeak(state);
            state.outOfPizzasPrompted = false;
          }
        }
      }
    } else if ($.player1.locateStoppedInCar3D(state.shopPos.x, state.shopPos.y, state.shopPos.z, 5.0, 5.0, 5.0, true)) {
      if (state.pizzaGoals === MAX_CUSTOMERS) {
        if ($.flag_pizza_mission_passed === 0) {
          Text.ClearPrints();
          $.player1.clearWantedLevel();
          Text.PrintWithNumberBig("M_PASS", 5000, 5000, 1);
          Audio.PlayMissionPassedTune(1);
          $.player1.addScore(5000);
          $.gen_car5.switch(101);
          Stat.RegisterOddjobMissionPassed();
          Text.PrintNow("PIZ_WON", 5000, 1);
          Stat.PlayerMadeProgress(1);
          $.player1.increaseMaxHealth(50);
          $.flag_pizza_mission_passed = 1;
          return;
        }
        state.pizzaGoals = 9;
      } else {
        state.shopBlip = removeBlipSafe(state.shopBlip);
        $.customer_complaint_time = PIZZA_TIME_LIMIT_MS;
        state.speechPlayed = false;
        $.total_pizzas_thrown = MAX_PIZZAS;
        await releaseThrownPizzasAndSpeak(state);
        state.outOfPizzasPrompted = false;
        state.customersCreated = 0;
        state.pizzaGoals++;
        state.pizzasDelivered = 0;
        state.goBackToShop = false;
      }
    } else if ($.total_pizzas_thrown > 0) {
      await deliverPizzas(state);
    }
  }
}

async function cleanupPizza(): Promise<void> {
  let i = 0;

  ONMISSION = 0;
  $.player1.setControl(true);
  releaseModels(FAGGIO, pizzabox);
  $.gen_car6.switch(101);
  $.gen_car4.switch(101);
  $.gen_car2.switch(101);

  if (pizzaState) {
    Stat.AddPizzasDelivered(pizzaState.totalDeliveredStat);
    removeAllCustomerBlips(pizzaState);
    for (i = 0; i < MAX_CUSTOMERS; i++) {
      if (pizzaState.customers[i].ped) {
        pizzaState.customers[i].ped!.markAsNoLongerNeeded();
        pizzaState.customers[i].ped = null;
      }
    }
    for (i = 0; i < MAX_PIZZAS; i++) {
      if (pizzaState.pizzaBoxes[i]) {
        pizzaState.pizzaBoxes[i]!.markAsNoLongerNeeded();
        pizzaState.pizzaBoxes[i] = null;
      }
    }
    pizzaState.shopBlip = removeBlipSafe(pizzaState.shopBlip);
    pizzaState.mopedBlip = removeBlipSafe(pizzaState.mopedBlip);
    pizzaState = null;
  }

  $.player1.setCanDoDriveBy(true);
  Hud.ClearCounter($.$id.total_pizzas_thrown);
  Hud.ClearTimer($.$id.customer_complaint_time);
  $.flag_pizza_trigger = 1;
  $.timer_mobile_start = Clock.GetGameTimer();
  Mission.Finish();
}

export default async function () {
  try {
    await runPizzaMission();
  } catch (e) {
    if ((e as any)?.message !== "mission_failed") {
      log("[!] Mission runtime error in side/pizza.ts: " + (e instanceof Error ? e.message + "\n" + (e.stack || "") : e));
    }
    Text.PrintBig("M_FAIL", 5000, 1);
  } finally {
    await cleanupPizza();
  }
}
