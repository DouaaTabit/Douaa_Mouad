# CyberDetect — Plateforme de détection des anomalies

Application web de **détection des connexions suspectes** pour une équipe de sécurité (SOC).  
Projet JavaScript — Douaa Tabit & Zahrib Mouad

---

## Le problème

Un mot de passe volé permet de se connecter comme un utilisateur normal. CyberDetect repère les connexions inhabituelles (heure, pays, nombre d'échecs, outil utilisé) pour qu'un analyste puisse les vérifier.

---

## Aperçu

![Page de connexion](captures/connexion.png)

![Tableau de bord](captures/tableau-de-bord.png)

---

## Fonctionnalités

### Authentification
- Page de connexion avec fond animé et validation en temps réel
- Un compte est suspendu automatiquement après 5 échecs consécutifs
- Session stockée dans `localStorage` ; bouton de déconnexion dans la barre supérieure

### Navigation
- Barre supérieure : nom de l'utilisateur connecté, déconnexion, sélecteur de langue, bouton thème
- Menu latéral : Dashboard + 5 entités CRUD ; rétractable (état mémorisé)
- Entièrement responsive (PC, tablette, téléphone)

### Tableau de bord
- **6 cartes KPI** : connexions totales, connexions suspectes, anomalies ouvertes, score max, utilisateurs actifs, règles actives
- **5 types de graphiques** (Chart.js) : Donut, Line, Pie, Radar, Bar
- Graphique à barres par heure (rouge = hors plage) et carte de répartition géographique
- **Filtres dynamiques** : période (aujourd'hui / 7 j / 30 j / 12 mois) et catégorie (suspectes / échecs / succès)

### Entités CRUD (5 entités)

Chaque entité dispose des 5 opérations :

| Opération | Détail |
|---|---|
| **Créer** | Formulaire avec validation complète et messages d'erreur en temps réel |
| **Lire – Liste** | Tableau paginé (10 / 25 / 50 lignes/page), tri par colonnes (↑↓), filtres, recherche temps réel, bouton Export CSV |
| **Consulter – Détail** | Fiche complète avec boutons Modifier, Supprimer et **Export PDF** |
| **Modifier** | Formulaire pré-rempli, validation identique à la création |
| **Supprimer** | Modal de confirmation avec message explicite |

Entités : **Connexions**, **Utilisateurs**, **Règles de détection**, **Anomalies**, **Analystes SOC**

### Internationalisation (i18n)
- 3 langues : **Français** (défaut), **Anglais**, **Arabe** (avec support RTL complet)
- Tous les textes, labels, messages d'erreur et confirmations sont traduits
- Langue sauvegardée dans `localStorage`

### Rôles
- `admin` : accès complet (création, modification, suppression, scoring)
- `user` : lecture seule (boutons d'action masqués)

---

## Comptes de démonstration

| Email | Mot de passe | Rôle |
|---|---|---|
| `admin@app.com` | `admin123` | Administrateur (tous droits) |
| `user@app.com` | `user123` | Lecture seule |

Les comptes employés de démonstration peuvent aussi se connecter en lecture seule :

| Email | Mot de passe |
|---|---|
| `alice.martin@corp.fr` | `Alice2024!` |
| `bob.dupont@corp.fr` | `Bob2024!` |
| `clara.lefevre@corp.fr` | `Clara2024!` |
| `frank.chen@corp.fr` | `Frank2024!` |

---

## Le score de risque

| Règle | Points par défaut |
|---|---|
| Connexion hors des horaires habituels de l'utilisateur | 30 |
| Pays à risque (RU, CN, KP, IR, BY, SY, AF) | 35 |
| Plus de 5 échecs d'authentification | 15 à 38 (selon le nombre) |
| Deux pays différents en moins de 2 h (Impossible travel) | 40 |
| User-agent suspect (curl, wget, python, requests, httpx, go-http) | 15 |
| Session réussie de moins de 5 min *(désactivée par défaut)* | 10 |

Les poids sont modifiables dans la page **Règles**. Le score est plafonné à 100.  
Seuils : ≥ 20 → anomalie créée ; ≥ 50 → connexion marquée suspecte.

> Le calcul repose sur des règles configurables, pas sur un modèle IA au sens strict ; l'interface utilise ce terme de façon conventionnelle.

---

## Technologies

| Outil | Utilisation |
|---|---|
| HTML5 | Structure des pages |
| CSS3 (Flexbox, Grid, `@media`) | Apparence et responsive |
| JavaScript ES6+ | DOM, événements, `async/await`, `fetch`, `try/catch`, classes |
| `localStorage` | Persistance des données côté navigateur |
| `fetch()` + `async/await` | Chargement asynchrone de `data/demo-data.json` |
| Chart.js 4.4.1 | Graphiques (Donut, Line, Pie, Radar, Bar) |
| Google Fonts | Polices Inter et JetBrains Mono |
| Canvas + SVG | Fond animé, logo et icônes |

### Techniques JavaScript démontrées
- Manipulation du DOM : `querySelector`, `createElement`, `appendChild`
- Gestion des événements : `addEventListener`, délégation d'événements
- `localStorage` : `setItem`, `getItem`, `JSON.parse/stringify`
- Programmation asynchrone : `fetch()`, `async/await`, `Promise`, `try/catch`
- Méthodes de tableaux : `map`, `filter`, `reduce`, `find`, `sort`
- Fonctions ES6 : arrow functions, paramètres par défaut, spread operator
- Classe ES6 : `class Charts` (bonus POO)

---

## Lancer le projet

> **Important :** le projet utilise `fetch()` pour charger `data/demo-data.json`.  
> Il doit être servi par un serveur HTTP (pas ouvert directement comme fichier local).

### Option 1 — Extension VS Code
Installer **Live Server** puis clic droit sur `login.html` → *Open with Live Server*.

### Option 2 — Python (intégré)
```bash
cd DOUAA_Tabit_ZAHRIB_Mouad_JS_Projet
python -m http.server 8080
```
Ouvrir `http://localhost:8080/login.html`

### Option 3 — Node.js
```bash
npx serve .
```

### Option 4 — GitHub Pages
Publier le dossier directement sur GitHub Pages.

---

## Réinitialiser les données

Dans la console du navigateur (F12) :
```javascript
Object.keys(localStorage)
  .filter(k => k.startsWith('cyberdetect_'))
  .forEach(k => localStorage.removeItem(k));
location.reload();
```

---

## Organisation des fichiers

```
DOUAA_Tabit_ZAHRIB_Mouad_JS_Projet/
├── login.html       Page de connexion
├── index.html       Application principale (dashboard + entités)
├── app.js           Données, score IA, CRUD, pagination, tri, export
├── features.js      i18n, thème, rôles, graphiques Chart.js
├── styles.css       Apparence principale
├── extras.css       Pagination, tri, RTL, adaptations responsive
├── README.md        Ce document
├── captures/
│   ├── connexion.png
│   └── tableau-de-bord.png
└── data/
    └── demo-data.json   Données de démonstration (chargées via fetch)
```

---

## Limites (prototype pédagogique)

- Pas de serveur back-end : toutes les données restent dans le navigateur
- Les mots de passe sont stockés en clair dans le code (usage pédagogique uniquement)
- Les contrôles de rôle côté client peuvent être contournés
- Le « score IA » repose sur des règles fixes, non sur un modèle d'apprentissage automatique

---

## Auteurs

**Douaa Tabit** & **Zahrib Mouad**
