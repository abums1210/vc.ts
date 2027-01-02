import {
  Button,
  Interior,
  PadId,
  PedStat,
  PedType,
  SwitchType,
  TextStyle,
  WaitState,
  WeaponType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Vec3,
  loadModels,
  releaseModels,
  runMission,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

interface BoatyardPedSpec {
  model: number;
  pos: Vec3;
  heading: number;
  weapon: number;
  ammo: number;
  stay: boolean;
}

interface GunFlashSpec {
  time: number;
  from: Vec3;
  to: Vec3;
}

const THREAT_PLAYER1 = 1;
const DAY = 1;
const NIGHT = 0;

const MISSION_MODELS = [
  HMYAP,
  squalo,
  HMYST,
  tec9,
  hammer,
  screwdriver,
  speeder,
  dinghy,
  ruger,
];

const COK3_LINES: CutsceneLine[] = [
  { time: 3599, key: 'COK3_A' },
  { time: 5985, key: 'COK3_B' },
  { time: 8050, key: 'COK3_C' },
  { time: 9520, key: 'COK3_D' },
  { time: 12144, key: 'COK3_E' },
  { time: 13827, key: 'COK3_F' },
  { time: 16253, key: 'COK3_G' },
  { time: 18599, key: 'COK3_H' },
  { time: 19835, key: 'COK3_I' },
  { time: 23576, key: 'COK3_J' },
  { time: 28644, key: 'COK3_K' },
  { time: 32972, key: 'COK3_L' },
  { time: 35549, key: 'COK3_M' },
  { time: 40624, key: 'COK3_O' },
  { time: 43796, key: 'COK3_P' },
  { time: 46018, key: 'COK3_N' },
];

const COK3_GUN_FLASHES: GunFlashSpec[] = [
  { time: 2000, from: { x: -386.581, y: -614.139, z: 17.96 }, to: { x: -386.794, y: -614.627, z: 18.155 } },
  { time: 43866, from: { x: -386.404, y: -614.265, z: 17.955 }, to: { x: -386.639, y: -614.744, z: 18.148 } },
  { time: 44500, from: { x: -386.466, y: -614.374, z: 17.876 }, to: { x: -386.739, y: -614.85, z: 18.024 } },
];

const GUARD_SPECS: BoatyardPedSpec[] = [
  { model: HMYST, pos: { x: -640.9, y: -1491.3, z: -100.0 }, heading: 270.0, weapon: WeaponType.Ruger, ammo: 500, stay: true },
  { model: HMYST, pos: { x: -636.8, y: -1480.0, z: -100.0 }, heading: 270.0, weapon: WeaponType.Ruger, ammo: 500, stay: true },
  { model: HMYST, pos: { x: -623.9, y: -1477.7, z: -100.0 }, heading: 73.5, weapon: WeaponType.Ruger, ammo: 500, stay: false },
  { model: HMYST, pos: { x: -682.8, y: -1484.8, z: -100.0 }, heading: 260.0, weapon: WeaponType.Ruger, ammo: 500, stay: false },
  { model: HMYST, pos: { x: -671.7, y: -1459.1, z: -100.0 }, heading: 160.5, weapon: WeaponType.Ruger, ammo: 500, stay: false },
  { model: HMYST, pos: { x: -573.7, y: -1522.5, z: 6.9 }, heading: 70.0, weapon: WeaponType.Ruger, ammo: 500, stay: true },
  { model: HMYST, pos: { x: -586.9, y: -1496.2, z: 7.0 }, heading: 76.0, weapon: WeaponType.Ruger, ammo: 500, stay: true },
];

const MECH_SPECS: BoatyardPedSpec[] = [
  { model: HMYAP, pos: { x: -662.0, y: -1481.7, z: 13.0 }, heading: 6.0, weapon: WeaponType.Hammer, ammo: 0, stay: false },
  { model: HMYAP, pos: { x: -661.9, y: -1479.7, z: 12.5 }, heading: 200.0, weapon: WeaponType.Screwdriver, ammo: 0, stay: false },
  { model: HMYAP, pos: { x: -662.4, y: -1481.6, z: 13.0 }, heading: 280.0, weapon: WeaponType.Hammer, ammo: 0, stay: false },
];

const REINFORCEMENT_SPECS: BoatyardPedSpec[] = [
  { model: HMYST, pos: { x: -640.6, y: -1500.3, z: -100.0 }, heading: 335.0, weapon: WeaponType.Tec9, ammo: 500, stay: true },
  { model: HMYST, pos: { x: -652.5, y: -1497.5, z: -100.0 }, heading: 245.0, weapon: WeaponType.Tec9, ammo: 500, stay: true },
  { model: HMYST, pos: { x: -632.5, y: -1476.1, z: -100.0 }, heading: 165.9, weapon: WeaponType.Tec9, ammo: 500, stay: false },
  { model: HMYST, pos: { x: -643.2, y: -1467.1, z: -100.0 }, heading: 252.0, weapon: WeaponType.Tec9, ammo: 500, stay: false },
  { model: HMYST, pos: { x: -666.5, y: -1458.0, z: -100.0 }, heading: 245.0, weapon: WeaponType.Tec9, ammo: 500, stay: false },
  { model: HMYST, pos: { x: -678.8, y: -1486.3, z: -100.0 }, heading: 252.0, weapon: WeaponType.Tec9, ammo: 500, stay: false },
];

function spawnBoatyardPed(spec: BoatyardPedSpec): Char {
  let ped: Char;

  ped = Char.Create(PedType.Gang1, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
  ped.setHeading(spec.heading);
  ped.clearThreatSearch();
  ped.setThreatSearch(THREAT_PLAYER1);
  ped.setPersonality(PedStat.ToughGuy);
  ped.giveWeapon(spec.weapon, spec.ammo);
  if (spec.stay) {
    ped.setStayInSamePlace(true);
  }
  return ped;
}

async function checkFastestBoatDead(): Promise<void> {
  if (!Car.IsDead($.fastest_boat)) {
    return;
  }
  if ($.player1.isInAngledArea3D(-643.2, -1495.3, 12.0, -679.1, -1481.3, 18.0, -19.5, false)) {
    $.sphere_cok3.remove();
    $.fastest_boat_blip.remove();
    while ($.player1.isInAngledArea3D(-643.2, -1495.3, 12.0, -679.1, -1481.3, 18.0, -19.5, false)) {
      await asyncWait(0);
    }
  }
  Text.PrintNow('COK3_7', 5000, TextStyle.Middle);
  FAIL('mission_failed');
}

function checkGuardSpottedPlayer(guard: Char): void {
  if ($.raise_the_alarm !== 0) {
    return;
  }
  if (($.player1.locateAnyMeansChar3D(guard, 20.0, 20.0, 6.0, false) && guard.hasSpottedPlayer($.player1)) || !guard.isHealthGreater(90)) {
    $.raise_the_alarm = 1;
  }
}

function updateSweepingHeading(guard: Char, heading: number, clockMs: number, offsetMs: number): number {
  let t: number;

  t = clockMs - offsetMs;
  if (t > 3000 && t < 6000 && heading !== 160.0) {
    heading -= 5.0;
    guard.setHeading(heading);
  } else if (t > 6000 && t < 9000 && heading !== 270.0) {
    heading += 5.0;
    guard.setHeading(heading);
  } else if (t > 9000 && t < 12000 && heading !== 340.0) {
    heading += 5.0;
    guard.setHeading(heading);
  } else if (t > 12000 && t < 15000 && heading !== 270.0) {
    heading -= 5.0;
    guard.setHeading(heading);
  }
  return heading;
}

function checkDeadGuards(guard: Char, guards: Char[], guardPos: Vec3[]): void {
  let i: number;

  for (i = 0; i < 5; i++) {
    if (Char.IsDead(guards[i]) && guard.locateOnFoot3D(guardPos[i].x, guardPos[i].y, guardPos[i].z, 4.0, 4.0, 4.0, false)) {
      $.raise_the_alarm = 1;
    }
  }
}

function updateAlarmedGuards(
  guards: Char[],
  reinforcements: Char[],
  boatButtonPressed: number,
  setAllGuardsObjectives: number
): number {
  let i: number;
  let playerPos: Vec3;

  if ($.raise_the_alarm !== 1) {
    return setAllGuardsObjectives;
  }

  if (setAllGuardsObjectives === 0) {
    for (i = guards.length - 1; i >= 0; i--) {
      if (!Char.IsDead(guards[i])) {
        guards[i].setObjKillPlayerOnFoot($.player1);
      }
    }
    setAllGuardsObjectives = 1;
  }

  if (TIMERA > 1000) {
    playerPos = $.player1.getCoordinates();
    for (i = guards.length - 1; i >= 0; i--) {
      if (!Char.IsDead(guards[i]) && !guards[i].isWanderPathClear(playerPos.x, playerPos.y, playerPos.z, 4.0)) {
        guards[i].followPath(playerPos.x, playerPos.y, playerPos.z, 4.0, 1);
      }
    }
    if (boatButtonPressed === 1) {
      for (i = 0; i < reinforcements.length; i++) {
        if (!Char.IsDead(reinforcements[i]) && !reinforcements[i].isWanderPathClear(playerPos.x, playerPos.y, playerPos.z, 4.0)) {
          reinforcements[i].followPath(playerPos.x, playerPos.y, playerPos.z, 4.0, 1);
        }
      }
    }
    TIMERA = 0;
  }

  return setAllGuardsObjectives;
}

function holdFastestBoatInAir(): void {
  if (!Car.IsDead($.fastest_boat)) {
    $.fastest_boat.setCoordinates(-597.6, -1507.7, 11.5);
    $.fastest_boat.setHeading(256.0);
  }
}

async function playCok3Cutscene(): Promise<void> {
  let csTime: number, lineIdx: number, flashIdx: number;
  let flash: GunFlashSpec;

  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadSpecialCharacter(1, 'CSplay');
  Streaming.LoadSpecialCharacter(2, 'CSdiaz');
  Streaming.LoadSpecialModel(CUTOBJ01, 'dshotgn');
  Streaming.LoadAllModelsNow();
  Streaming.LoadScene(-378.3, -591.9, 25.8);

  while (
    !Streaming.HasSpecialCharacterLoaded(1) ||
    !Streaming.HasSpecialCharacterLoaded(2) ||
    !Streaming.HasModelLoaded(CUTOBJ01)
  ) {
    await asyncWait(0);
  }

  Cutscene.LoadUncompressedAnim('CSplay');
  Cutscene.LoadUncompressedAnim('csdiaz');
  Cutscene.Load('cok_3');
  World.ClearArea(-378.6, -552.6, 25.5, 15.0, true);
  World.ClearArea(-379.0, -564.6, 19.8, 15.0, true);
  World.SetPedDensityMultiplier(0.0);
  Cutscene.SetOffset(-378.62, -552.676, 18.534);
  Camera.SetNearClip(0.1);

  $.cs_player = CutsceneObject.Create(SPECIAL01);
  $.cs_player.setAnim('CSplay');
  $.cs_diaz = CutsceneObject.Create(SPECIAL02);
  $.cs_diaz.setAnim('csdiaz');
  $.cs_dshotgn = CutsceneObject.Create(CUTOBJ01);
  $.cs_dshotgn.attachToBone($.cs_diaz, 24);

  World.ClearArea(-379.2, -536.4, 16.2, 0.5, true);
  $.player1.setCoordinates(-379.2, -536.4, 16.2);
  $.player1.setHeading(0.0);

  Camera.DoFade(1500, 1);
  World.SwitchRubbish(false);
  Streaming.Switch(true);
  Cutscene.Start();

  lineIdx = 0;
  flashIdx = 0;
  csTime = Cutscene.GetTime();

  while (csTime < 47040) {
    await asyncWait(0);
    csTime = Cutscene.GetTime();
    while (lineIdx < COK3_LINES.length && csTime >= COK3_LINES[lineIdx].time) {
      Text.PrintNow(COK3_LINES[lineIdx].key, 10000, TextStyle.Middle);
      lineIdx += 1;
    }
    while (flashIdx < COK3_GUN_FLASHES.length && csTime >= COK3_GUN_FLASHES[flashIdx].time) {
      flash = COK3_GUN_FLASHES[flashIdx];
      if (!Cutscene.WasSkipped()) {
        Fx.AddBigGunFlash(flash.from.x, flash.from.y, flash.from.z, flash.to.x, flash.to.y, flash.to.z);
      }
      flashIdx += 1;
    }
  }

  Camera.DoFade(1500, 0);
  Text.ClearPrints();
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }

  World.SwitchRubbish(true);
  Cutscene.Clear();
  World.SetPedDensityMultiplier(1.0);
  Streaming.UnloadSpecialCharacter(1);
  Streaming.UnloadSpecialCharacter(2);
  Streaming.MarkModelAsNoLongerNeeded(CUTOBJ01);
  Streaming.SetAreaVisible(Interior.MainMap);
  Streaming.LoadScene(-379.2, -536.4, 16.2);
  await asyncWait(500);
  Camera.DoFade(1500, 1);
}

export default async function (): Promise<void> {
  let i: number, setAllGuardsObjectives: number, boatButtonPressed: number;
  let playerSpottedByMech: number, prevWeapon: number;
  let guards: Char[], mechs: Char[], reinforcements: Char[];
  let guardPos: Vec3[];

  guards = [];
  mechs = [];
  reinforcements = [];
  guardPos = [];

  await runMission(
    {
      name: 'story/baron3.ts',
      textTable: 'BARON3',
      passedKey: 'COK_3',
      reward: 4000,
      progress: 1,
      dropoff: { x: -288.2, y: -487.5, z: 9.8, heading: 275.0 },
    },
    async () => {
      $.boat_guard3_is_looking1 = 0;
      $.boat_guard3_is_looking2 = 0;
      $.boat_guard4_is_looking1 = 0;
      $.boat_guard4_is_looking2 = 0;
      $.boat_guard5_is_looking1 = 0;
      $.boat_guard5_is_looking2 = 0;
      $.boat_guard5_chat1 = 0;
      $.boat_guard5_chat2 = 0;
      $.raise_the_alarm = 0;
      $.boat_guard1_heading = 270.0;
      $.boat_guard2_heading = 270.0;
      $.played_show_boat_cut = 0;
      setAllGuardsObjectives = 0;
      boatButtonPressed = 0;
      playerSpottedByMech = 0;

      await playCok3Cutscene();
      await loadModels(...MISSION_MODELS);
      $.boat_closed.delete();

      $.sphere_cok3 = Sphere.Create(-665.4, -1484.7, 12.8, 1.0);
      $.fastest_boat = Car.Create(squalo, -597.6, -1507.7, 5.4);
      $.fastest_boat.setHeading(250.0);
      $.fastest_boat_blip = Blip.AddForCar($.fastest_boat);
      Text.PrintNow('COK3_8', 10000, TextStyle.Middle);

      while (!$.player1.locateAnyMeansCar2D($.fastest_boat, 120.0, 120.0, false)) {
        await asyncWait(0);
        if (Car.IsDead($.fastest_boat)) {
          Text.PrintNow('COK3_7', 5000, TextStyle.Middle);
          FAIL('mission_failed');
        }
      }

      Zone.SetPedInfo('DOCKS', DAY, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20);
      Zone.SetPedInfo('DOCKS', NIGHT, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10);

      $.guard_boat1 = Car.Create(speeder, -582.4, -1493.6, 5.4);
      $.guard_boat1.setHeading(250.0);
      $.guard_boat2 = Car.Create(dinghy, -576.1, -1525.5, 5.4);
      $.guard_boat2.setHeading(250.0);

      for (i = 0; i < GUARD_SPECS.length; i++) {
        guards[i] = spawnBoatyardPed(GUARD_SPECS[i]);
        guardPos[i] = { x: GUARD_SPECS[i].pos.x, y: GUARD_SPECS[i].pos.y, z: GUARD_SPECS[i].pos.z };
      }
      for (i = 0; i < MECH_SPECS.length; i++) {
        mechs[i] = spawnBoatyardPed(MECH_SPECS[i]);
      }
      Game.SetCharsChatting(mechs[2], mechs[1], 999999);

      TIMERB = 0;
      TIMERA = 0;

      while (true) {
        await asyncWait(0);
        if (!Car.IsDead($.fastest_boat) && $.player1.isInCar($.fastest_boat)) {
          break;
        }
        await checkFastestBoatDead();

        if (boatButtonPressed === 0) {
          holdFastestBoatInAir();

          if ($.played_show_boat_cut === 0 && !Car.IsDead($.fastest_boat) && $.player1.locateAnyMeansCar3D($.fastest_boat, 40.0, 40.0, 20.0, false)) {
            $.player1.setControl(false);
            Hud.SwitchWidescreen(true);
            Text.PrintNow('COK3_5', 6000, TextStyle.Middle);
            Camera.SetFixedPosition(-598.588, -1496.503, 16.717, 0.0, 0.0, 0.0);
            Camera.PointAtPoint(-598.493, -1497.474, 16.496, SwitchType.JumpCut);
            TIMERB = 0;
            while (TIMERB <= 500) {
              await asyncWait(0);
              holdFastestBoatInAir();
            }
            while (TIMERB <= 4000) {
              await asyncWait(0);
              holdFastestBoatInAir();
              if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross)) {
                while (Pad.IsButtonPressed(PadId.Pad1, Button.Cross) && TIMERB <= 3500) {
                  await asyncWait(0);
                  holdFastestBoatInAir();
                }
                break;
              }
            }
            $.player1.setControl(true);
            Hud.SwitchWidescreen(false);
            Camera.SetBehindPlayer();
            Camera.RestoreJumpcut();
            $.played_show_boat_cut = 1;
          }

          if ($.player1.locateOnFoot3D(-665.4, -1484.7, 12.8, 0.5, 0.5, 1.5, false)) {
            $.player1.setControl(false);
            Hud.SwitchWidescreen(true);
            $.player1.setHeading(150.0);
            prevWeapon = $.player1.getCurrentWeapon();
            $.player1.setCurrentWeapon(WeaponType.Unarmed);
            $.scplayer.setWaitState(WaitState.UseAtm, 1000);
            TIMERB = 0;
            while (TIMERB <= 1000) {
              await asyncWait(0);
              holdFastestBoatInAir();
            }
            $.scplayer.clearWaitState();
            $.player1.setCurrentWeapon(prevWeapon);
            Camera.SetFixedPosition(-600.685, -1498.843, 25.889, 0.0, 0.0, 0.0);
            Camera.PointAtPoint(-600.498, -1499.38, 25.066, SwitchType.JumpCut);
            $.sphere_cok3.remove();
            while (TIMERB <= 2500) {
              await asyncWait(0);
              holdFastestBoatInAir();
            }
            await asyncWait(4000);
            $.player1.setCoordinates(-665.4, -1484.7, 12.8);
            $.player1.setHeading(150.0);
            $.player1.setControl(true);
            Hud.SwitchWidescreen(false);
            Camera.RestoreJumpcut();
            Text.PrintNow('COK3_9', 8000, TextStyle.Middle);

            for (i = 0; i < REINFORCEMENT_SPECS.length; i++) {
              reinforcements[i] = spawnBoatyardPed(REINFORCEMENT_SPECS[i]);
            }
            $.boat_guard8 = reinforcements[0];
            $.boat_guard9 = reinforcements[1];
            $.boat_guard10 = reinforcements[2];
            $.boat_guard11 = reinforcements[3];
            $.boat_guard12 = reinforcements[4];
            $.boat_guard13 = reinforcements[5];
            $.raise_the_alarm = 1;
            boatButtonPressed = 1;
          }
        }

        for (i = 0; i < mechs.length; i++) {
          if (!Char.IsDead(mechs[i])) {
            if (($.player1.locateAnyMeansChar3D(mechs[i], 20.0, 20.0, 6.0, false) && mechs[i].hasSpottedPlayer($.player1)) || !mechs[i].isHealthGreater(90)) {
              mechs[i].setObjKillPlayerOnFoot($.player1);
              playerSpottedByMech = 1;
            }
          }
        }
        if (playerSpottedByMech === 1) {
          for (i = 0; i < mechs.length; i++) {
            if (!Char.IsDead(mechs[i])) {
              mechs[i].setObjKillPlayerOnFoot($.player1);
            }
          }
          playerSpottedByMech = 2;
        }

        if (!Char.IsDead(guards[0])) {
          if ($.raise_the_alarm === 0) {
            checkGuardSpottedPlayer(guards[0]);
            $.boat_guard1_heading = updateSweepingHeading(guards[0], $.boat_guard1_heading, TIMERB, 0);
            if (TIMERB > 15000) {
              TIMERB = 0;
            }
          }
          guardPos[0] = guards[0].getCoordinates();
          checkDeadGuards(guards[0], guards, guardPos);
        }

        if (!Char.IsDead(guards[1])) {
          if ($.raise_the_alarm === 0) {
            checkGuardSpottedPlayer(guards[1]);
            $.boat_guard2_heading = updateSweepingHeading(guards[1], $.boat_guard2_heading, TIMERA, 1000);
            if (TIMERA > 16000) {
              TIMERA = 0;
            }
          }
          guardPos[1] = guards[1].getCoordinates();
          checkDeadGuards(guards[1], guards, guardPos);
        }

        if (!Char.IsDead(guards[2])) {
          if ($.raise_the_alarm === 0) {
            checkGuardSpottedPlayer(guards[2]);
            if (guards[2].locateOnFoot3D(-623.9, -1477.7, 12.0, 1.0, 1.0, 4.0, false)) {
              if ($.boat_guard3_is_looking1 === 0) {
                guards[2].setWaitState(WaitState.CrossRoadLook, 5000);
                $.boat_guard3_timer = 0;
                $.boat_guard3_is_looking1 = 1;
              }
              if ($.boat_guard3_is_looking1 === 1) {
                $.boat_guard3_timer += 1;
                if ($.boat_guard3_timer > 90) {
                  guards[2].setObjGotoCoordOnFoot(-671.7, -1459.1);
                  guards[2].setUsePednodeSeek(false);
                  $.boat_guard3_is_looking2 = 0;
                }
              }
            }
            if (guards[2].locateOnFoot3D(-671.7, -1459.1, 12.0, 1.0, 1.0, 4.0, false)) {
              if ($.boat_guard3_is_looking2 === 0) {
                guards[2].setWaitState(WaitState.CrossRoadLook, 5000);
                $.boat_guard3_timer = 0;
                $.boat_guard3_is_looking2 = 1;
              }
              if ($.boat_guard3_is_looking2 === 1) {
                $.boat_guard3_timer += 1;
                if ($.boat_guard3_timer > 90) {
                  guards[2].setObjGotoCoordOnFoot(-623.9, -1477.7);
                  guards[2].setUsePednodeSeek(false);
                  $.boat_guard3_is_looking1 = 0;
                }
              }
            }
          }
          guardPos[2] = guards[2].getCoordinates();
          checkDeadGuards(guards[2], guards, guardPos);
        }

        if (!Char.IsDead(guards[3])) {
          if ($.raise_the_alarm === 0) {
            checkGuardSpottedPlayer(guards[3]);
            if (guards[3].locateOnFoot3D(-682.8, -1484.8, 14.5, 1.0, 1.0, 4.0, false)) {
              if ($.boat_guard4_is_looking1 === 0) {
                guards[3].setWaitState(WaitState.CrossRoadLook, 5000);
                $.boat_guard4_timer = 0;
                $.boat_guard4_is_looking1 = 1;
              }
              if ($.boat_guard4_is_looking1 === 1) {
                $.boat_guard4_timer += 1;
                if ($.boat_guard4_timer > 90) {
                  guards[3].setObjGotoCoordOnFoot(-638.9, -1500.9);
                  guards[3].setUsePednodeSeek(false);
                  $.boat_guard4_is_looking2 = 0;
                }
              }
            }
            if (guards[3].locateOnFoot3D(-638.9, -1500.9, 12.0, 1.0, 1.0, 4.0, false)) {
              if ($.boat_guard4_is_looking2 === 0) {
                guards[3].setWaitState(WaitState.CrossRoadLook, 5000);
                $.boat_guard4_timer = 0;
                $.boat_guard4_is_looking2 = 1;
              }
              if ($.boat_guard4_is_looking2 === 1) {
                $.boat_guard4_timer += 1;
                if ($.boat_guard4_timer > 90) {
                  guards[3].setObjGotoCoordOnFoot(-682.8, -1484.8);
                  guards[3].setUsePednodeSeek(false);
                  $.boat_guard4_is_looking1 = 0;
                }
              }
            }
          }
          guardPos[3] = guards[3].getCoordinates();
          checkDeadGuards(guards[3], guards, guardPos);
        }

        if (!Char.IsDead(guards[4])) {
          if ($.raise_the_alarm === 0) {
            checkGuardSpottedPlayer(guards[4]);
            if (guards[4].locateOnFoot3D(-671.7, -1459.1, 12.0, 1.0, 1.0, 4.0, false)) {
              if ($.boat_guard5_is_looking1 === 0) {
                guards[4].setWaitState(WaitState.CrossRoadLook, 5000);
                $.boat_guard5_timer = 0;
                $.boat_guard5_chat1 = 0;
                $.boat_guard5_is_looking1 = 1;
              }
              if ($.boat_guard5_is_looking1 === 1) {
                $.boat_guard5_timer += 1;
                if ($.boat_guard5_timer > 90) {
                  guards[4].setObjGotoCoordOnFoot(-682.8, -1484.8);
                  guards[4].setUsePednodeSeek(false);
                  $.boat_guard5_is_looking2 = 0;
                }
              }
              if (!Char.IsDead(guards[3]) && guards[3].locateOnFoot3D(-671.7, -1459.1, 12.0, 1.0, 1.0, 4.0, false) && $.boat_guard5_chat1 === 0) {
                guards[3].setWaitState(WaitState.CrossRoadLook, 0);
                guards[3].setObjNoObj();
                guards[4].setWaitState(WaitState.CrossRoadLook, 0);
                guards[4].setObjNoObj();
                Game.SetCharsChatting(guards[4], guards[3], 10000);
                $.boat_guard5_chat1 = 1;
              }
            }
            if (guards[4].locateOnFoot3D(-682.8, -1484.8, 12.0, 1.0, 1.0, 4.0, false)) {
              if ($.boat_guard5_is_looking2 === 0) {
                guards[4].setWaitState(WaitState.CrossRoadLook, 5000);
                $.boat_guard5_timer = 0;
                $.boat_guard5_chat2 = 0;
                $.boat_guard5_is_looking2 = 1;
              }
              if ($.boat_guard5_is_looking2 === 1) {
                $.boat_guard5_timer += 1;
                if ($.boat_guard5_timer > 90) {
                  guards[4].setObjGotoCoordOnFoot(-671.7, -1459.1);
                  guards[4].setUsePednodeSeek(false);
                  $.boat_guard5_is_looking1 = 0;
                }
              }
              if (!Char.IsDead(guards[2]) && guards[2].locateOnFoot3D(-682.8, -1484.8, 12.0, 1.0, 1.0, 4.0, false) && $.boat_guard5_chat2 === 0) {
                guards[2].setWaitState(WaitState.CrossRoadLook, 0);
                guards[4].setWaitState(WaitState.CrossRoadLook, 0);
                guards[4].setObjNoObj();
                guards[2].setObjNoObj();
                Game.SetCharsChatting(guards[4], guards[2], 10000);
                $.boat_guard5_chat2 = 1;
              }
            }
          }
          guardPos[4] = guards[4].getCoordinates();
          checkDeadGuards(guards[4], guards, guardPos);
        }

        if (!Char.IsDead(guards[5]) && $.raise_the_alarm === 0) {
          checkGuardSpottedPlayer(guards[5]);
          if (guards[5].locateOnFoot3D(-573.7, -1522.5, 7.0, 1.0, 1.0, 4.0, false)) {
            guards[5].setObjGotoCoordOnFoot(-598.6, -1513.0);
            guards[5].setUsePednodeSeek(false);
          }
          if (guards[5].locateOnFoot3D(-598.6, -1513.0, 7.0, 1.0, 1.0, 4.0, false)) {
            guards[5].setObjGotoCoordOnFoot(-573.7, -1522.5);
            guards[5].setUsePednodeSeek(false);
          }
        }

        if (!Char.IsDead(guards[6]) && $.raise_the_alarm === 0) {
          checkGuardSpottedPlayer(guards[6]);
          if (guards[6].locateOnFoot3D(-586.9, -1496.2, 7.0, 1.0, 1.0, 4.0, false)) {
            guards[6].setObjGotoCoordOnFoot(-569.0, -1503.1);
            guards[6].setUsePednodeSeek(false);
          }
          if (guards[6].locateOnFoot3D(-569.0, -1503.1, 7.0, 1.0, 1.0, 4.0, false)) {
            guards[6].setObjGotoCoordOnFoot(-586.9, -1496.2);
            guards[6].setUsePednodeSeek(false);
          }
        }

        setAllGuardsObjectives = updateAlarmedGuards(guards, reinforcements, boatButtonPressed, setAllGuardsObjectives);
        await checkFastestBoatDead();
      }

      $.fastest_boat_blip.remove();
      $.fastest_boat_blip = Blip.AddForCoord(-378.5, -660.0, 5.6);
      Text.PrintNow('COK3_6', 5000, TextStyle.Middle);
      $.player1.alterWantedLevelNoDrop(3);

      while (!$.player1.locateAnyMeans3D(-378.5, -660.0, 5.0, 20.0, 30.0, 6.0, true) || !$.player1.isInCar($.fastest_boat)) {
        await asyncWait(0);
        await checkFastestBoatDead();
        setAllGuardsObjectives = updateAlarmedGuards(guards, reinforcements, boatButtonPressed, setAllGuardsObjectives);
      }

      if (!Car.IsDead($.fastest_boat)) {
        $.fastest_boat.stop();
        $.fastest_boat.setCruiseSpeed(0.0);
      }

      Camera.DoFade(1000, 0);
      await asyncWait(1000);
      $.player1.setControl(false);
      Hud.SwitchWidescreen(true);
      World.ClearArea(-366.1, -655.2, 6.9, 1.0, true);

      if (!Car.IsDead($.fastest_boat)) {
        $.fastest_boat.setCoordinates(-393.8, -660.4, 5.6);
        $.fastest_boat.setHeading(270.0);
        $.fastest_boat.goto(-378.5, -660.0, 5.6);
        $.fastest_boat.setCruiseSpeed(8.0);
      }

      await asyncWait(0);
      Camera.SetFixedPosition(-365.183, -654.17, 8.057, 0.0, 0.0, 0.0);
      Camera.PointAtPoint(-366.024, -654.71, 8.009, SwitchType.JumpCut);
      Camera.DoFade(1500, 1);

      TIMERB = 0;
      while (TIMERB <= 3500) {
        await asyncWait(0);
        if (!Car.IsDead($.fastest_boat) && $.fastest_boat.locate3D(-378.5, -660.0, 5.6, 2.0, 2.0, 4.0, false)) {
          $.fastest_boat.stop();
          $.fastest_boat.setCruiseSpeed(0.0);
        }
      }

      Camera.DoFade(1000, 0);
      await asyncWait(1000);
      World.ClearArea(-372.7, -656.7, 6.9, 1.0, true);
      if (!Car.IsDead($.fastest_boat)) {
        if ($.player1.isInCar($.fastest_boat)) {
          $.player1.warpFromCarToCoord(-372.7, -656.7, 6.9);
        } else {
          $.player1.setCoordinates(-372.7, -656.7, 6.9);
        }
        $.fastest_boat.setCoordinates(-378.5, -660.0, 5.6);
        $.fastest_boat.setHeading(270.0);
      }
      $.player1.setHeading(90.0);
      Camera.RestoreJumpcut();
      Camera.SetBehindPlayer();
      await asyncWait(500);
      Camera.DoFade(1000, 1);
      $.player1.setControl(true);
      Hud.SwitchWidescreen(false);

      $.flag_baron_mission3_passed = 1;
    },
    () => {
      $.timer_mobile_start = Clock.GetGameTimer();
      releaseModels(...MISSION_MODELS);
      if (!Car.IsDead($.fastest_boat)) {
        $.fastest_boat.markAsNoLongerNeeded();
      }
      $.boat_closed = ScriptObject.CreateNoOffset(b_hse_doors, -640.012, -1485.941, 15.457);
      $.boat_closed.dontRemove();
      $.sphere_cok3.remove();
      Zone.SetPedInfo('DOCKS', DAY, 13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20);
      Zone.SetPedInfo('DOCKS', NIGHT, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10);
      $.fastest_boat_blip.remove();
      Audio.ClearMissionAudio(1);
      Audio.ClearMissionAudio(2);
    }
  );
}
