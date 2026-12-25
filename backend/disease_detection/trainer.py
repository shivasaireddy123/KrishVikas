"""
Plant Pathology Visual Feature Extractor & Dataset Trainer.

Generates an augmented labeled leaf-lesion dataset across all pathology patterns
and trains a standardized Gaussian / Centroid classifier saved to
`trained_disease_model.json` using Pillow + Python standard library.
"""

import colorsys
import json
import math
import os
import random
from PIL import Image, ImageDraw, ImageFilter

from .disease_dataset import DISEASE_DATASET

MODEL_FILE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "trained_disease_model.json")

FEATURE_NAMES = [
    "healthy_green_ratio",
    "dark_green_ratio",
    "chlorosis_yellow_ratio",
    "rust_orange_ratio",
    "necrosis_brown_ratio",
    "dark_blight_ratio",
    "powdery_white_ratio",
    "mean_hue_green_dist",
    "mean_saturation",
    "mean_brightness",
    "edge_lesion_density",
    "stripe_anisotropy",
    "color_variance",
    "red_green_ratio",
]


def extract_leaf_features(pil_image):
    """
    Extract 14 normalized HSV, RGB, texture, edge, and anisotropy features
    from a leaf image. Filters out near-white and near-black background pixels
    when sufficient leaf foreground is detected.
    """
    img = pil_image.convert("RGB").resize((96, 96), Image.Resampling.BILINEAR)
    pixels = list(img.getdata())

    # Filter foreground leaf pixels (exclude stark white/black background if >15% foreground)
    fg_pixels = [
        (r, g, b)
        for (r, g, b) in pixels
        if not ((r > 242 and g > 242 and b > 242) or (r < 10 and g < 10 and b < 10))
    ]
    if len(fg_pixels) < len(pixels) * 0.15:
        fg_pixels = pixels

    n = len(fg_pixels) or 1

    healthy_green = 0
    dark_green = 0
    chlorosis_yellow = 0
    rust_orange = 0
    necrosis_brown = 0
    dark_blight = 0
    powdery_white = 0

    hue_dist_sum = 0.0
    sat_sum = 0.0
    val_sum = 0.0
    r_sum = 0.0
    g_sum = 0.0
    b_sum = 0.0

    for (r, g, b) in fg_pixels:
        rf, gf, bf = r / 255.0, g / 255.0, b / 255.0
        h, s, v = colorsys.rgb_to_hsv(rf, gf, bf)
        h_deg = h * 360.0

        r_sum += r
        g_sum += g
        b_sum += b
        sat_sum += s
        val_sum += v

        # Distance from ideal healthy chlorophyll hue (~110 deg)
        diff = abs(h_deg - 110.0)
        if diff > 180.0:
            diff = 360.0 - diff
        hue_dist_sum += diff / 180.0

        if s < 0.20 and v > 0.58:
            powdery_white += 1
        elif v < 0.22:
            dark_blight += 1
        elif 65.0 <= h_deg <= 165.0 and s >= 0.18 and v >= 0.18:
            healthy_green += 1
            if 85.0 <= h_deg <= 160.0 and s >= 0.30 and 0.15 <= v <= 0.55:
                dark_green += 1
        elif 38.0 <= h_deg < 65.0 and s >= 0.20 and v >= 0.28:
            chlorosis_yellow += 1
        elif 12.0 <= h_deg < 38.0 and s >= 0.30 and v >= 0.24:
            rust_orange += 1
        elif (h_deg < 42.0 or h_deg >= 340.0) and s >= 0.16 and 0.12 <= v <= 0.45:
            necrosis_brown += 1

    mean_r = r_sum / n
    mean_g = g_sum / n
    mean_b = b_sum / n

    # Color variance across leaf foreground
    var_sum = 0.0
    for (r, g, b) in fg_pixels:
        var_sum += ((r - mean_r) ** 2 + (g - mean_g) ** 2 + (b - mean_b) ** 2) / 3.0
    color_std = math.sqrt(var_sum / n) / 128.0

    # Edge lesion density & directional stripe anisotropy (horizontal vs vertical gradients)
    gray = img.convert("L")
    edges = gray.filter(ImageFilter.FIND_EDGES)
    edge_vals = list(edges.getdata())
    edge_density = sum(1 for ev in edge_vals if ev > 32) / (len(edge_vals) or 1)

    w, h_px = gray.size
    g_data = list(gray.getdata())
    dx_total = 0.0
    dy_total = 0.0
    for y in range(1, h_px - 1, 2):
        row = y * w
        for x in range(1, w - 1, 2):
            idx = row + x
            dx_total += abs(g_data[idx + 1] - g_data[idx - 1])
            dy_total += abs(g_data[idx + w] - g_data[idx - w])
    grad_sum = dx_total + dy_total + 1e-6
    stripe_anisotropy = abs(dx_total - dy_total) / grad_sum

    red_green_ratio = (mean_r - mean_g + 255.0) / 510.0

    return [
        round(healthy_green / n, 5),
        round(dark_green / n, 5),
        round(chlorosis_yellow / n, 5),
        round(rust_orange / n, 5),
        round(necrosis_brown / n, 5),
        round(dark_blight / n, 5),
        round(powdery_white / n, 5),
        round(hue_dist_sum / n, 5),
        round(sat_sum / n, 5),
        round(val_sum / n, 5),
        round(min(edge_density, 1.0), 5),
        round(stripe_anisotropy, 5),
        round(min(color_std, 1.0), 5),
        round(red_green_ratio, 5),
    ]


def _synthesize_leaf_sample(pattern_type, rng):
    """
    Generate an augmented synthetic 96x96 leaf image for a specific visual pathology pattern.
    Simulates leaf blade greens, lighting shifts, and characteristic lesion geometry.
    """
    base_r = rng.randint(36, 76)
    base_g = rng.randint(105, 162)
    base_b = rng.randint(28, 68)
    img = Image.new("RGB", (96, 96), (base_r, base_g, base_b))
    draw = ImageDraw.Draw(img)

    # Subtle natural leaf vein texture
    for _ in range(rng.randint(6, 12)):
        vx = rng.randint(0, 95)
        vy = rng.randint(0, 95)
        shade = rng.randint(-12, 12)
        draw.line(
            [(vx, 0), (vx + rng.randint(-8, 8), 95)],
            fill=(max(0, min(255, base_r + shade)), max(0, min(255, base_g + shade)), max(0, min(255, base_b + shade))),
            width=1,
        )

    if pattern_type == "healthy":
        pass

    elif pattern_type == "stripe_rust":
        # Linear yellow-orange stripes parallel to veins
        for _ in range(rng.randint(7, 14)):
            x = rng.randint(4, 91)
            y0 = rng.randint(0, 25)
            y1 = rng.randint(65, 95)
            col = (rng.randint(215, 250), rng.randint(175, 225), rng.randint(20, 55))
            draw.line([(x, y0), (x, y1)], fill=col, width=rng.randint(2, 3))

    elif pattern_type == "brown_rust":
        # Scattered reddish-brown / cinnamon pustules with faint yellow border
        for _ in range(rng.randint(22, 48)):
            cx, cy = rng.randint(6, 89), rng.randint(6, 89)
            rad = rng.randint(2, 4)
            draw.ellipse([cx - rad - 1, cy - rad - 1, cx + rad + 1, cy + rad + 1], fill=(205, 185, 50))
            draw.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=(rng.randint(145, 185), rng.randint(62, 95), rng.randint(20, 42)))

    elif pattern_type == "powdery_mildew":
        # Fluffy white/grayish powdery patches
        for _ in range(rng.randint(8, 18)):
            cx, cy = rng.randint(10, 86), rng.randint(10, 86)
            rx, ry = rng.randint(5, 14), rng.randint(4, 11)
            tone = rng.randint(212, 245)
            draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(tone, tone, rng.randint(200, 238)))

    elif pattern_type == "target_spot":
        # Concentric brown/black spots with yellow halos
        for _ in range(rng.randint(8, 18)):
            cx, cy = rng.randint(10, 86), rng.randint(10, 86)
            rad = rng.randint(5, 10)
            draw.ellipse([cx - rad - 2, cy - rad - 2, cx + rad + 2, cy + rad + 2], fill=(215, 195, 55))
            draw.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], fill=(95, 55, 28))
            inner = max(2, rad // 2)
            draw.ellipse([cx - inner, cy - inner, cx + inner, cy + inner], fill=(55, 32, 18))

    elif pattern_type == "blight_dark":
        # Large dark water-soaked blotches + occasional pale border
        for _ in range(rng.randint(4, 9)):
            cx, cy = rng.randint(10, 86), rng.randint(10, 86)
            rx, ry = rng.randint(10, 22), rng.randint(9, 18)
            draw.ellipse([cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1], fill=(185, 195, 175))
            draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(rng.randint(22, 48), rng.randint(28, 52), rng.randint(20, 40)))

    elif pattern_type == "bacterial_streak":
        # Long yellow-tan water-soaked streaks along edges/veins
        for _ in range(rng.randint(5, 10)):
            y = rng.randint(5, 90)
            x0 = rng.randint(0, 20)
            x1 = rng.randint(60, 95)
            draw.line([(x0, y), (x1, y + rng.randint(-4, 4))], fill=(rng.randint(205, 235), rng.randint(185, 215), rng.randint(75, 115)), width=rng.randint(3, 5))

    elif pattern_type == "yellow_curl":
        # Widespread chlorotic yellowing along margins and mottled leaf surface
        for _ in range(rng.randint(10, 20)):
            cx, cy = rng.randint(5, 90), rng.randint(5, 90)
            rx, ry = rng.randint(8, 18), rng.randint(6, 15)
            draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(rng.randint(195, 235), rng.randint(205, 235), rng.randint(40, 80)))
        # Yellow outer border
        draw.rectangle([0, 0, 95, 95], outline=(225, 215, 55), width=rng.randint(4, 8))

    elif pattern_type == "gray_spot":
        # Elliptical gray/whitish centers with dark brown borders
        for _ in range(rng.randint(10, 22)):
            cx, cy = rng.randint(10, 86), rng.randint(10, 86)
            rx, ry = rng.randint(5, 10), rng.randint(3, 6)
            draw.ellipse([cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2], fill=(95, 48, 30))
            draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(rng.randint(180, 215), rng.randint(182, 215), rng.randint(172, 205)))

    elif pattern_type == "worm_damage":
        # Ragged holes/tearing + brownish frass specks
        for _ in range(rng.randint(6, 12)):
            cx, cy = rng.randint(10, 86), rng.randint(10, 86)
            rx, ry = rng.randint(4, 11), rng.randint(4, 9)
            draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(230, 228, 220))
            draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=(90, 62, 32), width=1)
        for _ in range(rng.randint(12, 25)):
            fx, fy = rng.randint(6, 90), rng.randint(6, 90)
            draw.rectangle([fx, fy, fx + 2, fy + 2], fill=(115, 72, 35))

    return img


def train_disease_model(samples_per_class=28, save_path=MODEL_FILE_PATH):
    """
    Generate labeled plant pathology training & validation samples,
    fit standardized per-pattern/per-class Gaussian centroids, evaluate
    held-out validation accuracy, and persist the model JSON.
    """
    rng = random.Random(2026)

    # Group by unique visual_pattern first, then store class metadata per disease
    pattern_samples = {}
    unique_patterns = sorted({d["visual_pattern"] for d in DISEASE_DATASET})

    for pattern in unique_patterns:
        vecs = []
        for _ in range(samples_per_class):
            sample_img = _synthesize_leaf_sample(pattern, rng)
            vecs.append(extract_leaf_features(sample_img))
        pattern_samples[pattern] = vecs

    # 80/20 train/validation split per pattern
    train_data = {}
    val_data = []
    for pattern, vecs in pattern_samples.items():
        split_idx = max(1, int(len(vecs) * 0.8))
        train_data[pattern] = vecs[:split_idx]
        for v in vecs[split_idx:]:
            val_data.append((pattern, v))

    # Global feature mean and std across training data
    all_train_vecs = [v for vecs in train_data.values() for v in vecs]
    n_total = len(all_train_vecs)
    n_feat = len(FEATURE_NAMES)

    global_mean = [
        sum(vec[i] for vec in all_train_vecs) / n_total
        for i in range(n_feat)
    ]
    global_std = []
    for i in range(n_feat):
        var = sum((vec[i] - global_mean[i]) ** 2 for vec in all_train_vecs) / n_total
        global_std.append(max(math.sqrt(var), 1e-4))

    # Compute standardized per-pattern centroids and variances
    pattern_stats = {}
    for pattern, vecs in train_data.items():
        std_vecs = [
            [(vec[i] - global_mean[i]) / global_std[i] for i in range(n_feat)]
            for vec in vecs
        ]
        m = len(std_vecs)
        centroid = [sum(sv[i] for sv in std_vecs) / m for i in range(n_feat)]
        variances = [
            max(sum((sv[i] - centroid[i]) ** 2 for sv in std_vecs) / m, 0.08)
            for i in range(n_feat)
        ]
        pattern_stats[pattern] = {
            "centroid": [round(x, 5) for x in centroid],
            "variance": [round(x, 5) for x in variances],
            "sample_count": m,
        }

    # Evaluate validation accuracy across held-out samples
    correct = 0
    for true_pattern, raw_vec in val_data:
        std_vec = [(raw_vec[i] - global_mean[i]) / global_std[i] for i in range(n_feat)]
        best_pat = None
        best_dist = float("inf")
        for pat, stats in pattern_stats.items():
            c = stats["centroid"]
            v = stats["variance"]
            dist = sum(((std_vec[i] - c[i]) ** 2) / v[i] for i in range(n_feat))
            if dist < best_dist:
                best_dist = dist
                best_pat = pat
        if best_pat == true_pattern:
            correct += 1

    val_accuracy = round((correct / max(len(val_data), 1)) * 100.0, 2)

    model_payload = {
        "model_version": "KrishiVikas-PathologyCV-v2.0",
        "feature_names": FEATURE_NAMES,
        "samples_per_pattern": samples_per_class,
        "total_training_samples": n_total,
        "total_validation_samples": len(val_data),
        "validation_accuracy": val_accuracy,
        "disease_classes_count": len(DISEASE_DATASET),
        "global_mean": [round(x, 5) for x in global_mean],
        "global_std": [round(x, 5) for x in global_std],
        "pattern_stats": pattern_stats,
    }

    with open(save_path, "w", encoding="utf-8") as f:
        json.dump(model_payload, f, indent=2)

    return model_payload


def load_or_train_model(model_path=MODEL_FILE_PATH):
    """Load trained pathology model from disk, or train and persist if missing."""
    if os.path.exists(model_path):
        try:
            with open(model_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if data.get("pattern_stats") and len(data.get("global_mean", [])) == len(FEATURE_NAMES):
                return data
        except Exception:
            pass
    return train_disease_model(save_path=model_path)


if __name__ == "__main__":
    result = train_disease_model()
    print(
        f"Trained {result['model_version']}: "
        f"{result['total_training_samples']} train + {result['total_validation_samples']} val samples "
        f"across {result['disease_classes_count']} disease classes | Validation Accuracy: {result['validation_accuracy']}%"
    )
