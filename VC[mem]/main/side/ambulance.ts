import {
  Button,
  PadId,
  ScriptSound,
  TextStyle,
  TimerDirection,
} from '../../../.config/vc.enums.mts';
import { type Vec3 } from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface Rect2D {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface HospitalZone {
  locateCenter: { x: number; y: number };
  locateRadius: { x: number; y: number };
  hospital: Vec3;
  door: { x: number; y: number };
  spawnBounds: Rect2D;
}

interface PatientSlot {
  ped: Char;
  blip: Blip | null;
  flag: number;
}

const HOSPITAL_ZONES: HospitalZone[] = [
  {
    locateCenter: { x: 361.298, y: -958.797 },
    locateRadius: { x: 750.0, y: 850.0 },
    hospital: { x: -133.0288, y: -981.1411, z: 9.4084 },
    door: { x: -134.3, y: -982.6 },
    spawnBounds: { minX: -388.702, maxX: 1111.298, minY: -1808.797, maxY: -108.797 },
  },
  {
    locateCenter: { x: 574.234, y: 641.203 },
    locateRadius: { x: 750.0, y: 750.0 },
    hospital: { x: 479.1241, y: 710.748, z: 10.3577 },
    door: { x: 496.5145, y: 708.1912 },
    spawnBounds: { minX: -175.766, maxX: 1324.234, minY: -108.797, maxY: 1391.203 },
  },
  {
    locateCenter: { x: -1138.702, y: -902.039 },
    locateRadius: { x: 750.0, y: 900.0 },
    hospital: { x: -871.6317, y: -477.0081, z: 10.0683 },
    door: { x: -887.111, y: -470.534 },
    spawnBounds: { minX: -1888.702, maxX: -388.702, minY: -1802.039, maxY: -2.039 },
  },
  {
    locateCenter: { x: -1025.766, y: 847.961 },
    locateRadius: { x: 850.0, y: 850.0 },
    hospital: { x: -823.111, y: 1167.6761, z: 9.8744 },
    door: { x: -823.264, y: 1140.0605 },
    spawnBounds: { minX: -1875.766, maxX: -175.766, minY: -2.039, maxY: 1697.961 },
  },
];

const MAINLAND_LOCKED_RECTS: Rect2D[] = [
  { minX: -2327.212, maxX: -261.402, minY: -2027.821, maxY: 1894.426 },
  { minX: -265.018, maxX: 170.188, minY: -275.942, maxY: 1689.059 },
  { minX: -265.657, maxX: 36.828, minY: -729.217, maxY: -275.488 },
  { minX: 164.191, maxX: 259.713, minY: -187.926, maxY: 631.97 },
];

const AMBULANCE_BLOCKED_RECTS: Rect2D[] = [
  { minX: 333.358, maxX: 435.544, minY: -557.261, maxY: -433.179 },
  { minX: -64.434, maxX: 81.544, minY: -995.198, maxY: -896.662 },
  { minX: 446.491, maxX: 599.769, minY: -92.564, maxY: 53.415 },
  { minX: -192.361, maxX: 234.821, minY: -272.607, maxY: 406.194 },
  { minX: -290.702, maxX: 282.265, minY: 398.714, maxY: 661.476 },
  { minX: -728.193, maxX: -67.639, minY: -20.866, maxY: 99.566 },
  { minX: -516.97, maxX: -188.518, minY: -667.97, maxY: -507.393 },
  { minX: -710.393, maxX: -579.012, minY: -1416.112, maxY: -1211.742 },
  { minX: 333.358, maxX: 493.934, minY: 991.328, maxY: 1261.389 },
  { minX: -790.682, maxX: -626.456, minY: 1196.908, maxY: 1306.392 },
  { minX: -1173.877, maxX: -1027.898, minY: 237.098, maxY: 415.922 },
  { minX: -1389.195, maxX: -1199.422, minY: -47.561, maxY: 229.799 },
  { minX: -1571.667, maxX: -1290.658, minY: -1007.371, maxY: -784.753 },
  { minX: -757.335, maxX: -219.313, minY: -979.568, maxY: -878.689 },
  { minX: -180.88, maxX: 64.112, minY: -499.183, maxY: -417.519 },
  { minX: 511.112, maxX: 638.214, minY: -1815.644, maxY: -1679.04 },
  { minX: -691.673, maxX: -581.673, minY: -1519.748, maxY: -1449.748 },
  { minX: -1176.038, maxX: -1012.796, minY: -266.898, maxY: -158.26 },
  { minX: -1031.494, maxX: -949.479, minY: -902.312, maxY: -821.592 },
  { minX: -896.098, maxX: -855.09, minY: -593.101, maxY: -548.64 },
  { minX: -1012.06, maxX: -982.06, minY: 181.561, maxY: 216.561 },
  { minX: -112.495, maxX: 9.705, minY: 920.349, maxY: 1025.694 },
  { minX: 533.891, maxX: 673.891, minY: -343.116, maxY: -183.116 },
  { minX: -1783.2216, maxX: -1586.599, minY: -307.5092, maxY: -84.3105 },
  { minX: -903.6972, maxX: -882.7946, minY: 791.7817, maxY: 808.3229 },
  { minX: -1059.2343, maxX: -1040.1482, minY: 73.3646, maxY: 89.7497 },
  { minX: -1235.7916, maxX: -1110.9315, minY: 32.1217, maxY: 126.1341 },
];

const patients: PatientSlot[] = [];

function initAmbulanceState(): void {
  patients.length = 0;
  $.ped_time_limit = 0;
  $.players_ambulance = 0 as any;
  $.ambulance_health_last = 0;
  $.ambulance_health_now = 0;
  $.time_drop = 0;
  $.max_peds_in_car = 0;
  $.peds_in_car = 0;
  $.number_of_injured_peds = 1;
  $.ped_counter = 0;
  $.saved_peds = 0;
  $.time_chunk_divider = 10.0;
  $.ambulance_level = 1;
  $.time_chunk = 0;
  $.time_chunk_in_secs = 0;
  $.score_am = 0;
  $.bonus_time_flag = 0;
  $.drop_off_time_bonus = 0;
  $.hospital_blip_flag = 0;
  $.mission_end_button_ambulance = 0;
  $.car_full_flag = 0;
  $.saved_peds_this_go = 0;
  $.player_failed_mission = 0;
  $.ped_coord_x = 0.0;
  $.ped_coord_y = 0.0;
  $.ped_coord_z = 0.0;
}

function isPointInAnyRect(x: number, y: number, rects: Rect2D[]): boolean {
  let i, r;

  for (i = 0; i < rects.length; i++) {
    r = rects[i];
    if (x > r.minX && x < r.maxX && y > r.minY && y < r.maxY) {
      return true;
    }
  }
  return false;
}

function isR3CancelPressed(): boolean {
  $.controlmode = Pad.GetControllerMode();
  return Pad.IsButtonPressed(PadId.Pad1, $.controlmode === 3 ? Button.Square : Button.RightShock);
}

function checkAmbulanceCancel(): void {
  if (isR3CancelPressed()) {
    $.mission_end_button_ambulance = 1;
  } else if ($.mission_end_button_ambulance === 1) {
    Text.PrintNow('A_CANC', 3000, TextStyle.Middle);
    FAIL('mission_failed');
  }

  if (!$.player1.isInModel(AMBULAN)) {
    Text.PrintNow('A_CANC', 3000, TextStyle.Middle);
    FAIL('mission_failed');
  }
  $.players_ambulance = $.player1.storeCarIsIn();
}

function pickHospitalZone(): HospitalZone {
  let i, zone;

  for (i = 0; i < HOSPITAL_ZONES.length; i++) {
    zone = HOSPITAL_ZONES[i];
    if (
      $.player1.locateAnyMeans2D(
        zone.locateCenter.x,
        zone.locateCenter.y,
        zone.locateRadius.x,
        zone.locateRadius.y,
        false
      )
    ) {
      return zone;
    }
  }
  return HOSPITAL_ZONES[0];
}

async function generatePatientCoord(zone: HospitalZone): Promise<Vec3> {
  let playerCoords, randX, randY, node, dx, dy, i, tooClose;

  while (true) {
    await asyncWait(0);
    checkAmbulanceCancel();

    playerCoords = $.player1.getCoordinates();
    $.player1_a_x = playerCoords.x;
    $.player1_a_y = playerCoords.y;
    $.player1_a_z = playerCoords.z;

    randX = Math.RandomFloatInRange(zone.spawnBounds.minX, zone.spawnBounds.maxX);
    randY = Math.RandomFloatInRange(zone.spawnBounds.minY, zone.spawnBounds.maxY);
    node = Path.GetClosestCharNode(randX, randY, playerCoords.z);
    $.ped_coord_x = node.nodeX;
    $.ped_coord_y = node.nodeY;
    $.ped_coord_z = node.nodeZ;

    if ($.flag_baron_mission2_passed === 0 && isPointInAnyRect(node.nodeX, node.nodeY, MAINLAND_LOCKED_RECTS)) {
      continue;
    }
    if (isPointInAnyRect(node.nodeX, node.nodeY, AMBULANCE_BLOCKED_RECTS)) {
      continue;
    }
    if (node.nodeZ < 6.0) {
      continue;
    }

    dx = playerCoords.x - node.nodeX;
    dy = playerCoords.y - node.nodeY;
    $.players_distance_from_ped = Math.sqrt(dx * dx + dy * dy);
    if ($.players_distance_from_ped < 120.0) {
      continue;
    }

    dx = zone.hospital.x - node.nodeX;
    dy = zone.hospital.y - node.nodeY;
    $.peds_distance_from_hospital = Math.sqrt(dx * dx + dy * dy);
    if ($.peds_distance_from_hospital < 100.0) {
      continue;
    }

    tooClose = false;
    for (i = 0; i < patients.length; i++) {
      if (patients[i].flag > 0 && !Char.IsDead(patients[i].ped)) {
        if (patients[i].ped.locateAnyMeans2D(node.nodeX, node.nodeY, 25.0, 25.0, false)) {
          tooClose = true;
          break;
        }
      }
    }
    if (!tooClose) {
      return { x: node.nodeX, y: node.nodeY, z: node.nodeZ };
    }
  }
}

function spawnPatient(pos: Vec3): void {
  let ped, heading;

  ped = Char.CreateRandom(pos.x, pos.y, pos.z);
  ped.setBleeding(true);
  ped.setOnlyDamagedByPlayer(true);
  heading = Math.RandomFloatInRange(0.0, 359.9);
  ped.setHeading(heading);
  ped.setRunning(true);
  ped.clearThreatSearch();
  ped.setObjWaitOnFoot();
  patients.push({ ped, blip: Blip.AddForChar(ped), flag: 1 });
}

function updatePatient(slot: PatientSlot): void {
  let ped, coords;

  if (slot.flag <= 0) {
    return;
  }
  ped = slot.ped;

  if (Char.IsDead(ped)) {
    Text.PrintNow('A_FAIL3', 3000, TextStyle.Middle);
    FAIL('mission_failed');
  }
  if ($.ped_time_limit === 0) {
    ped.explodeHead();
    ped.removeElegantly();
    Text.PrintNow('A_FAIL2', 3000, TextStyle.Middle);
    FAIL('mission_failed');
  }

  if (slot.flag === 3) {
    coords = ped.getCoordinates();
    $.ambulance_health_now = $.players_ambulance.getHealth();
    if ($.ambulance_health_now < $.ambulance_health_last) {
      $.time_drop = ($.ambulance_health_last - $.ambulance_health_now) * 50;
      $.ped_time_limit -= $.time_drop;
      Sound.AddOneOffSound(
        coords.x,
        coords.y,
        coords.z,
        ped.isMale() ? ScriptSound.SoundMaleAmbulanceOuch : ScriptSound.SoundFemaleAmbulanceOuch
      );
      if ($.ped_time_limit < 0) {
        $.ped_time_limit = 0;
      }
      $.ambulance_health_last = $.ambulance_health_now;
    }
  }

  if (slot.flag === 1) {
    if ($.player1.locateInCarChar3D(ped, 10.0, 10.0, 2.0, false)) {
      $.peds_in_car = $.players_ambulance.getNumberOfPassengers();
      $.max_peds_in_car = $.players_ambulance.getMaximumNumberOfPassengers();
      if ($.peds_in_car === $.max_peds_in_car) {
        Text.PrintNow('A_FULL', 5000, TextStyle.Middle);
        $.car_full_flag = 1;
      } else {
        $.car_full_flag = 0;
      }
      $.ambulance_health_last = $.players_ambulance.getHealth();
      if ($.car_full_flag === 0) {
        ped.setObjEnterCarAsPassenger($.players_ambulance);
        slot.flag = 2;
      }
    }
  }

  if (slot.flag === 2) {
    if (!$.player1.locateInCarChar2D(ped, 20.0, 20.0, false) || (ped.isObjNoObj() && !ped.isInAnyCar())) {
      slot.flag = 1;
    } else if (ped.isInAnyCar()) {
      if (slot.blip) {
        slot.blip.remove();
        slot.blip = null;
      }
      if ($.hospital_blip_flag === 0) {
        $.hospital_blip = Blip.AddForCoord($.hospital_x, $.hospital_y, $.hospital_z);
        $.hospital_blip_flag = 1;
      }
      $.time_chunk_in_secs = Math.floor($.time_chunk / 1000);
      Text.PrintWithNumberBig('A_TIME', $.time_chunk_in_secs, 6000, TextStyle.BlueMiddleSmaller);
      $.ped_time_limit += $.time_chunk;
      slot.flag = 3;
    }
  }

  if (slot.flag === 3 && $.player1.locateStoppedInCar3D($.hospital_x, $.hospital_y, $.hospital_z, 6.0, 6.0, 2.0, true)) {
    ped.setObjRunToCoord($.hospital_door_x, $.hospital_door_y);
    slot.flag = 4;
  }

  if (slot.flag === 4) {
    ped.setObjRunToCoord($.hospital_door_x, $.hospital_door_y);
    if (!ped.isInAnyCar()) {
      ped.setObjRunToCoord($.hospital_door_x, $.hospital_door_y);
      ped.markAsNoLongerNeeded();
      Text.PrintBig('A_PASS', 3000, TextStyle.MiddleSmallerHigher);
      if ($.bonus_time_flag === 1) {
        $.time_chunk_in_secs = Math.floor($.time_chunk / 1000);
        Text.PrintWithNumberBig('A_TIME', $.time_chunk_in_secs, 6000, TextStyle.BlueMiddleSmaller);
        $.players_ambulance = $.player1.storeCarIsIn();
        $.players_ambulance.setHealth($.players_ambulance.getHealth() + 110);
        $.ped_time_limit += $.time_chunk;
        ++$.bonus_time_flag;
      }
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      ++$.saved_peds;
      Stat.RegisterLifeSaved();
      slot.flag = 0;
    }
  }
}

function clearLevelBlips(): void {
  let i;

  $.hospital_blip_flag = 0;
  if ($.hospital_blip) {
    $.hospital_blip.remove();
  }
  for (i = 0; i < patients.length; i++) {
    if (patients[i].blip) {
      patients[i].blip!.remove();
      patients[i].blip = null;
    }
  }
}

async function runAmbulanceLevels(): Promise<void> {
  let zone, pos, i;

  while ($.ambulance_level < 13) {
    patients.length = 0;
    Text.PrintWithNumber('ALEVEL', $.ambulance_level, 5000, TextStyle.MiddleSmaller);
    Hud.ClearTimer($.$id.ped_time_limit);
    $.ped_time_limit = 0;

    zone = pickHospitalZone();
    $.hospital_x = zone.hospital.x;
    $.hospital_y = zone.hospital.y;
    $.hospital_z = zone.hospital.z;
    $.hospital_door_x = zone.door.x;
    $.hospital_door_y = zone.door.y;

    while ($.number_of_injured_peds > $.ped_counter) {
      pos = await generatePatientCoord(zone);
      spawnPatient(pos);
      $.ped_time_limit += Math.floor(($.peds_distance_from_hospital / $.time_chunk_divider) * 1000.0);
      ++$.ped_counter;
    }

    $.bonus_time_flag = $.number_of_injured_peds > 3 ? 1 : 0;
    $.time_chunk = Math.floor(($.ped_time_limit / $.number_of_injured_peds / 2) * ($.number_of_injured_peds + 1));
    $.ped_time_limit = Math.floor(($.ped_time_limit + $.time_chunk) / $.number_of_injured_peds);
    $.time_chunk = Math.floor($.ped_time_limit / 2);

    Hud.DisplayTimer($.$id.ped_time_limit, TimerDirection.Down);

    while ($.saved_peds < $.number_of_injured_peds) {
      await asyncWait(0);
      checkAmbulanceCancel();

      if ($.number_of_injured_peds > 6 && $.bonus_time_flag === 2 && $.drop_off_time_bonus === 0) {
        $.bonus_time_flag = 1;
        ++$.drop_off_time_bonus;
      } else if ($.number_of_injured_peds > 9 && $.bonus_time_flag === 2 && $.drop_off_time_bonus === 1) {
        $.bonus_time_flag = 1;
        ++$.drop_off_time_bonus;
      } else if ($.number_of_injured_peds > 12 && $.bonus_time_flag === 2 && $.drop_off_time_bonus === 2) {
        $.bonus_time_flag = 1;
        ++$.drop_off_time_bonus;
      }

      for (i = 0; i < patients.length; i++) {
        updatePatient(patients[i]);
      }
    }

    $.score_am = $.ambulance_level * $.ambulance_level * 50;
    Text.PrintWithNumberBig('REWARD', $.score_am, 6000, TextStyle.BlueMiddleSmaller);
    $.total_saved_peds += $.saved_peds;
    $.saved_peds_this_go += $.saved_peds;
    ++$.number_of_injured_peds;
    $.saved_peds = 0;
    $.ped_counter = 0;
    $.player1.addScore($.score_am);
    clearLevelBlips();
    Stat.RegisterAmbulanceLevel($.ambulance_level);
    ++$.ambulance_level;
  }

  Text.PrintWithNumberBig('A_COMP1', 15000, 5000, TextStyle.MiddleSmallerHigher);
  $.player1.addScore(25000);
  Audio.PlayMissionPassedTune(1);
  $.player1.setNeverGetsTired(true);
  if ($.done_ambulance_progress === 0) {
    Stat.PlayerMadeProgress(1);
    Text.PrintHelp('A_COMP2');
    $.player1.setNeverGetsTired(true);
    Stat.RegisterOddjobMissionPassed();
    $.done_ambulance_progress = 1;
  }
}

async function runAmbulanceBody(): Promise<void> {
  ONMISSION = 1;
  $.flag_player_on_ambulance_mission = 1;
  if ($.done_ambulance_progress === 0) {
    Stat.RegisterMissionGiven();
  }
  await asyncWait(0);
  Text.LoadMissionText('AMBULAE');
  initAmbulanceState();

  Text.PrintNow('ATUTOR2', 3000, TextStyle.Middle);
  Game.SetWantedMultiplier(0.5);
  await runAmbulanceLevels();
}

function cleanupAmbulance(): void {
  Hud.ClearTimer($.$id.ped_time_limit);
  if ($.ambulance_level !== 13) {
    Text.PrintBig('A_FAIL1', 5000, TextStyle.MiddleSmallerHigher);
    Text.PrintWithNumberBig('A_SAVES', $.saved_peds_this_go, 6000, TextStyle.BlueMiddleSmaller);
  }
  clearLevelBlips();
  Game.SetWantedMultiplier(1.0);
  $.timer_mobile_start = Clock.GetGameTimer();
  ONMISSION = 0;
  $.flag_player_on_ambulance_mission = 0;
  Mission.Finish();
  if ($.done_ambulance_progress === 1) {
    Text.PrintHelp('A_COMP2');
    $.done_ambulance_progress = 2;
  }
}

export default async function () {
  try {
    await runAmbulanceBody();
  } catch (e) {
    // Ambulance mission ends via FAIL('mission_failed') or completion without M_FAIL banner.
  } finally {
    cleanupAmbulance();
  }
}
