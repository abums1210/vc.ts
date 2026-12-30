/** Request one or more models and wait until all are loaded. */
export async function loadModels(...models: number[]): Promise<void> {
  let i: number, allLoaded: boolean;
  for (i = 0; i < models.length; i++) {
    Streaming.RequestModel(models[i]);
  }
  while (true) {
    allLoaded = true;
    for (i = 0; i < models.length; i++) {
      if (!Streaming.HasModelLoaded(models[i])) {
        allLoaded = false;
        break;
      }
    }
    if (allLoaded) {
      return;
    }
    await asyncWait(0);
  }
}

/** Mark one or more models as no longer needed. */
export function releaseModels(...models: number[]): void {
  let i: number;
  for (i = 0; i < models.length; i++) {
    Streaming.MarkModelAsNoLongerNeeded(models[i]);
  }
}

/** Load special character slots ([slotId, modelName]) and wait until all are ready. */
export async function loadSpecialChars(entries: [number, string][]): Promise<void> {
  let i: number, allLoaded: boolean;
  for (i = 0; i < entries.length; i++) {
    Streaming.LoadSpecialCharacter(entries[i][0], entries[i][1]);
  }
  while (true) {
    allLoaded = true;
    for (i = 0; i < entries.length; i++) {
      if (!Streaming.HasSpecialCharacterLoaded(entries[i][0])) {
        allLoaded = false;
        break;
      }
    }
    if (allLoaded) {
      return;
    }
    await asyncWait(0);
  }
}

/** Unload one or more special character slots. */
export function unloadSpecialChars(...slots: number[]): void {
  let i: number;
  for (i = 0; i < slots.length; i++) {
    Streaming.UnloadSpecialCharacter(slots[i]);
  }
}
