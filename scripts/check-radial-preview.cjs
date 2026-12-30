// Deterministic readiness checks only: no browser, images or video render.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
for(const ext of ['.ts','.tsx']) require.extensions[ext]=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file);
const root=path.resolve(__dirname,'..');
const {MCP_DEMO:config}=require(path.join(root,'src/videos/mcp-demo/mcp.ts'));
const {layoutRadialStory,storyCallouts,storyEdges}=require(path.join(root,'src/engine/radialStory.ts'));
const {placeAnchoredProjections}=require(path.join(root,'src/engine/anchoredProjections.ts'));
const {nodeRects,intersects,segmentHitsRect}=require(path.join(root,'src/engine/layoutGeometry.ts'));
const {routeRadialEdge}=require(path.join(root,'src/engine/diagramRouting.ts'));
const {getPortPoint}=require(path.join(root,'src/engine/nodeGeometry.ts'));
assert.equal(config.durationInFrames,1800);assert.equal(config.fps,30);
assert.equal(config.entities.length,5);
let end=0,routes=0,windows=0;
for(const beat of config.beats){assert.equal(beat.start,end);assert(beat.end>beat.start);end=beat.end;}
assert.equal(end,1800);
const {RadialStoryScene}=require(path.join(root,'src/engine/RadialStoryScene.tsx'));
const timeline=RadialStoryScene({config}),sceneTracks=timeline.props.children[0];
assert.equal(sceneTracks.length,config.beats.length);
sceneTracks.forEach((track,i)=>{
  const beat=config.beats[i];
  assert.equal(track.type,require('remotion').Sequence);
  assert.equal(track.props.from,beat.start);assert.equal(track.props.durationInFrames,beat.end-beat.start);
  assert(track.props.name.includes(beat.title)&&track.props.name.includes('00:'),'Scene tracks need time labels and story names');
});
for(const [width,height] of [[1920,1080],[1080,1920]]){
  for(const beat of config.beats){
    const nodes=layoutRadialStory(config,beat,width,height);
    for(const n of nodes){const {bounds}=nodeRects(n);assert(bounds.x>=24&&bounds.x+bounds.width<=width-24,`${beat.id}: horizontal bounds`);assert(bounds.y>=200&&bounds.y+bounds.height<height-(height>width?245:180),`${beat.id}: vertical bounds`);}
    const allBounds=nodes.flatMap(n=>{const r=nodeRects(n);return [r.tile,r.label];});
    nodes.forEach((n,i)=>nodes.slice(i+1).forEach(other=>{const a=nodeRects(n),b=nodeRects(other);[a.tile,a.label].forEach(p=>[b.tile,b.label].forEach(q=>assert(!intersects(p,q,8),`${beat.id}: nodes overlap`)));}));
    // Removing temporary platform cues must never change positions.
    assert.deepEqual(nodes,layoutRadialStory(config,{...beat,projection:undefined},width,height));
    const placed=placeAnchoredProjections(storyCallouts(beat),nodes,width,height,{windowWidth:height>width?860:820,windowHeight:height>width?500:370,allowShrink:false});
    for(const p of placed){assert(p.width>150);allBounds.forEach(b=>assert(!intersects(p,b,8),`${beat.id}: projection collision`));windows++;}
    for(const edge of storyEdges(beat)){
      assert(nodes.some(n=>n.id===edge.from)&&nodes.some(n=>n.id===edge.to));
      const routed=routeRadialEdge(edge,nodes,width,height),from=nodes.find(n=>n.id===edge.from),to=nodes.find(n=>n.id===edge.to);
      const points=[getPortPoint(from,routed.fromPort),...(routed.waypoints??[]),getPortPoint(to,routed.toPort)];
      const length=points.slice(1).reduce((sum,p,i)=>sum+Math.abs(p.x-points[i].x)+Math.abs(p.y-points[i].y),0);
      assert(length<=Math.abs(from.x-to.x)+Math.abs(from.y-to.y)+220,`${beat.id}: excessive route detour`);
      points.slice(1).forEach((p,i)=>{assert(p.x===points[i].x||p.y===points[i].y);nodes.filter(n=>n.id!==edge.from&&n.id!==edge.to).forEach(n=>{const r=nodeRects(n);[r.tile,r.label].forEach(box=>assert(!segmentHitsRect(points[i],p,box),`${beat.id}: route through node`));});});
      routes++;
    }
  }
  assert.deepEqual(layoutRadialStory(config,config.beats[0],width,height),layoutRadialStory(config,config.beats.at(-1),width,height));
}
let audioEnd=0;
for(const s of config.narration){
  assert(s.startFrame>=audioEnd);audioEnd=s.startFrame+s.windowFrames;
  const asset=path.join(root,'public',s.asset);assert(fs.existsSync(asset));
  const duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',asset],{encoding:'utf8'}).trim());
  assert(duration<s.windowFrames/config.fps);assert(s.words.length>0);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(asset)).digest('hex'),s.sha256);
}
assert.equal(audioEnd,config.durationInFrames);
console.log(`PASS: 60s, ${config.beats.length} contiguous beats, 7 verified narration files, ${routes} routed relationships and ${windows} anchored windows across landscape/portrait.`);
