/* Le Prix d'Hier : la liste des questions.

   Une question par jour, dans l'ordre de cette liste (la 1re le jour du lancement, puis la 2e, etc.).
   Quand on arrive au bout, on recommence au début. Pour ajouter une question, copiez un bloc { ... },
   collez-le à la fin de la liste (avant le crochet « ] ») et modifiez-le. N'insérez pas au milieu :
   cela décalerait les questions des jours suivants.

   Champs :
   - categorie   : Bourse, Crypto, Épargne et taux, Économie, Matières premières, Vie quotidienne
   - question    : la question affichée
   - reponse     : la bonne valeur (un nombre, avec un point pour les décimales : 6922.33)
   - unite       : affichée à côté du nombre (€, $, F, %, points…)
   - tolerance   : (facultatif) écart accepté en % pour gagner. 5 % par défaut.
   - toleranceAbsolue : (facultatif) écart accepté en valeur. Ex. 0.1 pour un taux : 2,9 % ou 3,1 % gagnent si la réponse est 3 %.
   - consigne    : (facultatif) précision affichée sous la question
   - anecdote    : le petit texte qui s'affiche une fois la partie finie
   - source      : { nom, url } : d'où vient le chiffre
   - verifie     : true si le chiffre a été vérifié sur la source citée ; false s'il reste à confirmer
                   (un avertissement s'affiche alors au joueur et dans la page des sources).
*/
window.QUESTIONS = [
  {
    categorie: "Bourse",
    question: "Le 4 septembre 2000, en pleine bulle Internet, le CAC 40 bat un record de clôture. À combien de points ?",
    reponse: 6922.33,
    unite: "points",
    anecdote: "Ce record a tenu plus de 21 ans : il n'a été battu que le 2 novembre 2021.",
    source: { nom: "Moneyvox, « Le CAC 40 bat un record datant du 4 septembre 2000 »", url: "https://www.moneyvox.fr/bourse/actualites/86273/le-cac-40-bat-un-record-datant-du-4-septembre-2000" },
    verifie: true
  },
  {
    categorie: "Vie quotidienne",
    question: "Combien coûtait en moyenne une baguette de pain en France en 1985 ?",
    reponse: 2.6,
    unite: "F",
    consigne: "En francs de l'époque.",
    toleranceAbsolue: 0.15,
    anecdote: "Environ 2,60 francs, soit à peu près 0,40 € sans tenir compte de l'inflation. Le prix de la baguette n'est plus fixé par l'État depuis 1978.",
    source: { nom: "Fourastié-Sauvy, séries de prix d'après l'INSEE (10,40 F le kilo, soit 2,60 F les 250 g)", url: "https://stats.fourastie-sauvy.org/include/php/prd2pdf.php?prd=1391" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "Quel était le taux du Livret A en 1990 ?",
    reponse: 4.5,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "4,5 % de mai 1986 à février 1996. Dix ans sans bouger !",
    source: { nom: "Selectra, historique du taux du Livret A", url: "https://selectra.info/finance/guides/livrets-epargne/livret-a/historique" },
    verifie: true
  },
  {
    categorie: "Crypto",
    question: "Le 22 mai 2010, un programmeur achète deux pizzas en payant en bitcoins. Combien de bitcoins a-t-il donnés ?",
    reponse: 10000,
    unite: "BTC",
    anecdote: "C'est le premier achat connu d'un bien réel en bitcoins. Chaque 22 mai est devenu le « Bitcoin Pizza Day ».",
    source: { nom: "CoinDesk, « What Is Bitcoin Pizza Day? »", url: "https://www.coindesk.com/learn/what-is-bitcoin-pizza-day/" },
    verifie: true
  },
  {
    categorie: "Économie",
    question: "Quelle a été l'inflation en France en 2022 (hausse moyenne des prix sur l'année) ?",
    reponse: 5.2,
    unite: "%",
    toleranceAbsolue: 0.2,
    anecdote: "Du jamais vu depuis le milieu des années 1980, porté par l'énergie et l'alimentation.",
    source: { nom: "INSEE, L'essentiel sur l'inflation", url: "https://www.insee.fr/fr/statistiques/4268033" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "En décembre 1980, Apple entre en Bourse. À quel prix est vendue chaque action ?",
    reponse: 22,
    unite: "$",
    anecdote: "Avec les divisions d'actions successives, une action de 1980 en vaut aujourd'hui 224.",
    source: { nom: "Engadget, « 33 years ago today, Apple launched its IPO »", url: "https://www.engadget.com/2013/12/12/33-years-ago-today-apple-launched-its-ipo/" },
    verifie: true
  },
  {
    categorie: "Matières premières",
    question: "En janvier 1980, l'or atteint un sommet historique. Combien vaut alors une once d'or (31 g) ?",
    reponse: 850,
    unite: "$",
    anecdote: "Ce record nominal a tenu jusqu'en 2008. Corrigé de l'inflation, il n'a été dépassé que bien plus tard.",
    source: { nom: "Veracash, historique du cours de l'or", url: "https://www.veracash.com/fr/cours-or/prix-historique" },
    verifie: true
  },
  {
    categorie: "Vie quotidienne",
    question: "En 1900, à l'ouverture du métro de Paris, combien coûtait un ticket en 2e classe ?",
    reponse: 15,
    unite: "centimes",
    consigne: "En centimes de franc.",
    anecdote: "15 centimes de franc en 2e classe. Le ticket unique à 2,50 € pour tout le réseau francilien est arrivé en 2025.",
    source: { nom: "Sortir à Paris, histoire du ticket de métro", url: "https://www.sortiraparis.com/en/what-to-visit-in-paris/history-heritage/articles/307669-did-you-know-that-the-metro-ticket-originally-cost-15-centimes-a-look-back-at-its-history" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "Le jeudi 12 mars 2020, au début de la pandémie, le CAC 40 vit la pire séance de son histoire. De combien de % chute-t-il ?",
    reponse: 12.28,
    unite: "%",
    consigne: "Donnez la baisse en positif, par exemple 5 pour une baisse de 5 %.",
    anecdote: "Il termine à 4 044 points, en perdant 565 points en une seule journée.",
    source: { nom: "Moneyvox, « -12,28 % le jeudi 12 mars »", url: "https://www.moneyvox.fr/bourse/actualites/78668/bourse-de-paris-12,28-le-jeudi-12-mars-plus-forte-chute-de-histoire-du-cac-40" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "Quel est le taux le plus élevé de l'histoire du Livret A (au début des années 1980) ?",
    reponse: 8.5,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "8,5 % d'octobre 1981 à août 1983. Mais l'inflation dépassait alors 10 % : l'épargnant perdait quand même du pouvoir d'achat.",
    source: { nom: "Magnolia, historique du taux du Livret A", url: "https://www.magnolia.fr/placement/produits-epargne/reglementes/livret-a/historique" },
    verifie: true
  },
  {
    categorie: "Économie",
    question: "Combien de francs valait 1 euro lors du passage à l'euro ?",
    reponse: 6.55957,
    unite: "F",
    tolerance: 0.2,
    toleranceAbsolue: 0.01,
    consigne: "Le taux officiel, avec des décimales.",
    anecdote: "6,55957 francs exactement, un taux fixé pour toujours au 1er janvier 1999. Les pièces et billets sont arrivés le 1er janvier 2002.",
    source: { nom: "Règlement (CE) n° 2866/98 du Conseil", url: "https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:31998R2866" },
    verifie: false
  },
  {
    categorie: "Crypto",
    question: "Combien valait 1 bitcoin au tout début de l'année 2013 ?",
    reponse: 13,
    unite: "$",
    tolerance: 15,
    anecdote: "Environ 13 dollars. Il a dépassé les 1 000 dollars dès la fin de la même année.",
    source: { nom: "Nasdaq / Forbes Advisor, Bitcoin Price History 2009 to 2022", url: "https://www.nasdaq.com/articles/bitcoin-price-history-2009-to-2022" },
    verifie: true
  },
  {
    categorie: "Vie quotidienne",
    question: "En 1990, combien coûtait un timbre pour une lettre simple en France ?",
    reponse: 2.3,
    unite: "F",
    toleranceAbsolue: 0.1,
    consigne: "En francs de l'époque.",
    anecdote: "2,30 francs à partir de janvier 1990, soit environ 0,35 €.",
    source: { nom: "Wikipédia, Evolution of stamp prices in France", url: "https://en.wikipedia.org/wiki/Evolution_of_stamp_prices_in_France" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "En septembre 2023, la BCE porte son taux de dépôt à un niveau jamais vu. Lequel ?",
    reponse: 4,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "4 %, le plus haut depuis la création de l'euro. Quatre ans plus tôt, ce même taux était négatif (-0,5 %).",
    source: { nom: "Banque centrale européenne, décisions du 14 septembre 2023", url: "https://www.ecb.europa.eu/press/pr/date/2023/html/ecb.mp230914~aab39f8c21.fr.html" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "En novembre 2005, EDF entre en Bourse. Quel prix payent les particuliers pour une action ?",
    reponse: 32,
    unite: "€",
    anecdote: "32 € pour les particuliers, 33 € pour les investisseurs institutionnels. En 2023, l'État a racheté les actions restantes à 12 €.",
    source: { nom: "Euronext, résultat de l'offre EDF", url: "https://live.euronext.com/sites/default/files/EDF_Resultat_de_l_Offre_a_Prix_Ouvert_et_du_Placement_Global_Garanti_FR.pdf" },
    verifie: true
  },
  {
    categorie: "Économie",
    question: "Quelle a été l'inflation en France en 1974, après le premier choc pétrolier ?",
    reponse: 13.7,
    unite: "%",
    anecdote: "Environ 13,7 % en un an : les prix doublaient en à peine plus de 5 ans à ce rythme.",
    source: { nom: "Banque mondiale via FRED, inflation en France", url: "https://fred.stlouisfed.org/data/FPCPITOTLZGFRA" },
    verifie: true
  },
  {
    categorie: "Matières premières",
    question: "Le 20 avril 2020, le baril de pétrole américain (WTI) tombe à un niveau jamais vu en séance. Lequel ?",
    reponse: -37.63,
    unite: "$",
    consigne: "Oui, un nombre négatif est possible !",
    anecdote: "Les vendeurs payaient pour se débarrasser de leur pétrole, faute de place pour le stocker en plein confinement.",
    source: { nom: "La Libre Belgique, 20 avril 2020", url: "https://www.lalibre.be/economie/placements/2020/04/20/historique-le-prix-du-baril-du-petrole-cote-a-wall-street-passe-en-dessous-de-zero-dollar-C3QUM2DKQBDRPO3G3JB6RCDMHI/" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "En 1986, Microsoft entre en Bourse. À quel prix est vendue chaque action ?",
    reponse: 21,
    unite: "$",
    anecdote: "21 dollars. Bill Gates devient millionnaire sur le papier le jour même.",
    source: { nom: "TechCrunch, « A look back in IPO: Microsoft »", url: "https://techcrunch.com/2017/08/08/a-look-back-in-ipo-microsoft-the-software-success/" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "Quel est le montant maximum que l'on peut déposer sur un Livret A (hors intérêts) ?",
    reponse: 22950,
    unite: "€",
    tolerance: 2,
    anecdote: "22 950 € depuis 2013. Avant 2012, le plafond était de 15 300 €.",
    source: { nom: "Selectra, le Livret A", url: "https://selectra.info/finance/guides/livrets-epargne/livret-a/historique" },
    verifie: true
  },
  {
    categorie: "Vie quotidienne",
    question: "En 2002, l'année du passage à l'euro, combien coûtait en moyenne une baguette ?",
    reponse: 0.68,
    unite: "€",
    toleranceAbsolue: 0.04,
    anecdote: "Environ 68 centimes. Elle a dépassé 1 € en moyenne vers 2023.",
    source: { nom: "Fourastié-Sauvy, séries de prix d'après l'INSEE", url: "https://stats.fourastie-sauvy.org/include/php/prd2pdf.php?prd=1391" },
    verifie: true
  },
  {
    categorie: "Crypto",
    question: "En novembre 2021, le bitcoin atteint un record. Il vaut alors presque…",
    reponse: 69000,
    unite: "$",
    anecdote: "Près de 69 000 dollars. Un an plus tard, il était retombé sous les 17 000.",
    source: { nom: "Nasdaq / Forbes Advisor, Bitcoin Price History 2009 to 2022", url: "https://www.nasdaq.com/articles/bitcoin-price-history-2009-to-2022" },
    verifie: true
  },
  {
    categorie: "Économie",
    question: "En juillet 2008, l'euro atteint son record face au dollar. Combien de dollars pour 1 euro ?",
    reponse: 1.6038,
    unite: "$",
    toleranceAbsolue: 0.03,
    consigne: "Combien de dollars pour 1 euro.",
    anecdote: "1,60 dollar pour 1 euro, son record absolu, juste avant la faillite de Lehman Brothers.",
    source: { nom: "RTÉ, « Key euro-dollar moments »", url: "https://www.rte.ie/news/business/2022/0705/1308587-key-euro-dollar-moments" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "Le 9 mars 2009, au plus fort de la crise financière, jusqu'où descend le CAC 40 en séance ?",
    reponse: 2519.29,
    unite: "points",
    anecdote: "Il avait perdu près des deux tiers de sa valeur par rapport à 2007. Il a mis 12 ans à revenir à ses records.",
    source: { nom: "ConvexTrade, historique du CAC 40 en 2009", url: "https://convextrade.com/metrics/cac40/history/2009" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "Au 1er février 2020, le Livret A tombe à son plus bas historique. Quel taux ?",
    reponse: 0.5,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "0,5 % jusqu'en février 2022. Puis il est remonté jusqu'à 3 % en 2023.",
    source: { nom: "Selectra, historique du taux du Livret A", url: "https://selectra.info/finance/guides/livrets-epargne/livret-a/historique" },
    verifie: true
  },
  {
    categorie: "Vie quotidienne",
    question: "Combien coûte un ticket de métro à Paris depuis la réforme de janvier 2025 ?",
    reponse: 2.5,
    unite: "€",
    toleranceAbsolue: 0.05,
    anecdote: "2,50 € pour un trajet métro, train ou RER partout en Île-de-France. En 1900, c'était 15 centimes de franc.",
    source: { nom: "Wikipédia, Public transport fares in the Île-de-France", url: "https://www.wikiwand.com/en/articles/Public_transport_fares_in_the_%C3%8Ele-de-France" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "Le lundi 19 octobre 1987, le « lundi noir », de combien de % chute le Dow Jones en une séance ?",
    reponse: 22.6,
    unite: "%",
    consigne: "Donnez la baisse en positif.",
    anecdote: "22,6 % : la pire journée de l'histoire de Wall Street, pire encore que le krach de 1929.",
    source: { nom: "Federal Reserve History, Stock Market Crash of 1987", url: "https://www.federalreservehistory.org/essays/stock_market_crash_of_1987" },
    verifie: true
  },
  {
    categorie: "Crypto",
    question: "Combien de bitcoins existeront au maximum, selon les règles fixées dès le départ ?",
    reponse: 21000000,
    unite: "BTC",
    anecdote: "21 millions. Le dernier devrait être créé vers 2140.",
    source: { nom: "Bitcoin, le livre blanc de Satoshi Nakamoto et le code source", url: "https://bitcoin.org/fr/faq" },
    verifie: false
  },
  {
    categorie: "Économie",
    question: "Quelle a été l'inflation en France en 1980, après le second choc pétrolier ?",
    reponse: 13.6,
    unite: "%",
    anecdote: "Environ 13,6 %. Il a fallu attendre 1986 pour repasser sous les 3 %.",
    source: { nom: "Banque mondiale via FRED, inflation en France", url: "https://fred.stlouisfed.org/data/FPCPITOTLZGFRA" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "En 2004, Google entre en Bourse. À quel prix est vendue chaque action ?",
    reponse: 85,
    unite: "$",
    anecdote: "85 dollars, vendus par une enchère en ligne inhabituelle pour Wall Street.",
    source: { nom: "Vator, « How does Facebook's IPO compare to others? »", url: "https://vator.tv/n/26da" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "Au 1er août 2008, juste avant la crise, quel était le taux du Livret A ?",
    reponse: 4,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "4 %, son plus haut depuis 1990. Il est retombé à 1,25 % un an plus tard.",
    source: { nom: "Selectra, historique du taux du Livret A", url: "https://selectra.info/finance/guides/livrets-epargne/livret-a/historique" },
    verifie: true
  },
  {
    categorie: "Matières premières",
    question: "En 2011, l'or atteint un nouveau record. Combien vaut alors une once ?",
    reponse: 1922,
    unite: "$",
    anecdote: "Environ 1 920 dollars, en pleine crise de la dette en zone euro. Ce record a été battu en 2020.",
    source: { nom: "Veracash, historique du cours de l'or", url: "https://www.veracash.com/fr/cours-or/prix-historique" },
    verifie: true
  },
  {
    categorie: "Vie quotidienne",
    question: "En 2000, combien coûtait un timbre pour une lettre simple ?",
    reponse: 3,
    unite: "F",
    toleranceAbsolue: 0.1,
    consigne: "En francs de l'époque.",
    anecdote: "3 francs, un tarif en vigueur de 1996 à 2001, soit environ 0,46 €.",
    source: { nom: "Wikipédia, Evolution of stamp prices in France", url: "https://en.wikipedia.org/wiki/Evolution_of_stamp_prices_in_France" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "Le 15 mai 2024, le CAC 40 bat un nouveau record de clôture. À combien de points ?",
    reponse: 8239.99,
    unite: "points",
    anecdote: "Ce record de clôture a tenu jusqu'en octobre 2025.",
    source: { nom: "Fortuneo / AFP, 15 mai 2024", url: "https://bourse.fortuneo.fr/actualites/la-bourse-de-paris-finit-sur-un-nouveau-record-apres-l-inflation-americaine-9280394" },
    verifie: true
  },
  {
    categorie: "Économie",
    question: "Combien valait le SMIC horaire brut en 2020 ?",
    reponse: 10.15,
    unite: "€",
    toleranceAbsolue: 0.2,
    anecdote: "10,15 € de l'heure, soit 1 539,42 € brut par mois pour un temps plein.",
    source: { nom: "INSEE, Salaire minimum interprofessionnel de croissance", url: "https://www.insee.fr/fr/statistiques/1375188" },
    verifie: true
  },
  {
    categorie: "Crypto",
    question: "En décembre 2017, le bitcoin atteint un premier sommet très médiatisé. Il approche alors…",
    reponse: 19700,
    unite: "$",
    tolerance: 7,
    anecdote: "Près de 20 000 dollars selon les plateformes, avant de perdre plus de 80 % l'année suivante.",
    source: { nom: "Nasdaq / Forbes Advisor, Bitcoin Price History 2009 to 2022", url: "https://www.nasdaq.com/articles/bitcoin-price-history-2009-to-2022" },
    verifie: false
  },
  {
    categorie: "Épargne et taux",
    question: "En mars 2021, les crédits immobiliers sont presque gratuits. Quel est le taux moyen ?",
    reponse: 1.11,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "1,11 % en moyenne, tous types de prêts confondus. Fin 2023, il dépassait 4 %.",
    source: { nom: "Empruntis, Observatoire Crédit Logement/CSA, avril 2021", url: "https://www.empruntis.com/financement/actualites/2021/taux-immo-111-en-moyenne-selon-lobservatoire-credit-logementcsa-9621/" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "En 1997, Amazon entre en Bourse. À quel prix est vendue chaque action ?",
    reponse: 18,
    unite: "$",
    anecdote: "18 dollars. À l'époque, Amazon ne vendait que des livres.",
    source: { nom: "Vator, « How does Facebook's IPO compare to others? »", url: "https://vator.tv/n/26da" },
    verifie: true
  },
  {
    categorie: "Matières premières",
    question: "En juillet 2008, le baril de Brent atteint un record. Combien vaut-il ?",
    reponse: 147,
    unite: "$",
    anecdote: "Environ 147 dollars. Six mois plus tard, il était tombé sous les 40 dollars.",
    source: { nom: "À confirmer : valeur largement citée (Wikipédia, Prix du pétrole)", url: "https://fr.wikipedia.org/wiki/Prix_du_p%C3%A9trole" },
    verifie: false
  },
  {
    categorie: "Vie quotidienne",
    question: "Au 1er janvier 2024, combien coûte un timbre « lettre verte » ?",
    reponse: 1.29,
    unite: "€",
    toleranceAbsolue: 0.05,
    anecdote: "1,29 €. Le timbre rouge (lettre prioritaire) a disparu le 1er janvier 2023.",
    source: { nom: "Wikipédia, Evolution of stamp prices in France", url: "https://en.wikipedia.org/wiki/Evolution_of_stamp_prices_in_France" },
    verifie: true
  },
  {
    categorie: "Économie",
    question: "Fin 2024, à combien s'élève la dette publique de la France ?",
    reponse: 3305,
    unite: "milliards €",
    anecdote: "Environ 3 300 milliards d'euros, soit environ 113 % de tout ce que la France produit en un an.",
    source: { nom: "INSEE, dette et déficit publics en 2024", url: "https://www.insee.fr/fr/statistiques/8574703" },
    verifie: false
  },
  {
    categorie: "Épargne et taux",
    question: "En septembre 2019, la BCE fixe son taux de dépôt à un niveau record… dans l'autre sens. Lequel ?",
    reponse: -0.5,
    unite: "%",
    toleranceAbsolue: 0.05,
    consigne: "Un nombre négatif est possible.",
    anecdote: "-0,5 % : les banques payaient pour déposer leur argent à la BCE.",
    source: { nom: "Toutes les décisions de taux de la BCE depuis 1999 (eco3min)", url: "https://eco3min.fr/toutes-les-decisions-de-taux-bce-depuis-1999/" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "En mai 2012, Facebook entre en Bourse. À quel prix est vendue chaque action ?",
    reponse: 38,
    unite: "$",
    anecdote: "38 dollars. L'action a d'abord chuté de moitié avant de s'envoler.",
    source: { nom: "Vator, « How does Facebook's IPO compare to others? »", url: "https://vator.tv/n/26da" },
    verifie: true
  },
  {
    categorie: "Crypto",
    question: "À la création du bitcoin en 2009, combien de bitcoins recevait celui qui validait un bloc ?",
    reponse: 50,
    unite: "BTC",
    anecdote: "50 bitcoins. Cette récompense est divisée par deux environ tous les 4 ans : c'est le « halving ».",
    source: { nom: "Bitcoin.org, foire aux questions", url: "https://bitcoin.org/fr/faq" },
    verifie: false
  },
  {
    categorie: "Vie quotidienne",
    question: "En 2024, combien coûte en moyenne une baguette ?",
    reponse: 1.07,
    unite: "€",
    toleranceAbsolue: 0.05,
    anecdote: "Environ 1,07 €. En 1985, c'était 2,60 francs, soit environ 0,40 €.",
    source: { nom: "75 secondes, d'après l'INSEE et UFC-Que Choisir", url: "https://www.75secondes.fr/actualites/prix-de-la-baguette-de-pain-de-1900-a-aujourdhui" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "Au 1er février 2023, à quel taux est relevé le Livret A ?",
    reponse: 3,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "3 %, son plus haut depuis 2008, pour suivre l'inflation.",
    source: { nom: "Selectra, historique du taux du Livret A", url: "https://selectra.info/finance/guides/livrets-epargne/livret-a/historique" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "En novembre 2019, la Française des Jeux entre en Bourse. Quel prix payent les particuliers pour une action ?",
    reponse: 19.9,
    unite: "€",
    anecdote: "19,90 € pour les particuliers, qui ont été plus de 500 000 à en acheter.",
    source: { nom: "Ministère de l'Économie, succès de l'introduction en Bourse de la FDJ", url: "https://www.economie.gouv.fr/succes-souscription-introduction-bourse-fdj" },
    verifie: false
  },
  {
    categorie: "Économie",
    question: "Fin décembre 1998, l'euro naît. À combien de dollars est-il fixé pour son premier jour ?",
    reponse: 1.17,
    unite: "$",
    toleranceAbsolue: 0.02,
    consigne: "Combien de dollars pour 1 euro.",
    anecdote: "Environ 1,17 dollar. Il est ensuite tombé sous 0,83 dollar en octobre 2000.",
    source: { nom: "RTÉ, « Key euro-dollar moments »", url: "https://www.rte.ie/news/business/2022/0705/1308587-key-euro-dollar-moments" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "Quel taux rapporte un Plan d'épargne logement (PEL) ouvert en 2024 ?",
    reponse: 2.25,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "2,25 % brut. Le taux d'un PEL est fixé à l'ouverture et ne change plus ensuite.",
    source: { nom: "La finance pour tous, décembre 2023", url: "https://www.lafinancepourtous.com/2023/12/20/epargne-logement-le-taux-du-pel-passe-a-225-au-1er-janvier-2024/" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "Le 10 mars 2000, l'indice américain des valeurs technologiques Nasdaq atteint son sommet. À combien de points ?",
    reponse: 5048.62,
    unite: "points",
    anecdote: "Après l'éclatement de la bulle Internet, il a perdu près de 80 % et n'a retrouvé ce niveau qu'en 2015.",
    source: { nom: "À confirmer : valeur largement citée (Wikipédia, Bulle Internet)", url: "https://fr.wikipedia.org/wiki/Bulle_Internet" },
    verifie: false
  },
  {
    categorie: "Économie",
    question: "Depuis 2014, le taux normal de TVA est de 20 %. Quel était-il juste avant ?",
    reponse: 19.6,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "19,6 % depuis avril 2000. Il avait été de 20,6 % entre 1995 et 2000.",
    source: { nom: "À confirmer : Wikipédia, TVA en France", url: "https://fr.wikipedia.org/wiki/Taxe_sur_la_valeur_ajout%C3%A9e_en_France" },
    verifie: false
  },
  {
    categorie: "Crypto",
    question: "En décembre 2024, le bitcoin franchit pour la première fois un seuil symbolique. Lequel ?",
    reponse: 100000,
    unite: "$",
    tolerance: 1,
    anecdote: "100 000 dollars. Quinze ans plus tôt, il ne valait presque rien.",
    source: { nom: "À confirmer : valeur largement citée (Wikipédia, Bitcoin)", url: "https://fr.wikipedia.org/wiki/Bitcoin" },
    verifie: false
  },
  {
    categorie: "Épargne et taux",
    question: "En juin 2014, la BCE fait passer son taux de dépôt sous zéro pour la première fois. À combien ?",
    reponse: -0.1,
    unite: "%",
    toleranceAbsolue: 0.02,
    consigne: "Un nombre négatif est possible.",
    anecdote: "-0,1 %. Une première pour une grande banque centrale.",
    source: { nom: "Toutes les décisions de taux de la BCE depuis 1999 (eco3min)", url: "https://eco3min.fr/toutes-les-decisions-de-taux-bce-depuis-1999/" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "En 2010, Tesla entre en Bourse. À quel prix est vendue chaque action ?",
    reponse: 17,
    unite: "$",
    anecdote: "17 dollars (avant les divisions d'actions). Tesla ne vendait alors qu'un seul modèle, le Roadster.",
    source: { nom: "Benzinga, IPO de Microsoft, Apple, Amazon et Tesla", url: "https://benzinga.com/news/23/03/31184131/if-you-invested-10-000-in-microsoft-apple-amazon-and-tesla-when-the-companies-went-public-heres-how" },
    verifie: true
  },
  {
    categorie: "Économie",
    question: "En octobre 2000, l'euro touche son plus bas face au dollar. Combien de dollars pour 1 euro ?",
    reponse: 0.823,
    unite: "$",
    toleranceAbsolue: 0.02,
    anecdote: "Environ 0,82 dollar. Les banques centrales ont dû intervenir ensemble pour le soutenir.",
    source: { nom: "RTÉ, « Key euro-dollar moments »", url: "https://www.rte.ie/news/business/2022/0705/1308587-key-euro-dollar-moments" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "Au 1er août 2015, à quel taux tombe le Livret A ?",
    reponse: 0.75,
    unite: "%",
    toleranceAbsolue: 0.05,
    anecdote: "0,75 %, un record de faiblesse à l'époque. Il est resté à ce niveau près de 5 ans.",
    source: { nom: "Selectra, historique du taux du Livret A", url: "https://selectra.info/finance/guides/livrets-epargne/livret-a/historique" },
    verifie: true
  },
  {
    categorie: "Bourse",
    question: "Le CAC 40 a été créé avec une valeur de départ au 31 décembre 1987. Laquelle ?",
    reponse: 1000,
    unite: "points",
    anecdote: "1 000 points. Il a donc été multiplié par environ 8 en un peu plus de 35 ans (sans compter les dividendes).",
    source: { nom: "À confirmer : Euronext, CAC 40", url: "https://live.euronext.com/fr/product/indices/FR0003500008-XPAR" },
    verifie: false
  },
  {
    categorie: "Économie",
    question: "Combien valait le SMIC mensuel brut à temps plein en 2020 ?",
    reponse: 1539.42,
    unite: "€",
    anecdote: "1 539,42 € brut pour 151,67 heures par mois (35 heures par semaine).",
    source: { nom: "INSEE, Salaire minimum interprofessionnel de croissance", url: "https://www.insee.fr/fr/statistiques/1375188" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "Au 1er février 2025, à quel taux baisse le Livret A ?",
    reponse: 2.4,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "2,4 %, après deux ans à 3 %. Il est ensuite descendu à 1,7 % en août 2025.",
    source: { nom: "Selectra, historique du taux du Livret A", url: "https://selectra.info/finance/guides/livrets-epargne/livret-a/historique" },
    verifie: true
  },
  {
    categorie: "Épargne et taux",
    question: "En septembre 2023, à quel niveau la BCE porte-t-elle son principal taux directeur (taux de refinancement) ?",
    reponse: 4.5,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "4,5 %, son plus haut depuis 2001, pour freiner l'inflation.",
    source: { nom: "Toutes les décisions de taux de la BCE depuis 1999 (eco3min)", url: "https://eco3min.fr/toutes-les-decisions-de-taux-bce-depuis-1999/" },
    verifie: true
  },
  {
    categorie: "Économie",
    question: "Entre 1995 et 2000, quel était le taux normal de TVA en France ?",
    reponse: 20.6,
    unite: "%",
    toleranceAbsolue: 0.1,
    anecdote: "20,6 %, le plus haut taux normal de l'histoire de la TVA française.",
    source: { nom: "À confirmer : Wikipédia, TVA en France", url: "https://fr.wikipedia.org/wiki/Taxe_sur_la_valeur_ajout%C3%A9e_en_France" },
    verifie: false
  }
];
