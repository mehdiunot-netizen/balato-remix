/* Horloge et éclairage du monde — fonctions pures testables hors navigateur. */
export const DUREE_JOUR_MINUTES = 1440;
export const MINUTES_JEU_PAR_SECONDE = 1.0; // 24 minutes réelles pour une journée
// The adventure starts in late afternoon, close to the prologue's first night.
export const HEURE_DEPART = 17 * 60 + 30;

export function normaliserHeure(minutes) {
  if(!Number.isFinite(minutes))return HEURE_DEPART;
  return ((minutes % DUREE_JOUR_MINUTES)+DUREE_JOUR_MINUTES)%DUREE_JOUR_MINUTES;
}
export function avancerHeure(minutes,elapsedSeconds) {
  const dt=Number.isFinite(elapsedSeconds)?Math.min(Math.max(0,elapsedSeconds),.06):0;
  return normaliserHeure(minutes+dt*MINUTES_JEU_PAR_SECONDE);
}
export function lumiereDuJour(minutes) {
  const hour=normaliserHeure(minutes)/60;
  const smooth=(x)=>{const a=Math.max(0,Math.min(1,x));return a*a*(3-2*a);};
  // Sunrise 05h30-08h00; sunset 18h00-20h30.
  return smooth((hour-5.5)/2.5)*(1-smooth((hour-18)/2.5));
}
export function phaseDuJour(minutes) {
  const h=normaliserHeure(minutes)/60;
  if(h<5.5||h>=20.5)return "nuit";
  if(h<8)return "aube";
  if(h<18)return "jour";
  return "crépuscule";
}
export function afficherHeure(minutes) {
  const m=Math.floor(normaliserHeure(minutes));
  return String(Math.floor(m/60)).padStart(2,"0")+":"+
    String(m%60).padStart(2,"0");
}
