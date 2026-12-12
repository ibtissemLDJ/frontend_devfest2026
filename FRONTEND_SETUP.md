# FRONTEND_SETUP — Sanad UI, pas à pas

Interface du projet **Sanad (سند)** : Next.js 16 (App Router), React 19, TypeScript,
Tailwind 4. Trois vues — **Demander**, **Vérifier**, **Rédiger** — en français et en
arabe (RTL), alimentées **uniquement** par le backend.

> Ce dépôt ne contient **aucune donnée de démonstration**. Sans backend, l'interface
> affiche une erreur honnête : c'est le comportement attendu, pas un bug.

---

## 0. Prérequis

| Outil | Version | Vérifier |
|---|---|---|
| Git | récent | `git --version` |
| Node.js | **≥ 20.9** (exigence Next 16 ; testé : 21.6.2) | `node --version` |
| npm | ≥ 10 (testé : 10.8.2) | `npm --version` |

Il faut aussi le backend qui tourne sur **http://localhost:8000** — voir
[`BACKEND_SETUP.md`](https://github.com/amira1810/Algerian-Legal-Workbench-DevFest-Hackathon/blob/main/BACKEND_SETUP.md)
et la base `data/jo.db` (419 Mo, non versionnée).

Commandes données pour **PowerShell** ; la variante **Git Bash** est indiquée quand
elle diffère.

---

## 1. Cloner

```powershell
cd $HOME\Desktop
git clone https://github.com/ibtissemLDJ/frontend_devfest2026.git
cd frontend_devfest2026
```

```bash
# Git Bash
cd ~/Desktop
git clone https://github.com/ibtissemLDJ/frontend_devfest2026.git
cd frontend_devfest2026
```

---

## 2. Dépendances

```powershell
npm install
```

---

## 3. Démarrer le backend d'abord

```powershell
# dans le dépôt backend, venv activé
python -m uvicorn api.main:app --port 8000
```

Contrôle rapide :

```powershell
curl.exe http://localhost:8000/api/health
# {"issues":1236,"passages":122669,"fts":122669}
```

Si cette commande échoue, l'interface ne pourra rien afficher : réglez d'abord le
backend (voir `BACKEND_SETUP.md`, section 5 pour la base et 10 pour le dépannage).

---

## 4. `.env.local`

```powershell
Set-Content .env.local "NEXT_PUBLIC_API_URL=http://localhost:8000"
```

Contenu du fichier :

```ini
NEXT_PUBLIC_API_URL=http://localhost:8000
```

> Variable **publique** (inlinée dans le navigateur) : n'y mettez jamais de clé.
> Elle est lue au démarrage — après l'avoir changée, relancez `npm run dev`.

---

## 5. Lancer l'interface

```powershell
npm run dev
```

Ouvrir **http://localhost:3000**. Le terminal doit rester ouvert. Le petit indicateur
« N » en bas de page est celui de Next en mode développement, pas un bug.

---

## 6. Vérifier que tout fonctionne (checklist de démo)

Dans l'ordre, backend **et** frontend lancés :

1. **Accueil** — le bandeau de collection affiche les chiffres réels
   (1 236 numéros, 29 458 textes, 84 818 articles, 122 669 passages, 2020 → 2026).
   → prouve `GET /api/stats`.
2. **Demander** — poser *« Quel est le délai de recours ? »*, puis la même question en
   arabe. Une réponse avec citations apparaît ; cliquer une citation ouvre le panneau
   **Preuve et source officielle** : extrait surligné, article, page, lien PDF.
   → prouve `POST /api/ask` + `GET /api/passage/{id}`.
3. **Vérifier** — déposer `samples/contrat_fictif.pdf` (fourni par le dépôt backend).
   Attendu : ~10 constats « Contraire » / « Manquant » avec article, page et
   correction ; les compteurs de conformité sont réels. Un document long affiche un
   bandeau « analyse limitée aux 8 000 premiers caractères (12 clauses) ».
   → prouve `POST /api/check-file`.
4. **Rédiger** — brief : *« CDI, assistant juridique, période d'essai 2 mois »*.
   Attendu : un document rédigé, chaque obligation adossée à un article ; les points
   non couverts apparaissent en `[À VÉRIFIER]`.
   → prouve `POST /api/draft`.
5. **FR ↔ AR** — basculer la langue : toute l'interface passe en arabe, en RTL.
6. **Panne honnête** — arrêter le backend (`Ctrl+C`) et relancer une question :
   l'interface affiche une erreur, **jamais** une réponse de démonstration.

---

## 7. Build de production

```powershell
npm run build
npm start
```

L'URL de l'API est figée **au build** (`NEXT_PUBLIC_API_URL`) : définissez-la dans
`.env.local` (ou `.env.production`) avant `npm run build`.

---

## 8. Démo sur le réseau local (téléphone, autre PC)

```powershell
# backend accessible depuis le réseau
python -m uvicorn api.main:app --host 0.0.0.0 --port 8000
```

```powershell
# frontend : pointer vers l'IP de la machine qui héberge l'API
Set-Content .env.local "NEXT_PUBLIC_API_URL=http://192.168.x.x:8000"
npm run dev
```

Le backend autorise toute origine `http://<hôte>:3000` (CORS). Ouvrir
`http://192.168.x.x:3000` depuis l'autre appareil ; si besoin, autoriser Node dans le
pare-feu Windows.

---

## 9. Dépannage

| Symptôme | Cause | Solution |
|---|---|---|
| « Service de recherche indisponible » | backend arrêté ou URL erronée | démarrer l'API, vérifier `.env.local`, relancer `npm run dev` |
| CORS dans la console | origine autre que le port 3000 | servir le front sur `:3000`, redémarrer le backend après modif |
| `npm run dev` échoue (`Node version`) | Node < 20.9 | installer Node 20 LTS ou 22 |
| Page blanche + erreur d'hydratation | cache de dev corrompu | arrêter, supprimer `.next/`, relancer |
| Modifications de `.env.local` ignorées | variables inlinées au démarrage | relancer `npm run dev` |
| Le port 3000 est occupé | autre instance | `netstat -ano \| findstr :3000` puis `taskkill /PID <pid> /F`, ou `npm run dev -- -p 3001` (penser au CORS) |
| Le build échoue sur les types | erreur TypeScript | `npx tsc --noEmit` pour la liste exacte |
| Les chiffres de l'accueil restent vides | backend sans base | voir `BACKEND_SETUP.md` section 5 |

---

## 10. À ne jamais commiter

| Fichier | Pourquoi |
|---|---|
| `.env.local`, `.env*` | configuration locale ; peut contenir une URL privée |
| `.next/`, `node_modules/`, `tsconfig.tsbuildinfo` | artefacts de build |

Déjà couverts par `.gitignore`. `NEXT_PUBLIC_*` n'est pas un secret, mais ne doit
jamais contenir de clé.

---

## 11. Aide-mémoire

```powershell
npm install                     # dépendances
npm run dev                     # http://localhost:3000
npm run build && npm start      # build de production
npm run lint                    # ESLint
npx tsc --noEmit                # vérification des types
```

Routes de l'application :

| URL | Vue |
|---|---|
| `/` | Accueil |
| `/demander` | Demander (questions) |
| `/verifier` | Vérifier (audit de document) |
| `/rediger` | Rédiger (rédaction guidée) |

Documentation associée :

- `README.md` — vues, routes et intégration backend.
- `BACKEND_SETUP.md` (dépôt backend) — base, API, modèles, évaluation.
