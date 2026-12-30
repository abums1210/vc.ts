import { GarageType, SwitchType, TextStyle } from '../../../.config/vc.enums.mts';
import { $ } from '../../utils';
import {
  type Transform,
  type Vec3,
  createObjectAt,
  fadeIn,
  fadeOut,
  loadModels,
  locatePlayerAnyMeans,
  releaseModels,
  setFixedCamera,
  spawnVehicle,
  transform,
  vec3,
} from '../../core/index.mts';

interface ImportListDef {
  nextGarageType?: GarageType;
  signModel?: number;
  prizeModel: number;
  prizePos: Transform;
  prizeCarVar: keyof typeof $;
  prizeCreatedVar: keyof typeof $;
  prizeGenVar: keyof typeof $;
  genCreatedVar: keyof typeof $;
  cam1Pos: Vec3;
  cam1Look: Vec3;
  cam2Pos: Vec3;
  cam2Look: Vec3;
  isFirstList?: boolean;
}

const WHITEBOARD_SIGN_POS: Vec3 = vec3(-981.754, -841.278, 8.586);
const WHITEBOARD_STRIKE_X = -981.519;
const WHITEBOARD_STRIKE_Y = -841.222;
const WHITEBOARD_STRIKE_ZS: number[] = [8.378, 8.216, 8.062, 7.901, 7.74, 7.585];
const SLOT_VARS: (keyof typeof $)[] = [
  'whiteboard_slot1',
  'whiteboard_slot2',
  'whiteboard_slot3',
  'whiteboard_slot4',
  'whiteboard_slot5',
  'whiteboard_slot6',
];
const STRIKE_VARS: (keyof typeof $)[] = [
  'score_off_1',
  'score_off_2',
  'score_off_3',
  'score_off_4',
  'score_off_5',
  'score_off_6',
];

const IMPORT_LISTS: ImportListDef[] = [
  {
    nextGarageType: GarageType.CollectCars2,
    signModel: lh_imp_exp02,
    prizeModel: deluxo,
    prizePos: transform(-1022.3, -868.2, 12.0, 175.0),
    prizeCarVar: 'deluxo_prize_car',
    prizeCreatedVar: 'deluxo_car_been_created',
    prizeGenVar: 'deluxo_prize_car_gen',
    genCreatedVar: 'import_car_generator1_created',
    cam1Pos: vec3(-1028.692, -871.013, 13.541),
    cam1Look: vec3(-1027.755, -870.693, 13.398),
    cam2Pos: vec3(-1018.839, -864.582, 13.748),
    cam2Look: vec3(-1019.562, -865.229, 13.506),
    isFirstList: true,
  },
  {
    nextGarageType: GarageType.CollectCars3,
    signModel: lh_imp_exp03,
    prizeModel: sabretur,
    prizePos: transform(-1014.1, -869.4, 12.0, 188.0),
    prizeCarVar: 'sabretur_prize_car',
    prizeCreatedVar: 'sabretur_car_been_created',
    prizeGenVar: 'sabretur_prize_car_gen',
    genCreatedVar: 'import_car_generator2_created',
    cam1Pos: vec3(-1012.101, -875.321, 13.952),
    cam1Look: vec3(-1012.449, -874.397, 13.795),
    cam2Pos: vec3(-1017.595, -865.969, 14.074),
    cam2Look: vec3(-1016.831, -866.517, 13.734),
  },
  {
    nextGarageType: GarageType.CollectCars4,
    signModel: lh_imp_exp04,
    prizeModel: sandking,
    prizePos: transform(-1014.3, -868.8, 17.7, 195.0),
    prizeCarVar: 'sandking_prize_car',
    prizeCreatedVar: 'sandking_car_been_created',
    prizeGenVar: 'sandking_prize_car_gen',
    genCreatedVar: 'import_car_generator3_created',
    cam1Pos: vec3(-1008.656, -872.307, 19.548),
    cam1Look: vec3(-1009.532, -871.888, 19.307),
    cam2Pos: vec3(-1018.791, -872.077, 20.442),
    cam2Look: vec3(-1018.04, -871.539, 20.058),
  },
  {
    prizeModel: hotring,
    prizePos: transform(-1023.2, -868.1, 17.0, 172.0),
    prizeCarVar: 'hotring_prize_car',
    prizeCreatedVar: 'hotring_car_been_created',
    prizeGenVar: 'hotring_prize_car_gen',
    genCreatedVar: 'import_car_generator4_created',
    cam1Pos: vec3(-1027.585, -872.634, 19.244),
    cam1Look: vec3(-1026.903, -871.942, 19.008),
    cam2Pos: vec3(-1018.721, -869.948, 18.844),
    cam2Look: vec3(-1019.624, -869.584, 18.612),
  },
];

function checkImportSlotsFilled(): void {
  let i: number;
  for (i = 0; i < 6; i++) {
    if ($.collect_all_cars1.hasSlotBeenFilled(i + 1) && $[SLOT_VARS[i]] == 0) {
      $.whiteboard_garage_slots_filled++;
      $[STRIKE_VARS[i]] = createObjectAt(
        lh_strikethrough,
        vec3(WHITEBOARD_STRIKE_X, WHITEBOARD_STRIKE_Y, WHITEBOARD_STRIKE_ZS[i]),
        true
      ) as any;
      $[SLOT_VARS[i]] = 1 as any;
    }
  }
}

function resetImportSlotVars(): void {
  let i: number;
  for (i = 0; i < 6; i++) {
    $[SLOT_VARS[i]] = 0 as any;
  }
  $.whiteboard_garage_slots_filled = 0;
  $.changed_whiteboard_garage = 0;
}

function deleteImportSigns(): void {
  let i: number;
  for (i = 0; i < 6; i++) {
    ($[STRIKE_VARS[i]] as ScriptObject).delete();
  }
  $.import_export_sign1.delete();
}

async function runPrizeCarGenerator(def: ImportListDef): Promise<void> {
  let car: Car;
  while (true) {
    await asyncWait(1000);
    if (
      $[def.genCreatedVar] == 0 &&
      $[def.prizeCreatedVar] == 1 &&
      $.player1.isPlaying() &&
      !locatePlayerAnyMeans($.player1, vec3(-1023.0, -860.4, 15.0), vec3(100.0, 100.0, 40.0))
    ) {
      car = $[def.prizeCarVar] as Car;
      if (!Car.IsDead(car)) {
        car.markAsNoLongerNeeded();
      }
      releaseModels(def.prizeModel);
      ($[def.prizeGenVar] as CarGenerator).switch(101);
      $[def.genCreatedVar] = 1 as any;
      return;
    }
  }
}

async function runImportList(listIndex: number): Promise<void> {
  let def: ImportListDef;
  def = IMPORT_LISTS[listIndex];

  while (true) {
    await asyncWait(500);
    if (!$.player1.isPlaying() || !$.player1.isInZone('HAVANA')) {
      continue;
    }

    if ($.whiteboard_garage_slots_filled != 6) {
      checkImportSlotsFilled();
      continue;
    }

    if ($.changed_whiteboard_garage != 0) {
      continue;
    }

    if (def.nextGarageType !== undefined && def.signModel !== undefined) {
      deleteImportSigns();
      $.collect_all_cars1.changeType(def.nextGarageType);
      $.import_export_sign1 = createObjectAt(def.signModel, WHITEBOARD_SIGN_POS, true);
    }

    if (def.isFirstList) {
      ++$.counter_60_percent;
      $.showroom_asset_acquired = 1;
    } else {
      $.showroom_revenue += 2500;
      $.showroom_cash_pickup.remove();
    }
    $.showroom_cash_pickup = Pickup.CreateProtection($.carbuyx, $.carbuyy, $.carbuyz, $.showroom_revenue, $.showroom_revenue);

    Stat.RegisterMissionGiven();
    Stat.RegisterOddjobMissionPassed();
    $.changed_whiteboard_garage = 1;
    await asyncWait(1000);

    if ($.player1.isPlaying()) {
      $.player1.setControl(false);
      await fadeOut(500);
      Hud.SwitchWidescreen(true);
      await loadModels(def.prizeModel);
      $[def.prizeCarVar] = spawnVehicle(def.prizeModel, def.prizePos) as any;
      $[def.prizeCreatedVar] = 1 as any;

      Streaming.LoadScene(def.cam1Look.x, def.cam1Look.y, def.cam1Look.z);
      setFixedCamera(def.cam1Pos, def.cam1Look, SwitchType.JumpCut);
      await fadeIn(500);
      await asyncWait(4000);

      Streaming.LoadScene(def.cam2Look.x, def.cam2Look.y, def.cam2Look.z);
      setFixedCamera(def.cam2Pos, def.cam2Look, SwitchType.JumpCut);
      await asyncWait(4000);

      if (def.isFirstList) {
        await fadeOut(500);
        Streaming.LoadScene(-1033.841, -904.032, 17.364);
        setFixedCamera(vec3(-1034.135, -904.978, 17.5), vec3(-1033.841, -904.032, 17.364), SwitchType.JumpCut);
        await fadeIn(500);
        Audio.PlayMissionPassedTune(1);
        Text.PrintBig('CAR_AS1', 5000, TextStyle.BlueMiddleSmaller);
        await asyncWait(5000);
        Streaming.LoadScene(-1008.388, -873.565, 13.218);
        setFixedCamera(vec3(-1007.333, -874.26, 13.824), vec3(-1007.34, -873.279, 13.63), SwitchType.JumpCut);
        Text.PrintWithNumberNow('CAR_AS2', $.showroom_revenue, 6000, 1);
        await asyncWait(6000);
        await fadeOut(500);
        Camera.DoFade(500, 1);
        if ($.player1.isPlaying()) {
          $.player1.setControl(true);
          Hud.SwitchWidescreen(false);
          Camera.RestoreJumpcut();
        }
      } else if ($.player1.isPlaying()) {
        $.player1.setControl(true);
        Hud.SwitchWidescreen(false);
        Camera.RestoreJumpcut();
        Text.PrintWithNumberNow('CAR_AS2', $.showroom_revenue, 6000, 1);
      }
    }

    if (listIndex < IMPORT_LISTS.length - 1) {
      resetImportSlotVars();
    }
    Stat.PlayerMadeProgress(1);
    void runPrizeCarGenerator(def);
    if (listIndex + 1 < IMPORT_LISTS.length) {
      void runImportList(listIndex + 1);
    }
    return;
  }
}

export async function startImport(): Promise<void> {
  let i: number, stage: number;
  while ($._flag_bought_carshowroom == 0) {
    await asyncWait(1000);
  }

  stage = $.changed_whiteboard_garage;
  for (i = 0; i < stage && i < IMPORT_LISTS.length; i++) {
    void runPrizeCarGenerator(IMPORT_LISTS[i]);
  }
  if (stage < IMPORT_LISTS.length) {
    void runImportList(stage);
  }
}

export async function import_(): Promise<void> {
  $.whiteboard_garage_slots_filled = 0;
  $.changed_whiteboard_garage = 0;
  $.deluxo_car_been_created = 0;
  $.sabretur_car_been_created = 0;
  $.sandking_car_been_created = 0;
  $.hotring_car_been_created = 0;
}
