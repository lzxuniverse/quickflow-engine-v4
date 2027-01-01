// Owner feedback regression: deterministic geometry/state/markup only, no image QA.
const fs=require('fs'),assert=require('assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,jsx:4,esModuleInterop:true}}).outputText,f);
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {centeredCardPlacement,progressFooterGeometry,storyPortalScale}=require('../src/engine/stageChromeGeometry.ts');
const {subjectIdentityMarks}=require('../src/engine/subjectIdentity.ts');
const {SubjectIdentityRow}=require('../src/engine/SubjectIdentityRow.tsx');
const {conceptSubjectPose}=require('../src/engine/ReferenceSubjectArtwork.tsx');
const {HolographicProjection}=require('../src/engine/HolographicProjection.tsx');
const {cardLineWidth}=require('../src/style2/presentation.tsx');
const {flowLabelLines}=require('../src/engine/flowAnnotations.ts');
const {projectionAttachment}=require('../src/engine/projectionAttachment.ts');
const {signalTravelFrames}=require('../src/engine/workflowTiming.ts');
const {MCP_PRODUCTION:c}=require('../src/videos/mcp-demo/mcpProduction.ts');
const {sequenceGeometry}=require('../src/engine/sequenceWorkflow.ts');
const {colorContrast}=require('../src/engine/platformAppearance.ts');
for(let count=1;count<=11;count++)for(let row=0;row<Math.ceil(count/3);row++){
 const centers=[];for(let i=row*3;i<Math.min(count,row*3+3);i++){const p=centeredCardPlacement(i,count);assert.equal(p.gridRow,row+1);centers.push(Number(p.gridColumn.split(' ')[0])+1);}
 assert.equal(centers.reduce((a,b)=>a+b,0)/centers.length,4,'Every incomplete roadmap row is centered on the six-track grid');
}
assert.deepEqual(subjectIdentityMarks('chatgpt'),['chatgpt','gemini','claude']);
assert.deepEqual(subjectIdentityMarks('mcp-server'),['mcp']);
assert.deepEqual(subjectIdentityMarks('booking-system'),['cloudbeds','mews','guesty']);
assert.deepEqual(subjectIdentityMarks('api-gateway'),[],'Do not invent a vendor for an internal entity');
assert.deepEqual(subjectIdentityMarks('chatgpt',[]),[],'Explicit creative overrides remain supported');
const row=renderToStaticMarkup(React.createElement(SubjectIdentityRow,{marks:subjectIdentityMarks('chatgpt')}));
assert(row.includes('category-examples')&&row.includes('gemini')&&row.includes('claude'));
assert(!/fill="#(?:fff|ffffff)"/i.test(row));
const idle=conceptSubjectPose(0,30,undefined,false),idleLater=conceptSubjectPose(200,30,undefined,false);
assert.deepEqual(idle,idleLater,'Inactive pose remains quiet');
assert.deepEqual(conceptSubjectPose(300,30,10,true),conceptSubjectPose(300,30,100,true),'Active actors share the global reference oscillator');
for(const px of [200,300,420]){const pose=conceptSubjectPose(300,30,10,true,px);assert(Math.abs(pose.y*px/200-conceptSubjectPose(300,30,10,true).y)<1e-9,'Actual pixel amplitude is shared across sizes');assert(pose.scale>=.96&&pose.scale<=1);}
const hologram=renderToStaticMarkup(React.createElement(HolographicProjection,{rect:{x:300,y:180,width:700,height:360,anchorX:600,anchorY:770,compact:false},cue:{entity:'example',kind:'detail',status:'Sample',title:'Example',facts:[['Value','Returned']]},elapsed:120,end:300,color:'#F472B6',portrait:false,canvasWidth:1920,canvasHeight:1080}));
assert(hologram.includes('data-projection-emitter="example"')&&hologram.includes('data-projection-spine="example"'),'Projection has a visible source and continuous ownership spine');
assert.equal(progressFooterGeometry(1920,1080,8).top,995);
let labels=0,groups=0;
for(const b of c.beats){if(b.view!=='workflow')continue;for(const [w,h]of [[1920,1080],[1080,1920]]){
 const g=sequenceGeometry(w,h,c,b,0),footer=progressFooterGeometry(w,h,c.chapters.length);
 for(const group of g.groups){
  assert(group.rect.y+group.rect.height<=footer.top-24+.01,'The complete group stays above the painted progress footer');
  const actor=g.actors.find(a=>a.id===(b.focus?.[0]?.entity??b.visibleActors?.[0])),origin=actor?.y??h*.64;
  for(const f of [0,10,20,30])assert(origin+(group.rect.y+group.rect.height-origin)*storyPortalScale(f,b.portal)<=footer.top-12+.01,'Portal entrance also protects progress');
  groups++;
 }
 for(const r of g.rows){
  assert(r.annotationLines?.length>0&&r.annotationLines.length<=2);
  assert(r.textBounds.y+r.textBounds.height<=footer.top-24+.01,'Badges stay above the progress backdrop');
  assert.equal(r.annotationLines.join(' '),r.annotationLabel,'Badge keeps whole words');
  assert.equal(r.textBounds.height,r.annotationLines.length*r.annotationFont*1.25+14,'Measured bounds include padding and borders');
  for(const line of r.annotationLines)assert(cardLineWidth(line,r.annotationFont,true)*1.1<=r.labelWidth-30+.01,'Badge width includes the actual CSS padding');
  for(const route of g.connections)for(let i=0;i<=180;i++){
   const p=route.sample(i/180),z=r.textBounds;
   assert(!(p.x>z.x-8&&p.x<z.x+z.width+8&&p.y>z.y-8&&p.y<z.y+z.height+8),'Actual rounded signal corridor stays clear of badge paint');
  }
  labels++;
 }
}}
assert.equal(flowLabelLines('Invoke operation',106,26),undefined,'Long words must not be silently broken into a tall badge');
for(const file of ['SequenceWorkflowScene.tsx','RadialStoryScene.tsx'])assert(!fs.readFileSync(`src/engine/${file}`,'utf8').includes('>{config.sampleLabel}'),'No small footer note is painted');
assert(colorContrast('#E4F5F1','#176F60')>=4.5);
assert(colorContrast('#A9C6D7','#24536E')>=4.5);
for(const id of ['flow-reserve','failure-soldout','failure-retry']){
 const beat=c.beats.find(b=>b.id===id);
 for(const cue of beat.platforms){
  assert(cue.afterArrival,'Outcome dashboards declare arrival gating');
  const arrivals=beat.messages.filter(m=>m.to===cue.entity).map(m=>m.at+signalTravelFrames(m));
  assert(cue.start>=Math.max(...arrivals),'Never show an outcome before its request reaches the owner');
 }
}
const resourceBeat=c.beats.find(b=>b.id==='hood-primitives');
for(const [width,height] of [[1920,1080],[1080,1920]]){
 const g=sequenceGeometry(width,height,c,resourceBeat,489),p=g.projections[0];
 const owner=g.actors.find(a=>a.id==='resources');
 assert(p.anchorY>owner.y&&p.anchorY<owner.y+owner.pixels*.2,'Compact resources emit from their actual assembly, not floating air');
 const target=projectionAttachment({x:p.anchorX,y:p.anchorY},p,p.occluders);
 if(height>width)assert(target.center.x>p.anchorX+200,'Ownership beam avoids the unrelated block directly above the source');
}
// Owner correction: clear quiet routes, compact recognizable subjects, bright values and category labels.
const {PRESENTATION_STYLE,applicationFieldStyle}=require('../src/engine/presentationStyle.ts');
const {subjectDisplayLabel}=require('../src/engine/subjectIdentity.ts');
const {WorkflowConnection}=require('../src/engine/WorkflowConnection.tsx');
const {ReferenceSubjectArtwork}=require('../src/engine/ReferenceSubjectArtwork.tsx');
const {ApplicationProjectionWindow}=require('../src/engine/EntityPlatformWindow.tsx');
assert.equal(subjectDisplayLabel('ChatGPT','chatgpt',['chatgpt','gemini','claude']),'AI Chatbot');
assert.equal(subjectDisplayLabel('ChatGPT','chatgpt',['chatgpt']),'ChatGPT','Single-platform stories keep their exact identity');
assert.equal(subjectDisplayLabel('Hotel System','booking-system',['cloudbeds','mews','guesty']),'Hotel System');
for(const bg of ['#091A3B','#252363','#133A77'])assert(colorContrast(PRESENTATION_STYLE.route,bg)>=3,'Quiet real relationships remain visibly separate from the stage');
for(const [key,value] of [['Approval','Verified'],['Reservation','HB-2048'],['Remaining rooms','2'],['Total','$240'],['Booking','Unavailable']]){const field=applicationFieldStyle(key,value);assert(colorContrast(field.color,field.background)>=4.5,'Actual dashboard values have readable contrast');assert(colorContrast(field.label,field.background)>=4.5,'Dashboard labels remain readable on their real field surface');}
assert(colorContrast(PRESENTATION_STYLE.muted,PRESENTATION_STYLE.field)>=4.5);
const connection=renderToStaticMarkup(React.createElement(WorkflowConnection,{d:'M 10 10 L 100 10'}));
assert(connection.includes('packet-directed')&&!/marker-end|polygon/.test(connection));
for(const file of ['SequenceWorkflowScene.tsx','CircuitEdge.tsx'])assert(!/M-1[23] -[78]L0 0L-1[23] [78]/.test(fs.readFileSync('src/engine/'+file,'utf8')),'No direction arrowheads on connection lines');
for(const actor of ['chatgpt','mcp-client','mcp-server','api-gateway']){
 const html=renderToStaticMarkup(React.createElement('svg',{},React.createElement(ReferenceSubjectArtwork,{actor,color:'#60DFFF',width:200,height:200,frame:0,fps:30,active:false})));
 assert(html.includes('data-render-mode="dimensional-raster"')&&html.includes('concept-v2/subjects.png')&&html.includes('data-subject-fit="0.84"'),'Use the original concept artwork without repainting its native material colors');
 assert(!/fill="#(?:fff|ffffff)"/i.test(html));
}
const dashboard=renderToStaticMarkup(React.createElement(ApplicationProjectionWindow,{app:{id:'fixture',title:'Hotel reservations',accent:'#34D399',layout:'dashboard',fields:[['Approval','Verified'],['Reservation','HB-2048'],['Total','$240']]},width:880,height:350}));
for(const [key,value]of [['Approval','Verified'],['Reservation','HB-2048'],['Total','$240']])assert(dashboard.includes(applicationFieldStyle(key,value).background));
assert(colorContrast(PRESENTATION_STYLE.bubbleInk,PRESENTATION_STYLE.bubble)>=4.5,'Concept glass messages use readable light ink');
const overview=c.beats.find(b=>b.id==='setup-map');
const overviewLinks=sequenceGeometry(1080,1920,c,overview,120).connections;
for(let a=0;a<overviewLinks.length;a++)for(let b=a+1;b<overviewLinks.length;b++){
 const p=overviewLinks[a].points,q=overviewLinks[b].points;
 for(let i=1;i<p.length;i++)for(let j=1;j<q.length;j++){
  let overlap=0;
  if(p[i].y===p[i-1].y&&q[j].y===q[j-1].y&&Math.abs(p[i].y-q[j].y)<7)overlap=Math.min(Math.max(p[i].x,p[i-1].x),Math.max(q[j].x,q[j-1].x))-Math.max(Math.min(p[i].x,p[i-1].x),Math.min(q[j].x,q[j-1].x));
  if(p[i].x===p[i-1].x&&q[j].x===q[j-1].x&&Math.abs(p[i].x-q[j].x)<7)overlap=Math.min(Math.max(p[i].y,p[i-1].y),Math.max(q[j].y,q[j-1].y))-Math.max(Math.min(p[i].y,p[i-1].y),Math.min(q[j].y,q[j-1].y));
  assert(overlap<=28,'Separate overview relationships must not merge into a long false junction');
 }
}
assert(colorContrast(PRESENTATION_STYLE.text,'#092C2E')>=4.5,'Price remains legible against the bright real result card');
assert(colorContrast(PRESENTATION_STYLE.text,'#051D25')>=4.5,'Result metadata uses full-strength light text');
const styleLock=require('../references/concept-visual-style/approved-style-lock.json');
const crypto=require('node:crypto');
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(styleLock.activeAtlas)).digest('hex'),styleLock.atlasHash,'Never replace or recolor the original concept artwork silently');
assert.equal(PRESENTATION_STYLE.header,styleLock.materials.chatHeader.rgb);
assert.equal(PRESENTATION_STYLE.bubble,styleLock.materials.requestGreen.rgb);
assert.equal(PRESENTATION_STYLE.field,styleLock.materials.field.rgb);
const {IsometricSubject}=require('../src/engine/IsometricSubject.tsx');
const sourceBase=renderToStaticMarkup(React.createElement(IsometricSubject,{id:'reference-base',actor:'mcp-server',color:'#FB923C',active:false,width:200,height:200}));
assert(sourceBase.includes('data-concept-foundation="single-beveled-plinth"'),'Use the single thick concept base instead of three stacked decks');
console.log(JSON.stringify({pass:true,roadmapCounts:11,checkedBadgeLayouts:labels,footerGroups:groups,sharedMotion:true,visibleProjectionSource:true,identityExamples:true,noImageQA:true},null,2));
