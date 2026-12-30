export type PreviewMarks=Record<string,{inFrame:number|null;outFrame:number|null}>;

/** Reset this composition only; keep intentionally marked ranges of other work. */
export function clearPreviewRange(marks:PreviewMarks,id:string):PreviewMarks {
  const previous=marks[id];
  if(previous?.inFrame===null&&previous?.outFrame===null) return marks;
  return {...marks,[id]:{inFrame:null,outFrame:null}};
}

export function initializeFullPreview(
  id:string,
  controls:{
    setMarks:(update:(marks:PreviewMarks)=>PreviewMarks)=>void;
    setLoop:(loop:boolean)=>void;
    setRate:(rate:number)=>void;
  },
):void {
  controls.setMarks(marks=>clearPreviewRange(marks,id));
  controls.setLoop(false);
  controls.setRate(1);
}

export interface PreviewStorage {getItem:(key:string)=>string|null;setItem:(key:string,value:string)=>void}

/** Prefer Studio's native time ruler over frame counts, once per session. */
export function preferTimeRuler(storage:PreviewStorage,session:PreviewStorage):boolean {
  const marker='quickflow.time-ruler-v1';
  if(session.getItem(marker)==='done') return false;
  const changed=storage.getItem('remotion.timelineShowFrames')==='true';
  storage.setItem('remotion.timelineShowFrames','false');
  session.setItem(marker,'done');
  return changed;
}

/** Remotion 4.0.551 persists marks and loop separately from composition duration.
 * Repair only the explicitly requested composition, once per browser session.
 * A reload is required when values change because Studio has already loaded its
 * own React state. This avoids private-context imports and state duplication.
 */
export function repairStoredPreview(id:string,storage:PreviewStorage,session:PreviewStorage,playbackRate=1,revision=""):boolean {
  const marker=`quickflow.full-preview-v2.${id}.${playbackRate}${revision?`.${revision}`:""}`;
  if(session.getItem(marker)==='done') return false;
  let marks:PreviewMarks={};
  try {const value=JSON.parse(storage.getItem('remotion.editor.marksv2')??'{}');if(value&&typeof value==='object'&&!Array.isArray(value)) marks=value;} catch {return false;}
  const old=marks[id];
  const clipped=old!=null&&(old.inFrame!=null||old.outFrame!=null);
  const looping=storage.getItem('remotion.loop')!=='false';
  const rate=storage.getItem('remotion.playbackrate');
  const fast=rate!==String(playbackRate);
  storage.setItem('remotion.editor.marksv2',JSON.stringify(clearPreviewRange(marks,id)));
  storage.setItem('remotion.loop','false');
  storage.setItem('remotion.playbackrate',String(playbackRate));
  session.setItem(marker,'done');
  return clipped||looping||fast;
}
