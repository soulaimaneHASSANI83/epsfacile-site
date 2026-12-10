# EPS Facile — site statique

Dossier complet, prêt à publier. Aucune dépendance, aucun script côté serveur,
aucun traceur : des fichiers HTML, une feuille de style, un fichier JavaScript
pour les deux outils, et trois PDF.

## Contenu

| Fichier | Rôle |
| --- | --- |
| `index.html` | Accueil : présentation du site et de son auteur, ce que le site donne, le cadre officiel en deux lignes. |
| `cycles.html` | Liste des cinq cycles, avec filtre collège / lycée. |
| `cycles/*.html` | Un cycle par page : cadre officiel cité, dix séances, fiche de séance, évaluation sur 20. |
| `applications.html` | Les applications du site, une entrée par application. |
| `applications/*.html` | Une application par page : VMA et allures, note sur 20. Fonctionnent hors ligne. |
| `outils.html` | Ancienne adresse des outils : redirige vers `applications.html`. |
| `bibliotheque.html` | Les textes officiels, avec les pages utiles signalées. |
| `articles.html` | Liste des articles ; page d'attente tant qu'aucun texte n'est publié. |
| `articles/*.html` | Un article par page, généré depuis un fichier Markdown. |
| `memorandums.html` | Notes ministérielles : numéro, date, objet, lien vers le site du ministère. |
| `sport-scolaire.html` | Actualité du sport scolaire : chaque entrée datée et liée à son communiqué. |
| `videos.html` | Renvoi vers la chaîne YouTube @epsfacile, sans intégration automatique. |
| `assets/style.css` | Toute la mise en forme, y compris la version imprimable. |
| `assets/outils.js` | Les deux calculateurs, en JavaScript simple. |
| `documents/` | OP 2009 (collège), OP 2007 (lycée), note n° 12/142 du 16 novembre 2007. |
| `CNAME` | `epsfacile.ma`, pour GitHub Pages. |

## Voir le site en local

Ouvrir `index.html` dans un navigateur suffit : tous les liens sont relatifs et
les outils tournent sans réseau. C'est aussi le test à refaire avant publication.

## Publier sur GitHub Pages

1. Créer un dépôt (public ou privé avec Pages activé), puis y déposer tout le
   contenu de ce dossier, `CNAME` compris, à la racine du dépôt.
2. Dans les réglages du dépôt : *Pages* → *Source* : branche `main`, dossier `/ (root)`.
3. *Custom domain* : saisir `epsfacile.ma`, puis cocher *Enforce HTTPS* une fois
   le certificat émis (compte quelques minutes à quelques heures).
4. Chez le registraire du domaine `.ma`, créer les enregistrements DNS que GitHub
   indique dans sa page « Managing a custom domain for your GitHub Pages site » :
   quatre enregistrements `A` pour `epsfacile.ma` et un `CNAME` pour `www`.
   Ces adresses changent rarement, mais c'est la page de GitHub qui fait foi.
5. Vérifier ensuite `https://epsfacile.ma` sur un téléphone, en 4G, pas seulement
   sur l'ordinateur qui a servi à publier.

Rien d'autre n'est nécessaire : pas de build, pas de dépendance à installer.

## Ajouter un article

Un article n'est pas écrit dans le HTML : c'est un fichier Markdown déposé dans
le dossier de génération, puis le site est régénéré. Rien à toucher dans la mise
en page.

    titre: Le titre de l'article
    date: 2026-12-15
    chapo: Une ou deux phrases qui résument l'article.
    ---
    Le texte, en Markdown simple : des paragraphes séparés par une ligne vide,
    ## pour un sous-titre, - pour une liste, **gras**, *italique*,
    [texte du lien](https://adresse).

Le fichier apparaît alors dans la liste de `articles.html`, avec sa date et son
chapo, et reçoit sa propre page `articles/<nom-du-fichier>.html`. Le nom du
fichier donne l'adresse de la page : `le-sport-a-l-ecole.md` devient
`articles/le-sport-a-l-ecole.html`.

Tant qu'aucun fichier n'est déposé, la page Articles affiche une ligne d'attente
et rien d'autre : aucune page vide n'est publiée à la place d'un texte.

## Mémorandums et sport scolaire

Ces deux pages sont écrites dans le HTML, comme les cycles. Une entrée n'y est
ajoutée qu'après vérification sur le site du ministère : numéro et date pour un
mémorandum, date et lien du communiqué pour une actualité. Aucune entrée n'est
écrite de mémoire, et aucune n'est annoncée avant d'exister.

## Modifier

- Les textes des cycles sont dans le HTML, directement. Une correction de
  formulation se fait dans le fichier de la page concernée.
- La grille de notation utilisée par le calculateur est dans `assets/outils.js`
  (objet `GRILLES`), au début du fichier.
- Pour ajouter un cycle : copier une page de `cycles/`, adapter le contenu, puis
  ajouter une entrée dans `cycles.html`.

## Ce qui a été vérifié, et comment

- OP 2009 (collège) et OP 2007 (lycée) : éditions contrôlées (août 2009 et
  juillet 2007, Direction des curricula et de la vie scolaire). Les citations
  portent la page imprimée du PDF.
- Note n° 12/142 du 16 novembre 2007 : contrôlée sur sa première page (émetteur,
  numéro, date) et sur son annexe 3 en français (barème de gymnastique).
- Barèmes d'athlétisme : lus dans l'annexe 3 des OP, colonnes « Note/06 » et
  « Note/07 », qui donnent la note de la composante capacité.
- Grilles de notation : lues dans les OP, page 16 de chaque document.

Les progressions, situations, consignes et fiches de séance sont des
propositions d'enseignement, pas des prescriptions du ministère. Elles sont
présentées comme telles sur chaque page.
