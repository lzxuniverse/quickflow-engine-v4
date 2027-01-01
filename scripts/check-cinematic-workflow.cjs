// Deterministic content, state and layout checks. No screenshots or visual grading.
const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,jsx:4,esModuleInterop:true}}).outputText,f);
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {signalTravelFrames}=require('../src/engine/workflowTiming.ts');
const {MCP_PRODUCTION:c}=require('../src/videos/mcp-demo/mcpProduction.ts');
const {sequenceGeometry}=require('../src/engine/sequenceWorkflow.ts');
const {entityProjectionCues}=require('../src/engine/entityProjection.ts');
const {EntityPlatformWindow}=require('../src/engine/EntityPlatformWindow.tsx');
const {chapterActorActivation}=require('../src/engine/chapterActivation.ts');
const {resultCardHeight}=require('../src/engine/RadialPlatformWindow.tsx');
const {RESULT_PRICE_FONT}=require('../src/engine/RadialPlatformWindow.tsx');
const {CONCEPT_OBJECT_BOUNDS,ConceptSubjectArtwork}=require('../src/engine/ConceptSubjectArtwork.tsx');
const {chatWindowMetrics}=require('../src/engine/RadialPlatformWindow.tsx');
const {intersects,nodeRects,segmentHitsRect}=require('../src/engine/layoutGeometry.ts');
const {storyStage}=require('../src/engine/storyStaging.ts');
const manifest=require('../references/concept-visual-style/manifest.json');
for(const [file,hash] of Object.entries(manifest.files))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),hash,file);
const atlas=fs.readFileSync(manifest.atlas.file);assert.equal(atlas.readUInt32BE(16),1536);assert.equal(atlas.readUInt32BE(20),1024);assert.equal(atlas[25],6,'RGBA atlas');
for(const [index,b] of CONCEPT_OBJECT_BOUNDS.entries()){
 const x=index%3*512,y=Math.floor(index/3)*512;
 assert(b[0]>=x&&b[1]>=y&&b[0]+b[2]<=x+512&&b[1]+b[3]<=y+512,'Crop stays inside its isolated source cell');
 const fit=Math.min(192/b[2],150/b[3]);assert(b[2]*fit/200>.63,'Solid subject occupies a substantial part of its deck');
 const html=renderToStaticMarkup(React.createElement(ConceptSubjectArtwork,{actor:['client','mcp-client','mcp-server','api-gateway','booking-system','database'][index],width:200,height:200}));
 assert(html.includes('clip-path=')&&html.includes('<clipPath'),'Every atlas cell has an explicit clip, including letterboxed viewports');
}
assert(!fs.readFileSync('src/engine/SequenceWorkflowScene.tsx','utf8').includes('{subtitle}'),'Narration subtitles are not burned into workflow or special chapters');
assert.deepEqual(c.beats[0].visibleActors,['chatgpt'],'Begin with the user interface, not an exposed technical map');
assert(c.beats.some(b=>b.groups?.some(g=>g.actors.includes('client')&&g.actors.includes('chatgpt'))),'Host/client boundary');
const macro=c.beats.find(b=>b.id==='setup-map');
assert.equal(macro.connections.length,4,'Complete macro map has four real connections, independent of current traffic');
assert.deepEqual(macro.actorPositions,c.beats.find(b=>b.id==='hood-map').actorPositions,'Return to a stable overview');
for(const sid of ['flow-result','flow-confirmed']){
 const b=c.beats.find(b=>b.id===sid);
 for(const [from,to] of [['hotel','api'],['api','server'],['server','chatgpt']])assert(b.messages.some(m=>m.from===from&&m.to===to),'Missing real return hop');
 assert(!b.messages.some(m=>m.from==='hotel'&&m.to==='server'),'No API bypass');
}
let sampled=0,windows=0;
for(const b of c.beats){
 if(b.view!=='workflow')continue;
 const times=new Set([0,b.end-b.start-1,...b.messages.flatMap(m=>[m.at,m.at+Math.floor(signalTravelFrames(m)/2),m.at+signalTravelFrames(m)]),...entityProjectionCues(c,b).flatMap(p=>[p.start??0,(p.start??0)+40,(p.start??0)+90,(p.end??b.end-b.start)-1])]);
 for(const [w,h]of [[1920,1080],[1080,1920]])for(const t of times){
  if(t<0||t>=b.end-b.start)continue;
  const g=sequenceGeometry(w,h,c,b,t);sampled++;
  for(const group of g.groups){
   assert(group.rect.x>=20&&group.rect.x+group.rect.width<=w-20&&group.rect.y>=200&&group.rect.y+group.rect.height<=h-60,'Complete group stays clear of HUD');
   for(const n of g.nodes.filter(n=>!group.actors.includes(n.id)))assert(!intersects(group.rect,nodeRects(n).bounds,8),'Group does not envelop an unrelated actor');
  }
  for(const route of g.connections)for(let i=1;i<route.points.length;i++)for(const n of g.nodes){
   const r=nodeRects(n);assert(!segmentHitsRect(route.points[i-1],route.points[i],r.label),'Idle/return route cannot cross an endpoint label');
   if(n.id!==route.from&&n.id!==route.to)assert(!segmentHitsRect(route.points[i-1],route.points[i],r.tile),'Idle route cannot cross another subject');
  }
  for(const p of g.projections){
   assert(!g.rows.some(r=>intersects(p,r.textBounds,8)),`${b.id}: projection/annotation collision`);
   assert(!g.groups.some(group=>intersects(p,group.header,8)),`${b.id}: projection/group-header collision`);
   const html=renderToStaticMarkup(React.createElement(EntityPlatformWindow,{cue:p.cue,elapsed:Math.max(0,t-(p.cue.start??0)-66),portrait:h>w,width:p.width,height:p.height}));
   assert(!/fill="#(?:fff|ffffff)"/i.test(html),'No pure-white icons');
   if(p.cue.result){
    const dh=p.height*680/p.width;
    assert(resultCardHeight(dh)<=dh-74-24,`${b.id}: result card exceeds its reading area`);
    assert(html.includes(p.cue.result.total));
    const arrivals=b.messages.filter(m=>m.to===p.cue.entity).map(m=>m.at+signalTravelFrames(m));
    if(arrivals.length)assert((p.cue.start??0)>=Math.max(...arrivals),'Result cannot appear before actual arrival');
    assert(RESULT_PRICE_FONT*p.width/680*390/w>=14,'Primary price remains readable at 390px display width');
   }
   if(b.presentation==='experience'){const m=chatWindowMetrics(p.cue,p.height*680/p.width);assert(m.font*p.width/680*390/w>=14,'Primary user message remains readable at 390px display width');}
   windows++;
  }
  for(const a of g.actors){const at=chapterActorActivation(c,b,a.id),chapter=c.chapters.find(ch=>ch.id===b.chapterId);assert(at===undefined||at>chapter.start,'Chapter starts inactive');}
 }
}
// Two independent owners: simultaneous windows remain supported after the single-focus migration.
const ids=['chatgpt','hotel'],stage=storyStage('comparison',ids,ids);
const beat={id:'concurrent-test',start:0,end:300,title:'Compare',caption:'',presentation:'comparison',actorPixels:170,actorPositions:{chatgpt:{landscape:{x:.18,y:.86},portrait:{x:.23,y:.85}},hotel:{landscape:{x:.82,y:.86},portrait:{x:.77,y:.85}}},messages:[],visibleActors:ids,platforms:ids.map(entity=>({entity,kind:'detail',status:'Sample',title:entity,facts:[['Record','Available']],start:0,end:300,placement:stage.projections[entity]}))};
const synthetic={...c,production:false,actors:c.actors,beats:[beat],chapters:[]};
for(const [w,h]of [[1920,1080],[1080,1920]])assert.equal(sequenceGeometry(w,h,synthetic,beat,100).projections.length,2);
console.log(JSON.stringify({pass:true,sampledStates:sampled,windowStates:windows,simultaneousOwners:2,referenceFiles:Object.keys(manifest.files).length,noVisualQA:true},null,2));
