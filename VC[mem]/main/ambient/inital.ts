import { GangType, Interior, PedType, PickupType, RadarSprite, SetPieceType, WeaponType } from "../../../.config/vc.enums.mts";
import { type Vec3, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

interface ZoneConfig {
  name: string;
  pedDay: number[];
  pedNight: number[];
  carDay: number[];
  carNight: number[];
  civDay?: number[];
  civNight?: number[];
  groupDay?: number;
  groupNight?: number;
}

interface WorldObjectDef {
  key: keyof typeof $;
  model: number;
  pos: Vec3;
  heading?: number;
  rotate?: number;
  areaVisible?: number;
  noCollision?: boolean;
  nonDynamic?: boolean;
}

interface CarGenDef {
  key: keyof typeof $;
  pos: Vec3;
  heading: number;
  model: number;
  color1: number;
  color2: number;
  forceSpawn: boolean;
  alarmChance: number;
  lockedChance: number;
  minDelay: number;
  maxDelay: number;
  switchVal: number;
}

interface PickupDef {
  key: keyof typeof $;
  model: number;
  type: PickupType;
  pos: Vec3;
  ammo?: number;
}

const ZONE_CONFIGS: ZoneConfig[] = [
  { name: "STREET4", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], carDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [300, 0, 350, 200, 0, 0, 100, 50, 0, 500, 500], civNight: [250, 0, 300, 250, 0, 0, 150, 50, 0, 500, 500], groupDay: 7, groupNight: 8 },
  { name: "RICH2", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [300, 0, 350, 200, 0, 0, 100, 50, 0, 500, 500], civNight: [250, 0, 300, 250, 0, 0, 150, 50, 0, 500, 500], groupDay: 27, groupNight: 28 },
  { name: "CLUB2", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [300, 0, 350, 200, 0, 0, 100, 50, 0, 500, 500], civNight: [250, 0, 300, 250, 0, 0, 150, 50, 0, 500, 500], groupDay: 57, groupNight: 58 },
  { name: "SHOP3", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [300, 0, 350, 200, 0, 0, 100, 50, 0, 500, 500], civNight: [250, 0, 300, 250, 0, 0, 150, 50, 0, 500, 500], groupDay: 35, groupNight: 36 },
  { name: "STREET3", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [300, 0, 350, 200, 0, 0, 100, 50, 0, 500, 500], civNight: [250, 0, 300, 250, 0, 0, 150, 50, 0, 500, 500], groupDay: 5, groupNight: 6 },
  { name: "SHOP2", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [300, 0, 350, 200, 0, 0, 100, 50, 0, 500, 500], civNight: [250, 0, 300, 250, 0, 0, 150, 50, 0, 500, 500], groupDay: 33, groupNight: 34 },
  { name: "OCEAND1", pedDay: [15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], pedNight: [35, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], carNight: [15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], civDay: [200, 0, 250, 300, 0, 0, 150, 100, 0, 500, 500], civNight: [200, 0, 250, 350, 0, 0, 150, 50, 0, 500, 500], groupDay: 63, groupNight: 64 },
  { name: "OCEAND2", pedDay: [15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], pedNight: [35, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], carNight: [15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], civDay: [200, 0, 250, 300, 0, 0, 150, 100, 0, 500, 500], civNight: [200, 0, 250, 350, 0, 0, 150, 50, 0, 500, 500], groupDay: 65, groupNight: 66 },
  { name: "BEACH1", pedDay: [20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [300, 0, 250, 300, 0, 0, 100, 50, 0, 500, 500], civNight: [300, 0, 250, 300, 0, 0, 150, 0, 0, 500, 500], groupDay: 45, groupNight: 46 },
  { name: "BEACH2", pedDay: [20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [260, 0, 240, 300, 0, 0, 100, 100, 0, 500, 500], civNight: [200, 0, 300, 350, 0, 0, 100, 50, 0, 500, 500], groupDay: 47, groupNight: 48 },
  { name: "BEACH3", pedDay: [20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [200, 0, 200, 300, 0, 0, 100, 100, 100, 500, 500], civNight: [200, 0, 300, 300, 0, 0, 100, 0, 100, 500, 500], groupDay: 49, groupNight: 50 },
  { name: "STREET2", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [325, 0, 350, 200, 0, 0, 75, 50, 0, 500, 500], civNight: [250, 0, 300, 250, 0, 0, 150, 50, 0, 500, 500], groupDay: 3, groupNight: 4 },
  { name: "CONSTRU", pedDay: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], pedNight: [8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carNight: [7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], civDay: [200, 200, 0, 0, 500, 0, 50, 0, 50, 500, 500], civNight: [200, 200, 0, 0, 500, 0, 50, 0, 50, 500, 500], groupDay: 17, groupNight: 18 },
  { name: "CLUB1", pedDay: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], pedNight: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], civDay: [170, 0, 350, 350, 0, 0, 100, 0, 30, 500, 500], civNight: [170, 0, 350, 350, 0, 0, 100, 0, 30, 500, 500], groupDay: 55, groupNight: 56 },
  { name: "GOLF1", pedDay: [3, 0, 0, 0, 0, 0, 0, 0, 1000, 0, 0], pedNight: [0, 0, 0, 0, 0, 0, 0, 0, 1000, 0, 0], carDay: [3, 0, 0, 0, 0, 0, 0, 0, 1000, 0, 0], carNight: [0, 0, 0, 0, 0, 0, 0, 0, 1000, 0, 0], groupDay: 41, groupNight: 42 },
  { name: "GOLF2", pedDay: [2, 0, 0, 0, 0, 0, 0, 0, 1000, 0, 0], pedNight: [0, 0, 0, 0, 0, 0, 0, 0, 1000, 0, 0], carDay: [2, 0, 0, 0, 0, 0, 0, 0, 1000, 0, 0], carNight: [0, 0, 0, 0, 0, 0, 0, 0, 1000, 0, 0], groupDay: 43, groupNight: 44 },
  { name: "STREET1", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [225, 550, 100, 0, 0, 0, 75, 0, 50, 500, 500], civNight: [250, 500, 100, 0, 0, 0, 100, 0, 50, 500, 500], groupDay: 1, groupNight: 2 },
  { name: "RICH1", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [100, 0, 400, 400, 0, 0, 100, 0, 0, 500, 500], civNight: [100, 0, 400, 400, 0, 0, 100, 0, 0, 500, 500], groupDay: 25, groupNight: 26 },
  { name: "SHOP1", pedDay: [200, 0, 0, 0, 0, 20, 0, 0, 0, 0, 30], pedNight: [200, 0, 0, 0, 0, 20, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 50, 0, 0, 0, 0, 0, 0, 50], carNight: [9, 0, 0, 50, 0, 0, 0, 0, 0, 0, 50], civDay: [250, 250, 200, 0, 100, 0, 200, 0, 0, 500, 500], civNight: [250, 250, 200, 0, 100, 0, 200, 0, 0, 500, 500], groupDay: 31, groupNight: 32 },
  { name: "TOUR1", pedDay: [7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], pedNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], carNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], civDay: [900, 0, 0, 0, 0, 0, 50, 0, 50, 800, 200], civNight: [900, 0, 0, 0, 0, 0, 50, 0, 50, 800, 200], groupDay: 19, groupNight: 20 },
  { name: "TOUR2", pedDay: [7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], pedNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], carNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], civDay: [900, 0, 0, 0, 0, 0, 50, 0, 50, 800, 200], civNight: [900, 0, 0, 0, 0, 0, 50, 0, 50, 800, 200], groupDay: 21, groupNight: 22 },
  { name: "AIRPORT", pedDay: [13, 0, 0, 0, 0, 50, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 50, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 50, 0, 0, 0, 0, 50], carNight: [12, 0, 0, 0, 0, 50, 0, 0, 0, 0, 50], civDay: [0, 0, 0, 0, 1000, 0, 0, 0, 0, 900, 100], civNight: [0, 0, 0, 0, 1000, 0, 0, 0, 0, 900, 100], groupDay: 51, groupNight: 52 },
  { name: "TERMINL", pedDay: [13, 0, 0, 0, 0, 50, 0, 0, 0, 0, 40], pedNight: [8, 0, 0, 0, 0, 50, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [200, 0, 300, 300, 0, 0, 200, 0, 0, 500, 500], civNight: [200, 0, 300, 300, 0, 0, 200, 0, 0, 500, 500], groupDay: 53, groupNight: 54 },
  { name: "DOCKS", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], civDay: [0, 100, 0, 0, 700, 200, 0, 0, 0, 500, 500], civNight: [0, 100, 0, 0, 700, 200, 0, 0, 0, 500, 500], groupDay: 15, groupNight: 16 },
  { name: "STREET6", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [200, 0, 300, 300, 0, 0, 200, 0, 0, 500, 500], civNight: [200, 0, 300, 300, 0, 0, 200, 0, 0, 500, 500], groupDay: 23, groupNight: 24 },
  { name: "STREET5", pedDay: [4, 0, 0, 100, 0, 0, 0, 0, 0, 0, 40], pedNight: [5, 0, 0, 200, 0, 0, 0, 0, 0, 0, 30], carDay: [6, 0, 0, 100, 0, 0, 0, 0, 0, 0, 50], carNight: [6, 0, 0, 200, 0, 0, 0, 0, 0, 0, 50], civDay: [200, 700, 0, 0, 70, 0, 30, 0, 0, 500, 500], civNight: [200, 700, 0, 0, 70, 0, 30, 0, 0, 500, 500], groupDay: 9, groupNight: 10 },
  { name: "SHOP4", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [300, 350, 50, 0, 100, 0, 100, 0, 100, 500, 500], civNight: [300, 350, 50, 0, 100, 0, 100, 0, 100, 500, 500], groupDay: 37, groupNight: 38 },
  { name: "SHOP5", pedDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [300, 350, 50, 0, 100, 0, 100, 0, 100, 500, 500], civNight: [300, 350, 50, 0, 100, 0, 100, 0, 100, 500, 500], groupDay: 39, groupNight: 40 },
  { name: "BUSINES", pedDay: [18, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30], carDay: [16, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [50, 0, 350, 350, 0, 0, 100, 0, 150, 500, 500], civNight: [50, 0, 250, 250, 0, 0, 300, 0, 150, 500, 500], groupDay: 11, groupNight: 12 },
  { name: "TESTT", pedDay: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], pedNight: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], carDay: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], carNight: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], groupDay: 11, groupNight: 12 },
  { name: "BIKAREA", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [12, 0, 0, 0, 0, 0, 100, 0, 0, 0, 10], carNight: [10, 0, 0, 0, 0, 0, 100, 0, 0, 0, 10], civDay: [350, 300, 0, 0, 100, 0, 100, 0, 150, 500, 500], civNight: [350, 300, 0, 0, 100, 0, 100, 0, 150, 500, 500], groupDay: 13, groupNight: 14 },
  { name: "GANG2", pedDay: [13, 0, 250, 0, 0, 0, 0, 0, 0, 0, 10], pedNight: [10, 0, 250, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [12, 0, 250, 0, 0, 0, 0, 0, 0, 0, 10], carNight: [10, 0, 250, 0, 0, 0, 0, 0, 0, 0, 10], civDay: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], civNight: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], groupDay: 59, groupNight: 59 },
  { name: "GHETTO1", pedDay: [13, 0, 150, 0, 0, 0, 0, 0, 0, 0, 10], pedNight: [10, 0, 150, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [12, 0, 150, 0, 0, 0, 0, 0, 0, 0, 10], carNight: [10, 0, 150, 0, 0, 0, 0, 0, 0, 0, 10], civDay: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], civNight: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], groupDay: 59, groupNight: 60 },
  { name: "GHETTO2", pedDay: [13, 150, 0, 0, 0, 0, 0, 0, 0, 0, 10], pedNight: [10, 150, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [12, 200, 0, 0, 0, 0, 0, 0, 0, 0, 10], carNight: [10, 200, 0, 0, 0, 0, 0, 0, 0, 0, 10], civDay: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], civNight: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], groupDay: 61, groupNight: 62 },
  { name: "RICH3", pedDay: [13, 0, 0, 0, 0, 50, 0, 0, 0, 0, 40], pedNight: [10, 0, 0, 0, 0, 50, 0, 0, 0, 0, 40], carDay: [9, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], carNight: [7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50], civDay: [50, 0, 400, 400, 50, 0, 50, 0, 50, 500, 500], civNight: [50, 0, 400, 400, 50, 0, 50, 0, 50, 500, 500], groupDay: 29, groupNight: 30 },
  { name: "GANG1", pedDay: [13, 0, 0, 0, 1000, 0, 0, 0, 0, 0, 0], pedNight: [13, 0, 0, 0, 1000, 0, 0, 0, 0, 0, 0], carDay: [8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], carNight: [8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], civDay: [50, 0, 400, 400, 50, 0, 50, 0, 50, 500, 500], civNight: [50, 0, 400, 400, 50, 0, 50, 0, 50, 500, 500], groupDay: 59, groupNight: 60 },
  { name: "Baggag", pedDay: [5, 0, 0, 0, 0, 1000, 0, 0, 0, 0, 0], pedNight: [5, 0, 0, 0, 0, 1000, 0, 0, 0, 0, 0], carDay: [3, 0, 0, 0, 0, 1000, 0, 0, 0, 0, 0], carNight: [3, 0, 0, 0, 0, 1000, 0, 0, 0, 0, 0] },
  { name: "ICCREAM", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], civDay: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], civNight: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], groupDay: 61, groupNight: 62 },
  { name: "BOATYRD", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], civDay: [0, 100, 0, 0, 700, 200, 0, 0, 0, 500, 500], civNight: [0, 100, 0, 0, 700, 200, 0, 0, 0, 500, 500], groupDay: 15, groupNight: 16 },
  { name: "KAUFCAB", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], civDay: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], civNight: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], groupDay: 59, groupNight: 59 },
  { name: "PRINTWK", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], pedNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carNight: [10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], civDay: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], civNight: [200, 600, 0, 0, 100, 0, 50, 0, 50, 500, 500], groupDay: 59, groupNight: 60 },
  { name: "CARYRD", pedDay: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], pedNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], carNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], civDay: [200, 0, 300, 300, 0, 0, 200, 0, 0, 500, 500], civNight: [200, 0, 300, 300, 0, 0, 200, 0, 0, 500, 500], groupDay: 23, groupNight: 24 },
  { name: "PORNSTU", pedDay: [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], pedNight: [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10], carDay: [6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], carNight: [6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], civDay: [200, 700, 0, 0, 70, 0, 30, 0, 0, 500, 500], civNight: [200, 700, 0, 0, 70, 0, 30, 0, 0, 500, 500], groupDay: 9, groupNight: 10 },
  { name: "ARMYBAS", pedDay: [18, 0, 0, 1000, 0, 0, 0, 0, 0, 0, 0], pedNight: [18, 0, 0, 1000, 0, 0, 0, 0, 0, 0, 0], carDay: [6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], carNight: [6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20], groupDay: 51, groupNight: 52 },
];

const PED_ROADS_OFF: Array<[number, number, number, number, number, number]> = [
  [-956.0, -355.0, 5.0, -898.0, -328.0, 25.0],
  [411.0, -600.0, -10.0, 451.0, -553.0, 30.0],
  [450.0, -509.0, -10.0, 472.0, -489.0, 30.0],
  [355.0, -773.0, -10.0, 324.0, -808.0, 30.0],
  [371.0, -503.0, -10.0, 403.0, -490.0, 30.0],
  [357.0, -506.0, -10.0, 384.0, -475.0, 30.0],
  [363.0, -476.0, -10.0, 378.0, -468.0, 30.0],
  [383.0, -488.0, -10.0, 398.3, -470.5, 30.0],
  [376.66, -453.85, -10.0, 328.91, -504.02, 30.0],
  [-395.0, -579.0, 19.0, -338.0, -560.0, 30.0],
  [-671.71, 1236.53, 20.0, -667.16, 1231.51, 25.0],
  [-733.84, 1255.72, 8.0, -728.34, 1259.73, 20.0],
  [474.0, 1250.0, 17.0, 356.0, 1003.0, 32.0],
  [236.0, -1281.5, 0.0, 232.3, -1267.6, 32.0],
  [-395.6, -658.6, 0.0, -363.2, -636.7, 32.0],
  [-237.8, -1387.1, 0.0, -228.7, -1331.8, 32.0],
  [-692.193, -1522.901, 0.0, -575.311, -1453.378, 30.0],
  [-896.098, -593.101, 0.0, -855.09, -548.64, 30.0],
  [-1031.494, -902.312, 0.0, -949.479, -821.592, 30.0],
  [-1176.038, -266.898, 0.0, -1012.796, -158.26, 30.0],
  [-112.495, 920.349, 0.0, 9.705, 1025.694, 30.0],
  [-1012.06, 181.561, 0.0, -982.06, 216.561, 30.0],
  [-787.8, -519.4, 10.0, -657.5, -475.2, 20.0],
  [-230.0, -464.5, 10.0, 56.85, -459.8, 20.0],
  [-99.8, 1041.9, 0.0, -129.0, 1097.4, 30.0],
  [-214.6, -948.8, 0.0, -258.7, -920.6, 30.0],
  [189.8, 230.3, 0.0, 248.0, 258.5, 30.0],
  [-38.0, 84.3, 0.0, -102.3, 95.1, 30.0],
  [-396.4, -583.6, 15.0, -360.5, -555.6, 33.0],
  [468.0, -77.0, 0.0, 490.0, -54.0, 30.0],
  [354.9, -483.1, 21.0, 406.0, -490.0, 0.0],
];

const CAR_ROADS_OFF: Array<[number, number, number, number, number, number]> = [
  [-583.92, 1371.84, 8.0, -383.4, 1531.17, 25.0],
  [86.0, 250.0, 15.0, -100.0, 281.0, 30.0],
  [411.0, -600.0, -10.0, 451.0, -553.0, 30.0],
  [450.0, -509.0, -10.0, 472.0, -489.0, 30.0],
  [355.0, -773.0, -10.0, 324.0, -808.0, 30.0],
  [259.0, -941.0, -10.0, 284.0, -925.0, 30.0],
  [-1102.0, 76.0, -10.0, -1126.0, 58.9, 30.0],
  [-787.8, -519.4, 10.0, -657.5, -475.2, 20.0],
  [-230.0, -464.5, 10.0, 165.85, -459.8, 20.0],
  [-99.8, 1041.9, 0.0, -129.0, 1097.4, 30.0],
  [-214.6, -948.8, 0.0, -258.7, -920.6, 30.0],
  [189.8, 230.3, 0.0, 248.0, 258.5, 30.0],
  [-38.0, 84.3, 0.0, -102.3, 95.1, 30.0],
  [175.0, 236.1, 0.0, 161.0, 242.4, 30.0],
  [149.8, 231.4, 0.0, 136.0, 235.3, 30.0],
  [63.4, 188.6, 0.0, 49.4, 189.7, 30.0],
];

const WORLD_OBJECTS: WorldObjectDef[] = [
  { key: "star_gate_1", model: comgate1closed, pos: vec3(-715.082, -489.689, 12.549) },
  { key: "star_gate_2", model: comgate2closed, pos: vec3(-181.451, -472.61, 11.353), heading: 102.0 },
  { key: "porn_roadblock", model: nt_roadblockci, pos: vec3(-97.3, 1061.8, 11.6) },
  { key: "golf_roadblock", model: nt_roadblockgf, pos: vec3(-81.46, 81.358, 21.04) },
  { key: "south_roadblock", model: wsh_roadblock, pos: vec3(-242.671, -935.667, 16.198) },
  { key: "mansion_doors", model: mansion_new_doors, pos: vec3(-391.19, -575.906, 24.071) },
  { key: "mansion_closed", model: man_doorclosed, pos: vec3(-378.542, -554.006, 20.067) },
  { key: "pier_closed", model: wshperdrclsd, pos: vec3(-266.496, -1214.563, 9.02) },
  { key: "taxi_closed", model: haitaxidr, pos: vec3(-1010.466, 199.125, 11.95) },
  { key: "boat_closed", model: b_hse_doors, pos: vec3(-640.012, -1485.941, 15.457) },
  { key: "strip_doors", model: stripclbdrclsd, pos: vec3(97.203, -1469.731, 10.578) },
  { key: "strip_door_poledance", model: strpbckdrclsd, pos: vec3(68.988, -1444.242, 10.727) },
  { key: "haitian_gate", model: electricgate, pos: vec3(-1114.1, 67.0, 10.1), heading: 90.0 },
  { key: "strike_gate", model: electricgate, pos: vec3(298.0, -313.6, 11.0) },
  { key: "cabmagedon_gate", model: electricgate, pos: vec3(-989.9, -1252.2, 10.4), heading: 249.0 },
  { key: "cams_door", model: dk_camjonesdoor, pos: vec3(-837.134, -901.672, 12.03), heading: 0.0 },
  { key: "left_bottom", model: dts_gs_liftdoorl, pos: vec3(-559.476, 783.107, 23.279) },
  { key: "right_bottom", model: dts_gs_liftdoorr, pos: vec3(-559.476, 781.34, 23.279) },
  { key: "left_top", model: dts_gs_liftdoorl, pos: vec3(-553.563, 788.895, 97.917) },
  { key: "right_top", model: dts_gs_liftdoorr, pos: vec3(-553.563, 787.127, 97.917) },
  { key: "spotlight", model: dts_spot_a, pos: vec3(-354.531, 989.975, 45.8), rotate: 160.0 },
  { key: "spotlight_shining_to_sea", model: dts_soapytitwank_a, pos: vec3(-324.797, 991.184, 71.708) },
  { key: "gspot_stairs", model: dt_gspot_stairs, pos: vec3(-573.897, 1374.25, 15.657) },
  { key: "gspot_stairs2", model: dt_gspot_stairs, pos: vec3(-367.067, 913.038, 16.058), rotate: 157.0 },
  { key: "cams_celldoor", model: od_celldoor02, pos: vec3(384.098, -505.893, 9.68), areaVisible: Interior.PoliceStation, heading: 0.0 },
  { key: "jetty_door_closed", model: ci_jetygatesclosed, pos: vec3(-116.738, 1027.729, 11.34) },
  { key: "cnt2_left_door", model: nhaitplatdr, pos: vec3(-981.114, 265.419, 8.939) },
  { key: "cnt2_right_door", model: nhaitplatdrr, pos: vec3(-981.114, 267.607, 8.937) },
  { key: "top_sexpad_doors", model: spad_dr_closed1, pos: vec3(465.375, 30.336, 33.181) },
  { key: "middle_sexpad_doors", model: spad_dr_closed2, pos: vec3(465.375, 30.336, 33.181) },
  { key: "bottom_sexpad_doors", model: spad_dr_closed3, pos: vec3(464.663, 30.336, 23.881) },
  { key: "photobuilding_closed", model: ph_build_dr_closed, pos: vec3(569.925, 52.0, 14.616), rotate: 270.0 },
  { key: "ice_gate", model: electricgate, pos: vec3(-973.664, -519.65, 10.092), heading: 98.5 },
  { key: "ice_door", model: icedoor, pos: vec3(-866.689, -572.095, 12.173) },
  { key: "biker_door", model: dts_bbdoor, pos: vec3(-598.017, 651.207, 12.025) },
  { key: "golf_gates", model: golf_gatesclosed, pos: vec3(107.671, 227.729, 20.634) },
  { key: "printworks_door", model: printdooor, pos: vec3(-1063.773, -278.932, 13.024) },
  { key: "bank_windows", model: unrocketed_win1, pos: vec3(-899.851, -341.061, 14.318), areaVisible: Interior.Bank },
  { key: "grill_1", model: bnk_grill01, pos: vec3(-899.214, -333.656, 21.233), areaVisible: Interior.Bank, noCollision: true, nonDynamic: true },
  { key: "grill_2", model: bnk_grill01, pos: vec3(-899.214, -348.466, 21.233), areaVisible: Interior.Bank, noCollision: true, nonDynamic: true },
  { key: "grill_3", model: bnk_grill01, pos: vec3(-907.307, -336.618, 23.987), areaVisible: Interior.Bank, noCollision: true, nonDynamic: true },
  { key: "grill_4", model: bnk_grill01, pos: vec3(-907.307, -345.504, 23.987), areaVisible: Interior.Bank, noCollision: true, nonDynamic: true },
  { key: "grill_5", model: bnk_grill01, pos: vec3(-915.401, -336.6184, 23.987), areaVisible: Interior.Bank, noCollision: true, nonDynamic: true },
  { key: "grill_6", model: bnk_grill01, pos: vec3(-915.401, -345.5, 23.987), areaVisible: Interior.Bank, noCollision: true, nonDynamic: true },
];

function cg(
  key: keyof typeof $, x: number, y: number, z: number, heading: number, model: number,
  color1 = -1, color2 = -1, forceSpawn = false, alarmChance = 0, lockedChance = 0, switchVal = 101
): CarGenDef {
  return { key, pos: vec3(x, y, z), heading, model, color1, color2, forceSpawn, alarmChance, lockedChance, minDelay: 0, maxDelay: 10000, switchVal };
}

function getCarGenerators(): CarGenDef[] {
  return [
    cg("gen_car163", -401.2715, -534.6655, 11.7534, 149.2032, ADMIRAL, 8, 8, false, 50, 0, 101),
    cg("gen_car162", -870.4673, -717.2427, 10.1069, 94.1213, VICECHEE),
    cg("gen_car161", -865.2949, 1158.3594, 9.8204, 2.347, LOVEFIST, -1, -1, false, 0, 0, 0),
    cg("gen_car160", -1034.8889, -1452.775, 10.7, 248.8739, FLATBED),
    cg("gen_car15", 403.0317, -178.5811, 5.7, 350.0462, DINGHY, -1, -1, false, 0, 0, 0),
    cg("gen_car38", 231.0536, -130.1794, 5.7, 357.5423, DINGHY, -1, -1, false, 0, 0, 0),
    cg("gen_car164", -853.6609, 1353.7854, 68.6104, 0.0, MAVERICK),
    cg("gen_car13", -69.2982, 72.6166, 5.7, 104.6175, PREDATOR, -1, -1, false, 0, 0, 0),
    cg("gen_car14", 237.4778, 302.2366, 5.7, 86.2011, TROPIC, -1, -1, false, 0, 0, 0),
    cg("gen_car16", -1268.2502, 83.833, 10.4182, 179.549, TRASH),
    cg("gen_car23", -870.2545, -353.9059, 10.0475, 357.8359, SECURICA, -1, -1, false, 0, 70, 101),
    cg("gen_car39", -1184.3601, -1312.62, 13.7274, 64.6821, BUS),
    cg("gen_car40", -1709.0242, -287.6807, 13.8276, 0.0, BARRACKS, -1, -1, false, 0, 10, 101),
    cg("gen_car47", -1742.6489, -214.2183, 13.8276, 102.0596, BARRACKS, -1, -1, false, 0, 30, 101),
    cg("gen_car124", -1701.3724, -234.7718, 13.8276, 87.8929, PATRIOT, 43, 72),
    cg("carshowroom_cargen", -1033.2114, -856.8564, 12.0452, 210.278, SENTINEL),
    cg("gen_car125", -1131.4, 1236.6, 8.4, 241.0, BLOODRB, -1, -1, true, 0, 0, 0),
    cg("gen_car126", -1115.4, 1265.1, 8.4, 238.0, BLOODRA, -1, -1, true, 0, 0, 0),
    cg("heli1_cargen", $.heli1x, $.heli1y, $.heli1z, 88.2256, SPARROW, -1, -1, false, 0, 0, 0),
    cg("heli2_cargen", $.heli2x, $.heli2y, $.heli2z, 0.0, SPARROW, -1, -1, false, 0, 0, 0),
    cg("heli3_cargen", $.heli3x, $.heli3y, $.heli3z, 0.0, SPARROW, -1, -1, false, 0, 0, 0),
    cg("heli4_cargen", $.heli4x, $.heli4y, $.heli4z, 180.0, SPARROW, -1, -1, false, 0, 0, 0),
    cg("gen_car3", 242.6, -1274.6, 10.0, 165.0, OCEANIC, 6, 1),
    cg("gen_car24", 11.5, -1382.0, 9.6, 261.0, -1),
    cg("gen_car27", 19.8, -991.8, 9.7, 0.0, -1),
    cg("gen_car28", -6.4, -991.3, 9.7, 180.0, -1),
    cg("gen_car29", 12.8, -1015.1, 9.7, 180.0, -1),
    cg("gen_car78", -35.7, -1013.6, 9.7, 0.0, -1, -1, -1, false, 20),
    cg("gen_car79", 81.3, -871.8, 9.7, 57.0, -1),
    cg("gen_car80", -7.1, -1205.1, 9.6, 181.0, PCJ600),
    cg("gen_car81", 37.9, -1320.4, 9.6, 355.0, HERMES),
    cg("gen_car8", 127.0, -1158.0, 32.0, 180.0, STALLION),
    cg("gen_car9", 507.4, -308.8, 12.8, 176.0, PCJ600),
    cg("gen_car10", 19.8, -1246.9, 10.1, 0.0, BANSHEE, -1, -1, false, 70),
    cg("gen_car30", 307.9, 1254.6, 27.5, 180.5, TOPFUN),
    cg("gen_car32", 277.4, -1175.3, 11.0, 350.0, -1, -1, -1, false, 30),
    cg("gen_car33", 278.8, -1074.0, 11.0, 172.0, -1, -1, -1, false, 30),
    cg("gen_car74", 365.3, -837.9, 11.0, 335.0, -1, -1, -1, false, 60),
    cg("gen_car82", 237.2, -1377.5, 10.9, 170.0, -1, -1, -1, false, 50),
    cg("gen_car83", 127.4, -818.5, 9.5, 250.6, FAGGIO, -1, -1, false, 0, 0, 0),
    cg("gen_car75", 382.2, -632.8, 11.0, 9.9, FAGGIO),
    cg("gen_car76", 235.7, -893.3, 11.0, 150.0, -1),
    cg("gen_car77", 150.6, -995.6, 11.0, 353.0, -1),
    cg("gen_car85", 122.3, -1107.7, 9.7, 175.0, -1),
    cg("gen_car34", -313.4, -1236.4, 5.0, 180.0, RIO),
    cg("gen_car35", -328.4, -1317.7, 5.0, 0.0, SPEEDER),
    cg("gen_car36", -286.8, -1353.1, 5.0, 90.0, REEFER),
    cg("gen_car37", -314.0, -1318.3, 5.0, 0.0, MARQUIS),
    cg("gen_car55", 376.9, 477.0, 11.2, 282.0, FAGGIO),
    cg("gen_car22", 718.465, 701.3998, 12.394, 320.7776, TOPFUN),
    cg("gen_car26", -256.6, -1275.4, 7.4, 348.0, PCJ600),
    cg("gen_car120", -236.6, -1374.6, 7.1, 280.3, CHEETAH),
    cg("gen_car121", -168.9, -1392.2, 3.1, 280.0, -1, -1, -1, false, 30),
    cg("gen_car122", -140.2, -1414.1, 3.1, 108.7, -1, -1, -1, false, 60),
    cg("gen_car123", -142.1, -1373.0, 3.1, 287.3, -1),
    cg("gen_car31", 393.9, -1736.4, 8.8, 249.6, CADDY),
    cg("gen_car102", 198.2, -504.9, 10.9, 90.0, -1),
    cg("gen_car103", 128.8, -515.2, 13.1, 270.0, -1),
    cg("gen_car104", 215.7, -418.6, 9.7, 170.0, -1),
    cg("gen_car105", 222.7, -351.1, 9.9, 73.0, -1),
    cg("gen_car106", 228.2, -222.2, 10.9, 250.0, -1),
    cg("gen_car107", 456.5, 2.8, 10.0, 97.4, -1),
    cg("gen_car108", 478.5, -15.9, 9.8, 99.7, -1, -1, -1, false, 20),
    cg("gen_car6", 413.8, 97.7, 10.5, 301.3, PIZZABOY),
    cg("gen_car84", 483.9, -42.8, 9.1, 0.0, RUMPO),
    cg("gen_car109", 301.2, 265.6, 15.3, 278.4, FREEWAY),
    cg("gen_car111", 286.3, 394.4, 12.3, 265.2, -1),
    cg("gen_car112", 573.0, 586.1, 12.5, 74.0, -1, -1, -1, false, 40),
    cg("gen_car113", 604.4, 758.8, 12.6, 90.0, -1),
    cg("gen_car114", 388.6, 834.5, 11.9, 273.0, FREEWAY),
    cg("gen_car115", 255.4, 1297.5, 16.5, 193.4, -1, -1, -1, false, 20),
    cg("gen_car116", 552.5, 1246.8, 15.9, 88.0, -1),
    cg("gen_car117", 555.1, 1032.6, 17.9, 9.0, -1),
    cg("gen_car118", 563.4, 1053.6, 17.6, 98.0, -1),
    cg("gen_car119", 430.3, 957.0, 12.3, 294.0, -1),
    cg("gen_car151", 309.2, 1204.4, 16.2, 91.0, -1),
    cg("gen_car41", -101.6, 1011.5, 11.5, 270.3, PACKER),
    cg("gen_car43", -36.8, 874.0, 11.1, 194.2, PATRIOT),
    cg("gen_car42", -6.4, 957.1, 9.4, 355.1, PCJ600),
    cg("gen_car100", -141.1, 1030.4, 5.5, 180.0, SKIMMER, -1, -1, true, 0, 0, 0),
    cg("gen_car159", 16.4, 1139.9, 18.5, 265.0, GANGBUR),
    cg("gen_car51", -363.0, -532.2, 12.0, 355.5, INFERNUS),
    cg("gen_car52", -394.7, -533.7, 12.0, 355.5, STRETCH),
    cg("gen_car158", -391.0, -573.0, 40.0, 355.5, MAVERICK, -1, -1, false, 0, 0, 0),
    cg("gen_car91", -221.3, -422.7, 11.2, 90.0, CHEETAH),
    cg("gen_car93", -492.8, -429.4, 10.6, 0.0, STINGER),
    cg("gen_car94", -558.8, -450.7, 10.4, 0.0, BANSHEE),
    cg("gen_car95", -678.8, -415.1, 9.5, 0.0, ADMIRAL),
    cg("gen_car96", -593.6, -318.3, 10.4, 130.0, LANDSTAL),
    cg("gen_car97", -523.8, -295.8, 9.7, 180.0, INFERNUS),
    cg("gen_car98", -388.6, -287.7, 9.6, 270.0, PHEONIX),
    cg("gen_car99", -267.0, -303.6, 9.5, 160.0, COMET),
    cg("gen_car5", -350.8, -534.9, 11.4, 86.5, PIZZABOY, -1, -1, false, 0, 0, 0),
    cg("gen_car44", -751.5, -1359.4, 10.6, 69.0, LINERUN),
    cg("gen_car45", -717.2, -1462.2, 10.3, 0.0, PONY),
    cg("gen_car48", -741.7, -1549.5, 11.5, 336.0, RUMPO),
    cg("gen_car49", -898.9971, -1462.0464, 10.94, 10.8204, BOXVILLE),
    cg("gen_car50", -946.3, -1379.5, 11.5, 69.0, PACKER),
    cg("gen_car61", -947.7, -1264.1, 11.3, 164.0, BENSON),
    cg("gen_car153", -592.3, -1510.3, 5.0, 250.0, JETMAX, -1, -1, true, 0, 0, 0),
    cg("gen_car154", -576.4, -1505.2, 5.0, 250.0, SQUALO, -1, -1, true, 0, 0, 0),
    cg("gen_car156", -755.9, -1077.5, 5.0, 0.0, COASTG),
    cg("gen_car86", 643.4, -208.1, 9.5, 33.0, BFINJECT),
    cg("gen_car1", -1003.1, 207.4, 11.0, 166.6, KAUFMAN, -1, -1, true),
    cg("gen_car4", -1028.2, 82.2, 11.2, 171.9, PIZZABOY),
    cg("gen_car53", -1107.6, 292.9, 11.5, 268.3, PATRIOT),
    cg("gen_car54", -964.94, 133.54, 8.23, 271.61, VOODOO),
    cg("gen_car12", -867.6105, -572.2039, 10.11294, 277.5232, MRWHOOP, -1, -1, true, 0, 0, 0),
    cg("gen_car2", -904.2, 808.9, 10.5, 269.6, PIZZABOY),
    cg("gen_car17", -426.0, 1412.5, 10.5, 80.0, LANDSTAL),
    cg("gen_car157", -425.8, 1407.0, 9.8, 80.0, SANCHEZ),
    cg("gen_car46", -872.843, 692.633, 10.997, 359.746, FBICAR),
    cg("gen_car56", -592.301, 655.117, 10.06, 9.794, ANGEL, -1, -1, true),
    cg("gen_car152", -589.212, 655.117, 10.06, 9.794, ANGEL),
    cg("gen_car101", -596.17, 676.928, 11.271, 180.0, PCJ600),
    cg("gen_car127", -756.7, 976.3, 10.4, 0.0, -1),
    cg("gen_car128", -803.3, 964.1, 10.4, 270.0, -1),
    cg("gen_car129", -752.6, 1003.0, 10.4, 0.0, -1),
    cg("gen_car130", -781.5, 996.5, 10.4, 90.0, -1),
    cg("gen_car131", -772.7, 1031.8, 10.4, 270.0, -1),
    cg("gen_car132", -781.7, 1077.9, 10.4, 90.0, -1),
    cg("gen_car133", -821.7, 563.4, 10.5, 0.0, -1),
    cg("gen_car134", -851.0, 581.3, 10.5, 180.0, -1),
    cg("gen_car135", -869.5, 533.0, 10.5, 180.0, -1),
    cg("gen_car136", -821.6, 499.7, 10.5, 90.0, -1),
    cg("gen_car137", -1324.5, 1137.0, 9.3, 180.0, -1),
    cg("gen_car138", -1353.8, 1158.0, 9.3, 0.0, -1),
    cg("gen_car139", -1444.8, 1162.7, 9.3, 160.0, -1),
    cg("gen_car140", -1543.8, 1227.0, 9.3, 30.0, -1),
    cg("gen_car141", -1562.9, 1282.4, 9.3, 98.0, -1),
    cg("gen_car142", -1587.7, 1313.8, 9.3, 87.0, -1),
    cg("gen_car143", -1568.1, 1351.0, 9.3, 261.9, -1),
    cg("gen_car144", -1562.7, 1406.9, 9.3, 150.1, -1),
    cg("gen_car145", -1445.3, 1499.0, 9.3, 20.6, -1),
    cg("gen_car146", -1349.1, 1503.7, 9.3, 180.0, -1),
    cg("gen_car147", -1318.7, 1524.1, 9.3, 180.0, -1),
    cg("gen_car92", -469.0, 1123.5, 64.7, 270.0, VCNMAV),
    cg("gen_car20", 386.0, 1227.0, 19.4, 90.0, INFERNUS, -1, -1, true, 80),
    cg("gen_car19", -1377.7, -961.4, 14.4, 177.9, PACKER),
    cg("gen_car18", -1142.5, -939.3, 14.6, 89.6, SENTXS),
    cg("gen_car21", -1235.171, -1235.171, 14.77, 337.839, TOPFUN),
    cg("gen_car62", -1414.8, -1268.1, 13.9, 40.0, BAGGAGE),
    cg("gen_car63", -1474.9, -961.7, 13.9, 282.0, BAGGAGE),
    cg("gen_car64", -1808.5, -1090.8, 13.9, 274.0, BAGGAGE),
    cg("gen_car65", -1533.3, -805.9, 13.9, 178.0, BAGGAGE),
    cg("gen_car66", -1584.2, -656.4, 14.0, 0.0, -1),
    cg("gen_car67", -1606.5, -633.8, 14.0, 180.0, -1, -1, -1, false, 20),
    cg("gen_car68", -1628.0, -667.0, 14.0, 180.0, -1),
    cg("gen_car69", -1637.5, -624.6, 14.0, 0.0, -1, -1, -1, false, 30),
    cg("gen_car70", -1659.6, -646.4, 14.0, 180.0, -1),
    cg("gen_car71", -1706.0, -655.9, 14.0, 90.0, -1, -1, -1, false, 30),
    cg("gen_car72", -1691.5, -614.8, 14.0, 0.0, -1, -1, -1, false, 50),
    cg("gen_car73", -1573.3, -614.7, 14.0, 0.0, -1),
    cg("gen_car57", 516.1, 503.1, 10.5, 0.0, POLICE, -1, -1, false, 0, 30),
    cg("gen_car90", 493.2045, 503.683, 10.4612, 179.9753, ENFORCER, -1, -1, false, 0, 40),
    cg("gen_car58", 355.7, -511.4, 11.6, 320.0, POLICE, -1, -1, false, 0, 30),
    cg("gen_car87", 372.3, -525.7, 11.6, 140.0, POLICE, -1, -1, false, 0, 30),
    cg("gen_car59", -855.4, -665.4, 10.6, 0.0, POLICE, -1, -1, false, 0, 30),
    cg("gen_car89", -844.8, -675.6, 10.6, 90.0, POLICE, -1, -1, false, 0, 30),
    cg("gen_car25", -665.2, 777.6, 11.0, 180.0, POLICE, -1, -1, false, 0, 10),
    cg("gen_car7", 472.5, 701.2, 10.5, 90.0, AMBULAN, -1, -1, false, 0, 10),
    cg("gen_car11", -111.9, -949.9, 10.2, 280.0, AMBULAN, -1, -1, false, 0, 10),
    cg("gen_car60", -776.1, 1135.1, 11.5, 0.0, AMBULAN, -1, -1, false, 0, 10),
    cg("gen_car88", -694.9, 917.3, 10.8, 270.0, FIRETRUK),
    cg("gen_car155", 114.6977, 252.3439, 20.6832, 105.6803, COMET),
    cg("buddys_lambo", -363.0, -532.2, 12.0, 0.0, infernus, 1, 1, true, 0, 0, 0),
    cg("gen_car110", -1003.1, 207.4, 11.0, 166.6, zebra, -1, -1, false, 0, 0, 0),
    cg("police_chopper", -614.0, 804.0, 30.0, 0.0, polmav),
  ];
}

const WORLD_PICKUPS: PickupDef[] = [
  // Weapons
  { key: "chainsaw1", model: chnsaw, type: PickupType.OnStreet, pos: vec3(30.0, -1330.9, 13.0) },
  { key: "gun_beach1", model: bat, type: PickupType.OnStreet, pos: vec3(206.7, -1254.4, 12.0) },
  { key: "gun_beach2", model: colt45, type: PickupType.OnStreetSlow, ammo: 34, pos: vec3(-228.4, -1318.2, 9.1) },
  { key: "gun_beach3", model: colt45, type: PickupType.OnStreetSlow, ammo: 34, pos: vec3(340.5, -249.5, 12.5) },
  { key: "gun_beach4", model: chromegun, type: PickupType.OnStreetSlow, ammo: 16, pos: vec3(42.3, -959.2, 21.8) },
  { key: "gun_beach5", model: chromegun, type: PickupType.OnStreetSlow, ammo: 16, pos: vec3(568.9, -449.3, 11.1) },
  { key: "gun_beach6", model: tec9, type: PickupType.OnStreetSlow, ammo: 100, pos: vec3(287.9, 50.7, 10.8) },
  { key: "gun_beach7", model: grenade, type: PickupType.OnStreetSlow, ammo: 4, pos: vec3(362.2, -500.5, 12.3) },
  { key: "gun_beach8", model: cleaver, type: PickupType.OnStreetSlow, pos: vec3(402.6, 102.5, 11.4) },
  { key: "gun_beach9", model: ruger, type: PickupType.OnStreetSlow, ammo: 60, pos: vec3(418.9, 589.9, 18.3) },
  { key: "gun_beach10", model: katana, type: PickupType.OnStreetSlow, pos: vec3(476.9, 1014.9, 19.2) },
  { key: "gun_beach11", model: nitestick, type: PickupType.OnStreetSlow, pos: vec3(402.4, -488.3, 12.4) },
  { key: "gun_beach13", model: brassknuckle, type: PickupType.OnStreetSlow, pos: vec3(224.0, -1207.5, 11.0) },
  { key: "gun_beach14", model: knifecur, type: PickupType.OnStreetSlow, pos: vec3(118.7, -1546.1, 10.8) },
  { key: "gun_beach15", model: machete, type: PickupType.OnStreetSlow, pos: vec3(56.6, -459.3, 11.4) },
  { key: "gun_beach16", model: uzi, type: PickupType.OnStreetSlow, ammo: 60, pos: vec3(5.4, -1277.0, 10.4) },
  { key: "gun_beach17", model: uzi, type: PickupType.OnStreetSlow, ammo: 60, pos: vec3(157.0, -895.3, 12.3) },
  { key: "gun_beach12", model: bomb, type: PickupType.OnStreetSlow, ammo: 4, pos: vec3(556.6, 207.4, 14.5) },
  { key: "prawn_gun1", model: m4, type: PickupType.OnStreetSlow, ammo: 60, pos: vec3(-32.8, 1019.2, 13.0) },
  { key: "prawn_gun2", model: uzi, type: PickupType.OnStreetSlow, ammo: 60, pos: vec3(17.3, 1145.7, 23.5) },
  { key: "golf_gun1", model: golfclub, type: PickupType.OnStreet, pos: vec3(95.0, 279.2, 21.8) },
  { key: "star_gun1", model: flame, type: PickupType.OnStreetSlow, ammo: 300, pos: vec3(-546.0, -418.9, 9.8) },
  { key: "star_gun2", model: 7, type: PickupType.OnStreetSlow, ammo: 20, pos: vec3(-476.4, -571.2, 12.9) },
  { key: "star_gun5", model: katana, type: PickupType.OnStreetSlow, pos: vec3(-554.11, -547.7, 10.7) },
  { key: "gun_main1", model: molotov, type: PickupType.OnStreetSlow, ammo: 4, pos: vec3(-755.7, 1347.5, 11.8) },
  { key: "gun_main2", model: uzi, type: PickupType.OnStreetSlow, ammo: 60, pos: vec3(-545.8, 694.6, 11.0) },
  { key: "gun_main3", model: m4, type: PickupType.OnStreetSlow, ammo: 60, pos: vec3(-980.4, 118.7, 9.3) },
  { key: "gun_main4", model: m4, type: PickupType.OnStreetSlow, ammo: 60, pos: vec3(-1221.0, -641.6, 11.7) },
  { key: "gun_main5", model: 7, type: PickupType.OnStreetSlow, ammo: 20, pos: vec3(-742.1, -949.9, 9.9) },
  { key: "gun_main6", model: rocketla, type: PickupType.OnStreetSlow, ammo: 4, pos: vec3(-995.1, -1178.1, 13.6) },
  { key: "gun_main7", model: ingramsl, type: PickupType.OnStreetSlow, ammo: 60, pos: vec3(-713.3, -1466.0, 11.2) },
  { key: "gun_main8", model: flame, type: PickupType.OnStreetSlow, ammo: 300, pos: vec3(-1015.1, -1392.9, 11.5) },
  { key: "gun_main9", model: shotgspa, type: PickupType.OnStreetSlow, ammo: 14, pos: vec3(-1359.0, -742.2, 14.9) },
  { key: "gun_main10", model: M60, type: PickupType.OnStreetSlow, ammo: 100, pos: vec3(-1744.9, -288.9, 29.7) },
  { key: "gun_main11", model: grenade, type: PickupType.OnStreetSlow, ammo: 4, pos: vec3(-939.8, -464.9, 10.9) },
  { key: "gun_main12", model: python, type: PickupType.OnStreetSlow, ammo: 12, pos: vec3(-1182.7, -61.1, 11.4) },
  { key: "gun_main13", model: buddyshot, type: PickupType.OnStreetSlow, ammo: 10, pos: vec3(-1305.2, 177.1, 11.4) },
  { key: "gun_main14", model: laser, type: PickupType.OnStreetSlow, ammo: 14, pos: vec3(-1114.3, -602.0, 26.0) },

  // Health
  { key: "beach_health1", model: health, type: PickupType.InShop, pos: vec3(-113.2, -975.7, 10.4) },
  { key: "beach_health2", model: health, type: PickupType.OnStreetSlow, pos: vec3(-225.1, -1158.1, 9.1) },
  { key: "beach_health3", model: health, type: PickupType.OnStreetSlow, pos: vec3(456.2, -471.4, 16.6) },
  { key: "beach_health4", model: health, type: PickupType.OnStreetSlow, pos: vec3(377.4, 467.7, 11.6) },
  { key: "beach_health5", model: health, type: PickupType.InShop, pos: vec3(469.6, 697.4, 11.7) },
  { key: "beach_health8", model: health, type: PickupType.OnStreetSlow, pos: vec3(385.3, 1210.9, 19.4) },
  { key: "beach_health9", model: health, type: PickupType.InShop, pos: vec3(384.3, 756.6, 11.7) },
  { key: "porn_health1", model: health, type: PickupType.OnStreetSlow, pos: vec3(10.7, 1099.0, 16.6) },
  { key: "golf_health1", model: health, type: PickupType.OnStreetSlow, pos: vec3(85.3, 402.7, 19.8) },
  { key: "star_health1", model: health, type: PickupType.OnStreetSlow, pos: vec3(-711.7, -501.7, 11.3) },
  { key: "star_health2", model: health, type: PickupType.OnStreetSlow, pos: vec3(-404.0, -588.0, 11.6) },
  { key: "health_pickup", model: health, type: PickupType.OnStreet, pos: vec3(-406.2503, -566.4947, 19.5804) },
  { key: "main_health1", model: health, type: PickupType.OnStreetSlow, pos: vec3(-478.1, 1438.5, 16.1) },
  { key: "main_health2", model: health, type: PickupType.OnStreetSlow, pos: vec3(-675.0, 1263.3, 25.1) },
  { key: "main_health3", model: health, type: PickupType.OnStreetSlow, pos: vec3(-821.8, 1144.8, 26.1) },
  { key: "main_health4", model: health, type: PickupType.OnStreetSlow, pos: vec3(-1139.4, 55.4, 11.2) },
  { key: "main_health5", model: health, type: PickupType.OnStreetSlow, pos: vec3(-1290.9, 91.9, 26.9) },
  { key: "main_health6", model: health, type: PickupType.InShop, pos: vec3(-885.4, -483.4, 13.1) },
  { key: "main_health7", model: health, type: PickupType.OnStreetSlow, pos: vec3(-925.1, -638.3, 16.0) },
  { key: "main_health9", model: health, type: PickupType.OnStreetSlow, pos: vec3(-692.4, -1283.8, 11.1) },
  { key: "main_health10", model: health, type: PickupType.OnStreetSlow, pos: vec3(-655.1, -1506.3, 8.1) },
  { key: "main_health11", model: health, type: PickupType.OnStreetSlow, pos: vec3(-1399.4, -865.9, 20.9) },
  { key: "main_health12", model: health, type: PickupType.InShop, pos: vec3(-822.6, 1137.3, 12.4) },
  { key: "main_health13", model: health, type: PickupType.InShop, pos: vec3(-851.4, -78.8, 11.5) },
  { key: "main_health14", model: health, type: PickupType.InShop, pos: vec3(-834.2, 740.6, 11.3) },

  // Armour
  { key: "beach_arm1", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(4.9, -1239.2, 19.2) },
  { key: "beach_arm2", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(205.7, -885.7, 12.2) },
  { key: "beach_arm3", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(148.8, -349.9, 8.7) },
  { key: "beach_arm4", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(520.2, -171.2, 13.9) },
  { key: "beach_arm5", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(430.8, 162.1, 11.8) },
  { key: "beach_arm6", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(416.1, 517.7, 11.2) },
  { key: "beach_arm7", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(350.2, 884.8, 25.5) },
  { key: "beach_arm8", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(535.3, 1214.1, 18.9) },
  { key: "porn_arm1", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(42.8, 951.1, 11.0) },
  { key: "golf_arm2", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(-70.8, 510.6, 11.6) },
  { key: "main_arm1", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(-1695.6, -289.4, 29.7) },
  { key: "main_arm2", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(-567.6, 1370.36, 16.4) },
  { key: "main_arm3", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(-921.9, 722.9, 11.0) },
  { key: "main_arm5", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(-1058.9, -240.6, 18.2) },
  { key: "main_arm8", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(-625.5, 622.2, 11.7) },
  { key: "main_arm10", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(-733.5, -1294.7, 12.4) },
  { key: "main_arm11", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(-1177.0, -915.3, 14.9) },
  { key: "main_arm4", model: bodyarmour, type: PickupType.OnStreetSlow, pos: vec3(-1171.0, -457.4, 10.7) },

  // Adrenaline
  { key: "beach_adrn1", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(-37.7, -938.3, 10.5) },
  { key: "beach_adrn2", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(471.1, -444.1, 10.6) },
  { key: "beach_adrn3", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(448.6, 16.6, 11.0) },
  { key: "beach_adrn4", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(425.6, 221.1, 16.2) },
  { key: "beach_adrn5", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(428.4, 947.5, 13.2) },
  { key: "beach_adrn6", model: adrenaline, type: PickupType.InShop, pos: vec3(385.6, 752.3, 11.7) },
  { key: "star_adrn1", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(-366.6, -500.3, 11.3) },
  { key: "star_adrn2", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(-342.2, -591.5, 36.9) },
  { key: "main_adrn1", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(-381.2, 1065.2, 13.0) },
  { key: "main_adrn2", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(-730.1, 1226.3, 24.2) },
  { key: "main_adrn3", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(-1095.1, 99.4, 12.3) },
  { key: "main_adrn4", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(-967.1, -62.6, 11.0) },
  { key: "main_adrn5", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(-1022.1, -547.0, 11.2) },
  { key: "main_adrn6", model: adrenaline, type: PickupType.OnStreetSlow, pos: vec3(-882.0, 111.2, 9.3) },
  { key: "main_adrn7", model: adrenaline, type: PickupType.InShop, pos: vec3(-857.1, -83.6, 11.5) },
  { key: "main_adrn8", model: adrenaline, type: PickupType.InShop, pos: vec3(-839.0, 740.6, 11.3) },
];

const HIDDEN_PACKAGES: Array<[number, number, number]> = [
  // Beach (40)
  [479.6, -1718.5, 15.6], [708.4, -498.2, 12.3], [-213.0, -1647.1, 13.1], [-368.4, -1733.2, 11.6], [-104.3, -1600.3, 10.4],
  [-234.7, -1082.6, 13.6], [88.0, -991.7, 19.1], [205.4, -888.9, 12.1], [183.1, -652.9, 10.8], [370.9, -469.5, 13.8],
  [298.8, -278.5, 11.9], [321.8, -774.3, 22.8], [491.8, -45.3, 10.0], [472.8, 116.0, 11.2], [379.6, 212.9, 11.3],
  [290.1, 295.4, 13.5], [470.9, 1123.6, 24.5], [407.6, 1018.2, 25.3], [561.6, 1157.1, 18.9], [891.8, 873.8, 16.4],
  [353.7, -564.3, 56.4], [306.9, 1177.5, 17.4], [271.3, 932.9, 9.8], [328.7, 717.2, 22.8], [473.3, 16.4, 33.0],
  [352.5, 282.2, 19.6], [70.1, -479.6, 13.6], [53.6, -446.5, 7.6], [266.3, -249.9, 36.1], [413.9, 1217.4, 18.4],
  [-172.4, -1341.3, 3.9], [-233.1, -931.2, 9.8], [69.7, -796.6, 11.7], [107.5, -551.9, 14.7], [233.9, -132.2, 8.0],
  [424.5, 89.3, 11.3], [401.6, 431.1, 11.4], [193.9, 678.8, 12.9], [589.4, 36.0, 16.7], [519.9, -135.4, 35.2],
  // Prawn Island (5)
  [-41.8, 922.4, 19.4], [-16.1, 991.7, 10.9], [60.7, 916.5, 10.8], [-68.9, 1124.0, 17.0], [82.7, 1113.8, 18.7],
  // Golf Island (5)
  [70.5, 599.3, 14.5], [162.4, 246.4, 12.2], [43.1, -150.9, 12.2], [-46.6, 257.7, 24.5], [43.4, -15.0, 17.3],
  // Star Island (5)
  [-236.9, -588.1, 10.3], [-519.0, -599.3, 10.3], [-580.5, -422.6, 19.8], [-310.4, -415.5, 10.1], [-245.4, -323.8, 10.2],
  // Mainland (45)
  [-246.9, 1219.5, 10.9], [-451.0, 1286.6, 12.6], [-764.3, 1266.0, 11.5], [-1550.1, 1403.1, 8.7], [-790.8, 1119.4, 9.8],
  [-451.5, 1119.7, 61.7], [-567.4, 776.1, 22.8], [-898.7, 430.4, 10.9], [-979.2, 266.7, 8.9], [-856.3, 228.5, 12.9],
  [-1072.5, 351.7, 11.2], [-1161.6, 431.1, 11.0], [-975.1, 191.9, 12.6], [-1033.4, 44.0, 11.1], [-994.0, -250.3, 10.7],
  [-1104.9, -120.9, 20.1], [-1131.6, -355.4, 15.0], [-1195.2, -317.7, 10.9], [-1093.7, -600.1, 26.0], [-1179.9, -576.3, 12.0],
  [-1018.2, -874.1, 17.9], [-855.3, -631.8, 11.3], [-1179.2, -718.8, 22.8], [-802.9, -1184.6, 11.1], [-620.8, -1342.4, 16.3],
  [-1024.6, -1494.6, 19.4], [-1090.2, -1199.2, 11.2], [-829.2, -1461.0, 12.6], [-1160.6, -1333.8, 14.9], [-1369.3, -1255.7, 18.2],
  [-1280.9, -1146.5, 22.2], [-1773.8, -1053.2, 14.8], [-1187.3, -1041.4, 14.8], [-1477.3, -881.0, 32.4], [-1561.8, -1059.5, 14.8],
  [-1349.1, -1090.4, 24.5], [-1567.3, -1055.5, 21.3], [-1366.4, -928.0, 20.8], [-1523.5, -819.1, 14.8], [-1829.1, -887.6, 14.8],
  [-1726.5, -419.2, 14.8], [-1737.2, -299.2, 14.8], [-1328.0, -537.1, 13.9], [-1063.5, -965.5, 14.8], [-1265.8, -1346.9, 29.6],
];

const COP_SET_PIECES: Array<[SetPieceType, number, number, number, number, number, number, number, number, number, number, number, number]> = [
  [SetPieceType.TwoCopCarsInAlley, 225.0, -1244.0, 227.4, -1248.5, 249.0, -1255.0, 246.0, -1250.6, 208.4, -1238.4, 209.6, -1243.5],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, 235.3, -1299.6, 261.1, -1270.7, 212.2, -1309.6, 228.0, -1311.3, 221.2, -1309.6, 228.0, -1311.3],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, 220.0, -1144.0, 232.0, -1136.0, 190.5, -1101.5, 185.5, -1122.7, 278.8, -1112.0, 269.0, -1140.5],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -112.5, -1275.0, -120.5, -1267.0, -37.7, -1244.15, -36.7, -1270.0, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.CarRammingPlayerFromSide, 324.0, -735.5, 332.0, -727.5, 361.6, -715.0, 338.6, -705.5, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.CarRammingPlayerFromSide, 385.6, -602.2, 377.6, -594.2, 374.6, -559.0, 394.6, -571.5, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.CarRammingPlayerFromSide, 146.6, -450.2, 154.6, -440.2, 183.9, -480.0, 184.6, -447.5, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.CarRammingPlayerFromSide, 250.6, -457.2, 240.6, -449.2, 346.8, -466.4, 311.5, -461.5, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.TwoCarsRammingPlayerFromSide, 171.0, -549.2, 179.0, -557.2, 161.8, -693.4, 168.5, -650.5, 169.5, -693.4, 173.0, -660.0],
  [SetPieceType.CarBlockingPlayerFromSide, 305.6, -183.2, 315.6, -191.2, 269.2, -197.8, 276.6, -180.5, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, 316.5, -65.0, 322.5, -58.0, 296.5, 6.9, 315.7, -11.0, 369.5, 12.2, 342.0, -9.7],
  [SetPieceType.TwoCarsRammingPlayerFromSide, 364.0, 236.2, 372.0, 244.2, 336.1, 271.4, 337.8, 249.5, 401.5, 213.4, 401.0, 234.0],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, 364.5, 169.0, 372.5, 177.0, 406.7, 151.15, 398.7, 170.0, 326.5, 182.4, 346.0, 164.3],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -87.0, -937.0, -99.0, -947.0, -136.0, -912.15, -115.0, -901.6, -56.0, -875.0, -95.5, -893.3],
  [SetPieceType.TwoCarsRammingPlayerFromSide, 536.0, 696.2, 546.0, 706.2, 516.0, 753.6, 541.5, 753.5, 506.2, 654.4, 534.0, 657.0],
  [SetPieceType.CarBlockingPlayerFromSide, 314.0, 906.0, 322.0, 914.0, 348.3, 864.0, 316.0, 870.8, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.TwoCarsRammingPlayerFromSide, 356.0, 748.0, 364.0, 756.0, 335.0, 667.6, 356.2, 685.2, 388.5, 846.2, 366.0, 828.0],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -34.0, 1041.0, -26.0, 1049.0, 23.3, 1075.0, 28.0, 1030.8, 35.5, 993.4, 39.0, 1023.3],
  [SetPieceType.CarBlockingPlayerFromSide, 16.0, 930.0, 24.0, 938.0, 28.3, 874.0, 10.0, 881.8, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -368.0, -480.0, -378.0, -490.0, -253.5, -439.0, -252.5, -470.5, -451.2, -452.4, -442.0, -480.0],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -533.0, -480.0, -543.0, -490.0, -647.0, -449.0, -637.5, -481.5, -451.2, -452.4, -457.0, -480.0],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -255.0, -435.0, -245.0, -443.0, -210.8, -470.0, -241.5, -472.0, -298.2, -485.0, -257.0, -477.5],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -645.0, -446.0, -637.0, -454.0, -610.8, -482.0, -635.5, -472.0, -684.2, -492.0, -651.0, -480.5],
  [SetPieceType.CarRammingPlayerFromSide, -790.0, -1490.2, -798.0, -1498.2, -815.8, -1450.5, -822.0, -1469.0, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -809.0, -1436.7, -800.0, -1428.0, -853.3, -1466.0, -824.5, -1474.8, -808.5, -1382.4, -788.0, -1392.3],
  [SetPieceType.TwoCarsRammingPlayerFromSide, -870.0, -1335.7, -862.0, -1327.0, -902.3, -1343.0, -882.5, -1348.8, -880.5, -1297.4, -860.0, -1307.3],
  [SetPieceType.CarRammingPlayerFromSide, -924.0, -1248.0, -916.0, -1240.0, -909.8, -1270.5, -920.0, -1265.0, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.CarRammingPlayerFromSide, -1224.0, -788.0, -1216.0, -780.0, -1260.8, -737.5, -1258.0, -780.0, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.CarRammingPlayerFromSide, -884.0, -1070.0, -876.0, -1078.0, -925.0, -1044.5, -901.0, -1074.0, -189.5, -1295.4, -190.0, -1279.3],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -1130.0, -711.7, -1138.0, -719.7, -1111.3, -683.0, -1134.5, -686.4, -1166.0, -691.4, -1144.7, -690.3],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -986.0, -713.0, -978.0, -721.0, -1011.8, -577.4, -989.7, -575.4, -945.5, -660.0, -969.4, -661.6],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -1012.0, -392.0, -1004.0, -384.0, -1044.3, -337.8, -1023.7, -336.4, -975.0, -444.0, -1000.4, -445.6],
  [SetPieceType.TwoCarsBlockingPlayerFromSide, -1112.0, -372.0, -1104.0, -364.0, -1078.3, -337.0, -1101.5, -339.4, -1138.0, -348.4, -1117.3, -346.3],
];

function initMissionAndWorldFlags(): void {
  $.mission_trigger_wait_time = 250;
  $.one_sixteenth = 0.0625;
  $.one_thirtysecond = $.one_sixteenth / 2.0;
  $.one_sixtyfourth = $.one_thirtysecond / 2.0;
  $.blob_flag = 0;
  $.day_flag = 0;
  $.day_counter = 0;
  $.hours_s = 0;
  $.minutes_s = 0;
  $.flag_stadium_doors = 0;
  $.button_pressed = 0;
  $.skip_flag = 0;
  $.print_save_game_help = 0;
  $.print_first_help = 0;
  $.print_help_for_radar = 0;
  $.import_car_generator1_created = 0;
  $.import_car_generator2_created = 0;
  $.import_car_generator3_created = 0;
  $.import_car_generator4_created = 0;
  $.switch_off_starfish_gates = 0;
  $.print_help_for_jacking = 0;
  $.played_reminder_help = 0;
  $.car_help_played = 0;
  $.remove_mansion_pickup = 0;
  $.drive_by_help = 0;
  $.goto_hotel_contact_blip = 0 as any;
  $.bike_help = 0;
  $.flag_kickstart_passed_1stime = 0;
  $.flag_intro_passed = 0;
  $.flag_hotel_mission1_passed = 0;
  $.flag_lawyer_mission1_passed = 0;
  $.flag_lawyer_mission2_passed = 0;
  $.flag_lawyer_mission3_passed = 0;
  $.flag_lawyer_mission4_passed = 0;
  $.flag_general_mission1_passed = 0;
  $.flag_general_mission2_passed = 0;
  $.flag_general_mission3_passed = 0;
  $.flag_general_mission4_passed = 0;
  $.flag_general_mission5_passed = 0;
  $.flag_baron_mission1_passed = 0;
  $.flag_baron_mission2_passed = 0;
  $.flag_baron_mission3_passed = 0;
  $.flag_baron_mission4_passed = 0;
  $.flag_baron_mission5_passed = 0;
  $.start_baron1_script_flag = 0;
  $.flag_kent_mission1_passed = 0;
  $.flag_sergio_mission1_passed = 0;
  $.flag_sergio_mission2_passed = 0;
  $.flag_sergio_mission3_passed = 0;
  $.flag_bankjob_mission1_passed = 0;
  $.flag_bankjob_mission2_passed = 0;
  $.flag_bankjob_mission3_passed = 0;
  $.flag_bankjob_mission4_passed = 0;
  $.flag_porn_mission1_passed = 0;
  $.flag_porn_mission2_passed = 0;
  $.flag_porn_mission3_passed = 0;
  $.flag_porn_mission4_passed = 0;
  $.flag_protect_mission1_passed = 0;
  $.flag_protect_mission2_passed = 0;
  $.flag_finale_mission1_passed = 0;
  $.flag_finale_mission2_passed = 0;
  $.flag_counter_mission1_passed = 0;
  $.flag_counter_mission2_passed = 0;
  $.flag_bikers_mission1_passed = 0;
  $.flag_bikers_mission2_passed = 0;
  $.flag_bikers_mission3_passed = 0;
  $.flag_cuban_mission1_passed = 0;
  $.flag_cuban_mission2_passed = 0;
  $.flag_cuban_mission3_passed = 0;
  $.flag_cuban_mission4_passed = 0;
  $.flag_haitian_mission1_passed = 0;
  $.flag_haitian_mission2_passed = 0;
  $.flag_haitian_mission3_passed = 0;
  $.flag_rock_mission1_passed = 0;
  $.flag_rock_mission2_passed = 0;
  $.flag_rock_mission3_passed = 0;
  $.flag_rock_mission4_passed = 0;
  $.counter_number_of_bat_assin_done = 0;
  $.counter_number_of_sniper_assin_done = 0;
  $.flag_assin_mission1_passed = 0;
  $.flag_assin_mission2_passed = 0;
  $.flag_assin_mission3_passed = 0;
  $.flag_assin_mission4_passed = 0;
  $.flag_assin_mission5_passed = 0;
  $.counter_number_of_car_assin_done = 0;
  $.flag_taxicut_mission1_passed = 0;
  $.flag_taxiwar_mission1_passed = 0;
  $.flag_taxiwar_mission2_passed = 0;
  $.flag_taxiwar_mission3_passed = 0;
  $.created_players_cab = 0;
  ONMISSION = 0;
  $.flag_player_on_oddjob = 0;
  $.ambulance_pager_flag = 0;
  $.total_saved_peds = 0;
  $.total_fires_exting = 0;
  $.flag_icecream_mission1_passed = 0;
  $.got_siren_help_before = 0;
  $.passed_usj_counter = 0;
  $.been_in_a_gang_car1_before = 0;
  $.flag_player_on_gang_car1_mission = 0;
  $.been_in_a_gang_car2_before = 0;
  $.flag_player_on_gang_car2_mission = 0;
  $.been_in_a_gang_car3_before = 0;
  $.flag_player_on_gang_car3_mission = 0;
  $.been_in_a_gang_car4_before = 0;
  $.flag_player_on_gang_car4_mission = 0;
  $.been_in_a_garbage_truck_before = 0;
  $.flag_player_on_garbage_mission = 0;
  $.flag_just_done_carbomb_mission = 0;
  $.flag_just_done_speed_mission = 0;
  $.flag_icecut_mission1_passed = 0;
  $.flag_intro1_before = 0;
  $.flag_intro2_before = 0;
  $.flag_intro3_before = 0;
  $.flag_intro_carpark1_before = 0;
  $.flag_4x4_mission1_passed = 0;
  $.flag_4x4_mission2_passed = 0;
  $.flag_4x4_mission3_passed = 0;
  $.flag_carpark1_passed = 0;
  $.flag_4x4one_trigger = 0;
  $.flag_4x4two_trigger = 0;
  $.flag_4x4three_trigger = 0;
  $.flag_carpark1_trigger = 0;
  $.flag_launch_4x4_1_ok = 0;
  $.flag_kickstart_mission1_passed = 0;
  $.kick_trigger = 0;
  $.flag_bmx_1_passed = 0;
  $.flag_bmx_2_passed = 0;
  $.flag_bmx_3_passed = 0;
  $.bmx_1_x = -425.0;
  $.bmx_1_y = 1410.0;
  $.bmx_1_z = 10.0;
  $.flag_taxi1_mission_launched = 0;
  $.been_in_a_taxi_before = 0;
  $.been_in_taxi1_before = 0;
  $.taxi_passed = 0;
  $.done_taxi_help = 0;
  $.new_taxi_created_before = 0;
  $.flag_just_done_rc_mission = 0;
  $.rec_rc1 = 0;
  $.rec_rc2 = 0;
  $.rec_rc3 = 0;
  $.rec_rc4 = 0;
  $.rec_rc5 = 0;
  $.rec_rc6 = 0;
  $.flag_rc1_passed = 0;
  $.flag_rc2_passed = 0;
  $.flag_rc3_passed = 0;
  $.flag_rc4_passed = 0;
  $.remove_nbmnbuy_pickup = 0;
  $.flag_mission_hooker1_passed = 0;
  $.flag_hooker_mission1_launched = 0;
  $.flag_pizza_mission_passed = 0;
  $.flag_pizza_trigger = 0;
  $.flag_mm_mission_passed = 0;
  $.flag_mm_trigger = 0;
  $.has_player_just_done_rcheli_mission = 0;
  $.flag_complete_rcheli_once = 0;
  $.has_player_just_done_rcrace_mission = 0;
  $.has_player_just_done_rcplane_mission = 0;
  $.race1_best_position = 99999999;
  $.race1_best_time = 99999999;
  $.race2_best_position = 99999999;
  $.race2_best_time = 99999999;
  $.race3_best_position = 99999999;
  $.race3_best_time = 99999999;
  $.race4_best_position = 99999999;
  $.race4_best_time = 99999999;
  $.race5_best_position = 99999999;
  $.race5_best_time = 99999999;
  $.race6_best_position = 99999999;
  $.race6_best_time = 99999999;
  $.heli1_checkpoint_best_time = 99999999;
  $.heli2_checkpoint_best_time = 99999999;
  $.heli3_checkpoint_best_time = 99999999;
  $.heli4_checkpoint_best_time = 99999999;
  $.got_money_help_print = 0;
  $.remove_hotel_pickup = 0;
  $.flag_phil_mission1_passed = 0;
  $.flag_phil_mission2_passed = 0;
  $.serg_mission3_start = 0;
  $.wasted_help = 0;
  $.wanted_help = 0;
  $.police_bribe_help = 0;
  $.wanted_star_help = 0;
  $.flag_played_rock3_before = 0;
  $.player_had_reload_award = 0;
  $.flag_played_bank2_before = 0;

  $.heli1x = -569.1451; $.heli1y = 851.0923; $.heli1z = 22.8402;
  $.heli2x = 28.4463; $.heli2y = -1311.7614; $.heli2z = 16.4712;
  $.heli3x = 375.845; $.heli3y = 332.9194; $.heli3z = 11.5155;
  $.heli4x = -886.5938; $.heli4y = 236.5693; $.heli4z = 13.9773;
  $.baron2x = -244.6; $.baron2y = -491.3; $.baron2z = 10.6;
  $.ammu1x = -63.4; $.ammu1y = -1481.8; $.ammu1z = 9.4;
  $.ammu2x = 364.9; $.ammu2y = 1055.7; $.ammu2z = 18.2;
  $.ammu3x = -677.0; $.ammu3y = 1205.6; $.ammu3z = 10.0;
  $.hard1x = 202.7; $.hard1y = -474.1; $.hard1z = 10.1;
  $.hard2x = 364.9; $.hard2y = 1078.0; $.hard2z = 18.0;
  $.hard3x = -967.5; $.hard3y = -693.2; $.hard3z = 10.3;
  $.ass_1_x = 36.798; $.ass_1_y = -1024.404; $.ass_1_z = 9.451;
  $.ass_2_x = 482.5293; $.ass_2_y = 244.276; $.ass_2_z = 10.09;
  $.ass_3_x = 38.244; $.ass_3_y = -1024.251; $.ass_3_z = 9.451;
  $.ass_4_x = -1481.8719; $.ass_4_y = -825.3049; $.ass_4_z = 13.8777;
  $.ass_5_x = -978.0145; $.ass_5_y = -530.7043; $.ass_5_z = 9.9513;
  $.ind_savex = 893.5; $.ind_savey = -306.1; $.ind_savez = -100.0;
  $.com_savex = 103.0; $.com_savey = -484.2; $.com_savez = -100.0;
  $.sub_savex = -665.0; $.sub_savey = -6.5; $.sub_savez = -100.0;
  $.spray_taxi_indx = 925.0; $.spray_taxi_indy = -359.5; $.spray_taxi_indz = -100.0;
  $.spray_taxi_comx = 379.0; $.spray_taxi_comy = -493.8; $.spray_taxi_comz = -100.0;
  $.spray_taxi_subx = -1128.0; $.spray_taxi_suby = 32.58; $.spray_taxi_subz = -100.0;

  $.flag_had_taxi_jump_help = 0;
  $.done_ambulance_progress = 0;
  $.done_copcar_progress = 0;
  $.done_firetruck_progress = 0;
  $.done_heli1_progress = 0;
  $.done_heli2_progress = 0;
  $.done_heli3_progress = 0;
  $.done_heli4_progress = 0;
  $.done_race1_progress = 0;
  $.done_race2_progress = 0;
  $.done_race3_progress = 0;
  $.done_race4_progress = 0;
  $.done_race5_progress = 0;
  $.done_race6_progress = 0;
  $.nascar_best_lap_time = 999999;
  $.nascar_best_time = 999999;
  $.best_nascar_result = 999999;
  $.done_ovalring_progress = 0;
  $.mm_mission_passed_once = 0;
  $.flag_player_on_army_ped_mission = 0;
  $.flag_passed_range = 0;
}

function initShopBlipsAndRestarts(): void {
  $.weapon_shop1_blip = Blip.AddShortRangeSpriteForCoord($.ammu1x, $.ammu1y, $.ammu1z, RadarSprite.Gun);
  $.weapon_shop2_blip = Blip.AddShortRangeSpriteForCoord(364.8, 1051.5, 21.0, RadarSprite.Gun);
  $.weapon_shop3_blip = Blip.AddShortRangeSpriteForCoord($.ammu3x, $.ammu3y, $.ammu3z, RadarSprite.Gun);
  $.hardware_shop1 = Blip.AddShortRangeSpriteForCoord($.hard1x, $.hard1y, $.hard1z, RadarSprite.Hardware);
  $.hardware_shop2 = Blip.AddShortRangeSpriteForCoord(364.8, 1086.5, 21.0, RadarSprite.Hardware);
  $.hardware_shop3 = Blip.AddShortRangeSpriteForCoord($.hard3x, $.hard3y, $.hard3z, RadarSprite.Hardware);

  $.spray_shop1 = Blip.AddShortRangeSpriteForCoord(-3.8, -1265.8, 12.0, RadarSprite.Spray);
  $.spray_shop2 = Blip.AddShortRangeSpriteForCoord(319.0, 441.3, 12.0, RadarSprite.Spray);
  $.spray_shop3 = Blip.AddShortRangeSpriteForCoord(-903.0, -1261.1, 12.0, RadarSprite.Spray);
  $.spray_shop5 = Blip.AddShortRangeSpriteForCoord(-876.2, -105.5, 12.0, RadarSprite.Spray);

  Restart.AddHospital(493.5, 703.1, 11.1, 90.0);
  Restart.AddPolice(508.9, 506.8, 10.3, 174.0);
  Restart.AddHospital(-108.3, -974.4, 9.4, 283.9);
  Restart.AddPolice(398.8, -469.7, 10.7, 323.0);

  Shortcut.SetPickupPoint(407.6, 725.3, 10.5, 177.0);
  Shortcut.SetPickupPoint(-102.6, -947.7, 9.6, 192.7);
  Shortcut.SetPickupPoint(-784.4, 1189.3, 10.2, 90.0);
  Shortcut.SetPickupPoint(-850.8, -483.9, 10.2, 189.8);
  Shortcut.SetPickupPoint(492.5, 475.1, 10.6, 274.2);
  Shortcut.SetPickupPoint(418.5, -422.6, 9.3, 58.7);
  Shortcut.SetPickupPoint(-665.3, 793.7, 10.5, 180.0);
  Shortcut.SetPickupPoint(-873.0, -641.8, 10.5, 97.1);
}

function initZonesAndRoads(): void {
  let i: number, z: ZoneConfig, box: [number, number, number, number, number, number];

  for (i = 0; i < ZONE_CONFIGS.length; i++) {
    z = ZONE_CONFIGS[i];
    Zone.SetPedInfo(z.name, 1, z.pedDay[0], z.pedDay[1], z.pedDay[2], z.pedDay[3], z.pedDay[4], z.pedDay[5], z.pedDay[6], z.pedDay[7], z.pedDay[8], z.pedDay[9], z.pedDay[10]);
    Zone.SetPedInfo(z.name, 0, z.pedNight[0], z.pedNight[1], z.pedNight[2], z.pedNight[3], z.pedNight[4], z.pedNight[5], z.pedNight[6], z.pedNight[7], z.pedNight[8], z.pedNight[9], z.pedNight[10]);
    if (z.name === "AIRPORT") {
      Gang.SetCarModel(GangType.Security, BAGGAGE);
    }
    Zone.SetCarInfo(z.name, 1, z.carDay[0], z.carDay[1], z.carDay[2], z.carDay[3], z.carDay[4], z.carDay[5], z.carDay[6], z.carDay[7], z.carDay[8], z.carDay[9], z.carDay[10]);
    Zone.SetCarInfo(z.name, 0, z.carNight[0], z.carNight[1], z.carNight[2], z.carNight[3], z.carNight[4], z.carNight[5], z.carNight[6], z.carNight[7], z.carNight[8], z.carNight[9], z.carNight[10]);
    if (z.civDay && z.civNight) {
      Zone.SetCivilianCarInfo(z.name, 1, z.civDay[0], z.civDay[1], z.civDay[2], z.civDay[3], z.civDay[4], z.civDay[5], z.civDay[6], z.civDay[7], z.civDay[8], z.civDay[9], z.civDay[10]);
      Zone.SetCivilianCarInfo(z.name, 0, z.civNight[0], z.civNight[1], z.civNight[2], z.civNight[3], z.civNight[4], z.civNight[5], z.civNight[6], z.civNight[7], z.civNight[8], z.civNight[9], z.civNight[10]);
    }
    if (z.groupDay !== undefined && z.groupNight !== undefined) {
      Zone.SetGroup(z.name, 1, z.groupDay);
      Zone.SetGroup(z.name, 0, z.groupNight);
    }
  }
  Zone.SetGroup("TERMINL", 1, 59);
  Zone.SetGroup("TERMINL", 0, 60);

  for (i = 0; i < PED_ROADS_OFF.length; i++) {
    box = PED_ROADS_OFF[i];
    Path.SwitchPedRoadsOff(box[0], box[1], box[2], box[3], box[4], box[5]);
  }
  for (i = 0; i < CAR_ROADS_OFF.length; i++) {
    box = CAR_ROADS_OFF[i];
    Path.SwitchRoadsOff(box[0], box[1], box[2], box[3], box[4], box[5]);
  }
}

function initGangs(): void {
  Gang.SetCarModel(GangType.Cuban, cuban);
  Gang.SetCarModel(GangType.Haitian, voodoo);
  Gang.SetCarModel(GangType.Street, gangbur);
  Gang.SetCarModel(GangType.Biker, angel);

  Gang.SetAttackPlayerWithCops(GangType.Security, true);
  Gang.SetWeapons(GangType.Cuban, WeaponType.Pistol, WeaponType.Unarmed);
  Gang.SetWeapons(GangType.Haitian, WeaponType.Pistol, WeaponType.Unarmed);
  Gang.SetWeapons(GangType.Street, WeaponType.Pistol, WeaponType.Unarmed);
  Gang.SetWeapons(GangType.Diaz, WeaponType.Pistol, WeaponType.Pistol);
  Gang.SetWeapons(GangType.Security, WeaponType.Pistol, WeaponType.Pistol);
  Gang.SetWeapons(GangType.Biker, WeaponType.Pistol, WeaponType.Unarmed);
  Gang.SetWeapons(GangType.Player, WeaponType.Pistol, WeaponType.Pistol);

  Game.SetThreatForPedType(PedType.Gang1, 256);
  Game.SetThreatForPedType(PedType.Gang2, 128);
}

function createWorldObjects(): void {
  const store: Record<string, any> = $;
  let i: number, def: WorldObjectDef, obj: ScriptObject;

  for (i = 0; i < WORLD_OBJECTS.length; i++) {
    def = WORLD_OBJECTS[i];
    obj = ScriptObject.CreateNoOffset(def.model, def.pos.x, def.pos.y, def.pos.z);
    if (def.areaVisible !== undefined) obj.setAreaVisible(def.areaVisible);
    if (def.noCollision) obj.setCollision(false);
    if (def.nonDynamic) obj.setDynamic(false);
    if (def.rotate !== undefined) obj.rotate(def.rotate, def.rotate, false);
    obj.dontRemove();
    if (def.heading !== undefined) obj.setHeading(def.heading);
    store[def.key] = obj;
  }
}

function createWorldCarGenerators(): void {
  const store: Record<string, any> = $;
  const defs: CarGenDef[] = getCarGenerators();
  let i: number, def: CarGenDef, gen: CarGenerator;

  for (i = 0; i < defs.length; i++) {
    def = defs[i];
    gen = CarGenerator.Create(
      def.pos.x, def.pos.y, def.pos.z, def.heading, def.model,
      def.color1, def.color2, def.forceSpawn, def.alarmChance, def.lockedChance,
      def.minDelay, def.maxDelay
    );
    gen.switch(def.switchVal);
    store[def.key] = gen;
  }
}

function createWorldPickups(): void {
  const store: Record<string, any> = $;
  let i: number, def: PickupDef;

  for (i = 0; i < WORLD_PICKUPS.length; i++) {
    def = WORLD_PICKUPS[i];
    if (def.ammo !== undefined) {
      store[def.key] = Pickup.CreateWithAmmo(def.model, def.type, def.ammo, def.pos.x, def.pos.y, def.pos.z);
    } else {
      store[def.key] = Pickup.Create(def.model, def.type, def.pos.x, def.pos.y, def.pos.z);
    }
  }

  for (i = 0; i < HIDDEN_PACKAGES.length; i++) {
    Game.CreateCollectable(HIDDEN_PACKAGES[i][0], HIDDEN_PACKAGES[i][1], HIDDEN_PACKAGES[i][2]);
  }

  $.starting_tracksuit = Pickup.CreateClothes(-1200.3, -322.9, 10.9, 11);
  $.hunter_created = 0;
}

function createCopSetPieces(): void {
  let i: number, p: [SetPieceType, number, number, number, number, number, number, number, number, number, number, number, number];

  for (i = 0; i < COP_SET_PIECES.length; i++) {
    p = COP_SET_PIECES[i];
    World.AddSetPiece(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9], p[10], p[11], p[12]);
  }
}

/** Initialize world flags, zones, road switches, gangs, objects, car generators, pickups, and cop set pieces. */
export async function inital(): Promise<void> {
  initMissionAndWorldFlags();
  initShopBlipsAndRestarts();
  initZonesAndRoads();
  initGangs();
  createWorldObjects();
  createWorldCarGenerators();
  createWorldPickups();
  createCopSetPieces();
}
