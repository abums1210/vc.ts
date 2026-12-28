import { $ } from './vars.mts';

const _verbose = true;

export async function run_on_newgame(fn: () => Promise<void>) {
    await run_if(() => !$._flag_is_loaded_game, fn);
}

export async function run_gated(variable: keyof typeof $, fn: () => Promise<void>) {
    await run_if(
        () => $[variable] == 0,
        async () => {
            verbose(`Run gated script on $.${variable} (${$[variable]})`);
            await fn();
            verbose(`Setting $.${variable} to 1`);
            $[variable] = 1 as any;
        }
    );
}

export async function run_if(condition: () => boolean, fn: () => Promise<void>) {
    try {
        if (condition()) {
            await fn();
        }
    } catch (e) {
        log(unwrapError(e));
    }
}

export async function wait_for(variable: keyof typeof $, checkInterval = 0) {
    while ($[variable] == 0) {
        await asyncWait(checkInterval);
    }
}

export function verbose(message: any) {
    if (_verbose) {
        log(message);
    }
}

export function GOSUB_FILE(file: string) {
    verbose(`GOSUB_FILE: ${file}`);
    import(file).catch((e) => {
        log('GOSUB_FILE failed: ' + unwrapError(e));
    });
}

export function START_NEW_SCRIPT(file: string, args: Record<string, any> = {}) {
    verbose(`Starting new script: ${file} with args: ${JSON.stringify(args)}`);
    CLEO.runScript(file, args);
}

/**
 * MESSAGE_WAIT - Pauses the script execution (same as 0001) while allowing to skip the wait time by pressing X on the pad
 */
export async function MESSAGE_WAIT(time: number, allowSkip = true) {
    if (!allowSkip) {
        await asyncWait(time);
        return;
    }

    TIMERA = 0;
    let wasPressed = Pad.IsButtonPressed(PAD1, CROSS);
    while (TIMERA < time) {
        await asyncWait(0);
        const isPressed = Pad.IsButtonPressed(PAD1, CROSS);
        if (isPressed && !wasPressed) {
            Text.ClearPrints();
            return;
        }
        wasPressed = isPressed;
    }
}

export function unwrapError(error: any): string {
    if (error instanceof Error) {
        const stack = error.stack || '';
        return `Error: ${error.message} ${stack}`;
    }
    return String(error);
}

export function FAIL(reason: string): never {
    verbose(reason);
    throw new Error(reason);
}

export async function make_player_safe() {
    if ($.player1.isPlaying()) {
        ONMISSION = 1;
        $.player1.makeSafeForCutscene();
        Camera.SetFadingColor(0, 0, 0);
        Camera.DoFade(1500, 0 /* FADE_OUT */);
        Streaming.Switch(false /* OFF */);
    }
}

export async function get_fading_status() {
    while (Camera.GetFadingStatus()) {
        await asyncWait(0);
    }
    if ($.player1.isPlaying()) {
        $.scplayer.setObjNoObj();
    }
}

export async function lawyer_script_cut() {
    if ($.player1.isPlaying()) {
        ONMISSION = 1;
        Hud.SwitchWidescreen(true /* ON */);
        Camera.SetFixedPosition(91.925, -818.489, 20.000, 0.0, 0.0, 0.0);
        Camera.PointAtPoint(92.866, -818.736, 19.769, 2 /* JUMP_CUT */);
        World.ClearArea(119.2, -826.9, 10.0, 1.0, true /* TRUE */);
        $.player1.setCoordinates(119.4, -827.2, 9.7);
        $.player1.setHeading(230.0);
        $.scplayer.setObjGotoCoordOnFoot(123.3, -829.9);
    }
    await asyncWait(1000);
}

export async function general_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(-229.438, -1364.204, 12.607, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-230.424, -1364.068, 12.511, 2 /* JUMP_CUT */);
    $.scplayer.setObjGotoCoordOnFoot(-251.9, -1360.8);
    await asyncWait(1000);
}

export async function baron_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(-381.923, -473.339, 48.904, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-381.898, -474.247, 48.486, 2 /* JUMP_CUT */);
    await asyncWait(1000);
}

export async function kent_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(499.781, -106.921, 12.057, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(499.357, -106.019, 12.139, 2 /* JUMP_CUT */);
    $.scplayer.setCoordinates(482.2, -69.9, 9.9);
    await asyncWait(1000);
}

export async function counter_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(-1039.093, -293.828, 27.810, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1039.811, -293.283, 27.377, 2 /* JUMP_CUT */);
    $.scplayer.setObjGotoCoordOnFoot(-1070.6, -278.9);
    await asyncWait(1000);
}

function _unused_timed(val: number): number {
    return val;
}

export async function porn_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(-52.624, 939.244, 10.011, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-53.538, 938.966, 10.306, 2 /* JUMP_CUT */);
    $.scplayer.setObjGotoCoordOnFoot(-76.3, 931.3);
    await asyncWait(1000);
}

export async function bankjob_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(487.475, -68.248, 11.147, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(486.500, -68.023, 11.150, 2 /* JUMP_CUT */);
    $.scplayer.setHeading(62.0);
    await asyncWait(1000);
}

export async function taxiwar_script_cut() {
    ONMISSION = 1;
    $.player1.setControl(false /* OFF */);
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(-994.919, 210.472, 15.758, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-995.722, 210.020, 15.370, 2 /* JUMP_CUT */);
}

export async function biker_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(-609.208, 660.793, 14.520, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-608.458, 660.156, 14.339, 2 /* JUMP_CUT */);
    $.scplayer.setObjGotoCoordOnFoot(-597.4, 651.6);
    await asyncWait(1000);
}

export async function rock_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(-870.590, 1155.257, 10.356, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-871.349, 1155.864, 10.592, 2 /* JUMP_CUT */);
    $.scplayer.setObjGotoCoordOnFoot(-883.1, 1159.2);
    await asyncWait(1000);
}

export async function cuban_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(-1179.528, -605.912, 12.220, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1178.774, -606.569, 12.223, 2 /* JUMP_CUT */);
    $.scplayer.setCoordinates(-1166.3, -634.4, 10.6);
    await asyncWait(1000);
}

export async function haitian_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(-969.554, 139.730, 10.058, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-968.921, 140.503, 10.031, 2 /* JUMP_CUT */);
    $.scplayer.setObjGotoCoordOnFoot(-962.6, 146.1);
    await asyncWait(1000);
}

export async function phil_script_cut() {
    ONMISSION = 1;
    Hud.SwitchWidescreen(true /* ON */);
    Camera.SetFixedPosition(-1094.531, 332.318, 14.799, 0.0, 0.0, 0.0);
    Camera.PointAtPoint(-1095.238, 332.993, 14.591, 2 /* JUMP_CUT */);
    $.scplayer.setObjGotoCoordOnFoot(-1102.7, 343.4);
    await asyncWait(1000);
}

export { $ };
