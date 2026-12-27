/* tslint:disable */
/* eslint-disable */

export class Engine {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Starts on WebGPU or WebGL2, whichever this build is for.
     * `effects_off` names the effects this scene goes without, and `effects_on` those it adds; `focus` is the part to keep when cropping.
     */
    static create(canvas: HTMLCanvasElement, scene: Uint8Array | number[], focus_across: number, focus_down: number, effects_off: string[], effects_on: string[]): Promise<Engine>;
    draw(seconds: number, hour: number, season: number, arrived: number): void;
    /**
     * Shows the whole scene, as at the start. Returns the same as `look_at`.
     */
    look_at_all(): Float32Array;
    /**
     * Looks at a place in the scene, with `across` scene pixels from side to side. Never shows past the
     * painting's edge, so it returns what it settled on: x, y and across.
     */
    look_at(x: number, y: number, across: number): Float32Array;
    /**
     * The three palettes for a moment, 256 RGBA colours each, for the walkthrough's diagrams.
     */
    paints(seconds: number, hour: number, season: number): Uint8Array;
    resize(width: number, height: number): void;
    /**
     * How strong everything but the palette is, from 0 to 1.
     */
    set_extras(strength: number): void;
    /**
     * How grey everything that doesn't cycle is, from 0 to 1.
     */
    set_gray(strength: number): void;
    /**
     * Lays a canvas-sized `rgba8unorm` texture made on `gpu_device` over the scene.
     * Drawing into it again later updates the scene without another call.
     */
    set_html(texture: any, width: number, height: number): void;
    /**
     * Changes to another picture on the same canvas. Takes the same as `create`.
     */
    set_scene(scene: Uint8Array | number[], focus_across: number, focus_down: number, effects_off: string[], effects_on: string[]): void;
    /**
     * 1 is the season's own speed; 0 stops the water and nothing else.
     */
    set_water_speed(speed: number): void;
    /**
     * Lays a map over the scene, from 0 to 1: where lamplight falls, or where leaves grow.
     */
    show_lamp_map(strength: number): void;
    show_leaf_map(strength: number): void;
    readonly backend: string;
    /**
     * The browser's own GPU device, for drawing live HTML into a texture.
     */
    readonly gpu_device: any | undefined;
    /**
     * How many steps the scene's first cycle has run. The part after the point is the blend to the next.
     */
    water_step: number;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_engine_free: (a: number, b: number) => void;
    readonly engine_backend: (a: number) => [number, number];
    readonly engine_create: (a: any, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => any;
    readonly engine_draw: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly engine_gpu_device: (a: number) => any;
    readonly engine_look_at: (a: number, b: number, c: number, d: number) => [number, number];
    readonly engine_look_at_all: (a: number) => [number, number];
    readonly engine_paints: (a: number, b: number, c: number, d: number) => [number, number];
    readonly engine_resize: (a: number, b: number, c: number) => void;
    readonly engine_set_extras: (a: number, b: number) => void;
    readonly engine_set_gray: (a: number, b: number) => void;
    readonly engine_set_html: (a: number, b: any, c: number, d: number) => void;
    readonly engine_set_scene: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => [number, number];
    readonly engine_set_water_speed: (a: number, b: number) => void;
    readonly engine_set_water_step: (a: number, b: number) => void;
    readonly engine_show_lamp_map: (a: number, b: number) => void;
    readonly engine_show_leaf_map: (a: number, b: number) => void;
    readonly engine_water_step: (a: number) => number;
    readonly wasm_bindgen_1ad807c624221da5___convert__closures_____invoke___js_sys_104af3ca8bd7725c___Function_fn_wasm_bindgen_1ad807c624221da5___JsValue_____wasm_bindgen_1ad807c624221da5___sys__Undefined___js_sys_104af3ca8bd7725c___Function_fn_wasm_bindgen_1ad807c624221da5___JsValue_____wasm_bindgen_1ad807c624221da5___sys__Undefined_______true_: (a: number, b: number, c: any, d: any) => void;
    readonly wasm_bindgen_1ad807c624221da5___convert__closures_____invoke___wasm_bindgen_1ad807c624221da5___sys__JsNullable_wgpu_7b6069cef73b8c27___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_1ad807c624221da5___JsError___true_: (a: number, b: number, c: any) => [number, number];
    readonly wasm_bindgen_1ad807c624221da5___convert__closures_____invoke___wasm_bindgen_1ad807c624221da5___sys__JsNullable_wgpu_7b6069cef73b8c27___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_1ad807c624221da5___JsError___true__19: (a: number, b: number, c: any) => [number, number];
    readonly wasm_bindgen_1ad807c624221da5___convert__closures_____invoke___wasm_bindgen_1ad807c624221da5___sys__JsNullable_wgpu_7b6069cef73b8c27___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_1ad807c624221da5___JsError___true__20: (a: number, b: number, c: any) => [number, number];
    readonly wasm_bindgen_1ad807c624221da5___convert__closures_____invoke___wasm_bindgen_1ad807c624221da5___sys__JsNullable_wgpu_7b6069cef73b8c27___backend__webgpu__webgpu_sys__gen_GpuAdapter__GpuAdapter___core_6a51abefd5362b2___result__Result_____wasm_bindgen_1ad807c624221da5___JsError___true__21: (a: number, b: number, c: any) => [number, number];
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_destroy_closure: (a: number, b: number) => void;
    readonly __externref_drop_slice: (a: number, b: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
