---
title: "AquaGraphics : aquarium virtuel"
summary: "Rendu temps réel d'un aquarium en C++ et OpenGL : réfraction, caustiques, fenêtre de Snell et surface d'eau simulée sur GPU."
date: 2026-11-18
context: "Master IMAGINE"
team: "Binôme"
tags: ["C++", "OpenGL", "GLSL", "Rendu temps réel", "Simulation physique"]
cover: "projets/aquarium/cover.mp4"
featured: true
ongoing: true
order: 5
---

## Contexte et objectif

Projet de l'UE *Projet 3D* du Master IMAGINE (Université de Montpellier), réalisé en binôme avec Lucas Paulo. L'UE se déroule comme un stage : à chaque séance, nous présentons notre avancement à l'encadrant lors d'une réunion de suivi, puis le projet se conclut par un rapport et une soutenance.

Nous avons choisi le sujet **AquaGraphics** : un aquarium virtuel interactif, rendu en temps réel. Le rendu de l'eau, des objets transparents et de la lumière qui les traverse reste l'un des problèmes difficiles de l'informatique graphique. La référence de départ est la démo [WebGL Water](https://madebyevan.com/webgl-water/) d'Evan Wallace.

Notre version : un aquarium en verre posé sur une terrasse en bois, éclairé par le soleil, qu'on observe de l'extérieur **et** de l'intérieur.

![L'aquarium sur sa terrasse, vu par la caméra orbitale](./images/aquarium/vue_orbitale.webp)

*État actuel : la scène, la cuve en verre, le sable, le ciel et les deux caméras sont en place.*

## Choix techniques

### Rasterisation plutôt que lancer de rayons

Nous avons comparé trois approches : la rasterisation en plusieurs passes, le raymarching de fonctions de distance (SDF) et le lancer de rayons sur GPU. Nous avons retenu la **rasterisation**, pour plusieurs raisons :

- importer des modèles 3D et des matériaux PBR classiques ;
- animer de nombreux objets (bulles, poissons) sans surcoût majeur ;
- garder des performances prévisibles.

En contrepartie, les réflexions et réfractions sont des approximations (copie de la scène en texture, réflexion planaire). Ces limites seront analysées dans le rapport, ainsi que les solutions des autres approches pour les caustiques.

### Une architecture en blackboard

Le moteur est organisé autour d'un **blackboard** : un état partagé, typé et découpé en sections (caméra, soleil, eau, bulles, réglages). Chaque fonctionnalité est un **module** indépendant (`init`, `update`, `render`, `gui`) qui lit le blackboard et n'écrit que dans sa propre section.

- **Valeurs neutres par défaut** : un module vide ne casse rien. Nous pouvons donc écrire les modules dans n'importe quel ordre et travailler à deux en parallèle.
- **Les dimensions de la cuve sont des données** : la physique, les caméras et les caustiques ne lisent jamais le maillage, qui peut être généré ou importé.
- **Rechargement à chaud des shaders** et **captures sans fenêtre** (position de caméra et heure du soleil fixées) pour comparer les rendus d'une version à l'autre.

## Fonctionnalités prévues

### Rendu

- **Réflexions et réfractions** à la surface de l'eau (lois de Snell et de Fresnel), y compris vues de dessous : **fenêtre de Snell** et réflexion totale interne.
- **Caustiques dynamiques** sur le sable, puis sur la terrasse quand le soleil est bas, par projection du maillage de la surface le long de la lumière réfractée.
- **Ombres** portées, puis **ombres douces** (PCSS) avec un diamètre apparent du soleil réglable.
- **Absorption de la lumière dans l'eau** (loi de Beer-Lambert, le rouge disparaît en premier).
- Matériaux **PBR** (Cook-Torrance), verre épais teinté, ciel procédural synchronisé avec le soleil.

### Physique

- **Surface de l'eau** simulée sur GPU par une équation d'onde : amortissement, réflexion sur les parois, pas de temps stable (condition CFL).
- **Bulles** : remontée par poussée d'Archimède et traînée, trajectoire oscillante, collisions avec les vitres et le sable, petite vague à leur arrivée en surface.

### Interaction

- **Deux caméras** : une en orbite autour de l'aquarium, une immergée au centre de la cuve.
- Clic sur la surface pour créer des vagues, générateur de bulles déplaçable.
- Interface de réglages : direction du soleil, qualité des simulations et des textures, amplitude des vagues.

## Avancement

La base du moteur est terminée : fenêtre et boucle de rendu, blackboard et modules, chargement de modèles glTF et de textures, matériaux PBR, mesure du temps GPU par passe. La scène est construite (terrasse, cuve, sable, générateur de bulles, ciel) et les deux caméras fonctionnent. La surface de l'eau est simulée sur GPU : un clic crée une impulsion, et l'onde se propage, rebondit sur les parois et s'amortit.

![Une impulsion créée par un clic soulève la surface de l'eau](./images/aquarium/vague_impulsion.webp)
![L'onde s'étend en cercle et s'aplatit](./images/aquarium/vague_propagation.webp)

*Un clic sur la surface crée une impulsion, puis l'onde se propage vers les parois en s'amortissant.*

![L'aquarium vu de côté, à hauteur de la terrasse](./images/aquarium/vue_basse.webp)
![Vue depuis la caméra immergée, vers la surface](./images/aquarium/vue_interieure.webp)

*Vue basse depuis la terrasse, et vue depuis la caméra immergée vers la surface de l'eau.*

## Mes contributions

À ce stade, j'ai conçu l'architecture du moteur (blackboard, modules, découpage du rendu en passes) et mis en place sa base : chargement des ressources (shaders avec rechargement à chaud, textures, modèles glTF), caméras et construction de la scène. Lucas Paulo a développé la simulation de la surface de l'eau (propagation des ondes, amortissement, impulsions) et la sélection de la surface à la souris.

<!-- TODO: compléter le partage des tâches au fil du projet. -->

## Pistes d'amélioration

Bonus envisagés une fois le cœur du projet terminé, par ordre de priorité :

- **Milieu participant** : rayons de lumière dans l'eau (godrays) et turbidité ;
- **Bulles réalistes**, avec réfraction et liseré de réflexion totale ;
- **Algues** animées par des chaînes de Verlet ;
- **Poissons**, animés par ondulation du corps et comportement de banc (boids).
