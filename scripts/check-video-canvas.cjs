// Reproduce the installed Fiber event-manager crash without a browser or GPU.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
for(const ext of ['.ts','.tsx']) require.extensions[ext]=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file);
const {events:createPointerEvents}=require('@react-three/fiber');
const {createVideoCanvasEvents}=require('../src/engine/videoCanvasEvents.ts');
const {VideoThreeCanvas}=require('../src/engine/VideoThreeCanvas.tsx');
let state={events:{}};
state.set=update=>{state={...state,...(typeof update==='function'?update(state):update)};};
const store={getState:()=>state};
const original=createPointerEvents(store);
state.events=original;
assert.throws(()=>original.connect(null),/addEventListener/,'Reproduce the exact dependency failure reported by the owner');
const element=VideoThreeCanvas({width:180,height:180,children:null});
assert.equal(element.props.events,createVideoCanvasEvents,'Actual subject canvas must install the non-interactive manager');
let listenerCalls=0;
const source={addEventListener:()=>listenerCalls++,removeEventListener:()=>listenerCalls++};
for(let i=0;i<100;i++){
  const manager=element.props.events(store);
  // The same optional calls that Fiber performs at creation and teardown.
  for(const target of [null,source,null]) manager.connect?.(target);
  manager.disconnect?.();
  assert.equal(manager.enabled,false);
}
assert.equal(listenerCalls,0,'Video canvas must never touch DOM listeners');
const subject=fs.readFileSync(path.resolve(__dirname,'../src/engine/SculptedSubject.tsx'),'utf8');
assert(!subject.includes("from '@remotion/three'"),'Subject must use the shared safe wrapper');
console.log('PASS: installed Fiber null-target crash reproduced; actual VideoThreeCanvas wiring handles 100 null/live/teardown cycles with zero DOM listeners.');
