# Mon Argent Cette Semaine

L'actualité économique qui touche ton portefeuille, chiffrée en euros pour ta situation.
Chaque lundi, une édition : la personne coche son profil (locataire, Livret A, crédit variable, enfants…) et ne voit que les actus qui la concernent, avec ce qu'elles changent pour elle sur un an.

- **Gratuit** : l'édition générale, le chiffre total de la semaine et le détail de l'actu la plus importante.
- **Abonné (4,90 €/mois ou 49 €/an)** : tous les montants, les calculs ajustables, la lettre personnalisée, les archives.

En plus : une page **Marchés en direct** (CAC 40, Euro Stoxx 50, DAX, S&P 500, Nasdaq, euro-dollar, pétrole, or, bitcoin, ether) avec graphiques interactifs en courbe ou en bougies, et un bandeau de cours sur tout le site. Pour chaque marché, un encadré explique ce que son mouvement change pour ton argent.

Le site fonctionne **tout de suite, sans aucun compte externe**, en « mode démo » : le paiement est simulé d'un clic. Chaque service (comptes, paiement, IA, e-mails) s'ajoute plus tard en recopiant des clés dans Vercel.

---

## 1. Mettre le site en ligne (15 minutes, gratuit)

1. Va sur **vercel.com** → « Sign up » → « Continue with GitHub ».
2. « Add New… » → « Project » → choisis le dépôt **prix-hier** → « Import ».
3. Ne change rien, clique **Deploy**. Au bout de 2 minutes, tu as une adresse du type `prix-hier.vercel.app`.
4. Dans Vercel → ton projet → **Settings → Environment Variables**, ajoute `NEXT_PUBLIC_SITE_URL` = l'adresse obtenue (ex. `https://prix-hier.vercel.app`), puis **Deployments → ⋯ → Redeploy**.

À partir de là, chaque modification envoyée sur GitHub met le site à jour toute seule, et chaque pull request reçoit son propre lien d'aperçu.

Plus tard, pour un vrai nom de domaine (ex. `monargentcettesemaine.fr`, ~10 €/an) : Vercel → Settings → Domains.

## 2. Brancher les services (quand tu veux, dans cet ordre)

Toutes les clés se recopient dans **Vercel → Settings → Environment Variables** (jamais dans le code). La liste complète est dans [`.env.example`](.env.example). Après chaque ajout : **Redeploy**.

### a) Supabase : les comptes et la base de données (gratuit)
1. **supabase.com** → New project (région : *Europe – Frankfurt ou Paris*), note bien le mot de passe.
2. **SQL Editor → New query** : colle tout le fichier [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
3. **Project Settings → API Keys** : recopie dans Vercel
   - `NEXT_PUBLIC_SUPABASE_URL` (Project URL)
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (clé « publishable »)
   - `SUPABASE_SECRET_KEY` (clé « secret », à ne jamais montrer)
4. **Authentication → URL Configuration** : *Site URL* = l'adresse de ton site, et ajoute `https://ton-site/auth/confirmer` dans *Redirect URLs*.

Effet : la connexion par lien magique et l'inscription à la lettre fonctionnent pour de vrai.

### b) Stripe : le paiement (mode test d'abord, sans frais)
1. **stripe.com** → crée un compte, laisse le bouton **Test mode** activé.
2. **Product catalog → Add product** « Abonnement Mon Argent Cette Semaine » avec deux prix récurrents : 4,90 €/mois et 49 €/an. Copie l'identifiant de chaque prix (`price_…`) dans `STRIPE_PRICE_MENSUEL` et `STRIPE_PRICE_ANNUEL`.
3. **Developers → API keys** : la *Secret key* (`sk_test_…`) va dans `STRIPE_SECRET_KEY`.
4. **Developers → Webhooks → Add endpoint** : adresse `https://ton-site/api/stripe/webhook`, événements `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`. Copie le *Signing secret* (`whsec_…`) dans `STRIPE_WEBHOOK_SECRET`.
5. **Settings → Billing → Customer portal** : active-le (permet aux abonnés de résilier seuls).

Pour tester un paiement : carte `4242 4242 4242 4242`, date future, n'importe quel code.
Dès que Stripe et Supabase sont branchés, le mode démo se coupe tout seul. Pour encaisser pour de vrai : finalise ton compte Stripe (statut juridique, IBAN), puis remplace les clés de test par les clés « live ».

### c) Anthropic : la rédaction assistée par IA (payant à l'usage, quelques euros par mois)
**console.anthropic.com → API Keys** → crée une clé. Celle-ci sert sur ton ordinateur (voir la routine), dans un fichier `.env.local` : `ANTHROPIC_API_KEY=…`.

### d) Resend : l'envoi de la lettre (gratuit jusqu'à 3 000 e-mails/mois)
**resend.com** → ajoute ton nom de domaine (obligatoire pour envoyer à tout le monde), puis crée une clé API → `RESEND_API_KEY`. Renseigne aussi `LETTRE_EXPEDITEUR` et `LETTRE_SECRET` (une longue phrase au hasard).

## 3. La routine du lundi (environ 1 heure)

Sur ton ordinateur, dans le dossier du projet (une fois : installer **Node.js 22** depuis nodejs.org, puis `npm install`) :

1. `npm run rediger` : Claude cherche les nouveautés sur les sites officiels et écrit un **brouillon** dans `contenu/brouillons/AAAA-MM-JJ.json` (avec ses notes de recherche à côté).
2. **Relis** chaque actu : clique les sources, vérifie les chiffres, les dates et le signe des montants (positif = la personne y gagne). Supprime ce qui est douteux.
3. Mets `"relu": true`, déplace le fichier dans `contenu/editions/`.
4. `npm run verifier` : contrôle le format et affiche chaque calcul pour un profil test.
5. Envoie sur GitHub (ou demande-moi de le faire) : le site se met à jour.
6. `npm run envoyer-lettre` (aperçu) puis `npm run envoyer-lettre -- --envoyer`.

Le format d'une édition est décrit par l'exemple `contenu/editions/2026-11-30.json` (une édition **d'exemple** aux chiffres illustratifs : à supprimer avant le lancement public).

## 4. Voir le site sur ton ordinateur (facultatif)

```bash
npm install
npm run dev
```
puis ouvre http://localhost:3000.

## 5. Avant le lancement public

- Compléter les éléments surlignés dans **Mentions légales**, **CGV** et **Confidentialité** (identité de l'éditeur, SIREN, médiateur de la consommation, e-mail de contact). Faire relire les CGV.
- Supprimer l'édition d'exemple et publier une première vraie édition relue.
- **Données de marché.** Les indices, devises et matières viennent pour l'instant de l'API publique non officielle de Yahoo Finance, et les cryptos de l'API publique de Binance (temps réel). C'est très bien pour tester, mais avant de faire payer des abonnés il faut une source sous licence (par exemple Twelve Data, environ 30 €/mois pour un usage commercial) : il suffit de remplacer `lib/marche/sources.ts`. Si une source ne répond pas, le site bascule seul sur des cours simulés et l'affiche clairement (étiquette « Simulation »).
- Sur Vercel, placer les fonctions en Europe (réglage *Functions → Region : Paris cdg1*) : les cours sont mis en cache 15 secondes, donc un seul appel aux sources par tranche de 15 s, quel que soit le nombre de visiteurs.
- Rester sur de l'information générale : jamais de recommandation sur un titre, un émetteur ou une crypto précise (règles AMF). C'est déjà inscrit dans les consignes données à l'IA.

## Organisation du code

| Dossier | Contenu |
| --- | --- |
| `app/` | Les pages (accueil, ma-semaine, profil, éditions, tarifs, compte…) et l'API (`app/api/`) |
| `components/` | Les blocs d'interface (parcours profil, cartes d'actu, compteur animé…) |
| `components/marche/` | Les graphiques de cours, la liste des marchés, le bandeau défilant |
| `lib/` | Le moteur : profils, calculs d'impact, abonnement, Supabase, Stripe |
| `lib/marche/` | Les marchés suivis, la récupération des cours (et leur simulation de secours) |
| `contenu/editions/` | Les éditions publiées (une par semaine, au format JSON) |
| `scripts/` | Rédaction IA, vérification, envoi de la lettre |
| `supabase/schema.sql` | Les tables de la base de données |

Technique : Next.js 16, React 19, Tailwind CSS 4, TradingView Lightweight Charts, Motion, Supabase, Stripe, Resend, API Claude. Pages publiques pré-générées (rapides et bien référencées), aucun traceur publicitaire.
