import {
  BlipColor,
  BlipDisplay,
  Button,
  CameraMode,
  CarLock,
  CarMission,
  CounterDisplay,
  DrivingMode,
  Fade,
  MissionAudioSlot,
  PadId,
  PedStat,
  PedType,
  PickupType,
  PlayerMood,
  RadioChannel,
  SwitchType,
  TempAction,
  TextStyle,
  WaitState,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type Box3,
  type CutsceneLine,
  type Transform,
  type Vec3,
  clearArea,
  loadModels,
  loadSpecialChars,
  releaseModels,
  runCutscene,
  setFixedCamera,
  spawnVehicle,
  unloadSpecialChars,
  vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

const THREAT_PLAYER1 = 1;
const THREAT_GANG_CUBAN = 128;
const THREAT_GANG_HAITIAN = 256;
const THREAT_GANG_DIAZ = 1024;
const THREAT_GANG_PLAYER = 8192;
const GANG_DIAZ = 3;
const GEN3_DROPOFF: Transform = { x: -163.0, y: -1439.4, z: 9.0, heading: 201.5 };

const GEN3_MODELS = [
  admiral,
  CLa,
  CLb,
  cuban,
  HNa,
  HNb,
  CBa,
  burrito,
  voodoo,
  TEC9,
  sanchez,
  UZI,
  RUGER,
  infernus,
];

const CARGO_SHIP_LODS: readonly number[] = [
  LODCARGOSHP03,
  LODCARGOSHP04,
  LODCARGOSHP05,
  LODCARGOSHP24,
  LODCARGOSHP25,
  LODCARGOSHP28,
  LODCARGOSHP32,
  LODCARGOSHP35,
  LODCARGOSHP41,
  LODCARGOSHP47,
  LODCARGOSHP50,
  LODCARGOSHP51,
  LODCARGOSHP64,
  LODCARGOSHP70,
  LODCARGOSHP71,
  LODCARGOSHP72,
  LODCARGOSHP73,
  LODARGOHULL2,
];

const COL3A_LINES: CutsceneLine[] = [
  { time: 2880, key: 'GEN3_A' },
  { time: 4968, key: 'GEN3_B' },
  { time: 8932, key: 'GEN3_C' },
  { time: 11868, key: 'GEN3_D' },
  { time: 13573, key: 'GEN3_E' },
  { time: 16601, key: 'GEN3_F' },
  { time: 19737, key: 'GEN3_G' },
  { time: 23717, key: 'GEN3_H' },
];

const MEET_ROAD_BOXES: readonly Box3[] = [
  { min: vec3(378.103, -785.55, -10.908), max: vec3(448.572, -365.738, 15.096) },
  { min: vec3(461.047, -407.806, -5.549), max: vec3(470.15, -391.0296, 16.9967) },
  { min: vec3(435.0, -524.0, 8.06), max: vec3(471.0, -543.0, 10.22) },
  { min: vec3(459.0238, -516.2858, -9.8426), max: vec3(442.6711, -521.8006, 9.3815) },
  { min: vec3(453.827, -521.7261, -9.8193), max: vec3(458.1206, -518.6826, 9.8448) },
  { min: vec3(463.6935, -522.5222, -9.9304), max: vec3(458.2091, -523.7589, 9.9072) },
  { min: vec3(360.1251, -718.2709, 5.6599), max: vec3(358.0144, -714.4711, 15.5665) },
];

const CLEANUP_PED_ROADS_ON: readonly Box3[] = [
  { min: vec3(378.103, -785.55, -10.908), max: vec3(448.572, -365.738, 15.096) },
  { min: vec3(461.047, -407.806, -5.549), max: vec3(470.15, -391.0296, 16.9967) },
  { min: vec3(435.0, -524.0, 8.06), max: vec3(471.0, -543.0, 10.22) },
  { min: vec3(459.0238, -516.2858, -9.8426), max: vec3(442.6711, -521.8006, 9.3815) },
  { min: vec3(453.827, -521.7261, -9.8193), max: vec3(458.1206, -518.6826, 9.8448) },
  { min: vec3(467.448, -562.4217, 10.0455), max: vec3(498.3176, -559.6038, 10.0255) },
  { min: vec3(463.6935, -522.5222, -9.9304), max: vec3(458.2091, -523.7589, 9.9072) },
  { min: vec3(403.895782, -706.78685, 5.047491), max: vec3(401.164642, -707.573608, 12.059977) },
  { min: vec3(512.522766, -414.838806, 5.066745), max: vec3(515.015991, -419.548131, 12.066745) },
  { min: vec3(409.067291, -567.91864, 5.203645), max: vec3(407.802521, -563.997375, 11.118168) },
  { min: vec3(387.940216, -553.2854, 5.080599), max: vec3(388.572418, -557.278259, 11.06856) },
  { min: vec3(369.0032, -563.5308, 8.19), max: vec3(374.34494, -563.174072, 10.099979) },
];

const CLEANUP_PED_ROADS_OFF: readonly Box3[] = [
  { min: vec3(448.1194, -547.571, -9.5965), max: vec3(451.8866, -545.3828, 9.7703) },
  { min: vec3(363.3187, -740.4727, -9.8304), max: vec3(358.7317, -742.9393, 9.8132) },
  { min: vec3(252.7259, -1010.6981, -9.3932), max: vec3(247.8766, -1015.8472, 9.4152) },
  { min: vec3(433.9177, -580.8214, -9.7481), max: vec3(430.8031, -571.5383, 9.644) },
  { min: vec3(461.4449, -458.5997, -9.5192), max: vec3(466.4395, -452.1389, 9.5569) },
  { min: vec3(409.9822, -628.7527, -9.6987), max: vec3(401.5934, -633.8622, 9.7065) },
  { min: vec3(397.3751, -659.5804, -9.9223), max: vec3(392.3924, -652.4006, 12.6895) },
  { min: vec3(451.3571, -549.2508, -9.72), max: vec3(371.0886, -706.9174, 12.9341) },
];

const CLEANUP_CAR_ROADS_ON: readonly Box3[] = [
  { min: vec3(360.1251, -718.2709, 5.6599), max: vec3(358.0144, -714.4711, 15.5665) },
  { min: vec3(378.103, -785.55, -10.908), max: vec3(448.572, -365.738, 15.096) },
  { min: vec3(461.047, -407.806, -5.549), max: vec3(470.15, -391.0296, 16.9967) },
  { min: vec3(435.0, -524.0, 8.06), max: vec3(471.0, -543.0, 10.22) },
];

const CLEANUP_CAR_ROADS_OFF: readonly Box3[] = [
  { min: vec3(448.1194, -547.571, -9.5965), max: vec3(451.8866, -545.3828, 9.7703) },
  { min: vec3(363.3187, -740.4727, -9.8304), max: vec3(358.7317, -742.9393, 9.8132) },
  { min: vec3(252.7259, -1010.6981, -9.3932), max: vec3(247.8766, -1015.8472, 9.4152) },
  { min: vec3(458.3911, -489.0092, -10.0225), max: vec3(463.1796, -482.4622, 10.0225) },
  { min: vec3(433.9177, -580.8214, -9.7481), max: vec3(430.8031, -571.5383, 9.644) },
];

interface LanceAudioEntry {
  id: number;
  audio: string;
  text: string;
}

const LANCE_AUDIO_LINES: readonly LanceAudioEntry[] = [
  { id: 1, audio: 'COL3_10', text: 'GEN3_16' },
  { id: 3, audio: 'COL3_8', text: 'GEN3_14' },
  { id: 4, audio: 'COL3_18', text: 'GEN3_46' },
  { id: 5, audio: 'COL3_9', text: 'GEN3_15' },
  { id: 6, audio: 'COL3_20', text: 'GEN3_48' },
  { id: 7, audio: 'COL3_17', text: 'GEN3_47' },
  { id: 8, audio: 'COL3_19', text: 'GEN3_48' },
  { id: 9, audio: 'COL3_23', text: 'GEN3_52' },
];

function setCargoShipLodsVisible(visible: boolean): void {
  let i: number;

  for (i = 0; i < CARGO_SHIP_LODS.length; i++) {
    World.SetVisibilityOfClosestObjectOfType(-647.0, -1323.0, 19.9, 100.0, CARGO_SHIP_LODS[i], visible);
  }
}

async function playTimedLine(
  slot: MissionAudioSlot,
  audioKey: string,
  textKey: string,
  guardChar: Char
): Promise<void> {
  Audio.LoadMissionAudio(slot, audioKey as any);
  while (!Audio.HasMissionAudioLoaded(slot)) {
    await asyncWait(0);
  }
  Text.PrintNow(textKey, 5000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && !Char.IsDead(guardChar)) {
    await asyncWait(0);
  }
  Audio.ClearMissionAudio(slot);
  Text.ClearThisPrint(textKey);
}

async function playPreloadedLine(
  slot: MissionAudioSlot,
  textKey: string,
  guardChar: Char,
  skippable = false
): Promise<boolean> {
  Text.PrintNow(textKey, 5000, TextStyle.Middle);
  Audio.PlayMissionAudio(slot);
  while (!Audio.HasMissionAudioFinished(slot) && !Char.IsDead(guardChar)) {
    await asyncWait(0);
    if (skippable && Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      return true;
    }
  }
  Audio.ClearMissionAudio(slot);
  Text.ClearThisPrint(textKey);
  return false;
}

function createHaitianEnemy(car: Car, model: number, seat: number, health: number, extraThreats: number[]): Char {
  let guy: Char;
  let i: number;

  guy = seat < 0 ? Char.CreateInsideCar(car, PedType.Gang2, model) : Char.CreateAsPassenger(car, PedType.Gang2, model, seat);
  if (seat < 1) {
    guy.setCanBeShotInVehicle(false);
  }
  guy.giveWeapon(WeaponType.Tec9, 300000);
  guy.clearThreatSearch();
  guy.setThreatSearch(THREAT_GANG_DIAZ);
  guy.setThreatSearch(THREAT_GANG_CUBAN);
  for (i = 0; i < extraThreats.length; i++) {
    guy.setThreatSearch(extraThreats[i]);
  }
  guy.setPersonality(PedStat.ToughGuy);
  if (health > 0) {
    guy.setHealth(health);
  }
  return guy;
}

function addYellowBlip(char: Char): Blip {
  let blip: Blip;

  blip = Blip.AddForCharOld(char, BlipColor.Yellow, BlipDisplay.BlipOnly);
  blip.changeScale(2);
  return blip;
}

function updateCrouchShooter(guy: Char, activeFlag: number, timerInit: number, getUpDelayMs: number): number {
  if (Char.IsDead(guy) || activeFlag !== 1) {
    return timerInit;
  }
  if ($.player1.isShooting() && !$.player1.locateAnyMeansChar2D(guy, 5.0, 5.0, false)) {
    guy.setCrouch(true, 300000);
    return Clock.GetGameTimer();
  }
  if (Clock.GetGameTimer() - timerInit > getUpDelayMs) {
    guy.setCrouch(false, 100);
  }
  return timerInit;
}

async function updateLanceIntro(): Promise<void> {
  let skipped = false;

  if ($.introcut === 0 && $.protect_deal_flag === 0 && $.gun_g3.hasBeenCollected()) {
    $.player1.setControl(false);
    Hud.SwitchWidescreen(true);
    releaseModels(RUGER);
    await asyncWait(100);
    $.buddyscar_g3 = spawnVehicle(infernus, { x: 132.7045, y: -1211.9244, z: 15.2615, heading: 358.8415 });
    $.buddyscar_g3.changeColor(1, 1);
    $.buddy_g3 = Char.CreateInsideCar($.buddyscar_g3, PedType.Special, SPECIAL01);
    $.buddy_g3.clearThreatSearch();
    $.buddy_g3.setNeverTargeted(true);
    $.buddyscar_g3.setIdle();
    $.player1.setCurrentWeapon(WeaponType.Unarmed);
    $.buddy_g3.setHealth(600);
    $.buddyscar_g3.gotoCoordinatesAccurate(132.4825, -1199.1467, 16.7405);
    $.buddyscar_g3.setCruiseSpeed(15.0);
    clearArea(vec3(132.7045, -1211.9244, 15.2615), 30.0);
    Camera.SetFixedPosition(146.456787, -1198.274536, 17.666983, 0.0, 0.0, 0.0);
    Camera.PointAtChar($.buddy_g3, CameraMode.Fixed, SwitchType.JumpCut);
    clearArea(vec3(154.763, -1193.6187, 16.7333), 8.0);
    $.player1.setCoordinates(154.763, -1193.6187, 16.7333);
    $.player1.setHeading(122.5278);
    $.introcut = 1;
    $.protect_deal_flag = 1;
    TIMERA = 0;
  }

  if ($.introcut === 1 && $.protect_deal_flag === 1 && !Char.IsDead($.buddy_g3) && !Car.IsDead($.buddyscar_g3)) {
    if ($.buddyscar_g3.locate3D(132.4825, -1199.1467, 16.7405, 3.0, 3.0, 3.0, false)) {
      $.player1.setCoordinates(154.763, -1193.6187, 16.7333);
      $.player1.setHeading(122.5278);
      $.buddyscar_g3.gotoCoordinatesAccurate(151.2979, -1196.1636, 16.7405);
      $.buddyscar_g3.setCruiseSpeed(15.0);
      $.introcut = 2;
      TIMERA = 0;
    } else if (TIMERA > 25000) {
      $.buddyscar_g3.setCoordinates(133.0962, -1199.2028, 16.7405);
      $.buddyscar_g3.setHeading(272.7057);
      TIMERA = 0;
    }
  }

  if ($.introcut === 2 && $.protect_deal_flag === 1 && !Char.IsDead($.buddy_g3) && !Car.IsDead($.buddyscar_g3)) {
    if ($.buddyscar_g3.locate3D(151.2979, -1196.1636, 16.7405, 3.0, 3.0, 3.0, false)) {
      $.buddyscar_g3.setIdle();
      await asyncWait(750);
      setFixedCamera(vec3(155.740005, -1190.987915, 17.963013), vec3(155.10318, -1191.756714, 17.906145));
      if (!Char.IsDead($.buddy_g3) && !Car.IsDead($.buddyscar_g3)) {
        $.buddy_g3.setObjLeaveCar($.buddyscar_g3);
        $.player1.turnToFaceChar($.buddy_g3);
      }
      $.introcut = 3;
      TIMERA = 0;
    } else if (TIMERA > 25000) {
      $.buddyscar_g3.setCoordinates(151.3173, -1196.1471, 16.7405);
      $.buddyscar_g3.setHeading(268.9265);
      TIMERA = 0;
    }
  }

  if ($.introcut === 3 && $.protect_deal_flag === 1 && !Char.IsDead($.buddy_g3) && !$.buddy_g3.isInAnyCar()) {
    $.buddy_g3.setObjWalkToChar($.scplayer);
    TIMERA = 0;
    await playPreloadedLine(MissionAudioSlot.Slot1, 'GEN3_1', $.buddy_g3);
    $.introcut = 4;
  }

  if (
    !Char.IsDead($.buddy_g3) &&
    $.introcut === 4 &&
    $.protect_deal_flag === 1 &&
    ($.buddy_g3.isObjectivePassed() || TIMERA > 20000)
  ) {
    skipped = await playPreloadedLine(MissionAudioSlot.Slot2, 'GEN3_2', $.buddy_g3, true);
    if (!skipped) {
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL3_2a' as any);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL3_2b' as any);
      while (
        !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
        !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
      ) {
        await asyncWait(0);
      }
      setFixedCamera(vec3(156.172348, -1199.139648, 18.431152), vec3(155.531525, -1198.387207, 18.27806));
      if (!Char.IsDead($.buddy_g3)) {
        $.buddy_g3.setWaitState(WaitState.PlayAnimChat, 10000);
      }
      skipped = await playPreloadedLine(MissionAudioSlot.Slot1, 'GEN3_3', $.buddy_g3, true);
      if (!Char.IsDead($.buddy_g3)) {
        $.buddy_g3.setWaitState(WaitState.False, 100);
      }
    }
    if (!skipped) {
      await playPreloadedLine(MissionAudioSlot.Slot2, 'GEN3_4', $.buddy_g3, true);
    }

    Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
    Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
    $.scplayer.setWaitState(WaitState.False, 100);
    if (!Char.IsDead($.buddy_g3)) {
      $.buddy_g3.setWaitState(WaitState.False, 100);
    }
    Text.ClearSmallPrints();

    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL3_3' as any);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL3_4' as any);
    while (
      !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
      !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
    ) {
      await asyncWait(0);
    }

    if (!Char.IsDead($.buddy_g3)) {
      $.buddy_g3.followPlayer($.player1);
      $.buddy_g3.setAsPlayerFriend($.player1, true);
      $.buddy_ingroup_g3 = 1;
      $.buddy_g3.setRunning(true);
    }
    TIMERA = 0;
    Hud.SwitchWidescreen(false);
    $.player1.setControl(true);
    Camera.RestoreJumpcut();
    $.meeting_blip_s3 = Blip.AddForCoord($.meetingx_s3, $.meetingy_s3, 11.062);
    Text.PrintNow('GEN3_44', 10000, TextStyle.BottomRight);
    Audio.SetRadioChannel(RadioChannel.Fever, -1);
    $.protect_deal_flag = 2;
  }
}

function updateRugerHelp(): void {
  if ($.protect_deal_flag !== 2 || TIMERA <= 9500) {
    return;
  }

  if ($.rugerhelp_g3 === 0) {
    Text.PrintHelp('GEN3_57');
    TIMERA = 0;
    $.rugerhelp_g3 = 1;
  } else if ($.rugerhelp_g3 === 1) {
    $.controlmode = Pad.GetControllerMode();
    Text.PrintHelp($.controlmode === 3 ? 'GEN3_59' : 'GEN3_58');
    TIMERA = 0;
    $.rugerhelp_g3 = 2;
  } else if ($.rugerhelp_g3 === 2) {
    $.controlmode = Pad.GetControllerMode();
    Text.PrintHelp($.controlmode === 3 ? 'GEN3_62' : $.controlmode === 2 ? 'GEN3_61' : 'GEN3_60');
    TIMERA = 0;
    $.rugerhelp_g3 = 3;
  }
}

async function updateDiazMeeting(): Promise<void> {
  let i: number;
  let box: Box3;

  if (
    $.protect_deal_flag === 2 &&
    !Char.IsDead($.buddy_g3) &&
    $.player1.locateStoppedAnyMeans3D($.meetingx_s3, $.meetingy_s3, $.meetingz_s3, 3.0, 3.0, 1.5, true) &&
    $.buddy_g3.locateStoppedAnyMeans3D($.meetingx_s3, $.meetingy_s3, $.meetingz_s3, 3.0, 3.0, 1.5, false)
  ) {
    releaseModels(INFERNUS);
    $.buddyscar_g3.markAsNoLongerNeeded();
    for (i = 0; i < MEET_ROAD_BOXES.length; i++) {
      box = MEET_ROAD_BOXES[i];
      if (i !== 6) {
        Path.SwitchPedRoadsOff(box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z);
      }
      if (i < 3 || i === 6) {
        Path.SwitchRoadsOff(box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z);
      }
    }

    $.player1.setControl(false);
    Hud.SwitchWidescreen(true);
    $.meeting_blip_s3.remove();
    $.buddy_ingroup_g3 = 2;
    if ($.player1.isInAnyCar()) {
      $.scplayer.setObjLeaveAnyCar();
    }
    if ($.buddy_g3.isInAnyCar()) {
      $.buddy_g3.setObjLeaveAnyCar();
    }
    clearArea(vec3($.dealcarx_g3, $.dealcary_g3, 50.0), 50.0);

    $.coke_barons_car = spawnVehicle(admiral, {
      x: $.dealcarx_g3,
      y: $.dealcary_g3,
      z: $.dealcarz_g3,
      heading: $.dealcar_heading,
    });
    $.coke_barons_car.changeColor(8, 8);
    $.coke_barons_car.setIdle();
    $.coke_barons_car.lockDoors(CarLock.LockoutPlayerOnly);
    $.coke_barons_car.setProofs(true, true, true, true, true);
    $.coke_barons_car.setCanBurstTires(false);

    $.coke_baron_g3 = Char.CreateInsideCar($.coke_barons_car, PedType.Gang4, SPECIAL02);
    $.coke_barons_car.setIdle();
    $.coke_baron_g3.clearThreatSearch();
    $.coke_baron_g3.setHealth(500);
    $.coke_baron_g3.setNeverTargeted(true);

    $.coke_barons_goon1 = Char.CreateAsPassenger($.coke_barons_car, PedType.Gang4, CLb, 0);
    $.coke_barons_goon1.giveWeapon(WeaponType.Uzi, 3000);
    $.coke_barons_goon1.clearThreatSearch();
    $.coke_barons_goon1.setHealth(10);
    $.coke_barons_goon1.setThreatSearch(THREAT_GANG_HAITIAN);
    $.coke_barons_goon1.setPersonality(PedStat.ToughGuy);
    $.coke_barons_goon1.setAccuracy(10);
    $.coke_barons_goon1.setNeverTargeted(true);

    $.coke_barons_goon2 = Char.CreateAsPassenger($.coke_barons_car, PedType.Gang4, CLa, 1);
    $.coke_barons_goon2.giveWeapon(WeaponType.Uzi, 3000);
    $.coke_barons_goon2.clearThreatSearch();
    $.coke_barons_goon2.setHealth(10);
    $.coke_barons_goon2.setThreatSearch(THREAT_GANG_HAITIAN);
    $.coke_barons_goon2.setPersonality(PedStat.ToughGuy);
    $.coke_barons_goon2.setAccuracy(10);
    $.coke_barons_goon2.setNeverTargeted(true);

    $.coke_barons_car.setCruiseSpeed(14.0);
    $.coke_barons_car.gotoCoordinatesAccurate($.dealcarx_g3goto, $.dealcary_g3goto, $.dealcarz_g3goto);
    setFixedCamera(vec3(453.441742, -534.789673, 19.791883), vec3(453.72766, -533.84845, 19.612853));
    $.protect_deal_flag = 3;
    TIMERA = 0;
  }

  if (
    $.protect_deal_flag === 3 &&
    !Char.IsDead($.buddy_g3) &&
    !Char.IsDead($.coke_baron_g3) &&
    !Char.IsDead($.coke_barons_goon1) &&
    !Char.IsDead($.coke_barons_goon2) &&
    !Car.IsDead($.coke_barons_car)
  ) {
    if ($.coke_barons_car.locate2D($.dealcarx_g3goto, $.dealcary_g3goto, 1.3, 1.0, false)) {
      setFixedCamera(vec3(462.343658, -491.151184, 11.731792), vec3(462.328552, -490.154297, 11.654379));
      $.coke_barons_car.setIdle();
      if (!$.buddy_g3.isInAnyCar() && !$.player1.isInAnyCar()) {
        clearArea(vec3(461.424408, -493.834625, 100.0), 100.0);
        $.player1.setCoordinates(461.459717, -494.802185, -100.0);
        $.buddy_g3.setCoordinates(462.499512, -495.662323, -100.0);
        clearArea(vec3(461.424408, -493.834625, 100.0), 100.0);
        $.player1.turnToFaceChar($.coke_baron_g3);
        $.buddy_g3.turnToFaceChar($.coke_baron_g3);
        $.buddy_g3.leaveGroup();
        $.buddy_g3.setRunning(false);
        $.player1.setCurrentWeapon(WeaponType.Unarmed);
        if ($.coke_baron_g3.isInAnyCar()) {
          $.coke_baron_g3.setObjLeaveAnyCar();
        }
        $.coke_baron_g3.setObjGotoCoordOnFoot(461.424408, -493.834625);
        await asyncWait(350);
        $.scriptedcut3 = 1;
        if (!Char.IsDead($.coke_barons_goon1) && $.coke_barons_goon1.isInAnyCar()) {
          $.coke_barons_goon1.setObjLeaveAnyCar();
          await asyncWait(250);
        }
        if (!Char.IsDead($.coke_barons_goon2) && $.coke_barons_goon2.isInAnyCar()) {
          $.coke_barons_goon2.setObjLeaveAnyCar();
        }
        if (!Char.IsDead($.coke_barons_goon1)) {
          $.coke_barons_goon1.setObjGotoCoordOnFoot(460.934236, -492.701843);
        }
        if (!Char.IsDead($.coke_barons_goon2)) {
          $.coke_barons_goon2.setObjGotoCoordOnFoot(462.725861, -492.77356);
        }
        $.protect_deal_flag = 4;
        TIMERA = 0;
      }
    } else if (TIMERA > 20000) {
      $.coke_barons_car.setCoordinates($.dealcarx_g3goto, $.dealcary_g3goto, -100.0);
      $.coke_barons_car.setHeading($.dealcar_heading);
      TIMERA = 0;
    }
  }

  if (
    $.scriptedcut3 === 1 &&
    !Char.IsDead($.coke_baron_g3) &&
    !Char.IsDead($.buddy_g3) &&
    !$.coke_baron_g3.isOnScreen()
  ) {
    Camera.SetFixedPosition(458.086622, -494.786041, 11.684911, 0.0, 0.0, 0.0);
    Camera.PointAtChar($.coke_baron_g3, CameraMode.Fixed, SwitchType.JumpCut);
    $.scriptedcut3 = 2;
  }

  if (
    $.protect_deal_flag === 4 &&
    !Char.IsDead($.coke_baron_g3) &&
    !Char.IsDead($.buddy_g3) &&
    !Char.IsDead($.coke_barons_goon1) &&
    !Char.IsDead($.coke_barons_goon2) &&
    !Car.IsDead($.coke_barons_car)
  ) {
    if (!$.player1.locateStoppedOnFoot2D(461.4445, -495.214325, 2.0, 2.0, false)) {
      if (TIMERA > 20000) {
        $.player1.setCoordinates(461.459717, -494.802185, -100.0);
        $.player1.setHeading(350.0);
        TIMERA = 0;
      }
    } else if (!$.buddy_g3.locateStoppedOnFoot2D(461.4445, -495.214325, 2.0, 2.0, false)) {
      if (TIMERA > 20000) {
        $.buddy_g3.setCoordinates(462.499512, -495.662323, -100.0);
        $.buddy_g3.setHeading(350.0);
        TIMERA = 0;
      }
    } else if (!$.coke_baron_g3.locateStoppedOnFoot2D(461.4445, -495.214325, 2.0, 2.0, false)) {
      if (TIMERA > 20000) {
        $.coke_baron_g3.setCoordinates(461.424408, -493.834625, -100.0);
        $.coke_baron_g3.setHeading(169.954);
        TIMERA = 0;
      }
    } else {
      $.buddy_g3.setRunning(false);
      $.coke_baron_g3.setObjNoObj();
      $.scplayer.setObjNoObj();
      $.coke_baron_g3.turnToFacePlayer($.player1);
      $.coke_barons_car.freezePosition(true);
      $.coke_baron_g3.setWaitState(WaitState.PlayAnimChat, 10000);
      await playPreloadedLine(MissionAudioSlot.Slot1, 'GEN3_5', $.coke_baron_g3);
      $.coke_baron_g3.setWaitState(WaitState.False, 100);
      $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
      await playPreloadedLine(MissionAudioSlot.Slot2, 'GEN3_6', $.coke_baron_g3);
      $.scplayer.setWaitState(WaitState.False, 100);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL3_5' as any);
      Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL3_6' as any);
      while (
        !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
        !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
      ) {
        await asyncWait(0);
      }
      TIMERA = 0;
      $.protect_deal_flag = 5;
    }
  }

  if ($.protect_deal_flag === 5 && !Char.IsDead($.coke_baron_g3) && !Char.IsDead($.buddy_g3) && TIMERA > 500) {
    $.coke_baron_g3.setStayInSamePlace(true);
    $.player1.turnToFaceChar($.buddy_g3);
    $.buddy_g3.turnToFacePlayer($.player1);
    Camera.SetFixedPosition(463.020477, -492.50528, 11.515018, 0.0, 0.0, 0.0);
    Camera.PointAtChar($.scplayer, CameraMode.Fixed, SwitchType.JumpCut);
    if (!Char.IsDead($.coke_barons_goon2)) {
      $.coke_barons_goon2.setVisible(false);
    }
    $.scplayer.setWaitState(WaitState.PlayAnimChat, 10000);
    await playPreloadedLine(MissionAudioSlot.Slot1, 'GEN3_7', $.coke_baron_g3);
    if (!Char.IsDead($.scplayer)) {
      $.scplayer.setWaitState(WaitState.False, 100);
    }
    if (!Char.IsDead($.buddy_g3)) {
      $.buddy_g3.setWaitState(WaitState.PlayAnimChat, 10000);
    }
    await playPreloadedLine(MissionAudioSlot.Slot2, 'GEN3_8', $.coke_baron_g3);
    if (!Char.IsDead($.buddy_g3)) {
      $.buddy_g3.setWaitState(WaitState.False, 100);
    }
    $.buddy_g3.leaveGroup();
    TIMERA = 0;
    $.protect_deal_flag = 6;
  }

  if (
    $.protect_deal_flag === 6 &&
    !Char.IsDead($.coke_baron_g3) &&
    !Char.IsDead($.buddy_g3) &&
    !Char.IsDead($.coke_barons_goon1) &&
    !Char.IsDead($.coke_barons_goon2)
  ) {
    $.coke_baron_g3.giveWeapon(WeaponType.Uzi, 3000);
    $.coke_barons_goon2.setVisible(true);
    Hud.SwitchWidescreen(false);
    Camera.Restore();
    $.player1.setControl(true);
    $.roof_blip_g3 = Blip.AddForCoord($.roofposx, $.roofposy, $.roofposz);
    $.buddy_g3.followPath($.lanceposx, $.lanceposy, $.lanceposz, 1.0, 1);
    $.coke_baron_g3.setStayInSamePlace(true);
    $.coke_barons_goon1.setStayInSamePlace(true);
    $.coke_barons_goon2.setStayInSamePlace(true);
    $.coke_baron_g3.setCanBeDamagedByMembersOfGang(GANG_DIAZ, false);
    $.coke_barons_goon1.setCanBeDamagedByMembersOfGang(GANG_DIAZ, false);
    $.coke_barons_goon2.setCanBeDamagedByMembersOfGang(GANG_DIAZ, false);
    TIMERA = 0;
    $.protect_deal_flag = 7;
  }

  if (
    $.protect_deal_flag === 7 &&
    !Char.IsDead($.buddy_g3) &&
    !$.buddy_g3.locateOnFoot3D($.lanceposx, $.lanceposy, $.lanceposz, 2.0, 2.0, 2.0, false)
  ) {
    $.buddy_g3.followPath($.lanceposx, $.lanceposy, $.lanceposz, 1.0, 1);
  }
}

function updateHealthBars(): void {
  if ($.protect_deal_flag <= 6) {
    return;
  }
  $.diaz_health_bar = !Char.IsDead($.coke_baron_g3) ? $.coke_baron_g3.getHealth() / 5 : 0;
  if ($.diaz_health_bar <= 0) {
    Hud.ClearCounter($.$id.diaz_health_bar);
  }
  $.lance_health_bar = !Char.IsDead($.buddy_g3) ? $.buddy_g3.getHealth() / 6 : 0;
  if ($.lance_health_bar <= 0) {
    Hud.ClearCounter($.$id.lance_health_bar);
  }
}

function updateLanceAudio(): void {
  let entry: LanceAudioEntry | undefined;
  let i: number;

  if ($.protect_deal_flag <= 7 || $.protect_deal_flag >= 13) {
    return;
  }

  if (!Char.IsDead($.buddy_g3)) {
    if ($.playingaudio === 0) {
      if (Char.IsDead($.coke_barons_goon1) && $.cbgooncounter1 === 0) {
        $.playingaudio = 1;
        $.playingaudiostate = 0;
      } else if ($.buddy1help < 4 && $.buddy_g3.hasBeenDamagedByWeapon(WeaponType.Tec9)) {
        $.buddy_g3.clearLastWeaponDamage();
        $.playingaudio = $.buddy1help === 0 ? 3 : $.buddy1help + 5;
        $.playingaudiostate = 0;
      } else if ($.buddy_g3.isShooting() && $.buddyshootcounter < 3) {
        $.playingaudio = $.buddyshootcounter === 0 ? 4 : $.buddyshootcounter === 1 ? 5 : 9;
        $.playingaudiostate = 0;
      }
    }

    if ($.playingaudio > 0) {
      for (i = 0; i < LANCE_AUDIO_LINES.length; i++) {
        if (LANCE_AUDIO_LINES[i].id === $.playingaudio) {
          entry = LANCE_AUDIO_LINES[i];
          break;
        }
      }
      if (entry) {
        if ($.playingaudiostate === 0) {
          Audio.LoadMissionAudio(MissionAudioSlot.Slot1, entry.audio as any);
          $.playingaudiostate = 1;
        } else if ($.playingaudiostate === 1 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
          Text.PrintNow(entry.text, 5000, TextStyle.Middle);
          Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
          $.playingaudiostate = 3;
        } else if ($.playingaudiostate === 3 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
          Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
          Text.ClearThisPrint(entry.text);
          if ($.playingaudio === 1) {
            $.cbgooncounter1 = 1;
          } else if ($.playingaudio === 3 || $.playingaudio === 6 || $.playingaudio === 7 || $.playingaudio === 8) {
            $.buddy1help++;
          } else {
            $.buddyshootcounter++;
          }
          $.playingaudiostate = 0;
          $.playingaudio = 0;
        }
      }
    }
  } else if ($.playingaudio > 0) {
    for (i = 0; i < LANCE_AUDIO_LINES.length; i++) {
      if (LANCE_AUDIO_LINES[i].id === $.playingaudio) {
        Text.ClearThisPrint(LANCE_AUDIO_LINES[i].text);
        break;
      }
    }
    Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
    if ($.playingaudio === 1) {
      $.cbgooncounter1 = 1;
    } else if ($.playingaudio === 3 || $.playingaudio === 6 || $.playingaudio === 7 || $.playingaudio === 8) {
      $.buddy1help++;
    } else {
      $.buddyshootcounter++;
    }
    $.playingaudiostate = 0;
    $.playingaudio = 0;
  }
}

async function updateCubanArrival(): Promise<void> {
  let pos1: Vec3;
  let pos2: Vec3;

  if (
    $.protect_deal_flag === 7 &&
    !Char.IsDead($.coke_baron_g3) &&
    !Char.IsDead($.buddy_g3) &&
    $.player1.locateStoppedOnFoot3D($.roofposx, $.roofposy, $.roofposz, 1.0, 1.0, 2.0, true)
  ) {
    if ($.buddy_g3.locateOnFoot3D($.lanceposx, $.lanceposy, $.lanceposz, 2.0, 2.0, 2.0, false)) {
      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      World.SetCarDensityMultiplier(0.0);
      $.buddy_g3.setHeading($.lanceheadingpos);
      $.roof_blip_g3.remove();
      $.coke_baron_g3.setOnlyDamagedByPlayer(true);

      await loadModels(cuban, CBa, HNa, HNb, burrito, voodoo, TEC9);
      clearArea(vec3($.otherdeal_carx, $.otherdeal_cary, 500.0), 500.0);

      $.otherdeal_car = spawnVehicle(cuban, {
        x: $.otherdeal_carx,
        y: $.otherdeal_cary,
        z: $.otherdeal_carz,
        heading: $.otherdealheading,
      });
      $.otherdeal_car.setCanBurstTires(false);
      $.otherdeal_car.setOnlyDamagedByPlayer(true);
      $.otherdeal_car.setStraightLineDistance(3);
      $.otherdeal_car.setHealth(3500);

      $.cubandrugdealerboss = Char.CreateInsideCar($.otherdeal_car, PedType.Gang1, CBa);
      $.cubandrugdealerboss.giveWeapon(WeaponType.Tec9, 3000);
      $.otherdeal_car.setIdle();
      $.cubandrugdealerboss.clearThreatSearch();
      $.cubandrugdealerboss.setThreatSearch(THREAT_GANG_HAITIAN);
      $.cubandrugdealerboss.setHealth(10);
      $.cubandrugdealerboss.setNeverTargeted(true);

      $.cubandrugdealer1 = Char.CreateAsPassenger($.otherdeal_car, PedType.Gang1, CBa, 0);
      $.cubandrugdealer1.giveWeapon(WeaponType.Tec9, 3000);
      $.cubandrugdealer1.clearThreatSearch();
      $.cubandrugdealer1.setThreatSearch(THREAT_GANG_HAITIAN);
      $.cubandrugdealer1.setHealth(10);
      $.cubandrugdealer1.followChar($.cubandrugdealerboss);
      $.cubandrugdealer1.setNeverTargeted(true);

      if (!Char.IsDead($.coke_baron_g3)) {
        $.coke_baron_g3.turnToFaceChar($.cubandrugdealerboss);
      }
      setFixedCamera(vec3(461.699866, -476.137939, 18.455095), vec3(461.576569, -477.068756, 18.110779));
      $.otherdeal_car.setCoordinates(448.662, -525.4344, 9.576);
      $.otherdeal_car.setHeading(329.7276);
      $.otherdeal_car.gotoCoordinatesAccurate(465.276642, -496.309357, 10.829483);
      $.otherdeal_car.setCruiseSpeed(8.0);
      $.scplayer.turnToFaceChar($.cubandrugdealerboss);
      Text.PrintNow('GEN3_37', 10000, TextStyle.BottomRight);
      Hud.DisplayNthCounterWithString($.diaz_health_bar, CounterDisplay.Bar, 1, 'GEN3_22');
      Hud.DisplayNthCounterWithString($.lance_health_bar, CounterDisplay.Bar, 2, 'GEN3_49');
      TIMERA = 0;
      $.protect_deal_flag = 8;
    } else if (TIMERA > 35000) {
      $.buddy_g3.setCoordinates($.lanceposx, $.lanceposy, $.lanceposz);
      TIMERA = 0;
    }
  }

  if (
    $.protect_deal_flag === 8 &&
    !Char.IsDead($.coke_baron_g3) &&
    !Char.IsDead($.buddy_g3) &&
    !Char.IsDead($.cubandrugdealerboss) &&
    !Char.IsDead($.cubandrugdealer1) &&
    !Car.IsDead($.otherdeal_car)
  ) {
    if ($.otherdeal_car.locate2D(465.276642, -496.309357, 1.5, 1.5, false)) {
      $.otherdeal_car.setCruiseSpeed(0.0);
      $.player1.turnToFaceChar($.cubandrugdealerboss);
      Hud.SwitchWidescreen(false);
      $.player1.setControl(true);
      Text.ClearThisPrint('GEN3_37');
      Camera.RestoreJumpcut();
      Camera.SetBehindPlayer();
      $.coke_baron_g3.setThreatSearch(THREAT_GANG_HAITIAN);
      $.coke_baron_g3.setPersonality(PedStat.ToughGuy);
      $.cubandrugdealerboss.setObjLeaveCar($.otherdeal_car);
      $.cubandrugdealer1.setObjLeaveCar($.otherdeal_car);
      $.protect_deal_flag = 9;
      TIMERA = 0;
    } else if (TIMERA > 20000) {
      $.otherdeal_car.setCoordinates(465.276642, -496.309357, -100.0);
      $.otherdeal_car.setHeading(349.697);
      TIMERA = 0;
    }
  }

  if (
    $.protect_deal_flag === 9 &&
    !Char.IsDead($.coke_baron_g3) &&
    !Char.IsDead($.buddy_g3) &&
    !Char.IsDead($.cubandrugdealerboss) &&
    !Char.IsDead($.cubandrugdealer1) &&
    !$.cubandrugdealerboss.isInAnyCar() &&
    !$.cubandrugdealer1.isInAnyCar() &&
    !Car.IsDead($.otherdeal_car)
  ) {
    $.otherdeal_car.lockDoors(CarLock.LockoutPlayerOnly);
    $.cubandrugdealerboss.setObjGotoCoordOnFoot(461.459717, -494.802185);
    $.cubandrugdealer1.setObjGotoCoordOnFoot(462.499512, -495.662323);
    $.protect_deal_flag = 10;
  }

  if (
    $.protect_deal_flag === 10 &&
    !Char.IsDead($.coke_baron_g3) &&
    !Char.IsDead($.buddy_g3) &&
    !Char.IsDead($.cubandrugdealerboss) &&
    !Char.IsDead($.cubandrugdealer1) &&
    ($.cubandrugdealerboss.locateStoppedOnFoot2D(461.4445, -495.214325, 2.5, 2.5, false) || TIMERA > 35000) &&
    ($.cubandrugdealer1.locateStoppedOnFoot2D(461.4445, -495.214325, 3.0, 3.0, false) || TIMERA > 35000)
  ) {
    pos1 = $.cubandrugdealerboss.getCoordinates();
    pos2 = $.coke_baron_g3.getCoordinates();
    $.briefcaseobject_g3x = (pos1.x + pos2.x) / 2.0;
    $.briefcaseobject_g3y = (pos1.y + pos2.y) / 2.0;
    $.briefcase_deal = ScriptObject.Create(BRIEFCASE, $.briefcaseobject_g3x, $.briefcaseobject_g3y, 10.062503);
    $.coke_baron_g3.setOnlyDamagedByPlayer(false);
    $.coke_baron_g3.setSuffersCriticalHits(false);
    $.buddy_g3.setSuffersCriticalHits(false);
    Game.SetCharsChatting($.cubandrugdealerboss, $.coke_baron_g3, 20000);
    $.cubandrugdealer1.leaveGroup();
    $.cubandrugdealer1.setStayInSamePlace(true);
    $.cubandrugdealerboss.setStayInSamePlace(true);
    TIMERA = 0;
    $.player1.setMood(PlayerMood.Angry, 120000);
    $.protect_deal_flag = 11;
  }

  if (
    $.protect_deal_flag === 11 &&
    TIMERA > 4000 &&
    !Char.IsDead($.buddy_g3) &&
    !Char.IsDead($.coke_barons_goon1) &&
    !Char.IsDead($.coke_barons_goon2) &&
    !Char.IsDead($.cubandrugdealer1)
  ) {
    $.buddy_g3.setStayInSamePlace(true);
    $.buddy_g3.setThreatSearch(THREAT_GANG_HAITIAN);
    $.buddy_g3.giveWeapon(WeaponType.Uzi, 300000);
    $.buddy_g3.setPersonality(PedStat.ToughGuy);
    $.coke_barons_goon1.setStayInSamePlace(false);
    $.coke_barons_goon2.setStayInSamePlace(false);
    $.cubandrugdealer1.setStayInSamePlace(false);
    Text.PrintHelp('HELP45');
    TIMERA = 0;
    TIMERB = 0;
    $.protect_deal_flag = 12;
  }
}

function updateFriendlyFireChecks(): void {
  if ($.protect_deal_flag > 5 && $.protect_deal_flag < 13 && $.car1hasgone === 0) {
    if (
      $.coke_baron_g3.hasBeenDamagedByChar($.scplayer) ||
      $.coke_barons_goon1.hasBeenDamagedByChar($.scplayer) ||
      $.coke_barons_goon2.hasBeenDamagedByChar($.scplayer) ||
      Char.IsDead($.coke_barons_goon1) ||
      Char.IsDead($.coke_barons_goon2)
    ) {
      if (!Char.IsDead($.coke_baron_g3)) {
        $.coke_baron_g3.setThreatSearch(THREAT_PLAYER1);
        $.coke_baron_g3.clearLastDamageEntity();
      }
      if (!Char.IsDead($.coke_barons_goon1)) {
        $.coke_barons_goon1.setThreatSearch(THREAT_PLAYER1);
        $.coke_barons_goon1.clearLastDamageEntity();
      }
      if (!Char.IsDead($.coke_barons_goon2)) {
        $.coke_barons_goon2.setThreatSearch(THREAT_PLAYER1);
        $.coke_barons_goon2.clearLastDamageEntity();
      }
      Text.PrintNow('GEN3_33', 7000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }

  if ($.protect_deal_flag > 7 && $.protect_deal_flag < 13 && $.car1hasgone === 0) {
    if (
      $.cubandrugdealerboss.hasBeenDamagedByChar($.scplayer) ||
      $.cubandrugdealer1.hasBeenDamagedByChar($.scplayer)
    ) {
      if (!Char.IsDead($.cubandrugdealerboss)) {
        $.cubandrugdealerboss.setThreatSearch(THREAT_PLAYER1);
        $.coke_baron_g3.clearLastDamageEntity();
      }
      if (!Char.IsDead($.cubandrugdealer1)) {
        $.cubandrugdealer1.setThreatSearch(THREAT_PLAYER1);
        $.coke_barons_goon1.clearLastDamageEntity();
      }
      Text.PrintNow('GEN3_34', 7000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }

  if (
    $.protect_deal_flag === 12 &&
    !$.player1.isInAngledArea2D(453.5544, -461.5191, 441.1417, -531.2878, 33.5, false) &&
    !Char.IsDead($.coke_baron_g3) &&
    !$.coke_baron_g3.isOnScreen() &&
    $.car5hasgone !== 1 &&
    $.car4hasgone !== 1
  ) {
    $.coke_baron_g3.explodeHead();
    Text.PrintNow('GEN3_56', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
}

function updateHaitianWaves(): void {
  if ($.protect_deal_flag !== 12) {
    return;
  }

  if ($.bustthedealtext === 1 && !Char.IsDead($.coke_baron_g3) && $.diazmoved_g3 === 0) {
    $.coke_baron_g3.setStayInSamePlace(false);
    $.coke_baron_g3.setObjRunToCoord(463.2771, -495.5872);
    $.diazmoved_g3 = 1;
    $.bustthedealtext = 2;
  } else if (
    $.bustthedealtext === 2 &&
    !Char.IsDead($.coke_baron_g3) &&
    $.coke_baron_g3.locateOnFoot2D(463.2771, -495.5872, 1.0, 1.0, false)
  ) {
    $.coke_baron_g3.setStayInSamePlace(true);
    $.coke_baron_g3.setHeading(69.0);
    $.bustthedealtext = 3;
  } else if (
    $.bustthedealtext === 3 &&
    !Char.IsDead($.coke_baron_g3) &&
    !Char.IsDead($.buddy_g3) &&
    $.buddy_g3.isShooting()
  ) {
    $.coke_baron_g3.setCrouch(true, 5000);
  }

  if (TIMERA > 5000) {
    if ($.createhncar1 === 0) {
      clearArea(vec3($.hncar1x, $.hncar1y, $.hncar1z), 5.0, false);
      $.hncar1 = spawnVehicle(voodoo, { x: $.hncar1x, y: $.hncar1y, z: $.hncar1z, heading: $.hncar1heading });
      $.hncar1.setCanBurstTires(false);
      $.hncar1.setOnlyDamagedByPlayer(true);
      $.haiti_bust_guy1 = createHaitianEnemy($.hncar1, HNa, -1, 150, []);
      $.haiti_bust_guy1blip = addYellowBlip($.haiti_bust_guy1);
      $.haiti_bust_guy2 = createHaitianEnemy($.hncar1, HNb, 0, 150, []);
      $.haiti_bust_guy2blip = addYellowBlip($.haiti_bust_guy2);
      $.hncar1.lockDoors(CarLock.LockoutPlayerOnly);
      $.hncar1.setHealth(5000);
      $.hncar1.setIdle();
      $.car1hasgone = 1;
      $.createhncar1 = 1;
    } else if ($.createhncar1 === 1 && !Car.IsDead($.hncar1)) {
      $.hncar1.gotoCoordinatesAccurate(462.3186, -503.633484, 10.777666);
      $.hncar1.setCruiseSpeed(24.0);
      $.hncar1.setDrivingStyle(DrivingMode.PloughThrough);
      $.createhncar1 = 2;
    } else if ($.createhncar1 === 2 && !Car.IsDead($.hncar1) && $.hncar1.locate2D($.hncar1xgoto, $.hncar1ygoto, 4.0, 4.0, false)) {
      $.createhncar1 = 4;
    } else if (
      $.createhncar1 === 4 &&
      !Car.IsDead($.hncar1) &&
      !Char.IsDead($.haiti_bust_guy1) &&
      !Char.IsDead($.haiti_bust_guy2) &&
      $.hncar1.locate2D(462.3186, -503.633484, 3.0, 3.0, false)
    ) {
      if ($.bustthedealtext === 0) {
        Text.PrintNow('GEN3_19', 7000, TextStyle.BottomRight);
        $.bustthedealtext = 1;
      }
      $.hncar1.setIdle();
      $.hncar1.setHealth(1000);
      $.hncar1.setOnlyDamagedByPlayer(true);
      $.haiti_bust_guy1.setObjLeaveAnyCar();
      $.haiti_bust_guy2.setObjLeaveAnyCar();
      if (!Char.IsDead($.cubandrugdealer1)) {
        $.cubandrugdealer1.turnToFaceChar($.haiti_bust_guy1);
      }
      if (!Char.IsDead($.cubandrugdealerboss)) {
        $.cubandrugdealerboss.turnToFaceChar($.haiti_bust_guy2);
      }
      $.createhncar1 = 5;
    } else if ($.createhncar1 === 5 && !Char.IsDead($.haiti_bust_guy1) && !$.haiti_bust_guy1.isInAnyCar()) {
      $.hg1timerinit = updateCrouchShooter($.haiti_bust_guy1, 1, $.hg1timerinit, 1000);
    }
  }

  if (TIMERB > 14000) {
    if ($.createhncar2 === 0 && $.car1hasgone === 1 && ($.createhncar1 > 3 || Car.IsDead($.hncar1))) {
      clearArea(vec3($.hncar2x, $.hncar2y, $.hncar2z), 3.0, false);
      $.hncar2 = spawnVehicle(voodoo, { x: $.hncar2x, y: $.hncar2y, z: $.hncar2z, heading: $.hncar2heading });
      $.hncar2.setCanBurstTires(false);
      $.hncar2.setOnlyDamagedByPlayer(true);
      $.haiti_bust_guy3 = createHaitianEnemy($.hncar2, HNb, -1, 130, [THREAT_GANG_PLAYER]);
      $.haiti_bust_guy3blip = addYellowBlip($.haiti_bust_guy3);
      $.haiti_bust_guy4 = createHaitianEnemy($.hncar2, HNa, 0, 130, []);
      $.haiti_bust_guy4blip = addYellowBlip($.haiti_bust_guy4);
      $.hncar2.setIdle();
      $.hncar2.setHealth(5000);
      $.car2hasgone = 1;
      $.hncar2.lockDoors(CarLock.LockoutPlayerOnly);
      $.createhncar2 = 1;
    } else if ($.createhncar2 === 1 && !Car.IsDead($.hncar2)) {
      $.hncar2.gotoCoordinates($.hncar2xgoto, $.hncar2ygoto, $.hncar2zgoto);
      $.hncar2.setCruiseSpeed(30.0);
      $.hncar2.setDrivingStyle(DrivingMode.PloughThrough);
      $.createhncar2 = 3;
    } else if ($.createhncar2 === 3 && !Car.IsDead($.hncar2)) {
      $.hncar2.gotoCoordinatesAccurate(458.637, -512.0005, 10.6906);
      $.hncar2.setCruiseSpeed(30.0);
      $.createhncar2 = 4;
    } else if ($.createhncar2 === 4 && !Car.IsDead($.hncar2) && $.hncar2.locate2D(459.637, -512.0005, 3.0, 3.0, false)) {
      $.hncar2.setIdle();
      $.hncar2.setHealth(1000);
      if ($.bustthedealtext === 0) {
        Text.PrintNow('GEN3_19', 7000, TextStyle.BottomRight);
        $.bustthedealtext = 1;
      }
      if (!Char.IsDead($.haiti_bust_guy3)) {
        $.haiti_bust_guy3.setObjLeaveAnyCar();
      }
      if (!Char.IsDead($.haiti_bust_guy4)) {
        $.haiti_bust_guy4.setObjLeaveAnyCar();
        $.createhncar2 = 5;
      }
    }
  }

  if (TIMERB > 24000) {
    if ($.createhncar3 === 0 && $.car2hasgone === 1 && ($.createhncar2 > 3 || Car.IsDead($.hncar2))) {
      clearArea(vec3($.hncar3x, $.hncar3y, $.hncar3z), 3.0, false);
      $.hncar3 = spawnVehicle(burrito, { x: $.hncar3x, y: $.hncar3y, z: $.hncar3z, heading: $.hncar3heading });
      $.hncar3.setCanBurstTires(false);
      $.hncar3.setOnlyDamagedByPlayer(true);
      $.haiti_bust_guy5 = createHaitianEnemy($.hncar3, HNa, -1, 150, []);
      $.haiti_bust_guy5blip = addYellowBlip($.haiti_bust_guy5);
      $.haiti_bust_guy6 = createHaitianEnemy($.hncar3, HNb, 0, 0, []);
      $.haiti_bust_guy6blip = addYellowBlip($.haiti_bust_guy6);
      $.haiti_bust_guy7 = createHaitianEnemy($.hncar3, HNb, 1, 0, []);
      $.haiti_bust_guy7blip = addYellowBlip($.haiti_bust_guy7);
      $.haiti_bust_guy8 = createHaitianEnemy($.hncar3, HNa, 2, 0, []);
      $.haiti_bust_guy8blip = addYellowBlip($.haiti_bust_guy8);
      $.hncar3.setIdle();
      $.hncar3.setHealth(1000);
      $.hncar3.lockDoors(CarLock.LockoutPlayerOnly);
      $.car3hasgone = 1;
      $.createhncar3 = 1;
    } else if ($.createhncar3 === 1 && !Car.IsDead($.hncar3)) {
      $.hncar3.setTempAction(TempAction.Reverse, 4000);
      $.b4hb3 = Clock.GetGameTimer();
      $.createhncar3 = 2;
    } else if (
      $.createhncar3 === 2 &&
      !Car.IsDead($.hncar3) &&
      (Clock.GetGameTimer() - $.b4hb3 > 3999 || $.hncar3.isOnFire())
    ) {
      if (!Char.IsDead($.haiti_bust_guy5)) {
        $.haiti_bust_guy5.setObjLeaveAnyCar();
      }
      if (!Char.IsDead($.haiti_bust_guy6)) {
        $.haiti_bust_guy6.setObjLeaveAnyCar();
      }
      if (!Char.IsDead($.haiti_bust_guy7)) {
        $.haiti_bust_guy7.setObjLeaveAnyCar();
      }
      if (!Char.IsDead($.haiti_bust_guy8)) {
        $.haiti_bust_guy8.setObjLeaveAnyCar();
      }
      $.createhncar3 = 3;
    } else if ($.createhncar3 === 3) {
      if (!Char.IsDead($.haiti_bust_guy5) && !Char.IsDead($.buddy_g3)) {
        if ($.bust_guy5 === 0 && !$.haiti_bust_guy5.isInAnyCar()) {
          $.haiti_bust_guy5.setRunning(true);
          $.haiti_bust_guy5.setObjRunToCoord(472.158997, -528.148987);
          $.haiti_bust_guy5.setUsePednodeSeek(false);
          $.bust_guy5 = 1;
        } else if ($.bust_guy5 === 1 && $.haiti_bust_guy5.locateOnFoot2D(472.158997, -528.148987, 1.0, 1.0, false)) {
          $.haiti_bust_guy5.setObjRunToCoord(473.942139, -522.49884);
          $.haiti_bust_guy5.setUsePednodeSeek(false);
          $.bust_guy5 = 2;
        } else if ($.bust_guy5 === 2 && $.haiti_bust_guy5.locateOnFoot2D(473.942139, -522.49884, 1.0, 1.0, false)) {
          $.haiti_bust_guy5.setObjRunToCoord(461.870697, -519.924255);
          $.haiti_bust_guy5.setUsePednodeSeek(false);
          $.bust_guy5 = 3;
        } else if ($.bust_guy5 === 3 && $.haiti_bust_guy5.locateOnFoot2D(461.870697, -519.924255, 1.0, 1.0, false)) {
          $.haiti_bust_guy5.setObjKillCharOnFoot($.buddy_g3);
          $.bust_guy5 = 4;
        }
      }
      if (!Char.IsDead($.coke_baron_g3)) {
        if (
          $.bust_guy6 === 0 &&
          !Car.IsDead($.hncar3) &&
          !Char.IsDead($.haiti_bust_guy6) &&
          !$.haiti_bust_guy6.isInAnyCar() &&
          $.haiti_bust_guy6.locateAnyMeansChar2D($.coke_baron_g3, 100.0, 100.0, false)
        ) {
          $.haiti_bust_guy6.setObjKillCharOnFoot($.coke_baron_g3);
          $.bust_guy6 = 1;
        }
        if ($.bust_guy7 === 0 && !Char.IsDead($.haiti_bust_guy7) && !$.haiti_bust_guy7.isInAnyCar()) {
          $.haiti_bust_guy7.setObjKillCharOnFoot($.coke_baron_g3);
          $.bust_guy7 = 1;
        }
        if ($.bust_guy8 === 0 && !Char.IsDead($.haiti_bust_guy8) && !$.haiti_bust_guy8.isInAnyCar()) {
          $.haiti_bust_guy8.setObjKillCharOnFoot($.coke_baron_g3);
          $.bust_guy8 = 1;
        }
      }
    }
  }

  if (TIMERB > 41000) {
    if ($.createhncar4 === 0 && $.car2hasgone === 1) {
      clearArea(vec3($.hncar4x, $.hncar4y, $.hncar4z), 3.0, false);
      $.hncar4 = spawnVehicle(burrito, { x: $.hncar4x, y: $.hncar4y, z: $.hncar4z, heading: $.hncar4heading });
      $.hncar4.setCanBurstTires(false);
      $.hncar4.setOnlyDamagedByPlayer(true);
      $.haiti_bust_guy11 = createHaitianEnemy($.hncar4, HNb, -1, 0, []);
      $.haiti_bust_guy11blip = addYellowBlip($.haiti_bust_guy11);
      $.haiti_bust_guy12 = createHaitianEnemy($.hncar4, HNa, 0, 130, [THREAT_PLAYER1]);
      $.haiti_bust_guy12blip = addYellowBlip($.haiti_bust_guy12);
      $.haiti_bust_guy13 = createHaitianEnemy($.hncar4, HNb, 1, 130, [THREAT_PLAYER1]);
      $.haiti_bust_guy13blip = addYellowBlip($.haiti_bust_guy13);
      $.haiti_bust_guy14 = createHaitianEnemy($.hncar4, HNa, 2, 0, [THREAT_PLAYER1]);
      $.haiti_bust_guy14blip = addYellowBlip($.haiti_bust_guy14);
      $.hncar4.setIdle();
      $.hncar4.lockDoors(CarLock.LockoutPlayerOnly);
      $.createhncar4 = 1;
    } else if ($.createhncar4 === 1 && !Car.IsDead($.hncar4)) {
      $.hncar4.gotoCoordinates($.hncar4xgoto, $.hncar4ygoto, $.hncar4zgoto);
      $.hncar4.setCruiseSpeed(22.0);
      $.hncar4.setDrivingStyle(DrivingMode.PloughThrough);
      $.car4hasgone = 1;
      $.createhncar4 = 2;
    } else if (
      $.createhncar4 === 2 &&
      !Car.IsDead($.hncar4) &&
      ($.hncar4.locate2D($.hncar4xgoto, $.hncar4ygoto, 10.0, 10.0, false) || $.hncar4.isOnFire())
    ) {
      $.hncar4.setIdle();
      if (!Char.IsDead($.haiti_bust_guy11)) {
        $.haiti_bust_guy11.setObjLeaveAnyCar();
      }
      if (!Char.IsDead($.haiti_bust_guy12)) {
        $.haiti_bust_guy12.setObjLeaveAnyCar();
      }
      if (!Char.IsDead($.haiti_bust_guy13)) {
        $.haiti_bust_guy13.setObjLeaveAnyCar();
      }
      if (!Char.IsDead($.haiti_bust_guy14)) {
        $.haiti_bust_guy14.setObjLeaveAnyCar();
      }
      $.createhncar4 = 3;
    } else if ($.createhncar4 === 3) {
      if (
        $.bust_guy11 === 0 &&
        !Char.IsDead($.haiti_bust_guy11) &&
        !$.haiti_bust_guy11.isInAnyCar() &&
        !Char.IsDead($.coke_baron_g3) &&
        $.haiti_bust_guy11.locateAnyMeansChar2D($.coke_baron_g3, 50.0, 100.0, false)
      ) {
        $.haiti_bust_guy11.setObjKillCharOnFoot($.coke_baron_g3);
        $.bust_guy11 = 1;
      }
      if (
        $.bust_guy12 === 0 &&
        !Char.IsDead($.haiti_bust_guy12) &&
        !$.haiti_bust_guy12.isInAnyCar() &&
        !Char.IsDead($.coke_baron_g3) &&
        $.haiti_bust_guy12.locateAnyMeansChar2D($.coke_baron_g3, 100.0, 100.0, false)
      ) {
        $.haiti_bust_guy12.setObjKillCharOnFoot($.coke_baron_g3);
        $.bust_guy12 = 1;
      }
      if ($.bust_guy13 === 0 && !Char.IsDead($.haiti_bust_guy13) && !$.haiti_bust_guy13.isInAnyCar()) {
        $.haiti_bust_guy13.setObjKillPlayerOnFoot($.player1);
        $.bust_guy13 = 1;
      }
      if (
        $.bust_guy14 === 0 &&
        !Char.IsDead($.haiti_bust_guy14) &&
        !$.haiti_bust_guy14.isInAnyCar() &&
        !Char.IsDead($.coke_baron_g3)
      ) {
        $.haiti_bust_guy14.setObjKillCharOnFoot($.coke_baron_g3);
        $.bust_guy14 = 1;
      }
      $.hg11timerinit = updateCrouchShooter($.haiti_bust_guy11, $.bust_guy11, $.hg11timerinit, 500);
      $.hg12timerinit = updateCrouchShooter($.haiti_bust_guy12, $.bust_guy12, $.hg12timerinit, 1000);
    }
  }

  if (TIMERB > 56000) {
    if (
      $.createhncar5 === 0 &&
      $.car3hasgone === 1 &&
      $.car2hasgone === 1 &&
      ($.createhncar2 > 3 || Car.IsDead($.hncar2))
    ) {
      clearArea(vec3($.hncar5x, $.hncar5y, $.hncar5z), 3.0, false);
      $.hncar5 = spawnVehicle(voodoo, { x: $.hncar5x, y: $.hncar5y, z: $.hncar5z, heading: $.hncar5heading });
      $.hncar5.setCanBurstTires(false);
      $.hncar5.setOnlyDamagedByPlayer(true);
      $.haiti_bust_guy17 = createHaitianEnemy($.hncar5, HNb, -1, 0, [THREAT_PLAYER1]);
      $.haiti_bust_guy17blip = addYellowBlip($.haiti_bust_guy17);
      $.haiti_bust_guy18 = createHaitianEnemy($.hncar5, HNa, 0, 130, [THREAT_PLAYER1]);
      $.haiti_bust_guy18blip = addYellowBlip($.haiti_bust_guy18);
      $.hncar5.setIdle();
      $.hncar5.lockDoors(CarLock.LockoutPlayerOnly);
      $.car5hasgone = 1;
      $.createhncar5 = 1;
    } else if ($.createhncar5 === 1 && !Car.IsDead($.hncar5)) {
      $.hncar5.gotoCoordinates($.hncar5xgoto, $.hncar5ygoto, $.hncar5zgoto);
      $.hncar5.setCruiseSpeed(30.0);
      $.hncar5.setDrivingStyle(DrivingMode.PloughThrough);
      $.createhncar5 = 2;
    } else if (
      $.createhncar5 === 2 &&
      !Car.IsDead($.hncar5) &&
      ($.hncar5.locate2D($.hncar5xgoto, $.hncar5ygoto, 3.5, 3.5, false) || $.hncar5.isOnFire())
    ) {
      $.hncar5.setIdle();
      if (!Char.IsDead($.haiti_bust_guy17) && $.haiti_bust_guy17.isInAnyCar()) {
        $.haiti_bust_guy17.setObjLeaveAnyCar();
      }
      if (!Char.IsDead($.haiti_bust_guy18) && $.haiti_bust_guy18.isInAnyCar()) {
        $.haiti_bust_guy18.setObjLeaveAnyCar();
      }
      $.createhncar5 = 3;
    } else if ($.createhncar5 === 3) {
      if (
        $.bust_guy17 === 0 &&
        !Car.IsDead($.hncar5) &&
        !Char.IsDead($.haiti_bust_guy17) &&
        !$.haiti_bust_guy17.isInAnyCar() &&
        !Char.IsDead($.coke_baron_g3) &&
        $.haiti_bust_guy17.locateAnyMeansChar2D($.coke_baron_g3, 50.0, 50.0, false)
      ) {
        $.haiti_bust_guy17.setObjKillCharOnFoot($.coke_baron_g3);
        $.bust_guy17 = 1;
      }
      if (!Char.IsDead($.haiti_bust_guy18) && !Char.IsDead($.buddy_g3)) {
        if ($.bust_guy18 === 0 && !$.haiti_bust_guy18.isInAnyCar()) {
          $.haiti_bust_guy18.setRunning(true);
          $.haiti_bust_guy18.setObjRunToCoord(456.27, -524.856);
          $.haiti_bust_guy18.setUsePednodeSeek(false);
          $.bust_guy18 = 1;
        } else if ($.bust_guy18 === 1 && $.haiti_bust_guy18.locateOnFoot2D(456.27, -524.856, 1.0, 1.0, false)) {
          $.haiti_bust_guy18.setRunning(true);
          $.haiti_bust_guy18.setObjRunToCoord(472.158997, -528.148987);
          $.haiti_bust_guy18.setUsePednodeSeek(false);
          $.bust_guy18 = 2;
        } else if ($.bust_guy18 === 2 && $.haiti_bust_guy18.locateOnFoot2D(472.158997, -528.148987, 1.0, 1.0, false)) {
          $.haiti_bust_guy18.setObjRunToCoord(473.942139, -522.49884);
          $.haiti_bust_guy18.setUsePednodeSeek(false);
          $.bust_guy18 = 3;
        } else if ($.bust_guy18 === 3 && $.haiti_bust_guy18.locateOnFoot2D(473.942139, -522.49884, 1.0, 1.0, false)) {
          $.haiti_bust_guy18.setObjRunToCoord(461.870697, -519.924255);
          $.haiti_bust_guy18.setUsePednodeSeek(false);
          $.bust_guy18 = 4;
        } else if ($.bust_guy18 === 4 && $.haiti_bust_guy18.locateOnFoot2D(461.870697, -519.924255, 1.0, 1.0, false)) {
          $.haiti_bust_guy18.setObjKillCharOnFoot($.buddy_g3);
          $.bust_guy18 = 5;
        }
      }
    }
  }

  if (Car.IsDead($.hncar1)) {
    $.hncar1.markAsNoLongerNeeded();
  }
  if (Car.IsDead($.hncar2)) {
    $.hncar2.markAsNoLongerNeeded();
  }
  if (Car.IsDead($.hncar3)) {
    $.hncar3.markAsNoLongerNeeded();
  }

  if (
    $.car5hasgone === 1 &&
    Char.IsDead($.haiti_bust_guy1) &&
    Char.IsDead($.haiti_bust_guy2) &&
    Char.IsDead($.haiti_bust_guy3) &&
    Char.IsDead($.haiti_bust_guy4) &&
    Char.IsDead($.haiti_bust_guy5) &&
    Char.IsDead($.haiti_bust_guy6) &&
    Char.IsDead($.haiti_bust_guy7) &&
    Char.IsDead($.haiti_bust_guy8) &&
    Char.IsDead($.haiti_bust_guy11) &&
    Char.IsDead($.haiti_bust_guy12) &&
    Char.IsDead($.haiti_bust_guy13) &&
    Char.IsDead($.haiti_bust_guy14) &&
    Char.IsDead($.haiti_bust_guy17) &&
    Char.IsDead($.haiti_bust_guy18)
  ) {
    Text.ClearPrints();
    $.protect_deal_flag = 13;
    TIMERA = 0;
  }
}

function bikerOnBikeCheck(): void {
  if ($.got_out_of_car_flag_g3 < 2) {
    if (Car.IsDead($.bike1_g3) || $.player1.isInCar($.bike1_g3) || $.bike1_g3.isInWater()) {
      $.got_out_of_car_flag_g3 = 2;
    }
  }

  if ($.got_out_of_car_flag_g3 === 0 && !$.biker1_g3.isInAnyCar()) {
    $.biker1_g3.setObjEnterCarAsDriver($.bike1_g3);
    $.biker1_g3.setRunning(true);
    $.got_out_of_car_flag_g3 = 1;
  }

  if ($.got_out_of_car_flag_g3 === 1 && $.biker1_g3.isSittingInCar($.bike1_g3)) {
    $.bike1_g3.setCruiseSpeed(30.0);
    $.bike1_g3.setDrivingStyle(DrivingMode.AvoidCars);
    if ($.protect_deal_flag === 18) {
      $.bike1_g3.gotoCoordinatesAccurate(256.0, -969.15, 9.622);
    } else if ($.protect_deal_flag === 19) {
      $.bike1_g3.gotoCoordinatesAccurate(191.64, -1305.0, 9.101);
    } else {
      $.bike1_g3.wanderRandomly();
    }
    $.got_out_of_car_flag_g3 = 0;
  }

  if ($.got_out_of_car_flag_g3 === 2) {
    if ($.biker1_g3.isOnFoot() || Car.IsDead($.bike1_g3)) {
      $.biker1_g3.setObjNoObj();
      $.biker1_g3.setObjFleePlayerOnFootAlways($.player1);
      $.got_out_of_car_flag_g3 = 3;
    } else if ($.biker1_g3.isSittingInAnyCar()) {
      $.biker1_g3.setObjLeaveAnyCar();
    }
  }
}

async function updateBikerSnatchAndChase(): Promise<void> {
  let pos: Vec3;

  if ($.protect_deal_flag === 13 && TIMERA > 100) {
    $.player1.setControl(false);
    Hud.SwitchWidescreen(true);
    await loadModels(sanchez);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'sniper' as any);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL3_24' as any);
    while (
      !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
      !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
    ) {
      await asyncWait(0);
    }

    $.bike1_g3 = spawnVehicle(sanchez, { x: 467.9877, y: -432.7724, z: 9.5777, heading: 176.3589 });
    $.bike1_g3.changeColor(6, 6);
    $.biker1_g3 = Char.CreateInsideCar($.bike1_g3, PedType.Gang2, HNb);
    $.biker1_g3.clearThreatSearch();
    $.biker1_g3.setOnlyDamagedByPlayer(true);
    $.bike1_g3.setOnlyDamagedByPlayer(true);
    $.bike1_g3.setIdle();
    $.bike1_g3.setCruiseSpeed(20.0);
    $.bike1_g3.gotoCoordinatesAccurate(461.5507, -495.9435, 10.06);
    $.bike1_g3.setStraightLineDistance(5);
    $.bike1_g3.setDrivingStyle(DrivingMode.AvoidCars);

    $.bike2_g3 = spawnVehicle(sanchez, { x: 465.387, y: -430.1095, z: 9.53, heading: 176.3589 });
    $.bike2_g3.changeColor(6, 6);
    $.biker2_g3 = Char.CreateInsideCar($.bike2_g3, PedType.Gang2, HNb);
    $.biker2_g3.clearThreatSearch();
    $.biker2_g3.setOnlyDamagedByPlayer(true);
    $.bike2_g3.setOnlyDamagedByPlayer(true);
    $.bike2_g3.setIdle();
    $.bike2_g3.setCruiseSpeed(30.0);
    $.bike2_g3.gotoCoordinatesAccurate(449.048, -548.812, 9.71657);
    $.bike2_g3.setStraightLineDistance(5);

    clearArea(vec3(459.17, -384.687, 300.0), 300.0, false);
    if (!Car.IsDead($.coke_barons_car)) {
      $.coke_barons_car.freezePosition(false);
    }
    $.otherdeal_car.delete();
    $.hncar1.delete();
    $.hncar2.delete();
    $.hncar3.delete();
    $.hncar4.delete();
    $.hncar5.delete();
    $.coke_barons_car.delete();
    $.briefcase_deal.delete();
    $.cubandrugdealerboss.delete();
    $.cubandrugdealer1.delete();
    releaseModels(CBa, burrito, HNa);

    $.coke_barons_car = spawnVehicle(admiral, { x: 462.859056, y: -482.477783, z: 10.090549, heading: 177.317093 });
    $.coke_barons_car.changeColor(8, 8);
    $.coke_barons_car.lockDoors(CarLock.LockoutPlayerOnly);
    $.coke_barons_car.setOnlyDamagedByPlayer(true);
    $.coke_barons_car.setCanBurstTires(false);

    $.otherdeal_car = spawnVehicle(cuban, { x: 466.887604, y: -495.259917, z: 10.793473, heading: 339.889345 });
    $.otherdeal_car.setCanBurstTires(false);
    $.hncar1 = spawnVehicle(voodoo, { x: 464.6875, y: -501.688837, z: 10.793473, heading: 327.731 });
    $.hncar1.setCanBurstTires(false);
    $.briefcase_deal = ScriptObject.Create(briefcase, 461.5507, -495.9435, 10.06);
    releaseModels(cuban, voodoo, tec9);

    if ($.player1.isInArea3D(452.2447, -472.5703, -5.0, 462.9531, -541.2667, 12.743, false)) {
      $.player_is_on_ground = 1;
    }
    if ($.player_is_on_ground === 1) {
      $.player1.setCoordinates(453.3544, -508.6663, 9.9747);
      $.player1.setHeading(174.428);
    } else {
      $.player1.setCoordinates(454.112, -503.8624, 16.9188);
      $.player1.setHeading(162.0138);
    }

    if (!Char.IsDead($.coke_baron_g3)) {
      $.coke_baron_g3.setCrouch(false, 100);
      $.coke_baron_g3.setOnlyDamagedByPlayer(true);
      $.coke_baron_g3.setCoordinates(463.8191, -496.5726, 10.0225);
      $.coke_baron_g3.setHeading(154.3421);
      $.coke_baron_g3.setAccuracy(70);
    }
    if (!Char.IsDead($.coke_barons_goon1)) {
      $.coke_barons_goon1.setCoordinates(464.8956, -493.4782, 10.0225);
      $.coke_barons_goon1.setHeading(167.202);
      $.coke_barons_goon1.setStayInSamePlace(true);
      $.coke_barons_goon1.setAccuracy(70);
      $.coke_barons_goon1.setOnlyDamagedByPlayer(true);
    } else {
      $.coke_barons_goon1.delete();
      releaseModels(CLa);
    }
    if (!Char.IsDead($.coke_barons_goon2)) {
      $.coke_barons_goon2.setCoordinates(463.9327, -505.5049, 9.9656);
      $.coke_barons_goon2.setHeading(90.4333);
      $.coke_barons_goon2.setStayInSamePlace(true);
      $.coke_barons_goon2.setAccuracy(60);
      $.coke_barons_goon2.setOnlyDamagedByPlayer(true);
    } else {
      $.coke_barons_goon2.delete();
      releaseModels(CLb);
    }

    Hud.ClearCounter($.$id.diaz_health_bar);
    Hud.ClearCounter($.$id.lance_health_bar);
    $.protect_deal_flag = 14;
    TIMERA = 0;
  }

  if (
    $.protect_deal_flag === 14 &&
    !Char.IsDead($.biker1_g3) &&
    !Car.IsDead($.bike1_g3) &&
    $.biker1_g3.isInCar($.bike1_g3) &&
    !Char.IsDead($.biker2_g3) &&
    !Car.IsDead($.bike2_g3) &&
    $.biker2_g3.isInCar($.bike2_g3)
  ) {
    Camera.PointAtCar($.bike2_g3, CameraMode.WheelCam, SwitchType.JumpCut);
    TIMERA = 0;
    $.protect_deal_flag = 15;
  }

  if (
    $.protect_deal_flag === 15 &&
    !Char.IsDead($.biker1_g3) &&
    !Car.IsDead($.bike1_g3) &&
    $.biker1_g3.isInCar($.bike1_g3) &&
    !Char.IsDead($.biker2_g3) &&
    !Car.IsDead($.bike2_g3) &&
    $.biker2_g3.isInCar($.bike2_g3)
  ) {
    if ($.bike1_g3.locate2D(460.9107, -477.6669, 5.0, 5.0, false)) {
      Camera.SetFixedPosition(454.52639, -507.1066, 13.649254, 0.0, 0.0, 0.0);
      Camera.PointAtCar($.bike1_g3, CameraMode.Fixed, SwitchType.JumpCut);
      $.protect_deal_flag = 16;
      TIMERA = 0;
    } else if (TIMERA > 15000) {
      $.bike1_g3.setCoordinates(460.9107, -477.6669, -100.0);
      $.bike1_g3.setHeading(169.954);
      if (!$.biker1_g3.isSittingInCar($.bike1_g3)) {
        $.biker1_g3.warpIntoCar($.bike1_g3);
      }
      $.bike1_g3.gotoCoordinatesAccurate(461.5507, -495.9435, 10.06);
      TIMERA = 0;
    }
  }

  if (
    $.protect_deal_flag === 16 &&
    !Char.IsDead($.biker1_g3) &&
    !Car.IsDead($.bike1_g3) &&
    $.biker1_g3.isInCar($.bike1_g3)
  ) {
    if ($.bike1_g3.locate2D(461.5507, -495.9435, 1.5, 1.5, false)) {
      $.briefcase_deal.delete();
      Text.PrintNow('GEN3_35', 7000, TextStyle.BottomRight);
      $.biker_blip_g3 = Blip.AddForChar($.biker1_g3);
      $.bike1_g3.setDrivingStyle(DrivingMode.AvoidCars);
      $.bike1_g3.setCruiseSpeed(16.0);
      $.bike1_g3.gotoCoordinatesAccurate(449.048, -548.812, 9.71657);
      if (!Char.IsDead($.coke_baron_g3)) {
        $.coke_baron_g3.setObjKillCharOnFoot($.biker1_g3);
      }
      if (!Char.IsDead($.buddy_g3) && !Char.IsDead($.biker2_g3)) {
        $.buddy_g3.setObjKillCharOnFoot($.biker2_g3);
      }
      await playPreloadedLine(MissionAudioSlot.Slot2, 'GEN3_53', $.coke_baron_g3);
      $.protect_deal_flag = 17;
      TIMERA = 0;
    } else if (TIMERA > 15000) {
      $.bike1_g3.setCoordinates(461.5507, -495.9435, -100.0);
      $.bike1_g3.setHeading(169.954);
      if (!$.biker1_g3.isSittingInCar($.bike1_g3)) {
        $.biker1_g3.warpIntoCar($.bike1_g3);
      }
      TIMERA = 0;
    }
  }

  if (
    $.protect_deal_flag === 17 &&
    !Char.IsDead($.biker1_g3) &&
    !Car.IsDead($.bike1_g3) &&
    $.biker1_g3.isInCar($.bike1_g3) &&
    !Char.IsDead($.coke_baron_g3)
  ) {
    if ($.bike1_g3.locate2D(449.048, -548.812, 7.5, 7.5, false)) {
      if (!Car.IsDead($.bike2_g3)) {
        $.bike2_g3.setMission(CarMission.EmergencyVehicleStop);
      }
      Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
      if (!Char.IsDead($.biker2_g3)) {
        $.biker2_g3.explodeHead();
      }
      while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1) && !Char.IsDead($.coke_baron_g3)) {
        await asyncWait(0);
      }
      Audio.ClearMissionAudio(MissionAudioSlot.Slot1);

      if (!Car.IsDead($.coke_barons_car)) {
        $.coke_baron_g3.warpIntoCar($.coke_barons_car);
        $.coke_baron_g3.setCanBeShotInVehicle(false);
      }
      await asyncWait(0);
      if (!Car.IsDead($.coke_barons_car)) {
        $.coke_barons_car.setCoordinates(460.7918, -488.6781, 10.0225);
        $.coke_barons_car.setHeading(177.0297);
        $.coke_barons_car.setProofs(true, true, true, true, true);
      }
      $.coke_barons_goon1.delete();
      $.coke_barons_goon2.delete();
      releaseModels(CLa, CLb);
      if (!Car.IsDead($.bike2_g3)) {
        $.bike2_g3.setCoordinates(453.323, -541.0601, 9.7917);
        $.bike2_g3.setHeading(161.5261);
      }
      Hud.SwitchWidescreen(false);
      $.player1.setControl(true);
      Camera.RestoreJumpcut();
      Camera.SetBehindPlayer();
      World.SetCarDensityMultiplier(1.0);
      $.gun2_g3 = Pickup.CreateWithAmmo(UZI, PickupType.Once, 90, 455.9854, -531.2479, 10.7576);
      if (!Car.IsDead($.bike2_g3)) {
        $.tempblip_g3 = Blip.AddForCarOld($.bike2_g3, BlipColor.Red, BlipDisplay.MarkerOnly);
      }
      if (!Car.IsDead($.coke_barons_car)) {
        $.coke_barons_car.freezePosition(true);
      }
      TIMERA = 0;
      $.got_out_of_car_flag_g3 = 1;
      $.protect_deal_flag = 18;
    } else if (TIMERA > 25000) {
      $.bike1_g3.setCoordinates(449.048, -548.812, -100.0);
      $.bike1_g3.setHeading(169.954);
      if (!$.biker1_g3.isSittingInCar($.bike1_g3)) {
        $.biker1_g3.warpIntoCar($.bike1_g3);
      }
      TIMERA = 0;
    }
  }

  if ($.protect_deal_flag === 18) {
    if (!Char.IsDead($.coke_baron_g3)) {
      if ($.tommydiaz_audio_flag === 0) {
        Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL3_25' as any);
        $.tommydiaz_audio_flag = 1;
      } else if ($.tommydiaz_audio_flag === 1 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
        Text.PrintNow('GEN3_54', 5000, TextStyle.Middle);
        Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
        $.tommydiaz_audio_flag = 3;
      } else if ($.tommydiaz_audio_flag === 3 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
        Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
        Text.ClearThisPrint('GEN3_54');
        Text.PrintNow('GEN3_36', 7000, TextStyle.BottomRight);
        $.tommydiaz_audio_flag = 4;
      }
    } else {
      Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
    }
  }

  if (!Car.IsDead($.bike2_g3) && $.player1.isSittingInCar($.bike2_g3)) {
    if ($.motorbikeshootfwd_help === 0 && TIMERA > 9500) {
      Text.PrintHelp('GEN3_63');
      TIMERA = 0;
      $.motorbikeshootfwd_help = 1;
    } else if ($.motorbikeshootfwd_help === 1) {
      $.controlmode = Pad.GetControllerMode();
      Text.PrintHelp($.controlmode === 3 ? 'GEN3_66' : 'GEN3_64');
      TIMERA = 0;
      $.motorbikeshootfwd_help = 2;
    } else if ($.motorbikeshootfwd_help === 2 && TIMERA > 9500) {
      Text.PrintHelp('GEN3_67');
      TIMERA = 0;
      $.motorbikeshootfwd_help = 3;
    }
  }

  if (
    $.removetempblip_g3 === 0 &&
    $.protect_deal_flag > 17 &&
    $.protect_deal_flag !== 50 &&
    !Car.IsDead($.bike2_g3) &&
    ($.player1.isSittingInAnyCar() ||
      !$.player1.locateAnyMeansCar2D($.bike2_g3, 65.0, 65.0, false) ||
      $.you_got_the_case_back_g3 > 0)
  ) {
    $.tempblip_g3.remove();
    $.removetempblip_g3 = 1;
  }

  if (
    $.protect_deal_flag > 17 &&
    $.protect_deal_flag < 20 &&
    !Char.IsDead($.biker1_g3) &&
    !Car.IsDead($.bike1_g3) &&
    $.biker1_g3.isOnScreen() &&
    $.biker1_g3.isSittingInCar($.bike1_g3)
  ) {
    $.bike1_g3.setCruiseSpeed($.player1.locateInCarChar2D($.biker1_g3, 50.0, 50.0, false) ? 30.0 : 22.0);
  }

  if ($.protect_deal_flag >= 18 && $.protect_deal_flag <= 20 && !Char.IsDead($.biker1_g3)) {
    bikerOnBikeCheck();
    if (!Car.IsDead($.bike1_g3) && $.biker1_g3.isInCar($.bike1_g3)) {
      if ($.protect_deal_flag === 18 && $.bike1_g3.locate2D(258.262, -957.993, 10.0, 10.0, false)) {
        $.got_out_of_car_flag_g3 = 1;
        $.protect_deal_flag = 19;
      } else if ($.protect_deal_flag === 19 && $.bike1_g3.locate2D(191.64, -1305.0, 10.0, 10.0, false)) {
        $.got_out_of_car_flag_g3 = 1;
        $.protect_deal_flag = 20;
      }
    }
  }

  if ($.protect_deal_flag > 17 && $.protect_deal_flag !== 50 && $.you_got_the_case_back_g3 === 0 && Char.IsDead($.biker1_g3)) {
    if (Char.DoesExist($.biker1_g3)) {
      $.biker_blip_g3.remove();
      pos = World.GetDeadCharPickupCoords($.biker1_g3);
      $.biker1x_g3 = pos.x;
      $.biker1y_g3 = pos.y;
      $.biker1z_g3 = pos.z;
      $.briefcase_g3 = Pickup.Create(briefcase, PickupType.Once, $.biker1x_g3, $.biker1y_g3, $.biker1z_g3);
      $.briefcase_g3blip = Blip.AddForPickup($.briefcase_g3);
      Text.PrintNow('GEN3_29', 7000, TextStyle.BottomRight);
      $.you_got_the_case_back_g3 = 1;
    } else {
      Text.PrintNow('GEN3_50', 5000, TextStyle.Middle);
      $.you_got_the_case_back_g3 = 1;
      FAIL('mission_failed');
    }
  }
}

async function runFinalDiazCutscene(): Promise<boolean> {
  if ($.you_got_the_case_back_g3 === 1 && $.briefcase_g3.hasBeenCollected()) {
    $.briefcase_g3blip.remove();
    Text.PrintNow('GEN3_28', 7000, TextStyle.BottomRight);
    $.finaldiazblip = Blip.AddForCoord(461.1141, -483.7427, 10.0225);
    $.you_got_the_case_back_g3 = 2;
  }

  if (
    $.you_got_the_case_back_g3 === 2 &&
    $.player1.locateStoppedOnFoot2D(462.846466, -488.8573, 1.0, 1.0, true) &&
    !Char.IsDead($.coke_baron_g3) &&
    !Car.IsDead($.coke_barons_car)
  ) {
    clearArea(vec3(461.1141, -483.7427, 50.0), 50.0);
    $.finaldiazblip.remove();
    Hud.SwitchWidescreen(true);
    $.player1.setControl(false);
    $.coke_barons_car.freezePosition(false);
    setFixedCamera(vec3(458.359741, -492.029907, 11.408049), vec3(459.023193, -491.319061, 11.174602));
    $.coke_baron_g3.lookAtPlayerAlways($.player1);
    clearArea(vec3(459.03, -492.26, 50.0), 50.0, false);
    $.player1.setCoordinates(462.3976, -488.8137, 10.0225);
    $.player1.setHeading(94.7362);
    $.player1.lookAtCharAlways($.coke_baron_g3);
    $.coke_baron_g3.turnToFacePlayer($.player1);
    $.player1.turnToFaceChar($.coke_baron_g3);
    $.player1.setCurrentWeapon(WeaponType.Unarmed);
    $.coke_baron_g3.setCurrentWeapon(WeaponType.Unarmed);
    $.otherdeal_car.markAsNoLongerNeeded();
    $.hncar1.markAsNoLongerNeeded();
    $.bike1_g3.delete();
    $.bike2_g3.delete();
    clearArea(vec3(462.582916, -507.508911, 10.622159), 1.0, false);
    $.bike1_g3 = spawnVehicle(sanchez, { x: 462.582916, y: -507.508911, z: 10.622159, heading: 345.749 });
    $.bike1_g3.changeColor(6, 6);
    clearArea(vec3(460.8782, -495.8145, 10.018), 2.0);
    clearArea(vec3(460.3542, -498.9017, 9.9931), 2.0);
    clearArea(vec3(459.4139, -503.3691, 9.9561), 2.0);
    clearArea(vec3(458.4541, -507.1656, 9.9158), 2.0);
    clearArea(vec3(457.2427, -513.5924, 9.8549), 2.0);

    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL3_12' as any);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL3_13' as any);
    while (
      !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
      !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
    ) {
      await asyncWait(0);
    }
    await playPreloadedLine(MissionAudioSlot.Slot1, 'GEN3_9', $.coke_baron_g3);

    if (!Car.IsDead($.coke_barons_car)) {
      Camera.PointAtCar($.coke_barons_car, CameraMode.WheelCam, SwitchType.JumpCut);
    }
    setFixedCamera(vec3(464.582764, -484.943939, 11.91287), vec3(463.841675, -485.576874, 11.68894));
    await playPreloadedLine(MissionAudioSlot.Slot2, 'GEN3_10', $.scplayer);

    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL3_14' as any);
    Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL3_15' as any);
    while (
      !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
      !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
    ) {
      await asyncWait(0);
    }
    await playPreloadedLine(MissionAudioSlot.Slot1, 'GEN3_11', $.coke_baron_g3);
    $.you_got_the_case_back_g3 = 3;
    $.buddy_g3.delete();
  }

  if (
    $.you_got_the_case_back_g3 === 3 &&
    !Char.IsDead($.coke_baron_g3) &&
    !Car.IsDead($.coke_barons_car) &&
    $.coke_baron_g3.isSittingInCar($.coke_barons_car)
  ) {
    $.coke_barons_car.setCruiseSpeed(20.0);
    $.coke_barons_car.gotoCoordinates(454.0, -629.2, 9.65577);
    $.coke_barons_car.setDrivingStyle(DrivingMode.AvoidCars);
    TIMERA = 0;
    $.you_got_the_case_back_g3 = 4;
  }

  if (
    $.you_got_the_case_back_g3 === 4 &&
    !Car.IsDead($.coke_barons_car) &&
    (!$.player1.locateAnyMeansCar2D($.coke_barons_car, 30.0, 30.0, false) || TIMERA > 15000)
  ) {
    $.player1.stopLooking();
    $.scplayer.setWaitState(WaitState.CrossRoadLook, 2000);
    await playPreloadedLine(MissionAudioSlot.Slot2, 'GEN3_12', $.scplayer);
    $.scplayer.setWaitState(WaitState.False, 100);
    if (!Char.IsDead($.coke_baron_g3)) {
      $.coke_baron_g3.stopLooking();
    }
    Camera.RestoreJumpcut();
    Hud.SwitchWidescreen(false);
    $.player1.setControl(true);
    return true;
  }

  return false;
}

function cleanupDeadEnemiesAndCheckFails(): void {
  let pair: [Char, Blip][];
  let i: number;

  if ($.buddy_ingroup_g3 === 1 && !Char.IsDead($.buddy_g3) && !$.buddy_g3.isInPlayersGroup($.player1) && $.player_left_buddy_behind_g3 === 0) {
    Text.PrintNow('GEN3_23', 10000, TextStyle.Middle);
    $.meeting_blip_s3.remove();
    $.buddy_g3blip = Blip.AddForChar($.buddy_g3);
    $.protect_deal_flag = 50;
    $.player_left_buddy_behind_g3 = 1;
  }

  if ($.protect_deal_flag === 50 && !Char.IsDead($.buddy_g3) && $.buddy_g3.isInPlayersGroup($.player1) && $.player_left_buddy_behind_g3 === 1) {
    $.meeting_blip_s3 = Blip.AddForCoord($.meetingx_s3, $.meetingy_s3, 11.062);
    $.buddy_g3blip.remove();
    Text.ClearThisPrint('GEN3_23');
    Text.PrintNow('GEN3_44', 5000, TextStyle.BottomRight);
    $.player_left_buddy_behind_g3 = 0;
    $.protect_deal_flag = 2;
  }

  if ($.protect_deal_flag > 11) {
    if (Char.IsDead($.cubandrugdealerboss)) {
      $.cubandrugdealerboss.markAsNoLongerNeeded();
    }
    if (Char.IsDead($.cubandrugdealer1)) {
      $.cubandrugdealer1.markAsNoLongerNeeded();
    }
    if (Char.IsDead($.coke_barons_goon1)) {
      $.coke_barons_goon1.markAsNoLongerNeeded();
    }
    if (Char.IsDead($.coke_barons_goon2)) {
      $.coke_barons_goon2.markAsNoLongerNeeded();
    }
  }

  pair = [];
  if ($.createhncar1 > 1) {
    pair.push([$.haiti_bust_guy1, $.haiti_bust_guy1blip], [$.haiti_bust_guy2, $.haiti_bust_guy2blip]);
  }
  if ($.createhncar2 > 1) {
    pair.push([$.haiti_bust_guy3, $.haiti_bust_guy3blip], [$.haiti_bust_guy4, $.haiti_bust_guy4blip]);
  }
  if ($.createhncar3 > 1) {
    pair.push(
      [$.haiti_bust_guy5, $.haiti_bust_guy5blip],
      [$.haiti_bust_guy6, $.haiti_bust_guy6blip],
      [$.haiti_bust_guy7, $.haiti_bust_guy7blip],
      [$.haiti_bust_guy8, $.haiti_bust_guy8blip]
    );
  }
  if ($.createhncar4 > 1) {
    pair.push(
      [$.haiti_bust_guy11, $.haiti_bust_guy11blip],
      [$.haiti_bust_guy12, $.haiti_bust_guy12blip],
      [$.haiti_bust_guy13, $.haiti_bust_guy13blip],
      [$.haiti_bust_guy14, $.haiti_bust_guy14blip]
    );
  }
  if ($.createhncar5 > 1) {
    pair.push([$.haiti_bust_guy17, $.haiti_bust_guy17blip], [$.haiti_bust_guy18, $.haiti_bust_guy18blip]);
  }
  for (i = 0; i < pair.length; i++) {
    if (Char.IsDead(pair[i][0])) {
      pair[i][1].remove();
      pair[i][0].markAsNoLongerNeeded();
    }
  }

  if (
    (($.protect_deal_flag > 1 && $.protect_deal_flag < 21 && $.you_got_the_case_back_g3 < 3) ||
      $.protect_deal_flag === 50) &&
    Char.IsDead($.buddy_g3)
  ) {
    Text.PrintNow('GEN3_25', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
  if ($.protect_deal_flag > 3 && $.protect_deal_flag < 50 && Char.IsDead($.coke_baron_g3)) {
    Text.PrintNow('GEN3_38', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
  if (
    $.you_got_the_case_back_g3 === 0 &&
    $.protect_deal_flag > 17 &&
    $.protect_deal_flag !== 50 &&
    !Char.IsDead($.biker1_g3) &&
    !$.player1.locateAnyMeansChar2D($.biker1_g3, 300.0, 300.0, false)
  ) {
    Text.PrintNow('GEN3_30', 5000, TextStyle.Middle);
    FAIL('mission_failed');
  }
}

async function general3Body(): Promise<void> {
  let yachtPos: Vec3;
  let csOffset: Vec3;
  let wasSkipped: boolean;

  Stat.RegisterMissionGiven();
  ONMISSION = 1;
  await asyncWait(0);
  Text.LoadMissionText('GENERA3');
  Shortcut.SetDropoffPointForMission(GEN3_DROPOFF.x, GEN3_DROPOFF.y, GEN3_DROPOFF.z, GEN3_DROPOFF.heading);

  $.protect_deal_flag = 0;
  $.gun_g3x = 156.0404;
  $.gun_g3y = -1193.3239;
  $.gun_g3z = 17.8427;
  $.dealcarx_g3goto = 462.29;
  $.dealcary_g3goto = -486.0;
  $.dealcarz_g3goto = 10.48;
  $.dealcarx_g3 = 463.460907;
  $.dealcary_g3 = -461.31783;
  $.dealcarz_g3 = 9.486246;
  $.dealcar_heading = 178.791;
  $.meetingx_s3 = 457.6495;
  $.meetingy_s3 = -512.88;
  $.meetingz_s3 = 9.899857;
  $.roofposx = 454.1362;
  $.roofposy = -503.93733;
  $.roofposz = 16.9188;
  $.lanceposx = 462.877;
  $.lanceposy = -514.963;
  $.lanceposz = 16.951;
  $.lanceheadingpos = 12.838;
  $.otherdeal_carx = 446.7785;
  $.otherdeal_cary = -525.1792;
  $.otherdeal_carz = 9.5282;
  $.otherdealheading = 315.6846;
  $.scriptedcut3 = 0;
  $.createhncar1 = 0;
  $.hncar1x = 497.029999;
  $.hncar1y = -518.829;
  $.hncar1z = 10.6891;
  $.hncar1heading = 163.719;
  $.hncar1xgoto = 455.754;
  $.hncar1ygoto = -528.0207;
  $.createhncar2 = 0;
  $.hncar2x = 423.574;
  $.hncar2y = -513.052;
  $.hncar2z = 9.774;
  $.hncar2heading = 248.0281;
  $.hncar2xgoto = 451.082;
  $.hncar2ygoto = -523.164;
  $.hncar2zgoto = 10.4;
  $.createhncar3 = 0;
  $.hncar3x = 486.535;
  $.hncar3y = -537.118;
  $.hncar3z = 11.191;
  $.hncar3heading = 250.382;
  $.createhncar4 = 0;
  $.hncar4x = 465.478;
  $.hncar4y = -416.186;
  $.hncar4z = 11.2568;
  $.hncar4heading = 172.784;
  $.hncar4xgoto = 459.131;
  $.hncar4ygoto = -485.317;
  $.hncar4zgoto = 11.136;
  $.createhncar5 = 0;
  $.hncar5x = 425.64;
  $.hncar5y = -513.68;
  $.hncar5z = 9.785;
  $.hncar5heading = 245.37;
  $.hncar5xgoto = 451.121;
  $.hncar5ygoto = -519.82;
  $.hncar5zgoto = 10.486;
  $.bust_guy5 = 0;
  $.bust_guy6 = 0;
  $.bust_guy7 = 0;
  $.bust_guy8 = 0;
  $.bust_guy11 = 0;
  $.bust_guy12 = 0;
  $.bust_guy13 = 0;
  $.bust_guy14 = 0;
  $.bust_guy17 = 0;
  $.bust_guy18 = 0;
  $.car1hasgone = 0;
  $.car2hasgone = 0;
  $.car3hasgone = 0;
  $.car4hasgone = 0;
  $.car5hasgone = 0;
  $.introcut = 0;
  $.playingaudio = 0;
  $.playingaudiostate = 0;
  $.cbgooncounter1 = 0;
  $.buddyshootcounter = 0;
  $.player_left_buddy_behind_g3 = 0;
  $.buddy_ingroup_g3 = 0;
  $.got_out_of_car_flag_g3 = 0;
  $.player_is_on_ground = 0;
  $.you_got_the_case_back_g3 = 0;
  $.buddy1help = 0;
  $.bustthedealtext = 0;
  $.removetempblip_g3 = 0;
  $.diazmoved_g3 = 0;
  $.tommydiaz_audio_flag = 0;
  $.rugerhelp_g3 = 0;
  $.motorbikeshootfwd_help = 0;
  $.monoflag_g3 = 0;

  setCargoShipLodsVisible(false);
  yachtPos = $.the_yacht.getCoordinates();
  csOffset = vec3(yachtPos.x + 0.003, yachtPos.y - 1.381, yachtPos.z + 3.149);

  wasSkipped = await runCutscene({
    name: 'col_3a',
    offset: csOffset,
    sceneLoadPos: csOffset,
    playerPos: { x: -244.2799, y: -1360.6704, z: 7.0786, heading: 279.1362 },
    postAudio: 'mono_9',
    postAudioWait: false,
    endTime: 24768,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CScolo', anim: 'CScolo' },
    ],
    lines: COL3A_LINES,
  });

  setCargoShipLodsVisible(true);
  Streaming.RequestCollision(-244.2799, -1360.6704);
  clearArea(vec3(-244.2799, -1360.6704, 7.0786), 1.0);
  $.player1.setCoordinates(-244.2799, -1360.6704, 7.0786);
  $.player1.setHeading(279.1362);
  Camera.SetBehindPlayer();

  await loadModels(admiral, CLa, CLb, INFERNUS, UZI, RUGER);
  await loadSpecialChars([
    [1, 'IGbuddy'],
    [2, 'IGdiaz'],
  ]);

  if (!wasSkipped && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
      await asyncWait(0);
    }
  }

  Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'COL3_1' as any);
  Audio.LoadMissionAudio(MissionAudioSlot.Slot2, 'COL3_2' as any);
  while (
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1) ||
    !Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot2)
  ) {
    await asyncWait(0);
  }

  Weather.ForceNow(WeatherType.ExtraSunny);
  Camera.DoFade(1500, Fade.In);

  $.gun_g3 = Pickup.CreateWithAmmo(RUGER, PickupType.Once, 210, $.gun_g3x, $.gun_g3y, $.gun_g3z);
  $.gun_g3_blip = Blip.AddForPickup($.gun_g3);
  Text.PrintNow('GEN3_20', 10000, TextStyle.BottomRight);
  Char.SetEnterCarRangeMultiplier(3.0);

  while (true) {
    await asyncWait(0);

    if ($.player1.locateAnyMeans2D(457.6495, -512.88, 100.0, 100.0, false)) {
      $.player1.alterWantedLevel(0);
    }

    await updateLanceIntro();
    updateRugerHelp();
    await updateDiazMeeting();
    updateHealthBars();
    updateLanceAudio();
    await updateCubanArrival();
    updateFriendlyFireChecks();
    updateHaitianWaves();
    await updateBikerSnatchAndChase();
    if (await runFinalDiazCutscene()) {
      break;
    }
    cleanupDeadEnemiesAndCheckFails();
  }

  $.flag_general_mission3_passed = 1;
  Text.PrintWithNumberBig('M_PASS', 1000, 5000, TextStyle.Middle);
  $.player1.clearWantedLevel();
  $.player1.addScore(1000);
  Stat.PlayerMadeProgress(1);
  Game.SetMaxWantedLevel(5);
  Audio.PlayMissionPassedTune(1);
  Stat.RegisterMissionPassed('COL_3');
  $.ruger_in_stock = 1;
  $.general_contact_blip.remove();
}

function general3Failed(): void {
  Text.PrintBig('M_FAIL', 5000, TextStyle.Middle);
  Game.SetMaxWantedLevel(4);
}

function general3Cleanup(): void {
  let i: number;
  let b: Box3;

  ONMISSION = 0;
  $.gun_g3_blip.remove();
  $.meeting_blip_s3.remove();
  $.roof_blip_g3.remove();
  $.finaldiazblip.remove();
  $.gun_g3.remove();
  $.gun2_g3.remove();
  $.coke_baron_g3.removeElegantly();
  $.buddy_g3.removeElegantly();
  unloadSpecialChars(1, 2);
  $.briefcase_deal.delete();

  if (!Car.IsDead($.otherdeal_car)) {
    $.otherdeal_car.lockDoors(CarLock.Unlocked);
  }
  if (!Car.IsDead($.hncar1)) {
    $.hncar1.lockDoors(CarLock.Unlocked);
  }
  if (!Car.IsDead($.coke_barons_car)) {
    $.coke_barons_car.lockDoors(CarLock.Unlocked);
    $.coke_barons_car.freezePosition(false);
  }

  releaseModels(...GEN3_MODELS);

  $.haiti_bust_guy1blip.remove();
  $.haiti_bust_guy2blip.remove();
  $.haiti_bust_guy3blip.remove();
  $.haiti_bust_guy4blip.remove();
  $.haiti_bust_guy5blip.remove();
  $.haiti_bust_guy6blip.remove();
  $.haiti_bust_guy7blip.remove();
  $.haiti_bust_guy8blip.remove();
  $.haiti_bust_guy11blip.remove();
  $.haiti_bust_guy12blip.remove();
  $.haiti_bust_guy13blip.remove();
  $.haiti_bust_guy14blip.remove();
  $.haiti_bust_guy17blip.remove();
  $.haiti_bust_guy18blip.remove();
  $.biker_blip_g3.remove();
  $.briefcase_g3blip.remove();
  $.briefcase_g3.remove();
  $.tempblip_g3.remove();
  $.buddy_g3blip.remove();

  for (i = 0; i < CLEANUP_CAR_ROADS_ON.length; i++) {
    b = CLEANUP_CAR_ROADS_ON[i];
    Path.SwitchRoadsOn(b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z);
  }
  for (i = 0; i < CLEANUP_PED_ROADS_ON.length; i++) {
    b = CLEANUP_PED_ROADS_ON[i];
    Path.SwitchPedRoadsOn(b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z);
  }
  for (i = 0; i < CLEANUP_PED_ROADS_OFF.length; i++) {
    b = CLEANUP_PED_ROADS_OFF[i];
    Path.SwitchPedRoadsOff(b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z);
  }
  for (i = 0; i < CLEANUP_CAR_ROADS_OFF.length; i++) {
    b = CLEANUP_CAR_ROADS_OFF[i];
    Path.SwitchRoadsOff(b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z);
  }

  Weather.Release();
  Hud.ClearCounter($.$id.diaz_health_bar);
  Hud.ClearCounter($.$id.lance_health_bar);
  $.timer_mobile_start = Clock.GetGameTimer();
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await general3Body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in story/general3.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    general3Failed();
  } finally {
    general3Cleanup();
  }
}
