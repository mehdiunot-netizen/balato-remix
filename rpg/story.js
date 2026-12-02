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
    chroniques:[]
  };
}
export function createStorySystem(config={}) {
  const onChange=config.onChange||(()=>{});
  const onFirstDeath=config.onFirstDeath||(()=>{});
  let state=initialiserHistoire();
  let active=false, journalOpen=false;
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
  function close(){active=false;panel.hidden=true;}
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
    target.append(revivre);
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
  function debutPremiereVie() {
    if(state.prologueTermine)return;
    show("PROLOGUE · PREMIÈRE VIE","LA CITÉ DES PORTAILS",
      "Tu as vingt ans. Dans cette ville moderne, les Chasseurs traversent chaque jour des portails vers des donjons. Ce soir-là, un bruit étrange retentit au bout de la rue. Personne ne sait encore qu'il changera ton destin.",
      [
        {label:"Aller voir ce qui se passe",action:()=>{
          modifier(s=>s.choix.premiereVie="courageux");
          scenePremiereMort();
        }},
        {label:"Passer par une autre rue",action:()=>{
          modifier(s=>s.choix.premiereVie="prudent");
          scenePremiereMort();
        }}
      ]);
  }
  function scenePremiereMort() {
    show("PROLOGUE · LE DERNIER INSTANT","UNE PRÉSENCE INHUMAINE",
      "Quelque chose de trop rapide pour être un humain surgit devant toi. Tu essaies de réagir. Une douleur brutale, puis le silence... À vingt ans, ta première vie s'achève. Pourtant, tes souvenirs refusent de disparaître.",
      [{label:"Ouvrir les yeux",action:()=>{
        modifier(s=>{
          s.prologueTermine=true;
          s.mortsObservees=Math.max(1,s.mortsObservees);
          s.chroniques.push({vie:1,texte:"Mort à vingt ans. Une bénédiction inconnue a réécrit le temps."});
        });
        onFirstDeath();
        sceneReveil();
      }}]);
  }
  function sceneReveil() {
    show("CHAPITRE I · LA DEUXIÈME VIE","LE HÉROS · 10 ANS",
      "Tu te réveilles dans le passé, dix années plus tôt. Tes mains sont celles d'un enfant de dix ans. Mais ton esprit se souvient du monstre, de la douleur, de tout. Devant toi, une fenêtre lumineuse apparaît : « STATUT ». Personne d'autre ne semble la voir.",
      [
        {label:"Garder cette bénédiction secrète",action:()=>{
          modifier(s=>s.choix.revelation="secret");
          noter("Le héros a choisi de cacher son retour temporel.");
          close();
        }},
        {label:"Chercher quelqu'un à qui en parler",action:()=>{
          modifier(s=>s.choix.revelation="confiance");
          noter("Le héros cherche à comprendre son retour temporel avec de l'aide.");
          close();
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
    if(!state.prologueTermine)return "Premier chapitre : découvrir le destin du héros.";
    if(region==="foret"){
      if(!state.evenements.foret)return "Une rencontre inattendue t'attend dans la forêt.";
      if(!state.evenements.princesseRencontree)return "Rencontrer la princesse elfique.";
      return "Explorer les ruines, parler au roi ou retourner dans la cité.";
    }
    if(region==="ville"&&!state.evenements.foret)return "Explorer la cité, la Guilde et le passage vers la forêt.";
    return "";
  }
  return {
    debutPremiereVie,retourTemporel,entrerMondeElfique,parlerVaelthar,
    parlerPrincesse,examinerTour,victoireDonjon,objectif,show,close,
    isOpen:()=>active||journalOpen,snapshot:()=>JSON.parse(JSON.stringify(state)),
    restore:restored,afficherJournal,fermerJournal,
    revoirPremiereVie,
    get artefact(){return state.artefacts.coeurForet;},
    get donnees(){return state;}
  };
}
