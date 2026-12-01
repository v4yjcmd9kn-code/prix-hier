// Vérifie que questions.js est bien formé. Lancer avec : node outils/verifier-questions.js
const fs = require("fs");
const path = require("path");
const window = {};
new Function("window", fs.readFileSync(path.join(__dirname, "..", "questions.js"), "utf8"))(window);
const qs = window.QUESTIONS;
let erreurs = 0;
const vues = new Set();
qs.forEach((q, i) => {
  const ou = `Question ${i + 1} (« ${String(q.question).slice(0, 40)}… »)`;
  for (const champ of ["categorie", "question", "unite", "anecdote"]) {
    if (typeof q[champ] !== "string" || !q[champ]) { console.log(`${ou} : champ « ${champ} » manquant`); erreurs++; }
  }
  if (typeof q.reponse !== "number" || !isFinite(q.reponse) || q.reponse === 0) { console.log(`${ou} : « reponse » doit être un nombre non nul`); erreurs++; }
  if (!q.source || !q.source.nom || !/^https:\/\//.test(q.source.url || "")) { console.log(`${ou} : « source » doit avoir un nom et une adresse https`); erreurs++; }
  if (typeof q.verifie !== "boolean") { console.log(`${ou} : « verifie » doit valoir true ou false`); erreurs++; }
  if (vues.has(q.question)) { console.log(`${ou} : question en double`); erreurs++; }
  vues.add(q.question);
});
const aVerifier = qs.filter((q) => q.verifie === false).length;
console.log(`${qs.length} questions, dont ${aVerifier} à vérifier. ${erreurs ? erreurs + " erreur(s)." : "Aucune erreur."}`);
process.exit(erreurs ? 1 : 0);
