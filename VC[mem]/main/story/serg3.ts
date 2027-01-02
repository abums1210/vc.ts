import {
  Button,
  CameraMode,
  CarLock,
  CounterDisplay,
  ExplosionType,
  Fade,
  Interior,
  MissionAudioSlot,
  PadId,
  ParticleObject,
  PedType,
  ScriptSound,
  SwitchType,
  TempAction,
  TextStyle,
  TimerDirection,
  WaitState,
  WeaponType,
  WeatherType,
} from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  type Transform,
  type Vec3,
  clearArea,
  loadModels,
  releaseModels,
  runCutscene,
  setFixedCamera,
  spawnVehicle,
  vec3,
} from '../../core/index.mts';
import { $, FAIL } from '../../utils';

const SERG3_DROPOFF: Transform = { x: 252.7968, y: -230.9387, z: 9.8638, heading: 333.9001 };
const SERG3_MODELS = [dynamite, TOPFUN, WMYCW, HAMMER, rcgoblin, barrel2, GDa, colt45];

const TEX3_LINES: CutsceneLine[] = [
  { time: 1378, key: 'TEX3_A' },
  { time: 6014, key: 'TEX3_B' },
  { time: 7125, key: 'TEX3_C' },
  { time: 11052, key: 'TEX3_D' },
  { time: 15314, key: 'TEX3_E' },
  { time: 17674, key: 'TEX3_F' },
  { time: 20508, key: 'TEX3_G' },
  { time: 22010, key: 'TEX3_H' },
  { time: 24331, key: 'TEX3_I' },
  { time: 30049, key: 'TEX3_J' },
  { time: 33978, key: 'TEX3_K' },
  { time: 37030, key: 'TEX3_L' },
];

interface BombTargetSpec {
  barrelPos: Vec3;
  targetPos: Vec3;
  plantedPos: Vec3;
}

const BOMB_TARGETS: readonly BombTargetSpec[] = [
  { barrelPos: vec3(97.574, -381.658, 7.9721), targetPos: vec3(97.574, -381.658, 7.6407), plantedPos: vec3(97.574, -381.658, 9.2721) },
  { barrelPos: vec3(156.5491, -348.0284, 16.8517), targetPos: vec3(156.5491, -348.0284, 16.8517), plantedPos: vec3(156.5491, -348.0284, 18.1517) },
  { barrelPos: vec3(88.1474, -361.8685, 26.076), targetPos: vec3(88.1474, -361.8685, 26.076), plantedPos: vec3(88.1474, -361.8685, 27.376) },
  { barrelPos: vec3(140.0079, -383.1253, 35.3172), targetPos: vec3(140.0079, -383.1253, 35.3172), plantedPos: vec3(140.0079, -383.1253, 36.6172) },
];

const BOMB_SPAWNS: readonly Vec3[] = [
  vec3(229.8516, -347.11, 10.0998),
  vec3(229.8516, -344.0284, 10.1517),
  vec3(229.8516, -341.11006, 10.56018),
  vec3(229.8516, -338.11, 10.464787),
];

interface BombSlot {
  obj: ScriptObject;
  blip?: Blip;
  state: number;
  currentPos: Vec3;
}

interface TargetSlot {
  spec: BombTargetSpec;
  barrel: ScriptObject;
  blip?: Blip;
  hit: boolean;
}

interface WorkerSpec {
  model: number;
  pos: Transform;
  weapon: WeaponType;
  ammo: number;
  initialWait?: WaitState;
  initialWaitMs?: number;
  loopWait?: WaitState;
  aggroRadius: number;
  aggroZ: number;
  accuracy?: number;
  shutUp?: boolean;
  audioKey?: string;
}

interface WorkerState {
  spec: WorkerSpec;
  char: Char;
  attacked: boolean;
  audioPlayed: boolean;
}

const SITE_WORKERS: readonly WorkerSpec[] = [
  { model: WMYCW, pos: { x: 121.4188, y: -371.5533, z: 7.6307, heading: 189.9082 }, weapon: WeaponType.Hammer, ammo: 1, loopWait: WaitState.LookAbout, aggroRadius: 7.0, aggroZ: 6.0, audioKey: 'TEX3_2' },
  { model: WMYCW, pos: { x: 160.0738, y: -375.754, z: 7.6307, heading: 268.8645 }, weapon: WeaponType.Hammer, ammo: 1, loopWait: WaitState.UseAtm, aggroRadius: 12.0, aggroZ: 6.0 },
  { model: WMYCW, pos: { x: 116.1989, y: -348.1792, z: 16.8494, heading: 288.6831 }, weapon: WeaponType.Hammer, ammo: 1, aggroRadius: 10.0, aggroZ: 3.0, audioKey: 'TEX3_1' },
  { model: WMYCW, pos: { x: 117.5286, y: -348.1254, z: 16.8494, heading: 110.9578 }, weapon: WeaponType.Hammer, ammo: 1, aggroRadius: 10.0, aggroZ: 3.0 },
  { model: WMYCW, pos: { x: 160.1008, y: -356.3203, z: 16.8517, heading: 277.8673 }, weapon: WeaponType.Hammer, ammo: 1, initialWait: WaitState.UseAtm, initialWaitMs: 300000, loopWait: WaitState.UseAtm, aggroRadius: 7.0, aggroZ: 5.0 },
  { model: WMYCW, pos: { x: 160.3129, y: -375.7929, z: 16.8517, heading: 261.674 }, weapon: WeaponType.Hammer, ammo: 1, initialWait: WaitState.UseAtm, initialWaitMs: 300000, loopWait: WaitState.UseAtm, aggroRadius: 15.0, aggroZ: 4.0 },
  { model: WMYCW, pos: { x: 81.4138, y: -356.4398, z: 26.076, heading: 87.3059 }, weapon: WeaponType.Hammer, ammo: 1, initialWait: WaitState.UseAtm, initialWaitMs: 300000, loopWait: WaitState.UseAtm, aggroRadius: 15.0, aggroZ: 3.0, audioKey: 'TEX3_3' },
  { model: WMYCW, pos: { x: 81.5607, y: -354.9395, z: 26.076, heading: 176.8125 }, weapon: WeaponType.Hammer, ammo: 1, initialWait: WaitState.PlayAnimChat, initialWaitMs: 800000, aggroRadius: 15.0, aggroZ: 6.0 },
  { model: GDa, pos: { x: 121.0359, y: -379.109, z: 26.0805, heading: 15.4943 }, weapon: WeaponType.Pistol, ammo: 300000, loopWait: WaitState.LookAbout, aggroRadius: 18.0, aggroZ: 3.0, shutUp: true, audioKey: 'TEX3_8' },
  { model: WMYCW, pos: { x: 112.2413, y: -356.3021, z: 35.3172, heading: 278.5729 }, weapon: WeaponType.Hammer, ammo: 1, loopWait: WaitState.UseAtm, aggroRadius: 15.0, aggroZ: 6.0 },
  { model: WMYCW, pos: { x: 98.2973, y: -376.011, z: 35.3172, heading: 76.4463 }, weapon: WeaponType.Hammer, ammo: 1, loopWait: WaitState.UseAtm, aggroRadius: 15.0, aggroZ: 4.0 },
  { model: WMYCW, pos: { x: 160.5181, y: -356.3491, z: 35.3172, heading: 278.5729 }, weapon: WeaponType.Hammer, ammo: 1, loopWait: WaitState.UseAtm, aggroRadius: 15.0, aggroZ: 6.0 },
  { model: WMYCW, pos: { x: 129.3469, y: -366.2533, z: 35.3172, heading: 84.4686 }, weapon: WeaponType.Hammer, ammo: 1, loopWait: WaitState.UseAtm, aggroRadius: 10.0, aggroZ: 4.0, audioKey: 'TEX3_4' },
  { model: GDa, pos: { x: 120.1059, y: -346.0308, z: 35.3104, heading: 185.866 }, weapon: WeaponType.Pistol, ammo: 300000, aggroRadius: 18.0, aggroZ: 3.0, accuracy: 80, shutUp: true },
  { model: GDa, pos: { x: 123.3658, y: -380.2271, z: 35.3172, heading: 358.9169 }, weapon: WeaponType.Pistol, ammo: 300000, aggroRadius: 18.0, aggroZ: 3.0, shutUp: true, audioKey: 'TEX3_6' },
  { model: GDa, pos: { x: 104.143, y: -346.1777, z: 26.268, heading: 185.866 }, weapon: WeaponType.Pistol, ammo: 300000, aggroRadius: 18.0, aggroZ: 3.0, shutUp: true },
];

interface IntroShot {
  pos: Vec3;
  lookAt: Vec3;
  key: string;
  altKey?: string;
  clearRadius?: number;
  minSkipMs?: number;
  keepWorkerWait?: number[];
}

const DEMO_INTRO_SHOTS: readonly IntroShot[] = [
  { pos: vec3(275.698853, -255.776352, 35.368149), lookAt: vec3(274.904907, -256.375183, 35.47337), key: 'TEX3_1', clearRadius: 15.0, minSkipMs: 1000 },
  { pos: vec3(221.931839, -347.825348, 14.86874), lookAt: vec3(222.58165, -347.262512, 14.35743), key: 'TEX3_2' },
  { pos: vec3(229.985306, -348.742728, 11.148973), lookAt: vec3(229.951279, -347.861328, 10.677962), key: 'TEX3_30' },
  { pos: vec3(94.208, -381.946, 8.67), lookAt: vec3(95.284414, -381.862, 8.660458), key: 'TEX3_4', altKey: 'TEX3_39', clearRadius: 10.0 },
  { pos: vec3(153.356705, -365.005096, 17.809898), lookAt: vec3(153.537766, -364.021729, 17.823509), key: 'TEX3_5', keepWorkerWait: [4, 5] },
  { pos: vec3(93.859215, -360.954346, 27.00828), lookAt: vec3(92.861099, -361.013611, 26.992144), key: 'TEX3_6', keepWorkerWait: [6] },
  { pos: vec3(120.76696, -377.225586, 35.945694), lookAt: vec3(121.699638, -377.580963, 36.007435), key: 'TEX3_7' },
  { pos: vec3(117.722252, -388.83728, 10.207084), lookAt: vec3(117.743431, -387.838593, 10.258373), key: 'TEX3_27' },
];

const HELI_HELP_KEYS: readonly string[] = [
  'TEX3_22',
  'TEX3_23',
  'TEX3_25',
  'TEX3_24',
  'TEX3_26',
  'TEX3_32',
  'TEX3_28',
  'TEX3_29',
  'TEX3_33',
  'TEX3_34',
  'TEX3_35',
  'TEX3_36',
];

const REMAINING_KEYS = ['TEX3_12', 'TEX3_13', 'TEX3_14'] as const;

let workers: WorkerState[] = [];
let bombSlots: BombSlot[] = [];
let targetSlots: TargetSlot[] = [];
let activeAudioWorker = -1;
let audioStage = 0;

async function playAveryLimoArrival(): Promise<void> {
  let pos: Vec3;

  clearArea(vec3(299.0, -205.0, 10.5), 5.0);
  clearArea(vec3(305.0, -219.5, 10.5), 10.0);
  $.player1.setCoordinates(299.0, -205.0, 10.5);
  $.player1.setHeading(230.0);
  setFixedCamera(vec3(297.0, -204.7, 13.0), vec3(318.5, -219.23, 22.4));
  Streaming.LoadScene(270.0, -218.0, 13.4);
  await loadModels(stretch);

  clearArea(vec3(306.9, -241.65, 12.3), 15.0);
  $.scripted_cut_limo = spawnVehicle(stretch, { x: 306.9, y: -241.65, z: 12.3, heading: 0.0 });
  $.scripted_cut_limo.changeColor(0, 0);

  Camera.DoFade(1500, Fade.In);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  if (!Car.IsDead($.scripted_cut_limo)) {
    $.scripted_cut_limo.setForwardSpeed(15.0);
    $.scripted_cut_limo.setTempAction(TempAction.GoForward, 8000);
  }
  TIMERA = 0;
  while (TIMERA < 1000) {
    await asyncWait(0);
  }
  if (!Car.IsDead($.scripted_cut_limo)) {
    Camera.PointAtCar($.scripted_cut_limo, CameraMode.Fixed, SwitchType.Interpolation);
  }
  TIMERA = 0;
  while (TIMERA < 3000) {
    await asyncWait(0);
  }
  if (!Car.IsDead($.scripted_cut_limo)) {
    pos = $.scripted_cut_limo.getCoordinates();
    $.vect_x = pos.x;
    $.vect_y = pos.y;
    $.vect_z = pos.z;
    $.scplayer.setObjGotoCoordOnFoot($.vect_x, $.vect_y);
  }
  Camera.DoFade(1500, Fade.Out);
  while (Camera.GetFadingStatus()) {
    await asyncWait(0);
  }
  $.scripted_cut_limo.delete();
  releaseModels(stretch);
  Camera.Restore();
  $.scplayer.setObjNoObj();
  $.scplayer.setIdle();
  TIMERA = 0;
}

function showTargetBlipsRemoveBombBlips(): void {
  let i: number;
  let target: TargetSlot;
  let bomb: BombSlot;

  for (i = 0; i < targetSlots.length; i++) {
    target = targetSlots[i];
    if (!target.hit) {
      target.blip = Blip.AddForCoord(target.spec.targetPos.x, target.spec.targetPos.y, target.spec.targetPos.z);
    }
  }
  for (i = 0; i < bombSlots.length; i++) {
    bomb = bombSlots[i];
    bomb.blip?.remove();
    bomb.blip = undefined;
  }
  Text.PrintNow('TEX3_10', 2000, TextStyle.BottomRight);
}

function showBombBlipsRemoveTargetBlips(): void {
  let i: number;
  let bomb: BombSlot;
  let target: TargetSlot;

  for (i = 0; i < bombSlots.length; i++) {
    bomb = bombSlots[i];
    if (bomb.state !== 3) {
      bomb.blip = Blip.AddForObject(bomb.obj);
    }
  }
  for (i = 0; i < targetSlots.length; i++) {
    target = targetSlots[i];
    target.blip?.remove();
    target.blip = undefined;
  }
}

function checkBombHitTarget(bomb: BombSlot): void {
  let i: number;
  let target: TargetSlot;

  if (bomb.state !== 0) {
    return;
  }

  for (i = 0; i < targetSlots.length; i++) {
    target = targetSlots[i];
    if (
      !target.hit &&
      bomb.obj.locate3D(target.spec.targetPos.x, target.spec.targetPos.y, target.spec.targetPos.z, 3.5, 3.5, 2.0, false)
    ) {
      Sound.AddOneOffSound(
        target.spec.targetPos.x,
        target.spec.targetPos.y,
        target.spec.targetPos.z,
        ScriptSound.SoundImranArmBomb
      );
      bomb.state = 3;
      target.hit = true;
      bomb.obj.setCoordinates(target.spec.plantedPos.x, target.spec.plantedPos.y, target.spec.plantedPos.z);
      bomb.obj.setCollision(false);
      bomb.obj.setDynamic(false);
      break;
    }
  }

  if (bomb.state !== 3) {
    Text.PrintNow('TEX3_8', 3000, TextStyle.BottomRight);
  }
}

function otherBombsGroundedOrPlanted(activeIndex: number): boolean {
  let i: number;
  let state: number;

  for (i = 0; i < bombSlots.length; i++) {
    if (i === activeIndex) {
      continue;
    }
    state = bombSlots[i].state;
    if (state !== 0 && state !== 3) {
      return false;
    }
  }
  return true;
}

function updateBombs(): void {
  let i: number;
  let bomb: BombSlot;
  let goblinPos: Vec3;
  let groundZ: number;

  if (!Car.IsDead($.rc_goblin_s3) && $.player1.isInRemoteMode()) {
    for (i = 0; i < bombSlots.length; i++) {
      bombSlots[i].currentPos = bombSlots[i].obj.getCoordinates();
    }
  }

  for (i = 0; i < bombSlots.length; i++) {
    bomb = bombSlots[i];
    if (bomb.state === 2 && bomb.obj.hasCollidedWithAnything()) {
      bomb.obj.setDynamic(false);
      bomb.obj.setCollision(false);
      bomb.obj.setRecordsCollisions(false);
      bomb.state = 0;
      checkBombHitTarget(bomb);
      showBombBlipsRemoveTargetBlips();
    }
  }

  if (Car.IsDead($.rc_goblin_s3) || !$.player1.isInRemoteMode()) {
    return;
  }

  for (i = 0; i < bombSlots.length; i++) {
    bomb = bombSlots[i];
    if (
      otherBombsGroundedOrPlanted(i) &&
      bomb.state < 2 &&
      (bomb.obj.locate3D(bomb.currentPos.x, bomb.currentPos.y, bomb.currentPos.z, 0.7, 0.7, 0.7, false) &&
        $.rc_goblin_s3.locate3D(bomb.currentPos.x, bomb.currentPos.y, bomb.currentPos.z, 0.7, 0.7, 0.7, false) ||
        bomb.state === 1)
    ) {
      goblinPos = $.rc_goblin_s3.getCoordinates();
      bomb.obj.placeRelativeToCar($.rc_goblin_s3, 0.0, 0.0, -0.4);
      if ($.start_timer_on_first_hit === 0) {
        $.start_timer_on_first_hit = 1;
        $.timer_s3 = 420000;
      }
      bomb.obj.setCollision(false);
      bomb.obj.setDynamic(false);
      groundZ = World.GetGroundZFor3DCoord(goblinPos.x, goblinPos.y, goblinPos.z);
      if (bomb.state === 0) {
        showTargetBlipsRemoveBombBlips();
      }
      bomb.state = 1;
      if (goblinPos.z - groundZ > 1.2 && Pad.IsInCarFireButtonPressed()) {
        bomb.state = 2;
        bomb.obj.setDynamic(true);
        bomb.obj.setCollision(true);
        bomb.obj.setRecordsCollisions(true);
        bomb.obj.sortOutCollisionWithCar($.rc_goblin_s3);
        bomb.obj.setVelocity(0.0, 0.0, -1.0);
      }
    }
  }
}

function spawnSiteWorkers(): void {
  let i: number;
  let spec: WorkerSpec;
  let char: Char;

  workers = [];
  for (i = 0; i < SITE_WORKERS.length; i++) {
    spec = SITE_WORKERS[i];
    char = Char.Create(PedType.CivMale, spec.model, spec.pos.x, spec.pos.y, spec.pos.z);
    char.giveWeapon(spec.weapon, spec.ammo);
    char.setHeading(spec.pos.heading);
    char.setRunning(true);
    if (spec.accuracy !== undefined) {
      char.setAccuracy(spec.accuracy);
    }
    if (spec.shutUp) {
      char.shutUp(true);
    }
    if (spec.initialWait !== undefined && spec.initialWaitMs !== undefined) {
      char.setWaitState(spec.initialWait, spec.initialWaitMs);
    }
    workers.push({ spec, char, attacked: false, audioPlayed: false });
  }
  Game.SetCharsChatting(workers[3].char, workers[2].char, 800000);
}

async function runVanSetupAndIntro(): Promise<void> {
  let i: number;
  let spec: BombTargetSpec;
  let barrel: ScriptObject;
  let obj: ScriptObject;
  let shot: IntroShot;
  let key: string;
  let j: number;
  let skipped = false;

  Game.SetEveryoneIgnorePlayer($.player1, true);

  targetSlots = [];
  for (i = 0; i < BOMB_TARGETS.length; i++) {
    spec = BOMB_TARGETS[i];
    barrel = ScriptObject.Create(barrel2, spec.barrelPos.x, spec.barrelPos.y, spec.barrelPos.z);
    barrel.freezePosition(true);
    targetSlots.push({ spec, barrel, hit: false });
  }

  spawnSiteWorkers();

  $.vanblip_s3.remove();
  Game.SetPoliceIgnorePlayer($.player1, true);
  $.wanted_level_s3 = $.player1.storeWantedLevel();
  $.player1.clearWantedLevel();
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);

  Rc.GiveModelToPlayer(
    $.player1,
    $.rc_goblinx_s3,
    $.rc_gobliny_s3,
    $.rc_goblinz_s3,
    $.rc_goblinheading_s3,
    rcgoblin
  );
  $.rc_goblin_s3 = Rc.GetCar($.player1);
  $.rc_goblin_s3.setHealth(1400);

  bombSlots = [];
  for (i = 0; i < BOMB_SPAWNS.length; i++) {
    obj = ScriptObject.Create(dynamite, BOMB_SPAWNS[i].x, BOMB_SPAWNS[i].y, BOMB_SPAWNS[i].z);
    obj.setCollision(true);
    obj.setDynamic(true);
    bombSlots.push({
      obj,
      blip: Blip.AddForObject(obj),
      state: 0,
      currentPos: vec3(BOMB_SPAWNS[i].x, BOMB_SPAWNS[i].y, BOMB_SPAWNS[i].z),
    });
  }

  for (i = 0; i < DEMO_INTRO_SHOTS.length && !skipped; i++) {
    shot = DEMO_INTRO_SHOTS[i];
    setFixedCamera(shot.pos, shot.lookAt);
    if (shot.clearRadius !== undefined) {
      clearArea(vec3($.rc_goblinx_s3, $.rc_gobliny_s3, $.rc_goblinz_s3), shot.clearRadius, false);
    }
    TIMERA = 0;
    while (TIMERA < 5000) {
      await asyncWait(0);
      if (shot.altKey) {
        $.controlmode = Pad.GetControllerMode();
        key = $.controlmode === 3 ? shot.altKey : shot.key;
      } else {
        key = shot.key;
      }
      Text.PrintNow(key, 5000, TextStyle.BottomRight);
      if (shot.keepWorkerWait) {
        for (j = 0; j < shot.keepWorkerWait.length; j++) {
          if (!Char.IsDead(workers[shot.keepWorkerWait[j]].char)) {
            workers[shot.keepWorkerWait[j]].char.setWaitState(WaitState.UseAtm, 300000);
          }
        }
      }
      if (Pad.IsButtonPressed(PadId.Pad1, Button.Cross) && (shot.minSkipMs === undefined || TIMERA > shot.minSkipMs)) {
        skipped = true;
        break;
      }
    }
  }

  await asyncWait(0);
  Text.ClearPrints();
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  if (!Car.IsDead($.rc_goblin_s3)) {
    Camera.PointAtCar($.rc_goblin_s3, CameraMode.CamOnAString, SwitchType.JumpCut);
    await asyncWait(0);
    Camera.SetZoom(0);
  }
  Hud.DisplayCounterWithString($.$id.targets_to_go, CounterDisplay.Number, 'TEX3_11');
  $.player_in_van_for_first_time = 1;
}

function updateWorkersAndAudio(): void {
  let i: number;
  let w: WorkerState;

  for (i = 0; i < workers.length; i++) {
    w = workers[i];
    if (!Char.IsDead(w.char) && !Car.IsDead($.rc_goblin_s3)) {
      if (w.spec.loopWait !== undefined && !w.attacked) {
        w.char.setWaitState(w.spec.loopWait, 300000);
      }
      if (w.char.locateAnyMeansCar3D($.rc_goblin_s3, w.spec.aggroRadius, w.spec.aggroRadius, w.spec.aggroZ, false)) {
        if (w.spec.loopWait !== undefined || w.spec.initialWait !== undefined || i < 13) {
          w.char.setWaitState(WaitState.False, 300);
          w.char.setRunning(true);
        }
        w.char.setObjDestroyCar($.rc_goblin_s3);
        w.attacked = true;
      }
    }

    if (!w.spec.audioKey) {
      continue;
    }
    if (!Char.IsDead(w.char)) {
      if (w.attacked && !w.audioPlayed && activeAudioWorker === -1) {
        activeAudioWorker = i;
        audioStage = 0;
      }
      if (activeAudioWorker === i) {
        if (audioStage === 0) {
          Audio.LoadMissionAudio(MissionAudioSlot.Slot1, w.spec.audioKey as any);
          audioStage = 1;
        } else if (audioStage === 1 && Audio.HasMissionAudioLoaded(MissionAudioSlot.Slot1)) {
          Audio.PlayMissionAudio(MissionAudioSlot.Slot1);
          audioStage = 2;
        } else if (audioStage === 2 && Audio.HasMissionAudioFinished(MissionAudioSlot.Slot1)) {
          audioStage = 0;
          activeAudioWorker = -1;
          Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
          w.audioPlayed = true;
        }
      }
    } else if (activeAudioWorker === i) {
      audioStage = 0;
      activeAudioWorker = -1;
      Audio.ClearMissionAudio(MissionAudioSlot.Slot1);
      w.audioPlayed = true;
    }
  }
}

function explodeBurst(x: number, y: number, z: number, soundType: ExplosionType | null, includeMolotov = true): void {
  if (soundType === ExplosionType.Rocket) {
    Fx.AddExplosion(x, y, z, ExplosionType.Rocket);
  } else {
    Fx.AddExplosionNoSound(x, y, z, ExplosionType.Rocket);
  }
  if (soundType === ExplosionType.HeliBomb) {
    Fx.AddExplosion(x, y, z, ExplosionType.HeliBomb);
  } else {
    Fx.AddExplosionNoSound(x, y, z, ExplosionType.HeliBomb);
  }
  if (includeMolotov) {
    if (soundType === ExplosionType.Molotov) {
      Fx.AddExplosion(x, y, z, ExplosionType.Molotov);
    } else {
      Fx.AddExplosionNoSound(x, y, z, ExplosionType.Molotov);
    }
  }
  if (soundType === ExplosionType.Heli) {
    Fx.AddExplosion(x, y, z, ExplosionType.Heli);
  } else {
    Fx.AddExplosionNoSound(x, y, z, ExplosionType.Heli);
  }
}

function addBuildingSmoke(x: number, y: number, z: number, size: number, durationMs: number): void {
  Fx.AddMovingParticleEffect(ParticleObject.DarkSmoke, x, y, z, 16.0, 0.0, 0.1, size, 0, 0, 0, durationMs);
}

async function runBuildingDemolition(): Promise<void> {
  let i: number;

  Hud.ClearTimer($.$id.timer_s3);
  Hud.ClearCounter($.$id.targets_to_go);
  Hud.SwitchWidescreen(true);
  $.player1.setControl(false);

  releaseModels(dynamite, HAMMER, GDa);
  for (i = 0; i < workers.length; i++) {
    workers[i].char.delete();
  }
  workers = [];

  if (!Car.IsDead($.van_s3)) {
    $.van_s3.freezePosition(false);
  }

  setFixedCamera(vec3(27.198, -352.651, 12.977), vec3(28.1425, -352.8275, 13.2567));
  await loadModels(bldngst2meshdam);
  Camera.Shake(2500);

  explodeBurst(69.42, -371.249, 30.28, ExplosionType.Molotov);
  explodeBurst(72.875, -360.392, 23.922, null, false);
  explodeBurst(73.18, -366.699, 13.236, null);
  explodeBurst(71.554, -356.053, 24.468, ExplosionType.Rocket);
  await asyncWait(10);
  World.SwapNearestBuildingModel(117.991, -362.461, 10.179, 80.0, bldngst2mesh, bldngst2meshdam);
  await asyncWait(250);

  explodeBurst(72.875, -360.392, 23.922, ExplosionType.HeliBomb, false);
  explodeBurst(73.18, -366.699, 13.236, null);
  explodeBurst(71.554, -356.053, 24.468, ExplosionType.Heli);
  explodeBurst(69.42, -370.249, 30.28, null);
  explodeBurst(72.875, -361.392, 23.922, null, false);
  explodeBurst(73.18, -368.699, 13.236, null, false);
  explodeBurst(71.554, -354.053, 24.468, null);
  explodeBurst(69.42, -370.249, 30.28, null, false);
  explodeBurst(72.875, -361.392, 23.922, ExplosionType.Heli, false);
  await asyncWait(210);
  explodeBurst(73.18, -368.699, 13.236, ExplosionType.Heli);
  releaseModels(bldngst2meshdam);
  await asyncWait(210);
  explodeBurst(71.554, -354.053, 24.468, ExplosionType.HeliBomb, false);
  explodeBurst(69.42, -371.249, 30.28, ExplosionType.Heli);
  await asyncWait(105);
  explodeBurst(72.875, -360.392, 23.922, null, false);
  explodeBurst(73.18, -366.699, 13.236, ExplosionType.HeliBomb);
  addBuildingSmoke(73.18, -366.699, 13.236, 5.0, 11000);
  await asyncWait(105);
  explodeBurst(71.554, -356.053, 24.468, ExplosionType.Heli, false);
  explodeBurst(69.42, -370.249, 30.28, null, false);
  await asyncWait(300);
  explodeBurst(72.875, -361.392, 23.922, ExplosionType.Heli);
  addBuildingSmoke(69.42, -370.249, 30.28, 5.0, 11000);
  await asyncWait(105);
  explodeBurst(71.554, -354.053, 24.468, ExplosionType.HeliBomb);
  await asyncWait(400);
  explodeBurst(67.421, -374.562, 25.85, ExplosionType.Rocket);
  explodeBurst(71.875, -360.392, 30.092, null, false);
  await asyncWait(300);
  explodeBurst(73.18, -366.699, 13.236, ExplosionType.Heli, false);
  explodeBurst(71.554, -356.053, 24.468, null, false);
  await asyncWait(300);
  explodeBurst(69.224, -371.249, 26.28, ExplosionType.HeliBomb, false);
  addBuildingSmoke(69.224, -371.249, 26.28, 5.0, 5000);
  await asyncWait(200);
  explodeBurst(72.875, -360.392, 23.922, ExplosionType.HeliBomb, false);
  addBuildingSmoke(72.875, -360.392, 23.922, 5.0, 5000);
  await asyncWait(100);
  explodeBurst(73.18, -366.699, 13.236, ExplosionType.HeliBomb);
  await asyncWait(50);
  explodeBurst(71.554, -356.053, 24.468, ExplosionType.Heli);
  addBuildingSmoke(71.554, -356.053, 24.468, 5.0, 5000);
  await asyncWait(250);

  await loadModels(bldngst2mesh);
  World.SwapNearestBuildingModel(117.991, -362.461, 10.179, 80.0, bldngst2meshdam, bldngst2mesh);
  setFixedCamera(vec3(95.427841, -431.41298, 66.258308), vec3(96.135971, -430.912842, 65.759521));
  World.RemoveAllScriptFires();
  releaseModels(bldngst2mesh);
  await loadModels(bldngst2meshdam);
  Camera.Shake(2500);

  explodeBurst(138.234, -398.796, 49.419, ExplosionType.HeliBomb, false);
  explodeBurst(146.365, -401.27, 45.175, null, false);
  explodeBurst(135.271, -390.0, 31.704, null, false);
  explodeBurst(145.54, -400.172, 32.071, null);
  await asyncWait(105);
  explodeBurst(135.271, -390.0, 31.704, null);
  explodeBurst(130.865, -399.556, 45.108, ExplosionType.HeliBomb, false);
  await asyncWait(50);
  explodeBurst(135.62, -399.95996, 41.42, null, false);
  explodeBurst(135.62, -399.95996, 41.42, null);
  explodeBurst(138.234, -398.796, 49.419, ExplosionType.Heli);
  explodeBurst(140.531, -399.216644, 26.636, null, false);
  await asyncWait(210);
  explodeBurst(130.865, -399.556, 45.108, null);
  explodeBurst(138.693, -399.751, 45.107, ExplosionType.HeliBomb, false);
  explodeBurst(139.529, -397.04, 34.706, null);
  explodeBurst(135.62, -399.95996, 41.42, ExplosionType.Rocket, false);
  explodeBurst(135.62, -399.95996, 41.42, null, false);
  explodeBurst(140.531, -399.216644, 26.636, ExplosionType.HeliBomb, false);
  explodeBurst(139.529, -397.04, 34.706, ExplosionType.Heli);
  World.SwapNearestBuildingModel(117.991, -362.461, 10.179, 80.0, bldngst2mesh, bldngst2meshdam);
  addBuildingSmoke(135.271, -390.0, 31.704, 5.0, 11000);
  explodeBurst(135.271, -390.0, 31.704, ExplosionType.Heli);
  explodeBurst(130.865, -399.556, 45.108, ExplosionType.Heli);
  addBuildingSmoke(135.271, -390.0, 31.704, 5.0, 11000);
  releaseModels(bldngst2meshdam);
  await asyncWait(210);
  explodeBurst(138.693, -399.751, 45.107, ExplosionType.HeliBomb);
  await asyncWait(105);
  explodeBurst(135.271, -390.0, 31.704, null, false);
  await asyncWait(205);
  explodeBurst(135.62, -399.95996, 41.42, ExplosionType.HeliBomb, false);
  await asyncWait(250);
  explodeBurst(140.531, -399.216644, 26.636, ExplosionType.Rocket, false);
  addBuildingSmoke(139.529, -400.04, 34.706, 5.0, 11000);
  await asyncWait(210);
  explodeBurst(138.234, -398.796, 49.419, ExplosionType.HeliBomb);
  explodeBurst(140.531, -399.216644, 26.636, null, false);
  await asyncWait(260);
  explodeBurst(139.529, -397.04, 34.706, ExplosionType.HeliBomb);
  await asyncWait(250);
  explodeBurst(135.271, -390.0, 31.704, null, false);
  explodeBurst(130.865, -399.556, 45.108, null);
  explodeBurst(135.62, -399.95996, 41.42, ExplosionType.HeliBomb, false);
  explodeBurst(135.62, -399.95996, 41.42, null, false);
  await asyncWait(50);
  explodeBurst(140.531, -399.216644, 26.636, null, false);
  addBuildingSmoke(130.865, -399.556, 45.108, 5.0, 5000);
  addBuildingSmoke(139.529, -400.04, 34.706, 5.0, 5000);
  await asyncWait(100);

  await loadModels(bldngst2mesh);
  World.SwapNearestBuildingModel(117.991, -362.461, 10.179, 80.0, bldngst2meshdam, bldngst2mesh);
  setFixedCamera(vec3(202.0835, -305.277, 12.0866), vec3(201.496, -305.966, 12.247));
  World.RemoveAllScriptFires();
  releaseModels(bldngst2mesh);
  await asyncWait(750);

  Fx.AddExplosionNoSound(168.166, -361.913, 15.148, ExplosionType.Rocket);
  Fx.AddExplosionNoSound(168.166, -366.913, 15.206, ExplosionType.HeliBomb);
  Fx.AddExplosion(164.8878, -340.893311, 16.268, ExplosionType.Heli);
  Camera.Shake(2000);
  Fx.AddExplosionNoSound(168.166, -361.913, 15.148, ExplosionType.Rocket);
  Fx.AddExplosionNoSound(168.166, -366.913, 15.206, ExplosionType.HeliBomb);
  Fx.AddExplosionNoSound(164.8878, -340.893311, 16.268, ExplosionType.Heli);

  await loadModels(bldngst2meshdam);
  Fx.AddExplosionNoSound(168.166, -361.913, 15.148, ExplosionType.Rocket);
  Fx.AddExplosion(168.166, -366.913, 15.206, ExplosionType.HeliBomb);
  Fx.AddExplosionNoSound(164.8878, -340.893311, 16.268, ExplosionType.Heli);
  await asyncWait(105);
  Fx.AddExplosionNoSound(168.166, -361.913, 15.148, ExplosionType.Rocket);
  Fx.AddExplosion(168.166, -366.913, 15.206, ExplosionType.HeliBomb);
  Fx.AddExplosionNoSound(167.0835, -350.057, 16.283, ExplosionType.Molotov);
  Fx.AddExplosionNoSound(164.8878, -340.893311, 16.268, ExplosionType.Heli);
  await asyncWait(50);

  explodeBurst(158.365, -335.0422, 21.805, null, false);
  explodeBurst(143.1712, -335.231, 22.164, ExplosionType.Rocket, false);
  explodeBurst(168.692, -336.464, 19.678, ExplosionType.Heli);
  World.SwapNearestBuildingModel(117.991, -362.461, 10.179, 80.0, bldngst2mesh, bldngst2meshdam);

  Fx.AddExplosion(168.166, -361.913, 15.148, ExplosionType.Rocket);
  Fx.AddExplosionNoSound(168.166, -366.913, 15.206, ExplosionType.HeliBomb);
  Fx.AddExplosionNoSound(164.8878, -340.893311, 16.268, ExplosionType.Heli);
  Fx.AddExplosionNoSound(168.166, -361.913, 15.148, ExplosionType.Rocket);
  Fx.AddExplosion(168.166, -366.913, 15.206, ExplosionType.HeliBomb);
  Fx.AddExplosionNoSound(167.0835, -350.057, 16.283, ExplosionType.Molotov);
  Fx.AddExplosionNoSound(164.8878, -340.893311, 16.268, ExplosionType.Heli);
  await asyncWait(50);

  explodeBurst(168.477, -335.314, 22.231, null);
  explodeBurst(169.708, -337.357, 19.075, null, false);
  explodeBurst(169.708, -351.357, 18.075, ExplosionType.Heli);
  await asyncWait(405);
  explodeBurst(168.282, -335.453, 18.769, null, false);
  explodeBurst(168.692, -336.464, 19.678, ExplosionType.Heli);
  releaseModels(bldngst2meshdam);
  await asyncWait(105);
  explodeBurst(169.708, -351.357, 18.075, ExplosionType.HeliBomb);
  explodeBurst(134.058, -335.45, 22.873, null, false);
  await asyncWait(105);
  explodeBurst(158.365, -335.0422, 21.805, ExplosionType.Heli, false);
  await asyncWait(300);
  explodeBurst(154.231, -335.0846, 20.826, ExplosionType.Heli, false);
  addBuildingSmoke(154.231, -335.0846, 20.826, 5.0, 11000);
  explodeBurst(169.335, -337.878, 19.478, null, false);
  await asyncWait(500);
  explodeBurst(164.531, -334.908, 19.209, ExplosionType.Rocket);
  await asyncWait(420);
  explodeBurst(168.692, -336.464, 19.678, ExplosionType.Rocket, false);
  explodeBurst(146.933, -331.328, 23.657, null, false);
  await asyncWait(300);
  explodeBurst(169.335, -337.878, 19.478, ExplosionType.Rocket, false);
  explodeBurst(168.282, -335.453, 18.769, null);
  addBuildingSmoke(168.282, -335.453, 18.769, 5.0, 5000);
  await asyncWait(500);
  explodeBurst(158.365, -335.0422, 21.805, null, false);
  explodeBurst(143.1712, -335.231, 22.164, ExplosionType.HeliBomb, false);
  await asyncWait(500);
  explodeBurst(168.692, -336.464, 19.678, null, false);
  await asyncWait(250);
  explodeBurst(164.531, -334.908, 19.209, null);
  await asyncWait(50);
  Fx.AddExplosionNoSound(158.365, -335.0422, 21.805, ExplosionType.Rocket);
  Fx.AddExplosion(158.365, -335.0422, 21.805, ExplosionType.HeliBomb);
  addBuildingSmoke(149.742294, -398.409, 8.639, 5.0, 14000);
  addBuildingSmoke(168.692, -336.464, 19.678, 10.0, 14000);
  addBuildingSmoke(149.742294, -398.409, 8.639, 5.0, 14000);
  addBuildingSmoke(169.335, -337.878, 19.478, 10.0, 14000);
  await asyncWait(3500);
}

async function serg3Body(): Promise<void> {
  let i: number;
  let hits: number;
  let helpKey: string;

  Stat.RegisterMissionGiven();
  ONMISSION = 1;
  $.flag_player_on_rc_mission = 1;
  await asyncWait(0);

  Text.LoadMissionText('SERG3');
  Shortcut.SetDropoffPointForMission(
    SERG3_DROPOFF.x,
    SERG3_DROPOFF.y,
    SERG3_DROPOFF.z,
    SERG3_DROPOFF.heading
  );
  Camera.DoFade(1500, Fade.In);

  $.vanlocx_s3 = 226.9151;
  $.vanlocy_s3 = -352.211;
  $.vanlocz_s3 = 9.9086;
  $.vanheading_s3 = 79.9842;
  $.rc_goblinx_s3 = 226.192;
  $.rc_gobliny_s3 = -342.56923;
  $.rc_goblinz_s3 = 10.3744;
  $.rc_goblinheading_s3 = 87.8676;

  $.player_in_van_for_first_time = 0;
  $.start_timer_on_first_hit = 0;
  $.x_bombs_to_go = 0;
  $.lock_door_flag_s3 = 0;
  $.targets_to_go = 4;
  $.vancreated_s3 = 0;
  $.print_help_s3 = 0;

  workers = [];
  bombSlots = [];
  targetSlots = [];
  activeAudioWorker = -1;
  audioStage = 0;

  Weather.ForceNow(WeatherType.ExtraSunny);
  Hud.SwitchWidescreen(true);
  await playAveryLimoArrival();

  await runCutscene({
    name: 'tex_3',
    offset: vec3(305.2, -211.9, 11.3),
    playerPos: { x: 265.129, y: -234.531, z: 11.1013, heading: 78.218376 },
    endTime: 39030,
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSavery', anim: 'CSavery' },
    ],
    objects: [{ cutObjId: CUTOBJ01, model: 'cs_limo' }],
    lines: TEX3_LINES,
  });

  Weather.Release();
  Streaming.SetAreaVisible(Interior.MainMap);
  Camera.DoFade(1500, Fade.In);

  await loadModels(...SERG3_MODELS);
  Rc.SetEnableDetonate(false);

  clearArea(vec3($.vanlocx_s3, $.vanlocy_s3, $.vanlocz_s3), 35.0, false);
  $.van_s3 = spawnVehicle(TOPFUN, {
    x: $.vanlocx_s3,
    y: $.vanlocy_s3,
    z: $.vanlocz_s3,
    heading: $.vanheading_s3,
  });
  $.vancreated_s3 = 1;
  $.vanblip_s3 = Blip.AddForCar($.van_s3);
  Text.PrintNow('TEX3_16', 7000, TextStyle.BottomRight);
  Path.SwitchPedRoadsOff(208.6046, -355.3371, -5.5941, 248.6443, -338.1352, 12.9291);
  $.van_s3.freezePosition(true);

  while (true) {
    await asyncWait(0);

    if (!Car.IsDead($.van_s3)) {
      if ($.player1.isSittingInCar($.van_s3)) {
        if ($.lock_door_flag_s3 === 0) {
          $.van_s3.lockDoors(CarLock.Locked);
          await asyncWait(1000);
          $.lock_door_flag_s3 = 1;
        }
      } else if ($.lock_door_flag_s3 === 1) {
        $.van_s3.lockDoors(CarLock.Unlocked);
        $.lock_door_flag_s3 = 0;
      }

      if ($.player1.isInCar($.van_s3) && $.player_in_van_for_first_time === 0 && $.lock_door_flag_s3 === 1) {
        await runVanSetupAndIntro();
      }
    }

    if ($.player_in_van_for_first_time === 1) {
      if ($.print_help_s3 === 0) {
        TIMERA = 0;
        Text.PrintHelp(HELI_HELP_KEYS[0]);
        $.print_help_s3 = 1;
      } else if ($.print_help_s3 < HELI_HELP_KEYS.length && TIMERA > 9500) {
        if ($.print_help_s3 === 7) {
          $.controlmode = Pad.GetControllerMode();
          helpKey = $.controlmode === 3 ? 'TEX3_40' : 'TEX3_29';
        } else {
          helpKey = HELI_HELP_KEYS[$.print_help_s3];
        }
        Text.PrintHelp(helpKey);
        TIMERA = 0;
        $.print_help_s3++;
      }

      if (
        !Car.IsDead($.rc_goblin_s3) &&
        !$.player1.locateAnyMeansCar2D($.rc_goblin_s3, 200.0, 200.0, false) &&
        $.player1.locateAnyMeansCar2D($.rc_goblin_s3, 249.0, 249.0, false)
      ) {
        Text.PrintNow('TEX3_20', 1000, TextStyle.Middle);
      }
    }

    updateBombs();

    if ($.player_in_van_for_first_time === 1) {
      for (i = 0; i < targetSlots.length; i++) {
        if (!targetSlots[i].hit) {
          bombSlots[0].obj.locate3D(
            targetSlots[i].spec.targetPos.x,
            targetSlots[i].spec.targetPos.y,
            targetSlots[i].spec.targetPos.z,
            3.5,
            3.5,
            3.5,
            true
          );
        }
      }
    }

    updateWorkersAndAudio();

    if ($.start_timer_on_first_hit === 1 && $.timer_s3 !== 0) {
      Hud.DisplayTimerWithString($.$id.timer_s3, TimerDirection.Down, 'RACES');
      Text.PrintNow('TEX3_15', 7000, TextStyle.Middle);
      $.start_timer_on_first_hit = 2;
    }

    hits = 0;
    for (i = 0; i < targetSlots.length; i++) {
      if (targetSlots[i].hit) {
        hits++;
      }
    }
    if ($.x_bombs_to_go < 3 && hits === $.x_bombs_to_go + 1) {
      $.targets_to_go = 3 - $.x_bombs_to_go;
      Text.PrintNow(REMAINING_KEYS[$.x_bombs_to_go], 5000, TextStyle.BottomRight);
      $.x_bombs_to_go++;
    }

    if (hits === 4) {
      break;
    }

    if ($.timer_s3 < 1 && $.start_timer_on_first_hit === 2) {
      Text.PrintNow('TEX3_17', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (Car.IsDead($.rc_goblin_s3) && $.player_in_van_for_first_time === 1) {
      Text.PrintNow('TEX3_18', 5000, TextStyle.BottomRight);
      FAIL('mission_failed');
    }
    if (
      $.player_in_van_for_first_time === 1 &&
      !Car.IsDead($.rc_goblin_s3) &&
      !$.player1.locateAnyMeansCar2D($.rc_goblin_s3, 250.0, 250.0, false)
    ) {
      Text.PrintNow('TEX3_21', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if (
      $.player_in_van_for_first_time === 1 &&
      (bombSlots[0].obj.isInWater() ||
        bombSlots[1].obj.isInWater() ||
        bombSlots[2].obj.isInWater() ||
        bombSlots[3].obj.isInWater())
    ) {
      Text.PrintNow('TEX3_19', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
    if ($.player_in_van_for_first_time === 0 && $.vancreated_s3 === 1 && Car.IsDead($.van_s3)) {
      Text.PrintNow('TEX3_31', 5000, TextStyle.Middle);
      FAIL('mission_failed');
    }
  }

  await runBuildingDemolition();

  $.flag_sergio_mission2_passed = 1;
  Text.PrintWithNumberBig('M_PASS', 1000, 5000, TextStyle.Middle);
  Audio.PlayMissionPassedTune(1);
  $.player1.clearWantedLevel();
  $.player1.addScore(1000);
  Stat.RegisterMissionPassed('TEX_3');
  Stat.PlayerMadeProgress(1);
  $.sergio_contact_blip.remove();
}

function serg3Failed(): void {
  $.player1.alterWantedLevel($.wanted_level_s3);
  Text.PrintBig('M_FAIL', 2000, TextStyle.Middle);
}

function serg3Cleanup(): void {
  let i: number;

  ONMISSION = 0;
  Hud.SwitchWidescreen(false);
  $.player1.setControl(true);
  Rc.RemoveBuggy();
  $.flag_player_on_rc_mission = 0;
  $.vanblip_s3.remove();

  for (i = 0; i < targetSlots.length; i++) {
    targetSlots[i].blip?.remove();
    targetSlots[i].barrel.delete();
  }
  for (i = 0; i < bombSlots.length; i++) {
    bombSlots[i].blip?.remove();
    bombSlots[i].obj.delete();
  }
  for (i = 0; i < workers.length; i++) {
    workers[i].char.delete();
  }

  Hud.ClearTimer($.$id.timer_s3);
  Hud.ClearCounter($.$id.targets_to_go);

  if (!Car.IsDead($.van_s3)) {
    $.van_s3.lockDoors(CarLock.Unlocked);
    $.van_s3.freezePosition(false);
  }

  Game.SetPoliceIgnorePlayer($.player1, false);
  Game.SetEveryoneIgnorePlayer($.player1, false);
  releaseModels(...SERG3_MODELS);
  World.RemoveAllScriptFires();
  Mission.Finish();
}

export default async function (): Promise<void> {
  try {
    await serg3Body();
  } catch (e) {
    if ((e as any)?.message !== 'mission_failed') {
      log(
        '[!] Mission runtime error in story/serg3.ts: ' +
          (e instanceof Error ? `${e.message}\n${e.stack || ''}` : String(e))
      );
    }
    serg3Failed();
  } finally {
    serg3Cleanup();
  }
}
