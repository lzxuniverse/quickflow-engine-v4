// Functional capability/authoring tests. No screenshots or visual approval.
const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file);
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {entityProjectionCues}=require('../src/engine/entityProjection.ts');
const {EntityPlatformWindow}=require('../src/engine/EntityPlatformWindow.tsx');
const {layoutWorkflowGraph}=require('../src/engine/workflowGraphLayout.ts');
const {chapterActorActivation}=require('../src/engine/chapterActivation.ts');
const {MCP_SEQUENCE_DEMO:source}=require('../src/videos/mcp-demo/mcpSequence60s.ts');
const render=cue=>renderToStaticMarkup(React.createElement(EntityPlatformWindow,{cue,elapsed:90,portrait:false,width:690,height:350}));
for(const platform of ['chatgpt','booking','claude','gemini','github','shopify','postgres','cursor','antigravity','stripe','gmail','sheets','airtable','policy-hud','analytics-hud']){
  const html=render({entity:'arbitrary-owner',kind:'platform',platform,status:'Connected',prompt:'Check the current record.',answer:'Record received.'});
  assert(html.includes('ChatGPT')||html.includes('Room availability')||html.includes(`data-qf-platform="${platform}"`),`${platform}: no supported renderer`);
}
for(const actor of source.actors){
  const chapter=source.beats.find(b=>(b.visibleActors??source.overviewActors).includes(actor.id));
  const beat={...chapter,messages:[],platform:undefined,platforms:[{entity:actor.id,kind:'detail',title:actor.label,status:'Workflow context',facts:[['Operation','Read current data']]}]};
  assert(render(beat.platforms[0]).includes(actor.label),'Any diagram entity may own a projection');
  for(const [w,h] of [[1920,1080],[1080,1920]])assert.equal(layoutWorkflowGraph(w,h,source,beat,80).projections[0].cue.entity,actor.id);
}
const config={...source,narration:[],actors:source.actors.map(a=>a.id==='mcp'?{...a,id:'payments',platform:'stripe',projection:{when:'activation',durationFrames:100,content:{kind:'platform',status:'Payment status',answer:'Payment received'}}}:a)};
const beat={id:'generic',start:0,end:180,title:'Payment workflow',caption:'A real platform',messages:[{from:'you',to:'payments',at:10,label:'Check payment',detail:'Current status',kind:'request'}],visibleActors:['you','payments','hotel']};
config.connections=[{from:'you',to:'payments'}];
const cue=entityProjectionCues(config,beat)[0];assert.equal(cue.entity,'payments');assert.equal(cue.platform,'stripe');assert.equal(cue.start,60);assert.equal(cue.end,160);
assert.equal(layoutWorkflowGraph(1920,1080,config,beat,59).projections.length,0);
assert.equal(layoutWorkflowGraph(1920,1080,config,beat,80).projections[0].cue.entity,'payments');
assert.equal(layoutWorkflowGraph(1920,1080,config,beat,161).projections.length,0);
assert.equal(chapterActorActivation(config,beat,'payments'),60,'Closing a projection must not clear latched actor activation');
const custom={entity:'inventory',kind:'application',status:'Loaded',application:{id:'hotel-inventory',title:'Hotel inventory',accent:'#34DBB0',layout:'table',columns:['Room','Available'],rows:[['Ocean View','3']]}};
assert(render(custom).includes('Hotel inventory'));assert(render(custom).includes('Ocean View'));
assert.throws(()=>entityProjectionCues({...config,actors:config.actors.map(({platform,projection,...a})=>a)},{...beat,platforms:[{entity:'payments',kind:'platform',status:'Loaded'}]}),/platform identifier/);
assert.equal(entityProjectionCues(config,{...beat,platforms:[{...cue,start:20,end:120}]}).length,1,'Explicit chapter cue overrides automatic cue for the same owner');
console.log('PASS: all 15 platform renderers, seven arbitrary owners in both orientations, activation-triggered Stripe, authored override, custom inventory UI, missing-platform rejection and latched activity.');
