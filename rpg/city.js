/* Monde humain : ville contemporaine explorable (environ 900 × 900 unités).
 * Décors instanciés pour iPhone, PNJ ambulants, routes, commerces et banlieues.
 * Aucune donnée réseau ni ressource 3D externe requise ici.
 */
export function createCityWorld(THREE, scene) {
  const group = new THREE.Group();
  scene.add(group);
  group.visible = false;
  const obstacles = [];
  const citizens = [];
  const dummy = new THREE.Object3D();
  const mapRadius = 450;
  const cityLimit = 255;
  const block = 48;
  const tmp = new THREE.Vector3();
  const seeded = n => {
    const v = Math.sin(n * 197.783 + 40.629) * 43758.54531;
    return v - Math.floor(v);
  };
  const rgba=(v)=>new THREE.Color(v);
  const material = (color, roughness=.91) =>
    new THREE.MeshStandardMaterial({color,roughness,metalness:.03});
  const materials={
    road:material(0x323d46),
    roadMark:new THREE.MeshBasicMaterial({color:0xb1b5b1}),
    sidewalk:material(0x828b8a),
    concrete:material(0x6d7978),
    stone:material(0x687d79),
    windows:new THREE.MeshStandardMaterial({color:0x9db6c0,roughness:.36,metalness:.06,
      emissive:0x4c6886,emissiveIntensity:.13,side:THREE.DoubleSide}),
    litWindows:new THREE.MeshBasicMaterial({color:0xf2bc73,side:THREE.DoubleSide}),
    base:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}),
    walls:new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92}),
    led:new THREE.MeshBasicMaterial({color:0xb9e8fc}),
    pole:material(0x293f4c,.55),
    park:material(0x40634f),
    tree:material(0x526847),
    leaves:new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),
    grass:new THREE.MeshStandardMaterial({color:0x6e8f62,roughness:1,side:THREE.DoubleSide}),
    trunk:material(0x665240)
  };
  const add=(geometry,mat,x=0,y=0,z=0,parent=group)=>{
    const mesh=new THREE.Mesh(geometry,mat);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  };
  const cube=(w,h,d,m,x,y,z,parent=group)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,parent);
  function instances(geom,mat,items) {
    if(!items.length)return null;
    const mesh = new THREE.InstancedMesh(geom,mat,items.length);
    mesh.frustumCulled=false;
    for(let i=0;i<items.length;i++){
      const it=items[i];
      dummy.position.set(it.x,it.y||0,it.z);
      dummy.rotation.set(0,it.rotation||0,it.tilt||0);
      dummy.scale.set(it.sx||1,it.sy||1,it.sz||1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);
      if(it.color!=null)mesh.setColorAt(i,rgba(it.color));
    }
    mesh.instanceMatrix.needsUpdate=true;
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    group.add(mesh);
    return mesh;
  }
  // Ground extends far past the city blocks: outskirts are open grassland and forest.
  const texCanvas=document.createElement("canvas");
  texCanvas.width=texCanvas.height=256;
  const ctx=texCanvas.getContext("2d");
  ctx.fillStyle="#55725a";ctx.fillRect(0,0,256,256);
  for(let i=0;i<4800;i++){
    const x=seeded(i*13.9)*256,z=seeded(i*2.7)*256;
    const a=seeded(i*17);
    ctx.fillStyle="rgba(13,54,30,"+(.026+a*.13)+")";
    ctx.fillRect(x,z,seeded(i*5)*4+1,seeded(i*7)*4+1);
  }
  const tex=new THREE.CanvasTexture(texCanvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.repeat.set(28,28);tex.anisotropy=4;
  const ground=add(new THREE.PlaneGeometry(950,950),
    new THREE.MeshStandardMaterial({map:tex,color:0xbbd8c0,roughness:1}),0,-.10,0);
  ground.rotation.x=-Math.PI/2;
  ground.receiveShadow=true;
  const roads=[],pavements=[],crossings=[],markings=[],parkTiles=[];
  for(let i=-5;i<=5;i++){
    const c=i*block;
    roads.push({x:c,y:-.04,z:0,sx:10,sy:.05,sz:515});
    roads.push({x:0,y:-.039,z:c,sx:515,sy:.05,sz:10});
    pavements.push({x:c-7.3,y:.001,z:0,sx:3,sy:.08,sz:515});
    pavements.push({x:c+7.3,y:.001,z:0,sx:3,sy:.08,sz:515});
    pavements.push({x:0,y:.001,z:c-7.3,sx:515,sy:.08,sz:3});
    pavements.push({x:0,y:.001,z:c+7.3,sx:515,sy:.08,sz:3});
    for(let p=-4;p<=4;p++){
      if(Math.abs(p*block)<23&&Math.abs(c)<23)continue;
      markings.push({x:c,y:.008,z:p*block+24,sx:.12,sy:.014,sz:4.7});
      markings.push({x:p*block+24,y:.008,z:c,sx:4.7,sy:.014,sz:.12});
    }
  }
  for(let ix=-5;ix<=5;ix++)for(let iz=-5;iz<=5;iz++){
    const x=ix*block,z=iz*block;
    if(ix===0&&iz===0)continue;
    for(let c=-2;c<=2;c++){
      crossings.push({x:x+c*.87,y:.012,z:z-7.2,sx:.55,sy:.017,sz:3.3});
      crossings.push({x:x-7.2,y:.012,z:z+c*.87,sx:3.3,sy:.017,sz:.55});
    }
  }
  instances(new THREE.BoxGeometry(1,1,1),materials.road,roads);
  instances(new THREE.BoxGeometry(1,1,1),materials.sidewalk,pavements);
  instances(new THREE.BoxGeometry(1,1,1),materials.roadMark,crossings);
  instances(new THREE.BoxGeometry(1,1,1),materials.roadMark,markings);
  // Deterministic city blocks, with four different architectural neighborhoods.
  const buildings=[],roofs=[],windowInstances=[],windowGlow=[],balconies=[],doors=[];
  const facades=[0xb8a797,0x899aa3,0x9eaca5,0xacb1ab,0x8c949d,0xc0ad9c,0x797e86,0x8c9f96];
  const roofColors=[0x4e5e68,0x60666e,0x4d645e,0x6b6660];
  const special=[];
  function makeBuilding(cx,cz,w,d,h,kind,seed) {
    // All collisions are on the same absolute positions as the rendered footprints.
    if(Math.hypot(cx,cz)<31 || Math.hypot(cx,cz+31)<12)return;
    const footprint={x:cx,z:cz,hx:w*.5+0.7,hz:d*.5+0.7};
    obstacles.push(footprint);
    const color=facades[Math.floor(seeded(seed*3)*facades.length)];
    buildings.push({x:cx,y:h*.5,z:cz,sx:w,sy:h,sz:d,color});
    roofs.push({x:cx,y:h+.35,z:cz,sx:w+.45,sy:.66,sz:d+.45,
      color:roofColors[Math.floor(seeded(seed*41)*4)]});
    const rows=Math.min(13,Math.floor((h-2.7)/2.7));
    const colsX=Math.max(1,Math.floor((w-1.6)/2.65));
    const colsZ=Math.max(1,Math.floor((d-1.6)/2.65));
    for(let level=0;level<rows;level++){
      const y=2.65+level*2.65;
      for(let j=0;j<colsX;j++){
        const x=cx-w*.5+(j+1)*w/(colsX+1);
        const lit=seeded(seed*17+level*13+j*.33)>.78;
        const out=lit?windowGlow:windowInstances;
        out.push({x,y,z:cz-d*.5-.045,sx:1.04,sy:1.45,sz:1});
        out.push({x,y,z:cz+d*.5+.045,sx:1.04,sy:1.45,sz:1});
      }
      for(let j=0;j<colsZ;j++){
        const z=cz-d*.5+(j+1)*d/(colsZ+1);
        const lit=seeded(seed*33+level*11+j)>.81;
        const out=lit?windowGlow:windowInstances;
        out.push({x:cx-w*.5-.048,y,z,sx:1.05,sy:1.45,sz:1,rotation:Math.PI*.5});
        out.push({x:cx+w*.5+.048,y,z,sx:1.05,sy:1.45,sz:1,rotation:Math.PI*.5});
      }
    }
    const doorX=cx;
    doors.push({x:doorX,y:1.1,z:cz-d*.5-.08,sx:1.6,sy:2.2,sz:.16,color:0x32424b});
    if(kind==="riche"&&h>17){
      for(let level=1;level<rows;level+=2){
        balconies.push({x:cx,y:2.5+level*2.65,z:cz-d*.5-.65,sx:w*.82,sy:.15,sz:1.2});
      }
    }
  }
  for(let bx=-5;bx<5;bx++) for(let bz=-5;bz<5;bz++){
    const cx=(bx+.5)*block,cz=(bz+.5)*block;
    // Central public square is left open, not surrounded by wall-sized buildings.
    if(Math.abs(cx)<30&&Math.abs(cz)<30)continue;
    const rich=cx< -75&&cz<95;
    const industriel=cz>105;
    const central=Math.hypot(cx,cz)<125;
    const mode=richeOrIndustrial(rich,industriel,central);
    // Two or three buildings per parcel, separated by courtyards.
    const count=seeded(bx*64+bz*19)>.72?3:2;
    for(let n=0;n<count;n++){
      const horizontal=count===3;
      const x=horizontal?cx+(n-1)*11.3:cx+(n===0?-10:10);
      const z=cz+(seeded(bx*13+bz*9+n)*2-1)*3;
      const w=horizontal?9.5:15.5;
      const d=industriel?24:16.5;
      const base=mode==="centre"?21:mode==="riche"?15:mode==="industriel"?8:11;
      const variance=mode==="centre"?31:mode==="riche"?20:mode==="industriel"?8:14;
      const h=base+Math.floor(seeded(bx*29+bz*23+n*7)*variance);
      makeBuilding(x,z,w,d,h,mode, bx*137+bz*17+n*31+987);
    }
  }
  function richeOrIndustrial(r,i,c) {return r?"riche":i?"industriel":c?"centre":"residentiel";}
  instances(new THREE.BoxGeometry(1,1,1),materials.walls,buildings);
  instances(new THREE.BoxGeometry(1,1,1),materials.base,roofs);
  const windowPlane=new THREE.PlaneGeometry(1,1);
  instances(windowPlane,materials.windows,windowInstances);
  instances(windowPlane,materials.litWindows,windowGlow);
  instances(new THREE.BoxGeometry(1,1,1),materials.concrete,balconies);
  instances(new THREE.BoxGeometry(1,1,1),materials.base,doors);
  // Plaza, fountains, guild headquarters, market and green areas.
  const square=add(new THREE.PlaneGeometry(64,64),material(0x8a9b91),0,.035,0);
  square.rotation.x=-Math.PI/2;
  const ring=add(new THREE.RingGeometry(7.5,8.5,48),materials.stone,0,.051,0);
  ring.rotation.x=-Math.PI/2;
  const fountain=add(new THREE.CylinderGeometry(4.5,4.7,.45,40),materials.concrete,0,.37,0);
  const basin=add(new THREE.CylinderGeometry(4.1,4.1,.07,36),new THREE.MeshBasicMaterial({color:0x6ea9b3}),0,.64,0);
  const statue=add(new THREE.CylinderGeometry(.6,1.1,4.5,12),materials.stone,0,2.7,0);
  add(new THREE.IcosahedronGeometry(1.35,1),material(0xb9c3b9),0,5.5,0);
  const emblem=add(new THREE.TorusGeometry(1.42,.09,7,48),
    new THREE.MeshBasicMaterial({color:0xacc5eb}),0,5.55,0);
  emblem.rotation.x=.25;
  const blue=new THREE.PointLight(0x8fddf3,1.8,25);
  blue.position.set(0,3,0);group.add(blue);
  // Named buildings with in-world signs, not browser-style text.
  function signText(text,x,y,z,width=9,color="#e7e5d0") {
    const can=document.createElement("canvas");can.width=512;can.height=96;
    const g=can.getContext("2d");
    g.fillStyle="#203441";g.fillRect(0,0,512,96);
    g.strokeStyle="#c7a86f";g.lineWidth=7;g.strokeRect(4,4,504,88);
    g.fillStyle=color;g.textAlign="center";g.textBaseline="middle";
    g.font="bold 44px system-ui";g.fillText(text,256,52,488);
    const tx=new THREE.CanvasTexture(can);tx.colorSpace=THREE.SRGBColorSpace;
    const plane=add(new THREE.PlaneGeometry(width,width*96/512),
      new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}),x,y,z);
    return plane;
  }
  // Landmarks are big enough to recognize while walking the city.
  const landmarks=[
    ["GUILDE DES CHASSEURS",-56,-46,16],
    ["HÔPITAL",55,-46,12],
    ["MARCHÉ",55,54,12],
    ["CAFÉ DES VOYAGEURS",-55,54,12],
    ["GARE",-160,6,16],
    ["ACADÉMIE",145,-95,16],
    ["CENTRE COMMERCIAL",155,100,16]
  ];
  for(const [name,x,z,height] of landmarks){
    const blockFront=z-(height>14?10:9);
    signText(name,x,4.2,blockFront,Math.min(17,8+name.length*.27));
  }
  // Street furniture, lamp posts and road stripes. No point-light per post.
  const posts=[],lamps=[],bollards=[],benches=[],cars=[];
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    const x=i*block,z=j*block;
    if(i===0&&j===0)continue;
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const px=x+sx*12,pz=z+sz*12;
      if(Math.hypot(px,pz)<31)continue;
      posts.push({x:px,y:3.4,z:pz,sx:.13,sy:6.8,sz:.13});
      lamps.push({x:px,y:6.88,z:pz,sx:.85,sy:.15,sz:.5});
      if((i+j)%3===0)benches.push({x:px+1.6,y:.50,z:pz,sx:2.2,sy:.35,sz:.6});
    }
    if(i%2===0&&j%3===0){
      cars.push({x:x+2.7,y:.64,z:z+23,sx:2.3,sy:1.1,sz:4.2,
        color:[0x536d75,0x8f4e53,0x41494b,0xc2b7a1][(Math.abs(i*11+j*7))%4]});
    }
  }
  instances(new THREE.CylinderGeometry(.7,.7,1,6),materials.pole,posts);
  instances(new THREE.BoxGeometry(1,1,1),materials.led,lamps);
  instances(new THREE.BoxGeometry(1,1,1),materials.stone,benches);
  instances(new THREE.BoxGeometry(1,1,1),materials.base,cars);
  const smallerWheels=[];
  for(const c of cars)for(const side of [-1,1])for(const zSide of [-1,1])
    smallerWheels.push({x:c.x+side*1.14,y:.32,z:c.z+zSide*1.23,sx:.26,sy:.36,sz:.38});
  instances(new THREE.BoxGeometry(1,1,1),materials.pole,smallerWheels);
  // Parks and distant woods: scenery stretches well beyond the blocks of town.
  const trunks=[],branches=[],crowns=[],grassTufts=[];
  for(let i=0;i<690;i++){
    const x=(seeded(i*13.3)*2-1)*445,z=(seeded(i*29.7)*2-1)*445;
    const outside=Math.max(Math.abs(x),Math.abs(z))>263;
    const park=(x>65&&x<132&&z<10&&z>-100) ||
      (x< -85&&x> -142&&z>75&&z<143);
    if(!outside&&!park)continue;
    const radius=2.3+seeded(i*3)*2.7;
    const h=5+seeded(i*13)*6;
    trunks.push({x,y:h*.35,z,sx:.52,sy:h*.74,sz:.52});
    crowns.push({x,y:h*.78,z,sx:radius,sy:radius*.89,sz:radius,
      color:[0x365f43,0x497a54,0x2d5947,0x6c875b][i%4]});
    if(i%4===0)branches.push({x:x+.7,y:h*.55,z,sx:.15,sy:2.6,sz:.15,tilt:.6});
    if(i%5===0)grassTufts.push({x:x+2,y:.15,z:z+2,sx:.4,sy:.55,sz:.4});
  }
  instances(new THREE.CylinderGeometry(.55,.75,1,6),materials.trunk,trunks);
  instances(new THREE.CylinderGeometry(.5,.8,1,6),materials.trunk,branches);
  instances(new THREE.IcosahedronGeometry(1,1),materials.leaves,crowns);
  const grassBlade=new THREE.ConeGeometry(1,1,4);
  instances(grassBlade,materials.grass,grassTufts);
  // Paths from city to wilderness and an ancient forest gateway.
  const outerPath=add(new THREE.PlaneGeometry(12,155),materials.sidewalk,0,.006,-322);
  outerPath.rotation.x=-Math.PI/2;
  const arch= new THREE.Group();
  arch.position.set(0,0,-330);group.add(arch);
  for(const side of [-1,1]){
    cube(1.3,7,1.5,materials.stone,side*3.1,3.5,0,arch);
    cube(1.7,.6,1.85,materials.concrete,side*3.1,7.1,0,arch);
  }
  cube(7.8,1.1,2.1,materials.stone,0,7.7,0,arch);
  const archAura=add(new THREE.CircleGeometry(2.5,32),new THREE.MeshBasicMaterial({
    color:0x399a78,transparent:true,opacity:.38,side:THREE.DoubleSide
  }),0,3.5,0,arch);
  // NPCs on city sidewalks. They follow routes and have conversations.
  const bodies=[material(0x334a6a),material(0x7d555e),material(0x5d745c),material(0x71624a),material(0x7c746a)];
  const faces=[material(0xd0a47d),material(0x8b6246),material(0xe4c3a0),material(0xa8785e)];
  const cloth2=[material(0x243b53),material(0x553f4b),material(0x345750)];
  const trunkGeo=new THREE.CapsuleGeometry(.33,.9,4,8);
  const headGeo=new THREE.SphereGeometry(.31,10,8);
  const limbGeo=new THREE.CylinderGeometry(.12,.13,.8,6);
  const hairGeo=new THREE.SphereGeometry(.32,8,7);
  const names=["Lina","Adam","Maëlle","Noah","Iris","Hugo","Sarah","Léo","Nora","Elias",
    "Clara","Milo","Inès","Sacha","Nina","Jules","Lou","Ayden","Yuna","Enzo",
    "Aïcha","Théo","Maya","Nathan","Eva","Yanis","Emma","Arthur","Zoé","Lucie"];
  const roles=["Citoyen","Commerçant","Étudiant","Chasseur débutant","Habitant","Garde municipal"];
  const dialogues=[
    "On raconte qu'un portail est apparu près de la place centrale.",
    "La Guilde des Chasseurs recrute ceux qui osent entrer dans les donjons.",
    "Méfie-toi des portails : même les rangs E ne sont pas toujours sans danger.",
    "La forêt derrière la ville cache des ruines très anciennes.",
    "Les rues se remplissent de monde en fin de journée.",
    "La Tour et les autres mondes ? Je pensais que c'était une légende."
  ];
  for(let i=0;i<32;i++){
    const side=seeded(i*5)>.5?1:-1;
    const avenue=Math.floor(seeded(i*3.1)*9)-4;
    const alongX=i%2===0;
    const line=avenue*block+side*9.5;
    const start=(seeded(i*67)*2-1)*190;
    const npc=new THREE.Group();
    npc.position.set(alongX?start:line,0,alongX?line:start);
    const skin=faces[i%faces.length];
    const torso=add(trunkGeo,bodies[i%bodies.length],0,1.25,0,npc);
    const head=add(headGeo,skin,0,2.19,0,npc);
    const hair=add(hairGeo,material(i%3===0?0x362b2d:0x3e302a),0,2.36,.015,npc);
    hair.scale.y=.48;
    const legs=[];
    for(const side of [-1,1]){
      const leg=add(limbGeo,cloth2[i%cloth2.length],side*.19,.45,0,npc);
      legs.push(leg);
      const arm=add(limbGeo,bodies[i%bodies.length],side*.43,1.4,0,npc);
      arm.rotation.z=side*.16;
    }
    group.add(npc);
    citizens.push({group:npc,name:names[i],role:roles[i%roles.length],dialogue:dialogues[i%dialogues.length],
      line,alongX,sign:i%3===0?-1:1,speed:.7+seeded(i)*.78,legs,phase:i*3.1});
  }
  // Atmosphere sky follows the player; a sunlit blue-grey horizon.
  const skyUniforms={night:{value:0}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(290,28,18),new THREE.ShaderMaterial({
    uniforms:skyUniforms,
    vertexShader:"varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:"precision mediump float;varying vec3 v;uniform float night;void main(){float h=normalize(v).y;vec3 sky=mix(vec3(.30,.46,.54),vec3(.07,.20,.31),smoothstep(-.05,.8,h));sky+=exp(-pow((h-.06)*9.,2.))*vec3(.13,.10,.045);gl_FragColor=vec4(sky,1.);}",
    side:THREE.BackSide,depthWrite:false,fog:false
  }));
  sky.renderOrder=-10;group.add(sky);
  // Street-level collision: you can move through roads and squares, but not buildings.
  function canMoveTo(x,z,radius=.48){
    if(Math.abs(x)>mapRadius||Math.abs(z)>mapRadius)return false;
    for(let i=0;i<obstacles.length;i++){
      const o=obstacles[i];
      if(Math.abs(x-o.x)<o.hx+radius&&Math.abs(z-o.z)<o.hz+radius)return false;
    }
    return true;
  }
  function nearestCitizen(position,maxDistance=3.0) {
    let candidate=null,best=maxDistance;
    for(const c of citizens){
      const dist=Math.hypot(c.group.position.x-position.x,c.group.position.z-position.z);
      if(dist<best){best=dist;candidate=c;}
    }
    return candidate;
  }
  const landmarksZones=[
    {name:"Place des Portails",x:0,z:0,r:37},
    {name:"Quartier de la Guilde",x:-55,z:-48,r:36},
    {name:"Quartier de l'Hôpital",x:55,z:-48,r:37},
    {name:"Quartier commerçant",x:55,z:55,r:45},
    {name:"Vieux quartier",x:-55,z:55,r:45},
    {name:"Gare de la ville",x:-160,z:5,r:40},
    {name:"Zone industrielle",x:0,z:175,r:95},
    {name:"Quartier des villas",x:-160,z:-130,r:90},
    {name:"Bois des Brumes",x:0,z:-330,r:115}
  ];
  function districtAt(position){
    for(const d of landmarksZones)
      if(Math.hypot(position.x-d.x,position.z-d.z)<d.r)return d.name;
    return Math.max(Math.abs(position.x),Math.abs(position.z))>257?"Campagne et forêts":"Rues de la cité";
  }
  const props={portal:{x:0,z:-24},forestGate:{x:0,z:-330},center:{x:0,z:0}};
  function update(time,dt,player) {
    if(!group.visible)return;
    sky.position.set(player.position.x,0,player.position.z);
    archAura.material.opacity=.29+Math.sin(time*1.8)*.11;
    emblem.rotation.z=time*.1;
    // Citizens follow the public sidewalk on a square network.
    for(const c of citizens){
      const n=c.group;
      const near=Math.abs(n.position.x-player.position.x)<105 &&
        Math.abs(n.position.z-player.position.z)<105;
      if(!near)continue;
      const step=dt*c.speed*c.sign;
      if(c.alongX){
        n.position.x+=step;
        if(Math.abs(n.position.x)>224)c.sign*=-1;
        n.position.z=c.line;
      }else{
        n.position.z+=step;
        if(Math.abs(n.position.z)>224)c.sign*=-1;
        n.position.x=c.line;
      }
      n.rotation.y=c.alongX?(c.sign>0?-Math.PI*.5:Math.PI*.5):(c.sign>0?Math.PI:0);
      c.phase+=dt*c.speed*7;
      c.legs[0].rotation.x=Math.sin(c.phase)*.32;
      c.legs[1].rotation.x=-Math.sin(c.phase)*.32;
    }
  }
  function show(visible){group.visible=visible;}
  function stats(){return {width:mapRadius*2,buildings:buildings.length,citizens:citizens.length,roads:roads.length};}
  return {show,update,canMoveTo,nearestCitizen,districtAt,props,stats};
}
