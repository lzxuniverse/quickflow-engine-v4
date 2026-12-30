// Functional artwork/palette checks only. This script does not inspect or judge rendered frames.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file);
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {PROOF_CROPS,TECHNICAL_ART_NAMES}=require('../src/engine/ProofArtwork.tsx');
const {QuantumIcon}=require('../src/engine/QuantumIcon.tsx');
const {getPlatformAppearance,colorContrast}=require('../src/engine/platformAppearance.ts');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file));
const png=file=>{const b=read(file);assert.equal(b.subarray(1,4).toString(),'PNG');return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),type:b[25]};};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(hash(read('references/drafts/mcp-style-proof-v1.png')),hash(read('public/assets/quickflow/style-proof-v1.png')),'Runtime source must remain identical to selected proof');
const proof=png('public/assets/quickflow/style-proof-v1.png');
for(const entry of Object.values(PROOF_CROPS))for(const [x,y,w,h] of Object.values(entry)){assert(w>0&&h>0&&x>=0&&y>=0&&x+w<=proof.width&&y+h<=proof.height,'Artwork viewport exceeds source bounds');}
const atlas=png('public/assets/quickflow/technical-atlas-v1.png');
assert.equal(atlas.width/6,atlas.height/4,'Atlas must have 24 square cells');assert.equal(TECHNICAL_ART_NAMES.length,24);
const source=read('src/engine/types.ts').toString();
const kinds=[...source.split('export type QuantumIconKind =')[1].split('export type NodeSizeVariant')[0].matchAll(/'([^']+)'/g)].map(m=>m[1]);
for(const kind of kinds){const html=renderToStaticMarkup(React.createElement(QuantumIcon,{kind,uid:`check-${kind}`}));assert(/data-(semantic-(actor|asset)|market-(brand|subject))=/.test(html),`No semantic isometric artwork for ${kind}`);assert(!/fill="#(?:fff|ffffff)"/i.test(html),'Pure-white monochrome icon');}
for(const kind of ['chatgpt','booking','claude','gemini','github','shopify','postgres','cursor','antigravity','stripe','gmail','sheets','airtable','policy-hud','analytics-hud']){const p=getPlatformAppearance(kind);assert(colorContrast(p.text,p.surface)>=4.5);assert(colorContrast('#FFFFFF',p.background)>=12);}
for(const name of ['QuantumIcon.tsx','VividSubjectIcon.tsx','ReferenceSubjectIcon.tsx','SculptedSubject.tsx'])assert(!/torusGeometry|meshStandardMaterial|strokeLinejoin="round"/.test(read(`src/engine/${name}`).toString()),`${name}: rejected subject drawing reintroduced`);
console.log(`PASS: identical proof source, five bounded subject viewports, 24-cell atlas, all ${kinds.length} semantic icon kinds, 15 dark platform palettes; no pixel-fidelity claim.`);
