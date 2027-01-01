const fs=require('fs'),path=require('path'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const {MCP_PRODUCTION:c}=require('../src/videos/mcp-demo/mcpProduction.ts');
const {architectureDurationFrames}=require('../src/engine/sequenceWorkflow.ts');
const root=path.resolve(__dirname,'../src/videos/mcp-demo'),dest=path.resolve(__dirname,'../public/mcp');fs.mkdirSync(dest,{recursive:true});
const time=f=>{const sec=Math.floor(f/30);return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;};
const chapters=c.chapters.map(ch=>`${time(ch.start)} ${ch.title}`);
chapters.push(`${time(c.durationInFrames)} Closing`,`${time(c.durationInFrames+454)} End screen`);
const chaptersText='# MCP chapters\n\n'+chapters.join('\n')+'\n';
let transcript='# How MCP Turns a Chat into a Real Booking\n\nIllustrative connected ChatGPT app and fictional hotel. Technical examples: MCP 2026-07-28; actual product compatibility varies.\n\n';
for(const ch of c.chapters){transcript+=`## ${time(ch.start)} ${ch.title}\n\n`;for(const b of c.beats.filter(b=>b.chapterId===ch.id)){const n=c.narration.find(n=>n.startFrame>=b.start&&n.startFrame<b.end);transcript+=`### ${time(b.start)} ${b.title}\n\n${n.text}\n\n`;}}
transcript+='## Closing\n\nQuickFlow makes technology easier to understand through visual workflows.\n\nThanks for watching. Subscribe for more QuickFlow.\n\n';
const stamp=s=>{const ms=Math.round(s*1000);return `${String(Math.floor(ms/3600000)).padStart(2,'0')}:${String(Math.floor(ms/60000)%60).padStart(2,'0')}:${String(Math.floor(ms/1000)%60).padStart(2,'0')},${String(ms%1000).padStart(3,'0')}`;};
let srt='',index=1;for(const n of c.narration)for(let i=0;i<(n.words?.length??0);i+=7){const words=n.words.slice(i,i+7);srt+=`${index++}\n${stamp(n.startFrame/30+words[0].startSeconds)} --> ${stamp(n.startFrame/30+words.at(-1).endSeconds)}\n${words.map(w=>w.text).join(' ')}\n\n`;}
const intro=require('../config/intro-narration.json');for(let i=0;i<intro.words.length;i+=7){const words=intro.words.slice(i,i+7),base=(c.durationInFrames+intro.startFrame)/30;srt+=`${index++}\n${stamp(base+words[0].startSeconds)} --> ${stamp(base+words.at(-1).endSeconds)}\n${words.map(w=>w.text).join(' ')}\n\n`;}
const outro=require('../config/outro.json');for(let i=0;i<outro.words.length;i+=7){const words=outro.words.slice(i,i+7),base=(c.durationInFrames+300)/30;srt+=`${index++}\n${stamp(base+words[0].startSeconds)} --> ${stamp(base+words.at(-1).endSeconds)}\n${words.map(w=>w.text).join(' ')}\n\n`;}
for(const [name,content] of [['chapters.md',chaptersText],['transcript.md',transcript],['captions.en.srt',srt]]){fs.writeFileSync(path.join(root,name),content);fs.writeFileSync(path.join(dest,name),content);}
fs.copyFileSync(path.join(root,'build-prompts.md'),path.join(dest,'build-prompts.md'));
const manifest={compositionIds:['mcp','mcp-Vertical'],fps:30,bodyFrames:c.durationInFrames,closingFrames:724,totalFrames:architectureDurationFrames(c),durationSeconds:architectureDurationFrames(c)/30,chapterSections:c.chapters.length,numberedChapters:7,scenes:c.beats.length,narrationClips:c.narration.length,previewPlaybackRate:c.previewPlaybackRate,protocolRevision:'2026-07-28',visualApproval:'Owner review pending',fullVideoRender:'Not executed',chapters:c.chapters};
manifest.visualStyle=require('../src/engine/proofStyle.ts').PROOF_STYLE.id;manifest.burnedInSubtitles=false;manifest.referenceManifest='references/concept-visual-style/manifest.json';manifest.validationCommand='npm run check:production';manifest.audioPolicy='Existing measured narration reused; no speed-up or TTS regeneration';
fs.writeFileSync(path.join(root,'delivery.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(`Delivery ready: ${time(manifest.totalFrames)}; ${index-1} English subtitle cues; ${chapters.length} chapter/closing markers.`);
