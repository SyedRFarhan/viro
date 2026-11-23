import { VRModuleOpenXR } from "./VRModuleOpenXR";

/** Quest controller/hand aim sources, or the headset's forward ray. */
export type ViroEnvironmentRaySource = 0 | 1 | 4;
export type ViroEnvironmentRaycastConfig = {
  enabled: boolean;
  /** Metres; clamped natively to 0.2–20. Default 5. */
  maxDistance?: number;
  /** Native sampling rate, independent of JS polling; 1–60 Hz. Default 20. */
  updateHz?: number;
};
export type ViroEnvironmentRaycastState =
  | "unsupported" | "unavailable" | "disabled" | "initializing" | "ready" | "paused" | "error";
export type ViroEnvironmentRaycastMiss =
  | "no_hit" | "hit_occluded" | "outside_fov" | "ray_occluded"
  | "invalid_orientation" | "invalid_hit" | "blocked_by_ui" | "untracked"
  | "query_error" | "stale" | "unavailable";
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
export type ViroEnvironmentRaycastSnapshot = BaseSnapshot & (
  | { status: "hit"; orientationValid: true; position: [number, number, number];
      orientation: [number, number, number, number]; normal: [number, number, number]; distance: number }
  | { status: "hit_position_only"; orientationValid: false; position: [number, number, number]; distance: number }
  | { status: ViroEnvironmentRaycastMiss }
);
const states: string[] = ["unsupported", "unavailable", "disabled", "initializing", "ready", "paused", "error"];
const misses: string[] = ["no_hit", "hit_occluded", "outside_fov", "ray_occluded", "invalid_orientation", "invalid_hit", "blocked_by_ui", "untracked", "query_error", "stale", "unavailable"];
const vector = (v: unknown, n: number): boolean =>
  Array.isArray(v) && v.length === n && v.every(x => typeof x === "number" && Number.isFinite(x));
const unavailable = (source: ViroEnvironmentRaySource): ViroEnvironmentRaycastSnapshot => ({
  version: 1, supported: false, state: "unavailable", source,
  epoch: -1, sampleId: 0, errorCode: 0, status: "unavailable",
});

/**
 * Live physical surfaces without Space Setup. Safe on older builds and other platforms.
 * This API does not create persistent anchors or retain positions across tracking epochs.
 */
export const ViroEnvironmentRaycast = {
  /** True means accepted by the view. Poll snapshot.state for runtime readiness/errors. */
  async configure(viewTag: number | null, config: ViroEnvironmentRaycastConfig): Promise<boolean> {
    if (viewTag == null || !VRModuleOpenXR?.configureEnvironmentRaycast) return false;
    try {
      return await VRModuleOpenXR.configureEnvironmentRaycast(
        viewTag, config.enabled, config.maxDistance ?? 5, config.updateHz ?? 20
      );
    } catch { return false; }
  },

  /** Poll at 10–20 Hz with one request in flight. Always re-query when placing a marker. */
  async snapshot(viewTag: number | null, source: ViroEnvironmentRaySource = 1): Promise<ViroEnvironmentRaycastSnapshot> {
    if (viewTag == null || !VRModuleOpenXR?.getEnvironmentRaycastSnapshot) return unavailable(source);
    const started = Date.now();
    try {
      const raw = JSON.parse(await VRModuleOpenXR.getEnvironmentRaycastSnapshot(viewTag, source));
      if (!raw || raw.version !== 1 || raw.source !== source || typeof raw.supported !== "boolean"
          || !states.includes(raw.state) || !Number.isSafeInteger(raw.epoch) || raw.epoch < 0
          || !Number.isSafeInteger(raw.sampleId) || raw.sampleId < 0 || !Number.isFinite(raw.errorCode)) {
        return unavailable(source);
      }
      // Construct explicitly: rejected hits must never leak position fields to callers.
      const base: BaseSnapshot = {
        version: 1, supported: raw.supported, state: raw.state, source,
        epoch: raw.epoch, sampleId: raw.sampleId, errorCode: raw.errorCode,
      };
      if (Number.isFinite(raw.ageMs) && raw.ageMs >= 0) {
        base.ageMs = raw.ageMs + Math.max(0, Date.now() - started);
      }
      if (raw.status !== "hit" && raw.status !== "hit_position_only") {
        return { ...base, status: misses.includes(raw.status) ? raw.status : "invalid_hit" };
      }
      if (base.state !== "ready" || !base.supported || base.ageMs == null
          || !vector(raw.position, 3)
          || !Number.isFinite(raw.distance) || raw.distance < 0) return { ...base, status: "invalid_hit" };
      if (base.ageMs > 200) return { ...base, status: "stale" };
      if (raw.status === "hit_position_only") {
        return { ...base, status: "hit_position_only", orientationValid: false, position: raw.position, distance: raw.distance };
      }
      if (!vector(raw.orientation, 4) || !vector(raw.normal, 3)) return { ...base, status: "invalid_hit" };
      return { ...base, status: "hit", orientationValid: true, position: raw.position, orientation: raw.orientation,
        normal: raw.normal, distance: raw.distance };
    } catch { return unavailable(source); }
  },
};
