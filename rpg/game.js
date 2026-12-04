import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js";
import {
  STATS, COMPETENCES, creerEtat, aCompetence, obtenirRang,
  progresserMaitrise, vaincreEnnemi, terminerDonjon, retourTemporel
} from "./systems.js";

const canvas = document.querySelector("#scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8190a1);
scene.fog = new THREE.Fog(0x89919a, 34, 250);
scene.add(new THREE.HemisphereLight(0x98b8d4, 0x344534, 1.75));
const soleil = new THREE.DirectionalLight(0xffc99d, 2.65);
soleil.position.set(-35, 50, -40);
soleil.castShadow = true;
soleil.shadow.mapSize.set(1024, 1024);
soleil.shadow.camera.left = -30;
soleil.shadow.camera.right = 30;
soleil.shadow.camera.top = 30;
soleil.shadow.camera.bottom = -30;
soleil.shadow.camera.far = 120;
soleil.shadow.normalBias = 0.03;
scene.add(soleil);

const camera = new THREE.PerspectiveCamera(63, 1, .1, 340);
const horloge = new THREE.Clock();
const monde = new THREE.Group();
scene.add(monde);

// Ciel crépusculaire dynamique, léger et sans textures externes.
const ciel = new THREE.Mesh(new THREE.SphereGeometry(290, 28, 18), new THREE.ShaderMaterial({
  vertexShader: "varying vec3 vDirection; void main(){vDirection=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader: `precision mediump float;
    varying vec3 vDirection;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){
      vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                 mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(vDirection);
      float h=d.y;
      vec3 warm=vec3(.98,.53,.37);
      vec3 col=mix(warm,vec3(.30,.43,.65),smoothstep(-.17,.70,h));
      col=mix(col,vec3(.13,.20,.35),smoothstep(.48,1.0,h)*.38);
      vec2 c=d.xz*9.0+d.y*3.0;
      float clouds=noise(c*1.8)+.42*noise(c*3.6);
      float strata=smoothstep(.66,.99,clouds)*smoothstep(-.12,.25,h);
      col=mix(col,vec3(.82,.54,.54),strata*.56);
      float sun=dot(d,normalize(vec3(-.52,.17,-.84)));
      col+=vec3(1.,.56,.24)*pow(max(0.,sun),95.)*.61;
      col+=vec3(1.,.36,.18)*pow(max(0.,sun),9.)*.11;
      gl_FragColor=vec4(col,1.);
    }`,
  side: THREE.BackSide, depthWrite:false, fog:false
}));
ciel.renderOrder = -20;
scene.add(ciel);

const mat = (couleur, emissive = 0x000000) =>
  new THREE.MeshStandardMaterial({ color: couleur, roughness: .8, emissive, emissiveIntensity: .4 });
const materiaux = {
  herbe: mat(0x203c33), rocher: mat(0x455b67), pierre: mat(0x33394c),
  tronc: mat(0x59402d), feuillage: mat(0x154d42),
  heros: mat(0x8fc7d8), cape: mat(0x466395), peau: mat(0xe4c3a0),
  ombre: mat(0x292039, 0x15091b), yeux: mat(0xff4664, 0xcc1233),
  cristal: mat(0x5ca7ff, 0x1944cc), portail: mat(0x8963ff, 0x4c18ff)
};
const mesh = (geometry, material, parent, x = 0, y = 0, z = 0) => {
  const objet = new THREE.Mesh(geometry, material);
  objet.position.set(x, y, z);
  parent.add(objet);
  if (material instanceof THREE.MeshStandardMaterial) {
    objet.castShadow = true;
    objet.receiveShadow = true;
  }
  return objet;
};
const boite = (w, h, d, material, parent, x, y, z) =>
  mesh(new THREE.BoxGeometry(w, h, d), material, parent, x, y, z);
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const limite = (n, min, max) => Math.min(max, Math.max(min, n));

let etat = creerEtat();
let region = "foret";
let ennemis = [];
let mortsDonjon = 0;
let portail = null;
let cameraAngle = 0;
let dernierCoup = -9;
let actionDisponible = 0;
let specialDisponible = 0;
let roulade = 0;
let invulnerabilite = 0;
let animationAttaque = 0;
let derniereInterface = 0;
let panneauOuvert = false;
let selection = "frappeConcentree";
let messageEffacement = 0;
let temps = 0;

// Silhouette 3D du héros : proportions humanoïdes et équipement visibles de dos.
const heros = new THREE.Group();
const cuir=mat(0x292a35), capeSombre=new THREE.MeshStandardMaterial({
  color:0x292d3c,roughness:.94,side:THREE.DoubleSide
});
const cheveux=mat(0x171d25), metal=mat(0xb3b3b9), ornement=mat(0x99805d);
mesh(new THREE.CylinderGeometry(.39,.49,1.12,8),materiaux.heros,heros,0,1.18,0);
mesh(new THREE.SphereGeometry(.32,12,10),materiaux.peau,heros,0,2.04,0);
mesh(new THREE.SphereGeometry(.335,12,8),cheveux,heros,0,2.25,.035).scale.set(1.02,.58,1.05);
for(const cote of [-1,1]){
  const bras=mesh(new THREE.CylinderGeometry(.13,.15,.96,7),cuir,heros,cote*.52,1.25,0);
  bras.rotation.z=-cote*.13;
  mesh(new THREE.CylinderGeometry(.19,.155,.78,7),cuir,heros,cote*.22,.43,0);
  boite(.33,.28,.51,cuir,heros,cote*.22,.14,-.12);
  mesh(new THREE.SphereGeometry(.19,8,6),materiaux.cape,heros,cote*.43,1.73,0);
}
boite(.87,.15,.53,cuir,heros,0,.78,0);
boite(.23,.21,.08,ornement,heros,0,.79,-.31);
// Cape effilée, cousue dans un plan polygonal derrière le personnage.
const capeGeo=new THREE.BufferGeometry();
capeGeo.setAttribute("position",new THREE.Float32BufferAttribute([
  -.47,1.73,.34, .47,1.73,.34, -.78,.14,.57,
  .47,1.73,.34, .81,.14,.57, -.78,.14,.57,
],3));
capeGeo.computeVertexNormals();
mesh(capeGeo,capeSombre,heros,0,0,0);
boite(.16,1.12,.13,cuir,heros,.68,1.13,-.20);
boite(.28,.20,.43,metal,heros,.68,1.72,-.20);
const lame = boite(.14,.93,.10,metal,heros,.68,1.34,-.40);
scene.add(heros);

function message(texte, secondes = 3.8) {
  const zone = document.querySelector("#notification");
  zone.textContent = texte;
  zone.classList.add("visible");
  messageEffacement = temps + secondes;
}

function effacerMonde() {
  while (monde.children.length) {
    const objet = monde.children[0];
    monde.remove(objet);
    objet.traverse(element => {
      if (element.geometry) element.geometry.dispose();
    });
  }
  ennemis = [];
  portail = null;
}

function decorSol(couleur) {
  const sol = mesh(new THREE.PlaneGeometry(90, 90), mat(couleur), monde);
  sol.rotation.x = -Math.PI / 2;
  sol.position.y = -.05;
  sol.castShadow = false;
  sol.receiveShadow = true;
}

function creerPortail(x, z, actif = true) {
  const groupe = new THREE.Group();
  groupe.position.set(x, 0, z);
  monde.add(groupe);
  mesh(new THREE.TorusGeometry(1.7, .27, 8, 24), materiaux.pierre, groupe, 0, 2.2, 0);
  const surface = mesh(new THREE.CircleGeometry(1.48, 24), materiaux.portail, groupe, 0, 2.2, 0);
  surface.material = new THREE.MeshBasicMaterial({
    color: actif ? 0x7955fc : 0x4b5064,
    transparent: true, opacity: actif ? .67 : .21, side: THREE.DoubleSide
  });
  mesh(new THREE.TorusGeometry(1.5, .05, 6, 24), materiaux.cristal, groupe, 0, 2.2, 0);
  return groupe;
}

// Silhouettes asymétriques et houppiers composés : fini les sapins en cônes.
const feuillesNaturelles = [0x31523a,0x3c6241,0x456849,0x4b6b3c]
  .map(color=>new THREE.MeshStandardMaterial({color,roughness:1}));
function arbre(x, z, echelle, indice=0) {
  const arbreG = new THREE.Group();
  arbreG.position.set(x, 0, z);
  arbreG.scale.setScalar(echelle);
  arbreG.rotation.y=indice*2.399;
  monde.add(arbreG);
  const tronc=mesh(new THREE.CylinderGeometry(.15,.28,3.4,9),materiaux.tronc,arbreG,0,1.7,0);
  tronc.rotation.z=Math.sin(indice*3.1)*.055;
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3+indice*.37;
    const branche=mesh(new THREE.CylinderGeometry(.055,.11,1.6,6),materiaux.tronc,
      arbreG,Math.sin(a)*.35,2.6+i*.17,Math.cos(a)*.35);
    branche.rotation.z=Math.sin(a)*.72;
    branche.rotation.x=-Math.cos(a)*.72;
  }
  for(let i=0;i<6;i++){
    const a=i*2.399+indice*.31;
    const r=i===0?0:.55+(i%2)*.24;
    const couronne=mesh(new THREE.IcosahedronGeometry(1,1),
      feuillesNaturelles[(i+indice)%feuillesNaturelles.length],
      arbreG,Math.sin(a)*r,3.4+(i%3)*.28,Math.cos(a)*r);
    couronne.scale.set(.9+(i%2)*.28,.78+(i%3)*.18,.94+(i%2)*.21);
    couronne.rotation.set(a*.1,a*.33,a*.06);
  }
}


/* Panorama de démonstration : silhouette lointaine non traversable, pour garder
   les combats du prototype et les contrôles iPhone sans alourdir le monde. */
const palettePanorama = {
  montagnes:mat(0x485c6b), lointain:mat(0x5d6575),
  pierre:mat(0x827e78), mur:mat(0xaaa093),
  toiture:mat(0x5a5665), ombre:mat(0x384856),
  bois:mat(0x675042), feuillage:mat(0x345d47),
  herbe:mat(0x416c4a), chemin:mat(0xb0a392),
  dore:mat(0xb9a079,0x3b2919)
};
const lumiereCascade = new THREE.MeshBasicMaterial({
  color:0x9fdbea,transparent:true,opacity:.78,side:THREE.DoubleSide,depthWrite:false
});
const bleuTour = new THREE.MeshBasicMaterial({color:0x9b89ff});
function creerPanorama() {
  const p=palettePanorama;
  // Grandes crêtes visibles au-delà des limites jouables.
  for (let i=0;i<11;i++){
    const x=-145+i*29,z=-155-(i%3)*23;
    const hauteur=48+i%4*15;
    const sommets=new Float32Array([
      -32,-5,6, -24,11,-2, -15,hauteur*.58,1,
      -5,hauteur,2, 5,hauteur*.73,-4, 17,hauteur*.43,3, 34,-5,9,
      -3,-14,25, -3,-14,-25
    ]);
    const faces=[];
    for(let k=0;k<6;k++)faces.push(k,k+1,7,k+1,k,8);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.BufferAttribute(sommets,3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    const pic=mesh(geo,i%2?p.montagnes:p.lointain,monde,x,0,z);
    pic.castShadow=false;
  }
  // Éperons rocheux et plateau d'une ville de fantasy.
  for(let i=0;i<12;i++){
    const x=-78+i*15;
    const roc=mesh(new THREE.DodecahedronGeometry(1,0),p.montagnes,monde,x,-6,-92);
    roc.scale.set(11,15+(i%3)*3,17);
  }
  boite(114,8,34,p.pierre,monde,10,2,-95);
  boite(112,9,2,p.mur,monde,10,12,-79);
  for(let i=0;i<22;i++){
    const x=-44+i*5;
    boite(3.0,2.5,2.5,p.mur,monde,x,17.4,-79);
  }
  for(let i=0;i<18;i++){
    const x=-43+i*5.7, z=-101+(i%4)*4.1;
    const h=7+(i*11%8);
    boite(4.3,h,5.2,i%4?p.pierre:p.mur,monde,x,10+h/2,z);
    const toit=mesh(new THREE.ConeGeometry(4.15,4,4),p.toiture,monde,x,12+h,z);
    toit.rotation.y=Math.PI/4;
  }
  // Donjons, palais et hautes flèches sur l'horizon.
  for(const t of [{x:-40,z:-93,h:25},{x:-4,z:-109,h:35},{x:55,z:-95,h:27}]){
    boite(8,t.h,8,p.mur,monde,t.x,9+t.h/2,t.z);
    const toit=mesh(new THREE.ConeGeometry(6.0,9.5,5),p.toiture,monde,t.x,12+t.h,t.z);
    toit.rotation.y=.35;
    for(let j=0;j<3;j++)boite(.6,1.8,.7,p.ombre,monde,t.x,11+j*4,t.z-4.04);
  }
  // La Tour immuable : visible, mais pas un nouvel étage jouable.
  const tx=25,tz=-147;
  boite(10,66,10,p.ombre,monde,tx,41,tz);
  boite(5,78,5,p.pierre,monde,tx,42,tz);
  for(let i=0;i<4;i++){
    boite(13,1.2,13,p.mur,monde,tx,21+i*15,tz);
    const anneau=mesh(new THREE.TorusGeometry(9.1,.54,6,32),p.dore,monde,tx,22+i*15,tz);
    anneau.rotation.x=.24+i*.13;
  }
  const sommet=mesh(new THREE.ConeGeometry(5,17,6),p.ombre,monde,tx,91,tz);
  sommet.rotation.y=.33;
  const rayon=mesh(new THREE.CylinderGeometry(.38,.7,24,8),bleuTour,monde,tx,107,tz);
  rayon.material=bleuTour;
  // Deux cascades traversent les escarpements sous les remparts.
  for(const [x,z] of [[-33,-76],[58,-80]]){
    const chute=mesh(new THREE.PlaneGeometry(4.2,22),lumiereCascade,monde,x,5,z);
    chute.rotation.y=.08;
    mesh(new THREE.SphereGeometry(3,8,5),p.lointain,monde,x,-7,z);
  }
  // Rivière et pont de pierre vus depuis la clairière.
  const eau=mesh(new THREE.PlaneGeometry(8,55),
    new THREE.MeshBasicMaterial({color:0x527f8e,transparent:true,opacity:.82,side:THREE.DoubleSide}),
    monde,17,.016,-51);
  eau.rotation.x=-Math.PI/2;
  for(let i=0;i<7;i++)boite(5.1,.48,2.3,p.pierre,monde,15.5,.5,-27-i*3.2);
  for(const x of [11.9,19.1])for(let i=0;i<5;i++)
    boite(.65,1.3,.65,p.mur,monde,x,1.2,-29-i*5);
  // Éléments proches de la caméra, à l'écart du couloir de jeu.
  for(let i=0;i<45;i++){
    const x=Math.sin(i*19.7)*21,z=Math.cos(i*7.1)*17;
    if(Math.abs(x)<4.4&&z>-16)continue;
    const r=.22+(i%5)*.09;
    const pierre=mesh(new THREE.IcosahedronGeometry(1,0),i%3?p.ombre:p.pierre,monde,x,r*.35,z);
    pierre.scale.set(r*1.9,r*.8,r*1.5);
  }
  for(let i=0;i<100;i++){
    const x=Math.sin(i*42.18)*20,z=Math.cos(i*21.6)*17;
    if(Math.abs(x)<2.5&&z>-14&&z<12)continue;
    const fleur=mesh(new THREE.ConeGeometry(.045,.2,3),i%5?p.herbe:p.dore,monde,x,.12,z);
    fleur.rotation.z=Math.sin(i)*.22;
  }
  // L'entrée du portail reste dégagée et les interactions sont inchangées.
  for(let i=0;i<16;i++){
    const z=7-i*1.12;
    const x=Math.sin(i*2.3)*.36;
    const dalle=boite(2.4+.3*(i%3),.10,.68,p.chemin,monde,x,-.004,z);
    dalle.rotation.y=Math.sin(i*4.6)*.08;
  }
  for(const x of [-5,5]){
    boite(.37,2.6,.38,p.pierre,monde,x,1.3,-1.0);
    mesh(new THREE.OctahedronGeometry(.32,0),p.dore,monde,x,2.8,-1.0);
  }
}

function genererForet() {
  region = "foret";
  effacerMonde();
  scene.background.setHex(0x8190a1);
  scene.fog.color.setHex(0x89919a);
  scene.fog.near=34;
  scene.fog.far=250;
  ciel.visible=true;
  decorSol(0x42634c);
  creerPanorama();
  for (let i = 0; i < 53; i++) {
    const x = Math.sin(i * 19.3) * 23;
    const z = Math.cos(i * 13.7) * 24;
    if (Math.abs(x) < 3.5 && z > -16 && z < 12) continue;
    arbre(x, z, .65 + (i % 7) * .09, i);
  }
  for (let i = 0; i < 12; i++) {
    const x = Math.sin(i * 9.8) * 17;
    const z = Math.cos(i * 7.3) * 17;
    if (Math.abs(x) < 3.5 && z > -15) continue;
    mesh(new THREE.DodecahedronGeometry(.4 + .11 * (i % 3)), materiaux.rocher, monde, x, .26, z);
  }
  portail = creerPortail(0, -11);
  heros.position.set(0, 0, 6);
  heros.rotation.y = 0;
  message("La forêt. Approche du portail violet puis touche ENTRER.");
}

function creerOmbre(x, z) {
  const groupe = new THREE.Group();
  groupe.position.set(x, 0, z);
  monde.add(groupe);
  mesh(new THREE.ConeGeometry(.62, 1.8, 7), materiaux.ombre, groupe, 0, .92, 0);
  mesh(new THREE.SphereGeometry(.42, 9, 8), materiaux.ombre, groupe, 0, 1.8, 0);
  mesh(new THREE.SphereGeometry(.09, 8, 8), materiaux.yeux, groupe, -.16, 1.87, -.36);
  mesh(new THREE.SphereGeometry(.09, 8, 8), materiaux.yeux, groupe, .16, 1.87, -.36);
  const ennemi = { groupe, vie: 52, vieMax: 52, attaque: 1.2, vitesse: 1.35, puissance: "griffeOmbre" };
  ennemis.push(ennemi);
}

function genererDonjon() {
  region = "donjon";
  mortsDonjon = 0;
  effacerMonde();
  scene.background.setHex(0x171326);
  scene.fog.color.setHex(0x171326);
  scene.fog.near=15;
  scene.fog.far=68;
  ciel.visible=false;
  decorSol(0x242637);
  for (let i = 0; i < 14; i++) {
    const x = i % 2 ? -13 : 13;
    const z = -16 + Math.floor(i / 2) * 5;
    boite(1.4, 3.6, 1.4, materiaux.pierre, monde, x, 1.8, z);
    mesh(new THREE.DodecahedronGeometry(.37), materiaux.cristal, monde, x, 3.8, z);
  }
  portail = creerPortail(0, 14, false);
  heros.position.set(0, 0, 9);
  heros.rotation.y = 0;
  creerOmbre(-5, -4);
  creerOmbre(4, -7);
  creerOmbre(0, -12);
  message("Donjon E — Épreuve : vaincre 3 Ombres pour ouvrir la sortie.", 5);
}

function interagir() {
  if (panneauOuvert) return;
  if (region === "foret" && distance(heros.position, { x: 0, z: -11 }) < 4.2) {
    genererDonjon();
  } else if (region === "donjon" && mortsDonjon >= 3 &&
             distance(heros.position, { x: 0, z: 14 }) < 4.2) {
    const recompense = terminerDonjon(etat);
    genererForet();
    message(recompense, 7);
  } else {
    message(region === "donjon" ? "Il faut vaincre les trois Ombres avant de sortir." :
      "Approche du portail dans la clairière.");
  }
}

function viserCible(distanceMax) {
  let cible = null;
  let meilleure = distanceMax;
  for (const ennemi of ennemis) {
    const d = distance(heros.position, ennemi.groupe.position);
    if (d < meilleure) { cible = ennemi; meilleure = d; }
  }
  if (cible) {
    const dx = cible.groupe.position.x - heros.position.x;
    const dz = cible.groupe.position.z - heros.position.z;
    heros.rotation.y = Math.atan2(-dx, -dz);
  }
  return cible;
}

function degatsEndurance() {
  return .5 + .5 * etat.endurance / 100;
}

function frapper(special = false) {
  if (panneauOuvert || region !== "donjon") return;
  if (special && temps < specialDisponible) return;
  if (!special && temps < actionDisponible) return;
  if (special && selection === "pasVif") {
    specialDisponible = temps + 1.3;
    esquiver();
    progresserMaitrise(etat, "pasVif", 12);
    message("Pas vif : esquive améliorée !", 1.2);
    return;
  }
  if (special && selection === "voileProtecteur") {
    if (etat.magie < 22) { message("Énergie magique insuffisante."); return; }
    etat.magie -= 22;
    const rangVoile = etat.competences.voileProtecteur.rang + (etat.alerte ? 1 : 0);
    invulnerabilite = Math.max(invulnerabilite, 1 + .2 * rangVoile);
    specialDisponible = temps + 5;
    progresserMaitrise(etat, "voileProtecteur", 18);
    message("Voile protecteur activé : barrière temporaire.", 2);
    return;
  }
  if (special && selection === "analyse") {
    const cibleAnalyse = viserCible(13);
    specialDisponible = temps + 1.6;
    if (cibleAnalyse) {
      progresserMaitrise(etat, "analyse", 15);
      message("Analyse : Ombre · " + Math.ceil(cibleAnalyse.vie) + "/" +
        cibleAnalyse.vieMax + " PV · attaque : Griffe d'ombre.", 3.5);
    } else {
      message("Analyse : aucune créature à portée.", 1.5);
    }
    return;
  }
  const cout = special ? 24 : 9;
  const rang = etat.competences[selection]?.rang ?? 0;
  const rangAlerte = rang + (etat.alerte ? 1 : 0);
  const base = special ? (selection === "griffeOmbre" ? 37 : 30) : 18;
  const degats = Math.round((base + rangAlerte * 4 + etat.statistiques.force * .8) * degatsEndurance());
  etat.endurance = Math.max(0, etat.endurance - cout);
  dernierCoup = temps;
  animationAttaque = .22;
  actionDisponible = temps + (special ? .55 : .32);
  if (special) specialDisponible = temps + 1.9;
  const cible = viserCible(special ? 3.6 : 2.8);
  if (cible) {
    cible.vie -= degats;
    cible.groupe.position.x -= Math.sin(heros.rotation.y) * .33;
    cible.groupe.position.z -= Math.cos(heros.rotation.y) * .33;
    if (special) progresserMaitrise(etat, selection, 24);
    else progresserMaitrise(etat, "frappeConcentree", 7);
    message("-" + degats + " PV" + (special ? " · " + COMPETENCES[selection].nom : ""), 1.1);
    if (cible.vie <= 0) {
      monde.remove(cible.groupe);
      ennemis = ennemis.filter(e => e !== cible);
      mortsDonjon++;
      const texte = vaincreEnnemi(etat);
      if (texte) message(texte, 5);
      if (mortsDonjon === 3) {
        portail.children[1].material.opacity = .7;
        portail.children[1].material.color.setHex(0x7955fc);
        message("Épreuve accomplie ! Retourne au portail pour récupérer un pouvoir.", 5);
      }
    }
  } else if (special) {
    message("Aucune cible à portée.", 1.2);
  }
}

function esquiver() {
  if (panneauOuvert || roulade > 0) return;
  roulade = .22;
  invulnerabilite = .28;
  if (aCompetence(etat, "pasVif")) progresserMaitrise(etat, "pasVif", 4);
}

function mourir() {
  etat = retourTemporel(etat);
  selection = "frappeConcentree";
  genererForet();
  message("ANOMALIE — Retour temporel : RUN " + etat.run +
    ". Pouvoirs à récupérer par des épreuves.", 8);
}

const touches = { avant: false, arriere: false, gauche: false, droite: false };
const joystick = { x: 0, y: 0 };
let pointeJoystick = null;
const pad = document.querySelector("#pad");
const stick = document.querySelector("#stick");
function bougerJoystick(event) {
  const rect = pad.getBoundingClientRect();
  const x = event.clientX - (rect.left + rect.width / 2);
  const y = event.clientY - (rect.top + rect.height / 2);
  const d = Math.max(1, Math.hypot(x, y));
  const longueur = Math.min(d, rect.width * .34);
  joystick.x = x / d * Math.min(1, d / (rect.width * .34));
  joystick.y = -y / d * Math.min(1, d / (rect.width * .34));
  stick.style.transform = "translate(" + (x / d * longueur) + "px," +
    (y / d * longueur) + "px)";
}
pad.addEventListener("pointerdown", e => {
  e.preventDefault();
  pointeJoystick = e.pointerId;
  pad.setPointerCapture(e.pointerId);
  bougerJoystick(e);
});
pad.addEventListener("pointermove", e => {
  if (e.pointerId === pointeJoystick) bougerJoystick(e);
});
function relacherJoystick(e) {
  if (e.pointerId !== pointeJoystick) return;
  pointeJoystick = null;
  joystick.x = 0; joystick.y = 0;
  stick.style.transform = "translate(0,0)";
}
pad.addEventListener("pointerup", relacherJoystick);
pad.addEventListener("pointercancel", relacherJoystick);
pad.addEventListener("lostpointercapture", relacherJoystick);

let cameraPointer = null, ancienX = 0;
canvas.addEventListener("pointerdown", e => {
  if (e.clientX < window.innerWidth * .32) return;
  cameraPointer = e.pointerId;
  ancienX = e.clientX;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", e => {
  if (e.pointerId !== cameraPointer) return;
  cameraAngle -= (e.clientX - ancienX) * .007;
  ancienX = e.clientX;
});
const relacherCamera = e => { if (e.pointerId === cameraPointer) cameraPointer = null; };
canvas.addEventListener("pointerup", relacherCamera);
canvas.addEventListener("pointercancel", relacherCamera);

const assoc = {
  KeyW: "avant", ArrowUp: "avant", KeyS: "arriere", ArrowDown: "arriere",
  KeyA: "gauche", ArrowLeft: "gauche", KeyD: "droite", ArrowRight: "droite"
};
window.addEventListener("keydown", e => {
  if (assoc[e.code]) { touches[assoc[e.code]] = true; e.preventDefault(); }
  if (e.repeat) return;
  if (e.code === "KeyJ") frapper();
  if (e.code === "KeyK") frapper(true);
  if (e.code === "Space") { e.preventDefault(); esquiver(); }
  if (e.code === "KeyE") interagir();
  if (e.code === "Tab") { e.preventDefault(); afficherStatut(!panneauOuvert); }
});
window.addEventListener("keyup", e => {
  if (assoc[e.code]) touches[assoc[e.code]] = false;
});

document.querySelector("#attaque").addEventListener("pointerdown", e => { e.preventDefault(); frapper(); });
document.querySelector("#pouvoir").addEventListener("pointerdown", e => { e.preventDefault(); frapper(true); });
document.querySelector("#esquive").addEventListener("pointerdown", e => { e.preventDefault(); esquiver(); });
document.querySelector("#entrer").addEventListener("pointerdown", e => { e.preventDefault(); interagir(); });
document.querySelector("#statutBouton").addEventListener("click", () => afficherStatut(!panneauOuvert));
document.querySelector("#fermer").addEventListener("click", () => afficherStatut(false));

function afficherStatut(ouvert) {
  panneauOuvert = ouvert;
  document.querySelector("#panneau").hidden = !ouvert;
  if (!ouvert) return;
  const liste = document.querySelector("#listeStats");
  liste.replaceChildren();
  for (const [id, nom] of STATS) {
    const div = document.createElement("div");
    div.className = "ligne";
    const label = document.createElement("span");
    label.textContent = nom;
    const valeur = document.createElement("b");
    valeur.textContent = String(etat.statistiques[id]);
    div.append(label, valeur);
    liste.append(div);
  }
  const capacites = document.querySelector("#listePouvoirs");
  capacites.replaceChildren();
  for (const [id, entree] of Object.entries(etat.competences)) {
    const bouton = document.createElement("button");
    const selectionnable = COMPETENCES[id]?.type === "active";
    bouton.className = "competence" + (id === selection ? " choisi" : "");
    bouton.textContent = COMPETENCES[id].nom + " — " + obtenirRang(etat, id) +
      " · maîtrise " + entree.maitrise + "/100";
    if (selectionnable) {
      bouton.addEventListener("click", () => {
        selection = id;
        afficherStatut(true);
      });
    } else {
      bouton.disabled = true;
    }
    capacites.append(bouton);
  }
  document.querySelector("#identite").textContent =
    "RUN " + etat.run + " · " + etat.age + " ans · Niveau " + etat.niveau;
  document.querySelector("#regle").textContent =
    etat.alerte ? "ALERTE : toutes les compétences +1 rang." :
      "En cas d'alerte : toutes les compétences gagnent +1 rang.";
}

function miseAJourInterface() {
  document.querySelector("#vie").style.width = (100 * etat.vie / etat.vieMax) + "%";
  document.querySelector("#endurance").style.width = etat.endurance + "%";
  document.querySelector("#santeTexte").textContent = Math.ceil(etat.vie) + "/" + etat.vieMax;
  document.querySelector("#niveau").textContent = "Niv. " + etat.niveau;
  document.querySelector("#run").textContent = "RUN " + etat.run + " · " + etat.age + " ans";
  document.querySelector("#zone").textContent = region === "foret" ? "Forêt des premiers pas" : "Donjon E";
  document.querySelector("#rang").textContent = obtenirRang(etat, selection);
  document.querySelector("#nomPouvoir").textContent = COMPETENCES[selection].nom;
  document.querySelector("#alerte").hidden = !etat.alerte;
  document.querySelector("#objectif").textContent = region === "donjon" ?
    "Épreuve : Ombres " + mortsDonjon + "/3 — " +
      (mortsDonjon >= 3 ? "sortie ouverte" : "vaincre les ennemis") :
    "Rejoindre le portail · Donjons terminés : " + etat.donjons +
      " · Ombres vaincues : " + etat.victoires;
  const pres = portail && distance(heros.position,
    region === "foret" ? { x: 0, z: -11 } : { x: 0, z: 14 }) < 4.2;
  document.querySelector("#entrer").hidden = !pres || (region === "donjon" && mortsDonjon < 3);
  if (panneauOuvert) afficherStatut(true);
}

function actualiser(dt) {
  if (panneauOuvert) return;
  roulade = Math.max(0, roulade - dt);
  invulnerabilite = Math.max(0, invulnerabilite - dt);
  animationAttaque = Math.max(0, animationAttaque - dt);
  const x = joystick.x + (touches.droite ? 1 : 0) - (touches.gauche ? 1 : 0);
  const y = joystick.y + (touches.avant ? 1 : 0) - (touches.arriere ? 1 : 0);
  const l = Math.max(1, Math.hypot(x, y));
  const dx = (x * Math.cos(cameraAngle) - y * Math.sin(cameraAngle)) / l;
  const dz = (-x * Math.sin(cameraAngle) - y * Math.cos(cameraAngle)) / l;
  const vitesse = roulade ? 13 : 5;
  heros.position.x = limite(heros.position.x + dx * vitesse * dt, -16, 16);
  heros.position.z = limite(heros.position.z + dz * vitesse * dt, -18, 19);
  if (Math.hypot(dx, dz) > .05) {
    heros.rotation.y = Math.atan2(-dx, -dz);
  }
  lame.rotation.z = animationAttaque ? Math.sin(animationAttaque * 23) * 1.3 : 0;

  // L'endurance réduit les dégâts, jamais la vitesse ni la disponibilité des attaques.
  if (temps - dernierCoup >= 1.5) {
    const bonus = aCompetence(etat, "souffleStable") ? 1.5 : 1;
    etat.endurance = Math.min(100, etat.endurance + dt * 10 * bonus);
  }
  etat.magie = Math.min(100, etat.magie + dt * 5);
  if (region === "donjon") {
    for (const ennemi of ennemis) {
      const d = distance(heros.position, ennemi.groupe.position);
      if (d < 12 && d > 1.6) {
        const vx = (heros.position.x - ennemi.groupe.position.x) / d;
        const vz = (heros.position.z - ennemi.groupe.position.z) / d;
        ennemi.groupe.position.x += vx * ennemi.vitesse * dt;
        ennemi.groupe.position.z += vz * ennemi.vitesse * dt;
        ennemi.groupe.rotation.y = Math.atan2(-vx, -vz);
      }
      ennemi.attaque -= dt;
      if (d < 2 && ennemi.attaque <= 0) {
        ennemi.attaque = 1.8;
        if (!invulnerabilite) {
          etat.vie = Math.max(0, etat.vie - 11);
          message("Griffe d'ombre : -11 PV", 1.15);
        }
      }
      ennemi.groupe.position.y = Math.sin(temps * 3 + ennemi.groupe.position.x) * .1;
    }
    etat.alerte = ennemis.some(e => distance(heros.position, e.groupe.position) < 10);
  } else {
    etat.alerte = false;
  }
  if (etat.vie <= 0) mourir();
}

function afficher(dt) {
  const hauteur = 3.6;
  const recul = 8.5;
  const cible = new THREE.Vector3(
    heros.position.x + Math.sin(cameraAngle) * recul,
    hauteur + 2.5,
    heros.position.z + Math.cos(cameraAngle) * recul
  );
  camera.position.lerp(cible, 1 - Math.exp(-7 * dt));
  camera.lookAt(heros.position.x, 1.3, heros.position.z);
  ciel.position.copy(camera.position);
  if (portail) portail.children[1].rotation.z += dt * .16;
  renderer.render(scene, camera);
}

function boucle() {
  requestAnimationFrame(boucle);
  const dt = Math.min(horloge.getDelta(), .045);
  temps += dt;
  actualiser(dt);
  afficher(dt);
  if (temps > messageEffacement) document.querySelector("#notification").classList.remove("visible");
  if (temps - derniereInterface > .13) {
    derniereInterface = temps;
    miseAJourInterface();
  }
}
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
genererForet();
miseAJourInterface();
boucle();
