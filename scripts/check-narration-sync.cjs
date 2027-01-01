// Read-only regression for the owner-approved synchronization repairs, not full-video approval.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,jsx:4,esModuleInterop:true}}).outputText,f);
const {MCP_PRODUCTION:c}=require('../src/videos/mcp-demo/mcpProduction.ts');
const {alignResultChain,narrationCueFrame}=require('../src/engine/narrationTiming.ts');
const {signalTravelFrames,PROJECTION_ASSEMBLY_FRAMES}=require('../src/engine/workflowTiming.ts');
const {sequenceGeometry}=require('../src/engine/sequenceWorkflow.ts');
const {hologramState}=require('../src/engine/HolographicProjection.tsx');
// Independently identify the actual supplied words rather than deriving expectations from cue configuration.
const voice=id=>c.narration.find(n=>n.id===id);
const wordFrame=(id,text)=>{const n=voice(id),w=n.words.find(w=>w.text===text);assert(w,`Missing measured word ${text}`);return n.startFrame+Math.round(w.startSeconds*30);};
for(const n of c.narration)assert.equal(crypto.createHash('sha256').update(fs.readFileSync('public/'+n.asset)).digest('hex'),n.sha256,'Do not retime against different audio');
const result=c.beats.find(b=>b.id==='flow-result'),cue=result.platforms[0];
const expectedResult=wordFrame('flow-result','Three');
assert.equal(result.start+cue.start+PROJECTION_ASSEMBLY_FRAMES,expectedResult,'Returned facts lock on the spoken quantity');
let lastArrival=0;
for(const message of result.messages){
 assert(message.at>=lastArrival,'Every upstream result arrives before the next hop dispatches');
 assert(signalTravelFrames(message)>=18,'Packet has a readable finite journey');
 lastArrival=message.at+signalTravelFrames(message);
}
assert.equal(lastArrival,cue.start,'Projection begins only at the actual final arrival');
for(const [width,height]of [[1920,1080],[1080,1920]]){
 assert.equal(sequenceGeometry(width,height,c,result,lastArrival-1).projections.length,0);
 const projection=sequenceGeometry(width,height,c,result,expectedResult-result.start).projections[0];
 assert(projection,'Result window present in both orientations');
 assert.equal(hologramState(expectedResult-result.start-projection.cue.start,1000).assembly,1);
}
const approval=c.beats.find(b=>b.id==='flow-approval'),message=approval.messages[0],window=approval.platforms[0];
const expectedApproval=wordFrame('flow-approval','approve');
assert.equal(approval.start+message.at+signalTravelFrames(message),expectedApproval,'Approval receipt matches the spoken action');
assert.equal(approval.start+window.start+PROJECTION_ASSEMBLY_FRAMES+window.approvedAt,expectedApproval,'Rendered approval UI matches receipt');
assert.equal(signalTravelFrames({}),50,'Unauthored legacy packet timing stays unchanged');
assert.throws(()=>narrationCueFrame(voice('flow-result'),{phrase:'nonexistent spoken anchor'},30),/missing/);
assert.throws(()=>alignResultChain([{from:'a',to:'b',at:0}], 'b',70),/insufficient/);
assert.equal(c.durationInFrames+724,26729);
console.log(JSON.stringify({pass:true,audioHashes:c.narration.length,resultFrame:expectedResult,approvalFrame:expectedApproval,causalHops:result.messages.length,orientations:2,totalFrames:26729}));
