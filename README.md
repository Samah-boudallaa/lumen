<div align="center">

# Lumen

**Un espace de révision interactif pour comprendre, mémoriser et s’entraîner.**
Fiches, flashcards, QCM, calculs et examens blancs, réunis dans une seule page.

[![Démo](https://img.shields.io/badge/Démo_en_ligne-8b5cf6?style=for-the-badge)](https://samah-boudallaa.github.io/lumen/)

![HTML5](https://img.shields.io/badge/HTML5-e34f26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572b6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-f7df1e?logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/build-Python-3776ab?logo=python&logoColor=white)
![Licence](https://img.shields.io/badge/licence-MIT-8b5cf6)

[Aperçu](#aperçu) · [Fonctionnalités](#fonctionnalités) · [Démarrage](#démarrage-rapide) · [Raccourcis](#raccourcis-clavier) · [Architecture](#architecture) · [Personnalisation](#personnalisation)

</div>

---

## Aperçu

Lumen transforme un cours en **parcours actif** en quatre passages : comprendre, mémoriser, calculer, simuler.

Pas de compte, pas de serveur applicatif : la progression reste dans le navigateur.

| | |
|---|---|
| **19 fiches** de synthèse | **45 flashcards** |
| **88 questions** à choix multiples | **18 types d’exercices** aux nombres aléatoires |
| **5 formats d’examen** blanc | **10 thèmes** |

---

## Fonctionnalités

### Tableau de bord
- Indicateur de préparation et maîtrise par thème
- Série de jours actifs et activité des 28 derniers jours
- Compte à rebours avant l’examen

### Réviser
- Fiches avec mémos, pièges et phrases types, filtres et recherche
- Formulaire avec **mode masqué** pour se tester

### Mémoriser
- Flashcards à répétition (boîtes de Leitner)
- Labo interactif : nuage de points manipulable, jeu d’estimation visuelle et lecture guidée de sorties statistiques

### S’entraîner
- QCM avec correction expliquée, questions nouvelles ou ratées en priorité
- Atelier calculs avec des valeurs renouvelées à chaque série
- Examens blancs chronométrés, note sur 20 et mode sévère
- Carnet d’erreurs : une question en sort après 2 bonnes réponses de suite

### Confort
- Thème clair / sombre
- Mobile, tablette et ordinateur
- Animation du fond figée si `prefers-reduced-motion` est activé

---

## Démarrage rapide

```bash
git clone https://github.com/Samah-boudallaa/lumen.git
cd lumen
python build.py
```

Ouvrir ensuite `index.html` dans le navigateur.

---

## Raccourcis clavier

| Contexte | Touche | Action |
|---|---|---|
| QCM et examens | `A` à `D` | Choisir une réponse |
| QCM | `Entrée` | Question suivante |
| Flashcards | `Espace` | Retourner la carte |
| Flashcards | `1` | « À revoir » |
| Flashcards | `2` | « Je savais » |

---

## Architecture

```text
lumen/
├── .github/workflows/pages.yml   # déploiement automatique
├── build.py                      # assemble index.html
├── content.js                    # contenu pédagogique
├── calc.js                       # générateurs d’exercices
├── app.js                        # logique de l’application
└── style.css                     # thème et mise en page
```

À chaque push sur `main`, GitHub Actions exécute `build.py` et publie le résultat sur GitHub Pages.

**Choix techniques** : JavaScript sans framework, variables CSS, `localStorage` pour la progression. MathJax (formules) et Google Fonts sont chargés depuis un CDN.

---

## Personnalisation

Tout le contenu se trouve dans `content.js`.

```js
// QCM (BANK) : [thème, question, bonne réponse, [3 distracteurs], explication]
['s1', 'Question ?', 'Bonne réponse', ['Faux 1', 'Faux 2', 'Faux 3'], 'Explication courte.'],

// Flashcard (CARDS) : [thème, recto, verso]
['s1', 'Recto', 'Verso'],
```

---

## Données et confidentialité

- La progression n’est envoyée à aucun serveur : elle reste sur l’appareil
- Ni compte ni outil d’analyse
- Pour repartir de zéro : bouton **Réinitialiser ma progression**

---

## Roadmap

- [ ] Export et import de la progression
- [ ] Mode hors ligne (PWA)
- [ ] Statistiques détaillées par thème

---

## Auteure

**Samah Boudallaa** · [GitHub](https://github.com/Samah-boudallaa) · [LinkedIn](https://www.linkedin.com/in/samah-boudallaa-92409a329)

## Licence

Distribué sous licence **MIT**. Voir [`LICENSE`](LICENSE).
