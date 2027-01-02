import { Vec3 } from "../../core/index.mts";
import { runHeliCheckpointCourse } from "./heliCourse.mts";

const CHECKPOINTS: Vec3[] = [
  { x: 418.8720, y: 424.2120, z: 23.9390 },
  { x: 468.2843, y: 511.3465, z: 17.8339 },
  { x: 388.0189, y: 570.6234, z: 24.7767 },
  { x: 402.4129, y: 669.7875, z: 19.5342 },
  { x: 414.7332, y: 768.9945, z: 26.2997 },
  { x: 404.7260, y: 868.2524, z: 36.0822 },
  { x: 431.2298, y: 964.5178, z: 25.8298 },
  { x: 530.7483, y: 954.3203, z: 19.5602 },
  { x: 560.0611, y: 858.4435, z: 22.8934 },
  { x: 535.6741, y: 761.8905, z: 34.4453 },
  { x: 436.7039, y: 759.5037, z: 20.3001 },
  { x: 416.7489, y: 661.6190, z: 14.1113 },
  { x: 365.7069, y: 575.3921, z: 13.7494 },
  { x: 368.4762, y: 474.9647, z: 21.6989 },
  { x: 325.9177, y: 384.3626, z: 16.9171 },
  { x: 362.0646, y: 291.0115, z: 22.9123 },
  { x: 299.0425, y: 366.1650, z: 44.0408 },
];

export default async function () {
  await runHeliCheckpointCourse({
    name: "side/heli3.ts",
    checkpoints: CHECKPOINTS,
    fastestTimeStatId: 14,
    progressKey: "done_heli3_progress",
    bestTimeKey: "heli3_checkpoint_best_time",
  });
}
