/* EPS Facile — données du générateur de séance.
   Contenu rédigé pour le site, appuyé sur les orientations officielles (OP 2009 collège, OP 2007 lycée)
   et sur les cycles déjà publiés. Aucune donnée n'est envoyée : tout se passe dans le navigateur. */
window.GEN_DATA = (function () {
  var grilles = {
    college: {
      label: "Collège — OP 2009 (p. 16)",
      niveaux: ["1AC", "2AC", "3AC"],
      familles: {
        athle: [["Capacité sportive (performance)", [6, 6, 6]], ["Comportement moteur (technique)", [8, 7, 6]]],
        collectif: [["Capacité sportive (individuelle)", [6, 6, 6]], ["Habiletés motrices (collectives)", [8, 7, 6]]],
        gym: [["Capacité et habiletés motrices", [14, 13, 12]]]
      },
      cognitif: [3, 3, 3],
      comportement: [3, 4, 5]
    },
    lycee: {
      label: "Lycée — OP 2007 (p. 16)",
      niveaux: ["TC", "1BAC", "2BAC"],
      familles: {
        athle: [["Capacité sportive (performance)", [6, 7, 7]], ["Comportement moteur (technique)", [6, 6, 7]]],
        collectif: [["Capacité sportive (individuelle)", [6, 6, 7]], ["Habiletés motrices (collectives)", [6, 7, 7]]],
        gym: [["Capacité et habiletés motrices", [12, 13, 14]]]
      },
      cognitif: [3, 3, 3],
      comportement: [5, 4, 3]
    }
  };

  var niveaux = {
    "1AC": { cadre: "college", long: "1re année collégiale",
      oti: "L'élève de la 1re année doit acquérir une motricité saine qui l'aide à s'adapter aux exigences des situations, dans leur forme et dans leur rythme, et à réaliser l'intégration dans le groupe.",
      src: "OP 2009, tableau des modules de la 1re année collégiale, p. 12 (traduit de l'arabe)",
      modules: "Module 1 — Exploitation de l'espace dans toutes ses dimensions · Module 2 — Coordination motrice, équilibre et respect de l'autre" },
    "2AC": { cadre: "college", long: "2e année collégiale",
      oti: "L'élève de la 2e année doit pouvoir gérer et orienter l'effort physique et tenir les différents rôles et tâches au sein du groupe pour faire progresser sa réalisation.",
      src: "OP 2009, tableau des modules de la 2e année collégiale, p. 13 (traduit de l'arabe)",
      modules: "Module 3 — Interaction positive avec l'environnement matériel et humain · Module 4 — Adaptation des réponses motrices en fonction des changements des situations" },
    "3AC": { cadre: "college", long: "3e année collégiale",
      oti: "L'élève de la 3e année doit pouvoir ajuster les éléments de l'acte moteur et l'adaptation aux différentes situations en fonction de leurs exigences organisationnelles et réglementaires, et s'exercer sur la pratique des droits et devoirs pour réaliser un projet sportif individuel ou collectif.",
      src: "OP 2009, tableau des modules de la 3e année collégiale, p. 13 (traduit de l'arabe)",
      modules: "Module 5 — Mobilisation des ressources individuelles au service du projet du groupe · Module 6 — Gestion des ressources personnelles et objectives selon l'effort demandé" },
    "TC": { cadre: "lycee", long: "Tronc commun",
      oti: "L'élève du tronc commun doit pouvoir maîtriser les composantes du comportement moteur, s'adapter aux différentes situations, faire face à ses défis et accepter l'intégration dans le groupe.",
      src: "OP 2007, programme national, chapitre VI (texte français du document)",
      modules: "Module 1 — Équilibre moteur et intégration par le sport · Module 2 — Gestion de l'effort physique" },
    "1BAC": { cadre: "lycee", long: "1re année baccalauréat",
      oti: "L'élève de la 1re année doit pouvoir confronter et analyser différentes situations motrices, améliorer ses réalisations et faire progresser son efficacité motrice et sa performance sportive.",
      src: "OP 2007, programme national, chapitre VI (texte français du document)",
      modules: "Module 3 — Effort physique et performance sportive · Module 4 — Engagement moteur et efficience sportive" },
    "2BAC": { cadre: "lycee", long: "2e année baccalauréat",
      oti: "L'élève de la 2e année doit pouvoir analyser différentes situations et interactions motrices et s'intégrer volontairement dans la planification et la réalisation de projets individuels et collectifs.",
      src: "OP 2007, programme national, chapitre VI (texte français du document)",
      modules: "Module 5 — Prise d'initiative et pratique physique et sportive responsable · Module 6 — Efficacité et créativité motrice et sportive" }
  };

  var sports = {
    "course-vitesse": {
      nom: "Course de vitesse", famille: "athle", cycle: "cycles/course-vitesse.html",
      demande: "Courir vite sur une distance courte, partir à un signal et tenir sa trajectoire. Tout se joue sur vingt mètres : le départ, la mise en action, la fréquence.",
      erreurs: ["Faire partir les élèves debout, jambes tendues, sans appui sur l'avant du pied.",
        "Chronométrer chaque passage et commenter le temps : la classe court pour le chrono, plus pour le geste.",
        "Laisser le retour se faire en travers de la piste, au milieu des coureurs."],
      securite: ["Trente mètres dégagés après la ligne d'arrivée, pour que personne ne s'arrête net.",
        "Retour par l'extérieur du couloir, jamais en travers.",
        "Échauffement complet avant le premier sprint, chevilles et ischio-jambiers compris."],
      situations: [
        { titre: "Départs sur signal", but: "Réagir vite et sortir des premiers appuis.",
          dispositif: "Deux colonnes, un couloir de dix mètres, un élève part, le suivant attend son tour.",
          consigne: "On part au claquement, pas avant. Trois appuis, puis on court droit.",
          observe: "Le premier appui : avant du pied ou talon ? Le buste reste-t-il incliné sur les trois premiers pas ?" },
        { titre: "Foulées comptées", but: "Augmenter la fréquence sans raccourcir la foulée.",
          dispositif: "Trente mètres, plots tous les cinq mètres, par deux, un coureur et un observateur.",
          consigne: "Comptez vos foulées entre le premier et le dernier plot. On cherche à en poser une de plus, pas à aller plus vite.",
          observe: "Le nombre de foulées avant et après, et la qualité de l'appui." },
        { titre: "Courir, puis s'arrêter", but: "Tenir sa trajectoire et s'arrêter sans perdre l'équilibre.",
          dispositif: "Couloir de trente mètres, un plot d'arrêt.",
          consigne: "Vous courez à fond jusqu'au plot, vous ralentissez sur trois appuis, vous revenez en marchant.",
          observe: "L'arrêt est-il progressif ou brutal ? Le couloir est-il tenu jusqu'au bout ?" }
      ],
      criteres: [{ texte: "Qualité du départ et des trois premiers appuis", part: "moteur" },
        { texte: "Fréquence et régularité des foulées sur trente mètres", part: "moteur" },
        { texte: "Respect du signal, du couloir et de l'ordre de passage", part: "comportement" }],
      diff: ["Réduire la distance à vingt mètres pour les élèves lents, sans changer l'exigence de geste.",
        "Remplacer le chrono par un repère visuel : un plot de couleur à atteindre."]
    },

    "course-duree": {
      nom: "Course de durée", famille: "athle", cycle: "cycles/course-duree.html",
      demande: "Courir longtemps sans s'arrêter, à une allure qu'on choisit et qu'on tient. Le problème n'est pas la vitesse, c'est la répartition de l'effort.",
      erreurs: ["Faire courir tout le groupe au même rythme, derrière le professeur.",
        "Donner un temps à réaliser sans donner une allure à tenir.",
        "Laisser les élèves s'arrêter et repartir sans repère, puis noter le temps total."],
      securite: ["Parcours sans obstacle, sans croisement avec les autres activités.",
        "Eau à disposition, séance évitée aux heures les plus chaudes.",
        "Douleur ou essoufflement anormal : arrêt immédiat, position assise, avis."],
      situations: [
        { titre: "Courir en parlant", but: "Trouver l'allure où l'on peut encore parler.",
          dispositif: "Boucle de cent mètres, par deux, côte à côte.",
          consigne: "Vous devez pouvoir dire une phrase entière en courant. Si vous ne pouvez plus, vous ralentissez.",
          observe: "L'élève ralentit-il de lui-même, ou s'arrête-t-il ?" },
        { titre: "Trente secondes de comptage", but: "Relier ce que l'élève ressent à un chiffre.",
          dispositif: "Par deux, un coureur, un observateur, main posée sur le ventre.",
          consigne: "Trente secondes après l'arrêt, tu comptes les mouvements du ventre, tu multiplies par deux, tu écris.",
          observe: "À la même allure, le chiffre baisse-t-il au fil des séances ?" },
        { titre: "Le contrat des trois allures", but: "Choisir une allure et la tenir jusqu'au bout.",
          dispositif: "Trois plots à trois distances, la classe répartie en trois groupes.",
          consigne: "Choisissez votre plot, tenez l'allure, vous ne changez pas de groupe avant la fin.",
          observe: "Le groupe choisi correspond-il à ce que l'élève peut réellement tenir ?" }
      ],
      criteres: [{ texte: "Allure tenue sur la distance, sans marche", part: "moteur" },
        { texte: "Effort ressenti déclaré en fin de course, cohérent avec l'allure", part: "cognitif" },
        { texte: "Échauffement fait seul, sans rappel", part: "comportement" }],
      diff: ["Autoriser la marche rapide sur une fraction du parcours, définie à l'avance.",
        "Réduire la boucle plutôt que le temps de course."]
    },

    "demi-fond": {
      nom: "Demi-fond", famille: "athle", cycle: "cycles/demi-fond.html",
      demande: "Courir vite, longtemps : tenir une allure élevée sur cinq cents à mille mètres, et savoir la régler. La difficulté est de ne pas partir trop vite.",
      erreurs: ["Laisser partir la course en sprint sur les cent premiers mètres.",
        "Faire courir tout le monde sur la même distance, quel que soit le niveau.",
        "Corriger la respiration à voix haute au lieu de faire tenir une allure."],
      securite: ["Piste ou parcours dégagé, sens de course unique.",
        "Arrêt progressif après la ligne, jamais assis immédiatement.",
        "Élève asthmatique connu : traitement à portée, échauffement prolongé."],
      situations: [
        { titre: "Tours réguliers", but: "Tenir le même temps à chaque tour.",
          dispositif: "Boucle de deux cents mètres, plots, un élève chronométreur par coureur.",
          consigne: "On vise le même temps à chaque tour. Un tour plus rapide que les autres, c'est une erreur.",
          observe: "Écart entre le tour le plus rapide et le plus lent." },
        { titre: "Partir derrière", but: "Apprendre à ne pas partir devant.",
          dispositif: "Deux coureurs par ligne, l'un part trois secondes après l'autre.",
          consigne: "Celui qui part derrière doit rester à distance jusqu'au dernier tour, puis passer.",
          observe: "Le coureur parti derrière accélère-t-il trop tôt ?" },
        { titre: "Course de référence", but: "Établir une performance de départ.",
          dispositif: "Distance choisie par l'élève entre deux propositions, chronométrage par binôme.",
          consigne: "Vous choisissez la distance que vous pouvez tenir, et on la garde comme référence du cycle.",
          observe: "Le choix de distance est-il réaliste ?" }
      ],
      criteres: [{ texte: "Régularité des tours", part: "moteur" },
        { texte: "Gestion du départ et du dernier tour", part: "cognitif" },
        { texte: "Tenue du chronométrage par binôme, sérieux et exactitude", part: "comportement" }],
      diff: ["Réduire la distance de moitié pour l'élève qui décroche, en gardant le nombre de tours.",
        "Donner un repère sonore de passage au lieu d'un temps à retenir."]
    },

    "saut-en-longueur": {
      nom: "Saut en longueur", famille: "athle", cycle: "cycles/saut-en-longueur.html",
      demande: "Courir, prendre un appui sur une planche et atterrir loin, dans un sable qu'on ne voit pas venir. Le saut se gagne dans les six derniers appuis, pas dans la réception.",
      erreurs: ["Laisser un élan trop long, que l'élève ne maîtrise pas, et qui produit des pieds sur la planche au hasard.",
        "Faire sauter sans repère de départ, si bien que la course d'élan change à chaque essai.",
        "Corriger la réception avant l'impulsion : c'est l'appui qui décide."],
      securite: ["Bac à sable ratissé avant chaque passage, sans objet.",
        "Un seul sauteur à la fois, retour par l'extérieur du bac.",
        "Planche au niveau du sol, sans rebord saillant."],
      situations: [
        { titre: "Élan mesuré", but: "Fixer une course d'élan stable.",
          dispositif: "Piste d'élan, un plot de départ, un repère à mi-course.",
          consigne: "Vous partez toujours du même plot, et vous vérifiez votre pied d'appel à chaque essai.",
          observe: "Le pied d'appel tombe-t-il toujours au même endroit ?" },
        { titre: "Trois derniers appuis", but: "Accélérer jusqu'à la planche au lieu de ralentir.",
          dispositif: "Dix mètres avant la planche, un observateur placé de côté.",
          consigne: "Les trois derniers appuis sont les plus rapides. Si vous ralentissez, l'essai ne compte pas.",
          observe: "La vitesse augmente-t-elle ou diminue-t-elle avant l'appui ?" },
        { titre: "Réception groupée", but: "Tomber en avant, sans poser les mains derrière.",
          dispositif: "Bac, saut depuis un élan court, mesure au point le plus proche.",
          consigne: "Vous tombez les deux pieds ensemble et vous sortez par l'avant du bac.",
          observe: "Les mains ou les fesses touchent-elles le sable en arrière des pieds ?" }
      ],
      criteres: [{ texte: "Stabilité de la course d'élan et du pied d'appel", part: "moteur" },
        { texte: "Vitesse conservée dans les trois derniers appuis", part: "moteur" },
        { texte: "Râtissage du bac et ordre de passage respecté", part: "comportement" }],
      diff: ["Raccourcir l'élan de deux appuis pour l'élève qui piétine.",
        "Placer un repère visuel au sol pour matérialiser le pied d'appel."]
    },

    "saut-en-hauteur": {
      nom: "Saut en hauteur", famille: "athle", cycle: "cycles/saut-en-hauteur.html",
      demande: "Franchir une barre en transformant une course d'élan courbe en élévation. La peur de la barre est le premier obstacle, avant la technique.",
      erreurs: ["Monter la barre trop vite, pour que la séance ressemble à une compétition.",
        "Faire sauter sur un tapis mal joint, ce qui rend l'atterrissage dangereux et bloque l'élève.",
        "Corriger le franchissement avant d'avoir réglé la course d'élan."],
      securite: ["Tapis d'atterrissage continu, sans espace entre les blocs, montants protégés.",
        "Un seul sauteur à la fois, attente en dehors de la zone de chute.",
        "Barre légère, qui tombe sans blesser, jamais tenue à la main."],
      situations: [
        { titre: "Sauter sans barre", but: "Apprendre à tomber avant d'apprendre à franchir.",
          dispositif: "Tapis seul, un élastique à hauteur basse, course d'élan courbe.",
          consigne: "Vous passez l'élastique et vous tombez sur le dos, sans regarder le sol.",
          observe: "L'élève regarde-t-il la barre ou l'horizon ?" },
        { titre: "Course d'élan en arc", but: "Régler les cinq derniers appuis.",
          dispositif: "Arc tracé à la craie, cinq plots.",
          consigne: "Vous suivez l'arc, et vous accélérez dans les cinq derniers appuis.",
          observe: "L'élève coupe-t-il l'arc et arrive-t-il face à la barre ?" },
        { titre: "Une hauteur, trois essais", but: "Choisir une hauteur et la franchir.",
          dispositif: "Barre à trois hauteurs possibles, élèves répartis.",
          consigne: "Vous choisissez votre hauteur, trois essais, et vous ne montez qu'après une réussite.",
          observe: "Le choix de hauteur est-il raisonnable, ou l'élève monte-t-il par orgueil ?" }
      ],
      criteres: [{ texte: "Qualité de la course d'élan courbe", part: "moteur" },
        { texte: "Franchissement et chute maîtrisée", part: "moteur" },
        { texte: "Installation du tapis et de la barre, respect des tours", part: "comportement" }],
      diff: ["Remplacer la barre par un élastique pour l'élève qui a peur.",
        "Baisser la hauteur de dix centimètres sans le dire à la classe."]
    },

    "lancer-de-poids": {
      nom: "Lancer de poids", famille: "athle", cycle: "cycles/lancer-de-poids.html",
      demande: "Pousser un engin lourd, dans un espace limité, sans sortir du cercle. La sécurité de la classe passe avant la performance.",
      erreurs: ["Faire lancer tous les élèves en même temps, dans toutes les directions.",
        "Confondre lancer et pousser : le bras part en jet, l'épaule reste en arrière.",
        "Poser le poids à hauteur de visage, sans échauffement de l'épaule."],
      securite: ["Zone de chute délimitée et vide, personne devant ni derrière.",
        "Un seul lancer à la fois, sur ordre, et ramassage groupé après le dernier lancer.",
        "Engin adapté au niveau (poids, medecine-ball), jamais lancé en retour."],
      situations: [
        { titre: "Pousser le mur", but: "Trouver le geste de poussée.",
          dispositif: "Mur, un medecine-ball par élève, debout à un mètre.",
          consigne: "Vous poussez le mur avec le ballon, le coude passe devant, l'épaule reste en arrière jusqu'au bout.",
          observe: "Le coude monte-t-il ou part-il vers l'extérieur ?" },
        { titre: "Poids porté", but: "Placer l'engin et le garder contre le cou.",
          dispositif: "Cercle tracé, un poids par élève, par deux.",
          consigne: "Le poids reste sous le menton, coude haut. On ne le pose pas sur l'épaule.",
          observe: "L'engin reste-t-il en place pendant la rotation ?" },
        { titre: "Lancer dans le secteur", but: "Lâcher au bon moment et rester dans le cercle.",
          dispositif: "Cercle, secteur marqué à trente degrés, observateur par lanceur.",
          consigne: "On lance quand le plot est levé, on regarde où le poids tombe, on ne sort pas par l'avant du cercle.",
          observe: "Le lancer part-il dans l'axe du secteur ? L'élève sort-il du cercle par l'arrière ?" }
      ],
      criteres: [{ texte: "Placement de l'engin et poussée du bras", part: "moteur" },
        { texte: "Respect du secteur et du signal de lancer", part: "comportement" },
        { texte: "Connaissance des règles de sécurité de l'atelier", part: "cognitif" }],
      diff: ["Remplacer le poids par un engin plus léger, même geste.",
        "Lancer assis pour l'élève qui a une gêne d'épaule."]
    },

    "basketball": {
      nom: "Basket-ball", famille: "collectif", cycle: "cycles/basketball.html",
      demande: "Se démarquer, recevoir en mouvement, passer avant de dribbler. L'élève débutant regarde le ballon ; la classe qui progresse regarde l'espace.",
      erreurs: ["Laisser le jeu se faire en grappe autour du ballon, sans règle d'espace.",
        "Accepter le dribble systématique et la passe après arrêt.",
        "Faire des équipes de cinq sur un demi-terrain, où trois élèves ne touchent jamais le ballon."],
      securite: ["Poteau et panier protégés, sol sec.",
        "Pas de contact autorisé : la règle de l'espace protège aussi les corps.",
        "Un ballon par atelier, rangé dans le chariot, jamais dans les jambes pendant les consignes."],
      situations: [
        { titre: "Trois contre trois sur un panier", but: "Jouer dans un espace réduit et toucher le ballon.",
          dispositif: "Demi-terrain, deux paniers latéraux si disponibles, équipes de trois, rotations courtes.",
          consigne: "Trois passes avant de pouvoir marquer, et personne ne reste dans la raquette.",
          observe: "Combien de joueurs touchent le ballon avant un tir ?" },
        { titre: "Passe et va", but: "Recevoir en mouvement, sans s'arrêter.",
          dispositif: "Deux colonnes, un défenseur passif, un panier.",
          consigne: "Tu passes, tu repars vers le panier, tu reçois en courant. On ne reçoit jamais à l'arrêt.",
          observe: "L'élève reçoit-il en mouvement ou pieds joints ?" },
        { titre: "Le jeu des dix passes", but: "Chercher le démarquage sans panier.",
          dispositif: "Carré de dix mètres, deux équipes de quatre, pas de panier.",
          consigne: "Dix passes pour marquer le point. On ne peut pas passer à celui qui est couvert.",
          observe: "Les élèves sans ballon se déplacent-ils ou regardent-ils ?" }
      ],
      criteres: [{ texte: "Se démarquer et recevoir en mouvement", part: "moteur" },
        { texte: "Choix de passe et de tir, lecture du jeu", part: "cognitif" },
        { texte: "Respect des règles et des partenaires, arbitrage par les élèves", part: "comportement" }],
      diff: ["Réduire le terrain de moitié pour l'équipe en difficulté.",
        "Imposer une passe obligatoire avant chaque tir pour l'élève qui monopolise le ballon."]
    },

    "handball": {
      nom: "Handball", famille: "collectif", cycle: "cycles/handball.html",
      demande: "Courir, recevoir, tirer en appui ou en suspension, et revenir défendre. L'activité est exigeante physiquement : sans repli, la séance devient une course d'un côté.",
      erreurs: ["Faire tirer de loin, sans travail du tir en appui proche.",
        "Laisser marcher avec le ballon, puis sanctionner sans avoir expliqué les trois pas.",
        "Oublier le repli défensif et jouer à sens unique."],
      securite: ["Sol sec, buts fixés au sol, pas de plongeon autorisé au début.",
        "Gardien protégé, avec consigne claire de ne pas tirer à la tête.",
        "Espace latéral dégagé derrière les buts."],
      situations: [
        { titre: "Tir en appui", but: "Tirer fort et précis depuis la zone.",
          dispositif: "Deux colonnes, un gardien ou une cible, plots à sept mètres.",
          consigne: "Trois pas, appui du pied opposé, tir au-dessus de l'épaule.",
          observe: "Le pied d'appui est-il du bon côté ?" },
        { titre: "Trois contre deux", but: "Créer le décalage et finir près du but.",
          dispositif: "Demi-terrain, trois attaquants, deux défenseurs, rotation.",
          consigne: "Vous avez trois passes maximum pour arriver à six mètres.",
          observe: "L'attaque cherche-t-elle la profondeur ou reste-t-elle sur une ligne ?" },
        { titre: "Repli en cinq secondes", but: "Apprendre à revenir défendre.",
          dispositif: "Terrain entier réduit, deux équipes, chronomètre visible.", plein: true, demi: "un seul but et la moitié du terrain en longueur, deux équipes de quatre, le repli est déclenché au coup de sifflet et compté à voix haute par un élève.",
          consigne: "Après la perte du ballon, tout le monde est derrière la ligne médiane en cinq secondes.",
          observe: "Combien d'élèves reviennent ? Qui reste devant ?" }
      ],
      criteres: [{ texte: "Tir en appui et qualité des appuis", part: "moteur" },
        { texte: "Repli défensif et replacement", part: "moteur" },
        { texte: "Respect des trois pas et de l'adversaire", part: "comportement" }],
      diff: ["Autoriser quatre pas pour l'élève qui a du mal à se coordonner.",
        "Réduire la largeur du terrain pour rapprocher les appuis du but."]
    },

    "football": {
      nom: "Football", famille: "collectif", cycle: "cycles/football-3ac.html",
      demande: "Conduire le ballon, le passer au bon moment, se rendre disponible. Le débutant regarde ses pieds ; le jeu ne s'ouvre que quand il lève la tête.",
      erreurs: ["Faire jouer vingt-deux élèves sur un terrain trop grand, sans toucher au format.",
        "Accepter le contrôle long qui éloigne le ballon du pied.",
        "Laisser les plus forts occuper l'axe et les autres rester sur les côtés."],
      securite: ["Terrain sans trou ni bordure, chaussures adaptées.",
        "Pas de tacle glissé, consigne dite et répétée.",
        "Poteaux de but protégés, pas de jeu derrière les buts."],
      situations: [
        { titre: "Conduite et prise d'information", but: "Lever la tête en conduisant.",
          dispositif: "Carré de quinze mètres, un ballon par élève, plots dispersés.",
          consigne: "Vous conduisez le ballon et vous annoncez à voix haute la couleur du plot que je montre.",
          observe: "L'élève lève-t-il la tête ou fixe-t-il le ballon ?" },
        { titre: "Passe en mouvement", but: "Passer devant le partenaire, pas sur ses pieds.",
          dispositif: "Deux colonnes face à face, distance de dix mètres, passes en avançant.",
          consigne: "La passe part devant celui qui court, jamais dans ses pieds.",
          observe: "La passe est-elle dosée et orientée ?" },
        { titre: "Quatre contre quatre, deux buts", but: "Jouer dans un espace réduit.",
          dispositif: "Terrain de vingt mètres sur trente, deux buts ou deux zones.", plein: true, demi: "un seul but (ou une seule zone) et la largeur coupée en deux couloirs : le but ne compte qu'après un changement de couloir.",
          consigne: "Tout le monde défend et tout le monde attaque. On ne reste pas devant.",
          observe: "Les joueurs se répartissent-ils ou suivent-ils tous le ballon ?" }
      ],
      criteres: [{ texte: "Conduite et contrôle orienté", part: "moteur" },
        { texte: "Qualité et à-propos de la passe", part: "moteur" },
        { texte: "Placement, replacement et respect de l'adversaire", part: "comportement" }],
      diff: ["Réduire le nombre de joueurs par équipe pour augmenter les touches de balle.",
        "Interdire la passe en arrière à l'équipe qui mène, pour obliger à jouer vers l'avant."]
    },

    "volley-ball": {
      nom: "Volley-ball", famille: "collectif", cycle: "cycles/volley-ball-2ac.html",
      demande: "Renverser un ballon qui arrive vite, au-dessus de soi, et le renvoyer dans un espace vide. Le débutant recule et fuit le ballon ; l'apprentissage commence par accepter de le recevoir.",
      erreurs: ["Commencer par le service réglementaire, qui fait perdre le ballon à chaque échange.",
        "Laisser le filet à hauteur adulte pour des débutants.",
        "Faire des équipes de six sur un terrain complet, où le ballon touche le sol sans être joué."],
      securite: ["Filet tendu, poteaux protégés et fixés.",
        "Pas de ballon dans les pieds pendant les consignes.",
        "Espace de recul dégagé derrière chaque camp."],
      situations: [
        { titre: "Ballon au-dessus de soi", but: "Se placer sous le ballon.",
          dispositif: "Un ballon pour deux, un lance au-dessus, l'autre renvoie à deux mains.",
          consigne: "Tu te places sous le ballon, tu le touches à deux mains au-dessus du front.",
          observe: "L'élève recule-t-il ou reste-t-il sous le ballon ?" },
        { titre: "Service par en dessous", but: "Mettre le ballon en jeu sans le perdre.",
          dispositif: "Deux camps, service à cinq mètres du filet.",
          consigne: "Service par en dessous, on vise la zone centrale, on ne cherche pas à marquer.",
          observe: "Combien de services passent ?" },
        { titre: "Trois touches obligatoires", but: "Jouer à trois avant de renvoyer.",
          dispositif: "Deux équipes de trois, filet bas, terrain réduit.",
          consigne: "Trois touches avant de renvoyer, et la troisième passe au-dessus du filet.",
          observe: "Les élèves se parlent-ils pour se répartir le ballon ?" }
      ],
      criteres: [{ texte: "Placement sous le ballon et touche à deux mains", part: "moteur" },
        { texte: "Service et renvoi dans le terrain", part: "moteur" },
        { texte: "Communication dans l'équipe et respect des trois touches", part: "comportement" }],
      diff: ["Autoriser la réception à deux mains basses pour l'élève qui a peur du ballon.",
        "Baisser le filet de vingt centimètres pour l'équipe en difficulté."]
    },

    "gymnastique-au-sol": {
      nom: "Gymnastique au sol", famille: "gym", cycle: "cycles/gymnastique-au-sol.html",
      demande: "Réaliser des éléments seul, sur un tapis, et les enchaîner avec de la tenue. Le corps est vu de tous, et c'est souvent là que la séance se joue.",
      erreurs: ["Faire répéter des éléments isolés sans jamais construire d'enchaînement.",
        "Laisser parer sans formation, ou laisser un élève aider un autre sans consigne.",
        "Noter la difficulté de l'élément en oubliant la tenue et la liaison."],
      securite: ["Tapis jointifs, sans espace, surface plane.",
        "Un élève à la fois sur l'atelier, parade assurée par l'enseignant.",
        "Aucun élément appris sans que la chute soit prévue."],
      situations: [
        { titre: "Tenir trois secondes", but: "Construire l'équilibre et la tenue.",
          dispositif: "Tapis, un élève par tapis, consigne individuelle.",
          consigne: "Ton équilibre tient trois secondes, sans bouger les mains ni les pieds.",
          observe: "L'équilibre est-il tenu ou traversé ?" },
        { titre: "Lier deux éléments", but: "Apprendre la liaison, pas seulement l'élément.",
          dispositif: "Tapis, deux éléments choisis par l'élève.",
          consigne: "On ne s'arrête pas entre les deux éléments. La liaison compte autant que l'élément.",
          observe: "Y a-t-il une rupture, un temps d'arrêt, un appui supplémentaire ?" },
        { titre: "Passage devant un observateur", but: "Tenir l'enchaînement devant un regard.",
          dispositif: "Deux ateliers, un observateur par élève avec une fiche de trois critères.",
          consigne: "Tu passes ton enchaînement complet. L'observateur note trois choses : le début, la liaison, la fin.",
          observe: "L'élève tient-il son enchaînement du début à la fin ?" }
      ],
      criteres: [{ texte: "Réalisation des éléments et tenue des équilibres", part: "moteur" },
        { texte: "Liaison entre les éléments et composition de l'enchaînement", part: "moteur" },
        { texte: "Aide et parade assurées par les élèves, respect du tour", part: "comportement" }],
      diff: ["Réduire le nombre d'éléments exigés, sans réduire la qualité de la liaison.",
        "Autoriser un appui supplémentaire au début du cycle, et le retirer à la fin."]
    }
  };

  return { grilles: grilles, niveaux: niveaux, sports: sports };
})();
