"""Prepare the canonical audience story; generate speech only with --generate-audio."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'src/videos/mcp/hotel-story.json'

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--generate-audio',action='store_true')
    parser.add_argument('--fit-to-audio',action='store_true',help='Remove silent scene padding using completed narration durations')
    args=parser.parse_args()
    package=json.loads(SOURCE.read_text(encoding='utf-8'))
    if args.fit_to_audio:
        import math
        manifest=json.loads((ROOT/'src/videos/mcp/narration.story.generated.json').read_text(encoding='utf-8'))
        audio={s['id']:s for s in manifest['segments']}
        if len(audio)!=len(package['scenes']):
            raise RuntimeError('All story narration must exist before fitting the timeline')
        durations=[]
        for scene in package['scenes']:
            segment=audio[scene['id']]
            if segment['text']!=scene['narration']:
                raise RuntimeError(f"Stale narration: {scene['id']}")
            durations.append(math.ceil(segment['audioDurationSeconds']*package['fps'])+36)
        if not 18000<=sum(durations)<=27000:
            raise RuntimeError(f'Natural audio timeline is outside the production duration standard: {sum(durations)} frames')
        for scene,duration in zip(package['scenes'],durations):scene['durationFrames']=duration
        SOURCE.write_text(json.dumps(package,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    segments=[]
    at=0
    total=sum(s['durationFrames'] for s in package['scenes'])
    lines=['# MCPhowitworks — audience-first hotel story','',f"{len(package['scenes'])} scenes · {total/package['fps']/60:.2f} minutes · English narration",'',
        'Illustrated hotel data. No live hotel integration, real reservation or payment.','',
        'The legacy technical diagram and audio are preserved in this repository; the new composition does not reuse that narration.','']
    for number,scene in enumerate(package['scenes'],1):
        beat=scene['beat']
        segments.append({'id':scene['id'],'startFrame':at+12,'windowFrames':scene['durationFrames']-24,'text':scene['narration']})
        lines += [f"## {number:02d} · {beat['chapter']} · {beat['title']}",'',f"Screen: **{beat['primary']}**",beat['secondary'],'',scene['narration'],'']
        if beat['kind']=='build':lines+=['```text',beat['prompt'],'```','']
        at+=scene['durationFrames']
    target=ROOT/'src/videos/mcp/narration.story.script.json'
    target.write_text(json.dumps({'compositionId':package['compositionId'],'fps':package['fps'],'segments':segments},indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    (ROOT/'src/videos/mcp/hotel-story.review.md').write_text('\n'.join(lines),encoding='utf-8')
    print(f"Prepared {len(segments)} scenes, {total} frames, {total/package['fps']:.0f}s; no speech generated unless requested.")
    if args.generate_audio:
        subprocess.run([sys.executable,str(ROOT/'scripts/generate-mcp-narration.py'),
            '--script','src/videos/mcp/narration.story.script.json',
            '--manifest','src/videos/mcp/narration.story.generated.json',
            '--subtitle-dir','subtitles/mcp/story',
            '--review-cues','src/videos/mcp/review-captions.story.generated.json'],cwd=ROOT,check=True)

if __name__=='__main__':main()
