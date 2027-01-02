import { Fade, Interior, WeatherType } from '../../../.config/vc.enums.mts';
import {
  type CutsceneLine,
  restoreCameraBehindPlayer,
  runCutscene,
  setPlayerTransform,
  vec3,
} from '../../core/index.mts';
import { $ } from '../../utils';

const HOTEL_CUTSCENE_LINES: CutsceneLine[] = [
  { time: 6133, key: 'INTB_B' },
  { time: 7184, key: 'INTB_A' },
  { time: 13174, key: 'INTB_C' },
  { time: 15932, key: 'INTB_D' },
  { time: 19096, key: 'INTB_E' },
  { time: 20800, key: 'INTB_F' },
  { time: 23076, key: 'INTB_G' },
  { time: 25352, key: 'INTB_H' },
  { time: 29045, key: 'INTB_I' },
  { time: 32884, key: 'INTB_J' },
  { time: 36816, key: 'INTB_K' },
  { time: 39960, key: 'INTB_L' },
  { time: 46333, key: 'INTB_M' },
  { time: 49904, key: 'INTB_N' },
  { time: 51480, key: 'INTB_O' },
  { time: 54960, key: 'INTB_P' },
  { time: 56800, key: 'INTB_Q' },
  { time: 61668, key: 'INTB_R' },
  { time: 64584, key: 'INTB_S' },
  { time: 69612, key: 'INTB_T' },
  { time: 72104, key: 'INTB_U' },
];

function setHotelRoomVisibility(visible: boolean): void {
  World.SetVisibilityOfClosestObjectOfType(231.4, -1277.7, 19.0, 50.0, mob_mobroom2, visible);
  World.SetVisibilityOfClosestObjectOfType(231.4, -1277.7, 19.0, 50.0, mob_detailsb, visible);
}

export default async function (): Promise<void> {
  ONMISSION = 1;
  await asyncWait(0);
  Text.LoadMissionText('HOTEL');

  World.SetExtraColors(16, false);
  Game.SetEveryoneIgnorePlayer($.player1, true);
  $.player1.setControl(false);
  $.player1.setVisible(false);
  Streaming.Switch(false);
  World.SwitchRubbish(false);
  setHotelRoomVisibility(true);

  await runCutscene({
    name: 'int_b',
    areaVisible: Interior.Hotel,
    offset: vec3(231.411, -1277.707, 19.069),
    sceneLoadPos: vec3(231.4, -1277.7, 19.0),
    actors: [
      { slot: 1, specialId: SPECIAL01, model: 'CSplay', anim: 'CSplay' },
      { slot: 2, specialId: SPECIAL02, model: 'CSsonny', anim: 'CSsonny' },
    ],
    objects: [
      { cutObjId: CUTOBJ01, model: 'plyphon', anim: 'plyphon' },
      { cutObjId: CUTOBJ02, model: 'colphon', anim: 'colphon' },
      { cutObjId: CUTOBJ03, model: 'mbtbful', anim: 'mbtbful' },
      { cutObjId: CUTOBJ04, model: 'schair', anim: 'schair' },
    ],
    lines: HOTEL_CUTSCENE_LINES,
    endTime: 77104,
    fadeInMs: 1500,
    fadeOutMs: 1500,
  });

  Streaming.LoadScene(237.8, -1279.9, 10.0);
  Stat.PlayerMadeProgress(1);
  setHotelRoomVisibility(false);

  $.goto_hotel_contact_blip.remove();
  $.lawyer_contact_blip.remove();
  $.lawyer_contact_blip = Blip.AddSpriteForContactPoint($.lawyerx, $.lawyery, $.lawyerz, $.the_lawyer_blip);

  Clock.SetTimeOfDay(8, 0);
  Weather.ForceNow(WeatherType.Sunny);
  $.player1.setControl(false);
  await asyncWait(1000);
  Camera.DoFade(1500, Fade.In);

  setPlayerTransform($.player1, { x: 223.1, y: -1276.7, z: 11.0, heading: 258.0 });
  restoreCameraBehindPlayer();
  $.scplayer.setObjNoObj();

  ONMISSION = 0;
  $.flag_hotel_mission1_passed = 1;
  Weather.Release();
  World.ClearExtraColors(false);
  Mission.Finish();
}
