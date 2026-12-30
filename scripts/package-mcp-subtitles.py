"""Package multi-language UTF-8 SRT files and Studio review JSON (ported from quickflow-engine-new)."""
import hashlib
import json
import re
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / "config/captions.json").read_text(encoding="utf-8"))
SRT_DIR = ROOT / "subtitles/mcp"
SOURCE_SRT = SRT_DIR / "McpHowItWorks.en.srt"
TRANSLATIONS = json.loads((ROOT / "src/videos/mcp/subtitles.translations.json").read_text(encoding="utf-8"))
REVIEW_OUT = ROOT / "src/videos/mcp/review-captions.generated.json"


def parse_ms(stamp: str) -> int:
    h, m, s, ms = map(int, re.split(r"[:,]", stamp))
    return ((h * 60 + m) * 60 + s) * 1000 + ms


def main() -> None:
    blocks = SOURCE_SRT.read_text(encoding="utf-8").strip().split("\n\n")
    languages = CONFIG["deliveryLanguages"]

    for lang in languages:
        if lang == "en":
            continue
        texts = TRANSLATIONS[lang]
        assert len(texts) == len(blocks), f"{lang}: expected {len(blocks)} cues, got {len(texts)}"
        out_blocks = []
        for idx, (block, text) in enumerate(zip(blocks, texts), 1):
            ident, timing, *_ = block.splitlines()
            assert int(ident) == idx
            wrapped = "\n".join(textwrap.wrap(text.strip(), width=52, break_long_words=False))
            out_blocks.append(f"{ident}\n{timing}\n{wrapped}")
        target = SRT_DIR / f"McpHowItWorks.{lang}.srt"
        target.write_text("\n\n".join(out_blocks) + "\n", encoding="utf-8")
        print(f"Packaged {target.relative_to(ROOT)} ({len(out_blocks)} cues)")

    cues = []
    for idx, block in enumerate(blocks):
        ident, timing, *en_lines = block.splitlines()
        start_s, end_s = timing.split(" --> ")
        cue = {
            "fromMs": parse_ms(start_s),
            "toMs": parse_ms(end_s),
            "en": " ".join(en_lines),
        }
        for lang in languages:
            if lang != "en":
                cue[lang] = TRANSLATIONS[lang][idx]
        cues.append(cue)

    review_payload = {
        "sourceEnglishSha256": hashlib.sha256(SOURCE_SRT.read_bytes()).hexdigest(),
        "languages": languages,
        "cues": cues,
    }
    REVIEW_OUT.write_text(json.dumps(review_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Prepared {REVIEW_OUT.relative_to(ROOT)} ({len(cues)} multi-language Studio cues)")


if __name__ == "__main__":
    main()
