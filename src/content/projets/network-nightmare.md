---
title: "Network Nightmare"
summary: "Jeu sérieux de puzzle sous Godot : concevoir un réseau sur une grille et regarder les paquets circuler pour comprendre le fonctionnement d'un switch."
date: 2026-10-01
context: "Master IMAGINE"
team: "Binôme"
duration: "6 semaines"
tags: ["Godot 4", "GDScript", "Jeu sérieux", "MVC", "Data-driven"]
cover: "projets/network-nightmare/cover.mp4"
github: "https://github.com/Chinkies/network_nightmare"
demo: "https://chinkies.itch.io/network-nightmare"
featured: true
order: 4
---

## Contexte et objectif

Projet de l'UE *Jeux sérieux* du Master IMAGINE (Université de Montpellier), réalisé en binôme avec Lucas Paulo. Le sujet imposait un thème : l'informatique à niveau professionnel. Le jeu devait faire comprendre au joueur des notions réellement utilisées en entreprise. Nous avons choisi les réseaux, un domaine abstrait que l'on comprend mieux en le manipulant qu'en le lisant.

Network Nightmare est un puzzle game dans l'esprit de *Shenzhen I/O* ou *Human Resource Machine*. Le joueur doit acheminer des paquets, représentés par des formes colorées, depuis des émetteurs jusqu'aux bons ordinateurs. Pour cela, il pose des switchs et trace des câbles sur une grille. Chaque niveau alterne deux phases :

1. **Conception** : le temps est arrêté, le joueur construit et modifie son réseau.
2. **Simulation** : les paquets circulent. S'ils arrivent au mauvais endroit, se perdent ou expirent, le joueur réinitialise et corrige.

L'apprentissage passe par l'essai-erreur : en voyant un switch inonder tous ses ports au premier paquet, puis cibler le bon port une fois qu'il connaît le destinataire, le joueur comprend la commutation sans avoir lu de cours.

![Niveau 2 en phase de conception : le mode câblage affiche les ports de chaque appareil](./images/network-nightmare/conception_cablage.webp)

*Phase de conception du niveau 2 : en mode câblage, les ports de chaque appareil apparaissent.*

Le jeu est jouable dans le navigateur sur [itch.io](https://chinkies.itch.io/network-nightmare).

## Défis techniques et architecture

L'architecture a été pensée dès le départ pour que le jeu puisse grandir : ajouter un équipement, un objectif ou un niveau ne doit pas obliger à toucher au reste.

### Une architecture MVC

Le projet est découpé en trois couches qui ne se connaissent que par des interfaces :

- **Modèle** (`core/`) : la simulation réseau, en GDScript pur, sans aucun nœud graphique. Appareils, ports orientés, câbles et paquets.
- **Vue** (`views/`) : l'affichage des appareils, des ports, des câbles et des paquets. Les vues ne prennent aucune décision : elles écoutent les **signaux** émis par le modèle (paquet émis, livré, rejeté, expiré) selon le patron **Observer**.
- **Contrôleur** (`gameplay_modes/` et `ui/`) : traduit les actions du joueur en opérations sur le modèle.

Ce découpage nous a permis de travailler à deux en parallèle, l'un sur la logique, l'autre sur l'interface, sans nous marcher dessus.

### Une simulation réseau fidèle

La simulation avance à pas fixe, indépendamment du framerate :

- un **câble** a une longueur en cases et une vitesse de transit, et transporte plusieurs paquets à la fois ;
- chaque **paquet** a une durée de vie (TTL) et expire s'il tourne trop longtemps dans le réseau ;
- le **switch** reproduit le comportement réel : il apprend sur quel port se trouve chaque destinataire en observant le trafic, et diffuse le paquet sur tous ses ports tant qu'il ne le sait pas.

![Simulation du niveau 2 : le switch diffuse un paquet jaune sur tous ses ports](./images/network-nightmare/simulation_diffusion.webp)

*Le switch ne connaît pas encore l'ordinateur jaune : il copie le paquet sur tous ses ports. Les copies qui arrivent au mauvais ordinateur sont perdues.*

### Des niveaux data-driven

Un niveau n'est pas une scène dupliquée : c'est une **ressource Godot** qui décrit la taille de la grille, les appareils imposés (position, orientation, déplaçables ou non), le stock d'équipements du joueur et la liste des objectifs. Une scène de jeu unique charge cette ressource et instancie le niveau. Créer un niveau ne demande aucune ligne de code, seulement de remplir une ressource dans l'éditeur.

Les objectifs suivent le même principe. Chacun est une sous-classe d'une ressource `LevelObjective` commune (livrer un nombre de paquets, limiter les erreurs de livraison, aucun paquet expiré, nombre maximal de switchs, durée maximale). Le validateur les évalue tous de la même façon grâce au **polymorphisme** et produit un résultat indépendant de l'interface, que l'écran de fin affiche avec les statistiques de la partie.

### Des modes d'édition en machine à états

La construction se fait par des modes exclusifs, implémentés avec le patron **State** : chaque mode (édition, câblage, suppression, simulation) hérite d'un mode de base avec ses méthodes d'entrée et de sortie, et un gestionnaire bascule de l'un à l'autre en gardant un historique.

- **édition** : glisser-déposer depuis l'inventaire, déplacement et rotation des appareils ;
- **câblage** : affichage des ports, tracé du câble avec un aperçu qui suit la souris, et vérification des connexions (ports compatibles, cases libres, sens des ports) ;
- **suppression** : retrait d'un appareil ou d'un câble, sauf pour les éléments imposés par le niveau ;
- **simulation** : toutes les interactions d'édition sont verrouillées.

## Mes contributions

J'ai pris en charge :

- **le modèle réseau et la simulation** : appareils, ports, câbles, paquets, logique du switch ;
- **la grille** : conversions de coordonnées, occupation des cellules, affichage ;
- **les modes de conception** : édition, câblage et suppression, et le gestionnaire qui les orchestre ;
- **l'affichage des appareils, des ports et des câbles** ;
- **la validation des objectifs**.

Lucas Paulo a développé l'interface de jeu, les menus, le panneau des objectifs, le tutoriel, l'émetteur et le chargement des niveaux. Le game design et la conception des niveaux ont été faits ensemble.


## Résultats

Le jeu propose une campagne de trois niveaux, un tutoriel et des indices. Il est publié sur itch.io, jouable dans le navigateur ou téléchargeable pour Windows et Linux.

![Écran de fin du niveau 2 : victoire, objectifs réussis et statistiques de la partie](./images/network-nightmare/victoire.webp)

*L'écran de fin récapitule les objectifs réussis ou ratés et les statistiques de la simulation.*

## Pistes d'amélioration

Le game design prévoyait une campagne plus longue, avec de nouveaux équipements introduits un à un :

- **routeur** avec table de routage configurable ;
- **pare-feu** avec règles de filtrage ;
- **niveaux de pentesting**, où le joueur conçoit des paquets pour faire tomber un réseau existant ;
- **saynètes narratives** entre les niveaux, dans une entreprise dont le joueur est l'administrateur réseau ;
- **objectifs secondaires** d'optimisation (moins d'équipements, moins de câbles, moins de temps) pour rejouer les niveaux ;
- **créateur de niveaux intégré au jeu**, que l'architecture data-driven rend naturel : il suffit d'éditer la ressource du niveau depuis une interface.
