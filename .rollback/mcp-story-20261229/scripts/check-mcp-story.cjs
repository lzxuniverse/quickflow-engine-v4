// Functional readiness checks only. Does not generate speech or render video.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const {execFileSync}=require('node:child_process');
require.extensions['.ts']=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true},
}).outputText,file);
const root=path.resolve(__dirname,'..');
const {MCP_HOW_IT_WORKS:config}=require(path.join(root,'src/videos/mcp/mcpHowItWorks.ts'));
const source=JSON.parse(fs.readFileSync(path.join(root,'src/videos/mcp/hotel-story.json'),'utf8'));
const script=JSON.parse(fs.readFileSync(path.join(root,'src/videos/mcp/narration.story.script.json'),'utf8'));
assert.equal(config.presentation,'audience-story');assert(!config.masterDiagram);
assert(config.durationInFrames>=18000&&config.durationInFrames<=27000);
assert.equal(config.scenes.length,22);assert.equal(new Set(config.scenes.map(s=>s.storyBeat.chapter)).size,7);
let end=0;
for(let i=0;i<config.scenes.length;i++) {
  const scene=config.scenes[i],beat=scene.storyBeat,segment=script.segments[i];
  assert.equal(scene.frameRange[0],end);end=scene.frameRange[1];
  assert.equal(scene.nodes.length+scene.edges.length+scene.callouts.length,0);
  assert(beat&&beat.title&&beat.primary);assert(!scene.portalTarget);
  assert.equal(segment.text,source.scenes[i].narration);
  assert.equal(segment.startFrame,scene.frameRange[0]+12);
  assert(segment.startFrame+segment.windowFrames<=scene.frameRange[1]);
  if(beat.kind!=='build') assert(!/JSON-RPC|stdio|Streamable HTTP|SSE|Capability Negotiation|MCP Client|MCP Server|initialize/i.test(JSON.stringify(beat)));
  if(beat.kind==='chat')assert(beat.userMessage);
  if(beat.kind==='connection') {
    assert(beat.steps?.length>=3,'Connections must show the actual app journey, never two abstract name cards.');
    assert(beat.steps.some(step=>step.beat.userMessage)&&beat.steps.some(step=>step.beat.kind==='result')&&beat.steps.some(step=>step.beat.assistantMessage));
  }
  if(beat.steps) {
    assert.equal(beat.steps[0].at,0);
    beat.steps.forEach((step,index)=>assert(step.at>=0&&step.at<1&&(!index||step.at>beat.steps[index-1].at)));
  }
  if(beat.kind==='build')assert(beat.prompt.length>400&&/confirmation/.test(beat.prompt));
}
assert.equal(end,config.durationInFrames);
assert.equal(config.scenes.filter(s=>s.storyBeat.kind==='build').length,3);
for(const segment of config.narrationSegments) {
  const file=path.resolve(root,'public',segment.asset);
  assert(file.startsWith(path.join(root,'public')+path.sep)&&fs.existsSync(file));
  const duration=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','json',file],{encoding:'utf8'})).format.duration;
  assert(Number(duration)*config.fps<=segment.windowFrames,`${segment.id}: audio does not fit`);
  assert(segment.words?.length>0);
}
console.log(`PASS: audience story; ${config.scenes.length} scenes, 7 chapters, 3 coding prompts, ${config.durationInFrames/config.fps}s, no technical diagram in main story.`);
if(config.narrationSegments.length!==config.scenes.length) {
  console.log(`PENDING: new voiceover ${config.narrationSegments.length}/${config.scenes.length}; legacy audio is excluded.`);
  if(process.argv.includes('--require-audio'))process.exitCode=1;
} else console.log('PASS: all new audio files exist, fit the timeline, and have word timestamps.');
