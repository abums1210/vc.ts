import { Vec3 } from "../../core/index.mts";
import { runHeliCheckpointCourse } from "./heliCourse.mts";

const CHECKPOINTS: Vec3[] = [
  { x: 77.8349, y: -1224.6879, z: 17.9498 },
  { x: 103.4742, y: -1127.8851, z: 18.1870 },
  { x: 203.3635, y: -1135.5078, z: 21.5310 },
  { x: 260.3221, y: -1217.4844, z: 13.0769 },
  { x: 164.5704, y: -1245.7279, z: 21.9229 },
  { x: 70.0126, y: -1278.6166, z: 19.1218 },
  { x: 37.6583, y: -1373.4507, z: 19.4852 },
  { x: -61.5636, y: -1381.0027, z: 30.3879 },
  { x: -155.5676, y: -1349.1412, z: 17.5384 },
  { x: -185.4706, y: -1444.6370, z: 14.7326 },
  { x: -113.9027, y: -1513.1001, z: 29.4323 },
  { x: -27.0724, y: -1561.8441, z: 19.2416 },
  { x: 52.9751, y: -1502.7623, z: 32.7119 },
  { x: 128.6115, y: -1438.5127, z: 19.4189 },
  { x: 178.8131, y: -1351.6604, z: 23.4365 },
  { x: 140.4057, y: -1259.0345, z: 23.2808 },
  { x: 49.4630, y: -1300.5123, z: 18.1885 },
];

export default async function () {
  await runHeliCheckpointCourse({
    name: "side/heli2.ts",
    checkpoints: CHECKPOINTS,
    fastestTimeStatId: 13,
    progressKey: "done_heli2_progress",
    bestTimeKey: "heli2_checkpoint_best_time",
  });
}
