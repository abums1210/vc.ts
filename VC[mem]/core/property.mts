import { Fade, Property, SwitchType } from '../../.config/vc.enums.mts';
import { $ } from '../utils';
import { type Transform, type Vec3 } from './types.mts';

/** Configuration for a standard property/safehouse purchase showcase sequence. */
export interface PropertyPurchaseConfig {
  playerPos: Transform;
  camPos: Vec3;
  camLookAt: Vec3;
  gxtKey: string;
  price: number;
  printMs?: number;
  waitMs?: number;
  propertyId: Property;
  onBeforeFadeOut?: () => void;
  onDuringFadeOut?: () => void;
  onAfterPurchase?: () => Promise<void> | void;
  onAfterRestore?: () => void;
  onEarlyExit?: () => void;
}

/** Run the standard fade-out, camera showcase, purchase award, and fade-in lifecycle. */
export async function runPropertyPurchase(config: PropertyPurchaseConfig): Promise<void> {
  ONMISSION = 1;
  await asyncWait(0);

  if (config.onBeforeFadeOut) {
    config.onBeforeFadeOut();
  }

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.Out);
  $.player1.setControl(false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  Game.SetAllCarsCanBeDamaged(false);

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) {
      if (config.onEarlyExit) config.onEarlyExit();
      return;
    }
  }

  if (config.onDuringFadeOut) {
    config.onDuringFadeOut();
  }

  World.ClearArea(config.playerPos.x, config.playerPos.y, config.playerPos.z, 1.0, true);
  $.player1.setCoordinates(config.playerPos.x, config.playerPos.y, config.playerPos.z);
  $.player1.setHeading(config.playerPos.heading);
  Hud.SwitchWidescreen(true);

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.In);
  Camera.SetFixedPosition(config.camPos.x, config.camPos.y, config.camPos.z, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(config.camLookAt.x, config.camLookAt.y, config.camLookAt.z, SwitchType.JumpCut);

  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) {
      if (config.onEarlyExit) config.onEarlyExit();
      return;
    }
  }

  Text.PrintWithNumberBig(config.gxtKey, config.price, config.printMs ?? 4000, 6);
  Stat.AddMoneySpentOnProperty(config.price);
  Stat.SetPropertyAsOwned(config.propertyId);
  Audio.PlayMissionPassedTune(1);
  Audio.SetMusicDoesFade(false);

  if (config.onAfterPurchase) {
    await config.onAfterPurchase();
  }
  if (config.waitMs !== 0) {
    await asyncWait(config.waitMs ?? 4000);
  }

  if (!$.player1.isPlaying()) {
    Audio.SetMusicDoesFade(true);
    if (config.onEarlyExit) config.onEarlyExit();
    return;
  }

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) {
      Audio.SetMusicDoesFade(true);
      if (config.onEarlyExit) config.onEarlyExit();
      return;
    }
  }

  Camera.SetBehindPlayer();
  Camera.RestoreJumpcut();
  $.player1.setControl(true);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  Game.SetAllCarsCanBeDamaged(true);
  Hud.SwitchWidescreen(false);

  if (config.onAfterRestore) {
    config.onAfterRestore();
  }

  Camera.SetFadingColor(0, 0, 1);
  Camera.DoFade(500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
    if (!$.player1.isPlaying()) {
      Audio.SetMusicDoesFade(true);
      return;
    }
  }

  Audio.SetMusicDoesFade(true);
  ONMISSION = 0;
  Mission.Finish();
}
