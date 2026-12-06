# Portfolio de Jérémy Nicolas

Portfolio d'étudiant en Master 2 Informatique Graphique (IMAGINE, Université de Montpellier) : rendu temps réel, simulation physique, programmation GPU, traitement géométrique et traitement d'images.

**Site en ligne : [jeremncl.github.io/portfolio](https://jeremncl.github.io/portfolio/)**

<p align="center">
  <img src="public/og.image.png" width="720" alt="Aperçu du portfolio">
</p>

## Projets présentés

| Projet | Description | Code |
|---|---|---|
| [Raytracer CPU](https://jeremncl.github.io/portfolio/projets/raytracer/) | Lancer de rayons en C++ : Phong, ombres douces, miroir, verre, maillages | [HAI719I_raytracer](https://github.com/JeremNcl/HAI719I_raytracer) |
| [Voxel Engine](https://jeremncl.github.io/portfolio/projets/voxel-engine/) | Moteur voxel en C++ et OpenGL : ECS, greedy meshing, rendu PBR | [HAI819I_voxelEngine](https://github.com/JeremNcl/HAI819I_voxelEngine) |
| [Érosion hydraulique et thermique](https://jeremncl.github.io/portfolio/projets/erosion-hydraulique/) | Simulation d'érosion en temps réel avec des compute shaders (TER) | [TER_ErosionSimulation](https://github.com/JeremNcl/TER_ErosionSimulation) |
| [Network Nightmare](https://jeremncl.github.io/portfolio/projets/network-nightmare/) | Jeu sérieux sous Godot sur les réseaux informatiques | [network_nightmare](https://github.com/Chinkies/network_nightmare) |
| [AquaGraphics](https://jeremncl.github.io/portfolio/projets/aquarium/) *(en cours)* | Rendu temps réel d'un aquarium : réfraction, caustiques, surface d'eau simulée | — |

## Technologies

- [Astro](https://astro.build/) : site statique, une page par projet générée depuis des fichiers Markdown
- [Tailwind CSS](https://tailwindcss.com/) : mise en forme
- GitHub Actions et GitHub Pages : publication automatique

## Lancer le site en local

Node.js 20 ou plus récent est nécessaire.

```bash
npm install
npm run dev
```

Le site est alors disponible sur [localhost:4321/portfolio/](http://localhost:4321/portfolio/) et se recharge à chaque modification.

| Commande | Action |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification des types, puis génération du site dans `dist/` |
| `npm run preview` | Aperçu du site généré, tel qu'il sera publié |

## Organisation

```text
src/
├── data/profile.ts         Informations personnelles : nom, email, liens, recherche de stage
├── content/projets/        Une page par projet (Markdown) et ses images
├── content.config.ts       Champs autorisés dans l'en-tête des pages projets
├── components/             Sections de la page d'accueil (accueil, projets, contact…)
├── pages/                  Page d'accueil et modèle des pages projets
└── layouts/Layout.astro    Structure HTML commune, métadonnées de partage
public/
├── projets/<projet>/       Couvertures des projets (image ou vidéo en boucle)
└── svg/                    Logos du bandeau de technologies
```

### Ajouter un projet

Créer `src/content/projets/<nom>.md`. Le nom du fichier donne l'adresse de la page (`/projets/<nom>`).

```markdown
---
title: "Nom du projet"
summary: "Une phrase, affichée sur la carte de la page d'accueil."
date: 2026-12-01
context: "Master IMAGINE"
team: "Solo"
duration: "1 mois"                       # optionnel
tags: ["C++", "OpenGL", "GLSL"]          # 5 au maximum
cover: "projets/<nom>/cover.mp4"         # image, ou vidéo .mp4/.webm (+ cover.webp de même nom)
github: "https://github.com/…"           # optionnel
demo: "https://…"                        # optionnel
featured: true                           # affiché sur la page d'accueil
ongoing: false                           # true = « En cours »
order: 6                                 # ordre d'affichage
---

## Contexte et objectif
## Défis techniques et architecture
## Mes contributions
## Résultats
## Pistes d'amélioration
```

Dans le texte, deux images placées dans le même paragraphe s'affichent côte à côte, et une ligne en italique juste en dessous sert de légende.

## Publication

Chaque push sur `main` déclenche [le workflow de publication](.github/workflows/deploy.yml) : le site est vérifié, généré, puis publié sur GitHub Pages (réglages du dépôt → Pages → Source : GitHub Actions).

Le site étant servi depuis le sous-dossier `/portfolio`, les liens internes passent par la fonction `url()` de `src/utils/url.ts`, qui ajoute ce préfixe.

## Crédits

Basé sur le template [Dark minimal](https://github.com/Gothsec/Portfolio) d'Oscar Hernandez, sous licence MIT (voir [LICENSE](LICENSE)). Logos des technologies : [Simple Icons](https://simpleicons.org/) ; icônes : [Lucide](https://lucide.dev/).
