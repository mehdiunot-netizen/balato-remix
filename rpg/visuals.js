/* Décors fantasy légers et instanciés — compatibles WebGL sur iPhone.
   Aucun sprite externe ni service payant. */
export function createVisualWorld(THREE, scene) {
  const visual = new THREE.Group();
  scene.add(visual);
  let region = "foret", skyTime=0, particles=null, pond=null, glow=null;
  const d = new THREE.Object3D();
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
    const mesh=new THREE.InstancedMesh(geo,material,items.length);
    mesh.frustumCulled=false;
    items.forEach((v,i)=>{
      d.position.set(v.x,v.y||0,v.z);
      d.rotation.set(0,v.rot||0,v.tilt||0);
      d.scale.set(v.sx||1,v.sy||1,v.sz||1);
      d.updateMatrix();
      mesh.setMatrixAt(i,d.matrix);
      if(v.color)mesh.setColorAt(i,new THREE.Color(v.color));
    });
    mesh.instanceMatrix.needsUpdate=true;
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    visual.add(mesh);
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
    particles=null;pond=null;glow=null;
  }
  const skyUniforms={dark:{value:0}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(80,28,18),new THREE.ShaderMaterial({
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
    tx.repeat.set(16,16);tx.colorSpace=THREE.SRGBColorSpace;
    tx.anisotropy=4;
    return tx;
  }
  function floor() {
    const g=new THREE.PlaneGeometry(74,74,40,40);
    g.rotateX(-Math.PI/2);
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i);
      const w=Math.min(1,Math.max(0,(Math.abs(x)-3.4)/6));
      const y=(Math.sin(x*.31)*Math.sin(z*.29)*.23+Math.sin(z*.65+x*.25)*.21)*w-.085;
      pos.setY(i,y);
    }
    g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({map:soilTexture(),color:region==="foret"?0xbbd8c6:0xb1afbf,roughness:1});
    m.userData.local=true;
    const ground=place(g,m,0,0,0);
    ground.receiveShadow=true;
  }
  function plants() {
    const grasses=[],ferns=[],flowers=[];
    for(let i=0;i<1550;i++){
      const x=(rnd(i*11+19)*2-1)*31,z=(rnd(i*17+2)*2-1)*32;
      if(Math.abs(x)<2.05&&z>-17&&z<11)continue;
      grasses.push({x,y:.04,z,sx:.38+rnd(i*2)*.7,sy:.48+rnd(i*4)*.5,sz:.5,rot:rnd(i*7)*6.28,
        color:i%7===0?0x839d75:i%3===0?0x5e8369:0x476c55});
      if(i%11===0) ferns.push({x:x+.15,y:.08,z:z+.1,sx:.55,sy:.73,sz:.55,rot:rnd(i*8)*6.28});
      if(i%28===0)flowers.push({x,y:.31,z,sx:.11,sy:.11,sz:.11,color:i%3===0?0xc0c0ed:i%3===1?0xe8c5dd:0xb2e9d8});
    }
    const blade=new THREE.BufferGeometry();
    blade.setAttribute("position",new THREE.Float32BufferAttribute([-.11,0,0,0,.68,.01,.11,0,0,0,0,-.11,0,.58,.01,0,0,.11],3));
    blade.computeVertexNormals();
    inst(blade,new THREE.MeshStandardMaterial({color:0xb3ccb0,side:THREE.DoubleSide,roughness:1}),grasses);
    inst(new THREE.ConeGeometry(.5,.8,5),mat(0x356349),ferns);
    inst(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xffffff}),flowers);
  }
  function canopy() {
    const trunks=[],branches=[],leaves=[],shade=[];
    for(let i=0;i<70;i++){
      const a=i*2.39996323+rnd(i*3)*.4, rr=Math.sqrt((i+.6)/70)*33;
      const x=Math.cos(a)*rr,z=Math.sin(a)*rr;
      if(Math.abs(x)<3.15&&z>-20&&z<12)continue;
      const sc=.7+rnd(i*19)*.65;
      trunks.push({x,y:1.75*sc,z,sx:.25*sc,sy:2.08*sc,sz:.25*sc,rot:rnd(i*8)*6.28});
      shade.push({x,y:-.04,z,sx:1.7*sc,sy:1,sz:1.7*sc});
      const hue=[0x2d5947,0x346955,0x497e62,0x294e44,0x3a6957][i%5];
      for(let j=0;j<5;j++){
        const angle=j*2.4+i*.77,yy=(3.4+rnd(i+j*19)*1.6)*sc;
        const rad=(j%3===0?1.27:1.5)*sc;
        leaves.push({x:x+Math.cos(angle)*rad*.53,y:yy,z:z+Math.sin(angle)*rad*.53,
          sx:rad*1.1,sy:rad*.73,sz:rad,rot:rnd(i+j)*6.28,color:hue});
      }
      for(let j=0;j<2;j++){
        const aa=i*.55+j*3.14;
        branches.push({x:x+Math.cos(aa)*.6*sc,y:3.1*sc,z:z+Math.sin(aa)*.6*sc,
          sx:.10*sc,sy:.9*sc,sz:.10*sc,tilt:Math.cos(aa)*.5});
      }
    }
    inst(new THREE.CylinderGeometry(.63,1,1,7),tronc,trunks);
    inst(new THREE.CylinderGeometry(.7,.9,1,6),tronc,branches);
    inst(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0x709a7b,roughness:1}),leaves);
    const shadeGeo=new THREE.CircleGeometry(1,12);shadeGeo.rotateX(-Math.PI/2);
    inst(shadeGeo,new THREE.MeshBasicMaterial({color:0x081d15,transparent:true,opacity:.17,depthWrite:false,side:THREE.DoubleSide}),shade);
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
    if(region==="foret"){cobblestones();plants();canopy();shrine();pondArea();motes();}
    else dungeon();
  }
  function update(time,dt,player) {
    sky.position.copy(player.position);sky.position.y=0;
    if(particles){particles.rotation.y=Math.sin(time*.06)*.06;particles.material.opacity=.58+Math.sin(time*1.3)*.12;}
    if(pond?.material?.uniforms)pond.material.uniforms.t.value=time;
    if(glow)glow.intensity=(region==="foret"?5.2:3)+Math.sin(time*2.4)*.7;
  }
  function show(visible){
    visual.visible=visible;
    sky.visible=visible;
  }
  return {rebuild,update,show};
}
