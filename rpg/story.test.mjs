import test from "node:test";
import assert from "node:assert/strict";
import { initialiserHistoire, createStorySystem } from "./story.js";

class FakeNode {
  constructor(tag="div"){
    this.tag=tag;this.children=[];this.hidden=false;
    this.attrs={};this.events={};this.textContent="";
    this.nodes={};this.disabled=false;this.style={};
  }
  setAttribute(a,v){this.attrs[a]=v;}
  appendChild(x){this.children.push(x);return x;}
  append(...items){items.forEach(x=>this.appendChild(x));}
  replaceChildren(...items){this.children=[];this.append(...items);}
  addEventListener(event,fn){this.events[event]=fn;}
  querySelector(sel){
    if(!this.nodes[sel])this.nodes[sel]=new FakeNode(sel);
    return this.nodes[sel];
  }
  querySelectorAll(){return this.children.filter(n=>n.tag==="button");}
}
function fakeDocument(){
  return {
    body:new FakeNode("body"),
    createElement:tag=>new FakeNode(tag),
    querySelector:sel=>new FakeNode(sel)
  };
}
function simulate(){
  globalThis.document=fakeDocument();
  let saveCount=0,firstDeath=0,grandir=0;
  const s=createStorySystem({
    onChange:()=>saveCount++,
    onFirstDeath:()=>firstDeath++,
    onGrandir:()=>grandir++
  });
  const scene=document.body.children[0];
  const options=scene.querySelector("#recitChoix");
  function press(i=0){
    const button=options.children[i];
    assert.ok(button,"choice "+i+" must be available");
    button.events.click();
  }
  return {s,press,stats:()=>({saveCount,firstDeath,grandir})};
}
test("l'histoire garde ses principaux secrets sans les révéler",()=>{
  const data=initialiserHistoire();
  assert.equal(data.prologueTermine,false);
  assert.equal(data.artefacts.coeurForet,"inconnu");
  assert.equal(data.evenements.tour,false);
});
test("on joue l'enfance avant de vivre la magie, puis la première mort",()=>{
  const {s,press,stats}=simulate();
  s.debutPremiereVie();
  assert.equal(s.isOpen(),true);
  assert.equal(s.enfanceActive(),true);
  press(0); // Sortir explorer la ville.
  s.visiterLieuEnfance("marche");press(0); // Aider le marchand.
  s.visiterLieuEnfance("hopital");press(1); // Appeler un adulte.
  s.visiterLieuEnfance("guilde");press(0); // Rune secrète.
  assert.deepEqual(s.donnees.enfance.visites,["marche","hopital","guilde"]);
  assert.equal(s.donnees.enfance.personnalite.empathie,1);
  assert.equal(s.donnees.enfance.personnalite.prudence,1);
  assert.equal(s.donnees.enfance.personnalite.audace,1);
  s.declencherMagieEnfance();press(2); // Scène secrète accessible grâce à la Guilde.
  assert.equal(s.donnees.enfance.magieVue,true);
  assert.ok(s.donnees.branchesDecouvertes.some(x=>x.id==="magie-secret"));
  press(1); // Grandir à vingt ans.
  assert.equal(stats().grandir,1);
  assert.equal(s.donnees.enfance.terminee,true);
  press(0); // Aller aider lors de l'alarme.
  press(0); // Mourir et revenir à dix ans.
  assert.equal(stats().firstDeath,1);
  assert.equal(s.donnees.prologueTermine,true);
  press(0); // Garder la deuxième vie secrète.
  assert.equal(s.isOpen(),false);
  assert.equal(s.donnees.choix.revelation,"secret");
  assert.ok(stats().saveCount>1);
});
test("les souvenirs d'enfance survivent à une sauvegarde",()=>{
  const {s,press}=simulate();
  s.debutPremiereVie();press(0);
  s.visiterLieuEnfance("marche");press(1);
  const copy=s.snapshot();
  const next=simulate().s;next.restore(copy,1);
  assert.deepEqual(next.donnees.enfance.visites,["marche"]);
  assert.equal(next.donnees.enfance.personnalite.curiosite,1);
  assert.equal(next.donnees.enfance.magieVue,false);
  assert.equal(next.donnees.branchesDecouvertes.some(x=>x.id==="magie-secret"),false);
});
test("Vaelthar, le Cœur, la princesse et les souvenirs se jouent",()=>{
  const {s,press}=simulate();
  s.restore(null,2);
  s.entrerMondeElfique();press(0);
  press(1);press(0); // Permit examination, keep the artifact.
  assert.equal(s.artefact,"héros");
  assert.equal(s.donnees.relations.vaelthar,2);
  s.parlerPrincesse(2,10);press(0);press(0);
  assert.equal(s.donnees.evenements.princesseRencontree,true);
  assert.equal(s.donnees.relations.princesse,3);
  s.retourTemporel(3);
  assert.equal(s.donnees.evenements.foret,false);
  assert.equal(s.donnees.relations.princesse,0);
  assert.equal(s.donnees.viesPartageesPrincesse,1);
  assert.equal(s.donnees.rencontres.princesse,1);
  const old=s.snapshot();
  const after=simulate().s;after.restore(old,3);
  assert.equal(after.donnees.viesPartageesPrincesse,1);
  assert.ok(after.donnees.chroniques.length>=3);
});
test("les anciennes parties restent valides sans perdre leur vie actuelle",()=>{
  const {s}=simulate();s.restore(undefined,8);
  assert.equal(s.donnees.prologueTermine,true);
  assert.equal(s.donnees.mortsObservees,7);
});

test("les scènes vécues débloquent leurs cinématiques, jamais les inconnues",()=>{
  const {s,press}=simulate();
  assert.equal(s.cinematiquesDisponibles().length,0);
  s.debutPremiereVie();press(0);
  s.visiterLieuEnfance("marche");press(0);
  assert.equal(s.cinematiquesDisponibles().some(c=>c.id==="enfance-marche"),true);
  assert.equal(s.cinematiquesDisponibles().some(c=>c.id==="premiere-magie"),false);
  assert.equal(s.jouerCinematique("observatrices"),false);
  assert.equal(s.jouerCinematique("enfance-marche"),true);
  press(0);press(0);press(0);
  assert.equal(s.cinematiquesDisponibles().find(c=>c.id==="enfance-marche").visionnee,true);
});
test("une cinématique cachée ne se révèle qu'après la voie secrète",()=>{
  const {s,press}=simulate();
  s.debutPremiereVie();press(0);
  s.visiterLieuEnfance("marche");press(1);
  s.visiterLieuEnfance("hopital");press(0);
  s.visiterLieuEnfance("guilde");press(1);
  s.declencherMagieEnfance();press(0);
  assert.equal(s.cinematiquesDisponibles().some(c=>c.id==="rune-secrete"),false);
  assert.equal(s.cinematiquesDisponibles().some(c=>c.id==="premiere-magie"),true);
  const copy=s.snapshot();
  const next=simulate().s;next.restore(copy,1);
  assert.equal(next.cinematiquesDisponibles().some(c=>c.id==="rune-secrete"),false);
  assert.equal(next.cinematiquesDisponibles().some(c=>c.id==="premiere-magie"),true);
});
