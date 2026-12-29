# CyberDetect

Application web de **détection des connexions suspectes** pour une équipe de sécurité (SOC).

## Le problème
Un mot de passe volé permet de se connecter comme un utilisateur normal. CyberDetect repère les connexions inhabituelles (heure, pays, nombre d'échecs, outil utilisé) pour qu'un analyste puisse les vérifier.

## Fonctionnalités
- Page de connexion avec blocage après 5 échecs
- Tableau de bord : indicateurs et graphiques
- Score de risque de 0 à 100 pour chaque connexion
- Ajout, modification et suppression : connexions, utilisateurs, règles, anomalies, analystes
- Recherche et filtres
- Deux rôles : administrateur et lecture seule
- Français, anglais et arabe ; thème sombre ou clair
- Adapté au PC, à la tablette et au téléphone

## Technologies
| Outil | Utilisation |
|---|---|
| HTML5 | structure des pages |
| CSS3 (Flexbox, Grid, @media) | apparence et adaptation aux écrans |
| JavaScript (ES6+) | logique, DOM, évènements |
| localStorage | sauvegarde des données dans le navigateur |
| Chart.js | graphiques |
| Canvas et SVG | fond animé, logo et icônes |

## Lancer le projet
1. Cloner : `git clone https://github.com/DouaaTabit/Douaa_Mouad.git`
2. Ouvrir `projet/login.html` dans un navigateur (Internet nécessaire pour les graphiques).

| Compte de démonstration | Mot de passe | Droits |
|---|---|---|
| admin@app.com | Admin@123 | tous |
| user@app.com | User@123 | lecture seule |

## Le score de risque
| Règle | Points |
|---|---|
| Connexion hors des horaires habituels | 30 |
| Pays à risque | 35 |
| Plus de 5 échecs | variable selon le nombre |
| Deux pays différents en moins de 2 h | 40 |
| Outil suspect (curl, wget, python…) | 15 |
| Session de moins de 5 min (désactivée par défaut) | 10 |

Le score est limité à 100. Il est calculé par des règles fixes, et non par une intelligence artificielle.

## Organisation
```
projet/
├── login.html    page de connexion
├── index.html    tableau de bord
├── app.js        données, score et affichage
├── features.js   langues, thème, rôles, graphiques
├── styles.css    apparence
├── extras.css    logo et adaptation aux écrans
└── data/         exemple de données (non lu par l'application)
```

## Limites
Ce projet est un prototype pédagogique : il n'a pas de serveur, les mots de passe sont écrits dans le code et les données restent dans le navigateur.

## Auteurs
Douaa et Mouad
