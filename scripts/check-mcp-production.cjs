const fs=require('fs'),assert=require('assert/strict'),ts=require('typescript'),{execFileSync}=require('child_process');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const {MCP_PRODUCTION:c}=require('../src/videos/mcp-demo/mcpProduction.ts');
const {sequenceGeometry,architectureDurationFrames}=require('../src/engine/sequenceWorkflow.ts');
const {nodeRects,intersects,segmentHitsRect}=require('../src/engine/layoutGeometry.ts');
const {chapterActorActivation}=require('../src/engine/chapterActivation.ts');
const {paginatePrompt}=require('../src/engine/ProductionChapterViews.tsx');
const errors=[];let windows=0,routes=0,end=0;
assert.equal(c.beats.length,35);assert.equal(c.chapters.length,8);assert(architectureDurationFrames(c)>=18000&&architectureDurationFrames(c)<=27000);
for(const b of c.beats){assert.equal(b.start,end);end=b.end;const voice=c.narration.find(s=>s.startFrame>=b.start&&s.startFrame<b.end);assert(voice);assert(voice.audioDurationSeconds*c.fps<voice.windowFrames);assert(fs.existsSync('public/'+voice.asset));
 const measured=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0','public/'+voice.asset],{encoding:'utf8'}));assert(Math.abs(measured-voice.audioDurationSeconds)<.04);assert(voice.startFrame+Math.ceil(measured*30)<=b.end);assert(voice.words?.length>0);
 for(const id of b.visibleActors){const at=chapterActorActivation(c,b,id),ch=c.chapters.find(ch=>ch.id===b.chapterId);assert(at===undefined||at>ch.start);}
 if(b.view!=='workflow')continue;
 for(const [w,h] of [[1920,1080],[1080,1920]])try{
  const g=sequenceGeometry(w,h,c,b,100);
  g.nodes.forEach((n,i)=>{const r=nodeRects(n).bounds;assert(r.x>=20&&r.x+r.width<=w-20&&r.y>=240&&r.y+r.height<=h-100,'node bounds '+n.id);g.nodes.slice(i+1).forEach(m=>assert(!intersects(r,nodeRects(m).bounds,8),'node overlap '+n.id+'/'+m.id));});
  for(const r of g.rows){g.nodes.forEach(n=>assert(!intersects(r.textBounds,nodeRects(n).bounds,4),'annotation/node '+r.label+'/'+n.id));for(let i=1;i<r.path.points.length;i++){const a=r.path.points[i-1],z=r.path.points[i];assert(a.x===z.x||a.y===z.y,'diagonal path');g.nodes.filter(n=>n.id!==r.from&&n.id!==r.to).forEach(n=>[nodeRects(n).tile,nodeRects(n).label].forEach(box=>assert(!segmentHitsRect(a,z,box),'route crosses '+n.id)));}routes++;}
  for(const p of g.projections)if(p.cue.kind==='chat'){const {chatWindowMetrics}=require('../src/engine/RadialPlatformWindow.tsx'),{labelLines}=require('../src/engine/layoutGeometry.ts');const m=chatWindowMetrics(p.cue,p.height*680/p.width);assert(labelLines(p.cue.prompt??p.cue.answer??'',505,m.font)*m.font*1.23+(p.cue.prompt?24:0)+(p.cue.facts?.some(([k])=>k==='Confirmation')?60:0)<=m.mainHeight,'chat text overflow '+p.cue.entity);}
  windows+=g.projections.length;
  for(const at of [0,20,44,b.end-b.start-19,b.end-b.start-1])sequenceGeometry(w,h,c,b,at);
 }catch(e){errors.push(`${b.id} ${w}x${h}: ${e.message}`);}
}
assert.equal(end,c.durationInFrames);
for(const asset of ['intro-ironman.wav','intro-narration.mp3','outro-thanks.mp3','flow-travel.wav'])assert(fs.existsSync('public/audio/engine/'+asset));
assert(fs.readFileSync('src/Root.tsx','utf8').includes('architectureDurationFrames(MCP_SEQUENCE_DEMO)'));
const prompts=require('../src/videos/mcp-demo/build-prompts.json');assert.equal(prompts.length,3);
for(const p of prompts)for(const [cols,lines] of [[37,20],[76,13]])assert.equal(paginatePrompt(p.prompt,cols,lines).join(' ').replace(/\s+/g,' ').trim(),p.prompt.replace(/\s+/g,' ').trim());
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
console.log(JSON.stringify({pass:true,scenes:c.beats.length,chapters:c.chapters.length,durationFrames:architectureDurationFrames(c),seconds:architectureDurationFrames(c)/30,routes,windows},null,2));
