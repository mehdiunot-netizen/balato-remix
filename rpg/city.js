/* Monde humain : ville contemporaine explorable (~3,6 × 3,6 km).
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
  const activeChunks=[];
  let lastVisibilityCheck=-1;
  const mapRadius = 1800;
  const cityLimit = 495;
  const urbanBlocks = 10;
  const block = 48;
  // Fonction unique de relief en mètres. Même valeur pour le terrain, les
  // rues, les bâtiments, les PNJ et les pieds du héros.
  const smooth=(min,max,t)=>{
    const u=Math.max(0,Math.min(1,(t-min)/(max-min)));
    return u*u*(3-2*u);
  };
  const hill=(x,z,cx,cz,sx,sz,h)=>{
    const a=(x-cx)/sx,b=(z-cz)/sz;
    return h*Math.exp(-.5*(a*a+b*b));
  };
  // Un véritable cours d'eau sinueux au nord-est, éloigné des rues centrales.
  // La même altitude est utilisée par le terrain, les pieds et les décors.
  const riverAxis=z=>655+68*Math.sin(z/171)+24*Math.sin(z/63);
  function elevationAt(x,z){
    const r=Math.hypot(x,z);
    const centre=smooth(24,65,r);
    const peripherie=smooth(445,690,Math.max(Math.abs(x),Math.abs(z)));
    const collines=hill(x,z,-960,920,220,280,29)
      +hill(x,z,1180,-1060,250,240,38)
      +hill(x,z,920,1370,200,310,33)
      +hill(x,z,-1200,-1380,280,260,33)
      +hill(x,z,-1200,390,190,210,22)
      +hill(x,z,-340,180,85,125,12)
      +hill(x,z,330,-290,90,125,14);
    const urban=2.65*Math.sin(x/81)+2.2*(Math.cos(z/101)-1)
      +1.6*Math.sin((x+z)/68)+.9*(Math.cos((x-2*z)/59)-1)
      +.014*x-.009*z;
    const largeRelief=1.8*Math.sin((x+z)/310)*Math.cos(z/240)
      +1.1*Math.sin((2*x-z)/165);
    const campagnes=(.65*Math.sin(x/33)*Math.cos(z/39)
      +.45*Math.cos((x+z)/59))*peripherie;
    const distanceRiviere=(x-riverAxis(z));
    const riviere=smooth(-1560,-1420,z)*(1-smooth(-710,-545,z));
    const lit=riviere*(4.7*Math.exp(-.5*Math.pow(distanceRiviere/18,2))
      +1.8*Math.exp(-.5*Math.pow(distanceRiviere/77,2)));
    return urban*centre+(collines+largeRelief)*peripherie+campagnes-lit;
  }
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
  // Materiaux de rue et façades : texture procédurale discrète, sans
  // téléchargement d'images ni gourmandise GPU (128 px, une fois au démarrage).
  function surfaceTexture(kind){
    const c=document.createElement("canvas");
    c.width=c.height=128;
    const g=c.getContext("2d");
    g.fillStyle=kind==="road"?"#d0d2cf":kind==="walk"?"#ebebe5":"#e6e3db";
    g.fillRect(0,0,128,128);
    if(kind==="walk"){
      g.strokeStyle="rgba(57,62,61,.19)";g.lineWidth=1.4;
      for(let n=0;n<=128;n+=16){
        g.beginPath();g.moveTo(n,0);g.lineTo(n,128);g.stroke();
        g.beginPath();g.moveTo(0,n);g.lineTo(128,n);g.stroke();
      }
    }else if(kind==="wall"){
      g.strokeStyle="rgba(86,78,72,.095)";g.lineWidth=1;
      for(let n=0;n<=128;n+=16){
        g.beginPath();g.moveTo(0,n);g.lineTo(128,n);g.stroke();
      }
    }
    for(let i=0;i<1650;i++){
      const xx=Math.floor(seeded(i*7+1)*128),yy=Math.floor(seeded(i*17+2)*128);
      const alpha=.015+seeded(i*21+3)*.10;
      g.fillStyle=seeded(i*4)>.5?"rgba(18,30,31,"+alpha+")":"rgba(255,255,255,"+alpha+")";
      g.fillRect(xx,yy,1+seeded(i*3)*2,1+seeded(i*9)*2);
    }
    const tx=new THREE.CanvasTexture(c);
    tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
    tx.colorSpace=THREE.SRGBColorSpace;
    tx.anisotropy=4;
    return tx;
  }
  materials.road.map=surfaceTexture("road");
  materials.sidewalk.map=surfaceTexture("walk");
  materials.walls.map=surfaceTexture("wall");
  const add=(geometry,mat,x=0,y=0,z=0,parent=group)=>{
    const mesh=new THREE.Mesh(geometry,mat);
    mesh.position.set(x,y+(parent===group?elevationAt(x,z):0),z);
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
      dummy.position.set(it.x,(it.y||0)+elevationAt(it.x,it.z),it.z);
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
  // Split dense facade meshes into spatial chunks: Three.js can discard
  // distant or off-screen windows on mobile instead of drawing the full city.
  function chunkedInstances(geometry,material,items,cellSize=116){
    const tiles=new Map();
    for(const it of items){
      const key=Math.floor(it.x/cellSize)+":"+Math.floor(it.z/cellSize);
      if(!tiles.has(key))tiles.set(key,[]);
      tiles.get(key).push(it);
    }
    const result=[];
    for(const parts of tiles.values()){
      const mesh=instances(geometry,material,parts);
      if(!mesh)continue;
      mesh.frustumCulled=true;
      mesh.computeBoundingSphere();
      const bounds=mesh.boundingSphere;
      const partsRadius=Math.max(
        cellSize*.8,
        bounds?Math.max(cellSize*.75,bounds.radius*.65):cellSize
      );
      const centerX=parts.reduce((sum,p)=>sum+p.x,0)/parts.length;
      const centerZ=parts.reduce((sum,p)=>sum+p.z,0)/parts.length;
      activeChunks.push({mesh,x:centerX,z:centerZ,r:partsRadius});
      result.push(mesh);
    }
    return result;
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
  tex.repeat.set(95,95);tex.anisotropy=4;
  // Réel mesh 3D sculpté, résolution ≈ 7 m : adapté à l'iPhone 11.
  const groundGeo=new THREE.PlaneGeometry(3650,3650,264,264);
  groundGeo.rotateX(-Math.PI/2);
  const pos=groundGeo.attributes.position;
  const vertColors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),h=elevationAt(x,z);
    pos.setY(i,h-.14);
    const slope=Math.hypot(elevationAt(x+3,z)-h,elevationAt(x,z+3)-h);
    const tint=new THREE.Color().setRGB(
      Math.max(.52,1-slope*.085),Math.max(.63,1-slope*.060),Math.max(.56,1-slope*.070)
    );
    vertColors.push(tint.r,tint.g,tint.b);
  }
  groundGeo.setAttribute("color",new THREE.Float32BufferAttribute(vertColors,3));
  groundGeo.computeVertexNormals();
  const ground=new THREE.Mesh(groundGeo,new THREE.MeshStandardMaterial({
    map:tex,color:0xbad8bf,vertexColors:true,roughness:1
  }));
  group.add(ground);
  ground.receiveShadow=true;
  // Un seul mesh par type pour les chaussées en pente. Les surfaces sont
  // triangulées en segments de 5 m et ne flottent pas au-dessus des collines.
  function terrainStrips(rectangles,mat,heightOffset=0){
    const positions=[],indices=[],uvs=[];
    for(const r of rectangles){
      const alongX=r.sx>r.sz;
      const len=alongX?r.sx:r.sz,width=alongX?r.sz:r.sx;
      const segments=Math.max(2,Math.ceil(len/5));
      const start=positions.length/3;
      for(let j=0;j<=segments;j++){
        const along=(j/segments-.5)*len;
        for(const cross of [-1,0,1]){
          const sideways=cross*width*.5;
          const x=r.x+(alongX?along:sideways);
          const z=r.z+(alongX?sideways:along);
          positions.push(x,elevationAt(x,z)+heightOffset,z);
          uvs.push(x/12,z/12);
        }
      }
      for(let j=0;j<segments;j++){
        const i=start+j*3,next=i+3;
        for(let k=0;k<2;k++){
          indices.push(i+k,next+k,i+k+1,i+k+1,next+k,next+k+1);
        }
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));
    geo.setIndex(indices);geo.computeVertexNormals();
    const surface=new THREE.Mesh(geo,mat);
    surface.material.side=THREE.DoubleSide;
    group.add(surface);
    return surface;
  }
  // Rubans 3D conformés au relief : chemins, périphérique et rivière.
  function terrainRibbon(points,largeur,matiere,decalage=.045,eau=false){
    const positions=[],uvs=[],indices=[];
    let distanceParcourue=0;
    for(let i=0;i<points.length;i++){
      const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
      const dx=b.x-a.x,dz=b.z-a.z,norme=Math.max(.001,Math.hypot(dx,dz));
      const normalX=-dz/norme,normalZ=dx/norme;
      if(i)distanceParcourue+=Math.hypot(p.x-points[i-1].x,p.z-points[i-1].z);
      for(const cote of [-1,1]){
        const demi=(p.largeur||largeur)*.5;
        const x=p.x+normalX*demi*cote,z=p.z+normalZ*demi*cote;
        // L'eau doit rester horizontalement plane à chaque section.
        const altitude=eau?elevationAt(p.x,p.z)+decalage:elevationAt(x,z)+decalage;
        positions.push(x,altitude,z);
        uvs.push((cote+1)*.5,distanceParcourue/16);
      }
      if(i){
        const j=(i-1)*2;
        indices.push(j,j+2,j+1,j+1,j+2,j+3);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));
    geo.setIndex(indices);geo.computeVertexNormals();
    const surface=new THREE.Mesh(geo,matiere);
    surface.material.side=THREE.DoubleSide;
    group.add(surface);
    return surface;
  }
  // Villages reliés par de vraies routes : on peut y aller à pied depuis la cité.
  const settlements=[
    {id:"aubepierre",name:"Bourg d'Aubepierre",x:-965,z:-840,role:"village ancien"},
    {id:"hautesrives",name:"Hautes-Rives",x:1080,z:-880,role:"ville de colline"},
    {id:"cedres",name:"Village des Cèdres",x:-1080,z:1010,role:"hameau forestier"},
    {id:"verriers",name:"Vallon des Verriers",x:1070,z:1040,role:"cité des artisans"},
    {id:"col",name:"Col des Échos",x:0,z:1470,role:"halte de montagne"}
  ];
  const scenicSites=[
    {id:"rives",name:"Rives des Brumes",x:riverAxis(-1060)+33,z:-1060,
      role:"rive sauvage",info:"Une rivière sinueuse traverse une vallée boisée. Un sentier mène à la berge."},
    {id:"belvedere",name:"Belvédère des Collines",x:-1210,z:380,
      role:"panorama",info:"D'ici, les collines et les bourgs dominent les faubourgs de la cité."}
  ];
  const roads=[],pavements=[],crossings=[],markings=[],parkTiles=[];
  for(let i=-urbanBlocks;i<=urbanBlocks;i++){
    const c=i*block;
    roads.push({x:c,y:-.04,z:0,sx:10,sy:.05,sz:1010});
    roads.push({x:0,y:-.039,z:c,sx:1010,sy:.05,sz:10});
    pavements.push({x:c-7.3,y:.001,z:0,sx:3,sy:.08,sz:1010});
    pavements.push({x:c+7.3,y:.001,z:0,sx:3,sy:.08,sz:1010});
    pavements.push({x:0,y:.001,z:c-7.3,sx:1010,sy:.08,sz:3});
    pavements.push({x:0,y:.001,z:c+7.3,sx:1010,sy:.08,sz:3});
    for(let p=-9;p<=9;p++){
      if(Math.abs(p*block)<23&&Math.abs(c)<23)continue;
      markings.push({x:c,y:.008,z:p*block+24,sx:.12,sy:.014,sz:4.7});
      markings.push({x:p*block+24,y:.008,z:c,sx:4.7,sy:.014,sz:.12});
    }
  }
  for(let ix=-urbanBlocks;ix<=urbanBlocks;ix++)for(let iz=-urbanBlocks;iz<=urbanBlocks;iz++){
    const x=ix*block,z=iz*block;
    if(ix===0&&iz===0)continue;
    for(let c=-2;c<=2;c++){
      crossings.push({x:x+c*.87,y:.012,z:z-7.2,sx:.55,sy:.017,sz:3.3});
      crossings.push({x:x-7.2,y:.012,z:z+c*.87,sx:3.3,sy:.017,sz:.55});
    }
  }
  // Deux grandes routes nationales traversent les campagnes. Chaque village
  // a une bretelle et un maillage local, pas une téléportation déguisée.
  roads.push({x:0,z:0,sx:3440,sz:12});
  roads.push({x:0,z:0,sx:12,sz:3440});
  for(const town of settlements){
    const len=Math.abs(town.z);
    roads.push({x:town.x,z:town.z*.5,sx:10,sz:len+18});
    roads.push({x:town.x,z:town.z,sx:150,sz:8});
    roads.push({x:town.x-36,z:town.z,sx:8,sz:130});
    roads.push({x:town.x+36,z:town.z,sx:8,sz:130});
    pavements.push({x:town.x-6,z:town.z,sx:125,sz:2.4});
    pavements.push({x:town.x+6,z:town.z+22,sx:125,sz:2.4});
  }
  terrainStrips(roads,materials.road,-.035);
  terrainStrips(pavements,materials.sidewalk,.025);
  // Route de ceinture sur relief réel, plus deux pistes vers des points de vue.
  const ceinture=[];
  for(let i=0;i<=112;i++){
    const a=i/112*Math.PI*2;
    ceinture.push({x:Math.cos(a)*(625+10*Math.sin(4*a)),
      z:Math.sin(a)*(615+14*Math.cos(3*a))});
  }
  terrainRibbon(ceinture,9.2,materials.road,.048);
  const pistes=[
    [{x:-1210,z:0},{x:-1255,z:94},{x:-1260,z:185},{x:-1230,z:286},
      {x:-1210,z:380}],
    [{x:1080,z:-880},{x:1020,z:-916},{x:945,z:-953},{x:855,z:-993},
      {x:riverAxis(-1060)+33,z:-1060}]
  ];
  const gravier=material(0x827d6d);
  for(const controles of pistes){
    const echantillons=[];
    for(let i=0;i<controles.length-1;i++){
      const a=controles[i],b=controles[i+1];
      const longueur=Math.hypot(b.x-a.x,b.z-a.z);
      const n=Math.max(2,Math.ceil(longueur/8));
      for(let j=0;j<n;j++){
        const t=j/n;
        echantillons.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
      }
    }
    echantillons.push(controles[controles.length-1]);
    terrainRibbon(echantillons,3.7,gravier,.075);
  }
  // Rivière creusée dans le terrain, avec berges, eau et rochers instanciés.
  const cours=[];
  for(let z=-1480;z<=-610;z+=10){
    const fin=smooth(-1510,-1400,z)*(1-smooth(-730,-605,z));
    cours.push({x:riverAxis(z),z,largeur:3+fin*18});
  }
  const eau=new THREE.MeshStandardMaterial({
    color:0x427e88,metalness:.16,roughness:.3,
    transparent:true,opacity:.87,depthWrite:false,side:THREE.DoubleSide
  });
  terrainRibbon(cours,17,eau,1.02,true);
  const galets=[];
  for(let i=0;i<100;i++){
    const z=-1460+i*8.1;
    const cote=i%2?1:-1;
    const x=riverAxis(z)+cote*(13+seeded(i*7)*15);
    galets.push({x,y:.26,z,sx:.7+seeded(i*3)*2.1,sy:.5+seeded(i*4)*.9,
      sz:.7+seeded(i*9)*1.9,color:i%3===0?0xaab3a5:0x718b83});
  }
  chunkedInstances(new THREE.IcosahedronGeometry(1,0),materials.base,galets,126);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.roadMark,crossings,130);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.roadMark,markings,130);
  // Deterministic city blocks, with four different architectural neighborhoods.
  const buildings=[],foundations=[],roofs=[],windowInstances=[],windowGlow=[],balconies=[],doors=[];
  const windowSills=[],windowLintels=[],windowSides=[],shutters=[],shopColumns=[],shopSigns=[];
  const pitchedRoofs=[],cornices=[],awning=[],shopWindows=[],chimneys=[],roofTanks=[],roofUnits=[],wallPanels=[],ivy=[],fence=[],streetTrees=[];
  const awningColors=[0x9c5e4d,0xc3a575,0x598677,0x667b97,0x7e667e];
  const brickColors=[0xbba38c,0x9d7e73,0x968579,0x8c9990,0x9a8175];
  const copper=material(0x756855), awningMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,side:THREE.DoubleSide});
  const windowFront=new THREE.MeshBasicMaterial({color:0x9cb8c0,side:THREE.DoubleSide});
  const facades=[0xb8a797,0x899aa3,0x9eaca5,0xacb1ab,0x8c949d,0xc0ad9c,0x797e86,0x8c9f96];
  const roofColors=[0x4e5e68,0x60666e,0x4d645e,0x6b6660];
  const special=[];
  function makeBuilding(cx,cz,w,d,h,kind,seed) {
    // All collisions are on the same absolute positions as the rendered footprints.
    if(Math.hypot(cx,cz)<31 || Math.hypot(cx,cz+31)<12)return;
    const footprint={x:cx,z:cz,hx:w*.5+0.7,hz:d*.5+0.7};
    obstacles.push(footprint);
    const variation=seeded(seed*3);
    const color=kind==="riche"?[0xd7c6af,0xc2b7ae,0xddd0b6,0xc6cab9][Math.floor(variation*4)]:
      kind==="industriel"?[0x707b7f,0x717e72,0x827b76,0x69757d][Math.floor(variation*4)]:
      kind==="ancien"?brickColors[Math.floor(variation*brickColors.length)]:
      facades[Math.floor(variation*facades.length)];
    // Socle partiellement enterré : empêche les maisons de flotter quand le
    // trottoir descend d'un côté du quartier.
    foundations.push({x:cx,y:-1.45,z:cz,sx:w+.55,sy:3.25,sz:d+.55,
      color:[0x777e79,0x848682,0x6d7470][Math.floor(seeded(seed*71)*3)]});
    buildings.push({x:cx,y:h*.5,z:cz,sx:w,sy:h,sz:d,color});
    const roofColor=roofColors[Math.floor(seeded(seed*41)*4)];
    if(kind==="riche" || (kind==="ancien"&&seeded(seed+117)>.38)){
      const slope=kind==="riche"?3.0:2.2;
      pitchedRoofs.push({x:cx,y:h+.1,z:cz,sx:w+.5,sy:slope,sz:d+.5,
        color:kind==="riche"?0x6e5450:0x6a6d72});
      cornices.push({x:cx,y:h+.14,z:cz,sx:w+.6,sy:.35,sz:d+.6,color:roofColor});
      if(kind==="riche"){
        for(let side of [-1,1])chimneys.push({x:cx+side*w*.3,y:h+1.6,z:cz+d*.19,
          sx:.55,sy:3.0,sz:.55});
      }
    }else{
      roofs.push({x:cx,y:h+.35,z:cz,sx:w+.45,sy:.66,sz:d+.45,color:roofColor});
      if(kind==="centre"&&seeded(seed*13)>.47){
        roofUnits.push({x:cx+w*.22,y:h+1.05,z:cz+d*.18,sx:w*.22,sy:1.55,sz:d*.25});
      }
      if(kind==="industriel"){
        roofTanks.push({x:cx-w*.25,y:h+2,z:cz+d*.22,sx:1.7,sy:2.1,sz:1.7});
        roofUnits.push({x:cx+w*.2,y:h+1.1,z:cz-d*.22,sx:w*.26,sy:1.8,sz:d*.2});
      }
    }
    // Ground-floor variations: shops have frames, projecting cornices,
    // thresholds and small colored signs. Repeating the exact same facade
    // on every block is intentionally avoided.
    const facadeFront=cz-d*.5;
    const commercial=(kind==="centre"||kind==="ancien")&&seeded(seed*9)>.19;
    if(commercial){
      const storefronts=Math.max(1,Math.floor(w/5));
      for(let q=0;q<storefronts;q++){
        const px=cx-w*.5+(q+.5)*w/storefronts;
        if(Math.abs(px-cx)<1.9)continue;
        shopColumns.push({x:px,y:1.55,z:facadeFront-.18,sx:.12,sy:2.95,sz:.26,
          color:0x4c585b});
        shopSigns.push({x:px,y:3.64,z:facadeFront-.18,sx:w/storefronts-.65,sy:.48,sz:.18,
          color:[0x636f81,0xa08561,0x628577,0x90737c][Math.floor(seeded(seed+q*7)*4)]});
      }
    }
    // Awnings, storefronts, colored facade trims give each block its own identity.
    if(kind==="centre" || kind==="ancien"){
      const shopColor=awningColors[Math.floor(seeded(seed*17)*awningColors.length)];
      if(seeded(seed*9)>.19){
        awning.push({x:cx,y:3.3,z:cz-d*.5-1.0,
          sx:w*.86,sy:.23,sz:1.9,color:shopColor});
        shopWindows.push({x:cx,y:1.6,z:cz-d*.5-.09,
          sx:w*.63,sy:2.6,sz:.13});
      }
      if(kind==="ancien"){
        cornices.push({x:cx,y:h-.28,z:cz,sx:w+.5,sy:.36,sz:d+.55,color:0xdfcdb0});
      }
    }
    if(kind==="centre"&&h>27){
      for(const side of [-1,1])wallPanels.push({x:cx+side*(w*.5-.22),y:h*.49,z:cz-d*.5-.07,
        sx:.35,sy:h*.88,sz:.18,color:0xaebfc0});
    }
    if(kind==="riche"&&seeded(seed*11)>.5){
      ivy.push({x:cx-w*.48,y:h*.4,z:cz-d*.5-.15,sx:.32,sy:h*.75,sz:.25});
    }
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
        if(level<3){
          for(const direction of [-1,1]){
            const zz=cz+direction*(d*.5+.10);
            windowSills.push({x,y:y-.82,z:zz,sx:1.34,sy:.13,sz:.27,
              color:kind==="ancien"?0xd4c4a8:0xb8c3c0});
            windowLintels.push({x,y:y+.79,z:zz,sx:1.24,sy:.12,sz:.22});
            for(const side of [-1,1]){
              windowSides.push({x:x+side*.59,y,z:zz,sx:.10,sy:1.65,sz:.21});
              if(kind==="riche"&&level<2)
                shutters.push({x:x+side*.84,y,z:zz,sx:.30,sy:1.42,sz:.10,
                  color:seeded(seed*5)>.5?0x5d7979:0x877b6b});
            }
          }
        }
      }
      for(let j=0;j<colsZ;j++){
        const z=cz-d*.5+(j+1)*d/(colsZ+1);
        const lit=seeded(seed*33+level*11+j)>.81;
        const out=lit?windowGlow:windowInstances;
        out.push({x:cx-w*.5-.048,y,z,sx:1.05,sy:1.45,sz:1,rotation:Math.PI*.5});
        out.push({x:cx+w*.5+.048,y,z,sx:1.05,sy:1.45,sz:1,rotation:Math.PI*.5});
        if(level<3){
          for(const direction of [-1,1]){
            const xx=cx+direction*(w*.5+.1);
            windowSills.push({x:xx,y:y-.82,z,sx:.27,sy:.13,sz:1.34,
              color:kind==="ancien"?0xd4c4a8:0xb8c3c0});
            windowLintels.push({x:xx,y:y+.79,z,sx:.22,sy:.12,sz:1.24});
          }
        }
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
  // Parcels no longer repeat the same two towers. Urban parks, warehouses,
  // courtyard villas and narrow old-town storefronts are distributed per district.
  const parkParcels=[];
  // Seven unique anchor locations, reserved rather than hidden under random towers.
  const reservedBlocks=new Set(["-2,-2","1,-2","1,1","-2,1","-4,0","3,-3","3,2"]);
  for(let bx=-urbanBlocks;bx<urbanBlocks;bx++)for(let bz=-urbanBlocks;bz<urbanBlocks;bz++){
    const cx=(bx+.5)*block,cz=(bz+.5)*block;
    if(Math.abs(cx)<30&&Math.abs(cz)<30)continue;
    if(reservedBlocks.has(bx+","+bz))continue;
    const seed=bx*137+bz*17+987;
    const rich=cx< -100&&cz<170;
    const industrial=cz>230&&cx>0;
    const old=cx<0&&cz>0&&Math.hypot(cx,cz)<215;
    const central=Math.hypot(cx,cz)<175;
    const mode=rich?"riche":industrial?"industriel":old?"ancien":central?"centre":"residentiel";
    const outerRing=Math.max(Math.abs(cx),Math.abs(cz))>290;
    const park=((bx===2&&bz===-2)||(bx===-3&&bz===2)||(bx===3&&bz===1)||(bx===-2&&bz===-4) ||
      (outerRing&&seeded(seed*19)>.80));
    if(park){
      parkParcels.push({x:cx,y:.012,z:cz,sx:35,sy:.02,sz:34});
      for(let j=0;j<12;j++){
        const aa=j*2.39996,rr=5+seeded(seed+j)*11;
        streetTrees.push({x:cx+Math.cos(aa)*rr,z:cz+Math.sin(aa)*rr,r:2.4+seeded(j+seed)*1.6});
      }
      continue;
    }
    const pick=seeded(seed*63);
    const count=outerRing?1:industrial?(pick>.62?2:1):
      rich?(pick>.78?2:1):
      old?(pick>.27?3:2):
      central?(pick>.68?1:pick>.27?2:3):
      (pick>.67?1:2);
    for(let n=0;n<count;n++){
      const count3=count===3;
      const x=count3?cx+(n-1)*11.3+(seeded(seed+n*4)-.5)*.8:
        count===2?cx+(n===0?-10.2:10.2):
        cx+(seeded(seed*3)-.5)*3;
      const z=cz+(seeded(seed+n*11)*2-1)*(count===1?2:3.5);
      const w=count===1?(industrial?29:rich?23:24):
        count3?8.2+seeded(seed+n)*1.5:14.5+seeded(seed+n)*2;
      const depth=count===1?(industrial?28:rich?21:23):
        industrial?22:14+seeded(seed+n*7)*4;
      const heightBase=outerRing?6:mode==="centre"?18:mode==="riche"?8:
        mode==="industriel"?6:mode==="ancien"?10:9;
      const heightVariance=outerRing?11:mode==="centre"?39:mode==="riche"?9:
        mode==="industriel"?7:mode==="ancien"?13:15;
      const h=heightBase+Math.floor(seeded(seed+n*23+bx*31)*heightVariance);
      makeBuilding(x,z,w,depth,h,mode,seed+n*31);
    }
    if(mode==="riche"&&seeded(seed*3.1)>.55){
      fence.push({x:cx,y:.55,z:cz-18,sx:37,sy:1.1,sz:.18,color:0xb8b7a9});
    }
    if(mode==="residentiel"&&seeded(seed*4.3)>.66){
      for(let j=0;j<2;j++)streetTrees.push({
        x:cx+(j===0?-14:14),z:cz+18,r:1.7+seeded(seed+j)*1.3
      });
    }
  }
  // Boulevards plantés et promenade de ceinture : les quartiers ne se
  // terminent plus brutalement aux dernières maisons.
  for(const avenue of [-288,-96,96,288]){
    for(let x=-440;x<=440;x+=48){
      if(Math.abs(x)<55&&Math.abs(avenue)<145)continue;
      streetTrees.push({x:x+17,z:avenue+8.6,r:1.6+seeded(x+avenue)*.65});
      if((Math.round(x/48)+Math.round(avenue/48))%3===0)
        streetTrees.push({x:x+17,z:avenue-8.6,r:1.45+seeded(x-avenue)*.6});
    }
  }
  for(let n=0;n<96;n++){
    const a=n/96*Math.PI*2;
    if(n%2!==0)continue;
    streetTrees.push({
      x:Math.cos(a)*(648+10*Math.sin(4*a)),
      z:Math.sin(a)*(639+14*Math.cos(3*a)),
      r:2.15+seeded(n*5)*.65
    });
  }
  // Chaque bourg est une vraie agglomération avec bâtiments, jardins,
  // ruelles et petites maisons, et non un simple point sur une carte.
  for(let t=0;t<settlements.length;t++){
    const town=settlements[t],large=town.id==="col"?12:24;
    parkParcels.push({x:town.x,y:0,z:town.z,sx:29,sy:.02,sz:23});
    for(let i=0;i<large;i++){
      const side=i%2===0?-1:1;
      const lane=Math.floor(i/2);
      const x=town.x+(side*22)+(lane%4-1.5)*12;
      const z=town.z+(Math.floor(lane/4)-1.0)*27+(side===1?8:-8);
      if(Math.hypot(x-town.x,z-town.z)<17)continue;
      const typ=t===3?"ancien":t===4?"riche":t===1?"residentiel":t===2?"ancien":"residentiel";
      const w=8.5+seeded(700+t*29+i)*3.2;
      const d=10+seeded(900+t*17+i)*4;
      const h=5.8+seeded(400+t*11+i)*5;
      makeBuilding(x,z,w,d,h,typ,2400+t*200+i*13);
      if(i%4===0)streetTrees.push({x:x+7,z:z+5,r:2.2});
    }
    for(let n=0;n<10;n++){
      const angle=n*2.399,rad=12+seeded(t*17+n)*21;
      streetTrees.push({x:town.x+Math.sin(angle)*rad,
        z:town.z+Math.cos(angle)*rad,r:2+seeded(t*31+n)*1.3});
    }
  }
  terrainStrips(parkParcels,materials.park,.012);
  // Gabled roofs instead of the previous pyramidal cones.
  // Normalized model: ridge spans z, eaves sit at y=0.
  function gableGeometry() {
    const p=[
      -.5,0,-.5, .5,0,-.5, 0,1,-.5,
      -.5,0,.5, 0,1,.5, .5,0,.5,
      -.5,0,-.5, 0,1,-.5, 0,1,.5,
      -.5,0,-.5, 0,1,.5, -.5,0,.5,
      0,1,-.5, .5,0,-.5, .5,0,.5,
      0,1,-.5, .5,0,.5, 0,1,.5
    ];
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
    g.computeVertexNormals();
    return g;
  }
  chunkedInstances(gableGeometry(),materials.base,pitchedRoofs,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.base,cornices,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),awningMaterial,awning,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),windowFront,shopWindows,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),copper,chimneys,120);
  chunkedInstances(new THREE.CylinderGeometry(.5,.5,1,8),materials.pole,roofTanks,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.concrete,roofUnits,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.base,wallPanels,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.park,ivy,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.stone,fence,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.stone,foundations,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.walls,buildings,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.base,roofs,120);
  const windowPlane=new THREE.PlaneGeometry(1,1);
  chunkedInstances(windowPlane,materials.windows,windowInstances);
  chunkedInstances(windowPlane,materials.litWindows,windowGlow);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.concrete,balconies,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.base,doors,120);
  const windowTrim=material(0xb7c0bd), storefront=material(0x4d565b);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),windowTrim,windowSills);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),windowTrim,windowLintels);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),windowTrim,windowSides);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.base,shutters);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),storefront,shopColumns);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.base,shopSigns);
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
  // Real bespoke destinations: distinct architecture, proper entrance, interaction.
  // Locations are centered on intentionally cleared city blocks.
  const landmarks=[
    {id:"guilde",name:"Guilde des Chasseurs",x:-72,z:-72,w:30,d:22,h:16,
      info:"La Guilde enregistre les Chasseurs et surveille les portails."},
    {id:"hopital",name:"Hôpital municipal",x:72,z:-72,w:34,d:22,h:13,
      info:"Un hôpital de la cité, où les blessés des donjons sont pris en charge."},
    {id:"marche",name:"Marché des Aventuriers",x:72,z:72,w:32,d:22,h:8,
      info:"Les vendeurs échangent provisions et équipement d'expédition."},
    {id:"cafe",name:"Café des Voyageurs",x:-72,z:72,w:22,d:19,h:9,
      info:"Les habitués y parlent de la Tour et des portails."},
    {id:"gare",name:"Gare centrale",x:-168,z:24,w:34,d:23,h:15,
      info:"Trains et voyageurs relient la cité à d'autres régions humaines."},
    {id:"academie",name:"Académie des Chasseurs",x:168,z:-120,w:34,d:23,h:19,
      info:"Les apprentis étudient les monstres, la magie et les rangs."},
    {id:"galerie",name:"Galerie commerciale",x:168,z:120,w:34,d:26,h:17,
      info:"Vitrines, commerces et lieux de rencontre de la ville."}
  ];
  const glass=new THREE.MeshStandardMaterial({color:0x79aeb9,metalness:.18,roughness:.2,
    emissive:0x284959,emissiveIntensity:.13});
  const lightStone=material(0xc9c9b8), sandstone=material(0xa6a39a);
  const oldStone=material(0x696b72), brick=material(0xa07871);
  const guildTrim=material(0xb9a579), steel=material(0x506273,.38);
  const greenery=material(0x3c7557), wood=material(0x70503d);
  const warmGlow=new THREE.MeshBasicMaterial({color:0xf8d9a1});
  const signLight=new THREE.MeshBasicMaterial({color:0xcddfec});
  // Shadow-free and carefully bounded for mobile, colored in the architecture itself.
  function frameDoor(l,materialDoor=wood) {
    const z=l.z-l.d/2-.095;
    cube(3.2,3.8,.22,materialDoor,l.x,1.9,z);
    for(const dir of [-1,1])cube(.27,4.2,.36,sandstone,l.x+dir*1.72,2.1,z-.08);
    cube(4,.3,.38,sandstone,l.x,4.22,z-.08);
  }
  function windowStrip(l,rows=2,spacing=3.0,front=true) {
    const count=Math.floor((l.w-5)/spacing);
    for(let i=0;i<count;i++){
      const x=l.x+(i-(count-1)/2)*spacing;
      if(Math.abs(x-l.x)<2.2)continue;
      for(let j=0;j<rows;j++){
        const win=cube(1.38,1.75,.10,glass,x,2.6+j*3.0,l.z-l.d/2-.07);
        cube(1.52,.12,.19,steel,x,1.7+j*3.0,l.z-l.d/2-.16);
      }
    }
  }
  const landmarksLights=[];
  for(const l of landmarks){
    const blockFront=l.z-l.d/2;
    const collision={x:l.x,z:l.z,hx:l.w*.5+.35,hz:l.d*.5+.35};
    // Market has an open frontage; interior stalls are decorative for now.
    obstacles.push(collision);
    l.entrance={x:l.x,z:blockFront-4.1};
    const foundation=material(l.id==="hopital"?0xd4e2e2:
      l.id==="guilde"?0x767a80:l.id==="cafe"?0xb99c7e:
      l.id==="gare"?0x9ca5a5:l.id==="academie"?0xc2b39e:
      l.id==="marche"?0xa89b83:0x93aeb7);
    cube(l.w+.9,3.4,l.d+.9,sandstone,l.x,-1.55,l.z);
    cube(l.w+.7,.65,l.d+.7,sandstone,l.x,.325,l.z);
    const body=cube(l.w,l.h,l.d,foundation,l.x,l.h*.5,l.z);
    if(l.id==="guilde"){
      // Stone guildhouse with two watchtowers and a metal insignia.
      for(const side of [-1,1]){
        cube(5.2,23,5.5,oldStone,l.x+side*12.7,11.5,l.z-6);
        cube(6.6,.65,6.6,guildTrim,l.x+side*12.7,23.2,l.z-6);
        const crenels=3;
        for(let j=0;j<crenels;j++)cube(1.05,1.05,1.2,oldStone,
          l.x+side*12.7+(j-1)*1.7,24.1,l.z-8.8);
        cube(1.05,3,.12,glass,l.x+side*12.7,16.3,l.z-8.8);
      }
      cube(l.w+1.1,.8,l.d+1.1,oldStone,l.x,l.h+.3,l.z);
      cube(l.w*.88,.45,.75,guildTrim,l.x,9.3,blockFront-.4);
      for(let i=-3;i<=3;i++){
        const x=l.x+i*3.5;
        if(Math.abs(i)<1)continue;
        cube(.72,7.7,.74,oldStone,x,4.0,blockFront-.35);
      }
      add(new THREE.TorusGeometry(1.55,.18,8,24),guildTrim,l.x,12.4,blockFront-.55);
      const jewel=add(new THREE.OctahedronGeometry(.63,0),warmGlow,l.x,12.4,blockFront-.6);
      jewel.rotation.z=Math.PI*.25;
    }else if(l.id==="hopital"){
      // Hospital is instantly identifiable by a glazed entrance and white cross.
      cube(l.w+1,.75,l.d+1,lightStone,l.x,l.h+.2,l.z);
      cube(12,l.h+2,1.2,glass,l.x,(l.h+2)*.5,blockFront-1.0);
      cube(1.1,4.2,.35,warmGlow,l.x,8.5,blockFront-1.7);
      cube(4.2,1.1,.35,warmGlow,l.x,8.5,blockFront-1.72);
      for(const side of [-1,1]){
        cube(8,2,7,lightStone,l.x+side*11,l.h+1,l.z+3);
      }
      for(let i=-5;i<=5;i++){
        if(Math.abs(i)<=2)continue;
        cube(1.75,2,.17,glass,l.x+i*2.7,4.6,blockFront-.15);
        cube(1.75,2,.17,glass,l.x+i*2.7,9.0,blockFront-.15);
      }
    }else if(l.id==="marche"){
      cube(l.w+.7,.5,l.d+.7,wood,l.x,l.h+.2,l.z);
      for(const side of [-1,1])for(let q=0;q<2;q++){
        const x=l.x+side*11,z=l.z+q*7-3;
        cube(5.5,1.7,5.2,material([0x866b48,0xb38a5f,0x597d78][(q+side+5)%3]),x,l.h+1.15,z);
      }
      for(let i=-2;i<=2;i++){
        const x=l.x+i*5.7;
        cube(4.5,1.0,2.5,material([0x8c4c48,0x4c7776,0xc0ad77][(i+6)%3]),
          x,3.55,blockFront-1.7);
        cube(3.8,.8,1.1,wood,x,1.6,blockFront-2.0);
      }
    }else if(l.id==="cafe"){
      cube(l.w+.8,1.3,l.d+.8,material(0x654b3f),l.x,l.h+.3,l.z);
      cube(l.w*.94,.55,2.6,material(0x95624b),l.x,3.4,blockFront-1.1);
      windowStrip(l,1,3.0);
      for(let i=-2;i<=2;i++){
        if(i===0)continue;
        const x=l.x+i*3.4,z=blockFront-3.1;
        add(new THREE.CylinderGeometry(.8,.8,.11,10),wood,x,1.1,z);
        add(new THREE.CylinderGeometry(.10,.12,1.25,8),steel,x,.54,z);
        for(const a of [-1,1])cube(.7,.7,.7,oldStone,x+a*.95,.38,z);
      }
      cube(2.5,2,.16,warmGlow,l.x+7,5.6,blockFront-.2);
    }else if(l.id==="gare"){
      cube(l.w+1,1.1,l.d+1,oldStone,l.x,l.h+.3,l.z);
      const clock=add(new THREE.CircleGeometry(1.9,24),
        new THREE.MeshBasicMaterial({color:0xe6e1d3,side:THREE.DoubleSide}),
        l.x,11.7,blockFront-.5);
      const hand1=cube(.10,1.35,.11,steel,l.x,11.9,blockFront-.61);
      hand1.rotation.z=.55;
      const hand2=cube(.10,.91,.11,steel,l.x,11.5,blockFront-.63);
      hand2.rotation.z=-1.05;
      for(let i=-4;i<=4;i++)if(i!==0){
        const x=l.x+i*3.25;
        cube(1.85,4.2,.12,glass,x,3.4,blockFront-.15);
        cube(1.85,3.3,.12,glass,x,8.1,blockFront-.15);
      }
      for(const side of [-1,1]){
        cube(2,1,16,steel,l.x+side*15,l.h+1.0,l.z);
      }
    }else if(l.id==="academie"){
      cube(l.w+1,.7,l.d+1,guildTrim,l.x,l.h+.27,l.z);
      for(let i=-4;i<=4;i++){
        const x=l.x+i*3.5;
        if(Math.abs(i)<=1)continue;
        add(new THREE.CylinderGeometry(.55,.65,8.7,9),lightStone,
          x,4.6,blockFront-1.0);
        cube(1.5,.4,1.7,guildTrim,x,9.07,blockFront-1.0);
      }
      const pediment=add(new THREE.ConeGeometry(8,3.1,3),guildTrim,
        l.x,l.h+1.7,blockFront);
      pediment.rotation.y=Math.PI/2;
      for(const side of [-1,1]){
        cube(6,5,4,foundation,l.x+side*11,l.h+2.2,l.z+3);
        cube(6.5,.4,4.5,steel,l.x+side*11,l.h+4.9,l.z+3);
      }
    }else if(l.id==="galerie"){
      // Glass walls and a sweeping entrance canopy distinguish the mall.
      cube(l.w+1,.9,l.d+1,steel,l.x,l.h+.3,l.z);
      cube(l.w*.8,10,.3,glass,l.x,7.8,blockFront-.45);
      for(const side of [-1,1]){
        cube(2,14,.5,steel,l.x+side*14,7.0,blockFront-.5);
        cube(8,5,6,glass,l.x+side*9,l.h+1.8,l.z+4);
      }
      cube(19,.85,5.2,material(0x5c7781),l.x,5.2,blockFront-2.4);
      for(let i=-3;i<=3;i++)
        cube(.25,8,.35,steel,l.x+i*4.3,10,blockFront-.65);
    }
    if(l.id!=="marche"&&l.id!=="hopital")frameDoor(l,l.id==="galerie"?glass:wood);
    if(l.id==="academie"||l.id==="guilde")windowStrip(l,2,3.3);
    const titles={
      guilde:"GUILDE DES CHASSEURS",
      hopital:"HÔPITAL",
      marche:"MARCHÉ DES AVENTURIERS",
      cafe:"CAFÉ DES VOYAGEURS",
      gare:"GARE CENTRALE",
      academie:"ACADÉMIE",
      galerie:"GALERIE COMMERCIALE"
    };
    signText(titles[l.id],l.x,l.id==="guilde"?8.1:l.id==="hopital"?6.2:5.6,
      blockFront-1.75,Math.min(l.w-2,21));
    // Colored location markers in 3D without floating UI panels.
    const marker=add(new THREE.OctahedronGeometry(.42,0),
      new THREE.MeshBasicMaterial({color:l.id==="guilde"?0xc1b2f3:0xf0d99b}),l.x,3.2,l.entrance.z);
    marker.userData.floatSeed=l.x*.18+l.z;
    marker.userData.baseY=marker.position.y;
    landmarksLights.push(marker);
  }
  // Repères 3D visibles au cœur des villages et utilisables en exploration.
  const outpostMarkers=[];
  for(const town of settlements){
    const signMat=material(0x5e493a);
    const post=add(new THREE.CylinderGeometry(.13,.16,3.8,8),signMat,
      town.x,1.9,town.z-12);
    const sign=signText(town.name.toUpperCase(),town.x,4.1,town.z-12,13);
    const marker=add(new THREE.OctahedronGeometry(.55,0),
      new THREE.MeshBasicMaterial({color:0xb1e5d7}),town.x,5.25,town.z-12);
    outpostMarkers.push(marker);
    town.entrance={x:town.x,z:town.z-12};
  }
  // Deux lieux d'exploration visibles directement dans le monde.
  const bois=material(0x786a58),gardeCorps=material(0x5d5347);
  const rive=scenicSites[0],belvedere=scenicSites[1];
  cube(10,.28,4.8,bois,rive.x, .21,rive.z);
  for(const cote of [-1,1]){
    for(let k=0;k<5;k++){
      cube(.16,1.45,.16,gardeCorps,rive.x-4+k*2,.82,rive.z+cote*2.25);
    }
    cube(9.7,.14,.14,gardeCorps,rive.x,1.47,rive.z+cote*2.25);
  }
  cube(6,.75,6,materials.stone,belvedere.x,.27,belvedere.z);
  for(const a of [-1,1]){
    cube(6.3,.25,.22,materials.stone,belvedere.x,1.25,belvedere.z+a*3.1);
    for(let k=-1;k<=1;k++)cube(.24,1.55,.24,materials.stone,
      belvedere.x+k*2.8,.67,belvedere.z+a*3.1);
  }
  for(const site of scenicSites){
    add(new THREE.CylinderGeometry(.14,.18,3.3,8),gardeCorps,
      site.x,1.65,site.z-6.5);
    signText(site.name.toUpperCase(),site.x,3.65,site.z-6.6,14);
    site.entrance={x:site.x,z:site.z-5};
  }
  // Street furniture, lamp posts and road stripes. No point-light per post.
  const posts=[],lamps=[],bollards=[],benches=[],cars=[];
  for(let i=-urbanBlocks;i<=urbanBlocks;i++)for(let j=-urbanBlocks;j<=urbanBlocks;j++){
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
  chunkedInstances(new THREE.CylinderGeometry(.7,.7,1,6),materials.pole,posts,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.led,lamps,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.stone,benches,120);
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.base,cars,120);
  const smallerWheels=[];
  for(const c of cars)for(const side of [-1,1])for(const zSide of [-1,1])
    smallerWheels.push({x:c.x+side*1.14,y:.32,z:c.z+zSide*1.23,sx:.26,sy:.36,sz:.38});
  chunkedInstances(new THREE.BoxGeometry(1,1,1),materials.pole,smallerWheels,120);
  // Only four nearby street lamps are real lights. Thousands of fixtures
  // are emissive meshes, so the iPhone GPU has a strict lighting budget.
  const lampLights=Array.from({length:4},()=>{
    const light=new THREE.PointLight(0xffc98b,0,16,2);
    group.add(light);return light;
  });
  let lastLampCheck=-1;
  function ajusterLampes(time,player,dark){
    if(dark<.12){for(const light of lampLights)light.intensity=0;return;}
    if(lastLampCheck>=0&&time-lastLampCheck<.32)return;
    lastLampCheck=time;
    const px=player.position.x,pz=player.position.z;
    const nearest=[];
    for(const p of posts){
      const sq=(p.x-px)**2+(p.z-pz)**2;
      if(sq>900)continue;
      let index=nearest.findIndex(other=>sq<other.sq);
      if(index<0)index=nearest.length;
      nearest.splice(index,0,{p,sq});
      if(nearest.length>lampLights.length)nearest.pop();
    }
    for(let i=0;i<lampLights.length;i++){
      const light=lampLights[i],p=nearest[i]?.p;
      light.intensity=p?1.95*dark:0;
      if(p)light.position.set(p.x,elevationAt(p.x,p.z)+6.5,p.z);
    }
  }
  // Parks and distant woods: scenery stretches well beyond the blocks of town.
  const trunks=[],branches=[],crowns=[],grassTufts=[],rocks=[];
  // Groves cover hills and valleys; highways and village squares stay open.
  const groves=[
    {x:-680,z:-600,r:255},{x:650,z:-610,r:250},{x:-770,z:660,r:230},
    {x:730,z:700,r:240},{x:-1490,z:100,r:190},{x:1440,z:170,r:175},
    {x:270,z:-1480,r:195},{x:-280,z:1390,r:205},
    {x:-1280,z:-1360,r:190},{x:1290,z:1330,r:170}
  ];
  for(let i=0;i<2900;i++){
    const wild=i%4===0;
    const grove=groves[Math.floor(seeded(i*9.23)*groves.length)];
    const angle=seeded(i*11.74)*Math.PI*2;
    const groveRadius=Math.sqrt(seeded(i*37.39))*grove.r;
    const x=wild?(seeded(i*13.3)*2-1)*1730:grove.x+Math.cos(angle)*groveRadius;
    const z=wild?(seeded(i*29.7)*2-1)*1730:grove.z+Math.sin(angle)*groveRadius;
    const outside=Math.max(Math.abs(x),Math.abs(z))>545;
    if(!outside||Math.abs(x)>1745||Math.abs(z)>1745)continue;
    if(Math.abs(x)<8 || Math.abs(z)<8)continue;
    if(settlements.some(town=>Math.hypot(x-town.x,z-town.z)<83))continue;
    const radius=2.3+seeded(i*3)*2.7;
    const h=5+seeded(i*13)*6;
    trunks.push({x,y:h*.35,z,sx:.52,sy:h*.74,sz:.52});
    for(let crown=0;crown<4;crown++){
      const angle=i*1.41+crown*2.39;
      const side=crown===0?0:radius*.41;
      const cx=x+Math.sin(angle)*side,cz=z+Math.cos(angle)*side;
      const rr=radius*(crown===0?.85:.6+seeded(i*7+crown)*.18);
      crowns.push({x:cx,y:h*(crown===0?.89:.73)+(crown%2)*.28,
        z:cz,sx:rr*1.1,sy:rr*.78,sz:rr*.98,
        color:[0x365f43,0x497a54,0x2d5947,0x6c875b,0x5d865b][(i+crown)%5]});
    }
    if(i%4===0)branches.push({x:x+.7,y:h*.55,z,sx:.15,sy:2.6,sz:.15,tilt:.6});
    if(i%5===0)grassTufts.push({x:x+2,y:.15,z:z+2,sx:.4,sy:.55,sz:.4});
    if(i%6===0){
      const large=.4+seeded(i*11)*1.25;
      rocks.push({x:x+2.7,y:large*.09,z:z-2.1,sx:large*1.5,sy:large*.72,sz:large,
        rotation:seeded(i*17)*6.28,color:i%2?0x717e72:0x89908a});
    }
  }
  for(const t of streetTrees){
    trunks.push({x:t.x,y:2.2,z:t.z,sx:.37,sy:4.4,sz:.37});
    for(let i=0;i<3;i++){
      const a=i*2.4+t.x*.13;
      crowns.push({x:t.x+Math.sin(a)*t.r*.34,
        y:4.65+i*.32,z:t.z+Math.cos(a)*t.r*.34,
        sx:t.r*.85,sy:t.r*.6,sz:t.r*.85,
        color:[0x457553,0x59895f,0x477f5c][i]});
    }
  }
  // Réduire le nombre de triangles réellement visibles : les groupes
  // de 110 m hors du champ de caméra sont masqués automatiquement.
  chunkedInstances(new THREE.CylinderGeometry(.55,.75,1,6),materials.trunk,trunks,110);
  chunkedInstances(new THREE.CylinderGeometry(.5,.8,1,6),materials.trunk,branches,110);
  chunkedInstances(new THREE.SphereGeometry(1,9,7),materials.leaves,crowns,110);
  chunkedInstances(new THREE.DodecahedronGeometry(1,1),materials.stone,rocks,110);
  const grassBlade=new THREE.ConeGeometry(1,1,4);
  instances(grassBlade,materials.grass,grassTufts);
  // Paths from city to wilderness and an ancient forest gateway.
  terrainStrips([{x:0,z:-1030,sx:12,sz:700}],materials.sidewalk,.032);
  const arch= new THREE.Group();
  arch.position.set(0,elevationAt(0,-1350),-1350);group.add(arch);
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
  const shadowCanvas=document.createElement("canvas");
  shadowCanvas.width=shadowCanvas.height=64;
  const shadowCtx=shadowCanvas.getContext("2d");
  const grad=shadowCtx.createRadialGradient(32,32,1,32,32,30);
  grad.addColorStop(0,"rgba(4,8,9,.55)");
  grad.addColorStop(.55,"rgba(4,8,9,.24)");
  grad.addColorStop(1,"rgba(4,8,9,0)");
  shadowCtx.fillStyle=grad;shadowCtx.fillRect(0,0,64,64);
  const npcShadowMaterial=new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(shadowCanvas),transparent:true,
    opacity:.52,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
  });
  const npcShadowGeo=new THREE.PlaneGeometry(1.35,1.35);
  const bagMaterial=material(0x67543f),lightLeather=material(0x93745c);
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
  for(let i=0;i<52;i++){
    const side=seeded(i*5)>.5?1:-1;
    const avenue=Math.floor(seeded(i*3.1)*19)-9;
    const alongX=i%2===0;
    const line=avenue*block+side*9.5;
    const start=(seeded(i*67)*2-1)*420;
    const npc=new THREE.Group();
    npc.position.set(alongX?start:line,
      elevationAt(alongX?start:line,alongX?line:start),
      alongX?line:start);
    const shadow=new THREE.Mesh(npcShadowGeo,npcShadowMaterial);
    shadow.rotation.x=-Math.PI*.5;shadow.position.y=.025;
    npc.add(shadow);
    const skin=faces[i%faces.length];
    const torso=add(trunkGeo,bodies[i%bodies.length],0,1.25,0,npc);
    const head=add(headGeo,skin,0,2.19,0,npc);
    const hair=add(hairGeo,material(i%3===0?0x362b2d:0x3e302a),0,2.36,.015,npc);
    hair.scale.y=.48;
    // Small recognisable differences without an expensive unique 3D model.
    if(i%6===0){
      const visor=add(new THREE.CylinderGeometry(.37,.37,.14,10),
        materials.pole,0,2.38,-.045,npc);
      visor.scale.z=1.1;
    }else if(i%5===0){
      add(new THREE.SphereGeometry(.34,9,7),cloth2[i%cloth2.length],
        0,2.46,.045,npc).scale.set(1,.34,1);
    }
    if(i%4===0){
      add(new THREE.BoxGeometry(.52,.63,.23),bagMaterial,
        .03,1.24,.32,npc);
      add(new THREE.BoxGeometry(.10,.72,.10),lightLeather,
        -.24,1.25,.25,npc).rotation.z=-.42;
    }else if(i%4===1){
      add(new THREE.BoxGeometry(.29,.42,.18),lightLeather,
        .52,.86,.06,npc);
    }
    const legs=[];
    for(const side of [-1,1]){
      const leg=add(limbGeo,cloth2[i%cloth2.length],side*.19,.45,0,npc);
      legs.push(leg);
      const arm=add(limbGeo,bodies[i%bodies.length],side*.43,1.4,0,npc);
      arm.rotation.z=side*.16;
    }
    group.add(npc);
    citizens.push({group:npc,name:names[i%names.length],role:roles[i%roles.length],dialogue:dialogues[i%dialogues.length],
      line,alongX,sign:i%3===0?-1:1,speed:.7+seeded(i)*.78,legs,phase:i*3.1});
  }
  // Atmosphere sky follows the player; a sunlit blue-grey horizon.
  const skyUniforms={night:{value:0},cloudTime:{value:0}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(230,28,18),new THREE.ShaderMaterial({
    uniforms:skyUniforms,
    vertexShader:"varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:"precision mediump float;varying vec3 v;uniform float night,cloudTime;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}void main(){vec3 dir=normalize(v);float h=dir.y;vec3 daySky=mix(vec3(.35,.52,.57),vec3(.085,.24,.40),smoothstep(-.10,.75,h));vec3 nightSky=mix(vec3(.075,.105,.15),vec3(.008,.025,.060),smoothstep(-.08,.75,h));float dusk=sin(3.14159*night);vec3 sky=mix(daySky,nightSky,night);sky+=exp(-pow((h-.04)*7.,2.))*vec3(.18,.085,.04)*dusk;vec2 p=dir.xz*12.+vec2(cloudTime*.0014,cloudTime*.0005);float haze=noise(p*.85)+.22*noise(p*1.75);float clouds=smoothstep(.53,.73,haze)*smoothstep(.02,.38,h)*(1.-night);sky=mix(sky,vec3(.78,.82,.83),clouds*.48);float star=step(.9988,fract(sin(dot(dir.xz,vec2(437.2,197.4)))*43758.5453));sky+=star*vec3(.22,.25,.30)*smoothstep(.72,1.,night)*step(.15,h);gl_FragColor=vec4(sky,1.);}",
    side:THREE.BackSide,depthWrite:false,fog:false
  }));
  sky.renderOrder=-10;group.add(sky);
  // Plaza fountain also has a footprint: the avatar can no longer walk through it.
  obstacles.push({x:0,z:0,hx:5.2,hz:5.2});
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
      if(!c.group.visible)continue;
      const dist=Math.hypot(c.group.position.x-position.x,c.group.position.z-position.z);
      if(dist<best){best=dist;candidate=c;}
    }
    return candidate;
  }
  function nearestScenic(position,maxDistance=7){
    let selected=null,best=maxDistance;
    for(const site of scenicSites){
      const d=Math.hypot(position.x-site.entrance.x,position.z-site.entrance.z);
      if(d<best){best=d;selected=site;}
    }
    return selected;
  }
  function nearestOutpost(position,maxDistance=6.5){
    let best=maxDistance,selected=null;
    for(const town of settlements){
      const d=Math.hypot(position.x-town.entrance.x,position.z-town.entrance.z);
      if(d<best){best=d;selected=town;}
    }
    return selected;
  }
  function nearestLandmark(position,maxDistance=5.6){
    let chosen=null,best=maxDistance;
    for(const l of landmarks){
      const d=Math.hypot(position.x-l.entrance.x,position.z-l.entrance.z);
      if(d<best){best=d;chosen=l;}
    }
    return chosen;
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
    for(const site of scenicSites)
      if(Math.hypot(position.x-site.x,position.z-site.z)<115)return site.name;
    for(const town of settlements)if(Math.hypot(position.x-town.x,position.z-town.z)<145)return town.name;
    for(const d of landmarksZones)
      if(Math.hypot(position.x-d.x,position.z-d.z)<d.r)return d.name;
    return Math.max(Math.abs(position.x),Math.abs(position.z))>550?"Campagnes, forêts et montagnes":"Faubourgs de la cité";
  }
  const props={portal:{x:0,z:-24},forestGate:{x:0,z:-1350},center:{x:0,z:0}};
  function update(time,dt,player,daylight=1) {
    if(!group.visible)return;
    const dark=Math.max(0,Math.min(1,1-daylight));
    skyUniforms.night.value=dark;
    skyUniforms.cloudTime.value=time;
    materials.litWindows.color.setRGB(.22+.77*dark,.18+.57*dark,.15+.30*dark);
    materials.led.color.setRGB(.22+.77*dark,.24+.65*dark,.29+.49*dark);
    npcShadowMaterial.opacity=.28+.23*daylight;
    blue.intensity=.55+2.35*dark;
    ajusterLampes(time,player,dark);
    if(lastVisibilityCheck<0||time-lastVisibilityCheck>.42){
      lastVisibilityCheck=time;
      const x=player.position.x,z=player.position.z;
      // Beyond 420 m, decor is fully obscured by distance haze.
      // Avoid drawing thousands of trees, windows and houses behind it.
      for(const ch of activeChunks){
        const max=435+ch.r;
        ch.mesh.visible=Math.abs(ch.x-x)<max&&Math.abs(ch.z-z)<max
          &&Math.hypot(ch.x-x,ch.z-z)<max;
      }
    }
    for(const marker of landmarksLights){
      marker.rotation.y+=dt*.4;
      marker.position.y=marker.userData.baseY+
        Math.sin(time*1.3+marker.userData.floatSeed)*.16;
    }
    for(const marker of outpostMarkers)marker.rotation.y+=dt*.22;
    sky.position.set(player.position.x,player.position.y,player.position.z);
    archAura.material.opacity=.29+Math.sin(time*1.8)*.11;
    emblem.rotation.z=time*.1;
    // Citizens follow the public sidewalk on a square network.
    for(let ci=0;ci<citizens.length;ci++){
      const c=citizens[ci],n=c.group;
      // Guards and night workers still walk; most residents sleep after dark.
      const workingAtNight=c.role==="Garde municipal"||
        (ci%7===0||ci%9===0);
      n.visible=daylight>.14||workingAtNight;
      if(!n.visible)continue;
      const near=Math.abs(n.position.x-player.position.x)<105 &&
        Math.abs(n.position.z-player.position.z)<105;
      if(!near)continue;
      const step=dt*c.speed*c.sign*(daylight<.15?.65:1);
      if(c.alongX){
        n.position.x+=step;
        if(Math.abs(n.position.x)>455)c.sign*=-1;
        n.position.z=c.line;
      }else{
        n.position.z+=step;
        if(Math.abs(n.position.z)>455)c.sign*=-1;
        n.position.x=c.line;
      }
      n.position.y=elevationAt(n.position.x,n.position.z);
      n.rotation.y=c.alongX?(c.sign>0?-Math.PI*.5:Math.PI*.5):(c.sign>0?Math.PI:0);
      c.phase+=dt*c.speed*7;
      c.legs[0].rotation.x=Math.sin(c.phase)*.32;
      c.legs[1].rotation.x=-Math.sin(c.phase)*.32;
    }
  }
  function show(visible){group.visible=visible;}
  function stats(){return {
    width:mapRadius*2,urbanWidth:urbanBlocks*block*2,
    buildings:buildings.length,citizens:citizens.length,
    roads:roads.length,settlements:settlements.length,scenicSites:scenicSites.length
  };}
  return {show,update,canMoveTo,nearestCitizen,nearestLandmark,nearestOutpost,nearestScenic,districtAt,landmarks,settlements,scenicSites,props,stats,elevationAt,riverAxis,mapRadius};
}
