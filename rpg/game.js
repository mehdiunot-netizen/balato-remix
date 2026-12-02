import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js";
import { createVisualWorld } from "./visuals.js";
import { createCityWorld } from "./city.js";
import { createStorySystem } from "./story.js";
import {
  HEURE_DEPART, normaliserHeure, avancerHeure, lumiereDuJour, phaseDuJour, afficherHeure
} from "./atmosphere.js";
import {
  STATS, COMPETENCES, creerEtat, aCompetence, obtenirRang,
  progresserMaitrise, vaincreEnnemi, terminerDonjon, retourTemporel, attribuerPointStat
} from "./systems.js";

const canvas = document.querySelector("#scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.07;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101c29);
scene.fog = new THREE.FogExp2(0x102730, .028);
const lumiereCiel = new THREE.HemisphereLight(0xa6c8c0,0x0c1a14,1.75);
scene.add(lumiereCiel);
const soleil = new THREE.DirectionalLight(0xf9d9a8, 2.45);
soleil.position.set(-7, 15, -12);
scene.add(soleil);

// Focale et recul fixes : aucun zoom utilisateur, même aux transitions.
const camera = new THREE.PerspectiveCamera(61, 1, .1, 380);
const CAMERA_RECUL = 6.8;
const CAMERA_HAUTEUR = 5.05;
function recadrerCamera() {
  camera.position.set(
    heros.position.x+Math.sin(cameraAngle)*CAMERA_RECUL,
    heros.position.y+CAMERA_HAUTEUR,
    heros.position.z+Math.cos(cameraAngle)*CAMERA_RECUL
  );
  camera.lookAt(heros.position.x,heros.position.y+1.46,heros.position.z);
}
const horloge = new THREE.Clock();
const monde = new THREE.Group();
scene.add(monde);
const visuals = createVisualWorld(THREE, scene);
const city = createCityWorld(THREE, scene);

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
  return objet;
};
const boite = (w, h, d, material, parent, x, y, z) =>
  mesh(new THREE.BoxGeometry(w, h, d), material, parent, x, y, z);
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const limite = (n, min, max) => Math.min(max, Math.max(min, n));

let etat = creerEtat();
let region = "ville";
let origineDonjon = "ville";
let portailRetour = null;
let dernierQuartier = "";
let carteMondeOuverte=false;
// Mission urbaine légère, intégrée au décor : pas de menu web supplémentaire.
let missionGuilde = 0;
const SAVE_KEY = "rpg-cite-v9";

const CATALOGUE_ARMES=[
  {id:"baton",nom:"Bâton d'entraînement",prix:6,force:2,bonus:3},
  {id:"dague",nom:"Dague de fer",prix:13,force:3,bonus:6},
  {id:"epee",nom:"Épée de voyageur",prix:32,force:6,bonus:12},
  {id:"espadon",nom:"Espadon de Chasseur",prix:76,force:12,bonus:23}
];
function etatCommerceInitial(){return {coupDeMain:false,armes:[],armeEquipee:null};}
let commerce=etatCommerceInitial();
function restaurerCommerce(sauvegarde){
  const valides=CATALOGUE_ARMES.map(x=>x.id);
  const armes=Array.isArray(sauvegarde?.armes)?
    [...new Set(sauvegarde.armes.filter(id=>valides.includes(id)))]:[];
  const armeEquipee=armes.includes(sauvegarde?.armeEquipee)?sauvegarde.armeEquipee:null;
  commerce={coupDeMain:!!sauvegarde?.coupDeMain,armes,armeEquipee};
  actualiserArmeVisuelle();
}
function equipementActuel(){
  return CATALOGUE_ARMES.find(x=>x.id===commerce.armeEquipee)||null;
}
function actualiserArmeVisuelle(){
  if(typeof visuelsArme==="undefined")return;
  const arme=equipementActuel(), baton=arme?.id==="baton";
  for(const visuel of visuelsArme)visuel.visible=!!arme;
  if(arme){
    visuelsArme[1].visible=!baton;
    visuelsArme[2].visible=!baton;
    visuelsArme[3].visible=!baton;
  }
}
function ouvrirBoutique(){
  const force=Math.max(0,etat.statistiques.force||0);
  const options=[];
  if(!commerce.coupDeMain){
    options.push({label:"Aider le marchand à ranger ses caisses (+8 pièces)",action:()=>{
      commerce.coupDeMain=true;
      etat.or+=8;
      sauvegarderProgression();
      ouvrirBoutique();
    }});
  }
  for(const arme of CATALOGUE_ARMES){
    const possede=commerce.armes.includes(arme.id);
    const equipee=commerce.armeEquipee===arme.id;
    if(!possede){
      options.push({label:"Acheter "+arme.nom+" · "+arme.prix+" pièces · Force "+arme.force,action:()=>{
        if(etat.or<arme.prix){
          message("Il te manque "+(arme.prix-etat.or)+" pièces.",4);
        }else{
          etat.or-=arme.prix;
          commerce.armes.push(arme.id);
          if(force>=arme.force)commerce.armeEquipee=arme.id;
          actualiserArmeVisuelle();
          sauvegarderProgression();
          message(force>=arme.force?arme.nom+" équipée.":arme.nom+" achetée, mais tu manques de force pour la porter.",5);
        }
        ouvrirBoutique();
      }});
    }else{
      if(!equipee){
        options.push({label:force>=arme.force?"Équiper "+arme.nom:
          arme.nom+" · Force "+arme.force+" nécessaire",action:()=>{
          if(force>=arme.force){
            commerce.armeEquipee=arme.id;
            actualiserArmeVisuelle();
            sauvegarderProgression();
          }else message("Tu dois atteindre "+arme.force+" en Force.",4);
          ouvrirBoutique();
        }});
      }
      options.push({label:"Vendre "+arme.nom+" · "+Math.floor(arme.prix*.6)+" pièces",action:()=>{
        etat.or+=Math.floor(arme.prix*.6);
        commerce.armes=commerce.armes.filter(id=>id!==arme.id);
        if(commerce.armeEquipee===arme.id)commerce.armeEquipee=null;
        actualiserArmeVisuelle();
        sauvegarderProgression();
        ouvrirBoutique();
      }});
    }
  }
  if(commerce.armeEquipee){
    options.push({label:"Ranger l'arme équipée",action:()=>{
      commerce.armeEquipee=null;
      actualiserArmeVisuelle();
      sauvegarderProgression();
      ouvrirBoutique();
    }});
  }
  options.push({label:"Quitter le marché",action:()=>{}});
  story.show("MARCHÉ DES AVENTURIERS","MARCHAND D'ARMES",
    "Pièces : "+etat.or+" · Force : "+force+
    " · Arme équipée : "+(equipementActuel()?.nom||"aucune")+
    "\nTout le monde peut acheter, même un enfant. La force requise détermine seulement si tu peux manier l'arme. Une arme équipée est perdue à la mort.",
    options);
}

let heureMonde=HEURE_DEPART;
let dernierePhase="";
let dernierSauvegarde = 0;
let ennemis = [];
let figuresElfiques = null;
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
const story=createStorySystem({
  onChange:()=>sauvegarderProgression(),
  onGrandir:()=>{
    etat.age=20;
    tailleAge();
    sauvegarderProgression();
  },
  onFirstDeath:()=>{
    // First fatal encounter is fixed by the story; subsequent deaths
    // use exactly the same core temporal-return mechanic.
    const perdue=equipementActuel();
    if(perdue)commerce.armes=commerce.armes.filter(id=>id!==perdue.id);
    commerce.armeEquipee=null;
    commerce.coupDeMain=false;
    actualiserArmeVisuelle();
    etat=retourTemporel(etat);
    if(perdue)etat.historique.push("Arme perdue à la mort : "+perdue.nom);
    genererVille();
    sauvegarderProgression();
  }
});

// Voyageur : silhouette d'apprenti, cape de tissu et équipement de cuir, matériaux doux.
const heros = new THREE.Group();
const tunique = mat(0x2d5a6e), tuniqueClair = mat(0x477d8a),
  bronze = mat(0xc5a171), acier = mat(0xb7d8df), ombreVisage = mat(0x4d3025),
  cuir = mat(0x293345), bottes = mat(0x171c26), cheveux = mat(0x222029),
  capeTissu = mat(0x243b59);
mesh(new THREE.CylinderGeometry(.31, .48, 1.1, 12), tunique, heros, 0, 1.28, 0);
mesh(new THREE.SphereGeometry(.48, 12, 8), tuniqueClair, heros, 0, 1.69, 0).scale.set(1,.38,.84);
mesh(new THREE.CylinderGeometry(.42,.43,.12,12), cuir, heros, 0,.91,0);
for(let i=-1;i<=1;i+=2){
  mesh(new THREE.CylinderGeometry(.14,.16,.78,9), tunique, heros, i*.25,.45,0);
  mesh(new THREE.CylinderGeometry(.19,.21,.4,9), bottes, heros,i*.25,.22,-.015);
  mesh(new THREE.SphereGeometry(.20,10,8), bronze, heros,i*.43,1.67,0).scale.set(1,.7,.9);
}
mesh(new THREE.CylinderGeometry(.17,.18,.23,10), materiaux.peau, heros,0,1.83,0);
mesh(new THREE.SphereGeometry(.32,18,14), materiaux.peau, heros,0,2.13,-.035);
mesh(new THREE.SphereGeometry(.34,16,12), cheveux, heros,0,2.34,.075).scale.set(1,.45,1.05);
for(const [x,z] of [[-.12,-.295],[.12,-.295]]){
  mesh(new THREE.SphereGeometry(.026,8,7), ombreVisage, heros, x,2.16,z);
}
const nez=mesh(new THREE.ConeGeometry(.055,.16,8),materiaux.peau,heros,0,2.085,-.33);nez.rotation.x=Math.PI/2;
const brasGauche=mesh(new THREE.CylinderGeometry(.125,.14,.82,10),tunique,heros,-.52,1.31,0);
brasGauche.rotation.z=-.12;
const brasDroit=mesh(new THREE.CylinderGeometry(.125,.14,.82,10),tunique,heros,.52,1.31,0);
brasDroit.rotation.z=.12;
mesh(new THREE.SphereGeometry(.13,10,8),cuir,heros,-.56,.86,0);
mesh(new THREE.SphereGeometry(.13,10,8),cuir,heros,.56,.86,0);
const capeForme=new THREE.Shape();
capeForme.moveTo(-.39,0);capeForme.lineTo(.39,0);capeForme.lineTo(.62,-1.45);
capeForme.quadraticCurveTo(0,-1.64,-.63,-1.44);capeForme.closePath();
const cape=mesh(new THREE.ShapeGeometry(capeForme), new THREE.MeshStandardMaterial({
 color:0x274466,side:THREE.DoubleSide,roughness:.93
}),heros,0,1.72,.34);
cape.rotation.x=-.07;
const poigneeArme=mesh(new THREE.CylinderGeometry(.055,.068,.8,8),cuir,heros,.73,.77,-.32);
const lame=mesh(new THREE.BoxGeometry(.095,1.06,.045),acier,heros,.76,1.36,-.37);
const pointe=mesh(new THREE.ConeGeometry(.14,.27,4),acier,heros,.76,1.97,-.37);
pointe.rotation.y=Math.PI/4;
const garde=mesh(new THREE.BoxGeometry(.42,.08,.14),bronze,heros,.76,.9,-.37);
const visuelsArme=[poigneeArme,lame,pointe,garde];
actualiserArmeVisuelle();
// Soft contact shadow anchors the character in the terrain without costly
// realtime shadow maps; the shadow remains on the ground during jumps.
const ombreImage=document.createElement("canvas");
ombreImage.width=ombreImage.height=64;
const contexteOmbre=ombreImage.getContext("2d");
const degradeOmbre=contexteOmbre.createRadialGradient(32,32,1,32,32,31);
degradeOmbre.addColorStop(0,"rgba(4,8,13,.75)");
degradeOmbre.addColorStop(.4,"rgba(4,8,13,.42)");
degradeOmbre.addColorStop(1,"rgba(4,8,13,0)");
contexteOmbre.fillStyle=degradeOmbre;
contexteOmbre.fillRect(0,0,64,64);
const textureOmbre=new THREE.CanvasTexture(ombreImage);
const materiauOmbre=new THREE.MeshBasicMaterial({
  map:textureOmbre,transparent:true,opacity:.58,
  depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1
});
const ombreSol=mesh(new THREE.PlaneGeometry(1.7,1.7),
  materiauOmbre.clone(),heros,0,.035,0);
ombreSol.rotation.x=-Math.PI/2;
const coeurPorte=mesh(new THREE.IcosahedronGeometry(.2,1),
  new THREE.MeshStandardMaterial({color:0xb8dbb0,emissive:0x5ddda5,emissiveIntensity:1.6,
    metalness:.16,roughness:.22}),heros,.73,1.0,-.26);
coeurPorte.visible=false;
scene.add(heros);

// Les géométries primitives ci-dessus servent uniquement de secours si les modèles libres ne chargent pas.
let modeleChevalier=null, modeleSquelette=null, copierRig=null;
let animationHero=null, actionsHero={}, actionHeroActive=null, tempsCourse=0;
function preparerAnimation(objet,animations,estHero){
  if(!animations?.length)return null;
  const mixer=new THREE.AnimationMixer(objet);
  const chercher=(expressions)=>animations.find(c=>expressions.some(re=>re.test(c.name)));
  const idle=chercher([/idle/i,/breathing/i,/stand/i])||animations[0];
  const walk=chercher([/walk/i,/run/i,/jog/i])||idle;
  const attack=chercher([/attack/i,/slash/i,/strike/i,/melee/i]);
  const actions={idle:mixer.clipAction(idle),walk:mixer.clipAction(walk),attack:attack?mixer.clipAction(attack):null};
  if(actions.attack){actions.attack.setLoop(THREE.LoopOnce,1);actions.attack.clampWhenFinished=true;}
  actions.idle.play();
  if(estHero){animationHero=mixer;actionsHero=actions;actionHeroActive=actions.idle;}
  return {mixer,actions,current:actions.idle};
}
function changerAction(next){
  if(!next||!actionHeroActive||next===actionHeroActive)return;
  next.reset().play();
  next.crossFadeFrom(actionHeroActive,.2,false);
  actionHeroActive=next;
}
function installerModele(parent,asset,taille,estHero=false){
  if(!asset||!copierRig||parent.userData.modeleInstalle)return null;
  const objet=copierRig(asset.scene);
  objet.traverse(o=>{
    if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}
    if(o.geometry)o.userData.geometryPartagee=true;
  });
  const boite=new THREE.Box3().setFromObject(objet);
  const hauteur=Math.max(.2,boite.max.y-boite.min.y);
  objet.scale.multiplyScalar(taille/hauteur);
  const mesure=new THREE.Box3().setFromObject(objet);
  objet.position.x-= (mesure.min.x+mesure.max.x)*.5;
  objet.position.y-= mesure.min.y;
  objet.position.z-= (mesure.min.z+mesure.max.z)*.5;
  objet.rotation.y=Math.PI;
  for(const ancien of [...parent.children]){
    if(ancien!==ombreSol && ancien!==coeurPorte)ancien.visible=false;
  }
  parent.add(objet);
  parent.userData.modeleInstalle=true;
  return preparerAnimation(objet,asset.animations,estHero);
}
function installerSquelette(ennemi){
  if(!modeleSquelette||!ennemi||ennemi.groupe.userData.modeleInstalle)return;
  ennemi.animation=installerModele(ennemi.groupe,modeleSquelette,2.4);
}
async function chargerModelesLibres(){
  // CC0 : KayKit Adventurers/Skeletons, source citée dans le README du projet.
  try{
    const [{GLTFLoader},{clone}]=await Promise.all([
      import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/utils/SkeletonUtils.js")
    ]);
    copierRig=clone;
    const chargeur=new GLTFLoader();
    function charger(filename){
      const chemins=[
        "https://cdn.jsdelivr.net/gh/euuuuuuan/hollowmere-public@main/public/models/char/"+filename,
        "https://raw.githubusercontent.com/euuuuuuan/hollowmere-public/main/public/models/char/"+filename
      ];
      const essayer=(index)=>new Promise((resolve,reject)=>{
        chargeur.load(chemins[index],resolve,undefined,err=>{
          if(index+1<chemins.length)essayer(index+1).then(resolve,reject);
          else reject(err);
        });
      });
      return essayer(0);
    }
    const results=await Promise.allSettled([charger("Skeleton_Minion.glb")]);
    // Aucun modèle de chevalier chargé automatiquement pour le héros.
    if(results[0].status==="fulfilled"){
      modeleSquelette=results[0].value;
      for(const ennemi of ennemis)installerSquelette(ennemi);
    }
    if(results.some(res=>res.status==="rejected")){
      console.warn("Certains modèles n'ont pas chargé : personnages simplifiés conservés.");
    }
  }catch(err){console.warn("Modèles GLB indisponibles : secours procédural",err);}
}

// Une animation de saut simple, sans vol.
let vitesseVerticale = 0;
let hauteurSaut = 0;
let mouvementCourse = 0;
function solActuel(){
  if(region==="ville")return city.elevationAt(heros.position.x,heros.position.z);
  if(region==="foret")return visuals.elevationAt(heros.position.x,heros.position.z);
  return 0;
}
function poserHerosAuSol(){
  vitesseVerticale=0;
  hauteurSaut=0;
  heros.position.y=solActuel();
}
function sauter() {
  if (panneauOuvert || story.isOpen() || hauteurSaut > .025) return;
  vitesseVerticale = 6.8;
  message("Saut", .6);
}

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
      if (element.geometry && !element.userData.geometryPartagee) element.geometry.dispose();
    });
  }
  ennemis = [];
  portail = null;
  portailRetour = null;
  figuresElfiques=null;
}

// Textures créées localement : aucun fichier payant ni asset tiers.
function textureSol(donjon=false) {
  const toile=document.createElement("canvas");
  toile.width=256; toile.height=256;
  const c=toile.getContext("2d");
  c.fillStyle=donjon?"#444856":"#314f41";
  c.fillRect(0,0,256,256);
  let seed=donjon?129:72;
  const alea=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<3200;i++){
    const x=alea()*256,y=alea()*256,r=1+alea()*5;
    c.fillStyle=donjon
      ? (alea()>.5?"rgba(150,160,169,.06)":"rgba(9,13,28,.12)")
      : (alea()>.47?"rgba(128,168,113,.08)":"rgba(4,28,18,.12)");
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  for(let i=0;i<(donjon?27:90);i++){
    const x=alea()*256,y=alea()*256;
    c.strokeStyle=donjon?"#53606c48":"#8ca48355";
    c.lineWidth=.5;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+alea()*7,y-alea()*6);c.stroke();
  }
  const texture=new THREE.CanvasTexture(toile);
  texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(13,13);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return texture;
}
function decorSol(couleur) {
  const donjon=region==="donjon";
  const matiere=new THREE.MeshStandardMaterial({
    color:donjon?0x8d8ca0:0xc2dcc9,
    roughness:1,map:textureSol(donjon)
  });
  const sol=mesh(new THREE.PlaneGeometry(90,90),matiere,monde);
  sol.rotation.x=-Math.PI/2;
  sol.position.y=-.06;
}
function creerPortail(x, z, actif = true) {
  const groupe = new THREE.Group();
  groupe.position.set(x, region==="ville"?city.elevationAt(x,z):0, z);
  monde.add(groupe);
  mesh(new THREE.TorusGeometry(1.7, .27, 8, 24), materiaux.pierre, groupe, 0, 2.2, 0);
  const surface = mesh(new THREE.CircleGeometry(1.48, 24), materiaux.portail, groupe, 0, 2.2, 0);
  surface.material = new THREE.MeshBasicMaterial({
    color: actif ? 0x7955fc : 0x4b5064,
    transparent: true, opacity: actif ? .67 : .21, side: THREE.DoubleSide
  });
  mesh(new THREE.TorusGeometry(1.5, .05, 6, 48), materiaux.cristal, groupe, 0, 2.2, 0);
  // Vortex animé : turbulence, anneaux et halo, sans image externe.
  const vortexMat=new THREE.ShaderMaterial({
    uniforms:{uTime:{value:0},uActive:{value:actif?1:0}},
    vertexShader:"varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:String.raw`precision mediump float;
    varying vec2 vUv; uniform float uTime; uniform float uActive;
    void main(){
      vec2 uv=vUv*2.0-1.0;
      float r=length(uv);
      float a=atan(uv.y,uv.x);
      float vortex=sin(a*8.0-r*19.0+uTime*2.0)*.5+.5;
      float eclat=sin(r*25.0+uTime*2.8-a*4.0)*.5+.5;
      float spirale=sin(a*3.0-r*9.0-uTime*1.6)*.5+.5;
      vec3 violet=vec3(.30,.13,.69), bleu=vec3(.10,.62,.97);
      vec3 couleur=mix(violet,bleu,.20+.60*vortex);
      couleur+=spirale*vec3(.11,.10,.26)+eclat*vec3(.07,.08,.19);
      float opacite=(1.0-smoothstep(.83,1.0,r))*(.60+.28*vortex)*(.4+.6*uActive);
      gl_FragColor=vec4(couleur,opacite);
    }`,
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    blending:THREE.AdditiveBlending
  });
  const vortex=mesh(new THREE.CircleGeometry(1.43,64),vortexMat,groupe,0,2.2,.018);
  groupe.userData.vortex=vortex;
  const halo=mesh(new THREE.TorusGeometry(1.55,.20,10,48),
    new THREE.MeshBasicMaterial({color:0x735ae9,transparent:true,opacity:.32,blending:THREE.AdditiveBlending}),
    groupe,0,2.2,-.08);
  groupe.userData.halo=halo;
  for(let i=0;i<8;i++){
    const a=i/8*Math.PI*2;
    mesh(new THREE.OctahedronGeometry(.11),materiaux.cristal,groupe,
      Math.cos(a)*1.69,2.2+Math.sin(a)*1.69,.06);
  }
  return groupe;
}

const feuillageClair=mat(0x39765d), feuillageMoyen=mat(0x215b4c),
  feuillageFonce=mat(0x143e37),mousse=mat(0x315e41);
function arbre(x,z,echelle){
  const g=new THREE.Group();
  g.position.set(x,0,z);g.scale.setScalar(echelle);monde.add(g);
  const orient=(x+z)*.11;
  g.rotation.y=orient;
  const tronc=mesh(new THREE.CylinderGeometry(.25,.37,4.0,9),materiaux.tronc,g,0,2,0);
  tronc.rotation.z=Math.sin(x*.71)*.05;
  for(let i=0;i<3;i++){
    const angle=i*Math.PI*2/3+.5;
    const branche=mesh(new THREE.CylinderGeometry(.07,.14,2.1,7),materiaux.tronc,g,
      Math.cos(angle)*.55,3.8,Math.sin(angle)*.55);
    branche.rotation.z=Math.cos(angle)*.53; branche.rotation.x=-Math.sin(angle)*.53;
  }
  const couronne=[
    [0,5.25,0,1.9,1.45,1.65],
    [-1.25,4.7,.1,1.36,1.1,1.26],
    [1.32,4.9,.15,1.35,1.15,1.28],
    [.15,5.0,-1.2,1.32,1.24,1.3],
    [0,6.26,.2,1.16,.85,1.15]
  ];
  couronne.forEach(([a,b,c,ex,ey,ez],i)=>{
    const boule=mesh(new THREE.IcosahedronGeometry(1,1),[feuillageFonce,feuillageMoyen,feuillageClair][(i+Math.abs(Math.floor(x)))%3],g,a,b,c);
    boule.scale.set(ex,ey,ez);
  });
  for(let i=0;i<3;i++){
    const a=i*2.1;
    const racine=mesh(new THREE.CylinderGeometry(.035,.12,.95,6),materiaux.tronc,g,
      Math.cos(a)*.3,.23,Math.sin(a)*.3);
    racine.rotation.z=Math.cos(a)*.83;racine.rotation.x=-Math.sin(a)*.83;
  }
}
// Dalles, herbes et ruines procédurales : formes 3D sans ressources externes.
function chemin(x0, z0, longueur) {
  const marche = mat(0x625f58);
  for (let i=0;i<longueur;i++) {
    const x = x0 + Math.sin(i*3.4)*.35;
    const z = z0-i*1.35;
    const dalle = boite(.6+(i%3)*.35,.08,.8,marche,monde,x,.02,z);
    dalle.rotation.y = Math.sin(i*1.8)*.16;
  }
}
function herbesMagiques() {
  const verts=[mat(0x4e8668),mat(0x38694f),mat(0x66866b)];
  const forme=new THREE.BufferGeometry();
  forme.setAttribute("position",new THREE.Float32BufferAttribute([
    -.1,0,0, .0,.55,0, .09,0,0,
    0,0,-.09,0,.42,0,0,0,.09
  ],3));
  forme.computeVertexNormals();
  for(let k=0;k<3;k++){
    const inst=new THREE.InstancedMesh(forme,new THREE.MeshStandardMaterial({
      color:[0x426b4c,0x557c56,0x618666][k],side:THREE.DoubleSide,roughness:1
    }),115);
    const dummy=new THREE.Object3D();
    for(let i=0;i<115;i++){
      const n=k*115+i, x=Math.sin(n*53.7)*26, z=Math.cos(n*31.2)*26;
      dummy.position.set(x,0,z);
      dummy.rotation.y=(n*.73)%6.28;
      dummy.scale.setScalar(.6+(n%7)*.14);
      dummy.updateMatrix();
      inst.setMatrixAt(i,dummy.matrix);
    }
    monde.add(inst);
  }
  // Étincelles magiques, discrètes et sans lumière dynamique.
  const positions=[];
  for(let i=0;i<65;i++)positions.push(
    Math.sin(i*17.73)*17,1.5+(i%11)*.4,Math.cos(i*24.11)*17);
  const geom=new THREE.BufferGeometry();
  geom.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  const particles=new THREE.Points(geom,new THREE.PointsMaterial({
    size:.11,color:0xbfe9b6,transparent:true,opacity:.66,depthWrite:false,
    blending:THREE.AdditiveBlending,sizeAttenuation:true
  }));
  monde.add(particles);
}
function ruine(x,z) {
  const g=new THREE.Group(); g.position.set(x,0,z); monde.add(g);
  boite(.85,2.4,.85,materiaux.pierre,g,-1.7,1.2,0);
  boite(.85,2.4,.85,materiaux.pierre,g,1.7,1.2,0);
  boite(4.2,.65,.85,materiaux.pierre,g,0,2.4,0);
  mesh(new THREE.OctahedronGeometry(.27),materiaux.cristal,g,0,3.2,0);
}
// One compact checkpoint in localStorage. No account or network request.
function sauvegarderProgression() {
  if(region==="donjon")return; // restart at the last safe outdoor checkpoint
  try{
    localStorage.setItem(SAVE_KEY,JSON.stringify({
      version:1,etat,region,missionGuilde,commerce,
      heureMonde,
      histoire:story.snapshot(),
      position:{x:heros.position.x,z:heros.position.z}
    }));
  }catch(err){console.warn("Sauvegarde locale indisponible",err);}
}
function restaurerProgression() {
  try{
    const texte=localStorage.getItem(SAVE_KEY);
    if(!texte)return false;
    const donnees=JSON.parse(texte);
    if(donnees.version!==1||!donnees.etat?.statistiques||!donnees.etat?.competences ||
        !["ville","foret"].includes(donnees.region))return false;
    etat=donnees.etat;
    heureMonde=normaliserHeure(donnees.heureMonde??HEURE_DEPART);
    dernierePhase=phaseDuJour(heureMonde);
    story.restore(donnees.histoire,etat.run);
    restaurerCommerce(donnees.commerce);
    if(!donnees.histoire?.enfance&&!story.donnees.prologueTermine&&etat.run===1)
      etat.age=10;
    missionGuilde=Math.max(0,Math.min(3,Number(donnees.missionGuilde)||0));
    const pos=donnees.position||{x:0,z:20};
    const x=Number.isFinite(pos.x)?pos.x:0;
    const z=Number.isFinite(pos.z)?pos.z:20;
    if(donnees.region==="foret"){
      genererForet();
      heros.position.x=limite(x,-870,870);
      heros.position.z=limite(z,-870,870);
      poserHerosAuSol();
    }else{
      const px=limite(x,-1790,1790),pz=limite(z,-1790,1790);
      genererVille(city.canMoveTo(px,pz)?{x:px,z:pz}:{x:0,z:20});
    }
    recadrerCamera();
    appliquerAmbiance();
    message("Partie retrouvée · RUN "+etat.run+" · "+etat.or+" pièces",4);
    if(!story.donnees.prologueTermine && etat.run===1)story.debutPremiereVie();
    return true;
  }catch(err){
    console.warn("Impossible de reprendre cette sauvegarde",err);
    return false;
  }
}
// Figures en jeu : personnages du royaume elfique distincts des habitants de ville.
// Des silhouettes procédurales sont conservées comme secours mobile (assets
// haute définition encore à créer). Chaque figure est interactive dans le monde.
function creerPersonnageElfique(nom,x,z,princesse=false,role="habitant"){
  const grp=new THREE.Group();
  grp.position.set(x,visuals.elevationAt(x,z),z);
  grp.rotation.y=Math.PI;
  monde.add(grp);
  const robe=mat(princesse?0x3e7464:0x38435a);
  const soie=mat(princesse?0x729b88:0x6a7790);
  const peau=mat(0xe4cbaa),or=mat(0xcab58c),metal=mat(0x9abdc5),
    cheveux=mat(princesse?0xc2b98e:0xc2cad4),yeux=mat(0x2b6b66);
  const cape=mesh(new THREE.ConeGeometry(princesse?.64:.88,2.1,14),robe,grp,0,1.14,.18);
  cape.rotation.y=Math.PI/14;
  mesh(new THREE.CylinderGeometry(.24,.34,1.03,12),soie,grp,0,1.57,-.03);
  for(const cote of [-1,1]){
    mesh(new THREE.CylinderGeometry(.12,.13,.86,8),robe,grp,cote*.39,1.51,-.08);
    const ear=mesh(new THREE.ConeGeometry(.15,.55,8),peau,grp,cote*.45,2.34,-.03);
    ear.rotation.z=cote*Math.PI*.43;
    mesh(new THREE.SphereGeometry(.038,8,7),yeux,grp,cote*.12,2.31,-.34);
  }
  mesh(new THREE.SphereGeometry(.33,14,12),peau,grp,0,2.3,-.03);
  mesh(new THREE.SphereGeometry(.34,12,10),cheveux,grp,0,2.48,.06).scale.set(1,.51,1.09);
  for(const cote of [-1,1]){
    mesh(new THREE.CylinderGeometry(.095,.12,.87,8),cheveux,grp,cote*.26,1.97,.24);
  }
  if(princesse){
    mesh(new THREE.TorusGeometry(.24,.065,7,18),or,grp,0,2.64,.01).rotation.x=.12;
    const sabre=mesh(new THREE.BoxGeometry(.07,1.16,.045),metal,grp,.78,1.24,-.34);
    sabre.rotation.z=-.26;
    mesh(new THREE.ConeGeometry(.11,.2,6),metal,grp,.97,1.82,-.34).rotation.z=-.25;
    mesh(new THREE.BoxGeometry(.35,.07,.07),or,grp,.59,.79,-.32);
    const bracelet=mesh(new THREE.TorusGeometry(.15,.04,7,14),or,grp,.4,1.22,-.13);
    bracelet.rotation.x=Math.PI*.5;
  }else if(role==="roi"){
    mesh(new THREE.CylinderGeometry(.34,.38,.15,12),or,grp,0,2.68,.04);
    for(let i=0;i<5;i++){
      const a=i/5*Math.PI*2;
      mesh(new THREE.ConeGeometry(.10,.30,8),or,grp,Math.cos(a)*.24,2.84,Math.sin(a)*.24);
    }
    const baton=mesh(new THREE.CylinderGeometry(.055,.078,2.25,8),or,grp,.77,1.25,0);
    mesh(new THREE.OctahedronGeometry(.22,0),
      new THREE.MeshBasicMaterial({color:0xb3efd9}),grp,.77,2.56,0);
  }else{
    // Ordinary residents carry satchels rather than the royal crown.
    mesh(new THREE.SphereGeometry(.23,10,8),soie,grp,.44,.98,.18);
    mesh(new THREE.CylinderGeometry(.15,.16,.30,8),metal,grp,-.38,1.2,-.08);
  }
  const marqueur=mesh(new THREE.OctahedronGeometry(.23),new THREE.MeshBasicMaterial({
    color:princesse?0xb5e7cc:0xf3dfaa}),grp,0,3.27,0);
  grp.userData.marqueur=marqueur;
  grp.userData.nom=nom;
  const ombre=mesh(new THREE.PlaneGeometry(1.6,1.6),materiauOmbre,grp,0,.032,0);
  ombre.rotation.x=-Math.PI/2;
  return grp;
}
function creerRoyaumeElfique(){
  const vaelthar=creerPersonnageElfique("Vaelthar",-4,-1,false,"roi");
  const princesse=creerPersonnageElfique("Princesse",4,-2,true);
  const habitants=[];
  const noms=["Elrien","Thalis","Liraël","Naëva","Fëlor","Sylwen","Arandel","Méris"];
  const paroles=[
    "Les racines du palais poussent encore. On dit qu'elles se souviennent des anciens rois.",
    "La rivière vient des montagnes. Ne t'y aventure pas pendant la nuit.",
    "Vaelthar veille sur le peuple, mais les portails inquiètent les anciens.",
    "Le Cœur de la Forêt éternelle... je pensais que ce n'était qu'une légende.",
    "Notre cité est née autour des arbres sacrés, pas l'inverse.",
    "Prends le sentier : il te ramènera vers la clairière du roi.",
    "Les ruines anciennes sont plus vieilles que notre royaume.",
    "On raconte que les étoiles cachent d'autres mondes."
  ];
  for(let i=0;i<8;i++){
    const a=i*Math.PI*.75;
    const cx=visuals.elfVillage.x+Math.cos(a)*(16+i%3*9);
    const cz=visuals.elfVillage.z+Math.sin(a)*(16+i%3*9);
    const personnage=creerPersonnageElfique(noms[i],cx,cz,false,"habitant");
    personnage.scale.setScalar(.78+(i%3)*.07);
    habitants.push({groupe:personnage,nom:noms[i],dialogue:paroles[i],
      x:cx,z:cz,vitesse:.24+i*.04,phase:i*1.7});
  }
  // A sealed inscription hints at the Tower without unveiling later worlds.
  const tour=new THREE.Group();
  tour.position.set(-11,0,-13);
  monde.add(tour);
  const pierre=mat(0x52615d),mousse=mat(0x436d5b);
  for(const cote of [-1,1]){
    boite(.76,3.6,.9,pierre,tour,cote*1.25,1.8,0);
    boite(.95,.33,1.12,mousse,tour,cote*1.25,3.58,0);
  }
  boite(3.5,.75,1.15,pierre,tour,0,3.92,0);
  const sigle=mesh(new THREE.TorusGeometry(.42,.055,8,22),
    new THREE.MeshBasicMaterial({color:0xb8e6d7}),tour,0,2.35,-.53);
  const vertical=boite(.11,.98,.12,mousse,tour,0,2.33,-.56);
  figuresElfiques={vaelthar,princesse,tour,habitants};
}
function tailleAge(){
  // Same fixed-distance camera, only the model's proportions change with age.
  heros.scale.setScalar(etat.age>=18?1:.78);
}

function genererVille(apparition = {x: 0, z: 20}) {
  region = "ville";
  effacerMonde();
  city.show(true);
  visuals.show(false);
  scene.background.setHex(0x7394a5);
  scene.fog.color.setHex(0x7794a1);
  scene.fog.density = .0032;
  appliquerAmbiance();
  portail = creerPortail(city.props.portal.x,city.props.portal.z);
  portailRetour = creerPortail(city.props.forestGate.x,city.props.forestGate.z);
  heros.position.set(apparition.x,city.elevationAt(apparition.x,apparition.z),apparition.z);
  poserHerosAuSol();
  tailleAge();
  heros.rotation.y=0;
  recadrerCamera();
  dernierQuartier="";
  message("La Cité des Portails — explore les quartiers, la Guilde et les terres au-delà.",6);
}

function genererForet() {
  region = "foret";
  effacerMonde();
  city.show(false);
  visuals.show(true);
  scene.background.setHex(0x102b32);
  scene.fog.color.setHex(0x102b32);
  scene.fog.density = .0095;
  visuals.rebuild("foret");
  appliquerAmbiance();
  portail = creerPortail(0, -11);
  portailRetour = creerPortail(12, 12);
  creerRoyaumeElfique();
  heros.position.set(11, 0, 7);
  poserHerosAuSol();
  tailleAge();
  heros.rotation.y = 0;
  recadrerCamera();
  message("La forêt inconnue. Une présence magique t'attire vers les ruines.", 5);
  story.entrerMondeElfique();
}

function creerOmbre(x,z) {
  const groupe=new THREE.Group();
  groupe.position.set(x,0,z);monde.add(groupe);
  const chair=mat(0x272339,0x0b061e);
  const armure=mat(0x3c3850,0x110e25);
  const griffes=mat(0x74718c);
  const voile=mesh(new THREE.ConeGeometry(.54,1.75,9),chair,groupe,0,.92,0);
  voile.rotation.y=Math.PI/9;
  mesh(new THREE.SphereGeometry(.48,12,10),armure,groupe,0,1.3,-.03).scale.set(.8,1.22,.7);
  const tete=mesh(new THREE.IcosahedronGeometry(.46,1),armure,groupe,0,1.96,-.16);
  tete.scale.set(1,1.22,.85);
  for(const cote of [-1,1]){
    const oeil=mesh(new THREE.SphereGeometry(.1,10,9),
      new THREE.MeshBasicMaterial({color:0xff365c}),groupe,cote*.17,1.99,-.51);
    oeil.scale.set(1,.56,.45);
    const bras=mesh(new THREE.CylinderGeometry(.15,.09,.95,9),chair,groupe,cote*.56,1.31,-.08);
    bras.rotation.z=cote*.35;
    for(let i=0;i<3;i++){
      const griffe=mesh(new THREE.ConeGeometry(.055,.34,7),griffes,groupe,
        cote*.82+(i-1)*.09,.77,-.27);
      griffe.rotation.x=-.3;
    }
    const corne=mesh(new THREE.ConeGeometry(.16,.68,9),armure,groupe,cote*.26,2.53,.03);
    corne.rotation.z=-cote*.4;
  }
  const fil=mesh(new THREE.CircleGeometry(.7,24),
    new THREE.MeshBasicMaterial({color:0x110d21,opacity:.4,transparent:true,depthWrite:false,side:THREE.DoubleSide}),
    groupe,0,.05,0);
  fil.rotation.x=-Math.PI/2;
  const ennemi={groupe,vie:52,vieMax:52,attaque:1.2,vitesse:1.35,puissance:"griffeOmbre"};
  ennemis.push(ennemi);
  installerSquelette(ennemi);
}

function genererDonjon() {
  origineDonjon = region;
  region = "donjon";
  mortsDonjon = 0;
  effacerMonde();
  city.show(false);
  visuals.show(true);
  scene.background.setHex(0x171625);
  scene.fog.color.setHex(0x171625);
  scene.fog.density = .017;
  visuals.rebuild("donjon");
  appliquerAmbiance();
  portail = creerPortail(0, 14, false);
  heros.position.set(0, 0, 9);
  poserHerosAuSol();
  tailleAge();
  heros.rotation.y = 0;
  recadrerCamera();
  creerOmbre(-5, -4);
  creerOmbre(4, -7);
  creerOmbre(0, -12);
  message("Donjon E · Trois Ombres gardent ce lieu oublié.", 5);
}

function interagir() {
  if (panneauOuvert || story.isOpen() || carteMondeOuverte) return;
  if (region === "ville") {
    if(story.enfanceActive?.()){
      if(distance(heros.position,city.props.portal)<5.4){
        story.declencherMagieEnfance();return;
      }
      const lieuEnfance=city.nearestLandmark(heros.position,5.6);
      if(lieuEnfance&&["marche","hopital","guilde"].includes(lieuEnfance.id)&&
          !story.donnees.enfance.visites.includes(lieuEnfance.id)){
        story.visiterLieuEnfance(lieuEnfance.id);
        return;
      }
      if(distance(heros.position,city.props.forestGate)<5.7){
        message("Le monde elfique attendra : explore d'abord ton enfance.",5);
        return;
      }
    }
    if(distance(heros.position,city.props.portal)<5.4) {genererDonjon();return;}
    if(distance(heros.position,city.props.forestGate)<5.7) {genererForet();return;}
    const lieu=city.nearestLandmark(heros.position,5.6);
    if(lieu){
      if(lieu.id==="guilde"){
        if(missionGuilde===0){
          missionGuilde=1;
          message("Guilde : première mission. Va au Marché des Aventuriers et reviens nous voir.",7);
        }else if(missionGuilde===1){
          message("Guilde : le marché se trouve au nord-est de la place centrale.",5);
        }else if(missionGuilde===2){
          missionGuilde=3;
          etat.or+=20;
          message("Mission accomplie ! +20 pièces. La Guilde t'a enregistré comme Chasseur débutant.",7);
        }else{
          message("Guilde : ton inscription est validée. Les portails attendent les Chasseurs.",5);
        }
      }else if(lieu.id==="marche"){
        if(missionGuilde===1)missionGuilde=2;
        ouvrirBoutique();
      }else if(lieu.id==="hopital"&&etat.vie<etat.vieMax){
        const soigne=Math.min(30,etat.vieMax-etat.vie);
        etat.vie+=soigne;
        message("Hôpital : soins de première urgence · +"+Math.ceil(soigne)+" PV.",4.5);
      }else{
        message(lieu.name+" — "+lieu.info,5.5);
      }
      sauvegarderProgression();
      return;
    }
    const avantPoste=city.nearestOutpost(heros.position,6.5);
    if(avantPoste){
      message(avantPoste.name+" · "+avantPoste.role+" — un village de la région humaine.",5.5);
      sauvegarderProgression();
      return;
    }
    const paysage=city.nearestScenic(heros.position,8);
    if(paysage){message(paysage.name+" · "+paysage.info,7);return;}
    const pnj=city.nearestCitizen(heros.position,3.8);
    if(pnj){message(pnj.name+" · "+pnj.role+" : « "+pnj.dialogue+" »",6);return;}
    message("Explore la ville : Guilde, commerces, quartiers et forêt extérieure.",3.5);
    return;
  }
  if(region === "foret") {
    if(distance(heros.position,{x:12,z:12})<4.2){genererVille({x:0,z:city.props.forestGate.z+9});sauvegarderProgression();return;}
    if(distance(heros.position,{x:-4,z:-1})<3.8){story.parlerVaelthar();return;}
    if(distance(heros.position,{x:4,z:-2})<3.8){story.parlerPrincesse(etat.run,etat.age);return;}
    if(distance(heros.position,{x:-11,z:-13})<3.9){story.examinerTour();return;}
    if(figuresElfiques?.habitants){
      const habitant=figuresElfiques.habitants.find(h=>
        distance(heros.position,h.groupe.position)<3.5);
      if(habitant){
        message(habitant.nom+" · « "+habitant.dialogue+" »",6);
        return;
      }
    }
    if(distance(heros.position,{x:0,z:-11})<4.2){genererDonjon();return;}
    if(distance(heros.position,visuals.elfVillage)<64){
      message("Aeloria · la cité elfique est bâtie autour des arbres sacrés. Le palais-arbre s'élève au-dessus des maisons.",6);
      return;
    }
    message("Explore la forêt : rivière, sentiers, cité sylvestre et ruines.",4);
    return;
  }
  if (region === "donjon" && mortsDonjon >= 3 &&
             distance(heros.position, { x: 0, z: 14 }) < 4.2) {
    const recompense = terminerDonjon(etat);
    if(origineDonjon==="ville")genererVille();
    else genererForet();
    sauvegarderProgression();
    story.victoireDonjon();
    message(recompense,7);
    return;
  }
  message("Il faut vaincre les trois Ombres avant de sortir.");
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
  if (panneauOuvert || story.isOpen() || region !== "donjon") return;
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
  const base = (special ? (selection === "griffeOmbre" ? 37 : 30) : 18)
    +(equipementActuel()?.bonus||0);
  const forceEffective=etat.statistiques.force*(etat.multiplicateurStats||1);
  const degats = Math.round((base + rangAlerte * 4 + forceEffective * .8) * degatsEndurance());
  etat.endurance = Math.max(0, etat.endurance - cout);
  dernierCoup = temps;
  animationAttaque = .22;
  if(actionsHero.attack){
    const action=actionsHero.attack;
    action.reset().play();
    action.crossFadeFrom(actionHeroActive,.1,false);
    actionHeroActive=action;
  }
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
  if (panneauOuvert || story.isOpen() || roulade > 0) return;
  roulade = .22;
  invulnerabilite = .28;
  if (aCompetence(etat, "pasVif")) progresserMaitrise(etat, "pasVif", 4);
}

function mourir() {
  const perdue=equipementActuel();
  if(perdue)commerce.armes=commerce.armes.filter(id=>id!==perdue.id);
  commerce.armeEquipee=null;
  commerce.coupDeMain=false;
  actualiserArmeVisuelle();
  etat = retourTemporel(etat);
  if(perdue)etat.historique.push("Arme abandonnée à la mort : "+perdue.nom);
  selection = "frappeConcentree";
  missionGuilde = 0;
  genererVille();
  story.retourTemporel(etat.run);
  sauvegarderProgression();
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

// Une seule interaction tactile à la fois pour la rotation : aucun zoom.
const stopperZoom = e => { if (e.cancelable) e.preventDefault(); };
for (const evt of ["gesturestart","gesturechange","gestureend"]) {
  document.addEventListener(evt, stopperZoom, {passive:false});
}
canvas.addEventListener("touchmove", e => {
  if(e.touches.length>1)stopperZoom(e);
}, {passive:false});
canvas.addEventListener("dblclick", stopperZoom, {passive:false});
canvas.addEventListener("wheel", e => {
  if(e.ctrlKey)stopperZoom(e);
}, {passive:false});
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
  KeyW: "avant", KeyZ: "avant", ArrowUp: "avant", KeyS: "arriere", ArrowDown: "arriere",
  KeyA: "gauche", KeyQ: "gauche", ArrowLeft: "gauche", KeyD: "droite", ArrowRight: "droite"
};
window.addEventListener("keydown", e => {
  if (assoc[e.code]) { touches[assoc[e.code]] = true; e.preventDefault(); }
  if (e.repeat) return;
  if (e.code === "KeyJ") frapper();
  if (e.code === "KeyK") frapper(true);
  if (e.code === "Space") { e.preventDefault(); esquiver(); }
  if (e.code === "KeyE") interagir();
  if (e.code === "KeyR") sauter();
  if (e.code === "Tab") { e.preventDefault(); afficherStatut(!panneauOuvert); }
});
window.addEventListener("keyup", e => {
  if (assoc[e.code]) touches[assoc[e.code]] = false;
});

document.querySelector("#attaque").addEventListener("pointerdown", e => { e.preventDefault(); frapper(); });
document.querySelector("#pouvoir").addEventListener("pointerdown", e => { e.preventDefault(); frapper(true); });
document.querySelector("#esquive").addEventListener("pointerdown", e => { e.preventDefault(); esquiver(); });
const boutonSaut = document.querySelector("#saut");
if (boutonSaut) boutonSaut.addEventListener("pointerdown", e => { e.preventDefault(); sauter(); });
document.querySelector("#entrer").addEventListener("pointerdown", e => { e.preventDefault(); interagir(); });
document.querySelector("#statutBouton").addEventListener("click", () => afficherStatut(!panneauOuvert));
document.querySelector("#fermer").addEventListener("click", () => afficherStatut(false));

function afficherStatut(ouvert) {
  if(ouvert&&!story.donnees.prologueTermine){
    message("La fenêtre de statut n'est pas encore apparue dans cette vie.",3);
    return;
  }
  panneauOuvert = ouvert;
  document.querySelector("#panneau").hidden = !ouvert;
  if (!ouvert) return;
  const liste = document.querySelector("#listeStats");
  liste.replaceChildren();
  const points=document.createElement("p");
  points.className="pointsStats";
  points.textContent="Points disponibles : "+(etat.pointsStats||0);
  liste.append(points);
  for (const [id, nom] of STATS) {
    const div = document.createElement("div");
    div.className = "ligne";
    const label = document.createElement("span");
    label.textContent = nom;
    const valeur = document.createElement("b");
    valeur.textContent = String(etat.statistiques[id]||0);
    div.append(label, valeur);
    if((etat.pointsStats||0)>0 && (etat.statistiques[id]||0)<100){
      const plus=document.createElement("button");
      plus.type="button";
      plus.className="ajouterStat";
      plus.textContent="+";
      plus.setAttribute("aria-label","Augmenter "+nom);
      plus.addEventListener("click",()=>{
        const oldCycles=etat.cyclesAnomalie||0;
        if(attribuerPointStat(etat,id)){
          if((etat.cyclesAnomalie||0)>oldCycles)
            message("ANOMALIE : tes statistiques semblent réinitialisées, mais leur puissance a été multipliée.",7);
          sauvegarderProgression();
          afficherStatut(true);
        }
      });
      div.append(plus);
    }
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
    (etat.alerte ? "ALERTE : toutes les compétences +1 rang." :
      "En cas d'alerte : toutes les compétences gagnent +1 rang.")+
    " Arme équipée : "+(equipementActuel()?.nom||"aucune")+
    ". Argent : "+etat.or+" pièces.";
}

// Vue complète de la région : 3,6 km × 3,6 km, indépendante du zoom caméra.
const carteBouton=document.createElement("button");
carteBouton.id="ouvrirGrandeCarte";
carteBouton.type="button";
carteBouton.textContent="▧";
carteBouton.title="Carte de la région";
carteBouton.setAttribute("aria-label","Ouvrir la carte du monde");
document.querySelector("#hud .identite").appendChild(carteBouton);
const carteEcran=document.createElement("section");
carteEcran.id="carteGlobale";
carteEcran.hidden=true;
carteEcran.setAttribute("aria-label","Carte complète du monde humain");
carteEcran.innerHTML='<div class="carteCadre"><header class="carteEntete"><div><strong>RÉGION HUMAINE</strong><small>MONDE OUVERT · 3,6 × 3,6 km</small></div><button id="fermerGrandeCarte" aria-label="Fermer la carte">✕</button></header><canvas id="carteGlobaleCanvas" width="560" height="560"></canvas><p id="carteLegende">La cité centrale, les routes et cinq bourgs sont accessibles à pied.</p></div>';
document.body.appendChild(carteEcran);
let destinationCarte=null;
function cartePoint(x,z){
  const r=region==="foret"?visuals.forestRadius:city.mapRadius;
  return {x:280+x/r*247,y:280+z/r*247};
}
function dessinerCarteElfique(c){
  c.clearRect(0,0,560,560);
  c.fillStyle="#294a41";c.fillRect(0,0,560,560);
  const grad=c.createRadialGradient(240,240,40,280,280,400);
  grad.addColorStop(0,"#50765b");grad.addColorStop(.64,"#365c4b");
  grad.addColorStop(1,"#243e38");
  c.fillStyle=grad;c.fillRect(0,0,560,560);
  for(let i=0;i<175;i++){
    const angle=i*2.39996,rr=Math.sqrt((i+.5)/175)*238;
    const px=280+Math.cos(angle)*rr,pz=280+Math.sin(angle)*rr;
    const r=5+((i*17)%9);
    c.fillStyle=i%4===0?"#416b4f":"#2b5445";
    c.beginPath();c.arc(px,pz,r,0,6.283);c.fill();
  }
  // Curving stream beyond the clearing.
  c.strokeStyle="#77b6b5";c.lineWidth=5;c.beginPath();
  for(let i=0;i<=85;i++){
    const z=-790+1580*(i/85),x=-270+Math.sin(z/85)*34;
    const p=cartePoint(x,z);
    if(i===0)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
  }
  c.stroke();
  function line(a,b,color,width=2){
    const p=cartePoint(a.x,a.z),q=cartePoint(b.x,b.z);
    c.strokeStyle=color;c.lineWidth=width;c.setLineDash([6,3]);
    c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();
    c.setLineDash([]);
  }
  line({x:10,z:7},visuals.elfVillage,"#d4c69f",3.3);
  line(visuals.elfVillage,{x:520,z:-478},"#aa9d80",2);
  const places=[
    {name:"Clairière du roi",x:0,z:0,color:"#f3dcaa"},
    {name:visuals.elfVillage.name,...visuals.elfVillage,color:"#dbd89b"},
    {name:"Belvédère des racines",x:520,z:-478,color:"#a9ddd1"},
    {name:"Portail de la cité humaine",x:12,z:12,color:"#a3b8f5"},
    {name:"Ruines anciennes",x:-11,z:-13,color:"#b6d2d3"}
  ];
  c.textAlign="center";c.font="bold 13px system-ui";
  for(const place of places){
    const p=cartePoint(place.x,place.z);
    c.fillStyle=place.color;c.beginPath();c.arc(p.x,p.y,5,0,6.283);c.fill();
    c.fillStyle="#101e20bd";
    const textWidth=Math.min(190,c.measureText(place.name).width+14);
    c.fillRect(p.x-textWidth/2,p.y+9,textWidth,18);
    c.fillStyle="#f5e8ce";c.fillText(place.name,p.x,p.y+23);
  }
  const me=cartePoint(heros.position.x,heros.position.z);
  c.fillStyle="#fff7d5";c.strokeStyle="#1d3534";c.lineWidth=2;
  c.beginPath();c.arc(me.x,me.y,7,0,6.283);c.fill();c.stroke();
  if(destinationCarte){
    const p=cartePoint(destinationCarte.x,destinationCarte.z);
    c.strokeStyle="#ffe5a0";c.lineWidth=2.5;
    c.beginPath();c.arc(p.x,p.y,11,0,6.283);c.stroke();
    c.beginPath();c.moveTo(me.x,me.y);c.lineTo(p.x,p.y);
    c.setLineDash([6,6]);c.stroke();c.setLineDash([]);
    const km=Math.hypot(destinationCarte.x-heros.position.x,
      destinationCarte.z-heros.position.z)/1000;
    carteEcran.querySelector("#carteLegende").textContent=
      "Destination : "+destinationCarte.name+" · "+km.toFixed(2)+" km · à pied";
  }else{
    carteEcran.querySelector("#carteLegende").textContent=
      "Suivre les sentiers jusqu'à Aeloria, explorer la rivière et les ruines.";
  }
}
function dessinerGrandeCarte(){
  const c=carteEcran.querySelector("#carteGlobaleCanvas").getContext("2d");
  if(region==="foret"){dessinerCarteElfique(c);return;}
  c.clearRect(0,0,560,560);
  c.fillStyle="#364f47";c.fillRect(0,0,560,560);
  const relief=c.createLinearGradient(0,0,560,560);
  relief.addColorStop(0,"#506c55");relief.addColorStop(.5,"#44634e");
  relief.addColorStop(1,"#747b63");
  c.fillStyle=relief;c.fillRect(0,0,560,560);
  // Woodland belts and hills.
  const woods=[[-890,1160,280],[-1280,-1340,220],[1210,-1120,310],[960,1370,300],
    [0,-1330,200],[-650,650,155],[740,600,175],[1420,450,225]];
  for(const [x,z,r] of woods){
    const p=cartePoint(x,z);
    c.fillStyle="#294d3f";c.beginPath();c.arc(p.x,p.y,r/1800*247,0,6.283);c.fill();
    c.strokeStyle="#719075";c.lineWidth=1.6;c.stroke();
  }
  // La carte reproduit la rivière réellement traversable, non un décor fictif.
  c.strokeStyle="#68b6bd";c.lineWidth=3.2;c.lineCap="round";
  c.beginPath();
  for(let z=-1480,i=0;z<=-610;z+=16,i++){
    const p=cartePoint(city.riverAxis(z),z);
    if(!i)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
  }
  c.stroke();
  const cit=cartePoint(-480,-480),cit2=cartePoint(480,480);
  c.fillStyle="#929388";c.fillRect(cit.x,cit.y,cit2.x-cit.x,cit2.y-cit.y);
  c.strokeStyle="#d6c3a0";c.lineWidth=1.5;c.strokeRect(cit.x,cit.y,cit2.x-cit.x,cit2.y-cit.y);
  // Cross-country national highways.
  c.strokeStyle="#d4c8a9";c.lineWidth=3.1;c.lineCap="round";
  function route(pts){
    c.beginPath();pts.forEach(([x,z],i)=>{
      const p=cartePoint(x,z);
      if(i===0)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
    });c.stroke();
  }
  route([[-1720,0],[1720,0]]);
  route([[0,-1720],[0,1720]]);
  c.strokeStyle="#b7b69d";c.lineWidth=2;
  const ceinture=[];
  for(let i=0;i<=112;i++){
    const a=i/112*Math.PI*2;
    ceinture.push([Math.cos(a)*(625+10*Math.sin(4*a)),
      Math.sin(a)*(615+14*Math.cos(3*a))]);
  }
  route(ceinture);
  c.strokeStyle="#c5b08b";c.lineWidth=1.6;c.setLineDash([4,4]);
  route([[-1210,0],[-1255,94],[-1260,185],[-1230,286],[-1210,380]]);
  route([[1080,-880],[1020,-916],[945,-953],[855,-993],
    [city.riverAxis(-1060)+33,-1060]]);
  c.setLineDash([]);c.strokeStyle="#d4c8a9";c.lineWidth=3.1;
  for(const town of city.settlements){
    route([[town.x,0],[town.x,town.z]]);
    const p=cartePoint(town.x,town.z);
    c.fillStyle="#c8b99a";c.fillRect(p.x-5,p.y-4,10,8);
    c.strokeStyle="#102d2c";c.strokeRect(p.x-5,p.y-4,10,8);
  }
  // Old city street plan.
  c.strokeStyle="#6a746f";c.lineWidth=1;
  for(let n=-10;n<=10;n++){
    route([[n*48,-480],[n*48,480]]);
    route([[-480,n*48],[480,n*48]]);
  }
  // Names and portals are far easier to locate than on a 90m radar.
  const font="bold 12px system-ui";c.font=font;c.textAlign="center";
  function label(name,x,z,color="#f7e8cb",offset=13){
    const p=cartePoint(x,z);
    c.fillStyle="rgba(13,28,33,.82)";
    const width=Math.min(170,c.measureText(name).width+14);
    c.fillRect(p.x-width/2,p.y+offset-12,width,17);
    c.fillStyle=color;c.fillText(name,p.x,p.y+offset);
  }
  label("CITÉ DES PORTAILS",0,0,"#f8e5bc",-20);
  for(const town of city.settlements)label(town.name,town.x,town.z,"#f3d9b2",20);
  for(const site of city.scenicSites){
    const p=cartePoint(site.x,site.z);
    c.fillStyle="#a9daca";c.beginPath();c.arc(p.x,p.y,4,0,Math.PI*2);c.fill();
    label(site.name,site.x,site.z,"#d3f0e2",18);
  }
  for(const l of city.landmarks){
    const p=cartePoint(l.x,l.z);
    c.fillStyle="#ebc47e";c.beginPath();c.arc(p.x,p.y,2.4,0,6.283);c.fill();
  }
  for(const portal of [
    {...city.props.portal,color:"#ae91fa"},
    {...city.props.forestGate,color:"#70e5b4"}
  ]){
    const p=cartePoint(portal.x,portal.z);
    c.strokeStyle=portal.color;c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,5,0,6.283);c.stroke();
  }
  const me=cartePoint(heros.position.x,heros.position.z);
  c.fillStyle="#fff6d0";c.strokeStyle="#233f41";c.lineWidth=2;
  c.beginPath();c.arc(me.x,me.y,7,0,6.283);c.fill();c.stroke();
  if(destinationCarte){
    const p=cartePoint(destinationCarte.x,destinationCarte.z);
    c.strokeStyle="#fae39d";c.lineWidth=2.5;
    c.beginPath();c.arc(p.x,p.y,10,0,6.283);c.stroke();
    c.beginPath();c.moveTo(me.x,me.y);c.lineTo(p.x,p.y);
    c.setLineDash([6,6]);c.stroke();c.setLineDash([]);
    const km=Math.hypot(destinationCarte.x-heros.position.x,
      destinationCarte.z-heros.position.z)/1000;
    carteEcran.querySelector("#carteLegende").textContent=
      "Objectif : "+destinationCarte.name+" · "+km.toFixed(2)+" km · à rejoindre à pied";
  }
}
function changerCarte(){
  if(region==="donjon"||story.isOpen()||panneauOuvert)return;
  carteMondeOuverte=!carteMondeOuverte;
  carteEcran.hidden=!carteMondeOuverte;
  if(carteMondeOuverte){
    const elf=region==="foret";
    carteEcran.querySelector(".carteEntete strong").textContent=
      elf?"ROYAUME ELFIQUE":"RÉGION HUMAINE";
    carteEcran.querySelector(".carteEntete small").textContent=
      elf?"FORÊT ÉTERNELLE · 1,8 × 1,8 km":"MONDE OUVERT · 3,6 × 3,6 km";
    dessinerGrandeCarte();
  }
}
carteBouton.addEventListener("click",changerCarte);
carteEcran.querySelector("#fermerGrandeCarte").addEventListener("click",changerCarte);
carteEcran.querySelector("#carteGlobaleCanvas").addEventListener("pointerdown",e=>{
  const c=e.currentTarget,rect=c.getBoundingClientRect();
  const x=(e.clientX-rect.left)*560/rect.width;
  const y=(e.clientY-rect.top)*560/rect.height;
  const choices=region==="foret"?[
    {...visuals.elfVillage},
    {name:"Belvédère des racines",x:520,z:-478},
    {name:"Clairière du roi",x:0,z:0},
    {name:"Portail de la cité humaine",x:12,z:12},
    {name:"Ruines anciennes",x:-11,z:-13}
  ]:[
    ...city.settlements.map(t=>({...t})),
    ...city.scenicSites.map(t=>({...t})),
    ...city.landmarks.map(l=>({name:l.name,x:l.x,z:l.z})),
    {name:"Passage vers la forêt elfique",...city.props.forestGate},
    {name:"Portail de la cité",...city.props.portal}
  ];
  let best=19,chosen=null;
  for(const t of choices){
    const p=cartePoint(t.x,t.z);
    const d=Math.hypot(x-p.x,y-p.y);
    if(d<best){best=d;chosen=t;}
  }
  if(chosen){
    destinationCarte=chosen;
    dessinerGrandeCarte();
  }
});
window.addEventListener("keydown",e=>{
  if(e.code==="KeyM"&&!e.repeat){e.preventDefault();changerCarte();}
  else if(e.code==="Escape"&&carteMondeOuverte){e.preventDefault();changerCarte();}
});

const carteCanvas=document.querySelector("#miniCarte");
const carteCtx=carteCanvas.getContext("2d");
function dessinerMiniCarte() {
  const cadre=document.querySelector("#radar");
  cadre.hidden=region==="donjon";
  if(region==="donjon")return;
  const c=carteCtx,C=160,half=C/2,range=90,scale=C/(range*2);
  if(region==="foret"){
    document.querySelector("#nomQuartier").textContent=
      Math.hypot(heros.position.x-visuals.elfVillage.x,
        heros.position.z-visuals.elfVillage.z)<90?"Aeloria":"Forêt éternelle";
    c.clearRect(0,0,C,C);
    c.save();c.beginPath();c.arc(half,half,78,0,Math.PI*2);c.clip();
    c.fillStyle="#284b3e";c.fillRect(0,0,C,C);
    c.strokeStyle="#c2ad8c";c.lineWidth=3.5;
    const a=visuals.elfVillage;
    c.beginPath();c.moveTo(half-heros.position.x*scale,half-heros.position.z*scale);
    c.lineTo(half+(a.x-heros.position.x)*scale,
      half+(a.z-heros.position.z)*scale);c.stroke();
    const cx=half+(a.x-heros.position.x)*scale,cz=half+(a.z-heros.position.z)*scale;
    c.fillStyle="#d9e3ac";c.beginPath();c.arc(cx,cz,5,0,Math.PI*2);c.fill();
    c.translate(half,half);c.rotate(heros.rotation.y);
    c.fillStyle="#fff2cd";c.beginPath();c.moveTo(0,-10);
    c.lineTo(6,7);c.lineTo(-6,7);c.closePath();c.fill();
    c.restore();return;
  }
  const endroit=city.districtAt(heros.position);
  document.querySelector("#nomQuartier").textContent=destinationCarte?
    endroit+" · "+Math.round(Math.hypot(destinationCarte.x-heros.position.x,
      destinationCarte.z-heros.position.z))+" m":endroit;
  c.clearRect(0,0,C,C);
  c.save();
  c.beginPath();c.arc(half,half,78,0,Math.PI*2);c.clip();
  c.fillStyle="#283c36";c.fillRect(0,0,C,C);
  if(heros.position.x>390&&heros.position.x<1000&&
      heros.position.z>-1520&&heros.position.z<-550){
    c.strokeStyle="#408da0";c.lineWidth=18*scale;c.beginPath();
    let premier=true;
    const begin=Math.max(-1480,heros.position.z-range);
    const end=Math.min(-610,heros.position.z+range);
    for(let z=begin;z<=end;z+=8){
      const px=half+(city.riverAxis(z)-heros.position.x)*scale;
      const py=half+(z-heros.position.z)*scale;
      if(premier){c.moveTo(px,py);premier=false;}else c.lineTo(px,py);
    }
    c.stroke();
  }
  c.strokeStyle="#657970";c.lineWidth=7*scale;c.beginPath();
  const startX=Math.floor((heros.position.x-range)/48)*48;
  const endX=heros.position.x+range;
  for(let x=startX;x<=endX;x+=48){
    if(Math.abs(x)>480)continue;
    const px=half+(x-heros.position.x)*scale;
    c.moveTo(px,0);c.lineTo(px,C);
  }
  const startZ=Math.floor((heros.position.z-range)/48)*48;
  for(let z=startZ;z<=heros.position.z+range;z+=48){
    if(Math.abs(z)>480)continue;
    const py=half+(z-heros.position.z)*scale;
    c.moveTo(0,py);c.lineTo(C,py);
  }
  c.stroke();
  function point(x,z,color,r) {
    const px=half+(x-heros.position.x)*scale;
    const py=half+(z-heros.position.z)*scale;
    if(Math.hypot(px-half,py-half)>77)return;
    c.fillStyle=color;c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fill();
  }
  point(0,-24,"#bfa6ff",4);
  point(city.props.forestGate.x,city.props.forestGate.z,"#a4eac5",4);
  for(const site of city.scenicSites)point(site.x,site.z,"#8ecfc2",3);
  for(const lieu of city.landmarks){
    const cible=(missionGuilde===0||missionGuilde===2) && lieu.id==="guilde" ||
      missionGuilde===1 && lieu.id==="marche";
    point(lieu.entrance.x,lieu.entrance.z,cible?"#a8eea6":"#edcf83",cible?4:2.4);
  }
  c.translate(half,half);
  c.rotate(heros.rotation.y);
  c.fillStyle="#fbebc0";c.strokeStyle="#1c2d31";c.lineWidth=1.6;
  c.beginPath();c.moveTo(0,-10);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();
  c.fill();c.stroke();
  c.restore();
}
function miseAJourInterface() {
  const avantStatut=!story.donnees.prologueTermine;
  document.querySelector("#statutBouton").hidden=avantStatut;
  document.querySelector("#niveau").hidden=avantStatut;
  document.querySelector("#pouvoir").hidden=avantStatut;
  dessinerMiniCarte();
  document.querySelector("#vie").style.width=(100*etat.vie/etat.vieMax)+"%";
  document.querySelector("#endurance").style.width=etat.endurance+"%";
  document.querySelector("#santeTexte").textContent=Math.ceil(etat.vie)+"/"+etat.vieMax;
  document.querySelector("#niveau").textContent="Niv. "+etat.niveau;
  document.querySelector("#run").textContent=avantStatut?
    etat.age+" ans · "+afficherHeure(heureMonde):
    "RUN "+etat.run+" · "+etat.age+" ans · "+afficherHeure(heureMonde);
  document.querySelector("#zone").textContent=region==="ville"?city.districtAt(heros.position):
    region==="foret"?"Forêt ancienne":"Donjon E";
  document.querySelector("#rang").textContent=obtenirRang(etat,selection);
  document.querySelector("#nomPouvoir").textContent=COMPETENCES[selection].nom;
  document.querySelector("#alerte").hidden=!etat.alerte;
  const presVille=region==="ville" && (
    distance(heros.position,city.props.portal)<5.4 ||
    distance(heros.position,city.props.forestGate)<5.7);
  const dialogue=region==="ville" && city.nearestCitizen(heros.position,3.8);
  const lieu=region==="ville" && city.nearestLandmark(heros.position,5.6);
  const avantPoste=region==="ville" && city.nearestOutpost(heros.position,6.5);
  const presForet=region==="foret" && (
    distance(heros.position,{x:0,z:-11})<4.2 ||
    distance(heros.position,{x:12,z:12})<4.2 ||
    distance(heros.position,{x:-4,z:-1})<3.8 ||
    distance(heros.position,{x:4,z:-2})<3.8 ||
    distance(heros.position,{x:-11,z:-13})<3.9 ||
    distance(heros.position,visuals.elfVillage)<64 ||
    !!figuresElfiques?.habitants?.some(h=>
      distance(heros.position,h.groupe.position)<3.5));
  const sortie=region==="donjon" && mortsDonjon>=3 &&
    distance(heros.position,{x:0,z:14})<4.2;
  document.querySelector("#entrer").hidden=!(presVille||presForet||sortie||dialogue||lieu||avantPoste);
  document.querySelector("#objectif").textContent=region==="ville"?
    city.districtAt(heros.position)+" · Donjons terminés : "+etat.donjons:
    region==="foret"?"Forêt éternelle · Aeloria, rivière et ruines antiques":
    "Épreuve : Ombres "+mortsDonjon+"/3";
  const storyObjectif=story.objectif(region);
  if(storyObjectif && region!=="donjon")document.querySelector("#objectif").textContent=storyObjectif;
  // Do not replace stat buttons every 130 ms: mobile taps need stable DOM.
}

function actualiser(dt) {
  if (panneauOuvert || story.isOpen() || carteMondeOuverte) return;
  roulade = Math.max(0, roulade - dt);
  invulnerabilite = Math.max(0, invulnerabilite - dt);
  animationAttaque = Math.max(0, animationAttaque - dt);
  const x = joystick.x + (touches.droite ? 1 : 0) - (touches.gauche ? 1 : 0);
  const y = joystick.y + (touches.avant ? 1 : 0) - (touches.arriere ? 1 : 0);
  const l = Math.max(1, Math.hypot(x, y));
  const dx = (x * Math.cos(cameraAngle) - y * Math.sin(cameraAngle)) / l;
  const dz = (-x * Math.sin(cameraAngle) - y * Math.cos(cameraAngle)) / l;
  const vitesse = roulade ? 13 : region==="ville" && Math.hypot(x,y)>.8 ? 8.3 : 5;
  hauteurSaut=Math.max(0,hauteurSaut+vitesseVerticale*dt);
  vitesseVerticale-=17*dt;
  if(hauteurSaut<=0){hauteurSaut=0;vitesseVerticale=Math.max(0,vitesseVerticale);}
  mouvementCourse += Math.hypot(dx,dz)*dt*11;
  brasGauche.rotation.x = Math.sin(mouvementCourse)*.24;
  brasDroit.rotation.x = -Math.sin(mouvementCourse)*.22;
  const px=heros.position.x+dx*vitesse*dt;
  const pz=heros.position.z+dz*vitesse*dt;
  if(region==="ville"){
    if(city.canMoveTo(px,heros.position.z))heros.position.x=px;
    if(city.canMoveTo(heros.position.x,pz))heros.position.z=pz;
    const quartier=city.districtAt(heros.position);
    if(quartier!==dernierQuartier){
      dernierQuartier=quartier;
      if(temps>5)message(quartier,2.4);
    }
  }else if(region==="foret"){
    // Large elven forest, without falling past the 1.8 km landscape.
    heros.position.x=limite(px,-870,870);
    heros.position.z=limite(pz,-870,870);
  }else{
    heros.position.x=limite(px,-16,16);
    heros.position.z=limite(pz,-18,19);
  }
  // Le héros suit les rues et les pentes (et conserve la hauteur du saut).
  heros.position.y=solActuel()+hauteurSaut;
  ombreSol.position.y=.035-hauteurSaut;
  ombreSol.material.opacity=.28+.3*Math.exp(-hauteurSaut*.38);
  ombreSol.scale.setScalar(1+hauteurSaut*.12);
  const bouge=Math.hypot(dx,dz)>.05;
  if(bouge){
    heros.rotation.y=Math.atan2(-dx,-dz);
  }
  if(animationHero && !animationAttaque){
    changerAction(bouge?actionsHero.walk:actionsHero.idle);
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

// Éclairage de la scène, calculé localement : aucun serveur ni météo externe.
function appliquerAmbiance() {
  if(region==="donjon"){
    soleil.intensity=.22;
    lumiereCiel.intensity=.62;
    renderer.toneMappingExposure=.92;
    return;
  }
  const light=lumiereDuJour(heureMonde);
  const dark=1-light;
  const hour=heureMonde/60;
  const theta=(hour-6)/24*Math.PI*2;
  soleil.position.set(145*Math.cos(theta),160*Math.sin(theta),-92);
  soleil.intensity=.1+2.45*light;
  soleil.color.setRGB(1,.72+.26*light,.59+.37*light);
  lumiereCiel.intensity=.37+1.53*light;
  lumiereCiel.color.setRGB(.37+.31*light,.51+.29*light,.64+.16*light);
  lumiereCiel.groundColor.setRGB(.065+.025*light,.11+.045*light,.12+.07*light);
  renderer.toneMappingExposure=.84+.26*light;
  const fog=region==="ville"?0x7999ab:0x244b44;
  const darkness=region==="ville"?0x0a1725:0x091b1a;
  scene.fog.color.setHex(fog).lerp(new THREE.Color(darkness),dark*.79);
  scene.fog.density=region==="ville"?.0032+dark*.0018:.0095+dark*.0041;
  scene.background.copy(scene.fog.color);
}
function afficher(dt) {
  coeurPorte.visible=story.artefact==="héros";
  if(figuresElfiques){
    for(const habitant of figuresElfiques.habitants||[]){
      const g=habitant.groupe;
      const a=temps*habitant.vitesse+habitant.phase;
      g.position.x=habitant.x+Math.cos(a)*2.5;
      g.position.z=habitant.z+Math.sin(a)*2.5;
      g.position.y=visuals.elevationAt(g.position.x,g.position.z);
      g.rotation.y=-a;
    }
    for(const elf of [figuresElfiques.vaelthar,figuresElfiques.princesse]){
      const marker=elf.userData.marqueur;
      if(marker){marker.position.y=3.27+Math.sin(temps*1.6+elf.position.x)*.14;marker.rotation.y+=dt*.4;}
    }
  }
  const light=lumiereDuJour(heureMonde);
  if(region==="ville")city.update(temps,dt,heros,light);
  else visuals.update(temps,dt,heros,light);
  if(animationHero)animationHero.update(dt);
  for(const e of ennemis)if(e.animation?.mixer)e.animation.mixer.update(dt);
  const hauteur = CAMERA_HAUTEUR - 2.2;
  const recul = CAMERA_RECUL;
  const cible = new THREE.Vector3(
    heros.position.x + Math.sin(cameraAngle) * recul,
    heros.position.y + hauteur + 2.2,
    heros.position.z + Math.cos(cameraAngle) * recul
  );
  camera.position.lerp(cible, 1 - Math.exp(-7 * dt));
  camera.lookAt(heros.position.x, heros.position.y + 1.46, heros.position.z);
  for(const p of [portail,portailRetour]){
    if(!p)continue;
    p.children[1].rotation.z+=dt*.16;
    p.userData.vortex.material.uniforms.uTime.value=temps;
    p.userData.halo.scale.setScalar(1+Math.sin(temps*1.6)*.028);
    p.userData.vortex.material.uniforms.uActive.value =
      region!=="donjon" || mortsDonjon>=3 ? 1 : 0;
  }
  renderer.render(scene, camera);
}

function boucle() {
  requestAnimationFrame(boucle);
  const dt = Math.min(horloge.getDelta(), .045);
  temps += dt;
  if(!story.isOpen()&&!panneauOuvert&&!carteMondeOuverte){
    heureMonde=avancerHeure(heureMonde,dt);
    const phase=phaseDuJour(heureMonde);
    if(dernierePhase!==phase){
      if(dernierePhase&&temps>5&&region!=="donjon"){
        const ambiance={aube:"Le jour se lève.",jour:"Le matin éclaire les rues.",
          crépuscule:"Le soleil descend à l'horizon.",nuit:"La nuit tombe sur le royaume."};
        message(ambiance[phase],3);
      }
      dernierePhase=phase;
    }
  }
  appliquerAmbiance();
  actualiser(dt);
  afficher(dt);
  if (temps > messageEffacement) document.querySelector("#notification").classList.remove("visible");
  if (temps - dernierSauvegarde > 12) {
    dernierSauvegarde=temps;
    sauvegarderProgression();
  }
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
if(!restaurerProgression()){
  etat=creerEtat(1,10);
  genererVille();
  story.debutPremiereVie();
}
chargerModelesLibres();
miseAJourInterface();
boucle();
