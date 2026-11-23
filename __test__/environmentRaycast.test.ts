jest.mock("../components/Utilities/VRModuleOpenXR", () => ({
  VRModuleOpenXR: { configureEnvironmentRaycast: jest.fn(), getEnvironmentRaycastSnapshot: jest.fn() },
}));
import { VRModuleOpenXR } from "../components/Utilities/VRModuleOpenXR";
const mockNative = VRModuleOpenXR as { configureEnvironmentRaycast: jest.Mock; getEnvironmentRaycastSnapshot: jest.Mock };
import { ViroEnvironmentRaycast } from "../components/Utilities/ViroEnvironmentRaycast";
const valid = { version: 1, supported: true, state: "ready", source: 1, epoch: 2,
  sampleId: 7, errorCode: 0, status: "hit", ageMs: 1, position: [1,2,3],
  orientation: [0,0,0,1], normal: [0,0,1], distance: 2 };
beforeEach(() => { jest.clearAllMocks(); mockNative.getEnvironmentRaycastSnapshot.mockResolvedValue(JSON.stringify(valid)); });
it("returns a valid physical hit with its tracking epoch", async () => {
  expect(await ViroEnvironmentRaycast.snapshot(12,1)).toMatchObject({status: "hit", epoch: 2, position: [1,2,3]});
});
it("does not expose old or malformed physical positions", async () => {
  for (const change of [{ageMs:201}, {orientation:[0,0]}, {supported:false}, {state:"paused"}, {status:"blocked_by_ui"}, {version:2}, {epoch:-1}, {ageMs:undefined}]) {
    mockNative.getEnvironmentRaycastSnapshot.mockResolvedValue(JSON.stringify({...valid,...change}));
    expect(await ViroEnvironmentRaycast.snapshot(12,1)).not.toHaveProperty("position");
  }
});
it("counts bridge delivery delay toward hit freshness", async () => {
  const clock = jest.spyOn(Date, "now").mockReturnValueOnce(0).mockReturnValueOnce(250);
  expect(await ViroEnvironmentRaycast.snapshot(12,1)).toMatchObject({status:"stale"});
  clock.mockRestore();
});
it("survives unmounted views, invalid JSON and rejected native calls", async () => {
  expect(await ViroEnvironmentRaycast.snapshot(null)).toMatchObject({status:"unavailable"});
  mockNative.getEnvironmentRaycastSnapshot.mockResolvedValue("not JSON");
  expect(await ViroEnvironmentRaycast.snapshot(12)).toMatchObject({status:"unavailable"});
  mockNative.getEnvironmentRaycastSnapshot.mockRejectedValue(new Error("unmounted"));
  expect(await ViroEnvironmentRaycast.snapshot(12)).toMatchObject({status:"unavailable"});
});
it("passes configurable sampling to native and handles unavailable views", async () => {
  mockNative.configureEnvironmentRaycast.mockResolvedValue(true);
  expect(await ViroEnvironmentRaycast.configure(12,{enabled:true,maxDistance:3,updateHz:15})).toBe(true);
  expect(mockNative.configureEnvironmentRaycast).toHaveBeenCalledWith(12,true,3,15);
  expect(await ViroEnvironmentRaycast.configure(null,{enabled:true})).toBe(false);
  mockNative.configureEnvironmentRaycast.mockRejectedValue(new Error("unmounted"));
  expect(await ViroEnvironmentRaycast.configure(12,{enabled:true})).toBe(false);
});

it("keeps position-only hits without exposing undefined orientation or normal", async () => {
  mockNative.getEnvironmentRaycastSnapshot.mockResolvedValue(JSON.stringify({...valid,status:"hit_position_only",orientation:null,normal:null}));
  const hit = await ViroEnvironmentRaycast.snapshot(12,1);
  expect(hit).toMatchObject({status:"hit_position_only",orientationValid:false,position:[1,2,3]});
  expect(hit).not.toHaveProperty("orientation");
  expect(hit).not.toHaveProperty("normal");
});
