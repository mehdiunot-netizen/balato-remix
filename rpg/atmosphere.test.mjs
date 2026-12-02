import test from "node:test";
import assert from "node:assert/strict";
import {
  HEURE_DEPART,normaliserHeure,avancerHeure,
  lumiereDuJour,phaseDuJour,afficherHeure
} from "./atmosphere.js";

test("horloge : heure de départ au crépuscule et format français",()=>{
  assert.equal(HEURE_DEPART,17*60+30);
  assert.equal(afficherHeure(HEURE_DEPART),"17:30");
  assert.equal(afficherHeure(75),"01:15");
  assert.equal(afficherHeure(1440),"00:00");
});
test("heure normalisée pour les sauvegardes, sans corruption",()=>{
  assert.equal(normaliserHeure(1455),15);
  assert.equal(normaliserHeure(-30),1410);
  assert.equal(normaliserHeure(NaN),HEURE_DEPART);
});
test("24h, aube, jour, crépuscule, nuit",()=>{
  assert.equal(phaseDuJour(0),"nuit");
  assert.equal(phaseDuJour(6*60),"aube");
  assert.equal(phaseDuJour(12*60),"jour");
  assert.equal(phaseDuJour(19*60),"crépuscule");
  assert.equal(phaseDuJour(22*60),"nuit");
  assert.equal(lumiereDuJour(0),0);
  assert.equal(lumiereDuJour(12*60),1);
  assert.equal(lumiereDuJour(24*60),0);
  assert.ok(lumiereDuJour(6*60)>0&&lumiereDuJour(6*60)<1);
  assert.ok(lumiereDuJour(19*60)>0&&lumiereDuJour(19*60)<1);
});
test("temps suspendu pendant dialogues et borné contre les sauts de frame",()=>{
  assert.equal(avancerHeure(100,0),100);
  assert.equal(avancerHeure(100,-12),100);
  assert.ok(Math.abs(avancerHeure(100,2)-100.06)<1e-8);
  assert.ok(avancerHeure(1439.98,.05)<1);
});
