/**
 * Copyright © 2026 ReactVision. All rights reserved.
 *
 * The camera formats, and so the lenses, ARKit offers on this phone (fork).
 */
import { NativeModules } from "react-native";
import type { ViroARVideoFormat } from "../Types/ViroEvents";

/**
 * The formats `videoFormatId` can choose from, in ARKit's order. Needs no mounted navigator.
 * Empty where there is nothing to choose: the simulator, Android, the web, and a binary
 * without the call.
 */
export async function getSupportedARVideoFormats(): Promise<ViroARVideoFormat[]> {
  const nativeModule = NativeModules?.VRTARSceneNavigatorModule;
  if (nativeModule?.getSupportedVideoFormats == null) {
    return [];
  }
  return (await nativeModule.getSupportedVideoFormats()) ?? [];
}
