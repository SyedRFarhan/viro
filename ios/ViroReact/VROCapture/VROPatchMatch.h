//
//  VROPatchMatch.h
//  ViroReact
//
//  Finds a small piece of one camera picture in another. Plain C++ with no
//  Apple type, so it can be compiled and measured on a Mac.
//

#ifndef VROPatchMatch_h
#define VROPatchMatch_h

#include <algorithm>
#include <cmath>
#include <cstdint>

/// A patch is kSide x kSide grey values, 1 to 255. 0 means outside the picture.
static const int kVROPatchSide = 48;
static const int kVROPatchCells = kVROPatchSide * kVROPatchSide;

struct VROGrayImage {
    const uint8_t *pixels;
    int width;
    int height;
    int stride;
};

/// Cuts the square around (u, v), 0 to 1 in the picture. `half` is half of its
/// side as a part of the picture's WIDTH. Each cell is the mean of the pixels
/// it covers, so a near and a far view of one thing give similar patches.
static inline void VROSamplePatch(const VROGrayImage &image, float u, float v, float half, uint8_t *out) {
    const float side = 2.0f * half * image.width;
    const float cell = side / kVROPatchSide;
    const float x0 = u * image.width - side * 0.5f, y0 = v * image.height - side * 0.5f;
    const int n = std::max(1, std::min(8, (int)std::ceil(cell)));
    for (int row = 0; row < kVROPatchSide; row++) {
        for (int col = 0; col < kVROPatchSide; col++) {
            float sum = 0.0f;
            bool inside = true;
            for (int j = 0; j < n && inside; j++) {
                for (int i = 0; i < n; i++) {
                    const float x = x0 + (col + (i + 0.5f) / n) * cell - 0.5f;
                    const float y = y0 + (row + (j + 0.5f) / n) * cell - 0.5f;
                    if (!(x >= 0.0f && y >= 0.0f && x < image.width - 1 && y < image.height - 1)) {
                        inside = false;
                        break;
                    }
                    const int xi = (int)x, yi = (int)y;
                    const float a = x - xi, b = y - yi;
                    const uint8_t *p = image.pixels + (size_t)yi * image.stride + xi;
                    const uint8_t *q = p + image.stride;
                    sum += (p[0] * (1 - a) + p[1] * a) * (1 - b) + (q[0] * (1 - a) + q[1] * a) * b;
                }
            }
            out[row * kVROPatchSide + col] =
                inside ? (uint8_t)std::max(1.0f, std::min(255.0f, std::round(sum / (n * n)))) : 0;
        }
    }
}

/// How alike two patches are: 1 = the same up to brightness and contrast,
/// 0 = nothing in common. -1 when there is nothing to compare: too little of
/// the patch is inside both pictures, or one of them has no shapes in it.
static inline float VROComparePatches(const uint8_t *a, const uint8_t *b) {
    double sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
    int n = 0;
    for (int i = 0; i < kVROPatchCells; i++) {
        if (a[i] == 0 || b[i] == 0) continue;
        const double x = a[i], y = b[i];
        sa += x; sb += y; saa += x * x; sbb += y * y; sab += x * y;
        n++;
    }
    if (n < kVROPatchCells * 3 / 4) return -1.0f;
    const double va = saa / n - (sa / n) * (sa / n), vb = sbb / n - (sb / n) * (sb / n);
    // Under 3 grey steps of contrast there is only noise: a plain wall.
    if (va < 9.0 || vb < 9.0) return -1.0f;
    return (float)((sab / n - (sa / n) * (sb / n)) / std::sqrt(va * vb));
}

#endif /* VROPatchMatch_h */
