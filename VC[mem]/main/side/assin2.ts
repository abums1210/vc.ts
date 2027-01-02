import {
  CameraMode,
  CarLock,
  CounterDisplay,
  DrivingMode,
  MissionAudioSlot,
  PedType,
  SwitchType,
  TextStyle,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import { type Vec3, loadModels, releaseModels, runMission } from '../../core/index.mts';
import { $, FAIL } from '../../utils';
import { type PayphoneIntroConfig, playPayphoneIntro, tryUnstuckOffscreenCar } from './assinCommon.mts';

interface WifeAudioCue {
  sampleId: number;
  maxHealth: number;
  audio: string;
  textKey?: string;
}

const MISSION_MODELS: readonly number[] = [COMET, WFYRI, cellphone];
const WIFE_CAR_START: Vec3 = { x: 394.99157, y: 202.517593, z: 9.763453 };
const PLAYER_TRIGGER: Vec3 = { x: 403.978, y: 222.629, z: 10.761 };

const INTRO_CONFIG: PayphoneIntroConfig = {
  playerPos: { x: 482.462189, y: 244.590836, z: 10.101152, heading: 359.023682 },
  camPos: { x: 482.462, y: 242.743362, z: 12.794998 },
  clearAreaPos: { x: 482.4669, y: 244.3981, z: 10.0611 },
  clearAreaRadius: 1.0,
  extraClearPos: { x: 482.462, y: 242.743362, z: 12.794998 },
  clearCharsBox: {
    min: { x: 467.323, y: 237.113, z: 5.992 },
    max: { x: 491.743, y: 252.845, z: 15.029 },
  },
  fadeMs: 1500,
  fadeInBeforeAudio: true,
  lines: [
    { slot: MissionAudioSlot.Slot1, audio: 'job2_1b', key: 'ASM2_A' },
    { slot: MissionAudioSlot.Slot2, audio: 'job1_1c', key: 'ASM1_C' },
    { slot: MissionAudioSlot.Slot1, audio: 'job1_1d', key: 'ASM1_B' },
  ],
};

const WIFE_AUDIO_CUES: readonly WifeAudioCue[] = [
  { sampleId: 2, maxHealth: 14, audio: 'job2_8', textKey: 'ASM2_13' },
  { sampleId: 3, maxHealth: 28, audio: 'job2_7', textKey: 'ASM2_12' },
  { sampleId: 4, maxHealth: 45, audio: 'job2_6', textKey: 'ASM2_13' },
  { sampleId: 5, maxHealth: 59, audio: 'job2_5', textKey: 'ASM2_13' },
  { sampleId: 6, maxHealth: 72, audio: 'job2_4', textKey: 'ASM2_11' },
  { sampleId: 7, maxHealth: 88, audio: 'job2_3', textKey: 'ASM2_13' },
];

function getAudioKeyForSample(sampleId: number): string | undefined {
  let i: number;

  for (i = 0; i < WIFE_AUDIO_CUES.length; i++) {
    if (WIFE_AUDIO_CUES[i].sampleId === sampleId) {
      return WIFE_AUDIO_CUES[i].textKey;
    }
  }
  return undefined;
}

async function runWifeIntroCutscene(): Promise<void> {
  let camStage: number;

  $.triggerblip_a2.remove();
  $.player1.setControl(false);
  Hud.SwitchWidescreen(true);
  World.ClearArea(WIFE_CAR_START.x, WIFE_CAR_START.y, WIFE_CAR_START.z, 30.0, true);
  $.wife = Char.Create(PedType.CivFemale, WFYRI, 379.34256, 203.490821, 11.392508);
  $.wife.shutUp(true);
  $.wife.setHeading(268.97348);
  Camera.SetFixedPosition(390.952, 212.377, 16.131, 0.0, 0.0, 0.0);
  Camera.PointAtPlayer($.player1, CameraMode.Fixed, SwitchType.JumpCut);
  World.ClearArea(WIFE_CAR_START.x, WIFE_CAR_START.y, WIFE_CAR_START.z, 15.0, true);

  $.wifecar = Car.Create(COMET, WIFE_CAR_START.x, WIFE_CAR_START.y, WIFE_CAR_START.z);
  $.wifecar.changeColor(6, 6);
  $.wifecar.setHeading(178.226822);
  $.wifecar.setCruiseSpeed(0.0);
  $.wifecar.setDrivingStyle(0);
  $.wifecar.setHealth(893);
  $.wifecar.lockDoors(CarLock.LockoutPlayerOnly);

  camStage = 0;
  while (camStage !== 5) {
    await asyncWait(0);
    if (!Char.IsDead($.wife) && !Car.IsDead($.wifecar)) {
      if (camStage === 0) {
        $.wife.setObjEnterCarAsDriver($.wifecar);
        TIMERA = 0;
        camStage = 1;
      } else if (camStage === 1 && TIMERA > 1000) {
        Camera.SetFixedPosition(378.606445, 203.746796, 11.028813, 0.0, 0.0, 0.0);
        Camera.PointAtPoint(379.583679, 203.623627, 11.19348, SwitchType.JumpCut);
        Text.PrintNow('ASM2_8', 6000, 2);
        Text.Print('ASM2_10', 6000, 2);
        TIMERA = 0;
        camStage = 2;
      } else if (camStage === 2) {
        if ($.wife.locateOnFoot3D(384.399414, 203.401169, 10.392508, 1.5, 1.5, 1.5, false)) {
          World.ClearArea(WIFE_CAR_START.x, WIFE_CAR_START.y, WIFE_CAR_START.z, 50.0, true);
          Camera.SetFixedPosition(390.022021, 205.203796, 10.932952, 0.0, 0.0, 0.0);
          $.wife.setCoordinates(390.811462, 202.591766, 10.070621);
          $.wife.setHeading(270.790283);
          $.wife.setObjEnterCarAsDriver($.wifecar);
          Camera.PointAtCar($.wifecar, CameraMode.Fixed, SwitchType.JumpCut);
          camStage = 3;
        } else if (TIMERA > 14000) {
          $.wife.setCoordinates(384.399414, 203.401169, 10.392508);
          $.wife.setHeading(270.0);
          TIMERA = 0;
        }
      } else if (camStage === 3 && $.wife.isSittingInCar($.wifecar)) {
        $.wifeblip = Blip.AddForChar($.wife);
        $.wifecar.lockDoors(CarLock.Locked);
        $.wifecar.setCruiseSpeed(15.0);
        $.wifecar.wanderRandomly();
        $.wifecar.setDrivingStyle(DrivingMode.SlowDownForCars);
        $.wifecar.setOnlyDamagedByPlayer(true);
        $.wife.setCanBeShotInVehicle(false);
        TIMERA = 0;
        camStage = 4;
      } else if (camStage === 4 && TIMERA > 4000) {
        Camera.RestoreJumpcut();
        Camera.SetBehindPlayer();
        Text.ClearThisPrint('ASM2_10');
        Hud.SwitchWidescreen(false);
        $.player1.setControl(true);
        camStage = 5;
      }
    }
  }

  StuckCarCheck.Add($.wifecar, 0.5, 1000);
  $.wifecar.addUpsidedownCheck();
  $.player1.shutUp(true);
  TIMERA = 0;
}

function updateWifeAudio(
  state: { playing: number; lastSample: number; sampleToPlay: number },
  carHealthPct: number
): void {
  let i: number;
  let key: string | undefined;

  if (Char.IsDead($.wife)) {
    state.playing = 0;
    Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
    return;
  }

  if (state.playing === 0 && !Car.IsDead($.wifecar)) {
    if ($.wifecar.isOnFire()) {
      if (state.lastSample > 1) {
        state.sampleToPlay = 1;
        state.playing = 1;
        Audio.LoadMissionAudio(MissionAudioSlot.Slot1, 'job2_9' as unknown as number);
      }
      return;
    }
    for (i = 0; i < WIFE_AUDIO_CUES.length; i++) {
      if (carHealthPct < WIFE_AUDIO_CUES[i].maxHealth) {
        if (state.lastSample > WIFE_AUDIO_CUES[i].sampleId) {
          state.sampleToPlay = WIFE_AUDIO_CUES[i].sampleId;
          state.playing = 1;
          Audio.LoadMissionAudio(MissionAudioSlot.Slot1, WIFE_AUDIO_CUES[i].audio as unknown as number);
        }
        break;
      }
    }
  } else if (state.playing === 1 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
    key = getAudioKeyForSample(state.sampleToPlay);
    if (key) {
      Text.PrintNow(key, 3000, TextStyle.Middle);
    }
    state.playing = 2;
  } else if (state.playing === 2 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
    state.playing = 0;
    Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
    key = getAudioKeyForSample(state.sampleToPlay);
    if (key) {
      Text.ClearThisPrint(key);
    }
    state.lastSample = state.sampleToPlay;
  }
}

export default async function () {
  await runMission(
    {
      name: 'JOB_2',
      textTable: 'ASSIN2',
      passedKey: 'JOB_2',
      reward: 2000,
    },
    async () => {
      let wifeInCar: boolean, rammedInto: boolean, fireWarned: boolean, counterDisplayed: boolean;
      let playerInArea: boolean;
      let audioState: { playing: number; lastSample: number; sampleToPlay: number };

      await loadModels(...MISSION_MODELS);
      await playPayphoneIntro(INTRO_CONFIG);

      wifeInCar = false;
      rammedInto = false;
      fireWarned = false;
      counterDisplayed = false;
      playerInArea = false;
      audioState = { playing: 0, lastSample: 99999, sampleToPlay: 0 };

      Text.PrintNow('ASM2_1', 10000, 2);
      $.triggerblip_a2 = Blip.AddForCoord(PLAYER_TRIGGER.x, PLAYER_TRIGGER.y, PLAYER_TRIGGER.z);
      Path.SwitchRoadsOff(397.0, 220.0, -9.71, 402.61, 191.618, 9.89);
      Path.SwitchPedRoadsOff(306.885, 179.0982, -10.0907, 413.129, 203.139, 10.89);
      TIMERA = 0;

      while (true) {
        await asyncWait(0);

        if (!wifeInCar) {
          if ($.player1.locateStoppedAnyMeans3D(PLAYER_TRIGGER.x, PLAYER_TRIGGER.y, PLAYER_TRIGGER.z, 2.0, 2.0, 3.0, true)) {
            if ($.player1.isSittingInAnyCar()) {
              await runWifeIntroCutscene();
              wifeInCar = true;
            } else {
              Text.PrintNow('ASM2_9', 3000, 2);
            }
          }
          continue;
        }

        tryUnstuckOffscreenCar($.wifecar, () => {
          $.wifecar.setCruiseSpeed(30.0);
          $.wifecar.setDrivingStyle(DrivingMode.AvoidCars);
          $.wifecar.wanderRandomly();
        });

        if (!Car.IsDead($.wifecar)) {
          $.wifecarhealth = Math.trunc((($.wifecar.getHealth() - 243) * 10) / 65);
          if ($.wifecarhealth <= 0) {
            Hud.ClearCounter($.$id.wifecarhealth);
          }
        } else {
          $.wifecarhealth = 0;
        }

        if (!counterDisplayed) {
          Hud.DisplayCounterWithString($.$id.wifecarhealth, CounterDisplay.Bar, 'ASM2_2');
          counterDisplayed = true;
        }

        if (!rammedInto && !Char.IsDead($.wife) && !Car.IsDead($.wifecar) && !$.wifecar.isHealthGreater(892)) {
          $.wifecar.setCruiseSpeed(29.0);
          $.wifecar.setDrivingStyle(DrivingMode.AvoidCars);
          rammedInto = true;
        }

        updateWifeAudio(audioState, $.wifecarhealth);

        if (!Car.IsDead($.wifecar) && !Char.IsDead($.wife) && $.wifecar.isOnFire()) {
          playerInArea = $.player1.locateAnyMeansCar2D($.wifecar, 20.0, 20.0, false);
          if (!fireWarned) {
            Text.PrintNow('ASM2_3', 3000, 2);
            fireWarned = true;
          }
        }

        if (Car.IsDead($.wifecar) && Char.IsDead($.wife)) {
          if (!$.wifecar.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
            if (!$.wife.hasBeenDamagedByWeapon(WeaponType.AnyWeapon) && !playerInArea) {
              break;
            }
            Text.PrintNow('ASM2_6', 5000, TextStyle.Middle);
            FAIL('mission_failed');
          }
        }

        if (!Car.IsDead($.wifecar) && !Char.IsDead($.wife)) {
          if (!$.player1.locateAnyMeansChar2D($.wife, 250.0, 250.0, false) && !$.wife.isOnScreen()) {
            Text.PrintNow('ASM2_5', 5000, TextStyle.Middle);
            FAIL('mission_failed');
          }
          if ($.wife.isInCar($.wifecar) && $.wifecar.hasBeenDamagedByWeapon(WeaponType.AnyWeapon)) {
            Text.PrintNow('ASM2_7', 5000, TextStyle.Middle);
            FAIL('mission_failed');
          }
        }
      }

      $.flag_assin_mission2_passed = 1;
      Stat.AddNumberOfAssassinations(1);
      $.assasin_contact_blip.remove();
    },
    () => {
      $.player1.shutUp(false);
      Path.SwitchRoadsOn(397.0, 220.0, -9.71, 402.61, 191.618, 9.89);
      Path.SwitchPedRoadsOn(306.885, 179.0982, -10.0907, 413.129, 203.139, 10.89);
      releaseModels(...MISSION_MODELS);
      $.wifeblip.remove();
      $.triggerblip_a2.remove();
      Hud.ClearCounter($.$id.wifecarhealth);
      $.timer_mobile_start = Clock.GetGameTimer();
    }
  );
}
