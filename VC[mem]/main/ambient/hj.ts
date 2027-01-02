import { $ } from '../../utils';

function awardWheelieBonus(
  timeMs: number,
  distM: number,
  meterKey: string,
  feetKey: string,
  isWheelie: boolean
): void {
  let timeSec: number, distInt: number, distDec: number, cash: number, distFeet: number;
  if (timeMs <= 0) {
    return;
  }

  timeSec = timeMs / 1000;
  distInt = distM;
  distDec = (distM - distInt) * 100.0;
  cash = timeSec + distInt;
  if (isWheelie) {
    cash *= 2;
    cash /= 5;
  }
  cash /= 2;
  $.player1.addScore(cash);

  if (Game.AreMeasurementsInMeters()) {
    Text.PrintWith4Numbers(meterKey, cash, distInt, distDec, timeSec, 3000, 1);
  } else {
    distFeet = Math.ConvertMetersToFeet(distM);
    Text.PrintWith3Numbers(feetKey, cash, distFeet, timeSec, 3000, 1);
  }
}

function printInsaneStunt(): void {
  let cash: number, distInt: number, distDec: number, heightInt: number, heightDec: number;
  let distFeet: number, heightFeet: number;

  cash = $.counter_stunt_rolls_hj * 180 + $.total_rotation_int + $.jumpdistance_int_hj * 6 + $.height_int_hj * 45;
  if ($.flag_wheels_hj == 1) {
    cash *= 2;
  }
  cash *= $.stunt_flags_hj;
  cash /= 3;
  cash /= 5;
  $.player1.addScore(cash);

  if ($.stunt_flags_hj == 1) {
    Text.PrintWithNumber('HJ_IS', cash, 2000, 1);
    Stat.RegisterJumpStunt(1);
  } else if ($.stunt_flags_hj == 2) {
    Text.PrintWithNumber('HJ_DIS', cash, 2000, 1);
    Stat.RegisterJumpStunt(3);
  } else if ($.stunt_flags_hj == 3) {
    Text.PrintWithNumber('HJ_TIS', cash, 2000, 1);
    Stat.RegisterJumpStunt(5);
  } else if ($.stunt_flags_hj == 4) {
    Text.PrintWithNumber('HJ_QIS', cash, 2000, 1);
    Stat.RegisterJumpStunt(7);
  }

  distInt = $.jumpdistance_int_hj;
  distDec = $.distance_decimals_int_hj;
  heightInt = $.height_int_hj;
  heightDec = $.height_decimals_int_hj;

  if (Game.AreMeasurementsInMeters()) {
    Text.PrintWith6Numbers(
      $.flag_wheels_hj == 1 ? 'HJSTATW' : 'HJSTAT',
      distInt,
      distDec,
      heightInt,
      heightDec,
      $.counter_stunt_rolls_hj,
      $.total_rotation_int,
      5000,
      5
    );
  } else {
    distFeet = Math.ConvertMetersToFeet(distInt);
    heightFeet = Math.ConvertMetersToFeet(heightInt);
    Text.PrintWith4Numbers(
      $.flag_wheels_hj == 1 ? 'HJSTAWF' : 'HJSTATF',
      distFeet,
      heightFeet,
      $.counter_stunt_rolls_hj,
      $.total_rotation_int,
      5000,
      5
    );
  }
}

export async function startHj(): Promise<void> {
  let stats: ReturnType<Player['getWheelieStats']>;
  let pos: { x: number; y: number; z: number };
  let dx: number, dy: number, headingDiff: number;

  while (true) {
    await asyncWait(0);

    if (
      !$.player1.isPlaying() ||
      Game.AreAnyCarCheatsActivated() ||
      $.player1.isInFlyingVehicle() ||
      $.player1.isInAnyBoat() ||
      !$.player1.isInAnyCar()
    ) {
      continue;
    }

    $.car_player_is_in_hj = $.player1.storeCarIsInNoSave();
    stats = $.player1.getWheelieStats();
    awardWheelieBonus(stats.twoWheelsTime, stats.twoWheelsDistance, 'WHEEL01', 'WHEEL02', false);
    awardWheelieBonus(stats.wheelieTime, stats.wheelieDistance, 'WHEEL06', 'WHEEL07', true);
    awardWheelieBonus(stats.stoppieTime, stats.stoppieDistance, 'WHEEL11', 'WHEEL12', false);

    if (!$.car_player_is_in_hj.isInAirProper()) {
      continue;
    }

    $.total_rotation_int = 0;
    $.heading_hj = 0.0;
    $.flag_wheels_hj = 0;
    $.counter_land_on_wheels_hj = 0;
    $.counter_stunt_rolls_hj = 0;
    $.flag_car_upsidedown_hj = 0;
    $.counter_wheels_hj = 0;
    $.stunt_flags_hj = 0;
    $.flag_takeoff_hj = 0;
    $.height_int_hj = 0;
    $.height_float_hj = -100.0;
    $.total_rotation = 0.0;
    $.collision_counter = 0;

    while ($.car_player_is_in_hj.isInAirProper() || $.collision_counter < 10) {
      ++$.collision_counter;
      pos = $.car_player_is_in_hj.getCoordinates();
      $.x_float_hj = pos.x;
      $.y_float_hj = pos.y;
      $.z_float_hj = pos.z;
      $.old_heading_hj = $.heading_hj;

      if ($.flag_takeoff_hj == 0) {
        $.old_heading_hj = $.car_player_is_in_hj.getHeading();
        $.takeoff_x_float_hj = $.x_float_hj;
        $.takeoff_y_float_hj = $.y_float_hj;
        $.takeoff_z_float_hj = $.z_float_hj;
        $.flag_takeoff_hj = 1;
      }

      await asyncWait(0);
      if (Car.IsDead($.car_player_is_in_hj) || !$.player1.isPlaying() || !$.player1.isInAnyCar()) {
        break;
      }

      if (!$.car_player_is_in_hj.isUpright() && $.flag_car_upsidedown_hj == 0) {
        $.flag_car_upsidedown_hj = 1;
      }
      if ($.car_player_is_in_hj.isUpright() && $.flag_car_upsidedown_hj == 1) {
        ++$.counter_stunt_rolls_hj;
        $.flag_car_upsidedown_hj = 0;
      }

      $.heading_hj = $.car_player_is_in_hj.getHeading();
      headingDiff = $.heading_hj - $.old_heading_hj;
      if (headingDiff > 180.0) {
        headingDiff = 360.0 - headingDiff;
      } else if (headingDiff < -180.0) {
        headingDiff = 360.0 + headingDiff;
      }
      if (headingDiff < 0.0) {
        headingDiff = -headingDiff;
      }

      $.total_rotation += headingDiff;
      $.total_rotation_int = $.total_rotation;
      if ($.z_float_hj > $.height_float_hj) {
        $.height_float_hj = $.z_float_hj;
      }
    }

    if ($.flag_takeoff_hj == 1 && !Car.IsDead($.car_player_is_in_hj) && $.player1.isPlaying()) {
      pos = $.car_player_is_in_hj.getCoordinates();
      dx = $.takeoff_x_float_hj - pos.x;
      dy = $.takeoff_y_float_hj - pos.y;
      $.jumpdistance_float_hj = Math.sqrt(dx * dx + dy * dy);
      Stat.RegisterJumpDistance($.jumpdistance_float_hj);
      $.jumpdistance_int_hj = $.jumpdistance_float_hj;

      $.height_float_hj -= $.takeoff_z_float_hj;
      Stat.RegisterJumpHeight($.height_float_hj);
      $.height_int_hj = $.height_float_hj;

      $.distance_decimals_int_hj = ($.jumpdistance_float_hj - $.jumpdistance_int_hj) * 100.0;
      $.height_decimals_int_hj = ($.height_float_hj - $.height_int_hj) * 100.0;
      Stat.RegisterJumpFlips($.counter_stunt_rolls_hj);
      Stat.RegisterJumpSpins($.total_rotation_int);

      if ($.height_float_hj > 4.0) ++$.stunt_flags_hj;
      if ($.jumpdistance_int_hj > 40) ++$.stunt_flags_hj;
      if ($.counter_stunt_rolls_hj > 1) ++$.stunt_flags_hj;
      if ($.total_rotation_int > 360) ++$.stunt_flags_hj;
      if ($.counter_wheels_hj > 60) $.flag_wheels_hj = 1;

      if ($.stunt_flags_hj > 0) {
        printInsaneStunt();
      }
    }
  }
}
