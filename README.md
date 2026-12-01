# Le Prix d'Hier

Un jeu quotidien gratuit, en français : chaque jour, on devine un prix ou une valeur du passé
(CAC 40, Bitcoin, Livret A, baguette, timbre…). 5 essais, un indice « plus » ou « moins » après
chaque essai, et un score en émojis à partager. Pas de compte, pas de données personnelles.

Ceci n'est pas un conseil en investissement : c'est un jeu éducatif.

## Les fichiers

| Fichier | À quoi il sert |
| --- | --- |
| `index.html` | La page du jeu |
| `sources.html` | D'où viennent les chiffres, « ceci n'est pas un conseil », et les réponses des jours passés |
| `questions.js` | **La liste des 60 questions** : c'est le seul fichier à modifier pour ajouter ou corriger une question |
| `jeu.js` | La logique du jeu (essais, indices, partage, statistiques) |
| `style.css` | Les couleurs et la mise en page |
| `outils/verifier-questions.js` | Un petit contrôle qui vérifie que `questions.js` est bien rempli |

## Voir le jeu sur son ordinateur

1. Téléchargez le dépôt (sur GitHub : bouton vert **Code**, puis **Download ZIP**) et décompressez-le.
2. Double-cliquez sur `index.html`. Le jeu s'ouvre dans votre navigateur. C'est tout.

Astuce : ajoutez `?n=5` à la fin de l'adresse pour voir la question n°5 en aperçu
(cela ne compte pas dans vos statistiques).

## Mettre le jeu en ligne gratuitement

Le jeu est un site « statique » : de simples fichiers, sans serveur ni base de données.
Il peut donc être hébergé gratuitement.

### Option recommandée : Vercel (le dépôt peut rester privé)

1. Allez sur [vercel.com](https://vercel.com) et créez un compte avec **Continue with GitHub**.
2. Cliquez sur **Add New… → Project**, puis choisissez le dépôt `prix-hier` (autorisez l'accès si on vous le demande).
3. Ne changez aucun réglage (Framework Preset : **Other**) et cliquez sur **Deploy**.
4. Une minute plus tard, le jeu est en ligne à une adresse du type `prix-hier.vercel.app`.

Ensuite, chaque modification fusionnée dans la branche `main` est mise en ligne automatiquement.

### Autre option : GitHub Pages (le dépôt doit être public)

Avec un compte GitHub gratuit, GitHub Pages ne fonctionne qu'avec un dépôt public
(tout le monde pourra alors lire le code, réponses comprises).

1. Sur GitHub, dans le dépôt : **Settings → General**, tout en bas **Change visibility → Make public**.
2. **Settings → Pages** : dans « Branch », choisissez `main` et `/ (root)`, puis **Save**.
3. Après une ou deux minutes, le jeu est en ligne à `https://v4yjcmd9kn-code.github.io/prix-hier/`.

### Un nom de domaine à vous (facultatif)

Un nom comme `leprixdhier.fr` coûte environ 10 € par an. Vercel et GitHub Pages expliquent
comment le brancher dans leurs réglages (« Domains »).

## Ajouter ou corriger une question

Ouvrez `questions.js` (on peut le modifier directement sur GitHub avec l'icône crayon).
Chaque question est un bloc entre accolades `{ … }`, et le haut du fichier explique chaque champ.

- **Ajoutez les nouvelles questions à la fin** de la liste, jamais au milieu : la question du jour
  dépend de sa position, et insérer au milieu décalerait les jours suivants.
- Écrivez les nombres avec un point : `6922.33`, pas `6 922,33`.
- Mettez `verifie: true` seulement si vous avez vu le chiffre sur la source citée.

Le jeu a démarré le 1er décembre 2026 (question n°1). Avec 60 questions, la liste recommence
au début le 30 janvier 2027 : pensez à en ajouter d'ici là.

Pour contrôler le fichier (facultatif, il faut [Node.js](https://nodejs.org)) :

```
node outils/verifier-questions.js
```

## Données encore à vérifier

48 des 60 valeurs ont été vérifiées sur la source citée. Ces 12 valeurs sont connues et largement
citées, mais leur source officielle reste à confirmer. Elles sont marquées `verifie: false` :
le joueur voit un avertissement, et la page des sources les signale.

| N° | Question | Valeur |
| --- | --- | --- |
| 11 | Combien de francs valait 1 euro lors du passage à l'euro ? | 6,55957 F |
| 27 | Nombre maximum de bitcoins | 21 000 000 |
| 35 | Sommet du bitcoin en décembre 2017 | environ 19 700 $ |
| 38 | Record du baril de Brent en juillet 2008 | environ 147 $ |
| 40 | Dette publique de la France fin 2024 | environ 3 305 milliards € |
| 43 | Récompense par bloc à la création du bitcoin | 50 BTC |
| 46 | Prix de l'action FDJ pour les particuliers (2019) | 19,90 € |
| 49 | Sommet du Nasdaq le 10 mars 2000 | 5 048,62 points |
| 50 | Taux normal de TVA avant 2014 | 19,6 % |
| 51 | Seuil franchi par le bitcoin en décembre 2024 | 100 000 $ |
| 56 | Valeur de départ du CAC 40 (31 décembre 1987) | 1 000 points |
| 60 | Taux normal de TVA entre 1995 et 2000 | 20,6 % |

À noter aussi : les prix de la baguette sont des moyennes nationales, et le taux de crédit de
mars 2021 est la moyenne de l'Observatoire Crédit Logement/CSA, tous prêts confondus.

## Pour plus tard

- « L'Indice de la foule » : un vote quotidien « le CAC 40 va-t-il monter ou baisser ? ».
  Il demandera un petit serveur pour compter les votes ; il n'est pas construit ici.
- Une mesure d'audience respectueuse de la vie privée, si besoin un jour.
