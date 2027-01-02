import { Fade, SwitchType } from '../../.config/vc.enums.mts';
import { type Vec3 } from './types.mts';

/** Wait until the current camera fade completes. */
export async function waitForFade(): Promise<void> {
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
}

/** Fade the camera out and wait for completion. */
export async function fadeOut(ms = 1500): Promise<void> {
  Camera.SetFadingColor(0, 0, 0);
  Camera.DoFade(ms, Fade.Out);
  await waitForFade();
}

/** Fade the camera in and wait for completion. */
export async function fadeIn(ms = 1500): Promise<void> {
  Camera.DoFade(ms, Fade.In);
  await waitForFade();
}

/** Position the fixed camera and point it at a target Vec3. */
export function setFixedCamera(pos: Vec3, lookAt: Vec3, style = SwitchType.JumpCut): void {
  Camera.SetFixedPosition(pos.x, pos.y, pos.z, 0.0, 0.0, 0.0);
  Camera.PointAtPoint(lookAt.x, lookAt.y, lookAt.z, style);
}

/** Restore the camera behind the player without interpolation. */
export function restoreCameraBehindPlayer(): void {
  Camera.RestoreJumpcut();
  Camera.SetBehindPlayer();
}
