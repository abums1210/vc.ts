import { PedType, PickupType, WeaponType } from "../../../.config/vc.enums.mts";
import { type Vec3, loadModels, releaseModels, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

interface RampageDef {
  id: number;
  flagKey: keyof typeof $;
  pickupKey: keyof typeof $;
  kills: number;
  weaponModel: number;
  weaponType: WeaponType;
  pos: Vec3;
}

interface GangTargetSet {
  pedType: PedType;
  model1: number;
  model2: number;
  model3: number;
  model4: number;
}

const ZONE_GANG_TARGETS: Array<{ zone: string; gang: GangTargetSet }> = [
  { zone: "STREET5", gang: { pedType: PedType.Gang3, model1: SGa, model2: SGb, model3: HNa, model4: HNb } },
  { zone: "BIKAREA", gang: { pedType: PedType.Gang6, model1: BKa, model2: BKb, model3: CBa, model4: CBb } },
  { zone: "GANG2", gang: { pedType: PedType.Gang2, model1: HNa, model2: HNb, model3: CBa, model4: CBb } },
  { zone: "GHETTO1", gang: { pedType: PedType.Gang2, model1: HNa, model2: HNb, model3: CBa, model4: CBb } },
  { zone: "GHETTO2", gang: { pedType: PedType.Gang1, model1: CBa, model2: CBb, model3: HNa, model4: HNb } },
];

const RAMPAGES: RampageDef[] = [
  { id: 1, flagKey: "rampage_01_flag", pickupKey: "rampage_01", kills: 30, weaponModel: MOLOTOV, weaponType: WeaponType.Molotov, pos: vec3(218.22, -1613.76, 11.06) },
  { id: 2, flagKey: "rampage_02_flag", pickupKey: "rampage_02", kills: 12, weaponModel: ROCKETLA, weaponType: WeaponType.RocketLauncher, pos: vec3(-1435.29, -833.645, 30.05989) },
  { id: 3, flagKey: "rampage_03_flag", pickupKey: "rampage_03", kills: 35, weaponModel: UZI, weaponType: WeaponType.UziDriveby, pos: vec3(234.86, 34.22, 9.98) },
  { id: 4, flagKey: "rampage_04_flag", pickupKey: "rampage_04", kills: 35, weaponModel: M4, weaponType: WeaponType.M4, pos: vec3(479.69, 1110.18, 17.33) },
  { id: 5, flagKey: "rampage_05_flag", pickupKey: "rampage_05", kills: 30, weaponModel: ROCKETLA, weaponType: WeaponType.RocketLauncher, pos: vec3(370.63, 1125.86, 26.5) },
  { id: 6, flagKey: "rampage_06_flag", pickupKey: "rampage_06", kills: 25, weaponModel: MP5LNG, weaponType: WeaponType.Mp5, pos: vec3(144.449, -545.234, 14.751) },
  { id: 7, flagKey: "rampage_07_flag", pickupKey: "rampage_07", kills: 30, weaponModel: FLAME, weaponType: WeaponType.Flamethrower, pos: vec3(-1100.625, 1453.43, 8.73) },
  { id: 8, flagKey: "rampage_08_flag", pickupKey: "rampage_08", kills: 35, weaponModel: UZI, weaponType: WeaponType.UziDriveby, pos: vec3(-908.317, 744.149, 11.092) },
  { id: 9, flagKey: "rampage_09_flag", pickupKey: "rampage_09", kills: 40, weaponModel: MOLOTOV, weaponType: WeaponType.Molotov, pos: vec3(-508.768, 1149.203, 18.172) },
  { id: 10, flagKey: "rampage_10_flag", pickupKey: "rampage_10", kills: 30, weaponModel: M60, weaponType: WeaponType.M60, pos: vec3(-789.41, 592.56, 11.10) },
  { id: 11, flagKey: "rampage_11_flag", pickupKey: "rampage_11", kills: 30, weaponModel: TEC9, weaponType: WeaponType.Tec9, pos: vec3(-1011.37, -170.64, 10.99) },
  { id: 12, flagKey: "rampage_12_flag", pickupKey: "rampage_12", kills: 20, weaponModel: CHNSAW, weaponType: WeaponType.Chainsaw, pos: vec3(68.702, -1119.231, 10.458) },
  { id: 13, flagKey: "rampage_13_flag", pickupKey: "rampage_13", kills: 25, weaponModel: LASER, weaponType: WeaponType.Laserscope, pos: vec3(85.623, -1259.86, 17.092) },
  { id: 14, flagKey: "rampage_14_flag", pickupKey: "rampage_14", kills: 35, weaponModel: -1, weaponType: WeaponType.RunOverByCar, pos: vec3(-679.66, -419.712, 10.469) },
  { id: 15, flagKey: "rampage_15_flag", pickupKey: "rampage_15", kills: 20, weaponModel: RUGER, weaponType: WeaponType.Ruger, pos: vec3(-1176.341, -702.975, 22.662) },
  { id: 16, flagKey: "rampage_16_flag", pickupKey: "rampage_16", kills: 15, weaponModel: ROCKETLA, weaponType: WeaponType.RocketLauncher, pos: vec3(-626.642, -1354.85, 16.373) },
  { id: 17, flagKey: "rampage_17_flag", pickupKey: "rampage_17", kills: 15, weaponModel: MINIGUN, weaponType: WeaponType.Minigun, pos: vec3(-1519.33, -292.236, 14.86) },
  { id: 18, flagKey: "rampage_18_flag", pickupKey: "rampage_18", kills: 35, weaponModel: GRENADE, weaponType: WeaponType.Grenade, pos: vec3(-956.113, -1206.33, 14.86) },
  { id: 19, flagKey: "rampage_19_flag", pickupKey: "rampage_19", kills: 20, weaponModel: 7, weaponType: WeaponType.Sniper, pos: vec3(-890.184, -489.655, 36.20) },
  { id: 20, flagKey: "rampage_20_flag", pickupKey: "rampage_20", kills: 10, weaponModel: KATANA, weaponType: WeaponType.Katana, pos: vec3(3.426, -1147.00, 10.45) },
  { id: 21, flagKey: "rampage_21_flag", pickupKey: "rampage_21", kills: 30, weaponModel: -1, weaponType: WeaponType.RunOverByCar, pos: vec3(468.656, -1608.79, 11.03) },
  { id: 22, flagKey: "rampage_22_flag", pickupKey: "rampage_22", kills: 25, weaponModel: PYTHON, weaponType: WeaponType.Python, pos: vec3(587.795, 1206.26, 15.64) },
  { id: 23, flagKey: "rampage_23_flag", pickupKey: "rampage_23", kills: 30, weaponModel: UZI, weaponType: WeaponType.UziDriveby, pos: vec3(300.673, 1324.88, 22.919) },
  { id: 24, flagKey: "rampage_24_flag", pickupKey: "rampage_24", kills: 20, weaponModel: CHNSAW, weaponType: WeaponType.Chainsaw, pos: vec3(217.247, 261.372, 8.710) },
  { id: 25, flagKey: "rampage_25_flag", pickupKey: "rampage_25", kills: 10, weaponModel: ROCKETLA, weaponType: WeaponType.RocketLauncher, pos: vec3(-366.44, -1742.10, 11.426) },
  { id: 26, flagKey: "rampage_26_flag", pickupKey: "rampage_26", kills: 30, weaponModel: MINIGUN, weaponType: WeaponType.Minigun, pos: vec3(-448.796, 1249.27, 11.75) },
  { id: 27, flagKey: "rampage_27_flag", pickupKey: "rampage_27", kills: 25, weaponModel: PYTHON, weaponType: WeaponType.Python, pos: vec3(-674.22, 1162.70, 28.15) },
  { id: 28, flagKey: "rampage_28_flag", pickupKey: "rampage_28", kills: 25, weaponModel: CHROMEGUN, weaponType: WeaponType.Shotgun, pos: vec3(-1143.48, -410.87, 10.95) },
  { id: 29, flagKey: "rampage_29_flag", pickupKey: "rampage_29", kills: 10, weaponModel: LASER, weaponType: WeaponType.Laserscope, pos: vec3(624.26, -230.158, 23.915) },
  { id: 30, flagKey: "rampage_30_flag", pickupKey: "rampage_30", kills: 25, weaponModel: CHROMEGUN, weaponType: WeaponType.Shotgun, pos: vec3(-34.130, -948.707, 21.772) },
  { id: 31, flagKey: "rampage_31_flag", pickupKey: "rampage_31", kills: 30, weaponModel: SHOTGSPA, weaponType: WeaponType.Spas12, pos: vec3(593.315, -352.826, 13.711) },
  { id: 32, flagKey: "rampage_32_flag", pickupKey: "rampage_32", kills: 35, weaponModel: SHOTGSPA, weaponType: WeaponType.Spas12, pos: vec3(-1234.830, -90.378, 11.43) },
  { id: 33, flagKey: "rampage_33_flag", pickupKey: "rampage_33", kills: 25, weaponModel: SHOTGSPA, weaponType: WeaponType.Spas12, pos: vec3(-1483.470, -881.677, 14.87) },
  { id: 34, flagKey: "rampage_34_flag", pickupKey: "rampage_34", kills: 25, weaponModel: M4, weaponType: WeaponType.M4, pos: vec3(-194.701, -1085.067, 15.66) },
  { id: 35, flagKey: "rampage_35_flag", pickupKey: "rampage_35", kills: 10, weaponModel: KATANA, weaponType: WeaponType.Katana, pos: vec3(-983.373, -353.997, 13.84) },
];

function applyGangTargetSet(gang: GangTargetSet): void {
  $.rampage_pedtype = gang.pedType;
  $.rampage_pedmodel_1 = gang.model1;
  $.rampage_pedmodel_2 = gang.model2;
  $.rampage_pedmodel_3 = gang.model3;
  $.rampage_pedmodel_4 = gang.model4;
}

function selectRampageTargets(): void {
  let i: number;

  if ($.rampage_model_selection === 4) {
    applyGangTargetSet({ pedType: PedType.Gang1, model1: CBa, model2: CBb, model3: HNa, model4: HNb });
    ++$.rampage_model_selection;
  }
  if ($.rampage_model_selection === 3) {
    applyGangTargetSet({ pedType: PedType.Gang2, model1: HNa, model2: HNb, model3: CBa, model4: CBb });
    ++$.rampage_model_selection;
  }
  if ($.rampage_model_selection === 2) {
    applyGangTargetSet({ pedType: PedType.Gang6, model1: BKa, model2: BKb, model3: CBa, model4: CBb });
    ++$.rampage_model_selection;
  }
  if ($.rampage_model_selection === 1) {
    applyGangTargetSet({ pedType: PedType.Gang4, model1: CLa, model2: CLb, model3: HNa, model4: HNb });
    ++$.rampage_model_selection;
  }
  if ($.rampage_model_selection === 0) {
    applyGangTargetSet({ pedType: PedType.Gang3, model1: SGa, model2: SGb, model3: HNa, model4: HNb });
    ++$.rampage_model_selection;
  }

  if ($.player1.isPlaying()) {
    for (i = 0; i < ZONE_GANG_TARGETS.length; i++) {
      if ($.player1.isInInfoZone(ZONE_GANG_TARGETS[i].zone)) {
        applyGangTargetSet(ZONE_GANG_TARGETS[i].gang);
      }
    }
  }
}

function startKillFrenzyForDef(def: RampageDef): void {
  let msgKey: string;

  if (def.id === 19) {
    KillFrenzy.Start(
      "PAGE_00", def.weaponType, 120000, def.kills,
      $.rampage_pedmodel_1, $.rampage_pedmodel_2, $.rampage_pedmodel_3, $.rampage_pedmodel_4,
      false
    );
    Text.PrintWithNumberBig("PAGE_05", def.kills, 6000, 6);
    return;
  }

  if (def.id === 2 || def.id === 16 || def.id === 17 || def.id === 25) {
    KillFrenzy.Start("PAGE_00", def.weaponType, 120000, def.kills, -2, -1, -1, -1, false);
    Text.PrintWithNumberBig("PAGE_02", def.kills, 6000, 6);
    return;
  }

  KillFrenzy.Start(
    "PAGE_00", def.weaponType, 120000, def.kills,
    $.rampage_pedmodel_1, $.rampage_pedmodel_2, -1, -1,
    false
  );
  if (def.weaponType === WeaponType.UziDriveby) {
    msgKey = "PAGE_03";
  } else if (def.weaponType === WeaponType.RunOverByCar) {
    msgKey = "PAGE_04";
  } else {
    msgKey = "PAGE_01";
  }
  Text.PrintWithNumberBig(msgKey, def.kills, 6000, 6);
}

async function runRampageSlot(def: RampageDef): Promise<void> {
  const store: Record<string, any> = $;
  let pickup: Pickup;

  pickup = store[def.pickupKey];
  if (!pickup.hasBeenCollected()) return;

  await asyncWait(0);
  if ($.flag_cell_nation === 1) {
    store[def.pickupKey] = Pickup.Create(killfrenzy, PickupType.Once, def.pos.x, def.pos.y, def.pos.z);
    return;
  }

  ONMISSION = 1;
  $.rampage_weapon_model = def.weaponModel;
  $.rampage_weapontype = def.weaponType;
  $.rampage_kills = def.kills;

  if (def.weaponModel !== -1) {
    await loadModels(def.weaponModel);
  }
  if (def.weaponModel === MINIGUN) {
    await loadModels(MINIGUN2);
  }

  selectRampageTargets();
  startKillFrenzyForDef(def);

  Streaming.RequestModel($.rampage_pedmodel_1);
  Streaming.RequestModel($.rampage_pedmodel_2);
  World.ForceRandomPedType($.rampage_pedtype);
  Text.PrintBig("RAMPAGE", 5000, 5);

  $.frenzy_status = KillFrenzy.ReadStatus();
  while ($.frenzy_status === 1) {
    await asyncWait(0);
    $.frenzy_status = KillFrenzy.ReadStatus();
  }

  if ($.frenzy_status === 2) {
    store[def.flagKey] = 1;
    ++$.total_rampages_passed;
    $.rampage_reward = $.total_rampages_passed * 50;
    if ($.player1.isPlaying()) {
      $.player1.clearWantedLevel();
    }
    if ($.total_rampages_passed < 35) {
      if ($.player1.isPlaying()) {
        $.player1.addScore($.rampage_reward);
      }
      Text.PrintBig("RAMP_P", 5000, 5);
      Text.PrintWithNumberBig("REWARD", $.rampage_reward, 6000, 6);
    } else {
      if ($.player1.isPlaying()) {
        $.player1.addScore(1000);
      }
      Text.PrintBig("RAMP_A", 5000, 5);
      Text.PrintWithNumberBig("REWARD", 1000, 6000, 6);
    }
  } else if ($.frenzy_status === 3) {
    Text.PrintBig("RAMP_F", 5000, 5);
    pickup.remove();
    store[def.pickupKey] = Pickup.Create(killfrenzy, PickupType.Once, def.pos.x, def.pos.y, def.pos.z);
  }

  World.ForceRandomPedType(-1);
  releaseModels($.rampage_pedmodel_1, $.rampage_pedmodel_2, def.weaponModel, MINIGUN2);
  ONMISSION = 0;
}

/** Initialize and poll all 35 Kill Frenzy (Rampage) pickups. */
export async function startRampage(): Promise<void> {
  const store: Record<string, any> = $;
  let i: number, baseIdx: number, def: RampageDef;

  $.rampage_reward = 50;
  $.frenzy_status = 0;
  $.total_rampages_passed = 0;

  for (i = 0; i < RAMPAGES.length; i++) {
    def = RAMPAGES[i];
    store[def.flagKey] = 0;
    store[def.pickupKey] = Pickup.Create(killfrenzy, PickupType.Once, def.pos.x, def.pos.y, def.pos.z);
  }

  Stat.SetTotalNumberOfKillFrenzies(35);

  while ($.total_rampages_passed < 35) {
    await asyncWait(0);

    ++$.rampage_frame_counter;
    if ($.rampage_frame_counter > 17) {
      $.rampage_frame_counter = 0;
    }

    baseIdx = $.rampage_frame_counter * 2;
    for (i = baseIdx; i < baseIdx + 2 && i < RAMPAGES.length; i++) {
      def = RAMPAGES[i];
      if (store[def.flagKey] === 0) {
        await runRampageSlot(def);
      }
    }
  }

  Stat.PlayerMadeProgress(1);
  Mission.Finish();
}
