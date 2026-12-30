// Deterministic geometry regression check. No browser, audio or render is started.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const ts = require('typescript');
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true},
}).outputText, file);
const root = path.resolve(__dirname, '..');
const {MCP_HOW_IT_WORKS: config} = require(path.join(root,'src/videos/mcp/mcpHowItWorks.ts'));
const {layoutWorkflowScene, layoutMasterDiagram} = require(path.join(root,'src/engine/responsiveLayout.ts'));
const {getNodeDims, getPortPoint} = require(path.join(root,'src/engine/nodeGeometry.ts'));
const {activeEntityCallouts,placeAnchoredProjections}=require(path.join(root,'src/engine/anchoredProjections.ts'));
const {getPlatformCallouts}=require(path.join(root,'src/engine/platformProjection.ts'));
const {nodeRects,intersects,segmentHitsRect}=require(path.join(root,'src/engine/layoutGeometry.ts'));
const {routePolyline} = require(path.join(root,'src/engine/orthogonalRoute.ts'));
const {getPlatformAppearance,colorContrast,readableBrandText}=require(path.join(root,'src/engine/platformAppearance.ts'));
const platforms=['chatgpt','claude','gemini','github','shopify','postgres','cursor','antigravity','stripe','booking','gmail','sheets','airtable','policy-hud','analytics-hud'];
for(const platform of platforms) {
  const p=getPlatformAppearance(platform);
  assert(colorContrast('#FFFFFF',p.background)>=12,`${platform}: dark native window`);
  for(const [fg,bg] of [[p.text,p.background],[p.text,p.surface],[p.muted,p.surface],[p.headerText,p.sidebar],[p.headerMuted,p.sidebar],[p.accent,p.surface]]) {
    assert(colorContrast(fg,bg)>=4.5,`${platform}: unreadable text ${fg} on ${bg}`);
  }
  assert(colorContrast(readableBrandText(p.accent),p.accent)>=4.5);
}
console.log(`PASS: ${platforms.length} colorful dark platform palettes; body, muted text, toolbar and action contrast >= 4.5:1.`);
let diagrams = 0, routes = 0, projectionGroups=0, maxParallel=0;
for (const [width,height] of [[1920,1080],[1080,1920]]) {
  const master = layoutMasterDiagram(config.masterDiagram,width,height);
  assert.equal(master.nodes.length,6);
  for (const raw of [...config.scenes,{id:'master',frameRange:[0,1],...master,callouts:[],cameraKeyframes:[]}]) {
    const scene = raw.id === 'master' ? raw : layoutWorkflowScene(raw,width,height);
    if (scene.specialKind) continue;
    assert.equal(scene.nodes.length,raw.nodes.length);
    if(raw.id!=='master') {
      const withoutWindows=layoutWorkflowScene({...raw,callouts:[],nodes:raw.nodes.map(({platform,platformMeta,narrationAliases,...node})=>node)},width,height);
      const geometry=nodes=>nodes.map(n=>[n.id,n.x,n.y,n.tilePixels,n.labelWidth,n.labelPlacement]);
      assert.deepEqual(geometry(scene.nodes),geometry(withoutWindows.nodes),`${scene.id}: popups cannot reflow the diagram`);
    }
    for (const node of scene.nodes) {
      const dims = getNodeDims(node);
      assert(node.x-dims.w/2 >= 0 && node.x+dims.w/2 <= width, `${scene.id}: tile horizontal bounds`);
      assert(node.y-dims.h/2 >= 185 && node.y+dims.h/2 <= height-120, `${scene.id}: tile vertical bounds`);
      assert(node.labelFontSize >= 28, `${scene.id}: readable label size`);
      const leftPort=getPortPoint(node,'left');assert(leftPort.x>node.x-dims.w/2&&leftPort.x<node.x&&leftPort.y>node.y,'Port must land on the left plinth sidewall');
      if (node.labelPlacement === 'right') assert(node.x+dims.w/2+18+node.labelWidth <= width);
    }
    for(const a of scene.nodes) for(const b of scene.nodes) {
      if(a.id>=b.id) continue;
      const ra=nodeRects(a),rb=nodeRects(b);
      for(const x of [ra.tile,ra.label]) for(const y of [rb.tile,rb.label]) assert(!intersects(x,y),`${scene.id}: overlapping ${a.id}/${b.id}`);
    }
    const cues=getPlatformCallouts(scene,config.narrationSegments,config.fps);
    const cuts=[...new Set(cues.flatMap(c=>[c.frameRange[0],c.frameRange[1]]))];
    const checked=new Set();
    for(const frame of cuts) {
      const active=activeEntityCallouts(cues,frame,scene.id).filter(c=>{const n=scene.nodes.find(n=>n.id===c.nodeId);return n&&frame>=(n.enterFrame??-Infinity)&&frame<=(n.exitFrame??Infinity);});
      const key=active.map(c=>c.id).join('|');if(checked.has(key)||!active.length)continue;checked.add(key);
      const windows=placeAnchoredProjections(active,scene.nodes,width,height);
      assert.equal(windows.length,active.length,`${scene.id}: no suppressed concurrent entities`);
      maxParallel=Math.max(maxParallel,windows.length);
      for(const window of windows) {
        assert(window.x>=28&&window.x+window.width<=width-28&&window.y>=190&&window.y+window.height<=height-170);
        for(const node of scene.nodes) for(const box of [nodeRects(node).tile,nodeRects(node).label]) assert(!intersects(window,box,8),`${scene.id}: window/node collision`);
      }
      for(let i=0;i<windows.length;i++) for(let j=i+1;j<windows.length;j++) assert(!intersects(windows[i],windows[j],10));
      projectionGroups++;
    }
    for (const edge of scene.edges) {
      const from=scene.nodes.find(n=>n.id===edge.from),to=scene.nodes.find(n=>n.id===edge.to);
      assert(from && to);
      const points=[getPortPoint(from,edge.fromPort),...edge.waypoints,getPortPoint(to,edge.toPort)];
      for (let i=1;i<points.length;i++) assert(points[i].x===points[i-1].x || points[i].y===points[i-1].y, `${scene.id}: orthogonal route`);
      for(let i=1;i<points.length;i++) for(const n of scene.nodes) {
        if(n.id===edge.from||n.id===edge.to)continue;
        for(const box of [nodeRects(n).tile,nodeRects(n).label]) assert(!segmentHitsRect(points[i-1],points[i],box),`${scene.id}: trace crosses ${n.id}`);
      }
      const route=routePolyline(points);
      for (const [t,expected] of [[0,points[0]],[1,points.at(-1)]]) {
        const actual=route.sample(t);
        assert(Math.hypot(actual.x-expected.x,actual.y-expected.y) < 1e-8);
      }
      assert(!/NaN|Infinity/.test(route.d));
      routes++;
    }
    diagrams++;
  }
}
console.log(`PASS: ${diagrams} diagrams, ${routes} label-safe routes, ${projectionGroups} active-window groups, up to ${maxParallel} simultaneous windows; both orientations.`);
