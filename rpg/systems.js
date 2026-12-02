// Moteur des règles du prototype RPG. Aucun rendu 3D ici.
export const RANGS = [
  "E", "D", "C", "B", "A", "S", "SS", "SSS",
  "Monarque", "Grand Monarque", "Archimonarque"
];

export const STATS = [
  ["force", "Force"], ["resistance", "Résistance"],
  ["agilite", "Agilité"], ["endurance", "Endurance"],
  ["intelligence", "Intelligence"], ["perception", "Perception"],
  ["magie", "Magie"], ["concentration", "Concentration"],
  ["chance", "Chance"], ["volonte", "Volonté"]
];

// Les 30 premières compétences du cahier de conception.
// Toutes ne sont pas encore jouables : la tranche verticale en implémente quelques-unes.
export const COMPETENCES = {
  frappeConcentree: { nom: "Frappe concentrée", stat: "force", type: "active", effet: "Coup chargé et dégâts renforcés." },
  briseGarde: { nom: "Brise-garde", stat: "force", type: "active", effet: "Fragilise les défenses adverses." },
  projection: { nom: "Projection", stat: "force", type: "active", effet: "Repousse ou projette une cible." },
  peauAguerrie: { nom: "Peau aguerrie", stat: "resistance", type: "passive", effet: "Réduit les dégâts physiques." },
  ancrage: { nom: "Ancrage", stat: "resistance", type: "passive", effet: "Résiste aux projections." },
  dernierRempart: { nom: "Dernier rempart", stat: "resistance", type: "active", effet: "Barrière après une défense parfaite." },
  pasVif: { nom: "Pas vif", stat: "agilite", type: "active", effet: "Améliore les esquives." },
  feinte: { nom: "Feinte", stat: "agilite", type: "active", effet: "Crée des ouvertures dans la garde." },
  impulsionAerienne: { nom: "Impulsion aérienne", stat: "agilite", type: "active", effet: "Prolonge les combos aériens." },
  souffleStable: { nom: "Souffle stable", stat: "endurance", type: "passive", effet: "Accélère la récupération d'endurance." },
  effortMaitrise: { nom: "Effort maîtrisé", stat: "endurance", type: "passive", effet: "Réduit le coût en endurance des attaques." },
  secondSouffle: { nom: "Second souffle", stat: "endurance", type: "active", effet: "Récupère de l'endurance après une action réussie." },
  lectureTactique: { nom: "Lecture tactique", stat: "intelligence", type: "passive", effet: "Reconnaît des mouvements ennemis." },
  deduction: { nom: "Déduction", stat: "intelligence", type: "passive", effet: "Relie les indices et les énigmes." },
  improvisation: { nom: "Improvisation", stat: "intelligence", type: "active", effet: "Fabrique des outils de circonstance." },
  vigilance: { nom: "Vigilance", stat: "perception", type: "passive", effet: "Détecte les menaces environnantes." },
  analyse: { nom: "Analyse", stat: "perception", type: "active", effet: "Révèle des informations sur les ennemis." },
  pisteur: { nom: "Pisteur", stat: "perception", type: "passive", effet: "Suit les traces et les passages." },
  projectileArcanique: { nom: "Projectile arcanique", stat: "magie", type: "active", effet: "Projectile magique." },
  voileProtecteur: { nom: "Voile protecteur", stat: "magie", type: "active", effet: "Bouclier magique." },
  sceauRupture: { nom: "Sceau de rupture", stat: "magie", type: "active", effet: "Affaiblit certains enchantements." },
  viseeStable: { nom: "Visée stable", stat: "concentration", type: "passive", effet: "Améliore la précision." },
  enchainementPrecis: { nom: "Enchaînement précis", stat: "concentration", type: "passive", effet: "Facilite les transitions de combos." },
  lucidite: { nom: "Lucidité", stat: "concentration", type: "passive", effet: "Limite les interruptions." },
  butinImprobable: { nom: "Butin improbable", stat: "chance", type: "passive", effet: "Favorise les récompenses rares." },
  coupOpportun: { nom: "Coup opportun", stat: "chance", type: "passive", effet: "Renforce certains coups critiques." },
  hasardFavorable: { nom: "Hasard favorable", stat: "chance", type: "passive", effet: "Influe sur les événements rares." },
  sangFroid: { nom: "Sang-froid", stat: "volonte", type: "passive", effet: "Résiste à la peur." },
  resistanceMentale: { nom: "Résistance mentale", stat: "volonte", type: "passive", effet: "Résiste aux contrôles mentaux." },
  determination: { nom: "Détermination", stat: "volonte", type: "passive", effet: "Permet de poursuivre une action malgré la douleur." },

  // Compétences particulières du protagoniste.
  instinctSurvie: { nom: "Instinct de Survie", stat: "volonte", type: "passive", effet: "+1 rang à TOUTES les compétences en état d'alerte." },
  assimilation: { nom: "Assimilation", stat: "perception", type: "passive", effet: "Rend les pouvoirs adverses accessibles via des épreuves." },
  griffeOmbre: { nom: "Griffe d'ombre", stat: "force", type: "active", effet: "Pouvoir normalement utilisé par les Ombres." }
};

export function nomRang(index) {
  if (index < 0) return RANGS[0];
  return RANGS[index] ?? "Au-delà +" + (index - RANGS.length + 1);
}

export function niveauRang(nom) {
  const indice = RANGS.indexOf(nom);
  return indice === -1 ? 0 : indice;
}

export function rangEffectif(niveau, alerte) {
  return niveau + (alerte ? 1 : 0);
}

export function creerEtat(run = 2, age = 10) {
  return {
    run, age, niveau: 1, xp: 0, or: 0, vie: 100, vieMax: 100,
    endurance: 100, magie: 100, alerte: false,
    pointsStats:0, creditsSysteme:0, multiplicateurStats:1, cyclesAnomalie:0,
    statistiques: {
      force: 3, resistance: 2, agilite: 5, endurance: 4,
      intelligence: 8, perception: 6, magie: 1,
      concentration: 5, chance: 7, volonte: 6
    },
    competences: {
      frappeConcentree: { rang: 0, maitrise: 0 },
      instinctSurvie: { rang: 0, maitrise: 0 },
      assimilation: { rang: 0, maitrise: 0 }
    },
    victoires: 0, donjons: 0, morts: 0, historique: []
  };
}

export function aCompetence(etat, id) {
  return Boolean(etat.competences[id]);
}

export function obtenirRang(etat, id) {
  const competence = etat.competences[id];
  return competence ? nomRang(rangEffectif(competence.rang, etat.alerte)) : "Verrouillé";
}

export function attribuerPointStat(etat,id) {
  if(!STATS.some(([code])=>code===id)||!(etat.pointsStats>0)||(etat.statistiques[id]||0)>=100)return false;
  etat.statistiques[id]=Math.min(100,(etat.statistiques[id]||0)+1);
  if(etat.statistiques[id]>=100) {
    // At 100, the visible score stops; beyond the threshold, the hidden
    // anomaly can reset the whole sheet to launch another progression cycle.
  }
  etat.pointsStats-=1;
  verifierAnomalieStatut(etat);
  return true;
}
export function verifierAnomalieStatut(etat) {
  if(etat.niveau<100)return false;
  if(!STATS.every(([id])=>(etat.statistiques[id]||0)>=100))return false;
  const competences=Object.values(etat.competences||{});
  if(!competences.length||!competences.every(c=>c.maitrise>=100))return false;
  etat.cyclesAnomalie=(etat.cyclesAnomalie||0)+1;
  etat.multiplicateurStats=(etat.multiplicateurStats||1)*100;
  etat.niveau=1;
  etat.xp=0;
  etat.pointsStats=0;
  etat.creditsSysteme=0;
  for(const [id] of STATS)etat.statistiques[id]=0;
  for(const c of competences)c.maitrise=0;
  etat.historique.push("ANOMALIE : seuil impossible. Efficacité des statistiques ×100.");
  return true;
}
export function progresserMaitrise(etat, id, points = 10) {
  const entree = etat.competences[id];
  if (!entree) return false;
  entree.maitrise = Math.min(100, entree.maitrise + points);
  return entree.maitrise === 100;
}

export function evoluerRangApresExploit(etat, id) {
  const entree = etat.competences[id];
  if (!entree || entree.maitrise < 100) return false;
  entree.rang += 1;
  entree.maitrise = 0;
  return true;
}

export function recupererPouvoir(etat, id, nouveauRang) {
  if (!COMPETENCES[id]) return false;
  const rang = Math.max(0, Math.floor(nouveauRang));
  etat.competences[id] = { rang, maitrise: 0 };
  return true;
}

export function vaincreEnnemi(etat) {
  etat.victoires += 1;
  etat.xp += 20;
  etat.or += 3;
  while (etat.xp >= etat.niveau * 80) {
    etat.xp -= etat.niveau * 80;
    etat.niveau += 1;
    etat.pointsStats=(etat.pointsStats||0)+10;
    etat.creditsSysteme=(etat.creditsSysteme||0)+10;
    etat.vieMax += 5;
    etat.vie = Math.min(etat.vieMax, etat.vie + 15);
  }
  verifierAnomalieStatut(etat);
  // Assimilation : le héros peut obtenir la technique propre à l'ennemi.
  // Cinq victoires constituent une épreuve de démonstration (pas une règle canonique).
  if (etat.victoires >= 5 && !aCompetence(etat, "griffeOmbre")) {
    recupererPouvoir(etat, "griffeOmbre", 1);
    etat.historique.push("Assimilation : Griffe d'ombre débloquée après l'épreuve.");
    return "Assimilation : Griffe d'ombre obtenue (D) !";
  }
  return "";
}

export function terminerDonjon(etat, hasard = Math.random) {
  etat.donjons += 1;
  etat.or += 12;
  let message = "+12 pièces — donjon terminé.";
  const recouvrements = ["pasVif", "voileProtecteur", "analyse"];
  const suivant = recouvrements.find(id => !aCompetence(etat, id));
  if (suivant) {
    // Le grade à la récupération n'est pas nécessairement celui de l'ancienne run.
    const grade = Math.floor(hasard() * 3); // E, D ou C, démonstration.
    recupererPouvoir(etat, suivant, grade);
    message += " Pouvoir récupéré : " + COMPETENCES[suivant].nom +
      " (rang " + nomRang(grade) + ").";
  }
  // La pratique seule n'autorise pas une promotion : il faut un exploit.
  if (evoluerRangApresExploit(etat, "frappeConcentree")) {
    message += " Frappe concentrée a évolué !";
  }
  etat.historique.push(message);
  return message;
}


// Boutique du Système : monnaie indépendante des pièces des marchands.
// Les offres sont accessibles dès le déblocage de la fenêtre de statut.
export const OFFRES_BOUTIQUE_SYSTEME = Object.freeze([
  {id:"soin",nom:"Soin d'urgence",prix:4,description:"Récupérer jusqu'à 30 PV"},
  {id:"endurance",nom:"Élan du voyageur",prix:4,description:"Récupérer jusqu'à 35 d'endurance"},
  {id:"maitrise",nom:"Étude d'une technique",prix:8,description:"+20 maîtrise à la compétence sélectionnée"},
  {id:"vitalite",nom:"Renforcement vital",prix:20,description:"+10 PV maximum pour cette vie"}
]);

export function acheterBoutiqueSysteme(etat,id,competenceId="frappeConcentree"){
  const offre=OFFRES_BOUTIQUE_SYSTEME.find(o=>o.id===id);
  if(!offre)return {ok:false,texte:"Objet du système introuvable."};
  if((etat.creditsSysteme||0)<offre.prix)
    return {ok:false,texte:"Crédits du système insuffisants."};
  if(id==="soin"){
    if(etat.vie>=etat.vieMax)return {ok:false,texte:"La vie est déjà au maximum."};
    etat.vie=Math.min(etat.vieMax,etat.vie+30);
  }else if(id==="endurance"){
    if(etat.endurance>=100)return {ok:false,texte:"L'endurance est déjà au maximum."};
    etat.endurance=Math.min(100,etat.endurance+35);
  }else if(id==="maitrise"){
    const technique=etat.competences?.[competenceId];
    if(!technique)return {ok:false,texte:"Sélectionne une compétence acquise."};
    if(technique.maitrise>=100)return {ok:false,texte:"Cette maîtrise est déjà à 100."};
    technique.maitrise=Math.min(100,technique.maitrise+20);
    // Atteindre 100 de maîtrise ne promeut pas la technique sans exploit.
  }else if(id==="vitalite"){
    etat.vieMax+=10;
    etat.vie=Math.min(etat.vieMax,etat.vie+10);
  }
  etat.creditsSysteme-=offre.prix;
  return {ok:true,texte:offre.nom+" obtenu pour "+offre.prix+" crédits."};
}

export function retourTemporel(etat) {
  const prochain = creerEtat(etat.run + 1, Math.max(10, etat.age - 10));
  prochain.morts = etat.morts + 1;
  // The soul retains its anomaly milestones, but not its ordinary stats,
  // equipment or acquired skills; those still have to be reconquered.
  prochain.cyclesAnomalie=etat.cyclesAnomalie||0;
  prochain.multiplicateurStats=etat.multiplicateurStats||1;
  prochain.historique = etat.historique.concat([
    "Anomalie : retour temporel. Les pouvoirs doivent être reconquis."
  ]);
  return prochain;
}
