"""
FindIt Smart Matcher (CLIP for images + Sentence-BERT for text + Location/Date filter).
"""

from datetime import datetime
import numpy as np
from PIL import Image
import torch
import open_clip
from sentence_transformers import SentenceTransformer

# Lazy-loaded models so they are only loaded once when needed
_text_model = None
_clip_model = None
_clip_preprocess = None
_device = "cuda" if torch.cuda.is_available() else "cpu"


def _load_models():
    """Load Sentence-BERT and CLIP models once into memory."""
    global _text_model, _clip_model, _clip_preprocess
    if _text_model is None:
        _text_model = SentenceTransformer("all-MiniLM-L6-v2")
    if _clip_model is None:
        _clip_model, _, _clip_preprocess = open_clip.create_model_and_transforms(
            "ViT-B-32", pretrained="laion2b_s34b_b79k", device=_device
        )
        _clip_model.eval()


def get_text_embedding(text: str) -> list[float]:
    """Turn a text description into a normalized Sentence-BERT vector."""
    _load_models()
    vec = _text_model.encode(text, normalize_embeddings=True)
    return vec.tolist()


def get_image_embedding(image_path: str) -> list[float]:
    """Turn an item photo into a normalized CLIP vector."""
    _load_models()
    image = _clip_preprocess(Image.open(image_path).convert("RGB")).unsqueeze(0).to(_device)
    with torch.no_grad():
        features = _clip_model.encode_image(image)
        features = features / features.norm(dim=-1, keepdim=True)
    return features.squeeze(0).cpu().numpy().tolist()


def cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    """Measure how similar two normalized vectors are (0.0 to 1.0)."""
    if not vec_a or not vec_b:
        return 0.0
    a = np.array(vec_a, dtype=np.float32)
    b = np.array(vec_b, dtype=np.float32)
    score = float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-8))
    return max(0.0, min(1.0, score))


def _dates_compatible(lost_date: str, found_date: str, buffer_days: int = 2) -> bool:
    """Allow a small buffer in case a student misremembers the exact day."""
    try:
        d_lost = datetime.strptime(lost_date, "%Y-%m-%d")
        d_found = datetime.strptime(found_date, "%Y-%m-%d")
        return (d_found - d_lost).days >= -buffer_days
    except ValueError:
        return True


def find_matches(new_item: dict, candidates: list[dict], threshold: float = 0.60) -> list[dict]:
    """
    Compare a new report against existing reports and return likely matches.
    Each item dict expects: id, type ('lost'|'found'), status, location, date,
    text_embedding, and optional image_embedding.
    """
    opposite_type = "found" if new_item["type"] == "lost" else "lost"
    results = []

    for cand in candidates:
        if cand.get("status") != "open" or cand.get("type") != opposite_type:
            continue

        # Date filter
        lost_d = new_item["date"] if new_item["type"] == "lost" else cand["date"]
        found_d = cand["date"] if new_item["type"] == "lost" else new_item["date"]
        if not _dates_compatible(lost_d, found_d):
            continue

        # Text & Image similarity
        text_score = cosine_similarity(new_item.get("text_embedding"), cand.get("text_embedding"))
        has_images = bool(new_item.get("image_embedding") and cand.get("image_embedding"))
        image_score = (
            cosine_similarity(new_item["image_embedding"], cand["image_embedding"])
            if has_images
            else 0.0
        )

        # Combine scores (50% image + 50% text when both have photos, otherwise text only)
        base_score = (0.5 * image_score + 0.5 * text_score) if has_images else text_score
        location_bonus = 0.08 if new_item.get("location") == cand.get("location") else 0.0
        final_score = min(1.0, base_score + location_bonus)

        if final_score >= threshold:
            results.append(
                {
                    "candidate_id": cand["id"],
                    "final_score": round(final_score * 100, 1),
                    "text_score": round(text_score * 100, 1),
                    "image_score": round(image_score * 100, 1) if has_images else None,
                    "same_location": location_bonus > 0,
                }
            )

    results.sort(key=lambda x: x["final_score"], reverse=True)
    return results


if __name__ == "__main__":
    print("Loading Sentence-BERT and testing two campus descriptions...")
    lost_sample = {
        "id": "lost-1",
        "type": "lost",
        "status": "open",
        "location": "J.J. Nortey",
        "date": "2026-12-23",
        "text_embedding": get_text_embedding("Black canvas backpack with laptop sleeve left near study desks"),
        "image_embedding": None,
    }
    found_sample = {
        "id": "found-1",
        "type": "found",
        "status": "open",
        "location": "J.J. Nortey",
        "date": "2026-12-23",
        "text_embedding": get_text_embedding("Dark rucksack found at quiet study zone with padded laptop pocket"),
        "image_embedding": None,
    }
    matches = find_matches(lost_sample, [found_sample], threshold=0.50)
    print("Sample match result:", matches)
