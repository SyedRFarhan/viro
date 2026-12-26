/**
 * Copyright (c) 2021-present, Viro Media, Inc.
 * All rights reserved.
 *
 * This source code is licensed under the BSD-style license found in the
 * LICENSE file in the root directory of this source tree. An additional grant
 * of patent rights can be found in the PATENTS file in the same directory.
 *
 * To do
 * - source types
 * - clickState types
 */

import {
  ViroARTrackingReasonConstants,
  ViroTrackingStateConstants,
} from "../ViroConstants";
import { Viro3DPoint, ViroRotation, ViroSource } from "./ViroUtils";

export type ViroHoverEvent = {
  isHovering: boolean;
  position: Viro3DPoint;
  source: ViroSource;
};

export type ViroClickEvent = {
  position: Viro3DPoint;
  source: ViroSource;
};

export type ViroClickStateEvent = {
  clickState: ViroClickState;
  /** True when the press is routed to an interactive virtual node (including click grace). */
  hasTarget?: boolean;
  position: Viro3DPoint;
  source: ViroSource;
};

export type ViroClickState =
  | ViroClickStateTypes.CLICK_DOWN
  | ViroClickStateTypes.CLICK_UP
  | ViroClickStateTypes.CLICKED;

export enum ViroClickStateTypes {
  CLICK_DOWN = 1, // Click Down: Triggered when the user has performed a click down action while hovering on this control.|
  CLICK_UP = 2, // Click Up: Triggered when the user has performed a click up action while hovering on this control.|
  CLICKED = 3, // Clicked: Triggered when the user has performed both a click down and click up action on this control sequentially, thereby having "Clicked" the object.|
}

export type ViroTouchEvent = {
  touchState: any; // TODO: is there a better type for this?
  touchPos: Viro3DPoint;
  source: ViroSource;
};

export type ViroScrollEvent = {
  scrollPos: Viro3DPoint;
  source: ViroSource;
};

export type ViroSwipeEvent = {
  swipeState: any; // TODO: is there a better type for this?
  source: ViroSource;
};

export type ViroFuseEvent = {
  source: ViroSource;
};

export type ViroPinchEvent = {
  pinchState: ViroPinchState;
  scaleFactor: number;
  source: ViroSource;
};

export type ViroPinchState =
  | ViroPinchStateTypes.PINCH_START
  | ViroPinchStateTypes.PINCH_MOVE
  | ViroPinchStateTypes.PINCH_END;

export enum ViroPinchStateTypes {
  PINCH_START = 1, // Triggered when the user has started a pinch gesture.
  PINCH_MOVE = 2, // Triggered when the user has adjusted the pinch, moving both fingers.
  PINCH_END = 3, //  When the user has finishes the pinch gesture and released both touch points.
}

export type ViroRotateEvent = {
  rotateState: ViroRotateState;
  rotationFactor: number; // TODO: confirm this type is correct
  source: ViroSource;
};

export type ViroRotateState =
  | ViroRotateStateTypes.ROTATE_START
  | ViroRotateStateTypes.ROTATE_MOVE
  | ViroRotateStateTypes.ROTATE_END;

export enum ViroRotateStateTypes {
  ROTATE_START = 1, // Triggered when the user has started a rotation gesture.
  ROTATE_MOVE = 2, // Triggered when the user has adjusted the rotation, moving both fingers.
  ROTATE_END = 3, //  When the user has finishes the rotation gesture and released both touch points.
}

export type ViroDragEvent = {
  dragToPos: Viro3DPoint;
  source: ViroSource;
};

export type ViroPlatformEvent = {
  platformInfoViro: ViroPlatformInfo;
};

export type ViroCollisionEvent = {
  viroTag: string;
  collidedPoint: Viro3DPoint;
  collidedNormal: Viro3DPoint;
};

/**
 * Platform information for the current device.
 *
 * | |iOS Cardboard|Android Cardboard| Daydream | GearVR
 * |-------------------|---------------|---------------|---------------|---------------|
 * |Platform|gvr|gvr|gvr|ovr-mobile|
 * |Headset|cardboard|cardboard|daydream|gearvr|
 * |Controller|cardboard|cardboard|daydream|gearvr|
 */
export type ViroPlatformInfo = {
  platform: ViroPlatformTypes;
  /** @deprecated */
  vrPlatform: ViroPlatformTypes;
  headset: ViroHeadsetTypes;
  controller: ViroControllerTypes;
};

export enum ViroPlatformTypes {
  GVR = "gvr",
  GEAR_VR = "ovr-mobile",
  QUEST = "quest",
}

export enum ViroHeadsetTypes {
  CARDBOARD = "cardboard",
  DAYDREAM = "daydream",
  GEARVR = "gearvr",
}

export enum ViroControllerTypes {
  CARDBOARD = "cardboard",
  DAYDREAM = "daydream",
  GEARVR = "gearvr",
}

export type ViroCameraTransformEvent = {
  cameraTransform: number[];
};

export type ViroPlatformUpdateEvent = {
  platformInfoViro: ViroPlatformInfo;
};

export type ViroCameraTransform = {
  /** @deprecated The cameraTransform key will be deprecated in a future release */
  cameraTransform: {
    position: Viro3DPoint;
    rotation: ViroRotation;
    forward: Viro3DPoint;
    up: Viro3DPoint;
  };
  position: Viro3DPoint;
  rotation: ViroRotation;
  forward: Viro3DPoint;
  up: Viro3DPoint;
};

export type ViroExitViroEvent = {};

export type ViroErrorEvent = {
  error: Error;
};

/** ===========================================================================
 * Quest / OpenXR Hand Tracking Types (M4)
 * ============================================================================ */

export type ViroJoint = {
  position: Viro3DPoint;
  /** Sphere radius representing finger pad size (meters). */
  radius: number;
};

export type ViroHandJoints = {
  wrist: ViroJoint;
  thumbMetacarpal: ViroJoint;
  thumbProximal: ViroJoint;
  thumbDistal: ViroJoint;
  thumbTip: ViroJoint;
  indexMetacarpal: ViroJoint;
  indexProximal: ViroJoint;
  indexIntermediate: ViroJoint;
  indexDistal: ViroJoint;
  indexTip: ViroJoint;
  middleMetacarpal: ViroJoint;
  middleProximal: ViroJoint;
  middleIntermediate: ViroJoint;
  middleDistal: ViroJoint;
  middleTip: ViroJoint;
  ringMetacarpal: ViroJoint;
  ringProximal: ViroJoint;
  ringIntermediate: ViroJoint;
  ringDistal: ViroJoint;
  ringTip: ViroJoint;
  littleMetacarpal: ViroJoint;
  littleProximal: ViroJoint;
  littleIntermediate: ViroJoint;
  littleDistal: ViroJoint;
  littleTip: ViroJoint;
};

export type ViroHandPinchEvent = {
  hand: "left" | "right";
  /** World-space position of the pinch point (midpoint between thumb tip and index tip). */
  position: Viro3DPoint;
  /** Pinch strength [0..1] from XR_FB_hand_tracking_aim, or 1.0 on pinch-complete fallback. */
  pinchStrength: number;
};

/**
 * Skeletal hand data dispatched via onHandUpdate (Meta Quest), up to 30 times a
 * second. Positions are in metres in scene coordinates. null when the hand is
 * not tracked.
 */
export type ViroHandUpdateEvent = {
  left: ViroHandJoints | null;
  right: ViroHandJoints | null;
};

/** ===========================================================================
 * Viro Animation Events
 * ============================================================================ */
export type ViroAnimationStartEvent = {};
export type ViroAnimationFinishEvent = {};

/** ===========================================================================
 * Viro Loading Events
 * ============================================================================ */
export type ViroLoadStartEvent = {};
export type ViroLoadEndEvent = {
  success: boolean;
};
export type ViroLoadErrorEvent = ViroErrorEvent;

/** ===========================================================================
 * Viro 360 Video Events
 * ============================================================================ */
export type ViroVideoBufferStartEvent = {};
export type ViroVideoBufferEndEvent = {};
export type ViroVideoUpdateTimeEvent = {
  currentTime: number;
  totalTime: number;
};
export type ViroVideoErrorEvent = ViroErrorEvent;
export type ViroVideoFinishEvent = ViroErrorEvent;

/** ===========================================================================
 * Viro Animated Component Events
 * ============================================================================ */
export type ViroAnimatedComponentStartEvent = {};
export type ViroAnimatedComponentFinishEvent = {};

/** ===========================================================================
 * Viro AR Anchor Events
 * ============================================================================ */

/**
 * Classification of detected planes.
 * iOS 12+ provides ML-based classification via ARKit.
 * Android provides basic inference from plane orientation.
 */
export type ViroARPlaneClassification =
  | "None"
  | "Wall"
  | "Floor"
  | "Ceiling"
  | "Table"
  | "Seat"
  | "Door"
  | "Window"
  | "Unknown";

/**
 * Alignment of detected planes with respect to gravity.
 */
export type ViroARPlaneAlignment =
  | "Horizontal"
  | "HorizontalUpward"
  | "HorizontalDownward"
  | "Vertical";

/**
 * Represents an AR anchor detected in the real world.
 */
export type ViroAnchor = {
  anchorId: string;
  type: "anchor" | "plane" | "image" | "mesh";
  position: [number, number, number];
  rotation: [number, number, number]; // In degrees
  scale: [number, number, number];
  // Plane-specific properties (present when type === "plane")
  center?: [number, number, number];
  width?: number;
  height?: number;
  alignment?: ViroARPlaneAlignment;
  classification?: ViroARPlaneClassification;
  vertices?: Array<[number, number, number]>;
  // Image-specific properties (present when type === "image")
  trackingMethod?: string;
};

export type ViroAnchorFoundMap = ViroAnchor;
export type ViroAnchorUpdatedMap = ViroAnchor;

export type ViroARAnchorRemovedEvent = {
  anchor: ViroAnchor;
};
export type ViroARAnchorUpdatedEvent = {
  anchorUpdatedMap: ViroAnchorUpdatedMap;
  anchor: ViroAnchor;
};
export type ViroARAnchorFoundEvent = {
  anchorFoundMap: ViroAnchorFoundMap;
  anchor: ViroAnchor;
};

/** ===========================================================================
 * Viro AR Plane Events
 * ============================================================================ */
export type ViroPlaneUpdatedMap = ViroAnchor;
export type ViroPlaneUpdatedEvent = any;
export type ViroARPlaneSizes = any;

/** ===========================================================================
 * Viro AR Hit Test
 * ============================================================================ */
export type ViroCameraARHitTestEvent = {
  hitTestResults: ViroARHitTestResult[];
  cameraOrientation: number[];
};
export type ViroCameraARHitTest = {
  hitTestResults: ViroARHitTestResult[];
  cameraOrientation: {
    position: Viro3DPoint;
    rotation: ViroRotation;
    forward: Viro3DPoint;
    up: Viro3DPoint;
  };
};

export type ViroARHitTestResult = {
  type:
    | "ExistingPlaneUsingExtent"
    | "ExistingPlane"
    | "EstimatedHorizontalPlane"
    | "FeaturePoint"
    | "DepthPoint";
  transform: {
    position: Viro3DPoint;
    rotation: ViroRotation;
    scale: Viro3DPoint;
  };
  hasDepthData: boolean;
  depthValue?: number;
  depthConfidence?: number;
  depthSource?: "lidar" | "monocular" | "arcore" | "none";

  /** @internal - Hit result ID for anchor creation, auto-generated */
  _hitResultId?: string;
};

/**
 * What `ViroARScene.createAnchoredNode` returns for the anchor it made. Nothing
 * can be attached to it, and the transform is the one at creation.
 */
export type ViroARNodeReference = {
  /** Unique identifier for the node */
  nodeId: string;

  /** React tag for the native view */
  reactTag: number;

  /** ID of the associated AR anchor */
  anchorId?: string;

  /** Transform of the anchor when it was created */
  transform?: {
    position: Viro3DPoint;
    rotation: ViroRotation;
    scale: Viro3DPoint;
  };
};

export type ViroARPointCloudUpdateEvent = {
  pointCloud: ViroARPointCloud;
};

export type ViroARPointCloud = any;

/**
 * Why an AR session could not start (ViroARSceneNavigator's onARSessionError).
 * Android reports ARCore's startup errors; iOS reports a denied camera and a
 * device without world tracking.
 */
export type ViroARSessionErrorCode =
  | "CAMERA_PERMISSIONS_NOT_GRANTED"
  | "AR_NOT_SUPPORTED"
  | "ARCORE_NOT_SUPPORTED"
  | "ARCORE_NOT_INSTALLED"
  | "ARCORE_USER_DECLINED_INSTALL"
  | "ARCORE_NEEDS_UPDATE"
  | "ARCORE_SDK_NEEDS_UPDATE"
  | "ARCORE_TRANSIENT"
  | "ARCORE_UNKNOWN";

export type ViroARSessionError = {
  error: ViroARSessionErrorCode;
  /** The platform's own description, for logs; may be empty. */
  message: string;
};

export type ViroTrackingUpdatedEvent = {
  state: ViroTrackingState;
  reason: ViroTrackingReason;
};

export type ViroTrackingState =
  | ViroTrackingStateConstants.TRACKING_NORMAL
  | ViroTrackingStateConstants.TRACKING_LIMITED
  | ViroTrackingStateConstants.TRACKING_UNAVAILABLE;

export type ViroTrackingReason =
  | ViroARTrackingReasonConstants.TRACKING_REASON_NONE
  | ViroARTrackingReasonConstants.TRACKING_REASON_EXCESSIVE_MOTION
  | ViroARTrackingReasonConstants.TRACKING_REASON_INSUFFICIENT_FEATURES
  | ViroARTrackingReasonConstants.TRACKING_REASON_INSUFFICIENT_LIGHT
  | ViroARTrackingReasonConstants.TRACKING_REASON_RELOCALIZING;

export type ViroAmbientLightUpdateEvent = {
  ambientLightInfo: ViroAmbientLightInfo;
};

export type ViroAmbientLightInfo = {
  intensity: number; // TODO: This might not be right
  color: string;
};

export type ViroWorldOrigin = {
  position: Viro3DPoint;
  rotation: ViroRotation;
};

export type ViroNativeTransformUpdateEvent = {
  position: Viro3DPoint;
};

export type ViroControllerStatusEvent = {
  controllerStatus: ViroControllerStatus;
  source: ViroSource;
};

export type ViroControllerStatus = any;

/** ===========================================================================
 * Viro AR Portal Events
 * ============================================================================ */
export type ViroPortalEnterEvent = any;
export type ViroPortalExitEvent = any;

/** ===========================================================================
 * Viro Sound Events
 * ============================================================================ */
export type ViroSoundFinishEvent = any;

/** ===========================================================================
 * Viro Cloud Anchor Events
 * ============================================================================ */

/**
 * State of a cloud anchor operation.
 * Maps to GARCloudAnchorState (iOS) and Anchor.CloudAnchorState (Android)
 */
export type ViroCloudAnchorState =
  | "None"
  | "Success"
  | "ErrorInternal"
  | "TaskInProgress"
  | "ErrorNotAuthorized"
  | "ErrorResourceExhausted"
  | "ErrorHostingDatasetProcessingFailed"
  | "ErrorCloudIdNotFound"
  | "ErrorResolvingSdkVersionTooOld"
  | "ErrorResolvingSdkVersionTooNew"
  | "ErrorHostingServiceUnavailable"
  /*
   * The ReactVision provider's host, resolve or scan was cancelled through
   * cancelCloudAnchorOperations(), for example by leaving a co-location session.
   */
  | "ErrorCancelled"
  /*
   * The five below come from the ReactVision provider rather than ARCore, and
   * were missing here while native already emitted them: the state crosses the
   * bridge as an untyped string, so nothing failed to compile and a caller
   * switching on this union silently missed every one of them.
   *
   * ErrorResolvingLocalizationNoMatch is the common one on phones — the 30
   * second SIFT window closing without two consistent matches. It says the
   * anchor was not recognised from here, not that it does not exist.
   */
  | "ErrorNetworkFailure"
  | "ErrorAuthenticationFailed"
  | "ErrorHostingInsufficientVisualFeatures"
  | "ErrorResolvingLocalizationNoMatch"
  | "ErrorAnchorExpired"
  /**
   * Emitted by JS platform guards, never by native: the running platform has no
   * cloud anchor path at all (Quest, visionOS). Distinct from a failure — there
   * was nothing to attempt.
   */
  | "ErrorNotSupported";

/**
 * Unified AR provider — controls both cloud anchors and geospatial anchors.
 */
export type ViroProvider = "none" | "arcore" | "reactvision";

/** @deprecated Use ViroProvider */
export type ViroCloudAnchorProvider = ViroProvider;

/**
 * Represents a cloud-hosted AR anchor.
 *
 * `position`/`rotation` are always in world coordinates at resolve time — how
 * that world pose was originally anchored depends on how the anchor was
 * hosted: `hostCloudAnchor()` ties it to a hand-placed physical anchor;
 * `finishScan()` (room/building-scale scans, no placed anchor) ties it to a
 * self-defined location frame instead (origin at the scan's camera-position
 * centroid, oriented by the first keyframe's heading). Callers do not need to
 * know which one produced a given `cloudAnchorId` — both resolve to the same
 * world-space shape.
 */
export type ViroCloudAnchor = {
  /** The local anchor ID */
  anchorId: string;
  /** The cloud anchor ID (assigned after successful hosting) */
  cloudAnchorId?: string;
  /** Current state of the cloud anchor */
  state: ViroCloudAnchorState;
  /** Position in world coordinates */
  position: [number, number, number];
  /** Rotation in degrees */
  rotation: [number, number, number];
  /** Scale */
  scale: [number, number, number];
  /**
   * Opaque CSV-encoded transform for this resolved anchor (WS-C). Pass it
   * straight into `loadWorldMeshFromFile()` as `resolvedTransform` to attach
   * a mesh snapshot hosted alongside this anchor. Treat as opaque; do not
   * parse or construct this value.
   */
  resolvedTransform?: string;
};

/**
 * Result of a host cloud anchor operation.
 * Includes anchor's world-space position and rotation for cross-device relocalization.
 */
export type ViroHostCloudAnchorResult = {
  success: boolean;
  cloudAnchorId?: string;
  error?: string;
  state: ViroCloudAnchorState;
  /** Anchor position in world space [x, y, z] */
  position?: [number, number, number];
  /** Anchor rotation in degrees [rx, ry, rz] - Euler angles */
  rotation?: [number, number, number];
  /**
   * What the host measured, pass or fail. A host that succeeds with `storedFeatures` below
   * `recommendedStoredFeatures` makes an anchor that resolves unreliably, so an app can ask
   * for another scan. Absent with the ARCore provider. The renderer keeps one record for the
   * last host, so two hosts running at once can report each other's numbers.
   */
  diagnostics?: ViroScanDiagnostics;
};

/**
 * Result of a finishScan() operation (WS-A room/building-scale scan, the
 * counterpart to ViroHostCloudAnchorResult for scans with no placed anchor).
 */
export type ViroFinishScanResult = {
  success: boolean;
  cloudAnchorId?: string;
  /**
   * Opaque token identifying the location frame this scan was hosted in.
   * Pass it straight into snapshotWorldMeshToFile() if attaching a mesh —
   * there is no placed anchor to derive one from otherwise. Treat as opaque;
   * do not parse or construct this value.
   */
  locationTransform?: string;
  error?: string;
  /**
   * What the coverage gate measured, when it is the reason this failed.
   *
   * The message is a sentence for a person; this is the same verdict in numbers, so an app can
   * say which one fell short instead of repeating "insufficient scan quality".
   */
  diagnostics?: ViroScanDiagnostics;
};

/**
 * How a scan is doing while it is still going.
 *
 * Safe to poll on a timer: the renderer reads the keyframe buffer's camera poses and
 * triangulates nothing.
 */
export type ViroScanStatus = {
  /** False when no ReactVision provider is configured — nothing is being scanned. */
  available: boolean;
  /** True between startScan() and finishScan(). */
  scanning?: boolean;
  keyframes?: number;
  /** Keyframe pairs at least 3 cm apart — the same measure the coverage gate applies. */
  viewpointPairs?: number;
  /**
   * Bounding-box diagonal of the camera path so far.
   *
   * Not the number the gate finally checks, which is the spread of the *triangulated points*
   * and only exists after finishScan(). Walking a wider path is what produces a wider cloud,
   * but treat this as guidance, not as a prediction.
   */
  cameraSpreadMeters?: number;
  minKeyframes?: number;
  minViewpointPairs?: number;
  minSpreadMeters?: number;
  meetsKeyframes?: boolean;
  meetsViewpointPairs?: boolean;
  meetsSpread?: boolean;
  /**
   * Points triangulated from the scan so far, and the count hosting needs.
   * Sent by renderers that triangulate while scanning; absent from older ones.
   */
  triangulatedPoints?: number;
  minTriangulatedPoints?: number;
  error?: string;
};

/** The measurements behind the last host, scan-based or anchor-placed, pass or fail. */
export type ViroScanDiagnostics = {
  /** False until a host has finished or failed in this session. */
  valid: boolean;
  keyframes?: number;
  triangulatedPoints?: number;
  viewpointPairs?: number;
  /** Spread of the triangulated points — the number the gate compared. */
  spreadMeters?: number;
  minPoints?: number;
  minViewpointPairs?: number;
  minSpreadMeters?: number;
  /**
   * Features the anchor stores, what the resolver matches against. 0 when a gate refused
   * the host before extraction. Below `minStoredFeatures` the host fails; below
   * `recommendedStoredFeatures` it succeeds but resolves unreliably. Absent from renderers
   * older than these fields.
   */
  storedFeatures?: number;
  minStoredFeatures?: number;
  recommendedStoredFeatures?: number;
};

/**
 * Result of loadVPSMap(). success is false when the bytes didn't parse as a
 * supported map — truncated, empty, or an unsupported format/version.
 */
export type ViroVPSMapLoadResult = {
  success: boolean;
  error?: string;
};

/**
 * One camera image for a VPS visual query (captureVPSQueryFrame()): the latest
 * AR frame's luma plane as a base64 JPEG, in the camera sensor's native
 * orientation, with the pinhole intrinsics of that image (pixels).
 */
export type ViroVPSQueryFrame = {
  image: string;
  width: number;
  height: number;
  fx: number;
  fy: number;
  cx: number;
  cy: number;
  /**
   * The camera's sensor pose when this frame was taken (16 numbers, opaque):
   * what a server-mode fix for the image is paired with
   * (reportVPSServerFix()). Absent from older native builds.
   */
  worldFromCamera?: number[];
};

export type ViroVPSQueryFrameResult =
  | ({ success: true } & ViroVPSQueryFrame)
  | { success: false; error: string };

/**
 * The latest continuous VPS localisation result against a map loaded with
 * loadVPSMap(), polled on a timer — a stand-in for an onLocalized event;
 * see getVPSLocalization().
 */
export type ViroVPSLocalizationResult = {
  /** False when no ReactVision provider is configured. */
  available: boolean;
  /** True while a map is loaded (between loadVPSMap() and unloadVPSMap()), or a server-mode session runs. */
  loaded?: boolean;
  /** "server" during a server-mode session (startVPSServerSession()), else "device". */
  mode?: "device" | "server";
  /**
   * True once the smoothed pose estimate has accepted at least one pair of
   * agreeing localisation hits. renderPose is only present once this is true.
   */
  converged?: boolean;
  /** Inlier count from the most recent raw localisation hit, whether or not it was accepted into the smoothed estimate. */
  lastHitInliers?: number;
  /** Reprojection RMS (pixels) from the most recent raw localisation hit. */
  lastHitReprojRms?: number;
  /**
   * The smoothed T_map_world applied to the current camera pose, as 16
   * comma-separated floats (column-major VROMatrix4f::getArray() order) —
   * the same encoding resolveCloudAnchor()/finishScan() use elsewhere.
   * Treat as opaque; only present when converged is true.
   */
  renderPose?: string;
  /**
   * The location's map frame in this session's world: the inverse of the
   * smoothed T_map_world, in the same encoding. It is the shared frame when
   * devices of different families meet in a VPS location
   * (`vpsLocationFrameSource`). Only present when converged is true, and
   * absent on native builds from before it was added.
   */
  worldFromMap?: string;
  error?: string;
};

/**
 * Result of snapshotWorldMeshToFile() (WS-C). filePath points at a local
 * cache file — pass it straight into rvUploadAsset() to persist it as a
 * cloud anchor asset.
 */
export type ViroWorldMeshSnapshotResult = {
  success: boolean;
  filePath?: string;
  error?: string;
};

/**
 * Result of loadWorldMeshFromFile() (WS-C). success is false if there was no
 * AR scene, world mesh was not enabled (see setWorldMeshEnabled), or the
 * file was malformed.
 */
export type ViroWorldMeshLoadResult = {
  success: boolean;
  error?: string;
};

/**
 * Result of a resolve cloud anchor operation. See {@link ViroCloudAnchor} for
 * how `anchor`'s pose relates to the original hosting method.
 */
export type ViroResolveCloudAnchorResult = {
  success: boolean;
  anchor?: ViroCloudAnchor;
  error?: string;
  state: ViroCloudAnchorState;
};

/**
 * Result of an add anchor operation.
 * The anchorId can be used with hostCloudAnchor for cloud persistence.
 * Includes pose data: position [x,y,z] and cameraRotation (user's viewing orientation at anchor creation).
 */
export type ViroAddAnchorResult = {
  success: boolean;
  anchorId?: string;
  error?: string;
  /** Position as [x, y, z] */
  position?: [number, number, number];
  /** Camera rotation at anchor creation time as quaternion [x, y, z, w] */
  cameraRotation?: [number, number, number, number];
};

/**
 * Progress of a cloud anchor resolve, from `getCloudAnchorStatus()`.
 *
 * `message` is the useful field: resolving passes through downloading the
 * anchor, looking for it, and holding after a first match, and only the message
 * separates "never seen" from "seen once" — which is the difference between a
 * hopeless spot and one worth standing still in.
 */
export type ViroCloudAnchorStatus = {
  /** False when nothing is resolving; the other fields are then empty. */
  active: boolean;
  /** 0 to 1, monotonic within one resolve. */
  progress: number;
  message: string;
};

/**
 * Result of `rvCreateSharedFrame()` / `rvJoinSharedFrame()` (CL-H).
 *
 * `transform` is the same opaque, column-major CSV a resolved cloud anchor
 * returns, so a shared frame and a cloud anchor are interchangeable downstream.
 */
export type ViroSharedFrameResult = {
  success: boolean;
  /** UUID of the underlying platform anchor. */
  frameId?: string;
  transform?: string;
  error?: string;
};

/**
 * Fired by `<ViroARCloudAnchor>` once a cloud anchor has localised and its
 * location frame is established.
 *
 * `transform` is the same opaque token as `ViroCloudAnchor.resolvedTransform`.
 * Feed it to `parseLocationTransform()` when converting coordinates for another
 * device, or pass it straight into `loadWorldMeshFromFile()` for a mesh.
 */
export type ViroLocalizedEvent = {
  cloudAnchorId: string;
  /** Frame origin in this session's world coordinates. */
  position: [number, number, number];
  /** Frame orientation, Euler degrees. */
  rotation: [number, number, number];
  scale: [number, number, number];
  transform: string;
};

/**
 * @deprecated Never fired. The `onCloudAnchorStateChange` prop this typed was
 * declared on `ViroARSceneNavigator` and never wired to anything — no handler,
 * no native event constant on either platform — so an app that set it heard
 * nothing. The prop was removed in 3.0.1; this type is kept exported so an
 * existing import does not break, and will go in the next major.
 *
 * Cloud anchor state is available without it, and always was:
 *
 * - `hostCloudAnchor()` and `resolveCloudAnchor()` resolve with `state` on the
 *   result, which is the outcome this event would have reported.
 * - `rvGetCloudAnchor(anchorId)` returns the current state of a known anchor,
 *   for polling one you did not just host or resolve.
 */
export type ViroCloudAnchorStateChangeEvent = {
  anchorId: string;
  cloudAnchorId?: string;
  state: ViroCloudAnchorState;
  error?: string;
};

/** ===========================================================================
 * Viro Geospatial API Events and Types
 * ============================================================================ */

/** @deprecated Use ViroProvider */
export type ViroGeospatialAnchorProvider = ViroProvider;

/**
 * Earth tracking state.
 * Maps to GARSessionEarthState (iOS) and Earth.EarthState (Android)
 */
export type ViroEarthTrackingState =
  | "Enabled"
  | "Paused"
  | "Stopped"
  | "Localizing";

/**
 * State of an AR session recording. The same four values on every platform: the iOS bridge
 * returns them directly and the Android bridge maps its Java enum onto them.
 *
 * Web is not in the list on purpose: ViroARSceneNavigator.web.tsx exposes no imperative API at
 * all, so there is no getRecordingStatus to call there rather than one that answers "Unsupported".
 */
export type ViroRecordingStatus =
  | "None"
  | "Recording"
  | "IOError"
  | "Unsupported";

/**
 * Options of `ViroARSceneNavigator.startRecording()`.
 */
export type ViroRecordingOptions = {
  /**
   * Also record the device's depth (`depth/` PNGs and `depth` lines in session.jsonl). Needs
   * the navigator's `depthCaptureEnabled` prop and a device that measures depth; without
   * either, the recording is made without depth. A recording with more than about 54 minutes of
   * depth cannot be uploaded: it needs two files per frame and the upload zip holds at most
   * 65535 entries.
   *
   * @default false
   */
  depth?: boolean;
  /**
   * false writes session.jsonl only (pose-only mode), for a caller whose video already comes
   * from startVideoRecording running in parallel. iOS only (fork).
   *
   * @default true
   */
  recordVideo?: boolean;
  /**
   * video.mp4's container rotation follows the interface orientation the take started in.
   * false keeps the portrait 90. session.jsonl's header reports it as `video_rotation`.
   * iOS only (fork).
   *
   * @default false
   */
  videoFollowsOrientation?: boolean;
  /**
   * Longest sensor exposure while recording, in seconds (for example `1 / 60`). In low
   * light the camera exposes for up to a whole frame (1/30 s), and turning the phone then
   * smears every photo; a cap trades that blur for noise, which ViroScan filters. iOS 16
   * and later; ARCore cannot set the exposure, so Android ignores it.
   */
  maxExposure?: number;
  /**
   * Turn the torch on while recording. It lights only a few metres and moves with the
   * phone, which changes the shading between photos: it helps close-up scans in the dark
   * and hurts wide ones. On Android it reconfigures ARCore once, before the first frame.
   *
   * @default false
   */
  torch?: boolean;
  /**
   * Video codec. `"hevc"` keeps more detail of noisy low-light video at the same bitrate,
   * where the device has an HEVC encoder; otherwise the recording falls back to H.264 and
   * its header says so.
   *
   * @default "h264"
   */
  codec?: "h264" | "hevc";
  /**
   * Video bitrate in bits per second.
   *
   * @default 11000000
   */
  bitrate?: number;
  /**
   * Also capture high-resolution stills while the camera moves (every 20 cm or 8 degrees,
   * at most twice a second) under `stills/`, which ViroScan prefers to video frames for
   * photogrammetry. iOS 16 and later; ignored on Android.
   *
   * @default false
   */
  stills?: boolean;
};

/**
 * Options of `startVideoRecording()`, the recorder that has sound. iOS only (fork); elsewhere
 * they are ignored with a warning.
 */
export type ViroVideoRecordingOptions = {
  /**
   * Video bitrate in bits per second.
   *
   * @default 11000000
   */
  bitrate?: number;
  /**
   * Whether the objects the scene draws are in the video. false records the camera picture
   * alone, framed and zoomed as on screen, with the same sound.
   *
   * @default true
   */
  burnInObjects?: boolean;
};

/** A camera format of this phone, from `getSupportedARVideoFormats()`. */
export type ViroARVideoFormat = {
  /** What the navigator's `videoFormatId` takes. Stable for one phone model and iOS version. */
  id: string;
  /** Size of the camera image, in the sensor's landscape orientation. */
  width: number;
  height: number;
  framesPerSecond: number;
  /** The lens, as AVFoundation names it: "AVCaptureDeviceTypeBuiltInWideAngleCamera" and so on. */
  captureDeviceType: string;
  videoHDRSupported: boolean;
  /** ARKit recommends this format for `takeHighResolutionPhoto()` and `stills`. */
  recommendedForHighResolutionCapture: boolean;
};

/**
 * The camera's conditions for a scan at the last frame, from
 * `ViroARSceneNavigator.getCaptureConditions()`: use it to tell the user to add light or
 * move slower while recording. Fields the platform cannot give are left out.
 */
export type ViroCaptureConditions = {
  /** False until the AR session has delivered a frame; every other field is then absent. */
  valid: boolean;
  /** Sensor exposure of the last frame, in seconds. */
  exposureSec?: number;
  /** Sensor sensitivity (ISO). iOS 16 and later, and Android. */
  iso?: number;
  /** Ambient light estimate, in `lightUnit`. */
  lightIntensity?: number;
  /** `"lumen"`: ARKit's ambient intensity (about 1000 when well lit). `"pixel"`: ARCore's pixel intensity (0 to 1, about 0.5 when well lit). */
  lightUnit?: "lumen" | "pixel";
  trackingNormal?: boolean;
  /** How fast the camera is turning, smoothed over about 0.3 s. */
  angularSpeedDegPerSec?: number;
  /**
   * Motion blur the current turning speed gives at this exposure, in pixels of a 1440 px
   * wide photo (the width ViroScan uses). Above about 3 px photos lose detail.
   */
  predictedBlurPx?: number;
  /** Exposure (1/45 s or longer) or the light estimate says the scene is dark. */
  dark?: boolean;
};

/**
 * What `ViroARSceneNavigator.stopRecording()` resolves to, once video.mp4, session.jsonl and
 * any depth files are complete.
 */
export type ViroRecordingResult = {
  /** True when every file was written and closed and at least one frame was recorded. */
  success: boolean;
  /** Why the recording failed. Set whenever `success` is false. */
  error?: string;
  /** Seconds from the first to the last recorded frame. */
  durationSec: number;
  /** Camera frames recorded, one `pose` line each in session.jsonl. */
  frames: number;
  /** Depth frames written under `depth/`; 0 for a recording without depth. */
  depthFrames: number;
  /** `pose` lines carrying a GPS fix. */
  gpsFixes: number;
  /** High-resolution stills written under `stills/` (iOS, with `stills: true`). */
  stills?: number;
  /** Size in bytes of every file the recording wrote, when known. */
  bytes?: number;
};

/**
 * VPS (Visual Positioning System) availability at a location.
 */
export type ViroVPSAvailability = "Available" | "Unavailable" | "Unknown";

/**
 * Type of geospatial anchor.
 */
export type ViroGeospatialAnchorType = "WGS84" | "Terrain" | "Rooftop";

/**
 * Quaternion representation [x, y, z, w] in East-Up-South (EUS) coordinate frame.
 */
export type ViroQuaternion = [number, number, number, number];

/**
 * The camera's geospatial pose including location, orientation, and accuracy.
 */
export type ViroGeospatialPose = {
  /** Latitude in degrees */
  latitude: number;
  /** Longitude in degrees */
  longitude: number;
  /** Altitude in meters above the WGS84 ellipsoid */
  altitude: number;
  /** Heading in degrees (0 = North, 90 = East) */
  heading: number;
  /** Orientation quaternion [x, y, z, w] in EUS frame */
  quaternion: ViroQuaternion;
  /** Horizontal accuracy in meters (95% confidence) */
  horizontalAccuracy: number;
  /** Vertical accuracy in meters (95% confidence) */
  verticalAccuracy: number;
  /** Heading accuracy in degrees (95% confidence) */
  headingAccuracy: number;
  /** Orientation yaw accuracy in degrees (95% confidence) */
  orientationYawAccuracy: number;
};

/**
 * Represents a geospatial anchor in the AR session.
 */
export type ViroGeospatialAnchor = {
  /** Unique identifier for this anchor */
  anchorId: string;
  /** Type of geospatial anchor */
  type: ViroGeospatialAnchorType;
  /** Latitude in degrees */
  latitude: number;
  /** Longitude in degrees */
  longitude: number;
  /** Altitude in meters */
  altitude: number;
  /** Heading in degrees */
  heading: number;
  /** Position in world coordinates [x, y, z] */
  position: [number, number, number];
};

/**
 * Result of checking geospatial mode support.
 */
export type ViroGeospatialSupportResult = {
  supported: boolean;
  error?: string;
};

/**
 * Result of checking whether only approximate location is granted (WS-D).
 * When true, horizontalAccuracy will stay coarse and geospatial tracking
 * will never leave "Localizing" — surface an explicit error instead of
 * waiting on it to resolve on its own.
 */
export type ViroLocationAccuracyResult = {
  reduced: boolean;
  error?: string;
};

/**
 * Result of getting Earth tracking state.
 */
export type ViroEarthTrackingStateResult = {
  state: ViroEarthTrackingState;
  error?: string;
};

/**
 * Result of getting the camera geospatial pose.
 */
export type ViroGeospatialPoseResult = {
  success: boolean;
  pose?: ViroGeospatialPose;
  error?: string;
};

/**
 * Result of checking VPS availability.
 */
export type ViroVPSAvailabilityResult = {
  availability: ViroVPSAvailability;
  error?: string;
};

/**
 * Result of creating a geospatial anchor.
 */
export type ViroCreateGeospatialAnchorResult = {
  success: boolean;
  anchor?: ViroGeospatialAnchor;
  error?: string;
};

/** ===========================================================================
 * Viro Scene Semantics API Types
 * ============================================================================ */

/**
 * Semantic labels for scene classification.
 * Each pixel in the camera feed can be classified into one of these categories.
 */
export type ViroSemanticLabel =
  | "unlabeled"
  | "sky"
  | "building"
  | "tree"
  | "road"
  | "sidewalk"
  | "terrain"
  | "structure"
  | "object"
  | "vehicle"
  | "person"
  | "water";

/**
 * Semantic label fractions representing the percentage of pixels
 * for each label in the current frame.
 * Keys are semantic label names, values are fractions between 0.0 and 1.0.
 */
export type ViroSemanticLabelFractions = {
  unlabeled: number;
  sky: number;
  building: number;
  tree: number;
  road: number;
  sidewalk: number;
  terrain: number;
  structure: number;
  object: number;
  vehicle: number;
  person: number;
  water: number;
};

/**
 * Result of checking semantic mode support.
 */
export type ViroSemanticSupportResult = {
  supported: boolean;
  error?: string;
};

/**
 * Result of getting semantic label fractions.
 */
export type ViroSemanticLabelFractionsResult = {
  success: boolean;
  fractions?: ViroSemanticLabelFractions;
  error?: string;
};

/**
 * Result of getting a specific semantic label fraction.
 */
export type ViroSemanticLabelFractionResult = {
  success: boolean;
  fraction: number;
  error?: string;
};

// ===========================================================================
// Monocular Depth Estimation Types
// ===========================================================================

/**
 * Result of checking monocular depth support.
 */
export type ViroMonocularDepthSupportResult = {
  supported: boolean;
  error?: string;
};

/**
 * Result of checking if monocular depth model is available (bundled).
 */
export type ViroMonocularDepthModelAvailableResult = {
  available: boolean;
  error?: string;
};

/**
 * Result of checking monocular depth preference.
 */
export type ViroMonocularDepthPreferenceResult = {
  preferred: boolean;
  error?: string;
};

/**
 * A CPU copy of the current AR frame's whole depth map. Pixels are row-major
 * in the depth image's own axes (+x along a row, +y down the image), which
 * cover the same field of view as the camera image.
 */
export type ViroDepthMap = {
  /** "lidar" (iOS LiDAR), "monocular" (on-device depth model) or "arcore" (ARCore Depth API). */
  source: "lidar" | "monocular" | "arcore";
  width: number;
  height: number;
  /** Metres along the optical axis, width * height values; 0 means no estimate. */
  depth: Float32Array;
  confidenceWidth: number;
  confidenceHeight: number;
  /** Confidence in [0, 1], confidenceWidth * confidenceHeight values. Absent when the source gives none. */
  confidence?: Float32Array;
  /** Pinhole intrinsics in depth-image pixels; absent when unknown (monocular). */
  intrinsics?: { fx: number; fy: number; cx: number; cy: number };
  /** Column-major 4x4 camera pose (+y up, -z forward) of the image the depth belongs to. */
  cameraToWorld: number[];
};

/**
 * Result of getDepthMap().
 */
export type ViroDepthMapResult = {
  success: boolean;
  depthMap?: ViroDepthMap;
  error?: string;
};

/**
 * Result of checking if depth occlusion is supported on this device.
 */
export type ViroDepthOcclusionSupportResult = {
  supported: boolean;
  minARCoreVersion?: string;
  error?: string;
};

/**
 * Result of checking geospatial setup prerequisites.
 */
export type ViroGeospatialSetupStatusResult = {
  geospatialSupported: boolean;
  locationServicesAvailable: boolean;
  apiKeyConfigured: boolean;
  arCoreVersion?: string;
  error?: string;
};

/**
 * Result of getting the current render zoom factor.
 */
export type ViroRenderZoomResult = {
  zoomFactor: number;
  error?: string;
};

/**
 * Result of getting the maximum render zoom factor.
 */
export type ViroMaxRenderZoomResult = {
  maxZoomFactor: number;
  error?: string;
};

// ===========================================================================
// Frame Streaming Types (for Gemini Vision integration)
// ===========================================================================

/**
 * Configuration for AR frame streaming.
 */
export type ViroFrameStreamConfig = {
  /** Enable/disable frame streaming */
  enabled: boolean;
  /** Target output width in pixels (e.g., 640) */
  width: number;
  /** Target output height in pixels (e.g., 480) */
  height: number;
  /** Target frames per second (1-5, default: 5) */
  fps: number;
  /** JPEG compression quality (0.0-1.0, default: 0.7) */
  quality: number;
  /**
   * When true (default), every frame event carries the base64 JPEG in
   * `imageData`. When false, events are metadata-only (~300 bytes) and image
   * bytes are fetched on demand via getFrameData(frameId) -- only frames that
   * are actually used pay the bridge cost.
   */
  includeImageData?: boolean;
  /** Per-frame native debug logging (default: false). */
  verbose?: boolean;
  /**
   * How frames are turned upright (fork >= 2.61.77). 'portrait' (default):
   * always turned 90° clockwise, whatever way the phone is held, so `width`
   * and `height` are the portrait request. 'interface': turned to match the
   * interface orientation, so a frame is upright to the scene in landscape
   * too, and in landscape its size is the request transposed. Intrinsics and
   * jpegToARTransform stay in the pre-rotation landscape space either way;
   * `rotationDegrees` on each frame is the one number that maps back to it.
   */
  orientation?: "portrait" | "interface";

  // ── Hi-res keyframe variant (fork >= 2.61.65) ─────────────────────────
  // A second, high-resolution JPEG of each streamed frame — same aspect
  // and crop proportions as the small stream (jpegToARTransform is
  // identical; only dimensions/intrinsics differ) — kept for only the
  // newest hiResRingDepth frames. For reconstruction/texturing keyframes:
  // the shared stream stays small for the detector while banking pulls
  // sharp frames via getFrameDataWithOptions(frameId, {variant:'hires'}).

  /** Enable the eager hi-res second encode (default: false). */
  hiResEnabled?: boolean;
  /** Long-side cap of the hi-res variant in pixels (default: 1920). */
  hiResMaxDimension?: number;
  /** JPEG quality of the hi-res variant (default: 0.85). */
  hiResQuality?: number;
  /** How many recent frames keep their hi-res JPEG (default: 4). */
  hiResRingDepth?: number;
  /**
   * Container format of the hi-res variant (fork >= 2.61.70): 'heic'
   * halves bytes at equal quality (hardware encoder); silently falls
   * back to JPEG when unavailable. Check the `format` field on the
   * getFrameDataWithOptions result for what a frame actually holds.
   * @default 'jpeg'
   */
  hiResFormat?: "jpeg" | "heic";

  // ── Text legibility (fork >= 2.61.70, iOS) ────────────────────────────
  // Throttled on-device OCR (Vision fast path) attaches textBlockCount /
  // textMeanConfidence / textMaxHeight to frame events — the live
  // "label in frame but unreadable, hold closer" signal. Android: field
  // shape reserved (ML Kit Text Recognition v2, bundled), not built.

  /** Run throttled on-device text recognition (default: false). */
  textLegibilityEnabled?: boolean;
  /** Minimum interval between OCR samples in ms (default: 1000). */
  textLegibilityIntervalMs?: number;
};

/** Options for getFrameDataWithOptions (fork >= 2.61.65). */
export type ViroFrameDataOptions = {
  /** 'hires' returns the high-resolution variant (errors if unavailable). */
  variant?: "hires";
  /**
   * Include this frame's LiDAR depth map: base64 float32 meters in
   * AR-IMAGE space (not JPEG space) plus arIntrinsics / arImage size /
   * jpegToARTransform for sampling it.
   */
  includeDepth?: boolean;
  /**
   * Depth encoding (fork >= 2.61.70): 'uint16mm' packs uint16
   * millimeters (0 = no data, clamped to 65.535m) at half the bytes.
   * The result's `depthFormat` field reports what was returned.
   * @default 'float32'
   */
  depthFormat?: "float32" | "uint16mm";
};

/**
 * Result of an on-demand getFrameData(frameId) fetch.
 * `imageData` is absent when the frame was evicted from the native ring
 * buffer (see `error`).
 */
/** Render zoom moved by a native pinch (fork >= 2.61.73). Throttled while the
    fingers move; one more with `final: true` on release. */
export type ViroRenderZoomChangedEvent = {
  zoom: number;
  maxZoom: number;
  final: boolean;
};

/** A tap on the AR picture (iOS, fork >= 2.62.0-rc.3). */
export type ViroCameraTapEvent = {
  /** Where on the view, in points. */
  x: number;
  y: number;
  /** The same place on the camera's own unrotated image, 0-1, with the render
      zoom undone: what AVCaptureDevice.focusPointOfInterest takes. */
  imageX: number;
  imageY: number;
};

export type ViroFrameDataResult = {
  frameId: string;
  /** Base64 JPEG. Absent when the frame is no longer available. */
  imageData?: string;
  timestamp?: number;
  /** Wall-clock shutter time, ms since epoch (fork >= 2.61.72). Frame age
      measured from here includes the encode and the bridge. */
  capturedAtEpochMs?: number;
  sessionId?: number;
  width?: number;
  height?: number;
  error?: string;

  // ── getFrameDataWithOptions extras (fork >= 2.61.65) ──────────────────
  /** ARCamera exposure duration (seconds) — the motion-blur signal. */
  exposureDuration?: number;
  /** True when rotationDegrees is 90. Kept for consumers that predate it. */
  rotatedToPortrait?: boolean;
  /**
   * Clockwise turn, in degrees, from the landscape sensor crop to this image
   * (fork >= 2.61.77): 90 portrait, 0 landscape with the home edge on the
   * right, 180 landscape with it on the left, 270 upside down. Absent on
   * older forks: read `rotatedToPortrait ? 90 : 0`.
   */
  rotationDegrees?: 0 | 90 | 180 | 270;
  /** Flat 9 row-major JPEG-space intrinsics for the RETURNED variant. */
  intrinsics?: number[];
  /** Base64 float32 depth (meters), AR-image space, row-major, unpadded. */
  depthData?: string;
  depthWidth?: number;
  depthHeight?: number;
  /** Flat 9 row-major AR-image-space intrinsics (for depth sampling). */
  arIntrinsics?: number[];
  arImageWidth?: number;
  arImageHeight?: number;
  /** Flat 9 affine: landscape JPEG UV -> AR image UV. */
  jpegToARTransform?: number[];

  // ── Lighting stats (fork >= 2.61.69): Y-plane histogram truth ─────────
  /** Mean luma, 0-1 over the pixel format's nominal range. */
  lumaMean?: number;
  /** 5th / 95th percentile luma, 0-1. */
  lumaP05?: number;
  lumaP95?: number;
  /** Fraction of sampled pixels at/above the clip threshold (blown). */
  clippedFraction?: number;
  /** Fraction of sampled pixels at/below the crush threshold (lost). */
  crushedFraction?: number;
  /** ARCamera exposureOffset (EV from calibrated) — darkness strain. */
  exposureOffset?: number;
  /** ARKit light estimate riders (absent when no estimate). */
  ambientIntensity?: number;
  ambientColorTemperature?: number;

  /** Depth confidence (fork >= 2.61.69): base64 uint8 per depth pixel,
      row-major, unpadded, same dims as depthData. 0=low 1=med 2=high. */
  depthConfidenceData?: string;

  // ── fork >= 2.61.70 ───────────────────────────────────────────────────
  /** Laplacian variance of the sampled luma plane (squared 8-bit luma
      units). Higher = sharper; motion blur and defocus both crush it.
      Rides with the lighting stats. */
  sharpness?: number;
  /** Container format of imageData: 'heic' only for hi-res frames
      encoded with hiResFormat: 'heic'. Absent on old clients. */
  format?: "jpeg" | "heic";
  /** Encoding of depthData ('float32' meters | 'uint16mm'). Absent on
      old clients (always float32 there). */
  depthFormat?: "float32" | "uint16mm";
  /** Text legibility (present only when this frame was OCR-sampled). */
  textBlockCount?: number;
  textMeanConfidence?: number;
  textMaxConfidence?: number;
  /** Tallest text observation's height, normalized 0-1 upright. */
  textMaxHeight?: number;
};

/**
 * AR tracking state for frame events.
 */
export type ViroFrameTrackingState = "normal" | "limited" | "notAvailable";

/**
 * Camera intrinsics for the JPEG image.
 * Includes crop offsets applied during scale+crop encoding.
 */
export type ViroFrameIntrinsics = {
  /** Focal length X (in JPEG pixels) */
  fx: number;
  /** Focal length Y (in JPEG pixels) */
  fy: number;
  /** Principal point X (in JPEG pixels, crop-adjusted) */
  cx: number;
  /** Principal point Y (in JPEG pixels, crop-adjusted) */
  cy: number;
};

/**
 * Event payload for AR frame updates.
 * Contains the JPEG image and all data needed for 2D→3D mapping.
 */
export type ViroFrameEvent = {
  /** Unique ID for this capture (use with resolveDetections) */
  frameId: string;
  /** ARFrame timestamp */
  timestamp: number;
  /** Session ID (increments on AR session reset/relocalization) */
  sessionId: number;

  /** Base64-encoded JPEG image data */
  imageData: string;
  /** Exact image width in pixels */
  width: number;
  /** Exact image height in pixels */
  height: number;

  /** Camera intrinsics mapped to JPEG dimensions with crop offsets */
  intrinsics: ViroFrameIntrinsics;

  /** Camera pose at capture time (4x4 matrix, 16 elements, column-major) */
  cameraToWorld: number[];

  /**
   * Transform: JPEG normalized UV (0-1) → AR image normalized UV (0-1)
   * Use this to map JPEG coords back to AR image space (e.g., for depth lookup)
   * Format: [a, b, 0, c, d, 0, tx, ty, 1] (3x3 affine matrix as flat array)
   */
  jpegToARTransform: number[];

  /** True when rotationDegrees is 90. Kept for consumers that predate it. */
  rotatedToPortrait?: boolean;
  /**
   * Clockwise turn, in degrees, from the landscape sensor crop to this image
   * (fork >= 2.61.77): 90 portrait, 0 landscape with the home edge on the
   * right, 180 landscape with it on the left, 270 upside down. `intrinsics`
   * and `jpegToARTransform` are in the PRE-rotation landscape space.
   */
  rotationDegrees?: 0 | 90 | 180 | 270;

  /** Current AR tracking state */
  trackingState: ViroFrameTrackingState;
  /** Wall-clock shutter time, ms since epoch (fork >= 2.61.72). */
  capturedAtEpochMs?: number;

  // ── Lighting stats (fork >= 2.61.69, optional) ────────────────────────
  /** ARCamera exposure duration (seconds) — the motion-blur proxy. */
  exposureDuration?: number;
  /** Mean / p05 / p95 luma, 0-1 over the format's nominal range. */
  lumaMean?: number;
  lumaP05?: number;
  lumaP95?: number;
  /** Fractions at the clip / crush thresholds (glare, lost shadows). */
  clippedFraction?: number;
  crushedFraction?: number;
  /** ARCamera exposureOffset (EV from calibrated). */
  exposureOffset?: number;
  /** ARKit light estimate riders (absent when no estimate). */
  ambientIntensity?: number;
  ambientColorTemperature?: number;

  // ── fork >= 2.61.70 (optional) ────────────────────────────────────────
  /** Laplacian variance of the sampled luma plane — the direct blur
      measurement (rides with the lighting stats). */
  sharpness?: number;
  /** Latest throttled OCR sample (textLegibilityEnabled). The sample is
      usually a slightly older frame — textSampleAgeMs says how much. */
  textBlockCount?: number;
  textMeanConfidence?: number;
  textMaxConfidence?: number;
  /** Tallest text observation's height, normalized 0-1 upright — the
      "big enough to read" signal for hold-closer coaching. */
  textMaxHeight?: number;
  textSampleFrameId?: string;
  textSampleAgeMs?: number;
};

/**
 * Resolution method used for 2D→3D detection mapping.
 * Listed in order of preference/accuracy.
 */
export type ViroDetectionMethod =
  | "lidar" // Most accurate (0.95 confidence), uses stored LiDAR depth
  | "raycast_geometry" // Highest raycast (0.95), hits actual plane mesh
  | "mono" // Monocular depth (0.7), estimated on demand from the captured frame (iOS, monoDepthResolveEnabled)
  | "raycast_infinite" // High raycast (0.85), extends beyond detected plane bounds
  | "raycast_estimated" // Lower raycast (0.6), hits estimated plane (can shift)
  | "pointcloud"; // Fallback (0.3-0.6), uses stored feature points

/**
 * Result of resolving a single 2D detection point to 3D.
 */
export type ViroDetectionResult = {
  /** Input point (normalized 0-1 UV in JPEG space) */
  input: { x: number; y: number };
  /** Whether resolution succeeded */
  ok: boolean;
  /** World position [x, y, z] (valid if ok === true) */
  worldPos?: [number, number, number];
  /** Confidence level (0-1, varies by method) */
  confidence?: number;
  /** Resolution method used */
  method?: ViroDetectionMethod;
  /** Error message if resolution failed (ok === false) */
  error?: string;
  /**
   * The world-space ray through this pixel at capture pose (iOS, fork >=
   * 2.61.72). Present on every result: an unresolved point can still be
   * triangulated against a later sighting, and a resolved position should
   * lie on this ray.
   */
  ray?: { origin: [number, number, number]; direction: [number, number, number] };
  /**
   * How many guessed rungs (infinite/estimated plane, point cloud) were
   * refused because they disagreed with the monocular depth at this pixel
   * (iOS, `monoDepthResolveEnabled`). Absent when zero.
   */
  gated?: number;
  /** The scale ARKit's points gave the depth model for this point (iOS,
      `monoDepthScaleEnabled`). Absent when none was measured. */
  monoScale?: number;
  /** Every source's own answer, best first, for a point that asked with
      `sources` (iOS, fork). It never changes the result itself. */
  sources?: ViroDetectionSource[];
} & ViroDetectionSurface;

/** The surface that a raycast hit (iOS, fork). Absent for depth and points. */
export type ViroDetectionSurface = {
  /** World-space normal, one unit long. */
  normal?: [number, number, number];
  /** The `anchorId` of the detected plane. Absent for an estimated plane. */
  planeId?: string;
  /** What ARKit says the plane is. Absent when it does not know. */
  planeType?: "wall" | "floor" | "ceiling" | "table" | "seat" | "window" | "door";
};

/** What one source says about a point, apart from the others. */
export type ViroDetectionSource = {
  method: ViroDetectionMethod;
  worldPos: [number, number, number];
} & ViroDetectionSurface;

/**
 * A point to resolve: normalized 0-1 UV in the frame stream's JPEG space.
 * `box` (same space, [xmin, ymin, xmax, ymax]) is optional and lets the
 * monocular path run on a crop around the detection (`monoDepthCropEnabled`).
 */
export type ViroResolvePoint = {
  x: number;
  y: number;
  box?: [number, number, number, number];
  /**
   * Also give every source's own answer (iOS, fork). For a group of points on
   * one surface: take the same source for all, because two sources differ by
   * some centimetres.
   */
  sources?: boolean;
  /**
   * The scale that the caller knows for the depth model in this room (iOS,
   * fork). It is used only to check the guessed surfaces when ARKit's own
   * points give no scale. No answer is scaled by it.
   */
  monoScale?: number;
};

/** A square in a frame: middle in 0-1, `size` = half its side / picture width. */
export type ViroPatchPlace = { x: number; y: number; size: number };

/**
 * Result of resolving detections using capture-time data.
 */
export type ViroDetectionResolutionResult = {
  /** The frameId that was used for resolution */
  frameId: string;
  /** Array of resolution results (same order as input points) */
  results: ViroDetectionResult[];
  /** Error message if the entire operation failed */
  error?: string;
};
