import {
  CarMission,
  DrivingMode,
  PedStat,
  PedType,
  ScriptSound,
  TextStyle,
} from '../../../.config/vc.enums.mts';
import {
  clearMissionAudio,
  loadMissionAudio,
  loadModels,
  releaseModels,
  runMission,
  type Transform,
  type Vec3,
  waitSkippable,
} from '../../core/index.mts';
import { $ } from '../../utils';

interface RivalCabState {
  car: Car;
  driver: Char;
  blip: Blip;
  dead: boolean;
  aggro: boolean;
  entered: boolean;
}

const DROPOFF: Transform = { x: -1020.8, y: 191.1, z: 10.5, heading: 350.0 };

const RIVAL_CAB_SPAWNS: Vec3[] = [
  { x: -893.3, y: -653.1, z: -100.0 },
  { x: -978.7, y: -606.3, z: -100.0 },
  { x: -1059.0, y: -334.8, z: -100.0 },
];

/** Play the 3-part skippable radio dispatch intro for Taxi War 2. */
async function playRadioIntro(): Promise<void> {
  let skipped: boolean;

  await Promise.all([
    loadMissionAudio(1, 'TAX2_1'),
    loadMissionAudio(2, 'TAX2_2'),
  ]);

  Audio.PlayMissionAudio(1);
  Text.PrintNow('TAX2_1', 4000, TextStyle.Middle);
  await asyncWait(500);
  skipped = await waitSkippable(4000);
  if (!skipped) {
    Audio.PlayMissionAudio(2);
    Text.PrintNow('TAX2_2', 4000, TextStyle.Middle);
    skipped = await waitSkippable(4000);
  }
  if (!skipped) {
    await loadMissionAudio(1, 'TAX2_3');
    Audio.PlayMissionAudio(1);
    Text.PrintNow('TAX2_3', 6000, TextStyle.Middle);
    await waitSkippable(6000);
  }

  $.player1.setControl(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  clearMissionAudio(1, 2);
}

/** Update a rival cab's destruction, aggro, and player-entry flags. */
function updateRivalCab(cab: RivalCabState): void {
  if (Car.IsDead(cab.car)) {
    if (!cab.dead) {
      cab.blip.remove();
      cab.dead = true;
      $.counter_taxiwar++;
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
    }
    return;
  }

  if (
    !cab.car.isHealthGreater(999) &&
    !Char.IsDead(cab.driver) &&
    cab.driver.isInCar(cab.car) &&
    !cab.aggro
  ) {
    cab.car.setCruiseSpeed(35.0);
    cab.car.setDrivingStyle(DrivingMode.AvoidCars);
    cab.car.setMission(CarMission.RamPlayerFaraway);
    cab.car.setOnlyDamagedByPlayer(false);
    cab.aggro = true;
  }

  if ($.player1.isInCar(cab.car) && !cab.entered) {
    cab.car.setOnlyDamagedByPlayer(false);
    cab.entered = true;
  }
}

async function body(): Promise<void> {
  let cabs: RivalCabState[], i: number, pos: Vec3, car: Car, driver: Char, blip: Blip;

  $.counter_taxiwar = 0;
  $.dead_taxicab1 = 0;
  $.dead_taxicab2 = 0;
  $.dead_taxicab3 = 0;
  $.cab1_obj_set = 0;
  $.cab2_obj_set = 0;
  $.cab3_obj_set = 0;
  $.in_taxi1 = 0;
  $.in_taxi2 = 0;
  $.in_taxi3 = 0;

  await playRadioIntro();
  await loadModels(TAXI, WMOCA, uzi, KAUFMAN);

  $.player1.ensureHasDriveByWeapon(300);
  $.player1.setCanDoDriveBy(true);

  cabs = [];
  for (i = 0; i < RIVAL_CAB_SPAWNS.length; i++) {
    pos = RIVAL_CAB_SPAWNS[i];
    car = Car.Create(TAXI, pos.x, pos.y, pos.z);
    driver = Char.CreateInsideCar(car, PedType.CivMale, WMOCA);
    blip = Blip.AddForCar(car);
    car.setCruiseSpeed(17.0);
    car.setDrivingStyle(DrivingMode.AvoidCars);
    car.setOnlyDamagedByPlayer(true);
    driver.setPersonality(PedStat.ToughGuy);
    cabs.push({ car, driver, blip, dead: false, aggro: false, entered: false });
  }
  $.taxicab1 = cabs[0].car;
  $.taximan1 = cabs[0].driver;
  $.blip1_taxicab1 = cabs[0].blip;
  $.taxicab2 = cabs[1].car;
  $.taximan2 = cabs[1].driver;
  $.blip2_taxicab2 = cabs[1].blip;
  $.taxicab3 = cabs[2].car;
  $.taximan3 = cabs[2].driver;
  $.blip3_taxicab3 = cabs[2].blip;

  Text.PrintNow('TAXW2_1', 10000, TextStyle.Middle);
  while ($.counter_taxiwar !== 3) {
    await asyncWait(0);
    for (i = 0; i < cabs.length; i++) {
      updateRivalCab(cabs[i]);
    }
  }

  $.flag_taxiwar_mission2_passed = 1;
}

function cleanup(): void {
  $.timer_mobile_start = Clock.GetGameTimer();
  $.blip1_taxicab1?.remove();
  $.blip2_taxicab2?.remove();
  $.blip3_taxicab3?.remove();
  releaseModels(TAXI, WMOCA, uzi, KAUFMAN);
  $.flag_taxi1_mission_launched = 0;
  clearMissionAudio(1, 2);
}

export default async function (): Promise<void> {
  await runMission(
    {
      name: 'assets/taxiwar2.ts',
      textTable: 'TAXIWA2',
      dropoff: DROPOFF,
      reward: 2000,
      passedKey: 'TAXI_2',
      progress: 1,
    },
    body,
    cleanup
  );
}
