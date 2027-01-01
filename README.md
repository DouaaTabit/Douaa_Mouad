# CyberDetect

Application web de **détection des connexions suspectes** pour une équipe de sécurité (SOC).

## Le problème
Un mot de passe volé permet de se connecter comme un utilisateur normal. CyberDetect repère les connexions inhabituelles (heure, pays, nombre d'échecs, outil utilisé) pour qu'un analyste puisse les vérifier.

## Aperçu
![Page de connexion](projet/captures/connexion.png)

![Tableau de bord](projet/captures/tableau-de-bord.png)

## Fonctionnalités
- Page de connexion avec fond animé ; un compte est suspendu après 5 échecs (l'administrateur peut le réactiver)
- Tableau de bord : indicateurs et graphiques
- Score de risque de 0 à 100 pour chaque connexion
- Ajout, modification et suppression : connexions, utilisateurs, règles, anomalies, analystes
- Recherche et filtres
- Deux rôles : administrateur et lecture seule
- Français, anglais et arabe, thème sombre ou clair (sur le tableau de bord)
- Adapté au PC, à la tablette et au téléphone

## Technologies
| Outil | Utilisation |
|---|---|
| HTML5 | structure des pages |
| CSS3 (Flexbox, Grid, @media) | apparence et adaptation aux écrans |
| JavaScript (ES6+) | logique, DOM, évènements |
| localStorage | sauvegarde des données dans le navigateur |
| Chart.js 4.4.1 | graphiques |
| Google Fonts | polices Inter et JetBrains Mono |
| Canvas et SVG | fond animé, logo et icônes |

## Lancer le projet
1. Cloner : `git clone https://github.com/DouaaTabit/Douaa_Mouad.git`
2. Ouvrir `projet/login.html` dans un navigateur (Internet nécessaire pour les graphiques et les polices).

Le dossier peut aussi être publié avec GitHub Pages.

## Comptes de démonstration
| Compte | Mot de passe | Droits |
|---|---|---|
| admin@app.com | Admin@123 | tous |
| user@app.com | User@123 | lecture seule |

Les employés de démonstration peuvent aussi se connecter, en lecture seule (par exemple `alice.martin@corp.fr` / `Alice2024!`).

## Le score de risque
| Règle | Points |
|---|---|
| Connexion hors des horaires habituels de l'utilisateur | 30 |
| Pays à risque (RU, CN, KP, IR, BY, SY, AF) | 35 |
| Plus de 5 échecs | de 15 à 38 selon le nombre |
| Deux pays différents en moins de 2 h | 40 |
| Outil suspect (curl, wget, python, requests, httpx, go-http) | 15 |
| Session réussie de moins de 5 min (désactivée par défaut) | 10 |

Les points sont les valeurs par défaut et peuvent être modifiés dans la page Règles. Le score est limité à 100. À partir de 20, le scoring crée une anomalie ; à partir de 50, la connexion est affichée comme suspecte. Le calcul utilise des règles fixes, et non une intelligence artificielle, même si l'interface emploie le terme « IA ».

## Réinitialiser les données
Dans les outils du navigateur (F12), supprimer les clés `localStorage` qui commencent par `cyberdetect_`, puis recharger la page.

## Organisation
```
projet/
├── login.html    page de connexion
├── index.html    tableau de bord
├── app.js        données, score et affichage
├── features.js   langues, thème, rôles, graphiques
├── styles.css    apparence
├── extras.css    logo et adaptation aux écrans
├── README.md     ce document
└── data/         exemple de données (non lu par l'application)
```

## Limites
Ce projet est un prototype pédagogique : il n'a pas de serveur, les mots de passe sont en clair (dans le code et dans le navigateur) et les données restent dans le navigateur. Les contrôles de connexion et de rôle peuvent être contournés.

## Auteurs
Douaa et Mouad
