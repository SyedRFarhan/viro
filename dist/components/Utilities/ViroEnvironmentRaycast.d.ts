/** Quest controller/hand aim sources, or the headset's forward ray. */
export type ViroEnvironmentRaySource = 0 | 1 | 4;
export type ViroEnvironmentRaycastConfig = {
    enabled: boolean;
    /** Metres; clamped natively to 0.2–20. Default 5. */
    maxDistance?: number;
    /** Native sampling rate, independent of JS polling; 1–60 Hz. Default 20. */
    updateHz?: number;
};
export type ViroEnvironmentRaycastState = "unsupported" | "unavailable" | "disabled" | "initializing" | "ready" | "paused" | "error";
export type ViroEnvironmentRaycastMiss = "no_hit" | "hit_occluded" | "outside_fov" | "ray_occluded" | "invalid_orientation" | "invalid_hit" | "blocked_by_ui" | "untracked" | "query_error" | "stale" | "unavailable";
type BaseSnapshot = {
    version: 1;
    supported: boolean;
    state: ViroEnvironmentRaycastState;
    source: ViroEnvironmentRaySource;
    /** Local tracking frame generation. Clear session markers whenever it changes. */
    epoch: number;
    sampleId: number;
    errorCode: number;
    /** Sample age including JS/native round trip. */
    ageMs?: number;
};
export type ViroEnvironmentRaycastSnapshot = BaseSnapshot & ({
    status: "hit";
    orientationValid: true;
    position: [number, number, number];
    orientation: [number, number, number, number];
    normal: [number, number, number];
    distance: number;
} | {
    status: "hit_position_only";
    orientationValid: false;
    position: [number, number, number];
    distance: number;
} | {
    status: ViroEnvironmentRaycastMiss;
});
/**
 * Live physical surfaces without Space Setup. Safe on older builds and other platforms.
 * This API does not create persistent anchors or retain positions across tracking epochs.
 */
export declare const ViroEnvironmentRaycast: {
    /** True means accepted by the view. Poll snapshot.state for runtime readiness/errors. */
    configure(viewTag: number | null, config: ViroEnvironmentRaycastConfig): Promise<boolean>;
    /** Poll at 10–20 Hz with one request in flight. Always re-query when placing a marker. */
    snapshot(viewTag: number | null, source?: ViroEnvironmentRaySource): Promise<ViroEnvironmentRaycastSnapshot>;
};
export {};
