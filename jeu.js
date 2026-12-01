/* Le Prix d'Hier : logique du jeu.
   Rien n'est envoyé sur Internet : la progression est gardée dans le navigateur (localStorage). */
(function () {
  "use strict";

  // Jour de lancement : la question n°1 tombe ce jour-là. Ne pas changer après la mise en ligne,
  // sinon les numéros des questions changent pour tout le monde.
  var DATE_LANCEMENT = "2026-12-01";
  var NB_ESSAIS = 5;
  var TOLERANCE_PAR_DEFAUT = 5; // en %, écart accepté pour gagner

  var questions = window.QUESTIONS || [];

  // ---------- Dates (toujours à l'heure de Paris) ----------
  function dateParis(d) {
    // Renvoie "AAAA-MM-JJ" pour la date d à Paris.
    return new Intl.DateTimeFormat("fr-CA", {
      timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit"
    }).format(d || new Date());
  }
  function joursEntre(a, b) {
    var ta = Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10));
    var tb = Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10));
    return Math.round((tb - ta) / 86400000);
  }
  function numeroDuJour() {
    return Math.max(1, joursEntre(DATE_LANCEMENT, dateParis()) + 1);
  }
  function questionNumero(n) {
    return questions[(n - 1) % questions.length];
  }

  // ---------- Nombres ----------
  function lireNombre(texte) {
    var t = String(texte).trim()
      .replace(/[\s  ]/g, "")
      .replace(/[€$%]/g, "")
      .replace("−", "-")
      .replace(",", ".");
    if (!/^-?\d*\.?\d+$/.test(t)) return NaN;
    return parseFloat(t);
  }
  function formater(nombre, decimales) {
    return nombre.toLocaleString("fr-FR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimales == null ? 2 : decimales
    });
  }

  // ---------- Évaluation d'un essai ----------
  function evaluer(q, valeur) {
    var ecart = Math.abs(valeur - q.reponse) / Math.abs(q.reponse);
    var tol = (q.tolerance == null ? TOLERANCE_PAR_DEFAUT : q.tolerance) / 100;
    var gagne = ecart <= tol;
    if (q.toleranceAbsolue != null && Math.abs(valeur - q.reponse) <= q.toleranceAbsolue + 1e-9) gagne = true;
    var niveau = gagne ? "gagne" : ecart <= 0.2 ? "chaud" : ecart <= 0.5 ? "tiede" : "froid";
    var sens = gagne ? "" : valeur < q.reponse ? "plus" : "moins";
    return { gagne: gagne, niveau: niveau, sens: sens };
  }
  var EMOJI = { gagne: "🟩", chaud: "🟨", tiede: "🟧", froid: "🟥" };
  var TEXTE_NIVEAU = { chaud: "chaud", tiede: "tiède", froid: "froid" };

  // ---------- Sauvegarde locale ----------
  function lire(cle, defaut) {
    try {
      var v = localStorage.getItem(cle);
      return v ? JSON.parse(v) : defaut;
    } catch (e) { return defaut; }
  }
  function ecrire(cle, valeur) {
    try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch (e) { /* navigation privée : tant pis */ }
  }

  // ---------- État de la partie ----------
  var params = new URLSearchParams(location.search);
  // ?n=12 permet de prévisualiser une question (sans toucher aux statistiques).
  var apercu = params.has("n") && +params.get("n") >= 1;
  var numero = apercu ? Math.floor(+params.get("n")) : numeroDuJour();
  var q = questionNumero(numero);
  var cleEssais = "prixhier-essais-" + numero;
  var essais = apercu ? [] : lire(cleEssais, []);

  var $ = function (id) { return document.getElementById(id); };

  function partieTerminee() {
    return essais.length >= NB_ESSAIS || essais.some(function (v) { return evaluer(q, v).gagne; });
  }
  function aGagne() {
    return essais.some(function (v) { return evaluer(q, v).gagne; });
  }

  // ---------- Affichage ----------
  function afficherQuestion() {
    $("numero").textContent = "Question n°" + numero + (apercu ? " (aperçu)" : "");
    $("categorie").textContent = q.categorie;
    $("question").textContent = q.question;
    $("consigne").textContent = q.consigne || "";
    $("unite").textContent = q.unite || "";
    document.title = "Le Prix d'Hier n°" + numero;
  }

  function afficherEssais() {
    var liste = $("essais");
    liste.innerHTML = "";
    for (var i = 0; i < NB_ESSAIS; i++) {
      var li = document.createElement("li");
      li.className = "essai";
      if (i < essais.length) {
        var r = evaluer(q, essais[i]);
        li.className += " rempli " + r.niveau;
        li.innerHTML =
          '<span class="pastille" aria-hidden="true"></span>' +
          '<span class="valeur"></span><span class="indice"></span>';
        li.querySelector(".valeur").textContent = formater(essais[i], 6) + (q.unite ? " " + q.unite : "");
        li.querySelector(".indice").textContent = r.gagne
          ? "Bravo !"
          : (r.sens === "plus" ? "⬆️ C'est plus" : "⬇️ C'est moins") + " · " + TEXTE_NIVEAU[r.niveau];
      } else {
        li.innerHTML = '<span class="pastille" aria-hidden="true"></span><span class="valeur">Essai ' + (i + 1) + "</span>";
      }
      liste.appendChild(li);
    }
  }

  function afficherFin() {
    var fini = partieTerminee();
    $("formulaire").hidden = fini;
    $("resultat").hidden = !fini;
    if (!fini) return;
    var gagne = aGagne();
    $("verdict").textContent = gagne
      ? (essais.length === 1 ? "Du premier coup, chapeau ! 🎩" : "Gagné en " + essais.length + " essais ! 🎉")
      : "Perdu, ce sera pour demain !";
    $("bonne-reponse").textContent = formater(q.reponse, 6) + (q.unite ? " " + q.unite : "");
    $("anecdote").textContent = q.anecdote || "";
    $("source").textContent = q.source.nom;
    $("source").href = q.source.url;
    $("avertissement-donnee").hidden = q.verifie !== false;
    $("message").textContent = "";
  }

  function texteDePartage() {
    var lignes = essais.map(function (v) {
      var r = evaluer(q, v);
      return EMOJI[r.niveau] + (r.sens === "plus" ? "⬆️" : r.sens === "moins" ? "⬇️" : "");
    });
    var score = aGagne() ? essais.length + "/" + NB_ESSAIS : "X/" + NB_ESSAIS;
    return "Le Prix d'Hier n°" + numero + " · " + score + "\n" +
      q.categorie + "\n" + lignes.join("\n") + "\n" +
      location.origin + location.pathname;
  }

  function partager() {
    var texte = texteDePartage();
    var bouton = $("btn-partager");
    function copie() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texte).then(function () {
          bouton.textContent = "Copié ! Collez-le où vous voulez";
        }, function () { window.prompt("Copiez ce texte :", texte); });
      } else {
        window.prompt("Copiez ce texte :", texte);
      }
    }
    if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
      navigator.share({ text: texte }).catch(function () {});
    } else {
      copie();
    }
  }

  // ---------- Compte à rebours jusqu'à minuit (Paris) ----------
  function compteARebours() {
    var maintenant = new Date();
    var heureParis = new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
    }).format(maintenant).split(":").map(Number);
    var restant = 86400 - (heureParis[0] * 3600 + heureParis[1] * 60 + heureParis[2]);
    var h = Math.floor(restant / 3600), m = Math.floor((restant % 3600) / 60), s = restant % 60;
    $("compte-a-rebours").textContent =
      String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    if (!apercu && numeroDuJour() !== numero) location.reload();
  }

  // ---------- Statistiques ----------
  function enregistrerResultat() {
    if (apercu) return;
    var stats = lire("prixhier-stats", { parties: 0, victoires: 0, serie: 0, record: 0, dernier: 0, distribution: [0, 0, 0, 0, 0] });
    if (stats.dernier === numero) return; // déjà compté
    stats.parties++;
    if (aGagne()) {
      stats.victoires++;
      stats.serie = stats.dernier === numero - 1 ? stats.serie + 1 : 1;
      stats.record = Math.max(stats.record, stats.serie);
      stats.distribution[essais.length - 1]++;
    } else {
      stats.serie = 0;
    }
    stats.dernier = numero;
    ecrire("prixhier-stats", stats);
  }

  function afficherStats() {
    var stats = lire("prixhier-stats", { parties: 0, victoires: 0, serie: 0, record: 0, dernier: 0, distribution: [0, 0, 0, 0, 0] });
    // Une série s'arrête si on a raté un jour.
    var serie = stats.dernier >= numeroDuJour() - 1 ? stats.serie : 0;
    $("stat-parties").textContent = stats.parties;
    $("stat-victoires").textContent = stats.parties ? Math.round((100 * stats.victoires) / stats.parties) : 0;
    $("stat-serie").textContent = serie;
    $("stat-record").textContent = stats.record;
    var max = Math.max.apply(null, stats.distribution.concat([1]));
    var zone = $("distribution");
    zone.innerHTML = "";
    stats.distribution.forEach(function (nb, i) {
      var ligne = document.createElement("div");
      ligne.className = "barre" + (aGagne() && essais.length === i + 1 && !apercu ? " actuelle" : "");
      ligne.innerHTML = "<span>" + (i + 1) + "</span><span></span>";
      ligne.lastChild.textContent = nb;
      ligne.lastChild.style.width = Math.max(8, (100 * nb) / max) + "%";
      zone.appendChild(ligne);
    });
    $("fenetre-stats").showModal();
  }

  // ---------- Saisie ----------
  function soumettre(e) {
    e.preventDefault();
    if (partieTerminee()) return;
    var champ = $("reponse");
    var valeur = lireNombre(champ.value);
    if (isNaN(valeur)) {
      $("message").textContent = "Entrez un nombre, par exemple 1 234,5";
      return;
    }
    essais.push(valeur);
    if (!apercu) ecrire(cleEssais, essais);
    champ.value = "";
    var r = evaluer(q, valeur);
    $("message").textContent = r.gagne ? "" : (r.sens === "plus" ? "C'est plus !" : "C'est moins !") +
      " Encore " + (NB_ESSAIS - essais.length) + " essai" + (NB_ESSAIS - essais.length > 1 ? "s" : "") + ".";
    afficherEssais();
    if (partieTerminee()) {
      enregistrerResultat();
      afficherFin();
      setTimeout(afficherStats, 900);
    } else {
      champ.focus();
    }
  }

  // ---------- Démarrage ----------
  function demarrer() {
    if (!questions.length) {
      $("question").textContent = "Aucune question n'a été trouvée.";
      return;
    }
    afficherQuestion();
    afficherEssais();
    afficherFin();
    compteARebours();
    setInterval(compteARebours, 1000);

    $("formulaire").addEventListener("submit", soumettre);
    $("btn-partager").addEventListener("click", partager);
    $("btn-aide").addEventListener("click", function () { $("fenetre-aide").showModal(); });
    $("btn-stats").addEventListener("click", afficherStats);

    if (!lire("prixhier-deja-venu", false)) {
      ecrire("prixhier-deja-venu", true);
      $("fenetre-aide").showModal();
    }
  }

  // Exposé pour la page des sources et pour les tests.
  window.PrixHier = { numeroDuJour: numeroDuJour, questionNumero: questionNumero, lireNombre: lireNombre, evaluer: evaluer, formater: formater };

  if (document.getElementById("formulaire")) demarrer();
})();
