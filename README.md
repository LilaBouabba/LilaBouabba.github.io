# lilabouabba.github.io

Portfolio de Lila Bouabba — data scientist. Du cadrage métier à la production.

**[lilabouabba.github.io](https://lilabouabba.github.io/)**

---

## Le site

Une page, deux langues, aucun framework, aucune étape de build.

```
index.html              structure et scènes 3D en CSS
assets/css/style.css    jetons, type, mise en page
assets/js/field.js      le champ de points du héros (Three.js)
assets/js/i18n.js       dictionnaire FR / EN
assets/js/app.js        langue, barre, section courante
```

En local, n'importe quel serveur statique suffit :

```bash
python -m http.server 8000
```

## Parti pris

Noir, blanc, un filet gris, un bleu réservé au signal. Une seule famille de caractères,
**Archivo**, dont l'axe de chasse variable sert de contraste entre le display et le texte.
Pas de carte, pas d'ombre, pas de dégradé décoratif, pas d'arrondi.

La motion tient en un seul moment : le champ de points du héros. C'est une surface de relief —
ce qu'on mesure avant de le cartographier. Les points s'élèvent au chargement, le relief
s'aplatit au défilement et la caméra se redresse : on passe du terrain au plan. Le maillage est
volontairement irrégulier, sinon la grille moire en rasance.

Partout ailleurs, la motion ne répond qu'à une action : survoler une ligne de projet écarte
les plans de sa scène 3D. Sous `prefers-reduced-motion`, tout se fige dans son état final.

## Travaux présentés

Quatre projets menés chez Quadient (équipe Data & IA) : génération de documentation par agents,
enrichissement géospatial par isochrones, analyse de performance du réseau, assistant interne.

> Les descriptions restent volontairement générales. Ni données, ni code, ni chiffres,
> ni noms de clients ne figurent ici.

Puis une dizaine de projets universitaires : NLP, imagerie médicale, sécurité offensive,
programmation parallèle, reconnaissance de la parole, services web.

## Contact

[lila.bouabba@alumni.univ-avignon.fr](mailto:lila.bouabba@alumni.univ-avignon.fr) ·
[github.com/LilaBouabba](https://github.com/LilaBouabba)

---

Code sous licence MIT. Textes et visuels restent la propriété de leur autrice.
