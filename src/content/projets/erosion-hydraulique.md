---
title: "Érosion hydraulique et thermique sur GPU"
summary: "Simulation d'érosion de terrain en temps réel avec des compute shaders OpenGL : un million de cellules simulées en 1 ms, 9 000 ans d'érosion par seconde."
date: 2026-06-01
context: "TER, Master IMAGINE"
team: "Équipe de 4"
duration: "3 mois"
tags: ["C++", "OpenGL", "GLSL", "Compute shaders", "Simulation de fluides"]
cover: "projets/erosion-hydraulique/cover.mp4"
github: "https://github.com/JeremNcl/TER_ErosionSimulation"
featured: true
order: 3
---

## Contexte et objectif

Projet de **TER** (Travail d'Étude et de Recherche) du Master IMAGINE (Université de Montpellier), réalisé à quatre avec César Charbey, Thomas Barascud et Lucas Paulo, sous l'encadrement de Nicolas Lutz.

Les terrains générés par bruit (Perlin, fractales) sont rapides à produire mais sonnent faux : il leur manque les vallées, les lits de rivières et les cônes de déjection que l'eau creuse en des millions d'années. Simuler l'érosion corrige ce défaut, mais au prix de calculs énormes, que le cinéma effectue hors ligne pendant des heures. Notre objectif : un outil **interactif**, qui tient dans les 16,6 ms d'une image à 60 FPS, affichage compris.

Nous sommes partis de l'article de **Mei et al. (2007)**, enrichi des améliorations et de l'érosion thermique de **Jákó et Szirmay-Kalos (2011)**, et avons porté l'ensemble sur une architecture GPU moderne.

![Le même relief procédural, avant et après érosion](./images/erosion/perlin_vs_erosion.webp)

*Le même relief procédural, avant puis après érosion : l'eau a creusé des ravines et adouci les versants.*

## Défis techniques et architecture

### Une grille eulérienne pour un parallélisme massif

Deux familles de méthodes existent. L'approche **lagrangienne** suit des milliers de gouttes d'eau individuelles, mais quand elles s'accumulent dans les vallées, plusieurs threads du GPU écrivent dans la même case mémoire et le parallélisme s'effondre. Nous avons retenu l'approche **eulérienne** : le terrain est une grille fixe de 1024 × 1024 cellules, et chaque cellule ne fait que lire ses voisines pour calculer ce qui entre et ce qui sort. Chaque cellule devient un thread GPU indépendant, sans conflit d'écriture.

### Le modèle des tuyaux virtuels

L'eau suit les **équations en eaux peu profondes** (*shallow water*) : chaque cellule est une colonne d'eau, reliée à ses quatre voisines par des **tuyaux virtuels**. Le débit dans chaque tuyau dépend de la différence de hauteur totale (roche + eau), donc de la pression hydrostatique entre les deux cellules.

![Schéma du modèle des tuyaux virtuels : chaque cellule échange de l'eau avec ses quatre voisines](./images/erosion/pipe_model.webp)

Chaque itération enchaîne sept **compute shaders** :

1. **Apport d'eau** : pluie et source de rivière placée à la souris ;
2. **Flux** : débit dans les tuyaux, mis à l'échelle par un facteur K pour ne jamais retirer plus d'eau qu'une cellule n'en contient (conservation de la masse) ;
3. **Mise à jour de l'eau** : nouvelle hauteur d'eau et champ de vitesse ;
4. **Érosion et dépôt** : l'eau arrache la roche si elle peut transporter plus de sédiments qu'elle n'en contient, et les dépose sinon ;
5. **Transport des sédiments** par advection semi-lagrangienne ;
6. **Évaporation** ;
7. **Érosion thermique** : éboulement des pentes trop raides.

Le pas de temps respecte la **condition CFL** : l'eau ne traverse jamais plus d'une cellule par itération, sans quoi la simulation diverge. L'interface affiche en direct si le pas de temps choisi est sûr.

### Synchronisation GPU : le double tamponnage

Un million de threads lisent et écrivent la même grille en même temps. Si une cellule lit la hauteur de sa voisine pendant que celle-ci est réécrite, le résultat dépend de l'ordre d'exécution : c'est une **race condition**. Chaque passe lit donc un état figé et écrit dans une seconde texture, puis les rôles s'inversent (**ping-pong buffering**), avec des **barrières mémoire** entre les passes.

### Les améliorations de Jákó et l'érosion thermique

Le modèle de Mei seul produit des artefacts. Nous avons intégré les corrections de Jákó et Szirmay-Kalos :

- **Diminution hydraulique** : l'érosion s'atténue avec la profondeur, pour que l'eau cesse de creuser indéfiniment le fond des lacs et forme des deltas ;
- **Collision 3D** : l'érosion dépend de l'angle d'impact du courant sur le relief (produit scalaire avec la normale), et non d'une simple pente 2D ;
- **Couplage volumique** : les sédiments en suspension occupent un volume dans la colonne d'eau, ce qui stabilise la surface.

L'eau seule laisse des falaises parfaitement verticales. L'**érosion thermique** fait s'effondrer la roche dès que la pente dépasse un angle de repos, évalué sur les huit voisins de chaque cellule (voisinage de Moore) pour former des cônes d'éboulis circulaires. Cet angle dépend d'une **dureté locale** : la roche d'altitude garde des pics escarpés, les vallées s'affaissent en pentes douces.

![Érosion thermique : un relief en marches avant et après effondrement](./images/erosion/comparaison_thermique.webp)

### Le découplage temporel

La simulation physique tourne indépendamment de l'affichage, avec plusieurs itérations par image. Avec une échelle où une seconde de simulation vaut 10 000 ans, un pas de temps de 0,0015 et dix itérations par image, **une seconde à l'écran représente 9 000 années géologiques** à 60 FPS. Un compteur affiche le temps géologique écoulé.

## Mes contributions

Dans une équipe de quatre, j'ai pris en charge :

- **le cœur de l'écoulement de l'eau** : le calcul des flux par tuyaux virtuels avec le facteur de mise à l'échelle (passe 2), et la mise à jour des hauteurs d'eau et du champ de vitesse (passe 3) ;
- **la stabilité numérique** : le calcul du pas de temps maximal selon la condition CFL et sa vérification en direct ;
- **le découplage temporel** entre simulation et affichage, et la conversion en années géologiques ;
- **la version CPU complète** du simulateur, et la bascule CPU / GPU dans l'interface ;
- **les mesures de performance** : temps GPU de chaque passe par *timer queries*, et le benchmark comparant notre version GPU, notre version CPU et les résultats publiés.

César Charbey a réalisé le pipeline de compute shaders, l'érosion thermique, la collision 3D et le couplage volumique, ainsi que le rendu du terrain et de l'eau. Thomas Barascud s'est chargé de la pluie, de l'évaporation, des sources de rivière, de la diminution hydraulique, du double tamponnage et de la génération des terrains. Lucas Paulo a développé l'érosion, le dépôt et le transport des sédiments, ainsi que l'interface. L'état de l'art et la soutenance ont été préparés ensemble.

## Résultats

### Performances

Sur une grille de 1024 × 1024 cellules (Ryzen 5 2600, Radeon RX 5700) :

| Implémentation | Temps par itération | Images par seconde |
|---|---|---|
| **Notre version GPU** | **≈ 1 ms** | **≈ 1000** |
| Jákó et Szirmay-Kalos (2011) | ≈ 15 ms | ≈ 66 |
| Mei et al. (2007) | ≈ 17 ms | ≈ 59 |
| Notre version CPU | ≈ 1700 ms | ≈ 0,6 |

Les articles ayant été mesurés sur le matériel de l'époque, la version CPU sert de point de comparaison sans biais matériel : le passage au GPU divise le temps de calcul par plus de 1 500. Cette marge permet le découplage temporel : des dizaines d'itérations physiques par image, tout en restant interactif.

### Sur des terrains réels

Le simulateur importe des cartes de hauteur issues de données satellites. Les Alpes françaises, avant et après l'équivalent de 25 millions d'années d'érosion, obtenues en quelques minutes :

![Alpes françaises avant érosion](./images/erosion/alpes_avant.webp)
![Alpes françaises après 25 millions d'années d'érosion](./images/erosion/alpes_apres.webp)

*Avant, puis après érosion : les vallées se comblent de sédiments et une rivière se dessine au premier plan.*

Sur le relief du Népal, l'eau creuse un réseau de rivières ramifié :

![Réseau de rivières creusé par l'érosion sur une carte de hauteur du Népal](./images/erosion/nepal.webp)

Un **mode scientifique** remplace le rendu réaliste par la concentration en sédiments transportés, pour analyser où l'eau arrache et où elle dépose :

![Mode scientifique : concentration en sédiments](./images/erosion/vue_scientifique.webp)

## Pistes d'amélioration

- **Heightmaps multicouches** (Nilles et al., 2024) : une grille 2.5D ne peut pas représenter de surplomb ni de grotte, contrairement à une représentation en couches ;
- **Tuilage** de la grille pour simuler des terrains plus grands que la mémoire du GPU ;
- **Export du terrain** érodé, aujourd'hui difficile puisque toute la topologie vit sur le GPU ;
- **Couplage avec la végétation** : une carte de dureté qui évolue selon la flore, pour simuler des biomes.
