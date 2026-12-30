import { $ } from '../../utils';
import { type Box3, type Transform, transform, vec3 } from '../../core/index.mts';

interface CarParkFloor {
  area: Box3;
  spots: Transform[];
  flagVar: keyof typeof $;
}

const MALL_FLOORS: CarParkFloor[] = [
  {
    area: { min: vec3(301.9, 1152.3, 16.1), max: vec3(342.4, 1259.4, 22.0) },
    flagVar: 'mall_first_floor_cars_exist',
    spots: [
      transform(310.2, 1234.8, 16.2, 90.2),
      transform(336.4, 1250.7, 16.2, 271.9),
      transform(307.6, 1160.9, 16.2, 92.8),
      transform(336.4, 1157.7, 16.2, 270.1),
      transform(307.4, 1253.6, 16.2, 89.4),
    ],
  },
  {
    area: { min: vec3(341.3, 1258.9, 19.1), max: vec3(367.2, 1152.6, 23.8) },
    flagVar: 'mall_second_floor_cars_exist',
    spots: [
      transform(347.5, 1185.5, 19.1, 95.2),
      transform(361.4, 1202.9, 19.1, 273.7),
      transform(361.3, 1157.8, 19.1, 267.7),
      transform(347.6, 1228.8, 19.0, 92.5),
      transform(361.4, 1255.5, 19.1, 269.5),
      transform(362.4, 1228.7, 19.1, 264.6),
    ],
  },
  {
    area: { min: vec3(342.4, 1259.1, 21.5), max: vec3(302.5, 1153.3, 26.0) },
    flagVar: 'mall_third_floor_cars_exist',
    spots: [
      transform(308.4, 1225.8, 21.5, 87.4),
      transform(335.8, 1207.9, 21.5, 271.2),
      transform(335.8, 1213.6, 21.5, 270.6),
      transform(308.4, 1196.2, 21.5, 90.0),
      transform(307.2, 1168.4, 21.5, 89.6),
      transform(336.2, 1182.3, 21.5, 270.3),
    ],
  },
  {
    area: { min: vec3(342.4, 1153.3, 23.8), max: vec3(367.2, 1259.1, 28.9) },
    flagVar: 'mall_fourth_floor_cars_exist',
    spots: [
      transform(348.3, 1190.1, 23.8, 91.0),
      transform(348.0, 1203.5, 23.8, 87.5),
      transform(348.2, 1208.5, 23.8, 90.2),
      transform(347.1, 1227.1, 23.8, 89.8),
      transform(348.2, 1253.7, 23.8, 92.5),
    ],
  },
  {
    area: { min: vec3(302.1, 1151.5, 32.0), max: vec3(342.7, 1259.4, 26.5) },
    flagVar: 'mall_fifth_floor_cars_exist',
    spots: [
      transform(336.8, 1158.1, 26.3, 269.4),
      transform(335.0, 1186.2, 26.3, 268.7),
      transform(336.3, 1190.7, 26.3, 271.2),
      transform(337.0, 1227.0, 26.2, 269.5),
      transform(337.1, 1221.0, 26.2, 267.9),
    ],
  },
];

const BEACH_FLOORS: CarParkFloor[] = [
  {
    area: { min: vec3(104.9, -1143.3, 23.6), max: vec3(158.3, -1239.3, 2.1) },
    flagVar: 'beach_first_floor_cars_exist',
    spots: [
      transform(109.8, -1151.2, 16.5, 1.6),
      transform(129.7, -1150.8, 16.5, 0.4),
      transform(143.6, -1153.0, 16.5, 358.9),
      transform(123.0, -1180.8, 16.5, 1.3),
      transform(128.0, -1180.8, 16.5, 1.3),
      transform(133.0, -1180.8, 16.5, 1.3),
    ],
  },
  {
    area: { min: vec3(104.9, -1143.3, 23.6), max: vec3(158.3, -1236.6, 29.9) },
    flagVar: 'beach_second_floor_cars_exist',
    spots: [
      transform(150.5, -1192.9, 23.2, 265.1),
      transform(141.6, -1228.8, 23.2, 181.3),
      transform(127.1, -1228.7, 23.2, 178.6),
      transform(117.9, -1152.3, 23.2, 0.1),
      transform(141.8, -1151.1, 23.2, 0.0),
      transform(129.2, -1179.3, 23.2, 0.0),
    ],
  },
  {
    area: { min: vec3(158.3, -1236.6, 29.9), max: vec3(104.5, -1142.1, 36.8) },
    flagVar: 'beach_third_floor_cars_exist',
    spots: [
      transform(133.0, -1199.6, 30.0, 182.6),
      transform(123.7, -1199.7, 30.0, 180.4),
      transform(133.0, -1167.9, 30.0, 182.6),
      transform(146.3, -1149.3, 30.1, 273.0),
      transform(143.0, -1230.0, 30.1, 181.5),
      transform(135.3, -1217.7, 30.1, 1.5),
    ],
  },
];

function spawnFloorCars(floor: CarParkFloor): void {
  let i: number, s: Transform;
  if ($[floor.flagVar] == 1) {
    return;
  }
  for (i = 0; i < floor.spots.length; i++) {
    s = floor.spots[i];
    World.CreateRandomCarForCarPark(s.x, s.y, s.z, s.heading);
  }
  $[floor.flagVar] = 1 as any;
}

function clearFloorCars(floor: CarParkFloor): void {
  if ($[floor.flagVar] == 0) {
    return;
  }
  World.ClearAreaOfCars(
    floor.area.min.x,
    floor.area.min.y,
    floor.area.min.z,
    floor.area.max.x,
    floor.area.max.y,
    floor.area.max.z
  );
  $[floor.flagVar] = 0 as any;
}

function syncActiveFloors(floors: CarParkFloor[], activeFloorIdx: number): void {
  let i: number;
  for (i = 0; i < floors.length; i++) {
    if (Math.abs(i - activeFloorIdx) <= 1 || (activeFloorIdx === 0 && i === 1)) {
      spawnFloorCars(floors[i]);
    } else {
      clearFloorCars(floors[i]);
    }
  }
}

function clearAllFloors(floors: CarParkFloor[]): void {
  let i: number;
  for (i = 0; i < floors.length; i++) {
    clearFloorCars(floors[i]);
  }
}

function isPlayerInBox(box: Box3): boolean {
  return $.player1.isInArea3D(box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z, false);
}

async function runCarParkLoop(): Promise<void> {
  while (true) {
    await asyncWait(500);
    if (!$.player1.isPlaying()) {
      continue;
    }

    if ($.player1.isInZone('BEACH3')) {
      if ($.player1.isInArea3D(369.7, 1207.3, 24.5, 372.2, 1212.8, 28.5, false)) {
        $.mall_need_to_clear_area_flag = 4;
      }
      if (isPlayerInBox(MALL_FLOORS[0].area)) {
        syncActiveFloors(MALL_FLOORS, 0);
        $.mall_need_to_clear_area_flag = 1;
      }
      if ($.mall_need_to_clear_area_flag > 0 && isPlayerInBox(MALL_FLOORS[1].area)) {
        syncActiveFloors(MALL_FLOORS, 1);
        $.mall_need_to_clear_area_flag = 2;
      }
      if ($.mall_need_to_clear_area_flag > 1 && isPlayerInBox(MALL_FLOORS[2].area)) {
        syncActiveFloors(MALL_FLOORS, 2);
        $.mall_need_to_clear_area_flag = 3;
      }
      if ($.mall_need_to_clear_area_flag > 2 && $.player1.isInArea3D(342.4, 1153.3, 23.8, 372.3, 1259.1, 28.9, false)) {
        syncActiveFloors(MALL_FLOORS, 3);
        $.mall_need_to_clear_area_flag = 4;
      }
      if ($.mall_need_to_clear_area_flag > 3 && isPlayerInBox(MALL_FLOORS[4].area)) {
        syncActiveFloors(MALL_FLOORS, 4);
        $.mall_need_to_clear_area_flag = 5;
      }
      if ($.mall_need_to_clear_area_flag > 0 && !$.player1.isInArea3D(301.9, 1152.3, 16.1, 372.3, 1258.4, 32.6, false)) {
        clearAllFloors(MALL_FLOORS);
        $.mall_need_to_clear_area_flag = 0;
      }
    }

    if ($.player1.isInZone('BEACH1')) {
      if (isPlayerInBox(BEACH_FLOORS[0].area)) {
        syncActiveFloors(BEACH_FLOORS, 0);
        $.beach_need_to_clear_area_flag = 1;
      }
      if ($.beach_need_to_clear_area_flag > 0 && isPlayerInBox(BEACH_FLOORS[1].area)) {
        syncActiveFloors(BEACH_FLOORS, 1);
        $.beach_need_to_clear_area_flag = 2;
      }
      if ($.beach_need_to_clear_area_flag > 1 && isPlayerInBox(BEACH_FLOORS[2].area)) {
        syncActiveFloors(BEACH_FLOORS, 2);
        $.beach_need_to_clear_area_flag = 3;
      }
      if ($.beach_need_to_clear_area_flag > 0 && !$.player1.isInArea3D(158.3, -1239.3, 2.1, 104.5, -1142.1, 36.8, false)) {
        clearAllFloors(BEACH_FLOORS);
        $.beach_need_to_clear_area_flag = 0;
      }
    }
  }
}

export async function startCargen(): Promise<void> {
  return await runCarParkLoop();
}
