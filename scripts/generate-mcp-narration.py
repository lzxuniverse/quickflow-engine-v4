"""Generate Edge TTS voiceover segments + exact WordBoundary English SRT for McpHowItWorks."""
import asyncio
import hashlib
import json
import math
from pathlib import Path
import subprocess
import textwrap

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / "config/audio.json").read_text(encoding="utf-8"))
SCRIPT = json.loads((ROOT / "src/videos/mcp/narration.script.json").read_text(encoding="utf-8"))
ASSETS = ROOT / "public/audio/mcp"
MANIFEST = ROOT / "src/videos/mcp/narration.generated.json"
SRT_DIR = ROOT / "subtitles/mcp"


def probe(path: Path) -> float:
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(path)],
        check=True,
        capture_output=True,
        text=True,
    )
    return float(json.loads(result.stdout)["format"]["duration"])


def fmt_srt_time(ms: int) -> str:
    h = ms // 3_600_000
    m = (ms % 3_600_000) // 60_000
    s = (ms % 60_000) // 1_000
    rem = ms % 1_000
    return f"{h:02d}:{m:02d}:{s:02d},{rem:03d}"


def build_cues_from_words(segment: dict, words: list[dict], fps: int) -> list[dict]:
    """Group WordBoundary tokens into natural 7-12 word subtitle cues."""
    offset_ms = round(segment["startFrame"] / fps * 1000)
    cues: list[dict] = []
    buf: list[dict] = []

    for w in words:
        buf.append(w)
        text = w["text"].strip()
        ends_clause = text.endswith((".", "!", "?", ";", ",")) and len(buf) >= 5
        if ends_clause or len(buf) >= 11:
            from_ms = offset_ms + round(buf[0]["startSeconds"] * 1000)
            to_ms = offset_ms + round(buf[-1]["endSeconds"] * 1000)
            if to_ms <= from_ms:
                to_ms = from_ms + 300
            cues.append(
                {
                    "fromMs": from_ms,
                    "toMs": to_ms,
                    "en": " ".join(x["text"].strip() for x in buf),
                }
            )
            buf = []

    if buf:
        from_ms = offset_ms + round(buf[0]["startSeconds"] * 1000)
        to_ms = offset_ms + round(buf[-1]["endSeconds"] * 1000)
        if to_ms <= from_ms:
            to_ms = from_ms + 300
        cues.append(
            {
                "fromMs": from_ms,
                "toMs": to_ms,
                "en": " ".join(x["text"].strip() for x in buf),
            }
        )
    return cues


async def synthesize(segment: dict) -> dict:
    voice = CONFIG["englishVoice"]
    target = ASSETS / f"{segment['id']}.mp3"
    partial = target.with_suffix(".mp3.part")
    limit = segment["windowFrames"] / SCRIPT["fps"] - 0.35

    if MANIFEST.exists() and target.exists():
        previous = json.loads(MANIFEST.read_text(encoding="utf-8"))
        cached = next((s for s in previous["segments"] if s["id"] == segment["id"]), None)
        if (
            cached
            and cached.get("words")
            and all(cached.get(k) == segment[k] for k in ("text", "startFrame", "windowFrames"))
            and cached.get("voice") == voice
            and cached.get("sha256") == hashlib.sha256(target.read_bytes()).hexdigest()
            and probe(target) <= limit
        ):
            print(f"{segment['id']}: reusing verified {voice} audio + WordBoundary")
            return cached

    rate = int(CONFIG["rate"].replace("%", ""))
    for _ in range(4):
        words = []
        communicate = edge_tts.Communicate(
            segment["text"],
            voice,
            rate=f"{rate:+d}%",
            volume=CONFIG["volume"],
            pitch=CONFIG["pitch"],
            boundary="WordBoundary",
        )
        with partial.open("wb") as audio:
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    audio.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    start = chunk["offset"] / 10_000_000
                    words.append(
                        {
                            "text": chunk["text"],
                            "startSeconds": start,
                            "endSeconds": start + chunk["duration"] / 10_000_000,
                        }
                    )
        duration = probe(partial)
        if duration <= limit:
            partial.replace(target)
            result = {
                **segment,
                "asset": f"audio/mcp/{target.name}",
                "voice": voice,
                "rate": f"{rate:+d}%",
                "audioDurationSeconds": round(duration, 3),
                "sha256": hashlib.sha256(target.read_bytes()).hexdigest(),
                "words": words,
            }
            print(f"{segment['id']}: {voice}, {rate:+d}%, {duration:.2f}s ({len(words)} words)")
            return result
        rate = math.ceil((1 + rate / 100) * duration / limit * 100 - 100) + 2

    raise RuntimeError(f"Cannot fit {segment['id']} into {limit:.1f}s window")


async def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    SRT_DIR.mkdir(parents=True, exist_ok=True)
    segments = []
    all_cues: list[dict] = []

    for segment in SCRIPT["segments"]:
        seg_data = await synthesize(segment)
        segments.append(seg_data)
        all_cues.extend(build_cues_from_words(seg_data, seg_data["words"], SCRIPT["fps"]))

    # Ensure strictly monotonic cue timings
    for idx in range(1, len(all_cues)):
        if all_cues[idx]["fromMs"] < all_cues[idx - 1]["toMs"]:
            all_cues[idx]["fromMs"] = all_cues[idx - 1]["toMs"]
        if all_cues[idx]["toMs"] <= all_cues[idx]["fromMs"]:
            all_cues[idx]["toMs"] = all_cues[idx]["fromMs"] + 250

    srt_blocks = []
    for i, cue in enumerate(all_cues, 1):
        wrapped = "\n".join(textwrap.wrap(cue["en"], width=48, break_long_words=False))
        srt_blocks.append(f"{i}\n{fmt_srt_time(cue['fromMs'])} --> {fmt_srt_time(cue['toMs'])}\n{wrapped}")

    en_srt = SRT_DIR / "McpHowItWorks.en.srt"
    en_srt.write_text("\n\n".join(srt_blocks) + "\n", encoding="utf-8")

    data = {
        "compositionId": SCRIPT["compositionId"],
        "voice": CONFIG["englishVoice"],
        "fps": SCRIPT["fps"],
        "segments": segments,
    }
    MANIFEST.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Generated {en_srt.relative_to(ROOT)} ({len(all_cues)} cues)")


if __name__ == "__main__":
    asyncio.run(main())
