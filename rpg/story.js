/* Livre des vies — récit à choix, souvenirs et conséquences persistantes.
 * Toute la narration est locale, sans compte utilisateur ni serveur.
 */
export function initialiserHistoire() {
  return {
    version:2,
    prologueTermine:false,
    choix:{premiereVie:null,revelation:null,coeur:null,princesse:null},
    relations:{vaelthar:0,princesse:0},
    artefacts:{coeurForet:"inconnu"},
    evenements:{foret:false,princesseRencontree:false,tour:false,regardDivin:false,mereSait:false},
    rencontres:{vaelthar:0,princesse:0},
    mortsObservees:0,
    viesPartageesPrincesse:0,
    donjonsTermines:0,
    enfance:{visites:[],personnalite:{empathie:0,audace:0,curiosite:0,prudence:0},magieVue:false,terminee:false,modeLibre:false},
    branchesDecouvertes:[],
    indices:{symbole:false},
    cinematiquesDebloquees:[],
    cinematiquesVisionnees:[],
    chroniques:[]
  };
}
export function createStorySystem(config={}) {
  const onChange=config.onChange||(()=>{});
  const onFirstDeath=config.onFirstDeath||(()=>{});
  const onGrandir=config.onGrandir||(()=>{});
  let state=initialiserHistoire();
  let active=false, journalOpen=false;
  // Seules les séquences dont le joueur a vécu les événements sont révélées.
  // Les plans sont de courtes cinématiques narratives, pas des vidéos pré-rendues.
  const CINEMATIQUES={
    "enfance-marche":{titre:"L'incident du marché",plans:[
      "Au milieu des voix des marchands, une caisse s'écrase sur les pavés.",
      "L'androïde de livraison reste immobile tandis que la foule se retourne.",
      "Ton geste à dix ans marque le début d'un caractère que tu construis toi-même."
    ]},
    "enfance-hopital":{titre:"Le camarade oublié",plans:[
      "La pluie trace des reflets sur les vitres de l'hôpital.",
      "Un enfant attend, seul, sous la lumière pâle de l'entrée.",
      "Il se rappellera peut-être de la manière dont tu as réagi."
    ]},
    "enfance-guilde":{titre:"La porte scellée",plans:[
      "La Guilde paraît immense vue à hauteur d'enfant.",
      "Derrière les gardes, une porte interdite émet une lumière inexplicable.",
      "Ce que tu as choisi de faire restera dans ton histoire."
    ]},
    "premiere-magie":{titre:"Le jour où le ciel s'est ouvert",plans:[
      "Le trafic ralentit. Les panneaux publicitaires s'éteignent l'un après l'autre.",
      "Une déchirure lumineuse ouvre le ciel; les androïdes signalent une anomalie impossible.",
      "Des racines d'un autre monde traversent les rues. Tu n'as que dix ans."
    ]},
    "rune-secrete":{titre:"Le murmure de la rune",plans:[
      "Au centre de la fissure, une rune s'allume dans une teinte que personne d'autre ne remarque.",
      "La lumière te répond. Une voix venue d'ailleurs prononce un nom : Vaelthar.",
      "Quand tu te retournes, les témoins parlent de l'orage. Pas de la voix."
    ]},
    "vie-enfant":{titre:"Le monde à hauteur d'enfant",plans:[
      "Les avenues paraissent immenses, mais leurs portes ne te sont plus fermées.",
      "Un jeune aventurier pousse la porte du marché, une arme à sa taille.",
      "Cette vie peut continuer ici : c'est toi qui décides quand elle change."
    ]},
    "dix-ans-plus-tard":{titre:"La ville après la magie",plans:[
      "Les années passent. Les premières fissures deviennent des portails surveillés.",
      "Les experts humains et androïdes discutent sous les enseignes de la Guilde.",
      "Tu as grandi, mais rien de ce que tu as vécu enfant n'a disparu."
    ]},
    "premiere-mort":{titre:"La première boucle",plans:[
      "Une alarme éclate. Une créature traverse le portail devant toi.",
      "Le monde s'éteint sur un souvenir de ton enfance.",
      "Dans le noir, le temps refuse de s'arrêter."
    ]},
    "mort-enfant":{titre:"Une enfance qui recommence",plans:[
      "Le combat est fini. Le décor s'efface, mais les souvenirs persistent.",
      "Tu ouvres les yeux : ta chambre, ton corps de dix ans, le même soleil.",
      "Pour la première fois, quelque chose d'impossible flotte devant toi."
    ]},
    "premier-statut":{titre:"La fenêtre qui ne devrait pas exister",plans:[
      "Dans la chambre, un reflet traverse le mur sans laisser de trace.",
      "Une fenêtre translucide s'affiche; ses chiffres sont incomplets.",
      "Tout en haut, un symbole semble clignoter pour un spectateur invisible."
    ]},
    "premiere-foret":{titre:"Le royaume derrière le portail",plans:[
      "Les bruits de la ville disparaissent derrière des arbres immenses.",
      "Un roi elfe s'arrête près de l'endroit où tu es tombé.",
      "Le Cœur de la Forêt pulse; ce monde ignore encore ton histoire."
    ]},
    "premier-donjon":{titre:"L'épreuve des Ombres",plans:[
      "La dernière Ombre s'effondre dans une poussière noire.",
      "Le portail change de couleur et le silence gagne la salle.",
      "Ta victoire laisse une trace dans le système qui te suit."
    ]},
    "observatrices":{titre:"Les regards au-delà du temps",plans:[
      "Entre deux battements de cœur, le monde s'immobilise.",
      "Des silhouettes se reflètent dans une surface sans fond.",
      "Une voix murmure : « Les mortels ne devraient pas pouvoir recommencer. »"
    ]}
  };
  function debloquerCinematique(id){
    if(!CINEMATIQUES[id]||state.cinematiquesDebloquees.includes(id))return false;
    state.cinematiquesDebloquees.push(id);
    onChange();
    return true;
  }
  function jouerCinematique(id,plan=0){
    if(!state.cinematiquesDebloquees.includes(id))return false;
    const sequence=CINEMATIQUES[id];
    if(!sequence)return false;
    if(plan===0){
      if(!state.cinematiquesVisionnees.includes(id)){
        state.cinematiquesVisionnees.push(id);
        onChange();
      }
    }
    const dernier=plan===sequence.plans.length-1;
    show("CINÉMATIQUE · PLAN "+(plan+1)+"/"+sequence.plans.length,
      sequence.titre,sequence.plans[plan],
      [{label:dernier?"Reprendre l'aventure":"Plan suivant",
        action:dernier?close:()=>jouerCinematique(id,plan+1)}]);
    panel.setAttribute("data-cinematique","oui");
    return true;
  }
  function cinematiquesDisponibles(){
    return state.cinematiquesDebloquees
      .filter(id=>!!CINEMATIQUES[id])
      .map(id=>({id,titre:CINEMATIQUES[id].titre,
        visionnee:state.cinematiquesVisionnees.includes(id)}));
  }
  const panel=document.createElement("section");
  panel.id="recitRPG";
  panel.hidden=true;
  panel.setAttribute("role","dialog");
  panel.setAttribute("aria-modal","true");
  panel.setAttribute("aria-label","Scène de l'histoire");
  panel.innerHTML=
    '<div class="recitVoile"></div><div class="recitCadre">'+
    '<div class="recitSurTitre" id="recitChapitre"></div>'+
    '<div class="recitLocuteur" id="recitLocuteur"></div>'+
    '<p class="recitContenu" id="recitContenu"></p>'+
    '<div class="recitChoix" id="recitChoix"></div>'+
    '</div>';
  document.body.appendChild(panel);
  const el=id=>panel.querySelector("#"+id);
  const book=document.createElement("button");
  book.id="chroniqueBouton";
  book.type="button";
  book.textContent="☷";
  book.setAttribute("aria-label","Journal des vies et des rencontres");
  book.title="Chronique des vies";
  document.querySelector("#hud .identite").appendChild(book);
  const journal=document.createElement("section");
  journal.id="chroniqueRPG";
  journal.hidden=true;
  journal.setAttribute("role","dialog");
  journal.setAttribute("aria-label","Journal des vies");
  journal.innerHTML='<div class="chroniqueInterne"><header class="chroniqueEntete">'+
    '<h2>CHRONIQUE DES VIES</h2><button id="quitterChronique" aria-label="Fermer">✕</button></header>'+
    '<div class="chroniqueTexte" id="chroniqueContenu"></div></div>';
  document.body.appendChild(journal);
  function noter(texte){
    state.chroniques.push({vie:state.mortsObservees+1,texte});
    if(state.chroniques.length>120)state.chroniques.splice(0,state.chroniques.length-120);
    onChange();
  }
  function modifier(fn){fn(state);onChange();}
  function branche(id,description){
    if(!state.branchesDecouvertes.some(x=>x.id===id)){
      state.branchesDecouvertes.push({id,description,vie:state.mortsObservees+1});
      onChange();
    }
  }
  function trait(nom,lieu,description){
    modifier(s=>{
      s.enfance.personnalite[nom]+=1;
      s.enfance.visites.push(lieu);
    });
    branche("enfance-"+lieu,description);
    debloquerCinematique("enfance-"+lieu);
    noter("Enfance : "+description+".");
  }
  function personnaliteDominante(){
    const traits=state.enfance.personnalite;
    return Object.keys(traits).sort((a,b)=>traits[b]-traits[a])[0];
  }
  function show(chapitre,locuteur,texte,choices){
    active=true;
    panel.hidden=false;
    el("recitChapitre").textContent=chapitre;
    el("recitLocuteur").textContent=locuteur;
    el("recitContenu").textContent=texte;
    const container=el("recitChoix");
    container.replaceChildren();
    choices.forEach((choice,index)=>{
      const b=document.createElement("button");
      b.type="button";
      b.className="recitOption";
      b.textContent=choice.label;
      b.addEventListener("click",()=>{
        // Close before invoking an action; a follow-up scene can reopen it.
        container.querySelectorAll("button").forEach(button=>button.disabled=true);
        close();
        choice.action?.();
      },{once:true});
      container.appendChild(b);
    });
  }
  function close(){active=false;panel.hidden=true;panel.setAttribute("data-cinematique","non");}
  function texteLibre(t){
    if(!Array.isArray(t))return "";
    return t.map(x=>typeof x==="string"?x:"").filter(Boolean).join(" ");
  }
  function sectionJournal(title,lines) {
    const h=document.createElement("h3");h.textContent=title;
    const p=document.createElement("p");p.textContent=texteLibre(lines);
    const target=journal.querySelector("#chroniqueContenu");
    target.append(h,p);
  }
  function afficherJournal() {
    if(active)return;
    const target=journal.querySelector("#chroniqueContenu");
    target.replaceChildren();
    sectionJournal("LES VIES",[
      "Vies vécues : "+(state.mortsObservees+1)+".",
      "Première mort : "+(state.prologueTermine?"survenue à 20 ans dans le monde humain.":"à découvrir."),
      "Les souvenirs traversent les retours temporels ; les capacités doivent être reconquises."
    ]);
    if(state.enfance.visites.length){
      const traits={empathie:"attention aux autres",audace:"audace",curiosite:"curiosité",prudence:"prudence"};
      sectionJournal("ENFANCE ET CARACTÈRE",[
        "Caractère forgé par tes actes : "+traits[personnaliteDominante()]+".",
        "Souvenirs vécus : "+state.enfance.visites.length+" événement(s)."
      ]);
    }
    const visibles=cinematiquesDisponibles();
    if(visibles.length){
      sectionJournal("CINÉMATIQUES DÉCOUVERTES",[
        visibles.length+" souvenir(s) filmés débloqué(s). Aucune scène encore inconnue n'est affichée."
      ]);
      for(const film of visibles){
        const bouton=document.createElement("button");
        bouton.type="button";
        bouton.className="recitOption";
        bouton.textContent=(film.visionnee?"Revoir : ":"Visionner : ")+film.titre;
        bouton.addEventListener("click",()=>{
          fermerJournal();
          jouerCinematique(film.id);
        });
        target.append(bouton);
      }
    }
    if(state.branchesDecouvertes.length){
      sectionJournal("CHEMINS DÉCOUVERTS",state.branchesDecouvertes.map(x=>
        "Vie "+x.vie+" : "+x.description+"."));
    }
    sectionJournal("CHOIX PERSONNELS",[
      "Première réaction : "+(state.choix.premiereVie||"inconnue")+".",
      "Face au secret : "+(state.choix.revelation||"indécis")+".",
      "Cœur de la Forêt éternelle : "+state.artefacts.coeurForet+".",
      "Avec la princesse : "+(state.choix.princesse||"rencontre à venir")+"."
    ]);
    sectionJournal("RENCONTRES",[
      "Vaelthar : "+(state.rencontres.vaelthar?"rencontré":"inconnu")+
        " · confiance "+state.relations.vaelthar+".",
      "Princesse elfique : "+(state.rencontres.princesse?"rencontrée":"inconnue")+
        " · confiance "+state.relations.princesse+".",
      "Donjons réussis : "+state.donjonsTermines+"."
    ]);
    sectionJournal("MYSTÈRES",[
      state.evenements.tour?
        "Une ancienne Tour relie des mondes dont les frontières restent mystérieuses.":
        "La Tour et les autres mondes n'ont pas encore été découverts.",
      state.evenements.regardDivin?
        "Une sensation persistante laisse penser que des êtres supérieurs observent les événements.":
        "L'origine de la bénédiction est inconnue.",
      state.evenements.mereSait?
        "La mère du héros a fini par comprendre les nombreuses vies qu'il a traversées.":
        "Certains proches pourraient un jour découvrir la vérité."
    ]);
    const h=document.createElement("h3");h.textContent="ÉVÉNEMENTS MÉMORISÉS";target.append(h);
    const list=document.createElement("ol");
    for(const entry of state.chroniques.slice(-24).reverse()){
      const li=document.createElement("li");li.textContent="Vie "+entry.vie+" · "+entry.texte;list.append(li);
    }
    target.append(list);
    const revivre=document.createElement("button");
    revivre.className="recitOption";
    revivre.type="button";
    revivre.textContent="Revoir le souvenir de la première mort";
    revivre.addEventListener("click",revoirPremiereVie);
    if(state.prologueTermine)target.append(revivre);
    journal.hidden=false;
    journalOpen=true;
  }
  function fermerJournal(){journal.hidden=true;journalOpen=false;}
  book.addEventListener("click",()=>journalOpen?fermerJournal():afficherJournal());
  journal.querySelector("#quitterChronique").addEventListener("click",fermerJournal);
  function restored(data,existingRun=2){
    const fresh=initialiserHistoire();
    if(data?.version===2){
      state={...fresh,...data,
        choix:{...fresh.choix,...data.choix},
        relations:{...fresh.relations,...data.relations},
        artefacts:{...fresh.artefacts,...data.artefacts},
        evenements:{...fresh.evenements,...data.evenements},
        rencontres:{...fresh.rencontres,...data.rencontres},
        enfance:{...fresh.enfance,...data.enfance,
          visites:Array.isArray(data.enfance?.visites)?data.enfance.visites:[],
          personnalite:{...fresh.enfance.personnalite,...data.enfance?.personnalite}},
        branchesDecouvertes:Array.isArray(data.branchesDecouvertes)?data.branchesDecouvertes.slice(-120):[],
        cinematiquesDebloquees:Array.isArray(data.cinematiquesDebloquees)?
          [...new Set(data.cinematiquesDebloquees.filter(id=>Object.hasOwn(CINEMATIQUES,id)))]:[],
        cinematiquesVisionnees:Array.isArray(data.cinematiquesVisionnees)?
          [...new Set(data.cinematiquesVisionnees.filter(id=>
            data.cinematiquesDebloquees?.includes(id)&&Object.hasOwn(CINEMATIQUES,id)))]:[],
        indices:{...fresh.indices,...data.indices},
        chroniques:Array.isArray(data.chroniques)?data.chroniques.slice(-120):[]
      };
    }else if(existingRun>=2){
      // A player with an earlier V9 save has already begun at age 10:
      // respect that save instead of forcing the entire prologue again.
      fresh.prologueTermine=true;
      fresh.mortsObservees=Math.max(1,existingRun-1);
      fresh.chroniques=[{vie:1,texte:"Souvenirs restaurés depuis l'ancienne sauvegarde."}];
      state=fresh;
    }else state=fresh;
  }
  function enfanceActive(){
    return !state.prologueTermine && !state.enfance.terminee;
  }
  function debutPremiereVie() {
    if(!enfanceActive())return;
    show("PROLOGUE · UNE ENFANCE ORDINAIRE","LA CITÉ · 10 ANS",
      "Tu as dix ans. Dans la ville, humains et androïdes vivent côte à côte. Tu peux te déplacer librement, parler aux habitants et découvrir trois lieux : le marché, l'hôpital et la Guilde. Tes décisions forgeront ta personnalité. Pour l'instant, la magie n'existe que dans les vieilles histoires, et aucune fenêtre de statut n'apparaît.",
      [{label:"Sortir explorer la ville",action:()=>{
        branche("premier-pas","Premiers pas dans la cité");
        noter("À dix ans, le héros a commencé à explorer sa ville.");
      }}]);
  }
  function visiterLieuEnfance(id){
    if(!enfanceActive())return false;
    const lieux=["marche","hopital","guilde"];
    if(!lieux.includes(id))return false;
    if(state.enfance.visites.includes(id)){
      show("ENFANCE · SOUVENIR","UN LIEU DÉJÀ VISITÉ",
        "Tu connais déjà cet endroit. Tes décisions y ont laissé une trace. Tu peux encore explorer la ville.",
        [{label:"Reprendre la promenade",action:close}]);
      return true;
    }
    if(id==="marche"){
      show("ENFANCE · LE MARCHÉ","UN ANDROÏDE DÉSEMPARÉ",
        "Un androïde de livraison renverse la caisse d'un commerçant. Les passants protestent. L'androïde répète qu'il n'a pas été programmé pour résoudre un conflit humain. Que fais-tu ?",
        [
          {label:"Aider le commerçant à ramasser les marchandises",action:()=>{
            trait("empathie","marche","Tu as aidé un inconnu au marché");
          }},
          {label:"Demander à l'androïde pourquoi il ne sait pas s'excuser",action:()=>{
            trait("curiosite","marche","Tu as interrogé un androïde sur ses émotions");
          }}
        ]);
    }else if(id==="hopital"){
      show("ENFANCE · L'HÔPITAL","LA PEUR D'UN CAMARADE",
        "Un camarade attend seul devant l'hôpital. Sa famille tarde à venir. Il essaie de cacher qu'il a peur. La ville continue de vivre autour de vous.",
        [
          {label:"Rester avec lui jusqu'à l'arrivée d'un proche",action:()=>{
            trait("empathie","hopital","Tu es resté auprès de ton camarade");
          }},
          {label:"Aller prévenir un adulte pour le mettre en sécurité",action:()=>{
            trait("prudence","hopital","Tu as choisi de demander de l'aide");
          }}
        ]);
    }else{
      show("ENFANCE · LA GUILDE","LE PORTAIL INTERDIT",
        "Devant la Guilde, des Chasseurs examinent une porte scellée. Un agent te demande de ne pas t'approcher. Une lueur étrange traverse pourtant le métal.",
        [
          {label:"T'approcher pour découvrir d'où vient la lumière",action:()=>{
            trait("audace","guilde","Tu as bravé l'interdiction de la Guilde");
            modifier(s=>s.indices.symbole=true);
          }},
          {label:"Observer les relevés des Chasseurs à distance",action:()=>{
            trait("curiosite","guilde","Tu as étudié les relevés mystérieux");
          }}
        ]);
    }
    return true;
  }
  function declencherMagieEnfance(){
    if(!enfanceActive())return false;
    if(state.enfance.visites.length<3){
      show("ENFANCE · LE TEMPS DE GRANDIR","LA PLACE CENTRALE",
        "Quelque chose t'attend, mais tu as encore des souvenirs à construire. Visite le marché, l'hôpital et la Guilde avant de revenir vers le portail de la place.",
        [{label:"Explorer davantage",action:close}]);
      return true;
    }
    if(!state.enfance.magieVue){
      show("CHAPITRE I · L'IMPOSSIBLE","LA PREMIÈRE MAGIE",
        "Une fissure lumineuse fend le ciel au-dessus de la place. Les diagnostics des androïdes s'affolent. Des racines brillantes surgissent d'un portail pourtant désactivé. Tu as dix ans. Rien de tout cela ne ressemble à une technologie connue. Tu n'as toujours aucune fenêtre de statut.",
        [
          {label:"Aider les habitants à quitter la place",action:()=>{
            modifier(s=>s.enfance.personnalite.empathie++);
            branche("magie-secours","Tu as protégé des habitants lors de la première magie");
            conclureEnfance();
          }},
          {label:"Observer la fissure pour comprendre son origine",action:()=>{
            modifier(s=>s.enfance.personnalite.curiosite++);
            branche("magie-observation","Tu as observé la première magie");
            conclureEnfance();
          }},
          ...(state.indices.symbole?[{label:"Toucher la rune que tu as vue à la Guilde",action:()=>{
            modifier(s=>{s.indices.symbole=true;s.enfance.personnalite.audace++;});
            branche("magie-secret","Tu as reconnu une rune avant les Chasseurs");
            conclureEnfance(true);
          }}]:[])
        ]);
      return true;
    }
    choixApresMagie();
    return true;
  }
  function choixApresMagie(){
    show("ENFANCE · CHOISIR SA VOIE","TON HISTOIRE, TON RYTHME",
      "La magie a surgi, mais tu n'es pas obligé de devenir adulte. Tu peux faire une vie entière en enfant, explorer, commercer et combattre.",
      [{label:"Jouer toute cette vie en restant enfant",action:entrerVieLibreEnfant},
       {label:"Passer volontairement à vingt ans",action:sceneTransitionAdulte}]);
  }
  function entrerVieLibreEnfant(){
    modifier(s=>{s.enfance.terminee=true;s.enfance.modeLibre=true;});
    branche("vie-enfant","Tu as choisi une aventure complète à dix ans");
    debloquerCinematique("vie-enfant");
    noter("Enfant aventurier : la Guilde, les portails, les marchands et les donjons deviennent accessibles.");
    show("CHAPITRE I · UNE VIE D'ENFANT","AVENTURE LIBRE",
      "Tu restes enfant. Tu peux désormais jouer toutes les activités du monde. Ta force, pas ton âge, détermine l'équipement utilisable. Tu grandiras seulement si tu le choisis.",
      [{label:"Commencer ma run enfant",action:close}]);
  }
  function proposerGrandir(){
    if(!state.enfance.modeLibre)return false;
    show("CHOIX LIBRE · LE TEMPS","GRANDIR OU RESTER ENFANT",
      "Aucun événement ne t'oblige à grandir. Tu peux continuer cette vie à dix ans, ou décider de passer à vingt ans.",
      [{label:"Rester enfant",action:close},
       {label:"Choisir de grandir à vingt ans",action:()=>{
         if(state.prologueTermine){
           modifier(s=>s.enfance.modeLibre=false);
           branche("grandir-libre","Tu as grandi de ton propre choix");
           onGrandir();
           show("DIX ANS PLUS TARD","UN ADULTE",
             "Tu as grandi et gardé tous tes souvenirs. Ta run continue sans mort imposée.",
             [{label:"Continuer",action:close}]);
         }else sceneTransitionAdulte();
       }}]);
    return true;
  }
  function premiereMortEnfant(run){
    if(state.prologueTermine)return;
    modifier(s=>{
      s.prologueTermine=true;
      s.mortsObservees=Math.max(s.mortsObservees,run-1);
      s.enfance.terminee=true;s.enfance.modeLibre=true;
    });
    branche("mort-enfant","Premier retour temporel après une mort à dix ans");
    debloquerCinematique("mort-enfant");
    debloquerCinematique("premier-statut");
    noter("La boucle a commencé en pleine enfance, sans passage obligé à l'âge adulte.");
    show("UNE SECONDE VIE · DIX ANS","UNE FENÊTRE INCONNUE",
      "Tu es mort dans ton aventure d'enfant. Tu reviens à dix ans avec tes souvenirs et, pour la première fois, une fenêtre de statut apparaît. Tu peux encore jouer cette nouvelle vie en restant enfant.",
      [{label:"Reprendre l'aventure à dix ans",action:close}]);
  }
  function conclureEnfance(secret=false){
    modifier(s=>s.enfance.magieVue=true);
    debloquerCinematique("premiere-magie");
    if(secret)debloquerCinematique("rune-secrete");
    noter(secret?
      "Une rune cachée a réagi à ta présence. Personne d'autre ne l'a vue.":
      "À dix ans, tu as assisté à l'irruption de la magie.");
    show(secret?"SCÈNE SECRÈTE · LA RUNE":"ENFANCE · APRÈS L'IMPOSSIBLE",
      secret?"UN MURMURE SOUS LE PORTAIL":"LE MONDE A CHANGÉ",
      secret?
        "Une voix inconnue prononce un nom : Vaelthar. Au même instant, la rune s'efface. Tu es le seul à avoir entendu ce nom.":
        "Les experts se disputent sur l'origine de l'événement. Des années passent, mais tes souvenirs et tes choix d'enfant restent avec toi. Le monde de ton enfance ne sera plus jamais tout à fait ordinaire.",
      [
        {label:"Rester enfant et explorer le monde",action:entrerVieLibreEnfant},
        {label:"Avancer dans l'histoire jusqu'à vingt ans",action:sceneTransitionAdulte}
      ]);
  }
  function sceneTransitionAdulte(){
    modifier(s=>{s.enfance.terminee=true;s.enfance.modeLibre=false;});
    branche("adulte","Tu as traversé les années après la première magie");
    debloquerCinematique("dix-ans-plus-tard");
    onGrandir();
    show("CHAPITRE II · DIX ANS PLUS TARD","LA CITÉ · 20 ANS",
      "Tu es devenu adulte. La magie s'est répandue, les androïdes tentent de la comprendre et des portails s'ouvrent dans toute la ville. Tes choix d'enfant ont façonné ton caractère. Mais tu ne peux toujours ni voyager dans le temps ni prévoir ce qui t'attend.",
      [
        {label:"Accourir pour aider lors d'une nouvelle alarme",action:()=>{
          modifier(s=>s.choix.premiereVie="courageux");
          branche("adulte-secours","Tu es accouru vers l'alarme");
          scenePremiereMort();
        }},
        {label:"Chercher l'origine de la défaillance des portails",action:()=>{
          modifier(s=>s.choix.premiereVie="prudent");
          branche("adulte-enquete","Tu as enquêté sur l'alarme");
          scenePremiereMort();
        }}
      ]);
  }
  function scenePremiereMort() {
    const dominant=personnaliteDominante();
    show("CHAPITRE II · LE DERNIER INSTANT","UNE PRÉSENCE INHUMAINE",
      "Une créature jaillit du portail. Malgré tout ce que tu as appris depuis ton enfance, tu n'es pas prêt. À vingt ans, ta première vie prend fin. Dans l'obscurité, tu retrouves un souvenir de tes dix ans : "+
      ({empathie:"la personne à qui tu as tendu la main.",audace:"la lumière interdite.",
        curiosite:"les questions restées sans réponse.",prudence:"le choix de protéger les autres."}[dominant]),
      [{label:"Ouvrir les yeux",action:()=>{
        modifier(s=>{
          s.prologueTermine=true;
          s.mortsObservees=Math.max(1,s.mortsObservees);
          s.chroniques.push({vie:1,texte:"Mort à vingt ans. La mémoire de l'enfance a traversé le temps."});
        });
        debloquerCinematique("premiere-mort");
        onFirstDeath();
        sceneReveil();
      }}]);
  }
  function sceneReveil() {
    debloquerCinematique("premier-statut");
    const souvenir=state.indices.symbole?" Le symbole de la Guilde te revient en mémoire.":"";
    show("CHAPITRE III · LA DEUXIÈME VIE","LE HÉROS · 10 ANS",
      "Tu te réveilles dix ans plus tôt. Tu te souviens de ton enfance, de la magie, de ta mort à vingt ans et de chacun de tes choix. Une fenêtre lumineuse « STATUT » apparaît pour la première fois. Personne d'autre ne semble la voir."+souvenir,
      [
        {label:"Garder ta deuxième vie secrète",action:()=>{
          modifier(s=>s.choix.revelation="secret");
          branche("retour-secret","Tu as choisi le silence après ton premier retour");
          noter("Le héros a choisi de cacher son retour temporel.");
        }},
        {label:"Chercher une personne de confiance",action:()=>{
          modifier(s=>s.choix.revelation="confiance");
          branche("retour-confiance","Tu as décidé de chercher un confident");
          noter("Le héros cherche de l'aide pour comprendre son retour temporel.");
        }}
      ]);
  }
  function retourTemporel(run){
    // Historical memories remain; people of the new timeline have not
    // personally met the hero yet. Their trust must be earned again.
    const relationPrincesse=state.relations.princesse;
    const princesseConnue=state.evenements.princesseRencontree;
    if(princesseConnue&&relationPrincesse>=3){
      state.viesPartageesPrincesse=(state.viesPartageesPrincesse||0)+1;
    }
    state.artefacts.coeurForet="inconnu";
    state.evenements.foret=false;
    state.evenements.princesseRencontree=false;
    state.relations.vaelthar=0;
    state.relations.princesse=0;
    state.choix.coeur=null;
    state.choix.princesse=null;
    state.mortsObservees=Math.max(state.mortsObservees,run-1);
    noter("Retour temporel, vie "+run+" : le monde oublie le héros, mais pas ses souvenirs.");
    if(run>=5&&!state.evenements.regardDivin){
      modifier(s=>s.evenements.regardDivin=true);
      debloquerCinematique("observatrices");
      show("ENTRE LES VIES","UNE VOIX INCONNUE",
        "Pendant un instant hors du temps, des murmures résonnent : « Les mortels ne devraient pas pouvoir recommencer... » Puis tout disparaît. Il y a peut-être des spectateurs derrière ta bénédiction.",
        [{label:"Se réveiller",action:close}]);
    }
    if(run>=500&&!state.evenements.mereSait){
      modifier(s=>s.evenements.mereSait=true);
      noter("Après d'innombrables vies, sa mère commence enfin à comprendre son secret.");
      show("UNE VIE PARMI DES CENTAINES","LE SOUVENIR DE SA MÈRE",
        "Après tant de recommencements, tu ne portes plus seulement tes propres souvenirs. Ta mère reconnaît dans ton regard une fatigue impossible à expliquer pour ton âge. « Depuis combien de temps portes-tu tout ça, mon enfant ? »",
        [{label:"Lui répondre",action:()=>{
          noter("Le héros a partagé une partie de son fardeau avec sa mère.");
          close();
        }},{label:"L'étreindre sans rien dire",action:()=>{
          noter("Sa mère a compris sans recevoir d'explication.");
          close();
        }}]);
    }
  }
  function entrerMondeElfique() {
    if(state.evenements.foret)return;
    // The hero appears asleep, the king waits for several minutes before he stirs.
    show("CHAPITRE II · LA FORÊT ÉTERNELLE","AU-DELÀ DU MONDE HUMAIN",
      "Un passage instable t'a projeté dans une immense forêt d'un autre monde. Tu es inconscient, allongé dans l'herbe. Depuis près de dix minutes, un roi elfe aux traits imposants t'observe sans te réveiller. Il s'appelle Vaelthar. Dans ta main apparaît un artefact inconnu : le Cœur de la Forêt éternelle.",
      [{label:"Se réveiller et découvrir l'inconnu",action:sceneVaelthar}]);
  }
  function sceneVaelthar() {
    show("CHAPITRE II · LE ROI ELFE","VAELTHAR",
      "« Tu n'es pas de notre peuple. Et cet objet... je connais sa présence, mais pas ses secrets. Permettrais-tu que je l'examine ? » Le roi ne sait rien de tes vies antérieures. Le Cœur pulse doucement entre tes doigts.",
      [
        {label:"Lui confier le Cœur",action:()=>{
          modifier(s=>{
            s.choix.coeur="confié";
            s.artefacts.coeurForet="Vaelthar";
            s.relations.vaelthar+=3;
          });
          terminerVaelthar("Vaelthar accepte l'artefact avec précaution. « Je veillerai à ce qu'il ne tombe pas entre de mauvaises mains. »");
        }},
        {label:"Le laisser examiner sans le donner",action:()=>{
          modifier(s=>{
            s.choix.coeur="examiné";
            s.artefacts.coeurForet="héros";
            s.relations.vaelthar+=2;
          });
          terminerVaelthar("Vaelthar incline la tête. « Ta prudence t'honore. Nous pouvons apprendre ensemble. »");
        }},
        {label:"Refuser poliment",action:()=>{
          modifier(s=>{
            s.choix.coeur="conservé";
            s.artefacts.coeurForet="héros";
            s.relations.vaelthar-=1;
          });
          terminerVaelthar("Vaelthar recule légèrement. « C'est ton choix. Je ne t'arracherai pas cet objet. »");
        }}
      ]);
  }
  function terminerVaelthar(reponse) {
    modifier(s=>{
      s.evenements.foret=true;
      s.rencontres.vaelthar+=1;
    });
    noter("Rencontre avec Vaelthar. Cœur de la Forêt éternelle : "+state.artefacts.coeurForet+".");
    debloquerCinematique("premiere-foret");
    show("CHAPITRE II · UN ACCUEIL INCERTAIN","VAELTHAR",reponse+
      " Plus loin, une jeune guerrière elfe traverse la clairière. Il s'agit de sa cousine, la princesse du royaume.",
      [{label:"Explorer la clairière",action:close}]);
  }
  function parlerVaelthar() {
    if(!state.evenements.foret){entrerMondeElfique();return;}
    if(state.artefacts.coeurForet==="héros"){
      show("LE ROI ELFE","VAELTHAR",
        "« Je sens toujours le Cœur de la Forêt éternelle. Son pouvoir n'appartient ni à toi ni à moi seul. Veux-tu me le confier, maintenant ? »",
        [{label:"Le lui confier",action:()=>{
          modifier(s=>{s.artefacts.coeurForet="Vaelthar";s.relations.vaelthar+=2;});
          noter("Le Cœur de la Forêt éternelle a été confié à Vaelthar.");
        }},{label:"Le garder",action:()=>{
          noter("Le héros conserve le Cœur de la Forêt éternelle.");
        }}]);
    }else{
      show("LE ROI ELFE","VAELTHAR",
        "« Les anciens parlent de passages entre les mondes, et même d'une Tour capable de les relier. Je protégerai notre peuple, mais je ne peux prédire ton chemin. »",
        [{label:"Le remercier",action:()=>{modifier(s=>s.relations.vaelthar+=1);}}]);
    }
  }
  function parlerPrincesse(run,age) {
    if(!state.evenements.foret){entrerMondeElfique();return;}
    if(!state.evenements.princesseRencontree){
      modifier(s=>{s.evenements.princesseRencontree=true;s.rencontres.princesse+=1;});
      if(state.viesPartageesPrincesse>=2){
        show("UN SOUVENIR QUI N'APPARTIENT PAS À CETTE VIE","LA PRINCESSE ELFIQUE",
          "La princesse s'arrête devant toi, troublée. « Je ne t'ai jamais rencontré... et pourtant je me souviens de quelques instants que nous n'avons pas encore vécus. Tu es déjà revenu, n'est-ce pas ? » Seules les vies que vous avez réellement partagées semblent lui revenir.",
          [{label:"Lui raconter ce qu'elle a traversé avec toi",action:()=>{
            modifier(s=>{s.relations.princesse+=3;s.choix.princesse="souvenirs partagés";});
            noter("La princesse a retrouvé des fragments de vos vies partagées.");
          }},{label:"Préserver ses souvenirs fragiles",action:()=>{
            modifier(s=>{s.relations.princesse+=1;s.choix.princesse="discrétion";});
            noter("Le héros a choisi de ne pas bouleverser les souvenirs de la princesse.");
          }}]);
        return;
      }
      // Exact dialogue from the narrative design for the protagonist's second life.
      const msg=run===2?
        "Princesse : « Attends… Pourquoi il y a un deux à côté de ta bénédiction ? »\n\n"+
        "Héros : « Ah, ça ? Bah… c'est ma deuxième vie. »\n\n"+
        "Princesse : « Pardon ?! Comment ça, ta deuxième vie ?! »\n\n"+
        "Héros : « Bah, j'avais vingt ans, un monstre m'a tué et je me suis réveillé à dix ans. »\n\n"+
        "Princesse : « Attends, attends… Tu es en train de me dire que tu es déjà mort ?! »\n\n"+
        "Héros : « Ouais… C'était pas très agréable, d'ailleurs. »":
        "La princesse fixe le discret symbole qui semble te suivre. « Ce chiffre... Il change d'une vie à l'autre ? Tu es en train de me dire que tu as déjà vécu avant aujourd'hui ? »";
      show("CHAPITRE III · LE CHIFFRE IMPOSSIBLE","LA PRINCESSE ELFIQUE",
        msg,[{label:"Lui faire confiance",action:()=>{
          modifier(s=>{s.choix.princesse="confiance";s.relations.princesse+=3;});
          noter("La princesse a entendu parler des vies antérieures du héros.");
          scenePrincesseSuite(age);
        }},{label:"Lui demander de garder le secret",action:()=>{
          modifier(s=>{s.choix.princesse="discrétion";s.relations.princesse+=1;});
          noter("La princesse a accepté de garder le secret du chiffre.");
          scenePrincesseSuite(age);
        }}]);
      return;
    }
    show("UNE ALLIÉE POSSIBLE","LA PRINCESSE ELFIQUE",
      state.choix.princesse==="confiance"?
        "« J'ai repensé à ce que tu m'as raconté. Je ne comprends pas encore ta bénédiction... mais je veux comprendre ce que tu traverses. »":
        "« Je n'ai rien dit à Vaelthar au sujet de ce petit chiffre. Tu peux me faire confiance pour respecter ta parole. »",
      [{label:"Continuer l'exploration",action:close}]);
  }
  function scenePrincesseSuite(age) {
    const texte=age>=18?
      "La princesse t'observe longuement. « Nous aurons le temps de faire connaissance, peut-être dans une autre vie. Mais ne décide pas pour moi. »":
      "Elle s'agenouille pour se mettre à ta hauteur. « Tu portes de très vieux souvenirs pour quelqu'un de ton âge. Je ne te les demanderai pas tous aujourd'hui. »";
    show("CHAPITRE III · UNE CONFIANCE FRAGILE","LA PRINCESSE ELFIQUE",
      texte+" Sa magie des racines s'éveille doucement. À sa ceinture brille un sabre courbé qu'elle peut invoquer.",
      [{label:"Lui sourire",action:close}]);
  }
  function examinerTour(){
    if(!state.evenements.tour){
      modifier(s=>s.evenements.tour=true);
      noter("Découverte de ruines faisant allusion à la Tour et aux dimensions.");
    }
    show("MYSTÈRE · LES MONDES SUPERPOSÉS","UNE INSCRIPTION ANCIENNE",
      "Des glyphes évoquent une Tour qui relierait des civilisations, des royaumes et des êtres que certains appellent dieux. Tu ne peux pas encore emprunter ce passage. Les inscriptions semblent changer lorsque tu les regardes de trop près.",
      [{label:"Mémoriser les symboles",action:close}]);
  }
  function victoireDonjon(){
    state.donjonsTermines++;
    noter("Un donjon a été terminé. Les épreuves peuvent modifier les compétences acquises.");
    if(state.donjonsTermines===1){
      debloquerCinematique("premier-donjon");
      show("CHAPITRE I · LE PREMIER DONJON","UNE VICTOIRE QUI COMPTE",
        "Les trois Ombres sont tombées. Le portail s'ouvre enfin. Tu comprends que la force ne vient pas seulement du nombre inscrit dans la Fenêtre de statut, mais aussi de ce que tu décides d'apprendre.",
        [{label:"Revenir dans le monde humain",action:close}]);
    }
  }
  function revoirPremiereVie(){
    fermerJournal();
    show("SOUVENIR · PREMIÈRE VIE","LE MONDE HUMAIN · 20 ANS",
      "Avant ta deuxième vie, tu étais un jeune adulte de vingt ans. Une créature surgit dans les rues de la Cité des Portails. Tu meurs, mais le temps ne te laisse pas partir.",
      [{label:"Revoir le réveil",action:()=>{
        show("SOUVENIR · RETOUR DIX ANS EN ARRIÈRE","LE HÉROS · 10 ANS",
          "Tu ouvres les yeux avec les mains d'un enfant de dix ans. Tous les souvenirs de tes vingt années sont encore là. Une Fenêtre de statut que toi seul peux voir apparaît, et personne ne semble comprendre ce qui s'est passé.",
          [{label:"Reprendre l'aventure",action:close}]);
      }}]);
  }
  function objectif(region){
    if(!state.prologueTermine){
      const e=state.enfance;
      if(e.modeLibre)return "Vie libre à dix ans : explore la ville, les royaumes et les donjons.";
      if(e.terminee)return "Chapitre II : le destin de ta première vie.";
      if(e.magieVue)return "Retourne au portail de la place pour faire avancer l'histoire.";
      const noms={marche:"marché",hopital:"hôpital",guilde:"Guilde"};
      const reste=["marche","hopital","guilde"].filter(x=>!e.visites.includes(x));
      return reste.length?
        "Enfance : explore le "+reste.map(x=>noms[x]).join(", le ")+".":
        "Enfance : retourne vers le portail de la place centrale.";
    }
    if(region==="foret"){
      if(!state.evenements.foret)return "Une rencontre inattendue t'attend dans la forêt.";
      if(!state.evenements.princesseRencontree)return "Rencontrer la princesse elfique.";
      return "Explorer les ruines, parler au roi ou retourner dans la cité.";
    }
    if(region==="ville"&&!state.evenements.foret)return "Explorer la cité, la Guilde et le passage vers la forêt.";
    return "";
  }
  return {
    debutPremiereVie,visiterLieuEnfance,declencherMagieEnfance,enfanceActive,proposerGrandir,premiereMortEnfant,retourTemporel,entrerMondeElfique,parlerVaelthar,
    parlerPrincesse,examinerTour,victoireDonjon,objectif,show,close,
    isOpen:()=>active||journalOpen,snapshot:()=>JSON.parse(JSON.stringify(state)),
    restore:restored,afficherJournal,fermerJournal,
    revoirPremiereVie,jouerCinematique,cinematiquesDisponibles,
    get artefact(){return state.artefacts.coeurForet;},
    get donnees(){return state;}
  };
}
