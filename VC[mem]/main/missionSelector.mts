import { KeyCode } from "../../.config/vc.enums.mts";
import { $, verbose } from "../utils";
import { type MissionCategory, type MissionDefinition, missions } from "./missions.mts";

export interface MissionLaunchRequest {
  mission: MissionDefinition;
  runBeforeMission: boolean;
  checkpoint: number;
}

export interface MissionSelectorHost {
  getActiveMissionName(): string | null;
  queueMission(req: MissionLaunchRequest): void;
}

interface KeyEdgeState {
  f5: boolean;
  esc: boolean;
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  enter: boolean;
  space: boolean;
  c: boolean;
}

const KEY_F5: KeyCode = 116 as KeyCode;
const KEY_ESC: KeyCode = 27 as KeyCode;
const KEY_UP: KeyCode = 38 as KeyCode;
const KEY_DOWN: KeyCode = 40 as KeyCode;
const KEY_LEFT: KeyCode = 37 as KeyCode;
const KEY_RIGHT: KeyCode = 39 as KeyCode;
const KEY_ENTER: KeyCode = 13 as KeyCode;
const KEY_SPACE: KeyCode = 32 as KeyCode;
const KEY_C: KeyCode = 67 as KeyCode;

const VISIBLE_ROWS = 5;

const CATEGORIES: readonly (MissionCategory | "All")[] = [
  "All",
  "Story",
  "Assets",
  "Gangs",
  "Side",
  "Stadium",
  "RC",
  "Properties",
];

function getFilteredMissions(category: MissionCategory | "All"): MissionDefinition[] {
  const result: MissionDefinition[] = [];
  let i = 0;

  for (i = 0; i < missions.length; i++) {
    if (category === "All" || missions[i].category === category) {
      result.push(missions[i]);
    }
  }
  return result;
}

function isKeyJustPressed(key: KeyCode, prev: boolean): { pressed: boolean; now: boolean } {
  const now = Pad.IsKeyDown(key);

  return { pressed: now && !prev, now };
}

function buildMenuHelpText(
  category: MissionCategory | "All",
  list: MissionDefinition[],
  selectedIdx: number,
  scrollOffset: number,
  skipIntro: boolean,
  isOnMission: boolean,
  checkpointIdx: number
): string {
  const lines: string[] = [];
  let i = 0;
  let idx = 0;
  let footer = "";
  let cps: readonly string[] | undefined = undefined;
  let hasCheckpoints = false;

  lines.push(`~p~[${category}] ${list.length > 0 ? selectedIdx + 1 : 0}/${list.length}~w~`);

  for (i = 0; i < VISIBLE_ROWS; i++) {
    idx = scrollOffset + i;
    if (idx >= list.length) {
      break;
    }
    if (idx === selectedIdx) {
      cps = list[idx].checkpoints;
      if (cps && cps.length > 1) {
        hasCheckpoints = true;
        lines.push(`~g~> ${list[idx].name} ~y~[${cps[checkpointIdx]}]~w~`);
      } else {
        lines.push(`~g~> ${list[idx].name}~w~`);
      }
    } else {
      lines.push(`  ${list[idx].name}`);
    }
  }

  if (isOnMission) {
    footer = "~r~Mission active~w~ | F5: Close";
  } else if (hasCheckpoints) {
    footer = "~y~U/D:Nav L/R:Cat C:CP Enter:Go";
  } else {
    footer = `~y~U/D:Nav L/R:Cat Enter:Go Space:Intro ${skipIntro ? "OFF" : "ON"}`;
  }
  lines.push(footer);

  return lines.join("~n~");
}

function closeNativeMenu(): void {
  Text.ClearHelp();
  Text.ClearPrints();
  if ($.player1.isPlaying()) {
    $.player1.setControl(true);
  }
}

export async function startMissionSelector(
  host: MissionSelectorHost,
  rawWait: (ms: number) => Promise<void>
): Promise<void> {
  const keys: KeyEdgeState = {
    f5: false,
    esc: false,
    up: false,
    down: false,
    left: false,
    right: false,
    enter: false,
    space: false,
    c: false,
  };
  let isOpen = false;
  let dirtyText = true;
  let skipIntro = false;
  let catIdx = 0;
  let selectedIdx = 0;
  let scrollOffset = 0;
  let checkpointIdx = 0;
  let isOnMission = false;
  let prevOnMission = false;
  let helpText = "";
  let cps: readonly string[] | undefined = undefined;
  let filtered: MissionDefinition[] = getFilteredMissions(CATEGORIES[0]);
  let edge: { pressed: boolean; now: boolean } = { pressed: false, now: false };

  verbose("[*] Native Mission Selector ready (press F5 to toggle)");

  while (true) {
    await rawWait(0);

    try {
      if (!$.player1.isPlaying()) {
        if (isOpen) {
          isOpen = false;
          closeNativeMenu();
        }
        keys.f5 = false;
        continue;
      }

      isOnMission = Boolean(ONMISSION);
      edge = isKeyJustPressed(KEY_F5, keys.f5);
      keys.f5 = edge.now;

      if (edge.pressed) {
        isOpen = !isOpen;
        if (isOpen) {
          $.player1.setControl(false);
          dirtyText = true;
        } else {
          closeNativeMenu();
        }
      }

      if (!isOpen) {
        continue;
      }

      if (isOnMission !== prevOnMission) {
        prevOnMission = isOnMission;
        dirtyText = true;
      }

      edge = isKeyJustPressed(KEY_ESC, keys.esc);
      keys.esc = edge.now;
      if (edge.pressed) {
        isOpen = false;
        closeNativeMenu();
        continue;
      }

      edge = isKeyJustPressed(KEY_LEFT, keys.left);
      keys.left = edge.now;
      if (edge.pressed) {
        catIdx = (catIdx - 1 + CATEGORIES.length) % CATEGORIES.length;
        filtered = getFilteredMissions(CATEGORIES[catIdx]);
        selectedIdx = 0;
        scrollOffset = 0;
        checkpointIdx = 0;
        dirtyText = true;
      }

      edge = isKeyJustPressed(KEY_RIGHT, keys.right);
      keys.right = edge.now;
      if (edge.pressed) {
        catIdx = (catIdx + 1) % CATEGORIES.length;
        filtered = getFilteredMissions(CATEGORIES[catIdx]);
        selectedIdx = 0;
        scrollOffset = 0;
        checkpointIdx = 0;
        dirtyText = true;
      }

      edge = isKeyJustPressed(KEY_UP, keys.up);
      keys.up = edge.now;
      if (edge.pressed && filtered.length > 0) {
        selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
        if (selectedIdx < scrollOffset) {
          scrollOffset = selectedIdx;
        } else if (selectedIdx >= scrollOffset + VISIBLE_ROWS) {
          scrollOffset = Math.max(0, selectedIdx - VISIBLE_ROWS + 1);
        }
        checkpointIdx = 0;
        dirtyText = true;
      }

      edge = isKeyJustPressed(KEY_DOWN, keys.down);
      keys.down = edge.now;
      if (edge.pressed && filtered.length > 0) {
        selectedIdx = (selectedIdx + 1) % filtered.length;
        if (selectedIdx < scrollOffset) {
          scrollOffset = selectedIdx;
        } else if (selectedIdx >= scrollOffset + VISIBLE_ROWS) {
          scrollOffset = selectedIdx - VISIBLE_ROWS + 1;
        }
        checkpointIdx = 0;
        dirtyText = true;
      }

      edge = isKeyJustPressed(KEY_C, keys.c);
      keys.c = edge.now;
      if (edge.pressed && filtered.length > 0) {
        cps = filtered[selectedIdx].checkpoints;
        if (cps && cps.length > 1) {
          checkpointIdx = (checkpointIdx + 1) % cps.length;
          dirtyText = true;
        }
      }

      edge = isKeyJustPressed(KEY_SPACE, keys.space);
      keys.space = edge.now;
      if (edge.pressed) {
        skipIntro = !skipIntro;
        dirtyText = true;
      }

      edge = isKeyJustPressed(KEY_ENTER, keys.enter);
      keys.enter = edge.now;
      if (edge.pressed && !isOnMission && filtered.length > 0) {
        isOpen = false;
        closeNativeMenu();
        host.queueMission({
          mission: filtered[selectedIdx],
          runBeforeMission: checkpointIdx === 0 && !skipIntro,
          checkpoint: checkpointIdx,
        });
        continue;
      }

      if (dirtyText) {
        helpText = buildMenuHelpText(
          CATEGORIES[catIdx],
          filtered,
          selectedIdx,
          scrollOffset,
          skipIntro,
          isOnMission,
          checkpointIdx
        );
        showTextBox(helpText);
        dirtyText = false;
      }
    } catch (e) {
      log("[!] Mission Selector error: " + (e instanceof Error ? e.message : e));
      isOpen = false;
      closeNativeMenu();
    }
  }
}
