// Deterministic architecture, data-flow, geometry, UI and narration checks. No visual review or browser playback.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const {execFileSync}=require('node:child_process');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file);
const {MCP_SEQUENCE_DEMO:config}=require('../src/videos/mcp-demo/mcpSequence60s.ts');
const {sequenceGeometry,projectionCues}=require('../src/engine/sequenceWorkflow.ts');
const {hologramState}=require('../src/engine/HolographicProjection.tsx');
const {intersects,nodeRects,segmentHitsRect}=require('../src/engine/layoutGeometry.ts');
const {glassWindowBounds}=require('../src/engine/referenceGlass.ts');
const {SequenceWorkflowScene}=require('../src/engine/SequenceWorkflowScene.tsx');
const {renderToStaticMarkup}=require('react-dom/server'),React=require('react');
const {WorkflowSubjectTile}=require('../src/engine/WorkflowSubjectTile.tsx');
const {RadialPlatformWindow,chatWindowMetrics}=require('../src/engine/RadialPlatformWindow.tsx');
const root=path.resolve(__dirname,'..');
assert.equal(config.durationInFrames,1800);assert.equal(config.fps,30);assert.equal(config.previewPlaybackRate,.75);
assert.equal(config.overviewActors.length,5);assert.equal(config.actors.length,7);
const tracks=SequenceWorkflowScene({config}).props.children[0];
let end=0,routes=0,windowChecks=0;
for(const [i,beat] of config.beats.entries()){
  assert.equal(beat.start,end);assert(beat.end>beat.start);end=beat.end;
  assert.equal(tracks[i].props.from,beat.start);assert.equal(tracks[i].props.durationInFrames,beat.end-beat.start);
  assert(tracks[i].props.name.includes(beat.title));
  for(const [width,height] of [[1920,1080],[1080,1920]]){
    const geometry=sequenceGeometry(width,height,config,beat),{actors,nodes,rows,connections}=geometry;
    assert.equal(actors.length,(beat.visibleActors??config.overviewActors).length);
    assert.deepEqual(actors,sequenceGeometry(width,height,config,{...beat,platform:undefined,platforms:[]}).actors,'Popup state must not move architecture');
    for(const node of nodes){const box=nodeRects(node).bounds;assert(box.x>=20&&box.x+box.width<=width-20,`${beat.id}: node/label horizontal bounds`);assert(box.y>=270&&box.y+box.height<=height-65,`${beat.id}: node/label vertical bounds`);}
    nodes.forEach((a,i)=>nodes.slice(i+1).forEach(b=>{const aa=nodeRects(a),bb=nodeRects(b);[aa.tile,aa.label].forEach(x=>[bb.tile,bb.label].forEach(y=>assert(!intersects(x,y,8),`${beat.id}: node overlap`)));}));
    assert.equal(connections.length,(config.connections??[]).filter(c=>actors.some(a=>a.id===c.from)&&actors.some(a=>a.id===c.to)).length,'No implicit adjacency edges');
    for(const message of rows){assert(message.at>=0&&message.at+50<=beat.end-beat.start);assert(message.detail&&message.label);assert(message.path.d.startsWith('M '));nodes.forEach(n=>{const r=nodeRects(n);[r.tile,r.label].forEach(box=>assert(!intersects(message.textBounds,box),`${beat.id}: workflow annotation overlaps architecture`));});
      for(let j=1;j<message.path.points.length;j++){
        const a=message.path.points[j-1],b=message.path.points[j];assert(a.x===b.x||a.y===b.y,JSON.stringify({beat:beat.id,a,b,route:message.path.points}));
        nodes.filter(n=>n.id!==message.from&&n.id!==message.to).forEach(n=>{const r=nodeRects(n);[r.tile,r.label].forEach(box=>assert(!segmentHitsRect(a,b,box),`${beat.id}: path through actor/label`));});
      }routes++;
    }
    for(let elapsed=0;elapsed<beat.end-beat.start;elapsed+=6){
      const projections=sequenceGeometry(width,height,config,beat,elapsed).projections;
      for(const p of projections){const box=glassWindowBounds(p);if(p.cue.kind==='chat'&&p.cue.prompt){const metrics=chatWindowMetrics(p.cue,p.height*680/p.width);const lines=require('../src/engine/layoutGeometry.ts').labelLines(p.cue.prompt,505,metrics.font);assert(lines*metrics.font*1.23+24<=metrics.mainHeight,`${beat.id}: prompt must fit above composer`);}assert(box.x>=20&&box.x+box.width<=width-20,`${beat.id}: tilted popup horizontal bounds`);assert(box.y>=120&&box.y+box.height<=height-240);for(const n of nodes){const r=nodeRects(n);[r.tile,r.label].forEach(obstacle=>assert(!intersects(box,obstacle,10),`${beat.id}: popup blocks architecture`));}rows.forEach(m=>assert(!intersects(box,m.textBounds,10),`${beat.id}: popup blocks workflow explanation`));windowChecks++;}
      const visible=projections.filter(p=>elapsed-(p.cue.start??0)>=30);
      visible.forEach((a,i)=>visible.slice(i+1).forEach(b=>assert(!intersects(glassWindowBounds(a),glassWindowBounds(b),16),`${beat.id}: concurrent popup overlap`)));
    }
  }
}
assert.equal(end,1800);
const technical=config.beats.find(b=>b.id==='check');assert(technical.visibleActors.includes('client')&&technical.visibleActors.includes('server'));assert(technical.messages.some(m=>m.label==='tools/call'));
for(const beat of config.beats)assert(!beat.messages.some(m=>m.from==='rooms'&&m.to==='chatgpt'),'Returned data must not bypass the MCP connection');
assert(config.beats.find(b=>b.id==='reserve').start>=config.beats.find(b=>b.id==='approve').end);
// A seven-node authored diagram is accepted by the shared layout; there is no three-node cap.
const seven={...technical,visibleActors:config.actors.map(a=>a.id),messages:[],actorPositions:undefined,platform:undefined,platforms:[]};
const expanded={...config,connections:[],actors:config.actors.map((a,i)=>({...a,position:{landscape:{x:.10+(i%4)*.24,y:i<4?.45:.75},portrait:{x:.18+(i%3)*.32,y:.35+Math.floor(i/3)*.20}}}))};
for(const [w,h] of [[1920,1080],[1080,1920]]){const g=sequenceGeometry(w,h,expanded,seven);assert.equal(g.actors.length,7);g.nodes.forEach((a,i)=>g.nodes.slice(i+1).forEach(b=>assert(!intersects(nodeRects(a).bounds,nodeRects(b).bounds,8),'Seven-node authored layout fits without a cap')));}
for(const actor of config.actors){const markup=renderToStaticMarkup(React.createElement(WorkflowSubjectTile,{actor,active:false,width:174,height:174}));assert(markup.includes('data-subject-style="isometric-plinth"'));assert(!markup.includes('#FFFFFF'));assert(markup.includes('data-engine-platform="concept-isometric"'));assert(markup.includes('data-subject-artwork='));}
for(const cue of projectionCues(config.beats.find(b=>b.id==='options')))for(const density of ['full','compact','mini']){
  const markup=renderToStaticMarkup(React.createElement(RadialPlatformWindow,{projection:cue,elapsed:100,portrait:false,density,summary:cue.summary}));assert(markup.includes(cue.kind==='chat'?'ChatGPT':'Room availability'));assert(markup.includes(cue.kind==='hotel'?'$80/night':'$240'));assert(!markup.includes('Checking the request'));assert(markup.includes('data-platform-window-design="proof-v2"'));assert(markup.includes(cue.kind==='chat'?'Message ChatGPT...':'Warm hotel room'));assert(!markup.includes('Trip details ready'));
}
assert.equal(hologramState(66,100).assembly,1);assert.equal(hologramState(100,0).exit,0);
for(const segment of config.narration){const file=path.join(root,'public',segment.asset);assert(fs.existsSync(file));const duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file],{encoding:'utf8'}));assert(duration<segment.windowFrames/config.fps);}
assert(fs.readFileSync(path.join(root,'src/Root.tsx'),'utf8').includes('component={ArchitectureWorkflowScene}'));
console.log(`PASS: 60s, ${tracks.length} authored chapters, five-node overview / client-server detail, seven-node capability, ${routes} directed routes, ${windowChecks} popup checks, proof artwork/UI, approval and return semantics, 0.75x preview.`);
