import { Fade, Interior, KeyCode, MissionAudioSlot } from '../../.config/vc.enums.mts';
import { $, verbose } from '../utils';
import { loadModels, loadSpecialChars, releaseModels, unloadSpecialChars } from './streaming.mts';
import { waitForFade } from './camera.mts';
import { type Transform, type Vec3 } from './types.mts';

/** Single timed subtitle entry for a cutscene. */
export interface CutsceneLine {
  time: number;
  key: string;
}

/** Special character actor definition for a cutscene. */
export interface CutsceneActorDef {
  slot: number;
  specialId: number;
  model: string;
  anim: string;
}

/** Special cutscene prop object definition. */
export interface CutsceneObjectDef {
  cutObjId: number;
  model: string;
  anim?: string;
  loop?: boolean;
}

/** Configuration for a declarative Vice City cutscene. */
export interface CutsceneConfig {
  name: string;
  offset: Vec3;
  actors?: CutsceneActorDef[];
  objects?: CutsceneObjectDef[];
  lines?: CutsceneLine[];
  endTime: number;
  areaVisible?: Interior;
  sceneLoadPos?: Vec3;
  playerPos?: Transform;
  nearClip?: number;
  fadeInMs?: number;
  fadeOutMs?: number;
  postAudio?: string;
  postAudioWait?: boolean;
  uncompressedAnims?: string[];
}

export interface CutscenePauseState {
  wasPDown: boolean;
}

const KEY_P: KeyCode = 80 as KeyCode;
const ADDR_AUDIO_STREAM_0 = 0x00978668;
const ADDR_AIL_PAUSE_STREAM_PTR = 0x006F25BC;
const ADDR_TIME_SCALE = 0x0097F264;

function setCutsceneAudioPaused(paused: boolean): void {
  let hStream = 0;
  let fnPtr = 0;

  hStream = Memory.ReadU32(ADDR_AUDIO_STREAM_0, false);
  fnPtr = Memory.ReadU32(ADDR_AIL_PAUSE_STREAM_PTR, false);
  if (hStream !== 0 && fnPtr !== 0 && typeof Memory.Fn?.Stdcall === 'function') {
    Memory.Fn.Stdcall(fnPtr)(hStream, paused ? 1 : 0);
  }
}

export function resetCutscenePause(): void {
  Memory.WriteFloat(ADDR_TIME_SCALE, 1.0, false);
  setCutsceneAudioPaused(false);
  Text.ClearHelp();
}

export async function waitCutsceneFrame(pauseState: CutscenePauseState): Promise<void> {
  let isPDown = false;

  await asyncWait(0);
  isPDown = Pad.IsKeyDown(KEY_P);
  if (isPDown && !pauseState.wasPDown) {
    pauseState.wasPDown = true;
    log(`[Cutscene] Paused (stream=0x${Memory.ReadU32(ADDR_AUDIO_STREAM_0, false).toString(16)}, fn=${typeof Memory.Fn?.Stdcall})`);
    setCutsceneAudioPaused(true);
    Memory.WriteFloat(ADDR_TIME_SCALE, 0.0, false);
    showTextBox('~y~Cutscene Paused~w~~n~Press ~g~P~w~ to resume');

    while (!Cutscene.WasSkipped()) {
      await asyncWait(0);
      isPDown = Pad.IsKeyDown(KEY_P);
      if (isPDown && !pauseState.wasPDown) {
        pauseState.wasPDown = true;
        break;
      }
      if (!isPDown) {
        pauseState.wasPDown = false;
      }
    }

    resetCutscenePause();
    return;
  }
  pauseState.wasPDown = isPDown;
}

/** Run a data-driven Vice City cutscene and return whether the player skipped it. */
export async function runCutscene(config: CutsceneConfig): Promise<boolean> {
  let i: number, wasSkipped: boolean;
  let charSlots: [number, string][], objModels: number[], createdObjs: CutsceneObject[];
  let obj: CutsceneObject, line: CutsceneLine;
  let pauseState: CutscenePauseState;

  wasSkipped = false;
  charSlots = [];
  objModels = [];
  createdObjs = [];
  pauseState = { wasPDown: false };

  if (config.areaVisible !== undefined) {
    Streaming.SetAreaVisible(config.areaVisible);
  }
  if (config.postAudio) {
    Audio.LoadMissionAudio(MissionAudioSlot.Slot1, config.postAudio as any);
  }

  if (config.actors) {
    for (i = 0; i < config.actors.length; i++) {
      charSlots.push([config.actors[i].slot, config.actors[i].model]);
    }
  }
  if (config.objects) {
    for (i = 0; i < config.objects.length; i++) {
      Streaming.LoadSpecialModel(config.objects[i].cutObjId, config.objects[i].model);
      objModels.push(config.objects[i].cutObjId);
    }
  }

  Streaming.LoadAllModelsNow();
  if (charSlots.length > 0) {
    await loadSpecialChars(charSlots);
  }
  if (objModels.length > 0) {
    await loadModels(...objModels);
  }

  if (config.sceneLoadPos) {
    Streaming.LoadScene(config.sceneLoadPos.x, config.sceneLoadPos.y, config.sceneLoadPos.z);
  }

  if (config.uncompressedAnims) {
    for (i = 0; i < config.uncompressedAnims.length; i++) {
      Cutscene.LoadUncompressedAnim(config.uncompressedAnims[i]);
    }
  }
  Cutscene.Load(config.name);
  Cutscene.SetOffset(config.offset.x, config.offset.y, config.offset.z);
  Camera.SetNearClip(config.nearClip ?? 0.1);

  if (config.actors) {
    for (i = 0; i < config.actors.length; i++) {
      obj = CutsceneObject.Create(config.actors[i].specialId);
      obj.setAnim(config.actors[i].anim);
      createdObjs.push(obj);
    }
  }
  if (config.objects) {
    for (i = 0; i < config.objects.length; i++) {
      obj = CutsceneObject.Create(config.objects[i].cutObjId);
      if (config.objects[i].anim) {
        if (config.objects[i].loop) {
          Cutscene.SetAnimToLoop(config.objects[i].anim!);
        }
        obj.setAnim(config.objects[i].anim!);
      }
      createdObjs.push(obj);
    }
  }

  if (config.playerPos) {
    World.ClearArea(config.playerPos.x, config.playerPos.y, config.playerPos.z, 1.0, true);
    $.player1.setCoordinates(config.playerPos.x, config.playerPos.y, config.playerPos.z);
    $.player1.setHeading(config.playerPos.heading);
    Streaming.RequestCollision(config.playerPos.x, config.playerPos.y);
  }

  Camera.DoFade(config.fadeInMs ?? 1500, Fade.In);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  $.cs_time = Cutscene.GetTime();
  if (config.lines) {
    for (i = 0; i < config.lines.length; i++) {
      line = config.lines[i];
      while ($.cs_time < line.time) {
        await waitCutsceneFrame(pauseState);
        $.cs_time = Cutscene.GetTime();
      }
      Text.PrintNow(line.key, 10000, 1);
    }
  }

  while ($.cs_time < config.endTime) {
    await waitCutsceneFrame(pauseState);
    $.cs_time = Cutscene.GetTime();
  }

  resetCutscenePause();

  Text.ClearPrints();
  Camera.DoFade(config.fadeOutMs ?? 1500, Fade.Out);
  Text.ClearPrints();
  await asyncWait(1000);

  wasSkipped = Cutscene.WasSkipped();
  if (!wasSkipped && config.postAudio && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
    Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
    if (config.postAudioWait) {
      while (!Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
        await asyncWait(0);
      }
    }
  }

  await waitForFade();
  World.SwitchRubbish(true);
  Cutscene.Clear();
  verbose(`[Cutscene] Cleared ${config.name} (skipped=${wasSkipped})`);

  for (i = 0; i < charSlots.length; i++) {
    unloadSpecialChars(charSlots[i][0]);
  }
  if (objModels.length > 0) {
    releaseModels(...objModels);
  }

  return wasSkipped;
}
