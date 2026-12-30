import {
  BlipColor,
  BlipDisplay,
  Button,
  CarLock,
  CoronaType,
  FlareType,
  PadId,
  PedType,
  ScriptSound,
  SwitchType,
  TextStyle,
  TimerDirection,
} from '../../../.config/vc.enums.mts';
import {
  type Vec3,
  addCoordBlip,
  clearArea,
  createObjectAt,
  loadModels,
  locatePlayerAnyMeans,
  releaseModels,
  setFixedCamera,
  setPlayerTransform,
  spawnVehicle,
  vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface RaceConfig {
  id: number;
  nameKey: string;
  boardModel: number;
  kmMajor: number;
  kmMinor: number;
  milesMajor: number;
  milesMinor: number;
  entryFee: number;
  reward: number;
  statId: number;
  totalCheckpoints: number;
  heading: number;
  roadMin: Vec3;
  roadMax: Vec3;
  aiSpawns: [Vec3, Vec3, Vec3];
  checkpoints: Vec3[];
}

interface RacerState {
  car: Car;
  driver: Char;
  blip: Blip;
  cpIndex: number;
  cpPos: Vec3;
  locateSize: number;
  stuckPos: Vec3;
  stuckTimer: number;
}

const BOARD_PROP_POS: Vec3 = vec3(-965.584, -827.217, 8.631);
const BOARD_MODELS: number[] = [lh_race01, lh_race02, lh_race03, lh_race04, lh_race05, lh_race06];
const RACER_MODELS: number[] = [WMYCR, WFYPR, BMYPI, CHEETAH, INFERNUS, BANSHEE];
const AI_VEHICLE_SPECS: { carModel: number; driverModel: number }[] = [
  { carModel: CHEETAH, driverModel: BMYPI },
  { carModel: INFERNUS, driverModel: WFYPR },
  { carModel: BANSHEE, driverModel: WMYCR },
];

const RACES: RaceConfig[] = [
  {
    id: 1,
    nameKey: 'RACES01',
    boardModel: lh_race01,
    kmMajor: 1,
    kmMinor: 748,
    milesMajor: 1,
    milesMinor: 1,
    entryFee: 100,
    reward: 400,
    statId: 6,
    totalCheckpoints: 23,
    heading: 270.0,
    roadMin: vec3(-1400.4227, -788.7123, 12.2184),
    roadMax: vec3(-1284.4299, -778.7008, 27.3309),
    aiSpawns: [
      vec3(-1376.6685, -785.4619, 13.6583),
      vec3(-1381.9180, -785.4619, 13.6583),
      vec3(-1376.6685, -781.2508, 13.6582),
    ],
    checkpoints: [
      vec3(-1381.9180, -781.2508, 13.6582),
      vec3(-1336.5432, -783.2210, 13.6582),
      vec3(-1278.3846, -783.2156, 13.6582),
      vec3(-1258.0490, -762.8456, 13.6582),
      vec3(-1258.1036, -695.6240, 13.6582),
      vec3(-1261.0485, -569.8616, 9.6582),
      vec3(-1320.2828, -558.8130, 7.4568),
      vec3(-1425.4246, -558.7655, 6.7282),
      vec3(-1514.0758, -558.7275, 6.7207),
      vec3(-1657.3508, -558.9381, 6.7207),
      vec3(-1779.2383, -561.8121, 6.7207),
      vec3(-1791.5503, -638.3821, 10.4712),
      vec3(-1771.5676, -690.8166, 13.6582),
      vec3(-1748.3260, -664.5505, 13.6509),
      vec3(-1743.8920, -557.9755, 13.6510),
      vec3(-1650.8215, -548.6134, 13.6510),
      vec3(-1553.4575, -548.5882, 13.6510),
      vec3(-1530.3307, -620.5998, 13.6510),
      vec3(-1530.3943, -690.6783, 13.6582),
      vec3(-1527.1394, -772.0657, 13.6582),
      vec3(-1480.2424, -782.8588, 13.6591),
      vec3(-1437.3495, -830.7875, 13.6000),
      vec3(-1402.1941, -783.8462, 13.6583),
      vec3(-1363.5989, -783.2463, 13.6728),
    ],
  },
  {
    id: 2,
    nameKey: 'RACES02',
    boardModel: lh_race02,
    kmMajor: 2,
    kmMinor: 659,
    milesMajor: 1,
    milesMinor: 652,
    entryFee: 500,
    reward: 2000,
    statId: 7,
    totalCheckpoints: 25,
    heading: 255.0,
    roadMin: vec3(461.5594, -374.7564, 9.0675),
    roadMax: vec3(512.8641, -368.6559, 27.1193),
    aiSpawns: [
      vec3(473.6366, -372.6079, 9.4610),
      vec3(467.1591, -370.8961, 9.2859),
      vec3(473.6366, -364.1488, 9.3083),
    ],
    checkpoints: [
      vec3(467.1591, -364.1488, 9.3083),
      vec3(501.4334, -376.6612, 9.8585),
      vec3(499.6485, -453.1830, 9.8615),
      vec3(476.2756, -575.4393, 9.8615),
      vec3(427.9059, -681.8521, 9.8615),
      vec3(362.8138, -824.1959, 9.8616),
      vec3(307.6837, -946.3491, 9.8615),
      vec3(278.2833, -1126.9789, 9.8615),
      vec3(241.8716, -1314.5076, 9.8616),
      vec3(219.7843, -1418.3220, 9.8615),
      vec3(189.6915, -1494.7349, 9.8616),
      vec3(147.4525, -1571.2441, 9.8616),
      vec3(99.1483, -1588.3949, 9.2481),
      vec3(97.8935, -1519.7950, 9.2418),
      vec3(124.2335, -1445.5096, 9.2418),
      vec3(162.9207, -1334.0569, 9.2418),
      vec3(174.8059, -1231.0182, 9.2418),
      vec3(186.8894, -1129.8099, 9.2418),
      vec3(211.3841, -1017.6858, 9.2418),
      vec3(228.4807, -932.9751, 8.9034),
      vec3(270.2189, -851.3670, 8.9777),
      vec3(327.7973, -732.2568, 8.9778),
      vec3(372.8638, -623.2525, 8.9778),
      vec3(419.3767, -525.2839, 8.9778),
      vec3(448.2071, -373.7212, 8.9777),
      vec3(484.4896, -370.8366, 9.7451),
    ],
  },
  {
    id: 3,
    nameKey: 'RACES03',
    boardModel: lh_race03,
    kmMajor: 3,
    kmMinor: 1,
    milesMajor: 1,
    milesMinor: 926,
    entryFee: 1000,
    reward: 4000,
    statId: 8,
    totalCheckpoints: 28,
    heading: 7.5,
    roadMin: vec3(-1182.2843, -682.7609, 8.6995),
    roadMax: vec3(-1181.6384, -612.6847, 18.6580),
    aiSpawns: [
      vec3(-1178.1643, -659.4622, 10.4318),
      vec3(-1177.3221, -665.8813, 10.4318),
      vec3(-1182.1199, -659.4622, 10.4318),
    ],
    checkpoints: [
      vec3(-1181.3199, -665.8813, 10.4318),
      vec3(-1186.5488, -614.5401, 10.4318),
      vec3(-1142.0183, -592.1671, 10.4322),
      vec3(-1081.8369, -570.2073, 9.9434),
      vec3(-1109.0149, -492.9245, 9.7679),
      vec3(-1167.6827, -501.2699, 9.7679),
      vec3(-1199.6786, -445.7290, 9.7359),
      vec3(-1207.5594, -373.1393, 9.7359),
      vec3(-1175.8213, -331.3841, 9.6740),
      vec3(-1187.1481, -225.0972, 10.4116),
      vec3(-1167.1171, -94.6856, 10.4133),
      vec3(-1068.1528, -51.3555, 10.2300),
      vec3(-1070.6256, 46.5132, 10.2301),
      vec3(-1068.5068, 122.7926, 10.2288),
      vec3(-1023.8616, 183.5805, 10.2292),
      vec3(-1005.5535, 303.4343, 10.2270),
      vec3(-932.2478, 321.5445, 10.2287),
      vec3(-810.8220, 308.4724, 10.2199),
      vec3(-722.9102, 266.2820, 9.8848),
      vec3(-747.9127, 138.4190, 9.8853),
      vec3(-814.0344, 1.5536, 10.0634),
      vec3(-969.6165, 31.9538, 9.5014),
      vec3(-983.0366, -94.5914, 9.5016),
      vec3(-978.7145, -271.9747, 9.5334),
      vec3(-862.6591, -306.7586, 9.8785),
      vec3(-865.6099, -410.9057, 9.8857),
      vec3(-845.0103, -553.1681, 9.8859),
      vec3(-852.1738, -650.9092, 10.0679),
      vec3(-987.7121, -667.0910, 10.5813),
      vec3(-1165.8676, -688.9201, 10.4362),
    ],
  },
  {
    id: 4,
    nameKey: 'RACES04',
    boardModel: lh_race04,
    kmMajor: 3,
    kmMinor: 924,
    milesMajor: 2,
    milesMinor: 438,
    entryFee: 2000,
    reward: 8000,
    statId: 9,
    totalCheckpoints: 46,
    heading: 165.3,
    roadMin: vec3(168.896, -416.393, 0.0),
    roadMax: vec3(221.475, -347.636, 30.0),
    aiSpawns: [
      vec3(204.1, -349.2, 9.4879),
      vec3(197.8, -356.3, 9.4879),
      vec3(202.6, -356.3, 9.4879),
    ],
    checkpoints: [
      vec3(199.3, -349.2, 9.4879),
      vec3(185.792, -435.777, 9.8329),
      vec3(182.935, -512.916, 10.0699),
      vec3(178.174, -595.769, 15.5328),
      vec3(164.841, -703.383, 9.4007),
      vec3(125.795, -797.664, 9.2780),
      vec3(53.418, -863.375, 9.2780),
      vec3(-41.8154, -872.898, 9.2782),
      vec3(-103.717, -920.515, 9.2839),
      vec3(-84.6704, -1012.89, 9.2761),
      vec3(-89.4321, -1080.51, 9.2859),
      vec3(-170.38, -1099.55, 9.2781),
      vec3(-196.093, -1126.22, 9.2858),
      vec3(-201.807, -1206.21, 9.2780),
      vec3(-200.855, -1281.45, 9.2780),
      vec3(-186.57, -1360.49, 9.2858),
      vec3(-153.238, -1454.77, 9.2858),
      vec3(-102.765, -1546.2, 9.2858),
      vec3(-44.6724, -1577.62, 9.2464),
      vec3(-8.48371, -1550.96, 9.2780),
      vec3(0.0873, -1465.25, 9.2779),
      vec3(41.0376, -1381.44, 9.2780),
      vec3(68.6553, -1302.4, 9.2780),
      vec3(80.0833, -1209.07, 9.2780),
      vec3(83.8926, -1133.84, 9.2858),
      vec3(78.1786, -1047.17, 9.2780),
      vec3(82.9403, -956.703, 9.2613),
      vec3(125.795, -885.278, 9.2465),
      vec3(175.317, -813.853, 9.2465),
      vec3(217.219, -750.047, 9.2465),
      vec3(237.218, -685.288, 9.2372),
      vec3(261.979, -594.816, 8.8297),
      vec3(302.929, -525.296, 8.8297),
      vec3(365.783, -448.157, 8.8482),
      vec3(418.162, -403.397, 8.8482),
      vec3(454.35, -352.924, 8.9641),
      vec3(478.159, -243.405, 11.3418),
      vec3(482.92, -139.601, 9.1372),
      vec3(519.109, -68.1758, 9.5878),
      vec3(502.919, -1.51244, 10.0202),
      vec3(483.873, 97.5303, 10.3040),
      vec3(431.494, 56.5799, 10.1727),
      vec3(370.545, 9.91558, 10.3602),
      vec3(326.738, -26.2731, 9.9985),
      vec3(310.548, -109.126, 10.2687),
      vec3(273.407, -185.313, 9.8572),
      vec3(230.552, -266.261, 10.9620),
      vec3(200.295, -367.055, 9.6223),
    ],
  },
  {
    id: 5,
    nameKey: 'RACES05',
    boardModel: lh_race05,
    kmMajor: 4,
    kmMinor: 603,
    milesMajor: 2,
    milesMinor: 86,
    entryFee: 5000,
    reward: 20000,
    statId: 10,
    totalCheckpoints: 48,
    heading: 345.0,
    roadMin: vec3(181.057, -418.878, 0.0),
    roadMax: vec3(216.057, -328.878, 30.0),
    aiSpawns: [
      vec3(198.2140, -373.8071, 9.5658),
      vec3(196.4444, -380.2955, 9.6676),
      vec3(193.9106, -372.1646, 9.5608),
    ],
    checkpoints: [
      vec3(192.0803, -379.4206, 9.6766),
      vec3(221.5820, -289.1870, 11.3610),
      vec3(253.7100, -223.9360, 9.8523),
      vec3(295.8990, -134.7660, 11.1339),
      vec3(329.4790, -17.6297, 10.3388),
      vec3(388.7470, 20.8195, 14.1745),
      vec3(444.2090, 89.5439, 9.9166),
      vec3(399.5990, 201.6730, 9.8500),
      vec3(427.3290, 305.3630, 10.4397),
      vec3(444.6350, 408.0290, 10.4397),
      vec3(470.7340, 504.3020, 10.4830),
      vec3(496.0540, 656.2190, 9.8803),
      vec3(547.8990, 751.4690, 10.1808),
      vec3(556.3380, 891.3290, 13.5641),
      vec3(512.9340, 1004.6600, 16.9283),
      vec3(500.8770, 1121.6200, 15.2929),
      vec3(522.5790, 1232.5400, 15.2502),
      vec3(432.1520, 1281.9700, 16.0003),
      vec3(316.4060, 1281.9700, 16.1761),
      vec3(219.9510, 1243.3900, 16.1800),
      vec3(283.8520, 1198.7800, 16.7968),
      vec3(270.5900, 1121.6200, 18.3989),
      vec3(307.9660, 1023.9500, 11.9725),
      vec3(320.0230, 913.0310, 9.8582),
      vec3(294.7030, 800.9020, 9.8490),
      vec3(219.9510, 721.3260, 9.8490),
      vec3(177.7510, 671.8930, 9.8490),
      vec3(246.4760, 667.0700, 9.8548),
      vec3(334.4910, 670.6870, 9.8524),
      vec3(380.3070, 644.1620, 10.0442),
      vec3(383.9250, 557.3520, 10.3795),
      vec3(380.3070, 487.4220, 10.6054),
      vec3(486.4080, 480.1880, 10.4553),
      vec3(534.6360, 457.2800, 9.8644),
      vec3(515.3450, 352.3850, 9.8673),
      vec3(500.8770, 245.0780, 9.9013),
      vec3(504.4940, 138.9770, 9.8660),
      vec3(477.9690, 94.3666, 10.1941),
      vec3(394.7760, 25.6422, 14.5354),
      vec3(328.4630, -33.4368, 9.8861),
      vec3(300.7320, -127.4810, 10.7760),
      vec3(289.8810, -182.9430, 10.4278),
      vec3(368.2510, -222.7300, 10.7668),
      vec3(359.8110, -303.5120, 10.8559),
      vec3(283.8520, -363.7960, 10.7751),
      vec3(233.2130, -425.2870, 10.7829),
      vec3(217.5390, -518.1250, 10.7829),
      vec3(181.3680, -526.5650, 10.5379),
      vec3(185.0610, -443.3400, 9.8402),
      vec3(198.2480, -371.0300, 9.5263),
    ],
  },
  {
    id: 6,
    nameKey: 'RACES06',
    boardModel: lh_race06,
    kmMajor: 9,
    kmMinor: 721,
    milesMajor: 6,
    milesMinor: 1,
    entryFee: 10000,
    reward: 40000,
    statId: 11,
    totalCheckpoints: 112,
    heading: 223.0,
    roadMin: vec3(-1041.856, -1004.363, 0.0),
    roadMax: vec3(-941.856, -904.363, 30.0),
    aiSpawns: [
      vec3(-996.9311, -942.3224, 13.6511),
      vec3(-991.6809, -947.7771, 13.6504),
      vec3(-995.0892, -950.5623, 13.6674),
    ],
    checkpoints: [
      vec3(-999.8854, -945.6920, 13.6685),
      vec3(-929.1530, -1029.4800, 13.6592),
      vec3(-887.9660, -1073.3500, 13.6478),
      vec3(-824.3960, -1040.2300, 9.8895),
      vec3(-823.5000, -946.2130, 9.8871),
      vec3(-764.4070, -925.6200, 9.4575),
      vec3(-677.5570, -930.9920, 13.6473),
      vec3(-588.0220, -932.7820, 20.4283),
      vec3(-492.2190, -932.7820, 25.0643),
      vec3(-396.4150, -935.4680, 22.5963),
      vec3(-295.2400, -939.0500, 16.4214),
      vec3(-189.5880, -930.0960, 11.0187),
      vec3(-104.5290, -895.1770, 9.2782),
      vec3(-22.1561, -870.1070, 9.2782),
      vec3(73.6471, -858.4680, 9.2780),
      vec3(131.8450, -787.7340, 9.2780),
      vec3(163.1830, -706.2570, 9.2780),
      vec3(173.0320, -646.2680, 15.1956),
      vec3(178.4040, -549.5700, 10.6900),
      vec3(184.6710, -452.8710, 9.8402),
      vec3(199.8920, -365.1260, 9.4650),
      vec3(224.9620, -275.5900, 10.9105),
      vec3(268.8350, -198.5900, 9.8572),
      vec3(308.2310, -115.3220, 9.8605),
      vec3(327.9280, -30.2626, 9.9096),
      vec3(389.7080, 20.7727, 14.2094),
      vec3(447.0110, 86.1337, 9.8733),
      vec3(399.5570, 172.9830, 9.8470),
      vec3(391.4990, 237.4490, 9.3895),
      vec3(340.4630, 253.5650, 10.1255),
      vec3(334.1960, 352.0550, 10.4291),
      vec3(349.4170, 444.2760, 10.4235),
      vec3(378.0680, 531.1260, 10.4235),
      vec3(382.5450, 607.2310, 10.4235),
      vec3(362.8470, 668.1160, 9.8940),
      vec3(264.3580, 669.9060, 9.8524),
      vec3(207.0550, 657.3710, 9.8490),
      vec3(178.4040, 670.8020, 9.8490),
      vec3(196.3110, 707.5110, 9.8490),
      vec3(272.4160, 765.7100, 9.8514),
      vec3(311.8120, 857.0360, 9.8551),
      vec3(318.9750, 974.3280, 10.6569),
      vec3(293.9050, 1067.4399, 12.0802),
      vec3(273.3120, 1139.0699, 20.0402),
      vec3(283.1610, 1200.8500, 16.7887),
      vec3(222.2760, 1234.8800, 16.1800),
      vec3(283.1610, 1281.4399, 16.1801),
      vec3(383.4410, 1281.4399, 16.1761),
      vec3(472.9760, 1278.7500, 16.5197),
      vec3(518.6390, 1258.1600, 15.5517),
      vec3(508.7900, 1164.1400, 16.0812),
      vec3(499.8370, 1074.6100, 16.7323),
      vec3(519.5350, 982.3860, 16.9283),
      vec3(552.8780, 901.8040, 13.8502),
      vec3(559.8260, 820.3260, 11.2706),
      vec3(544.6050, 726.3140, 9.9648),
      vec3(522.2210, 655.5810, 9.9354),
      vec3(419.2550, 680.6510, 10.2006),
      vec3(421.0450, 783.6170, 10.2006),
      vec3(424.6270, 871.3620, 10.1785),
      vec3(404.9290, 941.2000, 11.4493),
      vec3(303.7540, 950.1530, 20.4129),
      vec3(190.9390, 975.2230, 23.2634),
      vec3(94.2402, 987.7580, 9.8228),
      vec3(96.268, 908.9670, 9.7065),
      vec3(53.9491, 863.3030, 9.7037),
      vec3(10.9720, 895.5360, 9.7136),
      vec3(32.4606, 986.8630, 9.7345),
      vec3(33.3559, 1057.6000, 9.8576),
      vec3(15.4488, 1107.7400, 15.5335),
      vec3(-46.3308, 1051.3300, 9.8058),
      vec3(-138.5530, 1075.5000, 11.1801),
      vec3(-227.1930, 1083.5601, 19.3942),
      vec3(-314.9380, 1084.4600, 21.0711),
      vec3(-414.3220, 1085.3500, 10.4061),
      vec3(-505.6490, 1099.6801, 9.8647),
      vec3(-588.0220, 1145.3400, 9.8725),
      vec3(-671.2900, 1181.1600, 9.8725),
      vec3(-772.4650, 1176.6801, 9.8647),
      vec3(-856.6290, 1153.4000, 9.7009),
      vec3(-865.5820, 1063.8600, 9.8699),
      vec3(-868.2680, 962.6880, 9.8699),
      vec3(-870.0590, 857.9310, 9.8816),
      vec3(-859.3150, 762.1280, 9.8816),
      vec3(-755.4530, 752.2790, 9.8816),
      vec3(-672.1850, 734.3720, 9.9913),
      vec3(-676.6620, 634.9870, 9.8813),
      vec3(-685.6160, 539.1840, 9.8847),
      vec3(-695.4650, 448.7530, 9.8925),
      vec3(-704.4180, 356.5310, 9.8679),
      vec3(-728.5930, 291.1700, 9.9507),
      vec3(-798.4310, 306.3910, 10.2203),
      vec3(-891.5480, 317.1360, 10.2165),
      vec3(-976.6070, 323.4030, 10.1999),
      vec3(-1014.2100, 243.7160, 10.1766),
      vec3(-1053.6100, 150.5990, 10.2094),
      vec3(-1069.7200, 48.5286, 10.2116),
      vec3(-1067.9301, -15.9371, 10.2118),
      vec3(-1080.4700, -69.6585, 10.3946),
      vec3(-1149.4100, -77.7167, 10.3912),
      vec3(-1182.5400, -149.3450, 10.3799),
      vec3(-1183.4301, -251.4160, 10.3807),
      vec3(-1181.6400, -352.5910, 9.7105),
      vec3(-1196.8600, -449.2900, 9.7421),
      vec3(-1171.7900, -503.0110, 9.7692),
      vec3(-1089.4200, -504.8020, 10.1038),
      vec3(-1065.2500, -583.5930, 9.9241),
      vec3(-984.6650, -583.5930, 10.2854),
      vec3(-982.8740, -668.6520, 10.5705),
      vec3(-1058.9800, -679.3960, 10.5966),
      vec3(-1135.9800, -699.0940, 10.5742),
      vec3(-1111.8101, -789.5250, 10.6719),
      vec3(-1071.5100, -865.6310, 11.3928),
      vec3(-995.4090, -946.2130, 13.6582),
    ],
  },
];

function getBestTime(idx: number): number {
  if (idx === 0) return $.race1_best_time;
  if (idx === 1) return $.race2_best_time;
  if (idx === 2) return $.race3_best_time;
  if (idx === 3) return $.race4_best_time;
  if (idx === 4) return $.race5_best_time;
  return $.race6_best_time;
}

function setBestTime(idx: number, val: number): void {
  if (idx === 0) $.race1_best_time = val;
  else if (idx === 1) $.race2_best_time = val;
  else if (idx === 2) $.race3_best_time = val;
  else if (idx === 3) $.race4_best_time = val;
  else if (idx === 4) $.race5_best_time = val;
  else $.race6_best_time = val;
}

function getBestPosition(idx: number): number {
  if (idx === 0) return $.race1_best_position;
  if (idx === 1) return $.race2_best_position;
  if (idx === 2) return $.race3_best_position;
  if (idx === 3) return $.race4_best_position;
  if (idx === 4) return $.race5_best_position;
  return $.race6_best_position;
}

function setBestPosition(idx: number, val: number): void {
  if (idx === 0) $.race1_best_position = val;
  else if (idx === 1) $.race2_best_position = val;
  else if (idx === 2) $.race3_best_position = val;
  else if (idx === 3) $.race4_best_position = val;
  else if (idx === 4) $.race5_best_position = val;
  else $.race6_best_position = val;
}

function getRaceDone(idx: number): number {
  if (idx === 0) return $.done_race1_progress;
  if (idx === 1) return $.done_race2_progress;
  if (idx === 2) return $.done_race3_progress;
  if (idx === 3) return $.done_race4_progress;
  if (idx === 4) return $.done_race5_progress;
  return $.done_race6_progress;
}

function setRaceDone(idx: number, val: number): void {
  if (idx === 0) $.done_race1_progress = val;
  else if (idx === 1) $.done_race2_progress = val;
  else if (idx === 2) $.done_race3_progress = val;
  else if (idx === 3) $.done_race4_progress = val;
  else if (idx === 4) $.done_race5_progress = val;
  else $.done_race6_progress = val;
}

function applyRaceTextStyle(): void {
  Text.SetColor(180, 180, 180, 255);
  Text.SetJustify(true);
  Text.SetRightJustify(false);
  Text.SetWrapX(500.0);
  Text.SetProportional(true);
  Text.SetCenter(false);
  Text.SetBackground(false);
}

function drawRaceBoardHud(race: RaceConfig, raceIdx: number): void {
  let bestTime: number, bestPos: number, mins: number, secs: number;
  let posKey: string;

  applyRaceTextStyle();
  Text.SetScale(0.8, 2.0);
  Text.DisplayWithNumber(30.0, 145.0, 'RACES00', race.id);

  applyRaceTextStyle();
  Text.SetScale(0.8, 2.0);
  Text.Display(30.0, 165.0, race.nameKey);

  applyRaceTextStyle();
  Text.SetScale(0.6, 1.6);
  if (Game.AreMeasurementsInMeters()) {
    Text.DisplayWith2Numbers(30.0, 190.0, 'RACES13', race.kmMajor, race.kmMinor);
  } else {
    Text.DisplayWith2Numbers(30.0, 190.0, 'RACES23', race.milesMajor, race.milesMinor);
  }

  applyRaceTextStyle();
  Text.SetScale(0.65, 1.7);
  Text.DisplayWithNumber(30.0, 220.0, 'RACES07', race.entryFee);

  bestTime = getBestTime(raceIdx);
  applyRaceTextStyle();
  Text.SetScale(0.6, 1.6);
  if (bestTime === 99999999) {
    Text.Display(30.0, 310.0, 'RACES15');
  } else {
    mins = Math.floor(bestTime / 60);
    secs = bestTime % 60;
    Text.DisplayWith2Numbers(30.0, 310.0, secs > 9 ? 'RACES08' : 'RACES22', mins, secs);
  }

  bestPos = getBestPosition(raceIdx);
  applyRaceTextStyle();
  Text.SetScale(0.6, 1.6);
  if (bestPos === 99999999) {
    posKey = 'RACES16';
  } else if (bestPos === 0) {
    posKey = 'RACES09';
  } else if (bestPos === 1) {
    posKey = 'RACES10';
  } else if (bestPos === 2) {
    posKey = 'RACES11';
  } else {
    posKey = 'RACES12';
  }
  Text.Display(30.0, 325.0, posKey);
}

async function selectRace(): Promise<RaceConfig> {
  let raceIdx: number;
  let triReady: boolean, crossReady: boolean, leftReady: boolean, rightReady: boolean;
  let sticks: { leftStickX: number; leftStickY: number; rightStickX: number; rightStickY: number };
  let activeProp: ScriptObject, race: RaceConfig;

  await loadModels(...BOARD_MODELS);
  Text.UseCommands(true);

  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetAllCarsCanBeDamaged(false);
  Hud.SwitchWidescreen(true);

  clearArea(vec3(-967.7050, -827.3005, 2.0), 2.0, false);
  clearArea(vec3(-970.2131, -828.7170, 1.0), 1.0, false);
  setPlayerTransform($.player1, { x: -970.2131, y: -828.7170, z: 5.7702, heading: 90.0 });
  Camera.SetBehindPlayer();
  setFixedCamera(vec3(-971.9697, -825.7239, 8.5712), vec3(-970.9708, -825.7308, 8.6162), SwitchType.JumpCut);
  Text.PrintHelpForever('RACEHLP');

  raceIdx = 0;
  $.race_choice = 1;
  activeProp = createObjectAt(RACES[0].boardModel, BOARD_PROP_POS);
  $.race_route_1 = activeProp;

  triReady = false;
  crossReady = false;
  leftReady = false;
  rightReady = false;

  while (true) {
    await asyncWait(0);
    sticks = Pad.GetPositionOfAnalogueSticks(PadId.Pad1);

    if (Pad.IsButtonPressed(PadId.Pad1, Button.Triangle)) {
      if (triReady) {
        Text.ClearHelp();
        Text.UseCommands(false);
        FAIL('mission_failed');
      }
    } else {
      triReady = true;
    }

    if (Pad.IsButtonPressed(PadId.Pad1, Button.DpadLeft) || sticks.leftStickX < -100) {
      if (leftReady) {
        leftReady = false;
        Text.ClearThisPrint('RACES19');
        activeProp.delete();
        raceIdx = (raceIdx + RACES.length - 1) % RACES.length;
        $.race_choice = raceIdx + 1;
        activeProp = createObjectAt(RACES[raceIdx].boardModel, BOARD_PROP_POS);
        $.race_route_1 = activeProp;
      }
    } else {
      leftReady = true;
    }

    if (Pad.IsButtonPressed(PadId.Pad1, Button.DpadRight) || sticks.leftStickX > 100) {
      if (rightReady) {
        rightReady = false;
        Text.ClearThisPrint('RACES19');
        activeProp.delete();
        raceIdx = (raceIdx + 1) % RACES.length;
        $.race_choice = raceIdx + 1;
        activeProp = createObjectAt(RACES[raceIdx].boardModel, BOARD_PROP_POS);
        $.race_route_1 = activeProp;
      }
    } else {
      rightReady = true;
    }

    race = RACES[raceIdx];
    drawRaceBoardHud(race, raceIdx);

    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      if (crossReady) {
        crossReady = false;
        if ($.player1.isScoreGreater(race.entryFee - 1)) {
          $.player1.addScore(-race.entryFee);
          activeProp.delete();
          Text.ClearHelp();
          Text.UseCommands(false);
          return race;
        }
        Text.PrintNow('RACES19', 3000, 1);
      }
    } else {
      crossReady = true;
    }
  }
}

function getCheckpointPair(race: RaceConfig, cpIndex: number): { cur: Vec3; next: Vec3 } {
  let clampedCur: number, clampedNext: number;

  clampedCur = cpIndex + 1;
  if (clampedCur < 0) {
    clampedCur = 0;
  }
  if (clampedCur >= race.checkpoints.length) {
    clampedCur = race.checkpoints.length - 1;
  }
  clampedNext = clampedCur + 1;
  if (clampedNext >= race.checkpoints.length) {
    clampedNext = race.checkpoints.length - 1;
  }
  return { cur: race.checkpoints[clampedCur], next: race.checkpoints[clampedNext] };
}

function dist2DSquared(a: Vec3, b: Vec3): number {
  let dx: number, dy: number;

  dx = a.x - b.x;
  dy = a.y - b.y;
  return dx * dx + dy * dy;
}

function updateAiRacer(
  racer: RacerState,
  allRacers: RacerState[],
  racerIdx: number,
  race: RaceConfig,
  playerCp: number,
  playerCpPos: Vec3,
  gameTimer: number
): void {
  let carPos: Vec3, playerPos: Vec3, node: { nodeX: number; nodeY: number; nodeZ: number };
  let isBehindOther: boolean, j: number;
  let pair: { cur: Vec3; next: Vec3 };

  if (Car.IsDead(racer.car)) {
    if (!racer.car.isInWater()) {
      racer.cpIndex = 0;
    } else if (!racer.car.isOnScreen()) {
      carPos = racer.car.getCoordinates();
      node = Path.GetClosestCarNode(carPos.x, carPos.y, carPos.z);
      if (
        !World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 4.0, 4.0, 4.0) &&
        !Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 3.0)
      ) {
        racer.car.setCoordinates(node.nodeX, node.nodeY, node.nodeZ);
        racer.car.turnToFaceCoord(racer.cpPos.x, racer.cpPos.y);
      }
    }
    return;
  }

  racer.car.setHealth(1000);

  if (playerCp === racer.cpIndex) {
    carPos = racer.car.getCoordinates();
    playerPos = $.player1.getCoordinates();
    if (dist2DSquared(playerPos, playerCpPos) > dist2DSquared(carPos, playerCpPos)) {
      ++$.position;
    }
  } else if (playerCp < racer.cpIndex) {
    ++$.position;
  }

  if (!racer.car.locate3D(racer.stuckPos.x, racer.stuckPos.y, racer.stuckPos.z, 3.0, 3.0, 2.0, false)) {
    carPos = racer.car.getCoordinates();
    racer.stuckPos = vec3(carPos.x, carPos.y, carPos.z);
    racer.stuckTimer = gameTimer;
  } else if (gameTimer - racer.stuckTimer > 4000 && !racer.car.isOnScreen()) {
    carPos = racer.car.getCoordinates();
    node = Path.GetClosestCarNode(carPos.x, carPos.y, carPos.z);
    if (
      !World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 4.0, 4.0, 3.0) &&
      !Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 4.0)
    ) {
      racer.car.setCoordinates(node.nodeX, node.nodeY, node.nodeZ);
      racer.car.turnToFaceCoord(allRacers[2].cpPos.x, allRacers[2].cpPos.y);
    }
  }

  if (race.id > 4) {
    isBehindOther = false;
    for (j = 0; j < allRacers.length; j++) {
      if (j !== racerIdx && racer.cpIndex < allRacers[j].cpIndex - 4) {
        isBehindOther = true;
        break;
      }
    }
    if (
      isBehindOther &&
      !locatePlayerAnyMeans($.player1, racer.car.getCoordinates(), vec3(200.0, 200.0, 200.0), false) &&
      !racer.car.isOnScreen() &&
      !World.IsPointObscuredByAMissionEntity(racer.cpPos.x, racer.cpPos.y, racer.cpPos.z, 4.0, 4.0, 3.0) &&
      !Camera.IsPointOnScreen(racer.cpPos.x, racer.cpPos.y, racer.cpPos.z, 4.0)
    ) {
      racer.car.setCoordinates(racer.cpPos.x, racer.cpPos.y, racer.cpPos.z);
      racer.car.turnToFaceCoord(playerCpPos.x, playerCpPos.y);
    }
  }

  if (
    racer.cpIndex < playerCp - 4 &&
    !racer.car.isOnScreen() &&
    !World.IsPointObscuredByAMissionEntity(racer.cpPos.x, racer.cpPos.y, racer.cpPos.z, 4.0, 4.0, 3.0) &&
    !Camera.IsPointOnScreen(racer.cpPos.x, racer.cpPos.y, racer.cpPos.z, 4.0)
  ) {
    racer.car.setCoordinates(racer.cpPos.x, racer.cpPos.y, racer.cpPos.z);
    racer.car.turnToFaceCoord(playerCpPos.x, playerCpPos.y);
  }

  racer.car.setCruiseSpeed(racer.cpIndex > playerCp + 5 ? 25.0 : 50.0);

  if (racer.car.locate3D(racer.cpPos.x, racer.cpPos.y, racer.cpPos.z, racer.locateSize, racer.locateSize, racer.locateSize, false)) {
    racer.cpIndex++;
    pair = getCheckpointPair(race, racer.cpIndex);
    racer.cpPos = pair.cur;
    if (racer.cpIndex === 17) {
      racer.locateSize = 6.0;
    }
    if (racer.cpIndex === race.totalCheckpoints) {
      Text.PrintNow('RACES_8', 5000, 1);
      if (getBestPosition(race.id - 1) > $.position_to_store) {
        setBestPosition(race.id - 1, $.position_to_store);
      }
      FAIL('mission_failed');
    }
    if (racer.locateSize === 7.0) {
      racer.car.gotoCoordinates(racer.cpPos.x, racer.cpPos.y, racer.cpPos.z);
    } else {
      racer.car.gotoCoordinatesAccurate(racer.cpPos.x, racer.cpPos.y, racer.cpPos.z);
    }
  }
}

async function runRace(race: RaceConfig): Promise<void> {
  let i: number, raceIdx: number, playerCp: number, gameTimer: number;
  let earlyStart: boolean;
  let racers: RacerState[], car: Car, driver: Char, blip: Blip;
  let pair: { cur: Vec3; next: Vec3 }, playerCpPos: Vec3, nextBlipPos: Vec3;
  let countdownKeys: string[], countdownSounds: number[];

  raceIdx = race.id - 1;
  if (getRaceDone(raceIdx) === 0) {
    Stat.RegisterMissionGiven();
  }

  $.road1_x = race.roadMin.x;
  $.road1_y = race.roadMin.y;
  $.road1_z = race.roadMin.z;
  $.road2_x = race.roadMax.x;
  $.road2_y = race.roadMax.y;
  $.road2_z = race.roadMax.z;

  $.blip_chase = addCoordBlip(race.checkpoints[0]);
  await loadModels(...RACER_MODELS);
  Path.SwitchRoadsOff(race.roadMin.x, race.roadMin.y, race.roadMin.z, race.roadMax.x, race.roadMax.y, race.roadMax.z);

  racers = [];
  pair = getCheckpointPair(race, 0);
  for (i = 0; i < AI_VEHICLE_SPECS.length; i++) {
    car = spawnVehicle(AI_VEHICLE_SPECS[i].carModel, {
      x: race.aiSpawns[i].x,
      y: race.aiSpawns[i].y,
      z: race.aiSpawns[i].z,
      heading: race.heading,
    });
    car.lockDoors(CarLock.Locked);
    car.setProofs(false, true, false, false, false);
    car.setWatertight(true);
    car.setStrong(true);
    car.setUpsidedownNotDamaged(true);
    car.setStraightLineDistance(5);
    car.setCanBurstTires(false);
    driver = Char.CreateInsideCar(car, PedType.CivMale, AI_VEHICLE_SPECS[i].driverModel);
    driver.setCantBeDraggedOut(true);
    driver.setCanBeShotInVehicle(false);
    car.setIdle();
    car.setDrivingStyle(2);
    car.setCruiseSpeed(50.0);
    car.setOnlyDamagedByPlayer(true);

    racers.push({
      car,
      driver,
      blip: Blip.AddForCar(car),
      cpIndex: 0,
      cpPos: pair.cur,
      locateSize: 7.0,
      stuckPos: race.aiSpawns[i],
      stuckTimer: 0,
    });
    racers[i].blip.remove();
  }

  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetAllCarsCanBeDamaged(true);
  $.player1.setVisible(true);
  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  await asyncWait(0);
  await asyncWait(0);

  Text.PrintNow('RACES_1', 5000, 1);
  earlyStart = false;
  while (
    !$.player1.locateStoppedInCar3D(
      race.checkpoints[0].x,
      race.checkpoints[0].y,
      race.checkpoints[0].z,
      2.0,
      2.0,
      2.0,
      true
    )
  ) {
    await asyncWait(0);
    if (
      $.player1.locateStoppedOnFoot3D(
        race.checkpoints[0].x,
        race.checkpoints[0].y,
        race.checkpoints[0].z,
        2.0,
        2.0,
        2.0,
        true
      )
    ) {
      Text.PrintNow('RACES_2', 5000, 1);
    }
    for (i = 0; i < racers.length; i++) {
      if (Car.IsDead(racers[i].car)) {
        FAIL('mission_failed');
      }
      if (racers[i].car.getHealth() < 1000) {
        earlyStart = true;
        break;
      }
    }
    if (earlyStart) {
      break;
    }
  }

  for (i = 0; i < racers.length; i++) {
    racers[i].car.setOnlyDamagedByPlayer(false);
  }

  if (earlyStart) {
    Text.PrintBig('RACES_3', 1200, TextStyle.MiddleSmaller);
  } else {
    $.player1.setControl(false);
    Game.SetEveryoneIgnorePlayer($.player1, true);
    Game.SetAllCarsCanBeDamaged(false);
    countdownKeys = ['RACES_4', 'RACES_5', 'RACES_6', 'RACES_7'];
    countdownSounds = [
      ScriptSound.SoundRaceStart3,
      ScriptSound.SoundRaceStart2,
      ScriptSound.SoundRaceStart1,
      ScriptSound.SoundRaceStartGo,
    ];
    for (i = 0; i < countdownKeys.length; i++) {
      Text.PrintBig(countdownKeys[i], i === 3 ? 800 : 1100, TextStyle.MiddleSmaller);
      Sound.AddOneOffSound(0.0, 0.0, 0.0, countdownSounds[i]);
      if (i < 3) {
        await asyncWait(1000);
      }
    }
    $.player1.setControl(true);
    Game.SetEveryoneIgnorePlayer($.player1, false);
    Game.SetAllCarsCanBeDamaged(true);
  }

  for (i = 0; i < racers.length; i++) {
    if (Car.IsDead(racers[i].car)) {
      FAIL('mission_failed');
    }
  }

  $.blip_chase.remove();
  for (i = 0; i < racers.length; i++) {
    blip = Blip.AddForCar(racers[i].car);
    blip.changeDisplay(BlipDisplay.MarkerOnly);
    racers[i].blip = blip;
    racers[i].car.gotoCoordinates(racers[i].cpPos.x, racers[i].cpPos.y, racers[i].cpPos.z);
  }
  $.blip_car1 = racers[0].blip;
  $.blip_car2 = racers[1].blip;
  $.blip_car3 = racers[2].blip;

  playerCp = 0;
  playerCpPos = pair.cur;
  nextBlipPos = pair.next;

  $.blip_chase = addCoordBlip(playerCpPos);
  $.blip_chase.changeColor(BlipColor.Yellow);
  $.blip_chase.changeScale(3);
  $.second_blip = addCoordBlip(nextBlipPos);
  $.second_blip.changeColor(BlipColor.Yellow);
  $.second_blip.changeScale(2);

  $.race_timer = 0;
  Hud.DisplayTimerWithString($.$id.race_timer, TimerDirection.Up, 'RACES');

  while (playerCp < race.totalCheckpoints) {
    await asyncWait(0);
    gameTimer = Clock.GetGameTimer();
    $.position = 0;

    if ($.player1.locateInCar3D(playerCpPos.x, playerCpPos.y, playerCpPos.z, 6.0, 6.0, 6.0, false)) {
      Sound.AddOneOffSound(0.0, 0.0, 0.0, ScriptSound.SoundPartMissionComplete);
      playerCp++;
      $.blip_chase.remove();
      $.second_blip.remove();
      if (playerCp === race.totalCheckpoints) {
        break;
      }
      pair = getCheckpointPair(race, playerCp);
      playerCpPos = pair.cur;
      nextBlipPos = pair.next;

      $.blip_chase = addCoordBlip(playerCpPos);
      $.blip_chase.changeColor(playerCp < race.totalCheckpoints - 1 ? BlipColor.Yellow : BlipColor.Red);
      $.blip_chase.changeScale(3);
      if (playerCp < race.totalCheckpoints - 1) {
        $.second_blip = addCoordBlip(nextBlipPos);
        $.second_blip.changeColor(BlipColor.Yellow);
        $.second_blip.changeScale(2);
      }
    }

    for (i = 0; i < racers.length; i++) {
      updateAiRacer(racers[i], racers, i, race, playerCp, playerCpPos, gameTimer);
    }

    if ($.position === 0) Text.PrintNow('FIRST', 100, 1);
    else if ($.position === 1) Text.PrintNow('SECOND', 100, 1);
    else if ($.position === 2) Text.PrintNow('THIRD', 100, 1);
    else Text.PrintNow('FOURTH', 100, 1);
    $.position_to_store = $.position;

    if (playerCp === race.totalCheckpoints - 1) {
      Fx.DrawWeaponshopCorona(playerCpPos.x, playerCpPos.y, playerCpPos.z, 5.5, CoronaType.Circle, FlareType.None, 150, 0, 0);
    } else {
      Fx.DrawWeaponshopCorona(playerCpPos.x, playerCpPos.y, playerCpPos.z, 5.5, CoronaType.Circle, FlareType.None, 150, 150, 0);
    }
  }

  onRacePassed(race);
}

function onRacePassed(race: RaceConfig): void {
  let raceIdx: number, mins: number, secs: number;

  raceIdx = race.id - 1;
  $.race_timer = Math.floor($.race_timer / 1000);
  Stat.RegisterFastestTime(race.statId, $.race_timer);
  if (getRaceDone(raceIdx) === 0) {
    Stat.PlayerMadeProgress(1);
    Stat.RegisterOddjobMissionPassed();
    setRaceDone(raceIdx, 1);
  }

  mins = Math.floor($.race_timer / 60);
  secs = $.race_timer % 60;
  if (getBestTime(raceIdx) > $.race_timer) {
    setBestTime(raceIdx, $.race_timer);
    Text.PrintWith2NumbersNow(secs > 9 ? 'RACES17' : 'RACES20', mins, secs, 10000, 1);
  } else {
    Text.PrintWith2NumbersNow(secs > 9 ? 'RACES_9' : 'RACES21', mins, secs, 10000, 1);
  }

  setBestPosition(raceIdx, 0);
  $.player1.addScore(race.reward);
  Text.PrintWithNumberBig('RACES18', race.reward, 5000, TextStyle.Middle);
  $.player1.clearWantedLevel();
  Audio.PlayMissionPassedTune(1);
}

function cleanupRaces(): void {
  Path.SwitchRoadsOn($.road1_x, $.road1_y, $.road1_z, $.road2_x, $.road2_y, $.road2_z);
  $.blip_car1.remove();
  $.blip_car2.remove();
  $.blip_car3.remove();
  $.blip_chase.remove();
  $.second_blip.remove();

  $.race_route_1.delete();
  $.race_route_2.delete();
  $.race_route_3.delete();
  $.race_route_4.delete();
  $.race_route_5.delete();
  $.race_route_6.delete();

  releaseModels(...RACER_MODELS, ...BOARD_MODELS);
  Hud.ClearTimer($.$id.race_timer);
  $.timer_mobile_start = Clock.GetGameTimer();
  Text.UseCommands(false);
  Text.ClearHelp();
  ONMISSION = 0;
  Mission.Finish();
}

export default async function (): Promise<void> {
  let selectedRace: RaceConfig;

  try {
    ONMISSION = 1;
    await asyncWait(0);
    Text.LoadMissionText('RACES');
    $.position = 0;
    $.race_timer = 0;
    $.total_checkpoints = 0;
    $.position_to_store = 0;
    selectedRace = await selectRace();
    await runRace(selectedRace);
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in assets/races.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
  } finally {
    cleanupRaces();
  }
}
