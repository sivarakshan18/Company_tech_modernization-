// World-space dimension report. Composes the full node TRS chain, so it reports what the
// model actually measures in the scene — unlike a geometry-space read, which misses the
// Z-up -> Y-up correction Sketchfab/SketchUp exports carry on a root node.
//
// ALL_EXTENSIONS *and* the meshopt decoder: EXT_meshopt_compression is a vendor extension
// outside the Khronos set, so without the dependency this cannot read anything this repo
// has already compressed.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(process.argv[2]);
const root = doc.getRoot();

// Compose world matrices by hand and build a per-mesh world AABB.
function mul(a, b) { const o = new Array(16).fill(0);
  for (let r=0;r<4;r++) for (let c=0;c<4;c++) for (let k=0;k<4;k++) o[c*4+r]+=a[k*4+r]*b[c*4+k]; return o; }
function trs(n) {
  const [x,y,z]=n.getTranslation(), [qx,qy,qz,qw]=n.getRotation(), [sx,sy,sz]=n.getScale();
  const x2=qx+qx,y2=qy+qy,z2=qz+qz, xx=qx*x2,xy=qx*y2,xz=qx*z2,yy=qy*y2,yz=qy*z2,zz=qz*z2,wx=qw*x2,wy=qw*y2,wz=qw*z2;
  return [(1-(yy+zz))*sx,(xy+wz)*sx,(xz-wy)*sx,0,(xy-wz)*sy,(1-(xx+zz))*sy,(yz+wx)*sy,0,
          (xz+wy)*sz,(yz-wx)*sz,(1-(xx+yy))*sz,0,x,y,z,1];
}
function apply(m,[x,y,z]){return [m[0]*x+m[4]*y+m[8]*z+m[12], m[1]*x+m[5]*y+m[9]*z+m[13], m[2]*x+m[6]*y+m[10]*z+m[14]];}
const rows=[];
const visit=(node,parent)=>{
  const world=mul(parent,trs(node));
  const mesh=node.getMesh();
  if(mesh){
    let mn=[1e30,1e30,1e30],mx=[-1e30,-1e30,-1e30],tris=0;
    for(const p of mesh.listPrimitives()){
      const pos=p.getAttribute('POSITION'); const idx=p.getIndices();
      tris += idx ? idx.getCount()/3 : pos.getCount()/3;
      for(let i=0;i<pos.getCount();i++){ const w=apply(world,pos.getElement(i,[0,0,0]));
        for(let k=0;k<3;k++){ if(w[k]<mn[k])mn[k]=w[k]; if(w[k]>mx[k])mx[k]=w[k]; } }
    }
    rows.push({name:node.getName()||mesh.getName(),tris,
      w:+(mx[0]-mn[0]).toFixed(1),h:+(mx[1]-mn[1]).toFixed(2),d:+(mx[2]-mn[2]).toFixed(1),
      mat:mesh.listPrimitives()[0]?.getMaterial()?.getName()});
  }
  node.listChildren().forEach(c=>visit(c,world));
};
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
root.listScenes()[0].listChildren().forEach(c=>visit(c,I));
rows.sort((a,b)=>b.h-a.h);
console.log('name'.padEnd(12),'tris'.padStart(6),'W'.padStart(9),'H'.padStart(7),'D'.padStart(9),' material');
for(const r of rows) console.log(r.name.padEnd(12), String(r.tris).padStart(6), String(r.w).padStart(9), String(r.h).padStart(7), String(r.d).padStart(9), '', r.mat);
console.log('\ntotal meshes', rows.length, ' total tris', rows.reduce((s,r)=>s+r.tris,0));
