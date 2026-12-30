import { $, verbose } from '../utils';
import { syncStaticCoordsToGlobals } from './coords.mts';

/** Increment whenever new persistent save slots are appended to vars.mts. */
export const CURRENT_SAVE_SCHEMA_VERSION = 1;

/**
 * Migrate an older save file forward to CURRENT_SAVE_SCHEMA_VERSION.
 * Append-only slot additions must initialize their defaults here so
 * existing saves stay 100% compatible across script updates.
 */
export function migrateSave(): void {
  let prevVersion: number;
  prevVersion = $.save_schema_version;

  syncStaticCoordsToGlobals();

  if (prevVersion < 1) {
    verbose(`[SaveSchema] Migrating save from v${prevVersion} -> v${CURRENT_SAVE_SCHEMA_VERSION}`);
    $.save_schema_version = CURRENT_SAVE_SCHEMA_VERSION;
  }
}
