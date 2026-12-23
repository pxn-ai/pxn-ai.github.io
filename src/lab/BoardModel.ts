import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// An explanatory model, in coordinates taken from the published top copper
// artwork. Component envelopes and vertical spacing are illustrative.
export function mountBoard(host:HTMLDivElement){
  // This scene draws on demand. Retain its last frame while the controls are idle.
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(39,1,10,10000);
  camera.position.set(330,-1230,1720);
  camera.up.set(0,1,0);
  const group=new T.Group();
  group.rotation.z=.29;
  scene.add(group);
  scene.add(new T.HemisphereLight(0xffffff,0xafcbe9,2));
  const lamp=new T.DirectionalLight(0xfff3dc,2.4);
  lamp.position.set(-1,2,3);
  scene.add(lamp);
  const shape=new T.Shape();
  shape.moveTo(-250,-554);
  shape.lineTo(250,-554);shape.quadraticCurveTo(280,-554,280,-519);
  shape.lineTo(280,-238);shape.quadraticCurveTo(280,-208,310,-208);
  shape.lineTo(530,-208);shape.quadraticCurveTo(560,-208,560,-172);
  shape.lineTo(560,40);shape.bezierCurveTo(544,327,320,562,0,562);
  shape.bezierCurveTo(-320,562,-544,327,-560,40);
  shape.lineTo(-560,-172);shape.quadraticCurveTo(-560,-208,-530,-208);
  shape.lineTo(-310,-208);shape.quadraticCurveTo(-280,-208,-280,-238);
  shape.lineTo(-280,-519);shape.quadraticCurveTo(-280,-554,-250,-554);
  for(const x of [-408,408])for(const y of [-153,170]){
    const hole=new T.Path();hole.absarc(x,y,23,0,Math.PI*2,true);shape.holes.push(hole);
  }
  const material=(color:number,metalness=.12)=>new T.MeshStandardMaterial({color,metalness,roughness:.55});
  const mask=material(0x286c41),glass=material(0xb66b36,.45),black=material(0x242b33),gold=material(0xfcc768,.48),silver=material(0xd7dfed,.4),white=material(0xefeee2);
  function mesh(parent:T.Object3D,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
    const item=new T.Mesh(g,m);item.position.set(x,y,z);parent.add(item);return item;
  }
  const slab=new T.ExtrudeGeometry(shape,{depth:3,bevelEnabled:false,curveSegments:36});
  const stack=Array.from({length:6},(_,n)=>mesh(group,slab,n===0||n===5?mask:glass,0,0,0));
  const top=new T.Group(),bottom=new T.Group();
  bottom.rotation.y=Math.PI;
  group.add(top,bottom);
  const box=(p:T.Object3D,x:number,y:number,w:number,h:number,d:number,m:T.Material,z=0)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z+d/2);
  function cylinder(p:T.Object3D,x:number,y:number,r:number,h:number,m:T.Material,z=0){
    mesh(p,new T.CylinderGeometry(r,r,h,36),m,x,y,z+h/2).rotation.x=Math.PI/2;
  }
  box(top,0,166,726,76,44,black);
  for(let n=0;n<20;n++)for(const y of [148,184])box(top,n*35.6-338,y,10,10,78,gold,44);
  for(const x of [-400,400])for(const y of [-154,168]){
    mesh(top,new T.RingGeometry(25,39,32),gold,x,y,.9);
  }
  box(top,-125,356,104,74,42,black);box(top,-125,372,48,38,52,white,42);
  for(const [x,y] of [[-73,-309],[151,-347],[-75,-470]]){
    box(top,x,y,72,71,26,silver);
    cylinder(top,x,y,21,18,black,26);
  }
  box(top,0,-513,123,87,43,silver);
  box(top,0,-557,99,5,25,black,8);
  box(bottom,0,350,148,108,134,mask);
  for(const x of [-38,38])cylinder(bottom,x,350,24,6,silver,134);
  for(const x of [-277,277]){
    cylinder(bottom,x,50,73,170,black);
    cylinder(bottom,x,50,70,4,silver,170);
    box(bottom,x,-80,64,62,11,black);
  }
  box(bottom,0,-54,136,136,15,black);
  for(let i=0;i<4;i++){
    const row=new T.Group();row.rotation.z=i*Math.PI/2;bottom.add(row);
    for(let j=0;j<14;j++)box(row,-58+j*9,-126,5,15,6,gold);
    const a=(i-1.5)*.52;
    const socket=new T.Group();socket.position.set(490*Math.sin(a),487*Math.cos(a),0);
    socket.rotation.z=-a;bottom.add(socket);box(socket,0,0,115,54,75,white);
    for(const x of [-35,0,35])box(socket,x,0,7,7,16,gold,75);
  }
  for(const x of [-514,514])box(bottom,x,-62,62,230,88,white);
  for(const x of [-236,236])box(bottom,x,-346,55,267,75,white);
  for(let i=0;i<14;i++)box(bottom,(i%7)*26-85,Math.floor(i/7)*31+52,15,23,12,silver);

  let disposed=false;
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enablePan=false;
  controls.minDistance=820;controls.maxDistance=4200;
  host.append(renderer.domElement);
  const draw=()=>{if(!disposed)renderer.render(scene,camera)};
  controls.addEventListener('change',draw);
  const resize=new ResizeObserver(()=>{
    const {clientWidth:w,clientHeight:h}=host;
    if(!w||!h)return;
    renderer.setSize(w,h);
    camera.aspect=w/h;camera.fov=2*Math.atan(.37/Math.min(1,camera.aspect))*180/Math.PI;
    camera.updateProjectionMatrix();draw();
  });
  resize.observe(host);
  function spread(amount:number){
    const pitch=4+amount*1.03;
    stack.forEach((layer,n)=>layer.position.z=(2.5-n)*pitch-1.5);
    top.position.z=2.5*pitch+1.5;
    bottom.position.z=-top.position.z;
    draw();
  }
  spread(0);
  return {
    spread, reset:()=>{group.rotation.y=0;controls.reset();draw()},
    rotate:(angle:number)=>{group.rotation.y+=angle;draw()},
    dispose(){
      disposed=true;resize.disconnect();controls.dispose();
      const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>();
      scene.traverse(o=>{if(o instanceof T.Mesh){geometries.add(o.geometry);materials.add(o.material)}});
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
      renderer.dispose();renderer.domElement.remove();
    },
  };
}
