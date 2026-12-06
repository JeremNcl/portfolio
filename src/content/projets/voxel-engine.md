---
title: "Voxel Engine"
summary: "Moteur de jeu voxel en C++ et OpenGL : architecture ECS, monde infini généré en arrière-plan, greedy meshing et rendu PBR."
date: 2026-05-01
context: "Master IMAGINE"
team: "Binôme + 1 contributeur"
duration: "2 semaines"
tags: ["C++", "OpenGL", "GLSL", "ECS", "PBR"]
cover: "projets/voxel-engine/cover.webp"
github: "https://github.com/JeremNcl/HAI819I_voxelEngine"
featured: true
order: 2
---

## Contexte et objectif

Projet de l'UE *Moteur de Jeux* du Master IMAGINE (Université de Montpellier), réalisé en binôme avec Lucas Paulo. Thomas Barascud, un étudiant en avance sur son propre projet, nous a fourni plusieurs modules. Le sujet : concevoir un prototype de moteur de jeu 3D complet. Nous avons choisi un moteur voxel, dans l'esprit de Minecraft.

La difficulté d'un monde fait entièrement de cubes, c'est le volume : afficher, modifier et faire interagir des millions de blocs en temps réel. Toute l'architecture du moteur a été pensée autour de cette contrainte de performance.

![Paysage généré : plaines, montagnes et désert, au midi](./images/voxel-engine/time_midi.webp)
![Le même paysage au crépuscule, avec le cycle jour/nuit](./images/voxel-engine/time_crepuscule.webp)

*Le cycle jour/nuit : le ciel, la lumière ambiante et l'exposition évoluent avec la position du soleil.*

## Défis techniques et architecture

### Une architecture ECS maison

Le moteur repose sur un *Entity Component System* écrit de zéro. Les entités ne sont que des identifiants, les composants des données pures, et les systèmes contiennent toute la logique. Les composants sont stockés dans des *sparse sets* : un tableau contigu pour itérer vite (bonne localité en cache) et une table d'indirection pour l'accès, l'ajout et la suppression en temps constant.

### Un monde infini sans saccades

Le terrain est généré procéduralement par superposition de bruits (biomes de plaine, montagne et désert, grottes en bruit 3D). Pour que l'exploration reste fluide, la génération et la lecture des sauvegardes tournent sur un **thread dédié**, avec une file de tâches protégée par mutex. La boucle principale se contente de récupérer les chunks prêts à chaque image, sans jamais attendre.

Chaque chunk de 16 × 256 × 16 blocs est découpé en 16 sous-chunks cubiques. Modifier un bloc ne reconstruit que le sous-chunk concerné, et les sous-chunks vides ne coûtent rien.

### Greedy meshing

Dessiner chaque cube séparément saturerait le GPU. Le maillage ne garde que les faces visibles (au contact de l'air, de l'eau ou du feuillage), puis fusionne les faces voisines identiques en grands rectangles. Subtilité : deux faces ne fusionnent que si elles ont aussi la même occlusion ambiante à leurs sommets, pour ne pas casser les ombres de contact.

![Rendu texturé d'un terrain](./images/voxel-engine/greedy_meshing_rendu.webp)
![Le même terrain en fil de fer : de grandes faces fusionnées](./images/voxel-engine/greedy_meshing_filaire.webp)

*En fil de fer, les grandes surfaces planes ne sont plus que quelques rectangles.*

### Culling

Deux filtres réduisent ce qui est envoyé au GPU :

- **Frustum culling** : on teste la boîte englobante de chaque sous-chunk contre les six plans du champ de vision de la caméra.
- **Occlusion culling** : un parcours en largeur part de la caméra et ne se propage d'un sous-chunk à l'autre que si leurs faces communiquent. Les grottes cachées et l'autre versant des montagnes sont éliminés d'un coup.

### Rendu physiquement réaliste

Le rendu suit le modèle de Cook-Torrance (distribution GGX, géométrie de Smith, Fresnel-Schlick), avec des textures au format Bedrock RTX (métallicité, rugosité). Trois techniques complètent l'éclairage :

- une **lumière ambiante hémisphérique**, qui mélange la couleur du ciel et celle du sol selon l'orientation de la surface ;
- une **occlusion ambiante pré-calculée** aux sommets, qui assombrit les coins entre les blocs ;
- du **normal mapping**, dont l'intensité est réglée bloc par bloc pour accentuer le relief de la roche et adoucir la terre ou le bois.

![Sans lumière ambiante hémisphérique](./images/voxel-engine/sans_ambiance_hemispherique.webp)
![Avec lumière ambiante hémisphérique](./images/voxel-engine/avec_ambiance_hemispherique.webp)

*Lumière ambiante uniforme, puis hémisphérique : les faces à l'ombre retrouvent du volume.*

![Sans normal mapping](./images/voxel-engine/sans_normal_map.webp)
![Avec normal mapping](./images/voxel-engine/avec_normal_map.webp)

*Sans puis avec normal mapping.*

Un panneau de débogage ImGui permet d'activer ou couper chaque brique en direct (fil de fer, occlusion ambiante, normal mapping, affichage des repères tangents) pour vérifier les calculs et mesurer leur coût.

### Physique et interactions

Le joueur et les créatures sont soumis à la gravité et aux collisions contre les blocs, résolues axe par axe pour glisser le long des murs. Un lancer de rayons sur la grille (algorithme DDA) permet de casser et poser des blocs. Les créatures se déplacent avec un A* en 3D qui gère les sauts et les chutes.

![Créature de test, un simple pavé noir sans modèle 3D, sur un terrain de sable](./images/voxel-engine/creature.webp)

*La créature de test (sans modèle 3D) : elle erre au hasard, puis poursuit le joueur dès qu'il s'approche.*

## Mes contributions

Le travail a été partagé avec Lucas Paulo. J'ai pris en charge :

- **l'architecture ECS** (registre, sparse sets, vues) et l'intégration des systèmes ;
- **le pipeline de rendu PBR** : shaders Cook-Torrance, gestion des textures Bedrock RTX, espace tangent et normal mapping, occlusion ambiante, lumière hémisphérique ;
- **la skybox dynamique et le cycle jour/nuit** ;
- **le maillage des chunks** : sous-chunks, greedy meshing avec conservation de l'AO, frustum culling ;
- le panneau de débogage du rendu.

Lucas Paulo a développé le moteur physique, les interactions avec les blocs et l'occlusion culling. Thomas Barascud a fourni la génération du terrain, le chargement en arrière-plan et le monde infini, la sauvegarde des chunks et le pathfinding.

## Résultats

Le prototype tient le temps réel sur un monde infini, modifiable, avec un rendu PBR complet. Les mesures montrent que le culling est le levier principal : il fait passer le rendu d'environ 40 à environ 125 images par seconde. Le PBR, lui, ne coûte presque rien une fois le culling actif.

![Graphiques de performances : FPS moyen avec et sans culling, avec et sans PBR](./images/voxel-engine/graphiques_performances.webp)

## Pistes d'amélioration

- **Ombres portées** (shadow mapping) selon la direction du soleil.
- **Éclairage par la skybox** (image-based lighting) à la place de l'approximation hémisphérique.
- **Niveaux de détail** pour les chunks lointains.
- **Compression** des chunks en mémoire et des sauvegardes sur disque.
