// Owner-requested functional motion, port and balance checks. No browser or image review.
const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file);
const manifest=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../src/engine/subjects/reference-manifest.json'),'utf8'));
for(const [file,expected] of Object.entries(manifest.files))assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(require('node:path').join(__dirname,'../src/engine/subjects',file))).digest('hex'),expected,`Reference assembly changed: ${file}`);
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {IsometricSubject}=require('../src/engine/IsometricSubject.tsx');
const {isoPoint}=require('../src/engine/subjects/isometric.tsx');
const {subjectPort,foundationPoint}=require('../src/engine/subjectGeometry.ts');
const {platformSideAnchor}=require('../src/style2/IsoPlatform.tsx');
const {referenceBlockFrame,REFERENCE_BLOCK_STYLE,referenceBlockColor}=require('../src/engine/referenceBlockStyle.ts');
const {routePolyline,routeSegmentD}=require('../src/engine/orthogonalRoute.ts');
const {layoutWorkflowGraph}=require('../src/engine/workflowGraphLayout.ts');
const {nodeRects}=require('../src/engine/layoutGeometry.ts');
const {getPortPoint}=require('../src/engine/nodeGeometry.ts');
const {chapterActorActivation,subjectMotionAt,legacyChapterActivation}=require('../src/engine/chapterActivation.ts');
const {MCP_SEQUENCE_DEMO:config}=require('../src/videos/mcp-demo/mcpSequence60s.ts');
const render=props=>renderToStaticMarkup(React.createElement(IsometricSubject,{id:'receive-test',actor:'mcp-client',color:'#22D3EE',width:200,height:200,...props}));
assert.equal(render({frame:0,active:false}),render({frame:180,active:false}),'Inactive artwork must remain still');
assert.notEqual(render({frame:0,active:true}),render({frame:90,active:true}),'Active artwork must animate');
const receipts=[{id:'arrival',at:60,port:subjectPort(200,200,'left')}];
assert(!render({frame:59,active:true,receipts}).includes('data-platform-receive='));
assert(render({frame:64,active:true,receipts}).includes('data-platform-receive="true"'));
assert(render({frame:64,active:true,receipts}).includes('data-platform-input-pulses="true"'));
assert(!render({frame:80,active:true,receipts}).includes('data-platform-receive='),'Arrival feedback must end without looping');
for(const side of ['left','right','top','bottom']){const f=referenceBlockFrame(),a=subjectPort(200,200,side),b=platformSideAnchor(f.width,f.height,side),actual=foundationPoint({x:f.x+b.x*f.scale,y:f.y+b.y*f.scale});assert(Math.abs(a.x-actual.x)<1e-10);assert(Math.abs(a.y-actual.y)<1e-10);}
const route=routePolyline([{x:0,y:0},{x:100,y:0},{x:100,y:100}]);
assert(route.length<200&&route.length>180,'Rounded arc length must replace the square corner');
const corner=route.sample(.5);assert(corner.x<100&&corner.y>0,'Packet must follow the visible quadratic corner');
assert(routeSegmentD(route,.4,.6).split('L').length>3,'Leading pulse follows the curve rather than a shortcut chord');
let balanced=0;
for(const beat of config.beats)for(const [w,h] of [[1920,1080],[1080,1920]]){
  const graph=layoutWorkflowGraph(w,h,config,beat),bounds=graph.nodes.map(n=>nodeRects(n).bounds);
  for(const actor of graph.actors){
    const at=chapterActorActivation(config,beat,actor.id);
    assert(at===undefined||at>beat.start,'Every chapter must start with all subjects inactive');
    if(at!==undefined&&at<beat.end)assert(at<=beat.end-1,'Activation must remain latched until the chapter ends');
  }
  const baselines=new Map();
  for(const actor of graph.actors){const original=config.actors.find(a=>a.id===actor.id),key=h>w?'portrait':'landscape';const y=(beat.actorPositions?.[actor.id]??original.position)?.[key]?.y;if(y===undefined)continue;const actual=getPortPoint(graph.nodes.find(n=>n.id===actor.id),'left').y;if(baselines.has(y))assert(Math.abs(actual-baselines.get(y))<.001,'Different-size plinths in one row must share the same physical port baseline');else baselines.set(y,actual);}
  for(const row of graph.rows){const connection=graph.connections.find(c=>c.from===row.from&&c.to===row.to||c.from===row.to&&c.to===row.from);if(!connection)continue;for(let i=0;i<=20;i++){const same=connection.from===row.from,a=row.path.sample(i/20),b=connection.sample(same?i/20:1-i/20);assert(Math.hypot(a.x-b.x,a.y-b.y)<.01,'Request/result and idle stroke must share one route');}}

  const left=Math.min(...bounds.map(r=>r.x)),right=Math.max(...bounds.map(r=>r.x+r.width));
  assert(Math.abs((left+right)/2-w/2)<.001,'Complete diagram and labels must be horizontally centered');balanced++;
}
assert.deepEqual(subjectMotionAt(300,30,10),subjectMotionAt(300,30,100),'Settled active subjects share one global phase and amplitude');
const synthetic={...config,narration:[{id:'voice',startFrame:100,windowFrames:100,text:'ChatGPT',asset:'unused',words:[{text:'ChatGPT',startSeconds:1,endSeconds:1.3}]}]};
const cueBeat={id:'cue',start:100,end:200,title:'Cue',caption:'',messages:[],platforms:[{entity:'chatgpt',kind:'chat',start:0,end:10,status:'Preview'}]};
assert.equal(chapterActorActivation(synthetic,cueBeat,'chatgpt'),130,'Audio mention activates at the supplied word timestamp');
assert.equal(chapterActorActivation(synthetic,{...cueBeat,start:200,end:300},'chatgpt'),undefined,'Activity resets at the next chapter');
assert.equal(legacyChapterActivation({id:'legacy',frameRange:[100,200],nodes:[{id:'chat',label:'ChatGPT',icon:'chat-window',accent:'cyan',x:0,y:0}],edges:[],callouts:[],cameraKeyframes:[]},synthetic.narration,30,'chat'),130,'Legacy renderer shares word-timestamp activation');
for(const actor of ['human','chatgpt','mcp','booking-system','database']){
  const html=renderToStaticMarkup(React.createElement(IsometricSubject,{id:actor,actor,color:'#22D3EE',active:true,width:180,height:180}));
  assert(html.includes('data-reference-pose="IsoNode"')&&(html.includes('data-reference-normalization="200x220"')||html.includes('data-artwork-normalization="solid-alpha-bounds"')||html.includes('data-artwork-normalization="platform-200"')),'Shared pose with explicit semantic or approved-concept normalization');
  if(html.includes('data-artwork-normalization="platform-200"'))assert(html.includes('data-platform-subject=')&&html.includes('data-subject-fit="0.84"'),'Platform assemblies retain a known compact frame');
  assert(!html.includes('data-subject-carrier=')&&!html.includes('data-carrier-mounted-icon='),'No generic carrier boxes');
}
const {referenceSubjectPose,referenceSubjectActor}=require('../src/engine/ReferenceSubjectArtwork.tsx');
const {activeArtworkAt}=require('../src/style2/activity.ts');
for(const frame of [0,20,90,300]){const pose=referenceSubjectPose(176,180,frame,30,0,true),source=activeArtworkAt(frame,30,0,1);assert.equal(pose.scale,source.scale);assert.equal(pose.y,source.y);assert.equal(pose.transform,`translate(0 ${-180*.03+source.y}) translate(88 81) scale(${source.scale}) translate(-88 -81)`);}
assert.equal(referenceSubjectActor('chatgpt'),'client');assert.equal(referenceSubjectActor('mcp'),'mcp-client');
assert.equal(REFERENCE_BLOCK_STYLE.width,260);assert.equal(REFERENCE_BLOCK_STYLE.height,230);assert.equal(REFERENCE_BLOCK_STYLE.platformAccent,'#56CFFF');assert.equal(REFERENCE_BLOCK_STYLE.artworkGlow,'#56CFFF');
for(const [actor,color] of [['client','#F472B6'],['mcp-client','#60A5FA'],['mcp-server','#FB923C'],['booking-system','#34D399'],['authorization-service','#A3E635'],['backend-service','#FBBF24']])assert.equal(referenceBlockColor(actor,'#000000'),color,'Use qf4 reference actor colors');
const {SubjectIdentityRow}=require('../src/engine/SubjectIdentityRow.tsx');const marks=renderToStaticMarkup(React.createElement(SubjectIdentityRow,{marks:['chatgpt','mcp']}));assert(marks.includes('data-subject-identity-row'));assert(!marks.includes('fill="#FFFFFF"'));
console.log(`PASS: quiet/active poses, real-port arrival and inward pulse, finite receipt, exact plinth ports, curved packet travel, ${balanced} centered chapter layouts.`);
