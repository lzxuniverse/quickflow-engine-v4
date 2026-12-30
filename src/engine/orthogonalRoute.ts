type Point = {x:number;y:number};

/** Rounded orthogonal routing with pulse samples on the same route. */
export function routePolyline(points: Point[]) {
  const distance = (a:Point,b:Point) => Math.hypot(b.x-a.x,b.y-a.y);
  const move = (a:Point,b:Point,d:number) => {
    const length = distance(a,b);
    return length ? {x:a.x+(b.x-a.x)*d/length,y:a.y+(b.y-a.y)*d/length} : a;
  };
  let d = `M ${points[0].x} ${points[0].y}`;
  for(let i=1;i<points.length-1;i++) {
    const p=points[i], radius=Math.min(16,distance(points[i-1],p)/2,distance(p,points[i+1])/2);
    const a=move(p,points[i-1],radius),b=move(p,points[i+1],radius);
    d+=` L ${a.x} ${a.y} Q ${p.x} ${p.y} ${b.x} ${b.y}`;
  }
  const end=points[points.length-1]; d+=` L ${end.x} ${end.y}`;
  const lengths=points.slice(1).map((p,i)=>distance(points[i],p));
  const total=lengths.reduce((a,b)=>a+b,0);
  return {d,sample:(t:number)=>{
    let remaining=Math.max(0,Math.min(1,t))*total;
    for(let i=0;i<lengths.length;i++) {
      if(remaining<=lengths[i]) return move(points[i],points[i+1],remaining);
      remaining-=lengths[i];
    }
    return end;
  }};
}
