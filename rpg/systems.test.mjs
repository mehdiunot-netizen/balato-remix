import test from "node:test";
import assert from "node:assert/strict";
import {
  RANGS, COMPETENCES, creerEtat, aCompetence, nomRang,
  rangEffectif, obtenirRang, progresserMaitrise,
  evoluerRangApresExploit, vaincreEnnemi, terminerDonjon, retourTemporel
} from "./systems.js";

test("exactement dix statistiques et trente compétences ordinaires", () => {
  const etat = creerEtat();
  assert.equal(Object.keys(etat.statistiques).length, 10);
  assert.equal(Object.keys(COMPETENCES).length, 33);
});

test("l'état d'alerte augmente absolument tous les grades d'un rang", () => {
  const etat = creerEtat();
  etat.competences.frappeConcentree.rang = RANGS.indexOf("Monarque");
  assert.equal(obtenirRang(etat, "frappeConcentree"), "Monarque");
  etat.alerte = true;
  assert.equal(obtenirRang(etat, "frappeConcentree"), "Grand Monarque");
  assert.equal(rangEffectif(0, true), 1);
  assert.equal(nomRang(RANGS.length + 2), "Au-delà +3");
});

test("maîtrise seule ne fait pas évoluer le grade sans exploit", () => {
  const etat = creerEtat();
  progresserMaitrise(etat, "frappeConcentree", 100);
  assert.equal(etat.competences.frappeConcentree.rang, 0);
  assert.equal(evoluerRangApresExploit(etat, "frappeConcentree"), true);
  assert.equal(etat.competences.frappeConcentree.rang, 1);
  assert.equal(evoluerRangApresExploit(etat, "frappeConcentree"), false);
});

test("donjon : récupérer une compétence à un grade différent", () => {
  const etat = creerEtat();
  const texte = terminerDonjon(etat, () => .8);
  assert.equal(aCompetence(etat, "pasVif"), true);
  assert.equal(etat.competences.pasVif.rang, 2);
  assert.match(texte, /rang C/);
});

test("assimilation : pouvoir de monstre déblocable par épreuve", () => {
  const etat = creerEtat();
  for (let i = 0; i < 4; i++) vaincreEnnemi(etat);
  assert.equal(aCompetence(etat, "griffeOmbre"), false);
  assert.match(vaincreEnnemi(etat), /Griffe d'ombre/);
  assert.equal(aCompetence(etat, "griffeOmbre"), true);
});

test("mort : mémoires de run, âge minimum et reconquête des pouvoirs", () => {
  const etat = creerEtat(8, 24);
  etat.competences.pasVif = { rang: 5, maitrise: 100 };
  const nouveau = retourTemporel(etat);
  assert.equal(nouveau.run, 9);
  assert.equal(nouveau.age, 14);
  assert.equal(aCompetence(nouveau, "pasVif"), false);
  assert.equal(retourTemporel(creerEtat(2, 10)).age, 10);
});
