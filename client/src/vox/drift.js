// Shared flow with predictive personal space. All calculations use canvas pixels,
// so avoidance behaves the same on wide and narrow fields.
export function stepDrift(voices,width,height,seconds,time,rate,moving=true) {
  const dt=Math.min(.08,Math.max(0,seconds));
  if(!dt||width<=0||height<=0)return;
  const unit=Math.min(width,height),speed=unit*(.012+Math.pow(rate,1.5)*.075);
  const bodies=voices.map((v,i)=>{
    const size=v.size||62,r=size*.49+5;
    return {v,i,r,x:v.x*width,y:v.y*height,vx:(v.vx||0)*width,vy:(v.vy||0)*height,
      px:Math.max(r+2,size*.52+2),py:Math.max(r+2,size*.5+10)};
  });
  const steps=Math.ceil(dt/(1/60)),h=dt/steps;
  for(let step=0;step<steps;step++){
    const targets=bodies.map(b=>{
      const phase=b.i*2.399963,t=time+step*h;
      // Long, interwoven currents replace a separate repeating orbit per shape.
      let x=(Math.sin(t*.13+phase)*.6+Math.cos(b.y/height*3.1+t*.09)*.4)*speed;
      let y=(Math.cos(t*.11+phase)*.6-Math.sin(b.x/width*3.4-t*.08)*.4)*speed;
      const edge=unit*.15;
      const wall=(p,pad,limit)=>Math.max(0,(pad+edge-p)/edge)-Math.max(0,(p-(limit-pad-edge))/edge);
      x+=wall(b.x,b.px,width)*speed*3;y+=wall(b.y,b.py,height)*speed*3;
      for(const other of bodies){
        if(other===b)continue;
        let dx=b.x-other.x,dy=b.y-other.y,d=Math.hypot(dx,dy);
        if(d<.001){dx=Math.cos(phase);dy=Math.sin(phase);d=1}
        const nx=dx/d,ny=dy/d,min=b.r+other.r;
        const predicted=Math.hypot(dx+(b.vx-other.vx)*.8,dy+(b.vy-other.vy)*.8);
        const range=min+unit*.14;
        if(Math.min(d,predicted)<range){
          const weight=Math.max(0,1-(Math.min(d,predicted)-min)/(range-min));
          const turn=(b.i+other.i)%2?1:-1;
          x+=(nx*2.8-ny*turn*.95)*speed*weight;
          y+=(ny*2.8+nx*turn*.95)*speed*weight;
        }
      }
      const magnitude=Math.hypot(x,y),cap=speed*1.7;
      if(magnitude>cap){x*=cap/magnitude;y*=cap/magnitude}
      return {x,y};
    });
    bodies.forEach((b,i)=>{
      if(b.v.drag){b.vx=b.vy=0;return}
      if(!moving)return;
      const mix=1-Math.exp(-h/.9);b.vx+=(targets[i].x-b.vx)*mix;b.vy+=(targets[i].y-b.vy)*mix;
      b.x+=b.vx*h;b.y+=b.vy*h;
    });
    // Small contact corrections are a last resort; anticipation does the steering.
    for(let iteration=0;iteration<64;iteration++){
      for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
        const a=bodies[i],b=bodies[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=a.r+b.r;
        if(d>=min||a.v.drag&&b.v.drag)continue;
        if(d<.00001){dx=Math.cos((i+j)*2.399963);dy=Math.sin((i+j)*2.399963);d=1}
        const nx=dx/d,ny=dy/d,depth=min-d+.001;
        const wa=a.v.drag?0:b.v.drag?1:.5,wb=1-wa;
        a.x-=nx*depth*wa;a.y-=ny*depth*wa;b.x+=nx*depth*wb;b.y+=ny*depth*wb;
        const approach=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
        if(approach<0){a.vx+=approach*nx*wa;a.vy+=approach*ny*wa;b.vx-=approach*nx*wb;b.vy-=approach*ny*wb}
      }
      bodies.forEach(b=>{if(!b.v.drag){b.x=Math.max(b.px,Math.min(width-b.px,b.x));b.y=Math.max(b.py,Math.min(height-b.py,b.y))}});
      let residual=0;
      for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++)residual=Math.max(residual,bodies[i].r+bodies[j].r-Math.hypot(bodies[i].x-bodies[j].x,bodies[i].y-bodies[j].y));
      if(residual<.01)break;
    }
  }
  bodies.forEach(b=>{b.v.x=b.x/width;b.v.y=b.y/height;b.v.vx=b.vx/width;b.v.vy=b.vy/height});
}
