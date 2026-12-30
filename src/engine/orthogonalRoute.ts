type Point = {x:number;y:number};

/** One rounded centerline for the stroke and constant arc-length packet sampling. */
export function routePolyline(points:Point[]){
  if(!points.length)throw new Error('A route requires an endpoint');
  const distance=(a:Point,b:Point)=>Math.hypot(b.x-a.x,b.y-a.y);
  const move=(a:Point,b:Point,d:number)=>{const length=distance(a,b);return length?{x:a.x+(b.x-a.x)*d/length,y:a.y+(b.y-a.y)*d/length}:a;};
  let d=`M ${points[0].x} ${points[0].y}`;
  const track:Point[]=[points[0]];
  for(let i=1;i<points.length-1;i++){
    const p=points[i],radius=Math.min(16,distance(points[i-1],p)/2,distance(p,points[i+1])/2),a=move(p,points[i-1],radius),b=move(p,points[i+1],radius);
    d+=` L ${a.x} ${a.y} Q ${p.x} ${p.y} ${b.x} ${b.y}`;track.push(a);
    for(let step=1;step<=20;step++){const t=step/20;track.push({x:(1-t)**2*a.x+2*(1-t)*t*p.x+t*t*b.x,y:(1-t)**2*a.y+2*(1-t)*t*p.y+t*t*b.y});}
  }
  const end=points[points.length-1];d+=` L ${end.x} ${end.y}`;track.push(end);
  const lengths=track.slice(1).map((p,i)=>distance(track[i],p)),total=lengths.reduce((a,b)=>a+b,0);
  return {d,length:total,sample:(t:number)=>{let remaining=Math.max(0,Math.min(1,t))*total;for(let i=0;i<lengths.length;i++){if(remaining<=lengths[i])return move(track[i],track[i+1],remaining);remaining-=lengths[i];}return end;}};
}

/** Short leading pulse stays on the exact same rounded centerline, including elbows. */
export function routeSegmentD(route:ReturnType<typeof routePolyline>,from:number,to:number){
  const count=Math.max(1,Math.ceil(Math.abs(to-from)*route.length/3));
  return Array.from({length:count+1},(_,i)=>{const p=route.sample(from+(to-from)*i/count);return `${i?'L':'M'} ${p.x} ${p.y}`;}).join(' ');
}
