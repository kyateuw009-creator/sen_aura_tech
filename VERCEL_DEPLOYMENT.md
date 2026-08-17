# 🚀 Guide de Déploiement Vercel pour SEN AURA TECH

Ce projet est entièrement préconfiguré pour un déploiement instantané et sans erreur sur **Vercel**.

## 📁 Configuration mise en place

1. **`vercel.json`** :
   - Redirige automatiquement toutes les requêtes API (`/api/*`) vers la fonction Serverless Vercel (`/api/index.ts`).
   - Redirige toutes les routes client vers `index.html` (support SPA complet).

2. **`/api/index.ts`** :
   - Point d'entrée Serverless Express hébergeant tous les endpoints backend :
     - `GET /api/health`
     - `POST /api/ai/advise` (Assistant IA Gemini 3.6 Flash)
     - `POST /api/quotes/submit` (Traitement des devis)
     - `POST /api/marketplace/book` (Réservations de professionnels)
     - `POST /api/checkout/process` (Paiement Wave, Orange Money, Carte)

3. **`server.ts`** :
   - Réutilise la même instance Express pour le serveur local et Cloud Run.

---

## 🛠️ Étapes de déploiement sur Vercel

### Option 1 : Déploiement via GitHub (Recommandé)
1. Exportez ou poussez votre projet vers un dépôt GitHub.
2. Connectez-vous sur [Vercel](https://vercel.com).
3. Cliquez sur **Add New...** > **Project** et sélectionnez votre dépôt.
4. Vercel détectera automatiquement la configuration **Vite**.
5. Dans **Environment Variables**, ajoutez la variable :
   - `GEMINI_API_KEY` = *Votre clé API Gemini*
6. Cliquez sur **Deploy**.

### Option 2 : Déploiement rapide via Vercel CLI
```bash
npm i -g vercel
vercel
```

---

## ✅ Vérification après déploiement
Accédez à l'URL de votre projet Vercel :
- Application Web : `https://votre-projet.vercel.app`
- API Health Check : `https://votre-projet.vercel.app/api/health`
