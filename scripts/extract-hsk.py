#!/usr/bin/env python3
"""Trích xuất dữ liệu từ vựng HSK 1–3 (chuẩn 3.0) và tệp MP3 từ .apkg ra JSON tĩnh."""

from __future__ import annotations

import html
import json
import os
from pathlib import Path
import re
import sqlite3
import tempfile
import zipfile

ROOT_DIR = Path(__file__).resolve().parent.parent
APKG_PATH = ROOT_DIR / "hsk_source" / "HSK_1-9_30_for_Vietnamsese.apkg"
DATA_DIR = ROOT_DIR / "src" / "data"
AUDIO_ROOT = ROOT_DIR / "public" / "audio"

WORDS_PER_LESSON = 20
LEVEL_SPECS = [
    {"level": 1, "suffix": "::HSK1", "expected_words": 300, "total_lessons": 15},
    {"level": 2, "suffix": "::HSK2", "expected_words": 200, "total_lessons": 10},
    {"level": 3, "suffix": "::HSK3", "expected_words": 500, "total_lessons": 25},
]

# Bổ sung duy nhất trường HanViet bị trống trong nguồn theo chốt duyệt của người dùng
HANVIET_FALLBACK = {
    "丢": "Điêu",
}

SOUND_RE = re.compile(r"\[sound:([^\]]+)\]")
TAG_RE = re.compile(r"<[^>]+>")
ENTITY_RE = re.compile(r"&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);")


def clean_text(raw: str | None) -> str:
    """Loại bỏ thẻ [sound:...], thẻ HTML, giải mã HTML entities và gom khoảng trắng."""
    if not raw:
        return ""
    text = SOUND_RE.sub("", raw)
    text = TAG_RE.sub(" ", text)
    for _ in range(2):
        unescaped = html.unescape(text)
        if unescaped == text:
            break
        text = unescaped
    return re.sub(r"\s+", " ", text).strip()


def extract_sound_name(raw: str | None) -> str | None:
    """Lấy tên tệp âm thanh đầu tiên trong thẻ [sound:...]."""
    if not raw:
        return None
    match = SOUND_RE.search(raw)
    return match.group(1) if match else None


def clean_audio_dir(target_dir: Path) -> None:
    """Tạo thư mục âm thanh và dọn sạch file .mp3 cũ trước khi ghi mới."""
    target_dir.mkdir(parents=True, exist_ok=True)
    for existing in target_dir.glob("*.mp3"):
        existing.unlink()


def extract_all() -> None:
    if not APKG_PATH.is_file():
        raise FileNotFoundError(f"Không tìm thấy tệp nguồn: {APKG_PATH}")

    with zipfile.ZipFile(APKG_PATH, "r") as zf:
        names = set(zf.namelist())
        media_map = json.loads(zf.read("media").decode("utf-8"))
        rev_media = {orig_name: zip_key for zip_key, orig_name in media_map.items()}
        db_name = "collection.anki21" if "collection.anki21" in names else "collection.anki2"

        with tempfile.NamedTemporaryFile(delete=False, suffix=".sqlite") as tmp_file:
            tmp_file.write(zf.read(db_name))
            tmp_path = tmp_file.name

        con: sqlite3.Connection | None = None
        try:
            con = sqlite3.connect(tmp_path)
            cur = con.cursor()
            decks_json, models_json = cur.execute("SELECT decks, models FROM col").fetchone()
            decks = json.loads(decks_json)
            models = json.loads(models_json)
            model_fields = {
                int(mid): [field["name"] for field in model["flds"]]
                for mid, model in models.items()
            }

            total_words = 0
            total_lessons = 0
            total_mp3_files = 0
            total_mp3_bytes = 0
            diu_hanviet = None

            for spec in LEVEL_SPECS:
                level = spec["level"]
                suffix = spec["suffix"]
                expected_words = spec["expected_words"]
                expected_lessons = spec["total_lessons"]

                did = next(
                    (int(k) for k, d in decks.items() if d.get("name", "").endswith(suffix)),
                    None,
                )
                if did is None:
                    raise RuntimeError(f"Không tìm thấy deck {suffix} trong .apkg")

                rows = cur.execute(
                    """
                    SELECT DISTINCT n.id, n.mid, n.flds
                    FROM notes n
                    JOIN cards c ON c.nid = n.id
                    WHERE c.did = ?
                    ORDER BY c.due ASC, n.id ASC
                    """,
                    (did,),
                ).fetchall()

                if len(rows) != expected_words:
                    raise RuntimeError(
                        f"HSK {level}: kỳ vọng {expected_words} thẻ nhưng đọc được {len(rows)}"
                    )

                out_audio_dir = AUDIO_ROOT / f"hsk{level}"
                clean_audio_dir(out_audio_dir)

                words = []
                level_bytes = 0

                for idx, (_nid, mid, flds_str) in enumerate(rows, 1):
                    field_names = model_fields[mid]
                    record = dict(zip(field_names, flds_str.split("\x1f")))
                    wid = f"hsk{level}-{idx:03d}"

                    hanzi = clean_text(record.get("Hanzi"))
                    pinyin = clean_text(record.get("Pinyin"))
                    han_viet = clean_text(record.get("HanViet"))
                    if not han_viet:
                        han_viet = HANVIET_FALLBACK.get(hanzi, "—")
                    meaning = clean_text(record.get("MeaningVI"))

                    if level == 3 and hanzi == "丢":
                        diu_hanviet = han_viet

                    use_ex2 = bool(
                        clean_text(record.get("Example2"))
                        and extract_sound_name(record.get("Ex2Audio"))
                    )
                    ex_zh = clean_text(record.get("Example2" if use_ex2 else "Example"))
                    ex_py = clean_text(
                        record.get("Example2Pinyin" if use_ex2 else "ExamplePinyin")
                    )
                    ex_vi = clean_text(
                        record.get("Example2Meaning" if use_ex2 else "ExampleMeaning")
                    )

                    word_sound_orig = extract_sound_name(record.get("HanziAudio"))
                    ex_sound_orig = extract_sound_name(
                        record.get("Ex2Audio" if use_ex2 else "Ex1Audio")
                    )

                    if not word_sound_orig or word_sound_orig not in rev_media:
                        raise RuntimeError(f"Thiếu HanziAudio cho {wid} ({hanzi})")
                    if not ex_sound_orig or ex_sound_orig not in rev_media:
                        raise RuntimeError(f"Thiếu ExAudio cho {wid} ({hanzi})")

                    word_zip_key = rev_media[word_sound_orig]
                    ex_zip_key = rev_media[ex_sound_orig]
                    if word_zip_key not in names or ex_zip_key not in names:
                        raise RuntimeError(f"Tệp MP3 không tồn tại trong zip cho {wid}")

                    word_fname = f"{wid}-word.mp3"
                    ex_fname = f"{wid}-ex.mp3"

                    word_bytes = zf.read(word_zip_key)
                    ex_bytes = zf.read(ex_zip_key)

                    (out_audio_dir / word_fname).write_bytes(word_bytes)
                    (out_audio_dir / ex_fname).write_bytes(ex_bytes)

                    level_bytes += len(word_bytes) + len(ex_bytes)
                    total_mp3_files += 2

                    word_obj = {
                        "id": wid,
                        "hanzi": hanzi,
                        "pinyin": pinyin,
                        "hanViet": han_viet,
                        "meaning": meaning,
                        "audio": f"/audio/hsk{level}/{word_fname}",
                        "example": {
                            "zh": ex_zh,
                            "pinyin": ex_py,
                            "vi": ex_vi,
                            "audio": f"/audio/hsk{level}/{ex_fname}",
                        },
                    }

                    # Tự kiểm tra sạch mọi trường văn bản
                    required_texts = [
                        word_obj["hanzi"],
                        word_obj["pinyin"],
                        word_obj["hanViet"],
                        word_obj["meaning"],
                        word_obj["audio"],
                        word_obj["example"]["zh"],
                        word_obj["example"]["pinyin"],
                        word_obj["example"]["vi"],
                        word_obj["example"]["audio"],
                    ]
                    if any(not v for v in required_texts):
                        raise RuntimeError(f"Phát hiện trường rỗng ở {wid}: {word_obj}")

                    joined = " ".join(required_texts)
                    if ENTITY_RE.search(joined) or TAG_RE.search(joined) or SOUND_RE.search(joined):
                        raise RuntimeError(f"Phát hiện ký tự chưa làm sạch ở {wid}: {joined}")

                    words.append(word_obj)

                lessons = []
                for lesson_idx in range(expected_lessons):
                    start = lesson_idx * WORDS_PER_LESSON
                    end = start + WORDS_PER_LESSON
                    chunk = words[start:end]
                    assert len(chunk) == WORDS_PER_LESSON, (
                        f"HSK {level} Bài {lesson_idx + 1} không đủ 20 từ"
                    )
                    lessons.append(
                        {
                            "lesson": lesson_idx + 1,
                            "title": f"Bài {lesson_idx + 1}",
                            "words": chunk,
                        }
                    )

                assert len(lessons) == expected_lessons

                DATA_DIR.mkdir(parents=True, exist_ok=True)
                out_json = DATA_DIR / f"hsk{level}.json"
                payload = {
                    "level": level,
                    "totalLessons": expected_lessons,
                    "lessons": lessons,
                }
                out_json.write_text(
                    json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
                    encoding="utf-8",
                )

                total_words += len(words)
                total_lessons += len(lessons)
                total_mp3_bytes += level_bytes

                print(
                    f"HSK {level}: {len(lessons)} bài · {len(words)} từ · "
                    f"{len(words) * 2} MP3 ({level_bytes / (1024 * 1024):.2f} MB)"
                )

            assert total_words == 1000, f"Tổng từ không đúng 1000: {total_words}"
            assert total_lessons == 50, f"Tổng bài không đúng 50: {total_lessons}"
            assert total_mp3_files == 2000, f"Tổng MP3 không đúng 2000: {total_mp3_files}"
            assert diu_hanviet == "Điêu", f"HanViet chữ 丢 không đúng: {diu_hanviet}"

            for lvl in (1, 2, 3):
                mp3_dir = AUDIO_ROOT / f"hsk{lvl}"
                files = list(mp3_dir.glob("*.mp3"))
                expected_files = LEVEL_SPECS[lvl - 1]["expected_words"] * 2
                assert len(files) == expected_files, (
                    f"{mp3_dir}: có {len(files)} file thay vì {expected_files}"
                )
                assert all(f.stat().st_size > 100 for f in files), f"Có file MP3 rỗng ở {mp3_dir}"

            print(
                f"EXTRACTION_OK: {total_words} từ · {total_lessons} bài · "
                f"{total_mp3_files} MP3 ({total_mp3_bytes / (1024 * 1024):.2f} MB) · "
                f"丢 -> {diu_hanviet}"
            )
        finally:
            if con is not None:
                con.close()
            if os.path.exists(tmp_path):
                os.remove(tmp_path)


if __name__ == "__main__":
    extract_all()
