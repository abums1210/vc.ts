import {
  Button,
  CameraMode,
  Fade,
  MissionAudioSlot,
  PadId,
  SwitchType,
  TextStyle,
} from '../../../.config/vc.enums.mts';
import { type Transform, type Vec3 } from '../../core/index.mts';
import { $ } from '../../utils';

export interface PayphoneLine {
  slot: MissionAudioSlot;
  audio: string;
  key: string;
  onBeforePlay?: () => void;
}

export interface PayphoneIntroConfig {
  playerPos: Transform;
  camPos: Vec3;
  clearAreaPos: Vec3;
  clearAreaRadius: number;
  extraClearPos?: Vec3;
  clearCharsBox: { min: Vec3; max: Vec3 };
  fadeMs: number;
  fadeOutMs?: number;
  fadeInBeforeAudio?: boolean;
  skipEndFadeIn?: boolean;
  onBeforeAudioLoad?: () => Promise<void>;
  lines: readonly PayphoneLine[];
}

export async function playPayphoneIntro(cfg: PayphoneIntroConfig): Promise<void> {
  let skipped: boolean;
  let line: PayphoneLine;

  if (cfg.fadeInBeforeAudio) {
    Camera.DoFade(cfg.fadeMs, Fade.In);
  }

  World.SetPedDensityMultiplier(0.0);
  World.SetCarDensityMultiplier(0.0);
  World.ClearArea(cfg.clearAreaPos.x, cfg.clearAreaPos.y, cfg.clearAreaPos.z, cfg.clearAreaRadius, false);
  if (cfg.extraClearPos) {
    World.ClearArea(cfg.extraClearPos.x, cfg.extraClearPos.y, cfg.extraClearPos.z, 1.0, false);
  }
  World.ClearAreaOfChars(
    cfg.clearCharsBox.min.x,
    cfg.clearCharsBox.min.y,
    cfg.clearCharsBox.min.z,
    cfg.clearCharsBox.max.x,
    cfg.clearCharsBox.max.y,
    cfg.clearCharsBox.max.z
  );

  Hud.SwitchWidescreen(true);
  $.player1.setCoordinates(cfg.playerPos.x, cfg.playerPos.y, cfg.playerPos.z);
  $.player1.setHeading(cfg.playerPos.heading);

  Camera.SetFixedPosition(cfg.camPos.x, cfg.camPos.y, cfg.camPos.z, 0.0, 0.0, 0.0);
  if (!cfg.fadeInBeforeAudio) {
    // No extra clear needed for assin3
  } else if (cfg.extraClearPos) {
    // Already cleared above
  }
  Camera.PointAtPlayer($.player1, CameraMode.FollowPed, SwitchType.JumpCut);
  Camera.SetBehindPlayer();
  $.scplayer.setAnsweringMobile(true);

  if (cfg.onBeforeAudioLoad) {
    await cfg.onBeforeAudioLoad();
  }

  Audio.LoadMissionAudio(cfg.lines[0].slot, cfg.lines[0].audio as unknown as number);
  Audio.LoadMissionAudio(cfg.lines[1].slot, cfg.lines[1].audio as unknown as number);
  while (
    !Audio.HasMissionAudioLoaded(cfg.lines[0].slot) ||
    !Audio.HasMissionAudioLoaded(cfg.lines[1].slot)
  ) {
    await asyncWait(0);
  }

  if (!cfg.fadeInBeforeAudio) {
    Camera.DoFade(cfg.fadeMs, Fade.In);
  }
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  skipped = false;
  line = cfg.lines[0];
  if (line.onBeforePlay) {
    line.onBeforePlay();
  }
  Text.PrintNow(line.key, 10000, TextStyle.Middle);
  Audio.PlayMissionAudio(line.slot);
  while (!Audio.HasMissionAudioFinished(line.slot) && !Char.IsDead($.scplayer)) {
    await asyncWait(0);
    if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
      skipped = true;
      break;
    }
  }
  if (!skipped) {
    Text.ClearThisPrint(line.key);
    Audio.ClearMissionAudio(line.slot);

    line = cfg.lines[1];
    if (line.onBeforePlay) {
      line.onBeforePlay();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
    Audio.PlayMissionAudio(line.slot);
    while (!Audio.HasMissionAudioFinished(line.slot) && !Char.IsDead($.scplayer)) {
      await asyncWait(0);
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        skipped = true;
        break;
      }
    }
  }
  if (!skipped && cfg.lines.length > 2) {
    Text.ClearThisPrint(line.key);
    Audio.ClearMissionAudio(line.slot);

    line = cfg.lines[2];
    Audio.LoadMissionAudio(line.slot, line.audio as unknown as number);
    while (!Audio.HasMissionAudioLoaded(line.slot)) {
      await asyncWait(0);
    }
    if (line.onBeforePlay) {
      line.onBeforePlay();
    }
    Text.PrintNow(line.key, 10000, TextStyle.Middle);
    Audio.PlayMissionAudio(line.slot);
    while (!Audio.HasMissionAudioFinished(line.slot) && !Char.IsDead($.scplayer)) {
      await asyncWait(0);
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
        break;
      }
    }
    Text.ClearThisPrint(line.key);
    Audio.ClearMissionAudio(line.slot);
  }

  Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
  Audio.ClearMissionAudio(MissionAudioSlot.Slot2);
  Text.ClearSmallPrints();
  await asyncWait(500);

  $.scplayer.setAnsweringMobile(false);
  Streaming.MarkModelAsNoLongerNeeded(cellphone);
  Camera.DoFade(cfg.fadeOutMs ?? cfg.fadeMs, Fade.Out);
  if (cfg.skipEndFadeIn) {
    while (Camera.GetFadingStatus()) {
      await asyncWait(0);
    }
  }
  World.SetPedDensityMultiplier(1.0);
  World.SetCarDensityMultiplier(1.0);
  TIMERA = 0;
  if (!cfg.skipEndFadeIn) {
    while (Camera.GetFadingStatus()) {
      await asyncWait(0);
    }
  }

  Hud.SwitchWidescreen(false);
  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
  if (!cfg.skipEndFadeIn) {
    Camera.DoFade(cfg.fadeMs, Fade.In);
    while (Camera.GetFadingStatus()) {
      await asyncWait(0);
    }
  }
  $.player1.setControl(true);
}

export function tryUnstuckOffscreenCar(car: Car, onUnstuck: () => void): void {
  let coords: Vec3, node: { nodeX: number; nodeY: number; nodeZ: number };

  if (Car.IsDead(car) || car.isInWater() || car.isOnFire()) {
    return;
  }
  if (!StuckCarCheck.IsCarStuck(car) && !car.isStuckOnRoof()) {
    return;
  }
  if (car.isOnScreen()) {
    return;
  }
  coords = car.getCoordinates();
  node = Path.GetClosestCarNode(coords.x, coords.y, coords.z);
  if (!World.IsPointObscuredByAMissionEntity(node.nodeX, node.nodeY, node.nodeZ, 4.0, 4.0, 3.0)) {
    if (!Camera.IsPointOnScreen(node.nodeX, node.nodeY, node.nodeZ, 3.0)) {
      onUnstuck();
    }
  }
}
