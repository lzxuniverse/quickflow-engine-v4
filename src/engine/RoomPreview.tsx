import React from 'react';
import {staticFile} from 'remotion';
/** Room-photo viewport from approved concept 3. Live pricing/status is never part of this crop. */
export const RoomPreview:React.FC=()=> <svg aria-label="Ocean View sample room" viewBox="934 198 332 177" preserveAspectRatio="xMidYMid slice" style={{display:'block',width:'100%',height:'100%',overflow:'hidden'}}><image href={staticFile('assets/quickflow/concept-v2/room-source.png')} width={1672} height={941}/></svg>;
