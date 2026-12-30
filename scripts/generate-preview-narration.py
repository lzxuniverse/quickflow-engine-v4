"""Generate new preview narration using this repo's configured free Edge TTS.

Usage: python scripts/generate-preview-narration.py src/videos/<episode>/narration.script.json
Assets and manifest stay in the active repository. Existing validated clips are reused.
"""
import asyncio
import hashlib
import json
import subprocess
import sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parents[1]

def probe(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)], text=True).strip())

async def main():
    script_path = (ROOT / sys.argv[1]).resolve()
    script_path.relative_to(ROOT / 'src' / 'videos')
    script = json.loads(script_path.read_text(encoding='utf-8'))
    settings = json.loads((ROOT / 'config/audio.json').read_text(encoding='utf-8'))
    episode = script_path.parent.name
    destination = ROOT / 'public/audio' / episode
    destination.mkdir(parents=True, exist_ok=True)
    manifest_path = script_path.with_name('narration.generated.json')
    cached = json.loads(manifest_path.read_text(encoding='utf-8')) if manifest_path.exists() else {'segments': []}
    results = []
    for segment in script['segments']:
        target = destination / (segment['id'] + '.mp3')
        fingerprint = hashlib.sha256(json.dumps([segment, settings], sort_keys=True).encode()).hexdigest()
        previous = next((x for x in cached['segments'] if x.get('fingerprint') == fingerprint), None)
        if previous and target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() == previous['sha256']:
            results.append(previous)
            print(segment['id'] + ': verified cache', flush=True)
            continue
        # Bound retries; retime only when the newly measured speech exceeds its slot.
        rate = int(settings['rate'].replace('%', ''))
        for attempt in range(3):
            words = []
            partial = target.with_suffix('.part.mp3')
            voice = edge_tts.Communicate(segment['text'], settings['englishVoice'], rate=f'{rate:+d}%', pitch=settings['pitch'], volume=settings['volume'], boundary='WordBoundary')
            with partial.open('wb') as output:
                async for chunk in voice.stream():
                    if chunk['type'] == 'audio':
                        output.write(chunk['data'])
                    elif chunk['type'] == 'WordBoundary':
                        words.append({'text': chunk['text'], 'startSeconds': chunk['offset']/1e7, 'endSeconds': (chunk['offset']+chunk['duration'])/1e7})
            duration = probe(partial)
            limit = segment['windowFrames']/script['fps'] - 0.2
            if duration <= limit:
                partial.replace(target)
                break
            rate = round((1 + rate/100)*duration/limit*100 - 100) + 3
        else:
            raise RuntimeError('Narration does not fit: ' + segment['id'])
        results.append({**segment, 'asset': f'audio/{episode}/{target.name}', 'audioDurationSeconds': duration, 'words': words, 'fingerprint': fingerprint, 'sha256': hashlib.sha256(target.read_bytes()).hexdigest()})
        manifest_path.write_text(json.dumps({'segments': results}, indent=2), encoding='utf-8')
        print(f"{segment['id']}: {duration:.2f}s / {limit:.2f}s", flush=True)
    manifest_path.write_text(json.dumps({'segments': results}, indent=2), encoding='utf-8')

if __name__ == '__main__':
    asyncio.run(main())
