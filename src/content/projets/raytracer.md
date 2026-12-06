---
title: "Raytracer CPU"
summary: "Moteur de rendu par lancer de rayons en C++ : éclairage de Phong, ombres douces, miroirs, verre et maillages."
date: 2025-12-01
context: "Master IMAGINE"
team: "Solo"
duration: "1 mois"
tags: ["C++", "Ray tracing", "Réflexion / Réfraction", "Ombres douces"]
cover: "projets/raytracer/cover.webp"
github: "https://github.com/JeremNcl/HAI719I_raytracer"
featured: true
order: 1
---

## Contexte et objectif

Projet de l'UE *Programmation 3D* du Master IMAGINE (Université de Montpellier). L'objectif : écrire un moteur de rendu par lancer de rayons, sans API graphique pour le calcul de l'image. Pour chaque pixel, on lance un rayon depuis la caméra, on cherche le premier objet touché, puis on calcule la lumière qu'il renvoie.

Le projet s'est construit par étapes, chacune ajoutant un phénomène physique au rendu de la même scène de référence : une boîte de Cornell.

![Premier rendu : intersections seules, chaque objet affiché avec sa couleur brute](./images/raytracer/01_intersections.webp)

## Défis techniques et architecture

**Intersections géométriques.** Le cœur du moteur est une fonction qui parcourt tous les objets de la scène et garde l'intersection la plus proche de la caméra. Chaque primitive a son propre calcul :

- **Sphère** : résolution d'une équation du second degré, en gardant la plus petite solution positive.
- **Carré** : intersection avec le plan support, puis vérification que le point est dans les limites du carré.
- **Triangle** : intersection avec le plan, puis test d'appartenance par coordonnées barycentriques. Les maillages (format OFF) sont rendus triangle par triangle.

**Éclairage et ombres.** L'éclairage suit le modèle de Phong (ambiant, diffus, spéculaire) et additionne la contribution de chaque lumière. Un rayon d'ombre est lancé vers chaque lumière pour savoir si le point est éclairé. Pour éviter que la surface s'intersecte elle-même, il part d'un point légèrement décalé.

**Ombres douces.** Une lumière réelle a une taille : ses ombres ont une pénombre. Le moteur tire plusieurs points au hasard dans une lumière sphérique et mesure la proportion de rayons non bloqués. C'est un échantillonnage de Monte Carlo : peu d'échantillons donnent une image bruitée, beaucoup convergent vers une ombre lisse.

![Ombres douces avec 32 échantillons par point](./images/raytracer/02_soft_shadows_32.webp)
![Ombres douces avec 256 échantillons par point](./images/raytracer/03_soft_shadows_256.webp)

*Ombres douces à 32 échantillons (bruit visible) puis 256 échantillons.*

**Matériaux réfléchissants et transparents.** Le lancer de rayons devient récursif, avec un nombre de rebonds limité :

- **Miroir** : on calcule le rayon réfléchi et on relance le rendu dans cette direction.
- **Verre** : le rayon se divise en un rayon réfléchi et un rayon réfracté (loi de Snell-Descartes). Leur mélange est pondéré par le coefficient de Fresnel (approximation de Schlick) : le verre est presque transparent de face et devient miroir sous un angle rasant. Le plus délicat a été de gérer correctement l'orientation de la normale et le rapport des indices à l'entrée puis à la sortie de l'objet.

## Mes contributions

Projet réalisé seul, à partir d'un code de base fourni pour l'UE (fenêtre OpenGL, caméra, chargement des maillages). J'ai implémenté :

- les intersections rayon-sphère, rayon-carré, rayon-triangle et rayon-maillage ;
- le lancer de rayons récursif et la recherche de l'intersection la plus proche ;
- l'éclairage de Phong multi-lumières, les ombres dures puis les ombres douces ;
- les matériaux miroir et verre (réfraction et Fresnel) ;
- l'interpolation des normales sur les maillages, pour un rendu lisse.

## Résultats

Le moteur produit des images de la boîte de Cornell combinant tous ces effets. L'interpolation des normales suffit à faire disparaître les facettes d'une sphère peu détaillée :

![Maillage rendu avec une normale par triangle : les facettes sont visibles](./images/raytracer/05_maillage_facettes.webp)
![Même maillage avec les normales interpolées : la surface paraît lisse](./images/raytracer/06_maillage_interpole.webp)

*Le même maillage, sans puis avec interpolation des normales.*

Rendu final, avec une sphère miroir et une sphère en verre :

![Boîte de Cornell avec une sphère miroir et une sphère en verre](./images/raytracer/07_verre.webp)

## Pistes d'amélioration

- **Structure d'accélération** (BVH ou KD-tree) : aujourd'hui chaque rayon teste tous les triangles de la scène, ce qui limite la taille des maillages.
- **Rendu multithread** : le calcul tourne sur un seul cœur, alors que chaque pixel est indépendant.
- **Textures et normal maps** : plaquer des images sur les objets (couleur, relief) à partir des coordonnées de texture interpolées.
