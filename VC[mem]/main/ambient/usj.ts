import { CameraMode, ScriptSound, SwitchType } from "../../../.config/vc.enums.mts";
import { type Vec3, vec3 } from "../../core/index.mts";
import { $ } from "../../utils";

interface UniqueStuntJump {
  id: number;
  zones: string[];
  triggerPos: Vec3;
  triggerRadius: Vec3;
  camPos: Vec3;
  landingPos: Vec3;
  flagKey: keyof typeof $;
}

const UNIQUE_JUMPS: UniqueStuntJump[] = [
  // Escobar International (A_PORT)
  {
    id: 1, zones: ["A_PORT"],
    triggerPos: vec3(-1487.781, -1044.546, 18.707), triggerRadius: vec3(3.5, 3.0, 3.0),
    camPos: vec3(-1521.9639, -1039.8505, 24.1338), landingPos: vec3(-1510.2076, -1042.8491, 32.1510),
    flagKey: "flag_usj1_passed",
  },
  {
    id: 2, zones: ["A_PORT"],
    triggerPos: vec3(-1352.695, -755.212, 28.673), triggerRadius: vec3(2.0, 4.0, 4.0),
    camPos: vec3(-1360.8242, -781.5606, 37.2329), landingPos: vec3(-1353.0330, -806.4550, 39.2439),
    flagKey: "flag_usj2_passed",
  },
  {
    id: 3, zones: ["A_PORT"],
    triggerPos: vec3(-1216.49, -911.833, 19.0), triggerRadius: vec3(2.5, 2.5, 3.0),
    camPos: vec3(-1200.2438, -894.1972, 26.7296), landingPos: vec3(-1170.4802, -892.3815, 34.0162),
    flagKey: "flag_usj3_passed",
  },
  {
    id: 4, zones: ["A_PORT"],
    triggerPos: vec3(-1252.139, -1054.685, 22.016), triggerRadius: vec3(4.0, 4.0, 3.0),
    camPos: vec3(-1194.2791, -1027.8624, 22.9790), landingPos: vec3(-1201.5020, -1013.9373, 23.4673),
    flagKey: "flag_usj4_passed",
  },
  {
    id: 5, zones: ["A_PORT"],
    triggerPos: vec3(-1551.685, -1075.674, 19.121), triggerRadius: vec3(3.5, 2.5, 2.5),
    camPos: vec3(-1520.1648, -1073.3604, 24.1604), landingPos: vec3(-1511.2036, -1065.2136, 32.3439),
    flagKey: "flag_usj5_passed",
  },
  {
    id: 6, zones: ["A_PORT"],
    triggerPos: vec3(-1595.712, -1272.881, 19.068), triggerRadius: vec3(3.0, 3.0, 2.5),
    camPos: vec3(-1564.4539, -1271.5879, 21.5915), landingPos: vec3(-1548.0720, -1255.5304, 23.9858),
    flagKey: "flag_usj6_passed",
  },
  {
    id: 7, zones: ["A_PORT"],
    triggerPos: vec3(-1553.337, -1230.952, 17.194), triggerRadius: vec3(3.0, 3.0, 2.5),
    camPos: vec3(-1590.5802, -1247.3733, 26.3087), landingPos: vec3(-1598.1204, -1252.4260, 23.7824),
    flagKey: "flag_usj7_passed",
  },
  {
    id: 8, zones: ["A_PORT"],
    triggerPos: vec3(-1340.022, -998.257, 19.115), triggerRadius: vec3(3.0, 3.0, 3.0),
    camPos: vec3(-1355.2749, -997.9999, 24.0731), landingPos: vec3(-1363.2073, -996.5805, 32.2555),
    flagKey: "flag_usj8_passed",
  },
  // Prawn Island (PORNI)
  {
    id: 9, zones: ["PORNI"],
    triggerPos: vec3(24.721, 897.801, 25.103), triggerRadius: vec3(3.0, 3.5, 2.5),
    camPos: vec3(0.1404, 878.4036, 20.2009), landingPos: vec3(-15.8172, 907.1570, 28.9023),
    flagKey: "flag_usj9_passed",
  },
  // Downtown (DTOWN)
  {
    id: 11, zones: ["DTOWN"],
    triggerPos: vec3(-674.345, 1162.422, 29.916), triggerRadius: vec3(2.5, 4.0, 2.5),
    camPos: vec3(-690.7014, 1199.2126, 25.0565), landingPos: vec3(-673.2637, 1209.8191, 32.8857),
    flagKey: "flag_usj11_passed",
  },
  {
    id: 12, zones: ["DTOWN"],
    triggerPos: vec3(-529.84, 830.062, 98.717), triggerRadius: vec3(7.0, 3.0, 3.0),
    camPos: vec3(-543.2, 843.4, 99.2), landingPos: vec3(-529.3288, 888.8258, 77.5537),
    flagKey: "flag_usj12_passed",
  },
  {
    id: 13, zones: ["DTOWN"],
    triggerPos: vec3(-839.022, 1153.526, 31.94), triggerRadius: vec3(3.7, 2.5, 2.5),
    camPos: vec3(-853.7, 1172.3, 24.4), landingPos: vec3(-837.8480, 1200.5847, 25.7884),
    flagKey: "flag_usj13_passed",
  },
  {
    id: 14, zones: ["DTOWN"],
    triggerPos: vec3(-312.447, 1109.196, 47.741), triggerRadius: vec3(5.0, 3.0, 2.5),
    camPos: vec3(-292.5, 1102.7, 40.0), landingPos: vec3(-335.0812, 1055.3518, 47.3995),
    flagKey: "flag_usj14_passed",
  },
  // Little Haiti (HAITI)
  {
    id: 15, zones: ["HAITI"],
    triggerPos: vec3(-1011.583, -30.098, 15.181), triggerRadius: vec3(2.5, 2.5, 2.5),
    camPos: vec3(-1004.1540, -62.9943, 15.9570), landingPos: vec3(-1001.7108, -83.5744, 22.2569),
    flagKey: "flag_usj15_passed",
  },
  {
    id: 16, zones: ["HAITI"],
    triggerPos: vec3(-942.702, -114.506, 15.181), triggerRadius: vec3(2.5, 2.5, 2.5),
    camPos: vec3(-930.7841, -125.4432, 12.2188), landingPos: vec3(-881.2348, -107.6016, 20.2300),
    flagKey: "flag_usj16_passed",
  },
  {
    id: 17, zones: ["HAITI"],
    triggerPos: vec3(-900.789, 260.804, 15.915), triggerRadius: vec3(2.5, 2.5, 2.5),
    camPos: vec3(-906.6896, 238.6932, 16.5044), landingPos: vec3(-896.8717, 235.2098, 23.9347),
    flagKey: "flag_usj17_passed",
  },
  // Little Havana (HAVANA)
  {
    id: 18, zones: ["HAVANA"],
    triggerPos: vec3(-1041.895, -569.323, 21.855), triggerRadius: vec3(5.0, 2.5, 2.5),
    camPos: vec3(-1055.6156, -588.8613, 18.1929), landingPos: vec3(-1038.9431, -599.2438, 26.4899),
    flagKey: "flag_usj18_passed",
  },
  // Ocean Beach (BEACH1) & Docks (DOCKS)
  {
    id: 19, zones: ["BEACH1"],
    triggerPos: vec3(208.993, -963.672, 19.967), triggerRadius: vec3(2.5, 2.5, 2.5),
    camPos: vec3(233.5752, -960.8961, 21.5283), landingPos: vec3(242.0566, -963.7044, 30.6993),
    flagKey: "flag_usj19_passed",
  },
  {
    id: 20, zones: ["BEACH1"],
    triggerPos: vec3(46.115, -964.415, 25.883), triggerRadius: vec3(2.5, 3.5, 2.5),
    camPos: vec3(63.3356, -967.6796, 26.3317), landingPos: vec3(104.9159, -964.5817, 18.5150),
    flagKey: "flag_usj20_passed",
  },
  {
    id: 22, zones: ["BEACH1"],
    triggerPos: vec3(110.481, -1230.6, 35.67), triggerRadius: vec3(4.0, 4.0, 2.5),
    camPos: vec3(84.5247, -1258.389, 31.4335), landingPos: vec3(106.3865, -1279.5221, 40.5100),
    flagKey: "flag_usj22_passed",
  },
  {
    id: 23, zones: ["BEACH1"],
    triggerPos: vec3(7.435, -1245.895, 17.752), triggerRadius: vec3(3.0, 3.0, 3.5),
    camPos: vec3(4.1501, -1274.4602, 19.7525), landingPos: vec3(11.7328, -1306.6909, 25.3238),
    flagKey: "flag_usj23_passed",
  },
  {
    id: 24, zones: ["BEACH1"],
    triggerPos: vec3(9.103, -1326.505, 20.361), triggerRadius: vec3(3.0, 3.0, 2.5),
    camPos: vec3(-6.4837, -1355.1759, 20.0450), landingPos: vec3(11.7328, -1371.3351, 19.3237),
    flagKey: "flag_usj24_passed",
  },
  {
    id: 25, zones: ["DOCKS", "BEACH1"],
    triggerPos: vec3(-321.028, -1379.498, 10.929), triggerRadius: vec3(4.0, 4.0, 3.0),
    camPos: vec3(-311.0497, -1399.5061, 9.6779), landingPos: vec3(-320.9215, -1430.5988, 16.8534),
    flagKey: "flag_usj25_passed",
  },
  {
    id: 26, zones: ["DOCKS", "BEACH1"],
    triggerPos: vec3(-321.028, -1276.589, 10.929), triggerRadius: vec3(4.0, 4.0, 3.0),
    camPos: vec3(-314.5936, -1300.2806, 9.4204), landingPos: vec3(-320.6415, -1310.9570, 17.6351),
    flagKey: "flag_usj26_passed",
  },
  {
    id: 27, zones: ["BEACH1"],
    triggerPos: vec3(218.05, -1152.0, 12.84), triggerRadius: vec3(2.5, 2.0, 2.5),
    camPos: vec3(228.2427, -1140.7739, 14.4116), landingPos: vec3(225.9232, -1101.1895, 20.9205),
    flagKey: "flag_usj27_passed",
  },
  {
    id: 28, zones: ["BEACH1"],
    triggerPos: vec3(259.056, -945.833, 12.84), triggerRadius: vec3(2.5, 2.0, 2.0),
    camPos: vec3(259.0203, -963.3474, 10.0962), landingPos: vec3(246.7973, -1007.5247, 22.6569),
    flagKey: "flag_usj28_passed",
  },
  // Washington Beach (BEACH2)
  {
    id: 30, zones: ["BEACH2"],
    triggerPos: vec3(284.4732, -494.1143, 16.0), triggerRadius: vec3(3.0, 3.0, 3.0),
    camPos: vec3(268.9545, -469.6216, 15.2438), landingPos: vec3(252.5868, -477.8011, 20.6179),
    flagKey: "flag_usj30_passed",
  },
  {
    id: 31, zones: ["BEACH2"],
    triggerPos: vec3(370.79, -709.863, 19.895), triggerRadius: vec3(3.0, 3.0, 3.0),
    camPos: vec3(361.3011, -735.6794, 23.4501), landingPos: vec3(344.1249, -748.2875, 31.9164),
    flagKey: "flag_usj31_passed",
  },
  {
    id: 32, zones: ["BEACH2"],
    triggerPos: vec3(461.589, -522.23, 18.931), triggerRadius: vec3(3.0, 3.0, 3.0),
    camPos: vec3(426.6392, -524.0469, 12.3656), landingPos: vec3(403.8112, -510.4724, 18.9753),
    flagKey: "flag_usj32_passed",
  },
  {
    id: 33, zones: ["BEACH2"],
    triggerPos: vec3(454.105, -504.736, 18.931), triggerRadius: vec3(3.0, 3.0, 3.0),
    camPos: vec3(456.6417, -532.0921, 19.3283), landingPos: vec3(436.7198, -555.8276, 28.7096),
    flagKey: "flag_usj33_passed",
  },
  {
    id: 34, zones: ["BEACH2"],
    triggerPos: vec3(460.91, -383.362, 14.222), triggerRadius: vec3(3.0, 3.0, 3.0),
    camPos: vec3(462.6722, -399.8143, 17.5715), landingPos: vec3(457.8847, -413.2519, 26.4187),
    flagKey: "flag_usj34_passed",
  },
  {
    id: 35, zones: ["BEACH2"],
    triggerPos: vec3(259.041, -480.608, 14.688), triggerRadius: vec3(4.0, 5.0, 4.0),
    camPos: vec3(282.5344, -479.8412, 10.4141), landingPos: vec3(290.9860, -497.1007, 19.0179),
    flagKey: "flag_usj35_passed",
  },
  // Vice Point (BEACH3)
  {
    id: 10, zones: ["BEACH3"],
    triggerPos: vec3(317.2051, -223.2012, 42.3731), triggerRadius: vec3(2.6, 3.6, 2.6),
    camPos: vec3(301.9448, -215.9068, 34.4501), landingPos: vec3(309.8567, -170.8791, 20.3312),
    flagKey: "flag_usj10_passed",
  },
  {
    id: 29, zones: ["BEACH3"],
    triggerPos: vec3(444.5, -118.4, 16.0), triggerRadius: vec3(3.0, 3.0, 3.0),
    camPos: vec3(416.4033, -125.6725, 13.7649), landingPos: vec3(394.2590, -116.6847, 19.7462),
    flagKey: "flag_usj29_passed",
  },
  {
    id: 21, zones: ["BEACH3"],
    triggerPos: vec3(435.8542, -334.3212, 15.8977), triggerRadius: vec3(3.0, 3.0, 3.0),
    camPos: vec3(420.6179, -367.5033, 14.1343), landingPos: vec3(427.7329, -381.8485, 18.9116),
    flagKey: "flag_usj21_passed",
  },
  // Starfish Island (STARI)
  {
    id: 36, zones: ["STARI"],
    triggerPos: vec3(-346.818, -290.741, 12.926), triggerRadius: vec3(3.0, 3.0, 3.0),
    camPos: vec3(-317.0066, -298.7890, 15.3976), landingPos: vec3(-306.2269, -290.8040, 22.1777),
    flagKey: "flag_usj36_passed",
  },
];

function rewardUniqueJump(): void {
  if ($.total_completed_usj < 36) {
    Text.PrintBigQ("USJ", 5000, 5);
    Text.PrintWithNumberBig("REWARD", $.cash_reward_usj, 6000, 6);
    $.player1.addScore($.cash_reward_usj);
  } else {
    Text.PrintBigQ("USJ", 5000, 5);
    Text.PrintHelp("USJ_ALL");
    Text.PrintWithNumberBig("REWARD", 10000, 6000, 6);
    $.player1.addScore(10000);
  }

  $.do_usj_reward = 0;
  Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
  Stat.RegisterUniqueJumpFound();
  $.cash_reward_usj += 100;
}

async function runUniqueJump(jump: UniqueStuntJump): Promise<void> {
  const store: Record<string, any> = $;

  $.usj_number = jump.id;
  $.camera_x = jump.camPos.x;
  $.camera_y = jump.camPos.y;
  $.camera_z = jump.camPos.z;
  $.usj_start_x = jump.landingPos.x;
  $.usj_start_y = jump.landingPos.y;
  $.usj_start_z = jump.landingPos.z;
  $.collision_counter_usj = 0;
  $.do_usj_reward = 0;

  Clock.SetTimeScale(0.3);
  Camera.SetFixedPosition($.camera_x, $.camera_y, $.camera_z, 0.0, 0.0, 0.0);
  Camera.PointAtCar($.players_car_usj, CameraMode.Fixed, SwitchType.JumpCut);

  while ($.players_car_usj.isInAirProper() || $.collision_counter_usj < 10) {
    ++$.collision_counter_usj;
    await asyncWait(0);
    if (
      Car.IsDead($.players_car_usj) ||
      $.players_car_usj.isInWater() ||
      !$.player1.isPlaying() ||
      !$.player1.isInAnyCar()
    ) {
      $.usj_jump_dist = 0.0;
      break;
    }
    if ($.do_usj_reward === 0 && $.player1.locateInCar3D($.usj_start_x, $.usj_start_y, $.usj_start_z, 10.0, 10.0, 10.0, false)) {
      $.do_usj_reward = 1;
    }
  }

  await asyncWait(300);
  Clock.SetTimeScale(1.0);
  Camera.RestoreJumpcut();

  if ($.do_usj_reward === 1 && store[jump.flagKey] === 0) {
    store[jump.flagKey] = 1;
    ++$.total_completed_usj;
    Stat.PlayerMadeProgress(1);
    rewardUniqueJump();
  }
}

function isPlayerInAnyZone(zones: string[]): boolean {
  let i: number;
  for (i = 0; i < zones.length; i++) {
    if ($.player1.isInZone(zones[i])) return true;
  }
  return false;
}

/** Monitor and trigger all 36 Unique Stunt Jumps across Vice City. */
export async function startUsj(): Promise<void> {
  let i: number, jump: UniqueStuntJump;

  while (true) {
    await asyncWait(0);

    if (
      !$.player1.isPlaying() ||
      $.flag_usj_off === 1 ||
      !$.player1.isInAnyCar() ||
      $.player1.isInAnyBoat() ||
      $.player1.isInFlyingVehicle()
    ) {
      continue;
    }

    $.players_car_usj = $.player1.storeCarIsInNoSave();
    $.car_speed_usj = $.players_car_usj.getSpeed();
    if ($.car_speed_usj < 25.0 || !$.players_car_usj.isInAirProper()) {
      continue;
    }

    for (i = 0; i < UNIQUE_JUMPS.length; i++) {
      jump = UNIQUE_JUMPS[i];
      if (!isPlayerInAnyZone(jump.zones)) continue;
      if ($.player1.locateInCar3D(
        jump.triggerPos.x, jump.triggerPos.y, jump.triggerPos.z,
        jump.triggerRadius.x, jump.triggerRadius.y, jump.triggerRadius.z,
        false
      )) {
        await runUniqueJump(jump);
        break;
      }
    }
  }
}
