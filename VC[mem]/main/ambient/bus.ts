import { DrivingMode, ScriptSound, TextStyle } from '../../../.config/vc.enums.mts';
import { $ } from '../../utils';
import { type Transform, loadModels, locatePlayerAnyMeans, releaseModels, spawnVehicle, transform, vec3 } from '../../core/index.mts';

const BEACH_ROUTE: Transform[] = [
  transform(-77.6, -982.5, 9.3, 9.8),
  transform(120.0, -807.3, 9.3, 333.5),
  transform(183.2, -488.9, 9.9, 356.5),
  transform(318.6, -82.7, 9.6, 351.4),
  transform(472.7, 627.8, 10.0, 1.7),
  transform(226.5, 719.5, 9.7, 304.3),
  transform(306.9, 1044.8, 12.1, 19.4),
  transform(448.7, 1274.3, 16.3, 269.5),
  transform(499.5, 1022.8, 16.8, 192.4),
  transform(528.1, 632.5, 9.8, 180.9),
  transform(516.2, 403.6, 9.7, 162.7),
  transform(491.5, 0.6, 9.6, 194.7),
  transform(434.1, -454.1, 9.0, 178.5),
  transform(217.1, -974.4, 9.0, 168.2),
  transform(160.6, -1329.6, 9.0, 172.8),
  transform(-26.6, -1566.2, 9.0, 84.0),
  transform(-21.6, -1307.4, 9.0, 358.1),
];

const MAINLAND_ROUTE: Transform[] = [
  transform(-385.7, 1008.3, 8.4, 338.4),
  transform(-295.4, 1283.6, 10.1, 0.0),
  transform(-477.4, 1344.0, 10.1, 97.2),
  transform(-744.3, 1319.0, 10.1, 101.4),
  transform(-875.4, 1351.1, 9.8, 187.2),
  transform(-869.5, 1074.8, 9.4, 182.7),
  transform(-996.5, -513.8, 9.3, 186.3),
  transform(-910.1, -660.4, 9.6, 277.9),
  transform(-1432.9, -780.5, 13.2, 88.4),
  transform(-1017.7, -918.7, 12.9, 46.4),
  transform(-1130.8, -594.3, 10.0, 275.0),
  transform(-1200.6, -420.0, 9.3, 5.8),
  transform(-1061.0, -340.2, 9.3, 278.5),
];

function isInBeachBusZone(): boolean {
  return $.player1.isInZone('BEACH1') || $.player1.isInZone('BEACH2') || $.player1.isInZone('BEACH3');
}

function isInMainlandBusZone(): boolean {
  return (
    $.player1.isInZone('DTOWN') ||
    $.player1.isInZone('HAITI') ||
    $.player1.isInZone('HAVANA') ||
    $.player1.isInZone('A_PORT') ||
    $.player1.isInZone('JUNKY')
  );
}

function isInsideBusExclusionInterior(): boolean {
  return (
    $.flag_player_in_stripclub == 1 ||
    $.flag_player_in_hotel == 1 ||
    $.flag_player_in_malibu == 1 ||
    $.flag_player_in_mall == 1 ||
    $.flag_player_in_bank == 1 ||
    $.flag_player_in_shooting_range == 1 ||
    $.flag_player_in_cop_shop == 1
  );
}

function releaseBus(): void {
  if (!Car.IsDead($.bus1) && $.player1.isPlaying() && !$.player1.isInCar($.bus1)) {
    $.bus1.setDrivingStyle(DrivingMode.AvoidCars);
    $.bus1.setCruiseSpeed(15.0);
  }
  $.bus1.markAsNoLongerNeeded();
  $.bus_driver.markAsNoLongerNeeded();
  releaseModels(coach);
  $.random_busped1.markAsNoLongerNeeded();
  $.random_busped2.markAsNoLongerNeeded();
  $.random_busped3.markAsNoLongerNeeded();
  $.bus_created = 0;
}

async function trySpawnBus(stop: Transform): Promise<boolean> {
  if (!locatePlayerAnyMeans($.player1, stop, vec3(180.0, 180.0, 180.0))) {
    return false;
  }
  if (!locatePlayerAnyMeans($.player1, stop, vec3(115.0, 115.0, 115.0))) {
    await loadModels(coach);
  }
  if ($.player1.isPlaying() && !locatePlayerAnyMeans($.player1, stop, vec3(115.0, 115.0, 115.0))) {
    $.bus1 = spawnVehicle(coach, stop);
    $.bus1.setToFadeIn(0);
    $.bus1.setDrivingStyle(DrivingMode.StopForCars);
    $.bus_driver = Char.CreateRandom(stop.x, stop.y, 30.0);
    $.bus_driver.warpIntoCar($.bus1);
    $.bus_created = 1;
    return true;
  }
  releaseModels(coach);
  return false;
}

function driveBusToStop(route: Transform[]): void {
  let stop: Transform;
  if (Car.IsDead($.bus1) || Char.IsDead($.bus_driver) || !$.bus_driver.isSittingInCar($.bus1)) {
    releaseBus();
    return;
  }
  if ($.bus_can_go == 0) {
    stop = route[($.bus_position - 1) % route.length];
    $.bus1.gotoCoordinatesAccurate(stop.x, stop.y, stop.z);
    $.bus1.setCruiseSpeed(15.0);
    $.bus_can_go = 1;
  }
}

export async function startBus(): Promise<void> {
  let stop: Transform;

  while (true) {
    await asyncWait(500);
    if ($.bus_created == 0) {
      $.move_bus++;
      if ($.move_bus > 30) {
        $.bus_position++;
        $.move_bus = 0;
      }
      if ($.bus_position > 17) {
        $.bus_position = 1;
      }
    }

    if (ONMISSION != 0) {
      if ($.stop_check_on_mission == 0) {
        releaseBus();
        $.stop_check_on_mission = 1;
      }
      continue;
    }

    $.stop_check_on_mission = 0;

    if ($.bus_created == 0) {
      if ($.player1.isPlaying() && $.player1.isInAnyCar() && $.player1.isInModel(coach) && $.player1.isStopped()) {
        $.time_to_get_end = Clock.GetGameTimer();
        if ($.time_to_get_end - $.time_to_get_start > 1000) {
          $.bus_fares = $.player1.getBusFaresCollected();
          if ($.bus_fares > 0) {
            Text.PrintWithNumberBig('BONUS', 5, 50, TextStyle.Middle);
            Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
            $.player1.addScore(5);
            $.time_to_get_start = Clock.GetGameTimer();
            $.bus_fares = 0;
          }
        }
      }

      if ($.player1.isPlaying() && !isInsideBusExclusionInterior()) {
        if (isInBeachBusZone()) {
          stop = BEACH_ROUTE[($.bus_position - 1) % BEACH_ROUTE.length];
          if (await trySpawnBus(stop)) {
            $.where_bus = 1;
          }
        } else if (isInMainlandBusZone()) {
          if ($.bus_position > MAINLAND_ROUTE.length) {
            $.bus_position = 1;
          }
          stop = MAINLAND_ROUTE[($.bus_position - 1) % MAINLAND_ROUTE.length];
          if (await trySpawnBus(stop)) {
            $.where_bus = 2;
          }
        }
      }
    } else {
      if (isInsideBusExclusionInterior()) {
        releaseBus();
      } else if ($.where_bus == 1 && $.player1.isPlaying()) {
        if (isInBeachBusZone()) {
          driveBusToStop(BEACH_ROUTE);
        } else {
          releaseBus();
        }
      } else if ($.where_bus == 2 && $.player1.isPlaying()) {
        if (isInMainlandBusZone()) {
          driveBusToStop(MAINLAND_ROUTE);
        } else {
          releaseBus();
        }
      }
    }
  }
}
