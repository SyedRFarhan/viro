//
//  VROFrameRingBuffer.mm
//  ViroReact
//
//  Ring buffer implementation for storing AR frame metadata.
//
//  Copyright © 2024 Viro Media. All rights reserved.
//

#import "VROFrameRingBuffer.h"

#pragma mark - VROFrameEntry Implementation

@implementation VROFrameEntry

/// rotationDegrees, or what rotatedToPortrait implies for an entry written
/// before the field existed.
- (int)effectiveRotationDegrees {
    if (_rotationDegrees != 0) return _rotationDegrees;
    return _rotatedToPortrait ? 90 : 0;
}

- (CGSize)landscapeJpegSize {
    int rotation = [self effectiveRotationDegrees];
    if (rotation == 90 || rotation == 270) {
        return CGSizeMake(_jpegSize.height, _jpegSize.width);
    }
    return _jpegSize;
}

// The JPEG is the landscape crop turned clockwise by the rotation, so the
// way back is the inverse turn. 90: a landscape point (U,V) sits at
// (1-V, U) in the JPEG, hence U = v, V = 1 - u (the mapping this code has
// always used for portrait).
- (void)landscapeU:(float *)outU v:(float *)outV fromJpegU:(float)u v:(float)v {
    switch ([self effectiveRotationDegrees]) {
        case 90:  *outU = v;        *outV = 1.0f - u; break;
        case 180: *outU = 1.0f - u; *outV = 1.0f - v; break;
        case 270: *outU = 1.0f - v; *outV = u;        break;
        default:  *outU = u;        *outV = v;        break;
    }
}

- (void)jpegU:(float *)outU v:(float *)outV fromLandscapeU:(float)u v:(float)v {
    switch ([self effectiveRotationDegrees]) {
        case 90:  *outU = 1.0f - v; *outV = u;        break;
        case 180: *outU = 1.0f - u; *outV = 1.0f - v; break;
        case 270: *outU = v;        *outV = 1.0f - u; break;
        default:  *outU = u;        *outV = v;        break;
    }
}

- (void)dealloc {
    // Release retained CVPixelBuffer if present
    if (_depthBuffer) {
        CVPixelBufferRelease(_depthBuffer);
        _depthBuffer = nil;
    }
    if (_confidenceBuffer) {
        CVPixelBufferRelease(_confidenceBuffer);
        _confidenceBuffer = nil;
    }
}

@end


#pragma mark - VROFrameRingBuffer Implementation

@implementation VROFrameRingBuffer {
    NSMutableDictionary<NSString *, VROFrameEntry *> *_entries;
    NSMutableArray<NSString *> *_order;  // FIFO order for eviction
    NSUInteger _capacity;
    NSInteger _sessionId;
}

- (instancetype)initWithCapacity:(NSUInteger)capacity {
    self = [super init];
    if (self) {
        _capacity = capacity;
        _entries = [NSMutableDictionary dictionaryWithCapacity:capacity];
        _order = [NSMutableArray arrayWithCapacity:capacity];
        _sessionId = 0;
    }
    return self;
}

- (void)addEntry:(VROFrameEntry *)entry {
    @synchronized(self) {
        // Evict oldest entries if at capacity
        while (_order.count >= _capacity) {
            NSString *oldest = _order.firstObject;
            VROFrameEntry *oldEntry = _entries[oldest];

            // Release depth buffer before removing entry
            if (oldEntry.depthBuffer) {
                CVPixelBufferRelease(oldEntry.depthBuffer);
                oldEntry.depthBuffer = nil;
            }

            [_entries removeObjectForKey:oldest];
            [_order removeObjectAtIndex:0];
        }

        // Set session ID on the entry
        entry.sessionId = _sessionId;

        // Add new entry
        _entries[entry.frameId] = entry;
        [_order addObject:entry.frameId];
    }
}

- (VROFrameEntry *)entryForFrameId:(NSString *)frameId {
    @synchronized(self) {
        return _entries[frameId];
    }
}

- (void)incrementSessionId {
    @synchronized(self) {
        _sessionId++;
    }
}

- (NSInteger)currentSessionId {
    @synchronized(self) {
        return _sessionId;
    }
}

@end
