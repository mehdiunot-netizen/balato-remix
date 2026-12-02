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
  let saveCount=0,firstDeath=0;
  const s=createStorySystem({
    onChange:()=>saveCount++,
    onFirstDeath:()=>firstDeath++
  });
  const scene=document.body.children[0];
  const options=scene.querySelector("#recitChoix");
  function press(i=0){
    const button=options.children[i];
    assert.ok(button,"choice "+i+" must be available");
    button.events.click();
  }
  return {s,press,stats:()=>({saveCount,firstDeath})};
}
test("l'histoire garde ses principaux secrets sans les révéler",()=>{
  const data=initialiserHistoire();
  assert.equal(data.prologueTermine,false);
  assert.equal(data.artefacts.coeurForet,"inconnu");
  assert.equal(data.evenements.tour,false);
});
test("le prologue finit à 20 ans, commence la deuxième vie à 10 ans",()=>{
  const {s,press,stats}=simulate();
  s.debutPremiereVie();
  assert.equal(s.isOpen(),true);
  press(0);press(0);press(0);
  assert.equal(stats().firstDeath,1);
  assert.equal(s.donnees.prologueTermine,true);
  press(0);
  assert.equal(s.isOpen(),false);
  assert.equal(s.donnees.choix.revelation,"secret");
  assert.ok(stats().saveCount>1);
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
