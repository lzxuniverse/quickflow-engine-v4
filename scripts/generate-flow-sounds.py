"""Original procedural QuickFlow event sounds (ported from quickflow-engine-new)."""
import array
import math
import random
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RATE = 48000

for name, seconds in [
    ("flow-travel", 2.0),
    ("flow-arrival", 0.16),
    ("flow-verified", 0.22),
    ("flow-rejected", 0.18),
]:
    rng = random.Random(65199861)
    samples = []
    smooth = 0.0
    for i in range(round(RATE * seconds)):
        t = i / RATE
        p = t / seconds
        noise = rng.uniform(-1, 1)
        smooth = 0.94 * smooth + 0.06 * noise
        fade = min(1.0, t / 0.025, (seconds - t) / 0.045)
        if name == "flow-travel":
            envelope = math.sin(math.pi * p) ** 1.8
            phase = 2 * math.pi * (520 * t + 660 * (t - seconds / (2 * math.pi) * math.sin(math.pi * p)))
            beam = (
                0.55 * math.sin(phase)
                + 0.25 * math.sin(2 * phase + 0.4 * math.sin(2 * math.pi * 18 * t))
                + 0.12 * math.sin(3 * phase)
            )
            shimmer = (noise - smooth) * 0.22
            v = (beam * 0.18 + shimmer) * envelope
        elif name == "flow-arrival":
            v = (math.sin(2 * math.pi * 920 * t) + 0.3 * math.sin(2 * math.pi * 1380 * t)) * math.exp(-t * 30) * 0.3
        elif name == "flow-verified":
            v = (math.sin(2 * math.pi * 660 * t) + 0.45 * math.sin(2 * math.pi * 990 * t)) * math.exp(-t * 15) * 0.25
        else:
            v = (math.sin(2 * math.pi * 240 * t) + 0.22 * noise) * math.exp(-t * 27) * 0.25
        samples.append(v * max(0.0, fade))

    peak = max(abs(v) for v in samples) or 1.0
    pcm = array.array("h", (round(v / peak * 0.5 * 32767) for v in samples))
    out_path = ROOT / "public/audio/engine" / f"{name}.wav"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes(pcm.tobytes())
    print(f"Generated {out_path.relative_to(ROOT)} ({seconds}s)")
