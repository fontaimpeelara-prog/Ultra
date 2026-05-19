# Prépa Ultra Trail 100km — Guide de déploiement

Application multi-utilisateurs pour suivre votre préparation en groupe.

---

## Étape 1 — Créer la base de données Firebase (gratuit)

1. Allez sur **https://console.firebase.google.com**
2. Connectez-vous avec votre compte Google
3. Cliquez **"Créer un projet"** → donnez un nom (ex: `ultra-trail-2025`) → Continuer
4. Désactivez Google Analytics si vous ne voulez pas → **Créer le projet**

### Activer Firestore

5. Dans le menu gauche, cliquez **"Firestore Database"**
6. Cliquez **"Créer une base de données"**
7. Choisissez **"Démarrer en mode test"** (valable 30 jours, largement suffisant pour commencer)
8. Choisissez une région (ex: `europe-west1`) → **Activer**

### Récupérer les clés

9. Dans le menu gauche, cliquez l'icône ⚙️ **Paramètres du projet**
10. Descendez jusqu'à **"Vos applications"** → cliquez **"</>  Web"**
11. Donnez un surnom (ex: `ultra-trail-web`) → **Enregistrer l'application**
12. Firebase affiche un bloc `firebaseConfig` avec toutes vos clés. **Gardez cette page ouverte.**

---

## Étape 2 — Configurer le projet

1. Dézippez le projet `ultra-trail.zip`
2. Dans le dossier dézippé, copiez le fichier `.env.example` et renommez-le `.env`
3. Ouvrez `.env` et remplacez les valeurs avec celles de Firebase :

```
VITE_FB_API_KEY=AIza...              ← apiKey
VITE_FB_AUTH_DOMAIN=votre-projet.firebaseapp.com
VITE_FB_PROJECT_ID=votre-projet
VITE_FB_STORAGE_BUCKET=votre-projet.appspot.com
VITE_FB_MESSAGING_SENDER_ID=12345...
VITE_FB_APP_ID=1:12345...:web:abcd...
```

---

## Étape 3 — Déployer sur Vercel (gratuit, 2 minutes)

### Option A — Sans ligne de commande (recommandé)

1. Allez sur **https://github.com** → créez un compte si besoin
2. Créez un nouveau dépôt (repository) → **"New repository"** → appelez-le `ultra-trail`
3. Uploadez tous les fichiers du dossier dézippé dans ce dépôt (bouton "uploading an existing file")
4. Allez sur **https://vercel.com** → connectez-vous avec GitHub
5. Cliquez **"Add New Project"** → importez votre dépôt `ultra-trail`
6. Dans **"Environment Variables"**, ajoutez chaque variable de votre fichier `.env` :
   - `VITE_FB_API_KEY` → votre valeur
   - `VITE_FB_AUTH_DOMAIN` → votre valeur
   - etc. (une par une)
7. Cliquez **"Deploy"** → Vercel construit et publie l'app en ~1 minute
8. Vercel vous donne une URL du type `ultra-trail-xxxx.vercel.app` → **c'est votre lien à partager !**

### Option B — Avec Node.js installé sur votre ordinateur

```bash
# Dans le dossier du projet
npm install
npm run build

# Puis déployer via Vercel CLI
npx vercel --prod
```

---

## Règles Firestore (sécurité)

Pour l'instant, Firestore est en mode test (tout le monde peut lire/écrire).
Pour la production, allez dans **Firestore > Règles** et remplacez par :

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /shared/{doc} {
      allow read, write: if true;
    }
    match /athletes/{athlete} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

---

## Ce que fait chaque partie

| Stockage | Données |
|----------|---------|
| **Navigateur local** | Séances, matériel (privé par personne) |
| **Firebase (partagé)** | Plan d'entraînement modifiable, résumés de l'équipe |

## Partage

Partagez simplement l'URL Vercel à vos partenaires.
Chacun entre son prénom au premier accès → ses séances et matériel lui sont propres.
