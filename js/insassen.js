// 17.5 (Punkt 115, Luis: «kannst du einen button machen, in dem man entscheiden kann, ob man menschen in den fahrzeugen sieht oder nicht»): Schalter für Piloten und Gäste in allen Flugzeugen.
// Alle Leute-Netze benutzen eigene Stoffe, die hier angemeldet sind; umschalten heisst nur: diese Stoffe zeichnen oder nicht (wirkt sofort, auch bei abgestellten und fremden Flugzeugen).
const M=new Set();
export const LEUTE={value:1};// auch Uniform im Fenster-Shader der Linienflugzeuge (kabfenster.js)
export function leut(m){m.userData.leute=1;m.visible=LEUTE.value>.5;M.add(m);m.addEventListener('dispose',()=>M.delete(m));return m;}
export function zeigLeute(an){LEUTE.value=an?1:0;for(const m of M)m.visible=!!an;}
