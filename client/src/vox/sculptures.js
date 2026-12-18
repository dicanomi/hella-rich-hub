// Small mathematical wireframes, projected in 3D without a rendering dependency.
// Shape families and nested shells follow the seven supplied Figma references.
export const SHAPE_NAMES = ['Cube', 'Dodecahedron', 'Cube / octahedron', 'Merkaba', 'Icosidodecahedron', 'Toroidal lattice', 'Stellated octahedron'];
const distance = (a,b) => Math.hypot(...a.map((x,i)=>x-b[i]));
function nearestEdges(vertices) {
  let shortest=Infinity;
  for(let a=0;a<vertices.length;a++)for(let b=a+1;b<vertices.length;b++)shortest=Math.min(shortest,distance(vertices[a],vertices[b]));
  const edges=[];
  for(let a=0;a<vertices.length;a++)for(let b=a+1;b<vertices.length;b++)if(distance(vertices[a],vertices[b])<shortest*1.01)edges.push([a,b]);
  return edges;
}
const mesh = vertices => ({vertices,edges:nearestEdges(vertices)});
function normalize(shape) {
  const radius=Math.max(...shape.vertices.map(v=>Math.hypot(...v)));
  return {...shape,vertices:shape.vertices.map(v=>v.map(x=>x/radius))};
}
const signs=[-1,1], phi=(1+Math.sqrt(5))/2;
const cube=mesh(signs.flatMap(x=>signs.flatMap(y=>signs.map(z=>[x,y,z]))));
const octa=mesh([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]);
const tetra=mesh([[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]]);
const dodeca=mesh([...cube.vertices,...signs.flatMap(a=>signs.flatMap(b=>[[0,a/phi,b*phi],[a/phi,b*phi,0],[b*phi,0,a/phi]]))]);
const icosa=mesh(signs.flatMap(a=>signs.flatMap(b=>[[0,a,b*phi],[a,b*phi,0],[b*phi,0,a]])));
const icosidodeca=mesh(icosa.edges.map(([a,b])=>icosa.vertices[a].map((x,i)=>(x+icosa.vertices[b][i])/2)));
function torus() {
  const vertices=[],edges=[],major=16,minor=8;
  for(let a=0;a<major;a++)for(let b=0;b<minor;b++) {
    const u=a/major*Math.PI*2,v=b/minor*Math.PI*2,r=.72+.27*Math.cos(v);
    vertices.push([r*Math.cos(u),.27*Math.sin(v),r*Math.sin(u)]);
    edges.push([a*minor+b,((a+1)%major)*minor+b],[a*minor+b,a*minor+(b+1)%minor]);
  }
  return {vertices,edges};
}
function shells(shape,scales=[1,.68,.43]) {
  shape=normalize(shape);
  return scales.map((scale,i)=>({...shape,scale,layer:i}));
}
export function buildSculpture(index) {
  switch(index) {
    case 0:return shells(cube);
    case 1:return shells(dodeca);
    case 2:return [...shells(cube,[1,.57]),...shells(octa,[.92,.37])];
    case 3:return [...shells(tetra,[1,.56]),...shells(tetra,[-1,-.56])];
    case 4:return shells(icosidodeca,[1,.72]);
    case 5:return shells(torus(),[1]);
    case 7:return [...shells(icosa,[1,.64]),...shells(octa,[.85,.4])];
    case 6:return [...shells(tetra,[1,.66,.34]),...shells(tetra,[-1,-.66,-.34])];
    default:throw new RangeError('Unknown sculpture');
  }
}
export function projectPoint([x,y,z],rx,ry,rz) {
  [y,z]=[y*Math.cos(rx)-z*Math.sin(rx),y*Math.sin(rx)+z*Math.cos(rx)];
  [x,z]=[x*Math.cos(ry)+z*Math.sin(ry),-x*Math.sin(ry)+z*Math.cos(ry)];
  [x,y]=[x*Math.cos(rz)-y*Math.sin(rz),x*Math.sin(rz)+y*Math.cos(rz)];
  const perspective=4/(4-z);
  return [x*perspective,y*perspective,z];
}
// Critically damped easing preserves position and velocity through each new hit.
export function stepBreath(state,target,seconds) {
  // Follow audible attacks on this frame; ease only the release.
  if(target>=state.value){state.value=Math.min(1,Math.max(0,target));state.velocity=0;return state.value;}
  const dt=Math.min(.08,Math.max(0,seconds)),omega=target>state.value?30:9;
  const offset=state.value-target,c=state.velocity+omega*offset,decay=Math.exp(-omega*dt);
  const value=target+(offset+c*dt)*decay;
  state.velocity=(state.velocity-omega*c*dt)*decay;
  state.value=Math.min(1,Math.max(0,value));
  if(state.value!==value)state.velocity=0;
  return state.value;
}
export function createSculpture(canvas,index,color) {
  const context=canvas.getContext('2d'),layers=buildSculpture(index);
  let size=0,ratio=1;
  function resize(nextSize) {
    // Rasterize vector edges at the largest sound-driven display scale.
    // CSS expansion reaches 2.77x; oversampling prevents enlarged canvas pixels.
    size=nextSize;ratio=Math.min(window.devicePixelRatio||1,2)*2.8;
    canvas.width=Math.round(size*ratio);canvas.height=Math.round(size*ratio);
  }
  function draw(time,pulse,active,hover,reducedMotion=false,chaos={twist:0,sway:0}) {
    if(!context||!size)return;
    const g=context,t=reducedMotion?0:time/1000,energy=reducedMotion?0:pulse;
    g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,size,size);
    const phase=index*1.39;
    const drift=reducedMotion?0:(active?2.8:1.6);
    const cx=size/2+Math.sin(t*.93+phase)*drift+(reducedMotion?0:Math.max(-size*.015,Math.min(size*.015,chaos.sway))),cy=size/2+Math.cos(t*.77+phase)*drift;
    const radius=size*.41*(.73+(active?.18:0)+energy*.23+(reducedMotion?0:Math.sin(t*1.5+phase)*.025));
    // Each object turns continuously on independent axes, even while silent.
    const rx=.48+(reducedMotion?0:chaos.twist)+t*(.13+index*.009)*(index%2?-1:1)+phase*.3;
    const ry=.35+(reducedMotion?0:chaos.twist*.65)+t*(.22+index*.013)+phase;
    const rz=-.25+Math.sin(t*.19+phase)*.22;
    g.strokeStyle=index===7?color:document.documentElement.dataset.theme==='studio'?'#4b4b4b':color;g.lineWidth=hover?1.25:1;
    for(const layer of layers) {
      const spread=reducedMotion?1:1+energy*layer.layer*.055;
      const points=layer.vertices.map(v=>projectPoint(v.map(x=>x*layer.scale*spread),rx,ry+(layer.layer?Math.sin(t*.4+phase)*.12*layer.layer:0),rz));
      // Batch segments by depth instead of issuing a stroke for every edge.
      const bands=Array.from({length:6},()=>[]);
      for(const [a,b] of layer.edges) {
        const depth=(points[a][2]+points[b][2])/2;
        const alpha=Math.max(.18,Math.min(1,.66+depth*.24+(active?.15:0)+energy*.12));
        bands[Math.min(5,Math.floor(alpha*6))].push([points[a],points[b]]);
      }
      bands.forEach((segments,band)=>{
        if(!segments.length)return;
        g.globalAlpha=(band+.5)/6;g.beginPath();
        for(const [p,q] of segments){g.moveTo(cx+p[0]*radius,cy+p[1]*radius);g.lineTo(cx+q[0]*radius,cy+q[1]*radius)}
        g.stroke();
      });
    }
    g.globalAlpha=1;
  }
  return {resize,draw};
}
