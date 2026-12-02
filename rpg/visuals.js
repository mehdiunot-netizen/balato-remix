/* Décors fantasy légers et instanciés — compatibles WebGL sur iPhone.
   Aucun sprite externe ni service payant. */
export function createVisualWorld(THREE, scene) {
  const visual = new THREE.Group();
  scene.add(visual);
  let region = "foret", skyTime=0, particles=null, pond=null, glow=null, stream=null, villageLight=null;
  const d = new THREE.Object3D();
  const forestRadius=890;
  const renderChunks=[];
  let lastCull=-1;
  const ease=(a,b,t)=>{
    const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return x*x*(3-2*x);
  };
  const hill=(x,z,cx,cz,sx,sz,h)=>{
    const dx=(x-cx)/sx,dz=(z-cz)/sz;
    return h*Math.exp(-.5*(dx*dx+dz*dz));
  };
  function elevationAt(x,z){
    if(region!=="foret")return 0;
    const r=Math.hypot(x,z);
    const natural=5.1*Math.sin(x/92)+4.2*(Math.cos(z/135)-1)+
      2.4*Math.sin((x-z)/77)+
      hill(x,z,-520,430,210,180,35)+
      hill(x,z,540,470,220,190,31)+
      hill(x,z,-410,-540,190,240,26)+
      hill(x,z,510,-590,220,230,30);
    return natural*ease(20,54,r);
  }
  function distanceToTrail(x,z){
    const ax=8,az=8,bx=310,bz=-218;
    const vx=bx-ax,vz=bz-az;
    const t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz)));
    return Math.hypot(x-(ax+t*vx),z-(az+t*vz));
  }
  const mat=(color)=>new THREE.MeshStandardMaterial({color,roughness:.96});
  const pierre=mat(0x68706e), roc=mat(0x3e5551), tronc=mat(0x615043);
  const bleu=new THREE.MeshBasicMaterial({color:0x9ccffc,transparent:true,opacity:.76,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  const green=new THREE.MeshStandardMaterial({color:0x739179,roughness:1});
  const rnd=(n)=>{const a=Math.sin(n*127.137+13.78)*43758.5453;return a-Math.floor(a)};
  const place=(geo,material,x,y,z,parent=visual)=>{
    const m=new THREE.Mesh(geo,material);
    m.position.set(x,y,z);parent.add(m);return m;
  };
  const rect=(w,h,deep,material,x,y,z,parent=visual)=>
    place(new THREE.BoxGeometry(w,h,deep),material,x,y,z,parent);
  function inst(geo,material,items) {
    if(!items.length)return;
    const useChunks=region==="foret"&&items.length>90;
    const tiles=new Map();
    if(useChunks){
      for(const v of items){
        const key=Math.floor(v.x/104)+":"+Math.floor(v.z/104);
        if(!tiles.has(key))tiles.set(key,[]);
        tiles.get(key).push(v);
      }
    }else tiles.set("all",items);
    for(const part of tiles.values()){
      const mesh=new THREE.InstancedMesh(geo,material,part.length);
      mesh.frustumCulled=useChunks;
      part.forEach((v,i)=>{
        d.position.set(v.x,v.y||0,v.z);
        d.rotation.set(0,v.rot||0,v.tilt||0);
        d.scale.set(v.sx||1,v.sy||1,v.sz||1);
        d.updateMatrix();
        mesh.setMatrixAt(i,d.matrix);
        if(v.color)mesh.setColorAt(i,new THREE.Color(v.color));
      });
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      if(useChunks){
        mesh.computeBoundingSphere();
        renderChunks.push({
          mesh,
          x:part.reduce((sum,p)=>sum+p.x,0)/part.length,
          z:part.reduce((sum,p)=>sum+p.z,0)/part.length
        });
      }
      visual.add(mesh);
    }
  }
  function clean() {
    while(visual.children.length) {
      const o=visual.children[0];visual.remove(o);
      o.traverse(child=>{
        if(child.geometry)child.geometry.dispose();
        if(child.material?.userData?.local) {
          if(child.material.map)child.material.map.dispose();
          child.material.dispose();
        }
      });
    }
    particles=null;pond=null;glow=null;stream=null;villageLight=null;
    renderChunks.length=0;
    lastCull=-1;
  }
  const skyUniforms={dark:{value:0}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(260,28,18),new THREE.ShaderMaterial({
    uniforms:skyUniforms,
    vertexShader:"varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:"precision mediump float;varying vec3 dir;uniform float dark;void main(){float h=normalize(dir).y;vec3 z=mix(vec3(.037,.135,.18),vec3(.04,.055,.10),dark);vec3 m=mix(vec3(.19,.30,.31),vec3(.13,.12,.19),dark);vec3 s=mix(vec3(.45,.32,.28),vec3(.18,.14,.23),dark);vec3 c=mix(s,m,smoothstep(-.25,.25,h));c=mix(c,z,smoothstep(.03,.93,h));c+=exp(-pow((h-.015)*9.,2.))*vec3(.026,.043,.039);gl_FragColor=vec4(c,1.);}",
    side:THREE.BackSide,depthWrite:false,fog:false
  }));
  sky.renderOrder=-10;scene.add(sky);
  const lune=place(new THREE.CircleGeometry(2.4,32),new THREE.MeshBasicMaterial({color:0xe4f0e2,side:THREE.DoubleSide,depthWrite:false}),-20,25,-61,sky);
  lune.lookAt(0,0,0);
  const aura=place(new THREE.PlaneGeometry(12,12),new THREE.ShaderMaterial({
    vertexShader:"varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:"precision mediump float;varying vec2 uv0;void main(){float r=length(uv0-.5);gl_FragColor=vec4(.57,.84,.83,pow(max(0.,1.-r*2.),3.)*.28);}",
    side:THREE.DoubleSide,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false
  }),-20,25,-60.8,sky);
  aura.lookAt(0,0,0);
  function soilTexture() {
    const can=document.createElement("canvas");
    can.width=can.height=256;
    const c=can.getContext("2d");
    c.fillStyle=region==="foret"?"#365547":"#4d515b";c.fillRect(0,0,256,256);
    for(let i=0;i<4500;i++){
      const n=rnd(i*5),m=rnd(i*7.7);
      c.fillStyle=region==="foret"?
        "rgba(120,174,128,"+(.015+rnd(i*3)*.10)+")":
        "rgba(175,172,171,"+(.015+rnd(i*3)*.08)+")";
      c.fillRect(n*256,m*256,rnd(i*11)*4+1,rnd(i*19)*4+1);
    }
    const tx=new THREE.CanvasTexture(can);
    tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
    tx.repeat.set(region==="foret"?90:16,region==="foret"?90:16);tx.colorSpace=THREE.SRGBColorSpace;
    tx.anisotropy=4;
    return tx;
  }
  function floor() {
    const forest=region==="foret";
    const g=new THREE.PlaneGeometry(forest?1840:74,forest?1840:74,
      forest?160:40,forest?160:40);
    g.rotateX(-Math.PI/2);
    const pos=g.attributes.position;
    const colors=[];
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i);
      if(forest){
        const h=elevationAt(x,z);
        pos.setY(i,h-.11);
        const steep=Math.hypot(elevationAt(x+2,z)-h,elevationAt(x,z+2)-h);
        const tint=new THREE.Color().setRGB(
          Math.max(.58,.93-steep*.55),
          Math.max(.65,1.0-steep*.35),
          Math.max(.61,.91-steep*.40)
        );
        colors.push(tint.r,tint.g,tint.b);
      }else{
        const w=Math.min(1,Math.max(0,(Math.abs(x)-3.4)/6));
        pos.setY(i,(Math.sin(x*.31)*Math.sin(z*.29)*.23+
          Math.sin(z*.65+x*.25)*.21)*w-.085);
        colors.push(1,1,1);
      }
    }
    g.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({
      map:soilTexture(),vertexColors:true,
      color:forest?0xbbd8c6:0xb1afbf,roughness:1
    });
    m.userData.local=true;
    const ground=place(g,m,0,0,0);
    ground.receiveShadow=true;
  }
  function plants() {
    const grasses=[],ferns=[],flowers=[];
    for(let i=0;i<4400;i++){
      const x=(rnd(i*11+19)*2-1)*forestRadius;
      const z=(rnd(i*17+2)*2-1)*forestRadius;
      if(distanceToTrail(x,z)<2.6||Math.hypot(x,z)<11)continue;
      if(Math.hypot(x-310,z+218)<62)continue;
      if(Math.abs(x+270+Math.sin(z/85)*34)<7)continue;
      const y=elevationAt(x,z);
      grasses.push({x,y:y+.05,z,sx:.38+rnd(i*2)*.7,
        sy:.48+rnd(i*4)*.5,sz:.5,rot:rnd(i*7)*6.28,
        color:i%7===0?0x839d75:i%3===0?0x5e8369:0x476c55});
      if(i%11===0)ferns.push({x:x+.15,y:y+.40,z:z+.1,
        sx:.55,sy:.73,sz:.55,rot:rnd(i*8)*6.28});
      if(i%28===0)flowers.push({x,y:y+.31,z,sx:.11,sy:.11,sz:.11,
        color:i%3===0?0xc0c0ed:i%3===1?0xe8c5dd:0xb2e9d8});
    }
    const blade=new THREE.BufferGeometry();
    blade.setAttribute("position",new THREE.Float32BufferAttribute([
      -.11,0,0,0,.68,.01,.11,0,0,0,0,-.11,0,.58,.01,0,0,.11
    ],3));blade.computeVertexNormals();
    inst(blade,new THREE.MeshStandardMaterial({
      color:0xb3ccb0,side:THREE.DoubleSide,roughness:1
    }),grasses);
    inst(new THREE.ConeGeometry(.5,.8,5),mat(0x356349),ferns);
    inst(new THREE.IcosahedronGeometry(1,0),
      new THREE.MeshBasicMaterial({color:0xffffff}),flowers);
  }
  function canopy() {
    const trunks=[],branches=[],leaves=[],shade=[],rocks=[];
    // The opening remains dense and recognizable; woodland then extends
    // almost a kilometre in every direction around the elven settlement.
    for(let i=0;i<1520;i++){
      let x,z;
      if(i<83){
        const a=i*2.39996323+rnd(i*3)*.4;
        const rr=Math.sqrt((i+.6)/83)*38;
        x=Math.cos(a)*rr;z=Math.sin(a)*rr;
      }else{
        const a=rnd(i*12.3)*Math.PI*2;
        const rr=38+Math.sqrt(rnd(i*49.7))*(forestRadius-52);
        x=Math.cos(a)*rr;z=Math.sin(a)*rr;
      }
      if(distanceToTrail(x,z)<6.1||Math.hypot(x-310,z+218)<88)continue;
      if(Math.abs(x+270+Math.sin(z/85)*34)<14)continue;
      if(Math.abs(x)<4&&z>-20&&z<14)continue;
      const ground=elevationAt(x,z);
      const sc=.7+rnd(i*19)*.9;
      const height=(3.6+rnd(i*37)*3.2)*sc;
      trunks.push({x,y:ground+height*.48,z,sx:.22*sc,sy:height*.98,sz:.22*sc});
      shade.push({x,y:ground+.03,z,sx:1.75*sc,sy:1,sz:1.75*sc});
      const hue=[0x2d5947,0x346955,0x497e62,0x294e44,0x3a6957][i%5];
      for(let j=0;j<4;j++){
        const angle=j*2.4+i*.77;
        const yy=ground+height*(.73+rnd(i+j*19)*.24);
        const rad=(j%3===0?1.8:1.65)*sc;
        leaves.push({x:x+Math.cos(angle)*rad*.53,y:yy,
          z:z+Math.sin(angle)*rad*.53,
          sx:rad*1.1,sy:rad*.73,sz:rad,rot:rnd(i+j)*6.28,color:hue});
      }
      if(i%3===0){
        const aa=i*.55;
        branches.push({x:x+Math.cos(aa)*.6*sc,y:ground+height*.6,
          z:z+Math.sin(aa)*.6*sc,
          sx:.1*sc,sy:1.0*sc,sz:.1*sc,tilt:Math.cos(aa)*.5});
      }
      if(i%4===0){
        rocks.push({x:x+2,y:ground+.2,z:z+1,
          sx:.45+rnd(i)*.45,sy:.36+rnd(i+3)*.35,sz:.5+rnd(i+2)*.55});
      }
    }
    inst(new THREE.CylinderGeometry(.63,1,1,7),tronc,trunks);
    inst(new THREE.CylinderGeometry(.7,.9,1,6),tronc,branches);
    inst(new THREE.SphereGeometry(1,9,7),
      new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),leaves);
    inst(new THREE.DodecahedronGeometry(1,0),pierre,rocks);
    const shadeGeo=new THREE.CircleGeometry(1,12);
    shadeGeo.rotateX(-Math.PI/2);
    inst(shadeGeo,new THREE.MeshBasicMaterial({
      color:0x081d15,transparent:true,opacity:.18,
      depthWrite:false,side:THREE.DoubleSide
    }),shade);
  }

  function ribbon(point,steps,width,material,height=.035){
    const verts=[],uv=[],indices=[];
    for(let i=0;i<=steps;i++){
      const t=i/steps,{x,z}=point(t);
      const prev=point(Math.max(0,t-.005)),next=point(Math.min(1,t+.005));
      const dx=next.x-prev.x,dz=next.z-prev.z,den=Math.max(.001,Math.hypot(dx,dz));
      const nx=-dz/den,nz=dx/den;
      for(const side of [-1,1]){
        const xx=x+nx*side*width*.5,zz=z+nz*side*width*.5;
        verts.push(xx,elevationAt(xx,zz)+height,zz);
        uv.push(side<0?0:1,t*70);
      }
      if(i<steps){const off=i*2;indices.push(off,off+2,off+1,off+1,off+2,off+3);}
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));
    geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);geo.computeVertexNormals();
    material.side=THREE.DoubleSide;
    return place(geo,material,0,0,0);
  }
  function pathsAndRiver(){
    const trail=new THREE.MeshStandardMaterial({color:0x9d987b,roughness:1,side:THREE.DoubleSide});
    ribbon(t=>({x:10+300*t+Math.sin(t*15.7)*1.6,
      z:7-225*t+Math.sin(t*12.56)*1.2}),125,4.0,trail,.018);
    ribbon(t=>({x:310+210*t+Math.sin(t*7)*3,
      z:-218-260*t+Math.sin(t*6)*4}),115,2.7,trail,.023);
    const water=new THREE.ShaderMaterial({
      uniforms:{uTime:{value:0}},
      vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:"precision mediump float;varying vec2 vUv;uniform float uTime;void main(){float foam=sin(vUv.y*1.9+uTime*1.1+sin(vUv.x*10.0))*.5+.5;float ripples=sin(vUv.x*26.+vUv.y*2.7-uTime*1.5)*.5+.5;vec3 water=mix(vec3(.05,.20,.22),vec3(.11,.38,.36),.24+.32*foam+.18*ripples);gl_FragColor=vec4(water,.88);}",
      transparent:true,depthWrite:false,side:THREE.DoubleSide
    });
    water.userData.local=true;
    stream=ribbon(t=>{const z=-790+1580*t;
      return {x:-270+Math.sin(z/85)*34,z};},270,11.5,water,.05);
    const rocks=[];
    for(let i=0;i<195;i++){
      const z=-765+rnd(i*23.4)*1530;
      const x=-270+Math.sin(z/85)*34+(i%2===0?-1:1)*(7+rnd(i*7)*6);
      if(Math.hypot(x,z)<22)continue;
      rocks.push({x,y:elevationAt(x,z)+.2,z,
        sx:.4+rnd(i*11)*.85,sy:.2+rnd(i*19)*.35,sz:.55+rnd(i*31)*1.1,
        rot:rnd(i*3)*6.28,color:i%3===0?0x7d877f:0x62766b});
    }
    inst(new THREE.DodecahedronGeometry(1,0),pierre,rocks);
  }
  function elvenSettlement(){
    const mainX=310,mainZ=-218;
    const wood=mat(0x756146),roofMat=mat(0x4d7366),
      detail=mat(0xabb9a1),shimmer=new THREE.MeshBasicMaterial({color:0xb1e5c7});
    const gold=mat(0xa6a27a),stone=mat(0x626e65);
    const stairs=[],posts=[],banners=[];
    for(let i=0;i<14;i++){
      const a=i*2.39996323,r=29+Math.sqrt((i+.5)/14)*55;
      const x=mainX+Math.cos(a)*r,z=mainZ+Math.sin(a)*r,yy=elevationAt(x,z);
      const size=.85+rnd(i*11)*.5;
      const group=new THREE.Group();
      group.position.set(x,yy,z);visual.add(group);
      place(new THREE.CylinderGeometry(3.55*size,3.8*size,.44,12),
        wood,0,1.55,0,group);
      place(new THREE.CylinderGeometry(3.1*size,3.35*size,3.7*size,12),
        wood,0,3.2*size,0,group);
      const cap=place(new THREE.ConeGeometry(4.5*size,2.8*size,12),
        roofMat,0,5.25*size,0,group);
      cap.rotation.y=i*.4;
      for(let j=0;j<5;j++){
        const angle=j*Math.PI*2/5,gx=Math.cos(angle)*2.7*size,gz=Math.sin(angle)*2.7*size;
        place(new THREE.CylinderGeometry(.13,.16,3.7*size,6),
          detail,gx,3.3*size,gz,group);
        const w=place(new THREE.SphereGeometry(.37,9,7),shimmer,
          gx,3.8*size,gz,group);
        w.scale.set(.73,1.2,.25);
      }
      for(let j=0;j<4;j++)stairs.push({x:x-.45+j*.28,
        y:yy+.20+j*.24,z:z-3.85-j*.66,sx:2.1,sy:.22,sz:.62});
    }
    inst(new THREE.BoxGeometry(1,1,1),stone,stairs);
    const gx=mainX+14,gz=mainZ-24,gh=elevationAt(gx,gz);
    place(new THREE.CylinderGeometry(2.4,4.8,27,13),wood,gx,gh+13.5,gz);
    for(let j=0;j<10;j++){
      const a=j*2.39996,height=gh+21+rnd(j*9)*7;
      const branch=place(new THREE.CylinderGeometry(.5,.8,10,7),wood,
        gx+Math.cos(a)*4,height-1,gz+Math.sin(a)*4);
      branch.rotation.z=-Math.cos(a)*.88;
      branch.rotation.x=Math.sin(a)*.64;
      const crown=place(new THREE.SphereGeometry(4+rnd(j*7)*2,10,8),
        roofMat,gx+Math.cos(a)*8,height+2,gz+Math.sin(a)*8);
      crown.scale.y=.7;
    }
    for(let level=0;level<3;level++){
      const height=gh+8+level*6.4;
      place(new THREE.CylinderGeometry(9-level,9.3-level,.58,20),
        stone,gx,height,gz);
      place(new THREE.TorusGeometry(8.7-level,.16,6,36),
        gold,gx,height+.38,gz).rotation.x=Math.PI/2;
    }
    place(new THREE.ConeGeometry(7.5,4.8,12),roofMat,gx,gh+30,gz);
    for(let i=0;i<9;i++){
      const a=i*2.39996323;
      const x=mainX+Math.cos(a)*15,z=mainZ+Math.sin(a)*15;
      posts.push({x,y:elevationAt(x,z)+2.5,z,sx:.18,sy:5,sz:.18});
      place(new THREE.OctahedronGeometry(.31,0),shimmer,
        x,elevationAt(x,z)+5.2,z);
      banners.push({x:x+.4,y:elevationAt(x,z)+3.6,z,
        sx:.12,sy:1.75,sz:.9,rot:a,color:i%2?0x577d72:0x708d75});
    }
    inst(new THREE.CylinderGeometry(.5,.6,1,6),wood,posts);
    inst(new THREE.BoxGeometry(1,1,1),roofMat,banners);
    villageLight=new THREE.PointLight(0xc0e2b9,0,52,2);
    villageLight.position.set(mainX,elevationAt(mainX,mainZ)+8,mainZ);
    visual.add(villageLight);
    const circle=place(new THREE.RingGeometry(9.1,9.5,50),
      new THREE.MeshBasicMaterial({color:0x8bc4af,side:THREE.DoubleSide}),
      mainX,elevationAt(mainX,mainZ)+.13,mainZ);
    circle.rotation.x=-Math.PI/2;
  }
  function cobblestones() {
    const tiles=[],rim=[];
    for(let i=0;i<24;i++){
      const z=8-i*.8,x=Math.sin(i*.65)*.22;
      tiles.push({x,y:.035,z,sx:.45+rnd(i)*.35,sy:.10,sz:.30+rnd(i*3)*.18,rot:rnd(i)*.3});
    }
    for(let i=0;i<33;i++)for(const side of [-1,1]){
      const z=9-i*.7;
      rim.push({x:side*(1.15+rnd(i+side)*.3),y:.035,z:z+.2*rnd(i*6),
        sx:.16+rnd(i)*.15,sy:.10,sz:.14+rnd(i)*.15,rot:rnd(i*7)*3.14});
    }
    inst(new THREE.DodecahedronGeometry(1,0),pierre,tiles);
    inst(new THREE.DodecahedronGeometry(1,0),roc,rim);
  }
  function shrine() {
    const g=new THREE.Group();g.position.set(0,0,-11);visual.add(g);
    const ring=place(new THREE.RingGeometry(2.15,3.8,50),roc,0,.008,0,g);
    ring.rotation.x=-Math.PI/2;
    const rg=new THREE.RingGeometry(2.58,2.63,56);
    const runes=place(rg,bleu,0,.055,0,g);
    runes.rotation.x=-Math.PI/2;
    const glyphs=[];
    for(let i=0;i<28;i++){
      const a=i/28*6.28;
      glyphs.push({x:Math.cos(a)*2.78,y:.06,z:Math.sin(a)*2.78,sx:.055,sy:1,sz:.35,rot:a+Math.PI/2});
    }
    const rg2=new THREE.PlaneGeometry(1,1);rg2.rotateX(-Math.PI/2);
    inst(rg2,bleu,glyphs.map(v=>({...v,z:v.z-11})));
    for(const side of [-1,1]){
      const x=side*2.25;
      rect(.92,3.65,1.05,roc,x,1.83,-.4,g);
      rect(1.19,.34,1.23,pierre,x,3.7,-.4,g);
      rect(1.3,.24,1.33,pierre,x,.17,-.4,g);
      place(new THREE.OctahedronGeometry(.21),bleu,x,4.2,-.4,g);
    }
    rect(5.5,.85,1.3,roc,0,4.18,-.4,g);
    rect(5.9,.13,1.46,pierre,0,4.64,-.4,g);
    for(let i=0;i<10;i++){
      const a=i/10*6.28,x=Math.cos(a)*4.7,z=Math.sin(a)*4.7;
      const rock=place(new THREE.DodecahedronGeometry(.45+rnd(i)*.3,0),i%2?pierre:roc,x,.23,z,g);
      rock.rotation.set(.21,i,0);
    }
    glow=new THREE.PointLight(0x659bed,5.2,12,2);
    glow.position.set(0,2.1,-.2);g.add(glow);
  }
  function pondArea() {
    const g=new THREE.Group();g.position.set(-8,0,2);visual.add(g);
    const ring=place(new THREE.RingGeometry(3.2,3.9,42),roc,0,.02,0,g);
    ring.rotation.x=-Math.PI/2;
    const material=new THREE.ShaderMaterial({
      uniforms:{t:{value:0}},
      vertexShader:"varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:"precision mediump float;varying vec2 uv0;uniform float t;void main(){vec2 v=uv0-.5;float r=sin(length(v)*54.-t*.62);float w=sin(uv0.x*27.+uv0.y*19.+t*.6);vec3 c=mix(vec3(.04,.15,.17),vec3(.16,.36,.33),.4+.22*r+.16*w);gl_FragColor=vec4(c,.87);}",
      transparent:true,side:THREE.DoubleSide,depthWrite:false
    });
    material.userData.local=true;
    pond=place(new THREE.CircleGeometry(3.2,48),material,0,.058,0,g);
    pond.rotation.x=-Math.PI/2;
    const leaf=new THREE.CircleGeometry(.33,11);leaf.rotateX(-Math.PI/2);
    const lilys=[];
    for(let i=0;i<13;i++){
      const a=i*2.37,rad=.7+rnd(i)*2.4;
      lilys.push({x:-8+Math.cos(a)*rad,y:.068,z:2+Math.sin(a)*rad,
        sx:.55+rnd(i)*.5,sy:1,sz:.7,rot:a});
    }
    inst(leaf,new THREE.MeshStandardMaterial({color:0x52876b,roughness:1,side:THREE.DoubleSide}),lilys);
  }
  function motes() {
    const data=[];
    for(let i=0;i<100;i++)data.push(Math.sin(i*12.7)*19,.5+(i%17)*.24,Math.cos(i*7.3)*19);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(data,3));
    const can=document.createElement("canvas");can.width=can.height=32;
    const c=can.getContext("2d");
    const gradient=c.createRadialGradient(16,16,0,16,16,16);
    gradient.addColorStop(0,"#ffffff");gradient.addColorStop(.24,"#ceebca");
    gradient.addColorStop(.47,"#94d6c6a9");gradient.addColorStop(1,"#63a9bd00");
    c.fillStyle=gradient;c.fillRect(0,0,32,32);
    const tex=new THREE.CanvasTexture(can);
    const pm=new THREE.PointsMaterial({map:tex,color:0xbbf9e3,size:.4,depthWrite:false,transparent:true,opacity:.75,blending:THREE.AdditiveBlending});
    pm.userData.local=true;
    particles=new THREE.Points(geo,pm);visual.add(particles);
  }
  function dungeon() {
    const debris=[],tiles=[];
    for(let i=0;i<90;i++){
      const x=(rnd(i*73)-.5)*38,z=(rnd(i*12.4)-.5)*38;
      if(Math.abs(x)<2.5&&Math.abs(z)<14)continue;
      debris.push({x,y:.21,z,sx:.18+rnd(i)*.4,sy:.15+rnd(i*9)*.3,sz:.22+rnd(i*8)*.5,rot:rnd(i*13)*6.28});
    }
    for(let i=0;i<64;i++){
      tiles.push({x:(i%8-3.5)*1.3,y:.002,z:(Math.floor(i/8)-3.5)*1.8-3,
        sx:.56,sy:.05,sz:.8,rot:rnd(i*19)*.06});
    }
    inst(new THREE.DodecahedronGeometry(1,0),roc,debris);
    inst(new THREE.BoxGeometry(1,1,1),pierre,tiles);
    const runes=place(new THREE.RingGeometry(1.7,1.76,48),bleu,0,.045,-10);runes.rotation.x=-Math.PI/2;
    for(const side of [-1,1])for(const z of [-14,-3,8]){
      const x=side*10;
      rect(1.2,4.5,1.2,roc,x,2.25,z);
      rect(1.6,.4,1.6,pierre,x,4.6,z);
      rect(1.6,.25,1.6,pierre,x,.2,z);
      place(new THREE.IcosahedronGeometry(.22,0),bleu,x,5.1,z);
    }
    glow=new THREE.PointLight(0x735dbf,3,22,2);
    glow.position.set(0,4,-5);visual.add(glow);
    motes();
  }
  function rebuild(next) {
    region=next;
    clean();
    skyUniforms.dark.value=region==="donjon"?1:0;
    lune.visible=region==="foret";aura.visible=region==="foret";
    floor();
    if(region==="foret"){
      pathsAndRiver();plants();canopy();elvenSettlement();
      cobblestones();shrine();pondArea();motes();
    }
    else dungeon();
  }
  function update(time,dt,player,daylight=1) {
    const dark=Math.max(0,Math.min(1,1-daylight));
    skyUniforms.dark.value=region==="foret"?dark:1;
    lune.visible=region==="foret"&&dark>.28;
    aura.visible=lune.visible;
    if(villageLight)villageLight.intensity=2.7*dark+.35;
    sky.position.copy(player.position);
    if(region==="foret"&&(lastCull<0||time-lastCull>.5)){
      lastCull=time;
      const px=player.position.x,pz=player.position.z;
      for(const c of renderChunks)c.mesh.visible=Math.hypot(c.x-px,c.z-pz)<365;
    }
    if(particles){
      particles.rotation.y=Math.sin(time*.06)*.06;
      particles.material.opacity=(region==="foret"?.22+.64*dark:.75)
        +Math.sin(time*1.3)*.06;
    }
    if(pond?.material?.uniforms)pond.material.uniforms.t.value=time;
    if(stream?.material?.uniforms)stream.material.uniforms.uTime.value=time;
    if(glow)glow.intensity=(region==="foret"?5.2:3)+Math.sin(time*2.4)*.7;
  }
  function show(visible){
    visual.visible=visible;
    sky.visible=visible;
  }
  return {rebuild,update,show,elevationAt,forestRadius,elfVillage:{x:310,z:-218,name:"Cité sylvestre d’Aeloria"}};
}
