import type { MasterDiagramDef, WorkflowSceneDef } from './types';
import {routeDiagramEdge} from './diagramRouting';

/** Diagram geometry depends only on its topology and viewport, never on popups. */
export function layoutWorkflowScene(scene: WorkflowSceneDef, width: number, height: number, overview = false): WorkflowSceneDef {
  if (scene.specialKind || !scene.nodes.length) return scene;
  const portrait=height>width;
  const xs=[...new Set(scene.nodes.map(n=>n.x))].sort((a,b)=>a-b);
  const minY=Math.min(...scene.nodes.map(n=>n.y)), maxY=Math.max(...scene.nodes.map(n=>n.y));
  const outerParallel=scene.nodes.filter(n=>n.x===xs[0]).length>=3 || scene.nodes.filter(n=>n.x===xs.at(-1)).length>=3;
  const stack=portrait && (xs.length>3 || xs.length>=3 && outerParallel);
  const spread=(v:number,min:number,max:number,start:number,end:number)=>min===max?(start+end)/2:start+(v-min)/(max-min)*(end-start);
  const nodes=scene.nodes.map(node=>{
    const siblings=scene.nodes.filter(n=>n.x===node.x).sort((a,b)=>a.y-b.y);
    const sideLabel=stack && siblings.length===1;
    const rowCount=stack?siblings.length:xs.length;
    return {...node,
      x:portrait ? stack ? sideLabel?210:spread(siblings.findIndex(n=>n.id===node.id),0,siblings.length-1,180,width-180) : spread(xs.indexOf(node.x),0,xs.length-1,180,width-180)
        : spread(xs.indexOf(node.x),0,xs.length-1,180,width-180),
      y:portrait ? stack ? spread(xs.indexOf(node.x),0,xs.length-1,350,1360) : spread(node.y,minY,maxY,350,1350)
        : spread(node.y,minY,maxY,280,740),
      tilePixels:portrait?128:112,
      labelPlacement:sideLabel?'right' as const:'below' as const,
      labelWidth:sideLabel?560:portrait?Math.min(300,(width-80)/rowCount-24):Math.min(300,(width-200)/xs.length-28),
      labelFontSize:portrait?32:28,
      labelSubfontSize:22,
    };
  });
  const edges=scene.edges.map(edge=>routeDiagramEdge(edge,nodes,width,height));
  return {...scene,nodes,edges,layoutViewport:{width,height}};
}

export function layoutMasterDiagram(master:MasterDiagramDef,width:number,height:number):MasterDiagramDef {
  const scene=layoutWorkflowScene({id:'overview',frameRange:[0,1],nodes:master.nodes,edges:master.edges,callouts:[],cameraKeyframes:[]},width,height,true);
  return {nodes:scene.nodes,edges:scene.edges};
}
