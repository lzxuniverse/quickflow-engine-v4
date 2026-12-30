const fs=require('fs'),assert=require('assert/strict'),ts=require('typescript'),crypto=require('crypto');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {ReferenceVideoHud,referenceHudMetrics,referenceSceneTitle}=require('../src/engine/ReferenceVideoHud.tsx');
const {layoutCanonicalHeadline,canonicalGlyphCoverage}=require('../src/style2/canonical/layout.ts');
const {channelUnderlineAt}=require('../src/style2/ChannelName.tsx');
const {MCP_PRODUCTION:c}=require('../src/videos/mcp-demo/mcpProduction.ts');
const legacy=require('../src/videos/mcp/mcpHowItWorks.ts').MCP_HOW_IT_WORKS;
const refund=require('../src/videos/refundFlowPreview.ts').REFUND_FLOW_PREVIEW;
const manifest=require('../src/engine/reference-hud-manifest.json');
for(const [file,hash] of Object.entries(manifest.files))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),hash,file+' reference fidelity');
const errors=[];let headings=0;
for(const [w,h] of [[1920,1080],[1080,1920]]){
 const m=referenceHudMetrics(w,h);assert.equal(m.brand.width,250);assert.equal(m.brand.x,72);assert.equal(m.chapterX,w-72);assert.equal(m.title.fontSize,40);assert.equal(m.title.y,96);
 for(const original of [...c.beats.map(b=>b.title),...[...legacy.captions,...refund.captions].map(cap=>cap.sceneTitle??cap.kicker.replace(/^\d+\s*[•·./-]\s*/, '')).filter(Boolean)])try{const text=referenceSceneTitle(original);assert.deepEqual(canonicalGlyphCoverage(text),[]);const l=layoutCanonicalHeadline({text,...m.title,fit:'fixed',align:'left'});assert.equal(l.capHeight,40);headings++;}catch(e){errors.push(`${w}: ${original}: ${e.message}`);}
 const props={fps:30,width:w,height:h,duration:300,sceneTitle:'FOLLOW THE REQUEST',sceneStart:0,chapters:[{id:'a',title:'Follow the Flow',start:0,end:300}]};
 const early=renderToStaticMarkup(React.createElement(ReferenceVideoHud,{...props,frame:0}));assert(!early.includes('data-channel-name='));
 const middle=renderToStaticMarkup(React.createElement(ReferenceVideoHud,{...props,frame:150}));assert(middle.includes('data-channel-name="owner-artwork"'));assert(middle.includes('data-channel-decoration="underline"'));assert(middle.includes('data-canonical-headline="true"'));assert(middle.includes('font-size="24"'));assert(middle.includes('data-chapter-progress="0.5"'));assert(!middle.includes('data-progress-head'));
}
assert.equal(channelUnderlineAt(450).sweep,null);
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
console.log(`PASS: ${Object.keys(manifest.files).length} byte-identical source dependencies/assets; exact reference logo/title/progress metrics and clock behavior; ${headings} native-orientation title fits. No visual QA performed.`);
