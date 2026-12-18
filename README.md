<div align="center">

<img src="assets/img/og-cover.png" alt="Lila Bouabba — Data Scientist &amp; IA appliquée" width="760">

### Data Scientist · Machine Learning · IA appliquée

Je transforme des questions métier en modèles, en cartes et en applications qui tournent —
du cadrage avec les équipes jusqu'à la mise en production.

[**Voir le portfolio →**](https://lilabouabba.github.io/)

[![Pages](https://img.shields.io/badge/GitHub%20Pages-en%20ligne-5B3DF5?style=flat-square)](https://lilabouabba.github.io/)
![Langues](https://img.shields.io/badge/FR%20%2F%20EN-bilingue-0E9FBE?style=flat-square)
![Stack](https://img.shields.io/badge/HTML%20·%20CSS%20·%20JS-sans%20framework-E08A2B?style=flat-square)

</div>

---

## À propos

Étudiante en **M2 Informatique (ILSEN)** à Avignon Université, alternante dans l'équipe
**Data & IA** de Quadient depuis septembre 2025.

Mon travail commence rarement par un algorithme : il commence par une question métier mal posée,
que j'aide à reformuler jusqu'à ce qu'elle devienne mesurable. Ensuite viennent les données —
souvent incomplètes —, les modèles, et surtout la restitution. J'aime autant construire un modèle
de prévision que l'interface qui le rend utilisable, et je vais jusqu'au déploiement.

- 📍 Avignon (84), France
- 🎓 M2 Informatique — ILSEN, CERI / Avignon Université (2025 – 2027)
- 💼 Alternance Data & IA — Quadient, Lockers R&D
- ✉️ [lila.bouabba@alumni.univ-avignon.fr](mailto:lila.bouabba@alumni.univ-avignon.fr)

---

## Projets en entreprise

> [!NOTE]
> Projets réalisés dans un cadre professionnel. Les descriptions restent volontairement
> générales : **aucune donnée, aucun code, aucun chiffre ni nom de client** n'est publié ici.
> Je peux en parler plus précisément en entretien, dans le cadre prévu.

| Projet | Question de départ | Approche | Stack |
|---|---|---|---|
| **DocuAgent** | Comment produire un premier jet de documentation utilisateur à partir des tickets d'une nouvelle fonctionnalité ? | Une équipe d'agents qui se répartissent le travail — cadrer les sujets, chercher dans la documentation produit, repérer les manques, rédiger. Chaque passage renvoie à sa source exacte. Livré en application complète. | LangChain, LangGraph, AWS Bedrock, FastAPI, Next.js, pytest |
| **Enrichissement géospatial (isochrones)** | Un rayon de 500 m ignore les rivières, les voies ferrées et les sens interdits. Que peut-on vraiment atteindre depuis un point ? | Reconstruction des graphes routiers et piétons (OpenStreetMap, Dijkstra), zones atteignables à 5 / 10 / 15 min croisées avec population, bâti et commerces. Traitement parallélisé. | GeoPandas, NetworkX, DuckDB, multiprocessing |
| **Performance du réseau — ACP & modèles miroir** | Pourquoi certains sites performent mieux, et comment les comparer équitablement d'un pays à l'autre ? | Réduction de la redondance entre variables (VIF, corrélations, ACP), puis modèles de régression utilisés comme « miroir » : l'écart prédit / réel révèle le potentiel et le risque. Segmentation non supervisée en complément. | scikit-learn, statsmodels, Random Forest, Gradient Boosting, K-Means, DBSCAN |
| **Assistant IA interne** | Comment trouver vite une réponse claire dans une documentation technique volumineuse ? | Système agentique à deux rôles (recherche / synthèse), évalué sur des conversations réelles, avec un tableau de bord de KPI pour suivre l'adoption. | Strands (AWS), RAG, FastAPI, React, OpenShift |

---

## Projets académiques

| Projet | Description | Stack |
|---|---|---|
| **Analyseur de texte sémantique** | Vectorisation d'un texte, recherche par similarité, projection 2D de l'espace d'embeddings pour le rendre explorable. | Flask, sentence-transformers, NLTK, scikit-learn, React |
| **Classification d'images médicales** | Réseau dense contre CNN sur des coupes de scanner ; analyse du sur-apprentissage. | Keras, TensorFlow, NumPy |
| **Data science & NLP** | Valeurs manquantes, détection de *fake news*, reconnaissance d'entités nommées. | scikit-learn, NLTK, Hugging Face, pandas |
| **Cybersécurité offensive** | Reconnaissance, scan, exploitation web (SSRF, injections, LFI/RFI), élévation de privilèges sur labs volontairement vulnérables. Rendu : rapport de pentest structuré. | Nmap, Burp Suite, Metasploit |
| **Programmation parallèle** | Découpage par tuiles, répartition multi-processus, mémoire partagée. | multiprocessing, mémoire partagée |
| **Traitement du document numérique** | Reconnaissance de la parole : coefficients cepstraux, analyse par canaux, appariement de mots-clés. | Python, MFCC, traitement du signal |
| **Watch-and-Learn** | Plateforme d'apprentissage par la vidéo : bibliothèque, progression, favoris, commentaires. | React, Tailwind, Node/Express, MongoDB, JWT, Docker |
| **Patrons de conception & refactoring** | Refactoring guidé, Builder, State, Observer. | Java |
| **Services web & Jakarta EE** | APIs REST client/serveur, servlets, EJB, déploiement sur serveur d'applications. | Java, Jakarta EE, Payara |
| **DevOps** | Conteneurs et images, persistance, intégration continue. | Docker, CI/CD |
| **Jeu de rôle textuel** | RPG en ligne de commande, pour apprendre le langage par la contrainte. | Rust |
| **XML, DTD & SVG** | Modélisation, validation par schéma, transformation vers un rendu graphique. | XML, DTD, SVG |
| **Analyse de données** | ACP, AFD, AFC, ACM, classification. | R |
| **Fondamentaux de l'IA** | Recherche de chemin, logique, réseaux bayésiens, algorithmes génétiques, Q-learning. | Python |

---

## Compétences

| Domaine | Outils |
|---|---|
| **Langages** | Python, SQL, R, Java, JavaScript / TypeScript, Rust |
| **Data & ML** | pandas, NumPy, scikit-learn, statsmodels, TensorFlow / Keras, DuckDB, GeoPandas, matplotlib |
| **Statistiques** | régression, corrélations, VIF, ACP, clustering (K-Means, DBSCAN), validation (R², MAE) |
| **IA générative** | RAG, agents LLM (LangChain, LangGraph, Strands), AWS Bedrock |
| **Prog. parallèle** | multiprocessing, mémoire partagée, traitement par tuiles |
| **Déploiement** | Git, GitLab CI/CD, Docker, OpenShift, pytest, FastAPI, React, Next.js |

---

## Ce dépôt

Le site du portfolio lui-même : **HTML, CSS et JavaScript écrits à la main, sans framework
ni build**. Pas de `node_modules`, pas d'étape de compilation — on ouvre le fichier et ça marche.

```
.
├── index.html              # page unique, structure + illustrations SVG inline
├── assets/
│   ├── css/style.css       # jetons de design, thèmes clair/sombre, animations
│   ├── js/i18n.js          # dictionnaire bilingue FR / EN
│   ├── js/app.js           # thème, langue, révélations au défilement, interactions
│   └── img/                # favicon et image de partage
└── .nojekyll               # GitHub Pages sert les fichiers tels quels
```

**Lancer en local** — n'importe quel serveur statique fait l'affaire :

```bash
python -m http.server 8000
# puis http://localhost:8000
```

Détails d'implémentation :

- **Illustrations** — toutes en SVG inline, dessinées à la main, animées en CSS
  (tracés qui se dessinent, nœuds qui pulsent, anneaux d'isochrones qui respirent).
- **Thème** — clair / sombre via `data-theme`, préférence système respectée et choix mémorisé.
- **Bilingue** — bascule FR / EN sans rechargement, via un dictionnaire de clés `data-i18n`.
- **Accessibilité** — lien d'évitement, contrastes vérifiés, focus visible, et toutes les
  animations coupées sous `prefers-reduced-motion`.
- **Responsive** — de 400 px au grand écran, sans défilement horizontal.

---

## Contact

- ✉️ **Email** — [lila.bouabba@alumni.univ-avignon.fr](mailto:lila.bouabba@alumni.univ-avignon.fr)
- 💼 **LinkedIn** — *(à compléter)*
- 🐙 **GitHub** — [@LilaBouabba](https://github.com/LilaBouabba)

<div align="center"><sub>Le code de ce site est sous licence MIT. Les textes et illustrations restent la propriété de leur autrice.</sub></div>
