/* EPS Facile — banque de questions. Contenu rédigé pour le site, appuyé sur les règles officielles
   des activités et sur ce que le site enseigne déjà. Tout se passe dans le navigateur. */
window.QUESTIONS_DATA = (function () {
  var themes = {
    reglement: "Règlement et arbitrage",
    technique: "Technique",
    tactique: "Tactique et placement",
    vocabulaire: "Histoire et vocabulaire",
    sante: "Santé et sécurité",
    valeurs: "Valeurs et fair-play"
  };

  var sports = {
    "course-vitesse": { nom: "Course de vitesse", questions: [
      { t: "reglement", f: "qcm", q: "Sur quelle distance un élève de collège court-il le plus souvent en cycle de vitesse ?", o: ["30 à 50 mètres", "200 mètres", "800 mètres"], r: 0, e: "Le cycle de vitesse travaille la mise en action sur une distance courte, où le geste de départ est observable." },
      { t: "reglement", f: "vf", q: "Un départ avant le signal entraîne la disqualification du coureur.", r: true, e: "C'est la règle officielle : un seul faux départ suffit." },
      { t: "reglement", f: "courte", q: "Que doit faire le coureur s'il sort de son couloir pendant la course ?", r: "Il est disqualifié", e: "Sortir de son couloir, ou marcher sur la ligne, entraîne la disqualification sur les courses en couloirs." },
      { t: "technique", f: "qcm", q: "Sur quels appuis se joue principalement la mise en action ?", o: ["Les trois premiers appuis", "Le dernier appui", "Les dix premiers appuis"], r: 0, e: "Le départ se gagne dans les trois premiers appuis, avant que le buste ne se redresse." },
      { t: "technique", f: "vf", q: "Pour courir plus vite, il faut allonger la foulée au maximum dès le premier pas.", r: false, e: "Allonger la foulée trop tôt casse la fréquence : on cherche d'abord la fréquence, l'amplitude vient ensuite." },
      { t: "tactique", f: "courte", q: "Que signifie « courir dans son couloir » en situation d'apprentissage ?", r: "Rester dans la ligne tracée, sans empiéter chez le voisin", e: "Le couloir matérialise la trajectoire : c'est une règle de sécurité et une condition du geste." },
      { t: "tactique", f: "qcm", q: "Comment organiser les passages pour que la classe attende peu ?", o: ["Deux colonnes, départs alternés", "Une seule file de trente élèves", "Tous en même temps"], r: 0, e: "Deux colonnes qui alternent donnent deux fois plus de passages et évitent l'attente." },
      { t: "vocabulaire", f: "qcm", q: "Comment appelle-t-on la phase entre le signal de départ et la course lancée ?", o: ["La mise en action", "Le finish", "Le relais"], r: 0, e: "La mise en action couvre les premiers appuis jusqu'au redressement du buste." },
      { t: "vocabulaire", f: "courte", q: "Que mesure un chronomètre sur 50 mètres ?", r: "Le temps de course", e: "Le chrono donne un temps, pas une note : la note se compose avec la grille officielle." },
      { t: "sante", f: "vf", q: "Un sprint peut se faire sans échauffement si la séance est courte.", r: false, e: "Le sprint est l'activité où le muscle froid se blesse le plus : l'échauffement n'est pas facultatif." },
      { t: "sante", f: "qcm", q: "Que prévoir après la ligne d'arrivée ?", o: ["Une zone dégagée pour ralentir", "Un mur", "Rien de particulier"], r: 0, e: "On ne s'arrête pas net après un sprint : il faut une zone de décélération." },
      { t: "valeurs", f: "vf", q: "Se moquer du temps d'un camarade plus lent est une atteinte au fair-play.", r: true, e: "Le respect des autres coureurs fait partie des comportements attendus et se note." }
    ]},

    "course-duree": { nom: "Course de durée", questions: [
      { t: "reglement", f: "vf", q: "En course de durée scolaire, marcher quelques secondes fait perdre la totalité de la note.", r: false, e: "La note se compose sur la performance et le comportement ; la marche est un indicateur, pas une faute éliminatoire." },
      { t: "reglement", f: "qcm", q: "Que signifie « allure régulière » ?", o: ["Tenir le même rythme du début à la fin", "Partir vite puis ralentir", "Accélérer à chaque tour"], r: 0, e: "La régularité est le premier critère de la course de durée." },
      { t: "technique", f: "qcm", q: "Quel repère simple permet à un élève de trouver son allure ?", o: ["Pouvoir dire une phrase en courant", "Compter ses foulées", "Regarder ses chaussures"], r: 0, e: "La parole est un test d'allure accessible sans matériel : si l'élève ne peut plus parler, il est trop vite." },
      { t: "technique", f: "vf", q: "La respiration doit être forcée et profonde à chaque pas.", r: false, e: "On laisse la respiration s'installer ; forcer le rythme crée un essoufflement et de l'angoisse." },
      { t: "tactique", f: "courte", q: "Comment répartir l'effort sur une course de six minutes ?", r: "Partir doucement et garder la même allure jusqu'au bout", e: "Le départ trop rapide est la première cause d'arrêt en course de durée." },
      { t: "tactique", f: "qcm", q: "Que faire des élèves qui terminent leur course très tôt ?", o: ["Leur donner une récupération active puis un second passage", "Les faire asseoir", "Les envoyer ranger le matériel"], r: 0, e: "Une récupération active suivie d'un second passage évite l'attente et double le temps de course." },
      { t: "vocabulaire", f: "qcm", q: "Que désigne l'expression « effort perçu » ?", o: ["Ce que l'élève ressent de son effort", "La vitesse mesurée au chrono", "La distance parcourue"], r: 0, e: "L'effort perçu est une donnée interne : il se déclare, il ne se mesure pas au chrono." },
      { t: "vocabulaire", f: "courte", q: "Comment appelle-t-on la vitesse maximale aérobie, en abrégé ?", r: "La VMA", e: "La VMA sert à fixer des allures d'entraînement, pas à classer les élèves." },
      { t: "sante", f: "vf", q: "Un élève qui signale une douleur doit continuer pour ne pas perdre sa note.", r: false, e: "Une douleur arrête la course : la note ne vaut pas un risque." },
      { t: "sante", f: "qcm", q: "À quel moment de la journée vaut-il mieux éviter une séance de course longue ?", o: ["Aux heures les plus chaudes", "Le matin", "Après la récréation"], r: 0, e: "La chaleur est le premier facteur de malaise en course de durée." },
      { t: "valeurs", f: "vf", q: "Accompagner un camarade qui ralentit en courant à côté de lui est un comportement à valoriser.", r: true, e: "L'entraide fait partie des comportements attendus en course de durée." }
    ]},

    "demi-fond": { nom: "Demi-fond", questions: [
      { t: "reglement", f: "qcm", q: "Sur quelle distance court-on en demi-fond scolaire ?", o: ["De 500 à 1 000 mètres", "De 60 à 100 mètres", "Un marathon"], r: 0, e: "Le demi-fond scolaire se court sur des distances intermédiaires, entre le sprint et le fond." },
      { t: "reglement", f: "vf", q: "En course, bousculer un adversaire pour passer est autorisé.", r: false, e: "La bousculade entraîne un avertissement ou une disqualification." },
      { t: "technique", f: "qcm", q: "Que cherche-t-on d'abord dans la foulée de demi-fond ?", o: ["La régularité", "La longueur maximale", "La fréquence maximale"], r: 0, e: "Sur une course longue, la régularité de la foulée économise l'énergie." },
      { t: "technique", f: "vf", q: "Le buste doit rester droit et les bras relâchés pendant la course.", r: true, e: "Une position droite et des bras relâchés limitent le coût énergétique." },
      { t: "tactique", f: "courte", q: "Que signifie « partir derrière » et pourquoi le travailler ?", r: "Laisser un camarade partir devant et rester à distance jusqu'au dernier tour", e: "Partir derrière oblige l'élève à gérer son effort au lieu de le dépenser d'un coup." },
      { t: "tactique", f: "qcm", q: "Quand un élève doit-il accélérer dans une course à allure ?", o: ["Dans le dernier tour", "Dès le premier mètre", "À chaque plot"], r: 0, e: "L'accélération finale se prépare : elle n'a de sens que si l'allure a été tenue avant." },
      { t: "vocabulaire", f: "qcm", q: "Que désigne le mot « allure » ?", o: ["Le rythme de course, souvent exprimé par tour ou par kilomètre", "La vitesse maximale de l'élève", "La longueur de la piste"], r: 0, e: "L'allure est un rythme, pas une performance maximale." },
      { t: "vocabulaire", f: "courte", q: "Comment appelle-t-on la distance parcourue en un tour sur une piste d'athlétisme standard ?", r: "400 mètres", e: "La piste standard mesure 400 mètres au couloir intérieur." },
      { t: "sante", f: "vf", q: "Après une course intense, il faut s'arrêter net et s'allonger.", r: false, e: "L'arrêt net peut provoquer un malaise : on récupère en marchant." },
      { t: "sante", f: "qcm", q: "Que faut-il vérifier avant une séance de demi-fond en extérieur ?", o: ["L'état du sol et l'absence d'obstacle", "La couleur des dossards", "Le nombre de plots"], r: 0, e: "Le sol et les obstacles sont la première cause d'accident en course." },
      { t: "valeurs", f: "vf", q: "Encourager un camarade pendant la course est un comportement noté dans la grille.", r: true, e: "L'encouragement et l'aide aux autres relèvent du comportement attendu." }
    ]},

    "saut-en-longueur": { nom: "Saut en longueur", questions: [
      { t: "reglement", f: "qcm", q: "Que se passe-t-il si le pied d'appel dépasse la planche ?", o: ["Le saut est nul", "Le saut est mesuré quand même", "Le sauteur recule de deux mètres"], r: 0, e: "Un appui au-delà de la planche rend le saut nul." },
      { t: "reglement", f: "vf", q: "La mesure se prend du point d'appel jusqu'au point de chute le plus proche.", r: true, e: "On mesure du bord de la planche au point le plus proche laissé dans le sable." },
      { t: "reglement", f: "courte", q: "Combien d'essais un élève a-t-il en compétition scolaire, en général ?", r: "Trois essais", e: "Trois essais, avec la possibilité de retenir le meilleur." },
      { t: "technique", f: "qcm", q: "Quel est le moment décisif du saut en longueur ?", o: ["L'impulsion", "La réception", "Le départ de l'élan"], r: 0, e: "L'impulsion transforme la vitesse horizontale en saut : tout le reste dépend d'elle." },
      { t: "technique", f: "vf", q: "Il faut ralentir avant la planche pour bien sauter.", r: false, e: "Ralentir avant l'appui fait perdre la vitesse acquise : on accélère jusqu'à la planche." },
      { t: "tactique", f: "qcm", q: "À quoi sert un élan mesuré ?", o: ["À arriver au même endroit à chaque essai", "À sauter plus haut", "À économiser le sable"], r: 0, e: "Un élan stable rend le pied d'appel prévisible et permet de corriger." },
      { t: "tactique", f: "courte", q: "Que faire après chaque saut dans le bac ?", r: "Sortir par l'avant du bac", e: "Sortir par l'arrière ou sur le côté fausse la mesure et gêne le sauteur suivant." },
      { t: "vocabulaire", f: "qcm", q: "Comment appelle-t-on le fait de prendre appui sur la planche ?", o: ["L'impulsion", "La réception", "La course d'élan"], r: 0, e: "L'impulsion est le contact au sol qui transforme la course en saut." },
      { t: "vocabulaire", f: "courte", q: "Comment appelle-t-on la partie du saut où l'élève retombe ?", r: "La réception", e: "La réception se prépare : jambes groupées, sortie vers l'avant." },
      { t: "sante", f: "vf", q: "Le sable doit être ratissé avant chaque passage.", r: true, e: "Un bac ratissé évite les entorses et permet une mesure juste." },
      { t: "sante", f: "qcm", q: "Que faut-il contrôler sur la planche d'appel ?", o: ["Qu'elle affleure le sol, sans rebord", "Sa couleur", "Son poids"], r: 0, e: "Une planche en relief provoque des chutes à pleine vitesse." },
      { t: "valeurs", f: "vf", q: "Un élève peut mesurer le saut de son camarade et noter le résultat sur la fiche.", r: true, e: "Confier la mesure et la fiche responsabilise et fait apprendre la règle." }
    ]},

    "saut-en-hauteur": { nom: "Saut en hauteur", questions: [
      { t: "reglement", f: "qcm", q: "Combien d'essais un sauteur a-t-il à chaque hauteur ?", o: ["Trois", "Un", "Cinq"], r: 0, e: "Trois essais par hauteur, et l'élève peut passer une hauteur." },
      { t: "reglement", f: "vf", q: "Faire tomber la barre annule l'essai.", r: true, e: "La barre qui tombe, ou le sauteur qui touche le sol au-delà des montants, annule l'essai." },
      { t: "technique", f: "qcm", q: "Quel est le principe du franchissement enseigné aujourd'hui ?", o: ["Passer de dos, en enroulant", "Passer en ciseau, assis", "Passer les pieds devant"], r: 0, e: "Le franchissement dorsal, popularisé par le Fosbury, est la technique de référence." },
      { t: "technique", f: "vf", q: "La course d'élan en hauteur se fait en ligne droite face à la barre.", r: false, e: "L'élan est courbe : il sert à transformer la vitesse en élévation." },
      { t: "tactique", f: "courte", q: "Pourquoi choisir une hauteur de départ basse ?", r: "Pour réussir un premier saut et prendre confiance", e: "Un premier saut réussi installe la confiance et règle les appuis." },
      { t: "tactique", f: "qcm", q: "Que doit regarder l'élève pendant la course d'élan ?", o: ["L'horizon, pas la barre", "Ses pieds", "La barre uniquement"], r: 0, e: "Regarder la barre casse la course : le regard se porte loin devant." },
      { t: "vocabulaire", f: "qcm", q: "Comment appelle-t-on la technique de franchissement dorsal ?", o: ["Le Fosbury", "Le ciseau", "Le rouleau"], r: 0, e: "Le Fosbury porte le nom de l'athlète qui l'a popularisée." },
      { t: "vocabulaire", f: "courte", q: "Comment appelle-t-on les deux supports verticaux de la barre ?", r: "Les montants", e: "Les montants portent la barre et doivent être protégés." },
      { t: "sante", f: "vf", q: "Le tapis doit être continu, sans espace entre les blocs.", r: true, e: "Un espace entre deux blocs est la cause classique d'entorse à la réception." },
      { t: "sante", f: "qcm", q: "Que fait-on pendant qu'un élève saute ?", o: ["Les autres attendent hors de la zone de chute", "Les autres se placent derrière le tapis", "Les autres tiennent le tapis"], r: 0, e: "Un seul sauteur à la fois, les autres hors de la zone." },
      { t: "valeurs", f: "vf", q: "Un élève qui échoue trois fois doit être moqué pour qu'il progresse.", r: false, e: "La moquerie fait abandonner l'activité : elle est contraire au fair-play." }
    ]},

    "lancer-de-poids": { nom: "Lancer de poids", questions: [
      { t: "reglement", f: "qcm", q: "Comment le poids doit-il être lancé en compétition ?", o: ["Poussé depuis l'épaule", "Lancé à une main depuis le bas", "Jeté à deux mains"], r: 0, e: "Le règlement impose une poussée depuis l'épaule, dans un cercle." },
      { t: "reglement", f: "vf", q: "Sortir du cercle par l'avant après le lancer annule l'essai.", r: true, e: "On sort par l'arrière du cercle, après l'atterrissage de l'engin." },
      { t: "reglement", f: "courte", q: "Dans quel secteur l'engin doit-il tomber pour être valable ?", r: "Dans le secteur de chute tracé", e: "Un lancer hors du secteur est nul." },
      { t: "technique", f: "qcm", q: "Où se place l'engin avant la poussée ?", o: ["Sous le menton, contre le cou", "Sur l'épaule, bras tendu", "À hauteur de hanche"], r: 0, e: "L'engin reste contre le cou, sous le menton, jusqu'à la poussée." },
      { t: "technique", f: "vf", q: "Le coude doit partir vers l'extérieur pendant la poussée.", r: false, e: "Le coude passe devant : partir vers l'extérieur disperse la force." },
      { t: "tactique", f: "courte", q: "Pourquoi un seul élève lance-t-il à la fois ?", r: "Pour la sécurité : personne ne doit être dans le secteur", e: "Le lancer se fait sur ordre, un seul engin en l'air." },
      { t: "tactique", f: "qcm", q: "Comment ramasser les engins ?", o: ["Groupé, après le dernier lancer", "Chacun le sien, tout de suite", "En courant"], r: 0, e: "Le ramassage groupé évite les croisements et les chocs." },
      { t: "vocabulaire", f: "qcm", q: "Comment appelle-t-on l'engin utilisé en apprentissage, plus léger que le poids ?", o: ["Un medecine-ball", "Un javelot", "Un disque"], r: 0, e: "Le medecine-ball permet d'apprendre le geste sans charger l'épaule." },
      { t: "vocabulaire", f: "courte", q: "Comment appelle-t-on l'aire d'où l'on lance ?", r: "Le cercle de lancer", e: "Le cercle délimite la zone autorisée pendant le lancer." },
      { t: "sante", f: "vf", q: "L'épaule doit être échauffée avant tout lancer.", r: true, e: "L'épaule est l'articulation la plus exposée au lancer de poids." },
      { t: "sante", f: "qcm", q: "Que ne faut-il jamais faire avec un engin ?", o: ["Le renvoyer à un camarade", "Le poser au sol", "Le lancer sur ordre"], r: 0, e: "Un engin ne se lance jamais en retour : on le rapporte à la main." },
      { t: "valeurs", f: "vf", q: "Attendre l'ordre de l'enseignant pour lancer fait partie des règles de sécurité et de respect.", r: true, e: "Le respect du signal protège le groupe entier." }
    ]},

    "basketball": { nom: "Basket-ball", questions: [
      { t: "reglement", f: "qcm", q: "Combien de joueurs compte une équipe sur le terrain ?", o: ["Cinq", "Six", "Sept"], r: 0, e: "Le basket se joue à cinq contre cinq." },
      { t: "reglement", f: "qcm", q: "Combien de points vaut un panier marqué derrière la ligne des trois points ?", o: ["Trois", "Deux", "Un"], r: 0, e: "Deux points dans la zone, trois derrière la ligne, un sur lancer franc." },
      { t: "reglement", f: "vf", q: "Un joueur peut avancer en dribblant, puis reprendre le dribble après l'avoir arrêté.", r: false, e: "Reprendre le dribble après l'avoir arrêté est une violation : c'est le double dribble." },
      { t: "technique", f: "qcm", q: "Que fait un joueur qui reçoit le ballon et veut le protéger ?", o: ["Il pivote en gardant le ballon contre lui", "Il recule en marchant", "Il lance loin devant"], r: 0, e: "Le pivot protège le ballon et ouvre la passe." },
      { t: "technique", f: "vf", q: "Le tir en course se déclenche sur un appui du pied opposé à la main qui tire.", r: true, e: "L'appui opposé donne l'équilibre et la portée du tir." },
      { t: "tactique", f: "courte", q: "Pourquoi le jeu en grappe est-il un problème ?", r: "Parce que tous les joueurs se regroupent autour du ballon et personne ne se démarque", e: "Sans espace, le jeu se bloque : la passe devient impossible." },
      { t: "tactique", f: "qcm", q: "Que signifie « se démarquer » ?", o: ["Se rendre disponible dans un espace libre", "Marquer un panier", "Dribbler vite"], r: 0, e: "Le démarquage consiste à créer une ligne de passe en s'éloignant de son défenseur." },
      { t: "vocabulaire", f: "qcm", q: "Comment appelle-t-on la zone proche du panier ?", o: ["La raquette", "Le rond central", "La ligne de fond"], r: 0, e: "La raquette est la zone peinte sous le panier." },
      { t: "vocabulaire", f: "courte", q: "Comment appelle-t-on une passe qui amène directement un panier ?", r: "Une passe décisive", e: "La passe décisive est la dernière avant le panier." },
      { t: "sante", f: "vf", q: "Un contact violent est autorisé pour prendre le ballon.", r: false, e: "Le contact est sanctionné : le basket est un sport d'adresse et de vitesse, pas de choc." },
      { t: "sante", f: "qcm", q: "Que vérifie-t-on avant la séance sur un terrain extérieur ?", o: ["Le sol, les poteaux et les paniers", "La couleur des maillots", "Le nombre de spectateurs"], r: 0, e: "Sol sec, poteaux protégés, paniers fixés : la sécurité se vérifie avant." },
      { t: "valeurs", f: "vf", q: "Un élève peut arbitrer un match et annoncer ses décisions à voix haute.", r: true, e: "Arbitrer fait partie des rôles à tenir dans un cycle de sports collectifs." }
    ]},

    "handball": { nom: "Handball", questions: [
      { t: "reglement", f: "qcm", q: "Combien de pas un joueur peut-il faire ballon en main ?", o: ["Trois", "Cinq", "Autant qu'il veut"], r: 0, e: "Trois pas maximum, ballon en main." },
      { t: "reglement", f: "qcm", q: "Combien de temps un joueur peut-il garder le ballon sans dribbler, sans jouer ?", o: ["Trois secondes", "Dix secondes", "Une minute"], r: 0, e: "Trois secondes, puis il doit passer, tirer ou dribbler." },
      { t: "reglement", f: "vf", q: "Un joueur peut entrer dans la zone du gardien avec le ballon.", r: false, e: "La zone de six mètres est réservée au gardien : y entrer avec le ballon est une faute." },
      { t: "reglement", f: "courte", q: "Que sanctionne un carton rouge ?", r: "L'exclusion définitive du joueur", e: "Le rouge exclut le joueur pour le reste du match." },
      { t: "technique", f: "qcm", q: "Comment se fait un tir en appui ?", o: ["Trois pas, appui du pied opposé au bras qui tire", "Un saut sans élan", "Un tir à deux mains"], r: 0, e: "L'appui opposé donne la rotation du buste et la puissance du tir." },
      { t: "technique", f: "vf", q: "La réception se fait à deux mains, bras tendus vers le ballon.", r: true, e: "Recevoir à deux mains limite les pertes de balle." },
      { t: "tactique", f: "courte", q: "Que signifie « repli défensif » ?", r: "Revenir rapidement en défense après la perte du ballon", e: "Le repli évite les attaques à trois contre un." },
      { t: "tactique", f: "qcm", q: "Que cherche une attaque pour marquer de près ?", o: ["Un décalage qui libère un tireur près de la zone", "Un tir de loin", "Une passe au gardien"], r: 0, e: "Le décalage crée l'espace : la passe ou le crochet libère le tireur." },
      { t: "vocabulaire", f: "qcm", q: "Comment appelle-t-on le jet à sept mètres ?", o: ["Un jet de penalty", "Un entre-deux", "Un engagement"], r: 0, e: "Le jet de sept mètres sanctionne une faute qui empêche un but probable." },
      { t: "vocabulaire", f: "courte", q: "Comment appelle-t-on la zone de six mètres devant le but ?", r: "La zone du gardien", e: "Elle est matérialisée par la ligne de six mètres." },
      { t: "sante", f: "vf", q: "Le gardien doit être protégé par une consigne claire sur les tirs à la tête.", r: true, e: "La sécurité du gardien est une responsabilité de l'enseignant." },
      { t: "sante", f: "qcm", q: "Que faut-il vérifier sur les buts avant la séance ?", o: ["Qu'ils sont fixés au sol", "Qu'ils sont neufs", "Qu'ils ont un filet rouge"], r: 0, e: "Un but non fixé bascule : c'est un risque majeur." },
      { t: "valeurs", f: "vf", q: "Discuter une décision d'arbitre en cours de match est un comportement sanctionné.", r: true, e: "Le respect de l'arbitre, élève ou enseignant, fait partie des règles." }
    ]},

    "football": { nom: "Football", questions: [
      { t: "reglement", f: "qcm", q: "Combien de joueurs compte une équipe sur le terrain, gardien compris ?", o: ["Onze", "Neuf", "Sept"], r: 0, e: "Onze joueurs, gardien compris." },
      { t: "reglement", f: "vf", q: "Un joueur peut toucher le ballon de la main pour se défendre.", r: false, e: "La main est interdite, sauf pour le gardien dans sa surface." },
      { t: "reglement", f: "courte", q: "Que sanctionne un carton jaune ?", r: "Un avertissement", e: "Deux jaunes dans le même match entraînent l'exclusion." },
      { t: "technique", f: "qcm", q: "Que signifie « contrôle orienté » ?", o: ["Contrôler le ballon en le poussant vers l'espace libre", "Arrêter le ballon sous le pied", "Contrôler de la tête"], r: 0, e: "Le contrôle orienté enchaîne la prise du ballon et la direction de jeu." },
      { t: "technique", f: "vf", q: "La passe se fait dans les pieds du partenaire, même s'il court.", r: false, e: "La passe se fait devant le partenaire, dans sa course." },
      { t: "tactique", f: "courte", q: "Pourquoi les équipes réduites font-elles progresser les débutants ?", r: "Parce que chacun touche plus souvent le ballon", e: "Moins de joueurs, plus de touches et plus de décisions par élève." },
      { t: "tactique", f: "qcm", q: "Que fait un joueur qui n'a pas le ballon ?", o: ["Il se rend disponible dans un espace libre", "Il suit le porteur", "Il reste immobile"], r: 0, e: "Le jeu sans ballon crée les solutions : s'écarter, appeler, occuper la largeur." },
      { t: "vocabulaire", f: "qcm", q: "Comment appelle-t-on la remise en jeu depuis la touche ?", o: ["Une touche", "Un corner", "Un dégagement"], r: 0, e: "La touche se joue à deux mains, pieds au sol, derrière la ligne." },
      { t: "vocabulaire", f: "courte", q: "Comment appelle-t-on la faute commise dans la surface et sanctionnée d'un tir au but ?", r: "Un penalty", e: "Le penalty se tire à onze mètres du but." },
      { t: "sante", f: "vf", q: "Le tacle glissé est interdit en milieu scolaire.", r: true, e: "Le tacle glissé est la cause principale de blessure en football scolaire." },
      { t: "sante", f: "qcm", q: "Que vérifie-t-on sur le terrain avant la séance ?", o: ["Les trous, les bordures et les poteaux", "La longueur du gazon", "La couleur des buts"], r: 0, e: "Un terrain irrégulier provoque entorses et chutes." },
      { t: "valeurs", f: "vf", q: "Laisser un camarade tirer le penalty à sa place peut être un geste de fair-play.", r: true, e: "Le fair-play se voit aussi dans ces gestes-là." }
    ]},

    "volley-ball": { nom: "Volley-ball", questions: [
      { t: "reglement", f: "qcm", q: "Combien de touches de balle une équipe peut-elle faire avant de renvoyer ?", o: ["Trois", "Deux", "Autant qu'elle veut"], r: 0, e: "Trois touches maximum, et un joueur ne touche pas deux fois de suite." },
      { t: "reglement", f: "vf", q: "Le ballon peut être bloqué ou tenu à la réception.", r: false, e: "Le ballon doit être frappé : le tenir est une faute." },
      { t: "reglement", f: "courte", q: "Que fait une équipe quand elle gagne le service ?", r: "Elle tourne d'un poste", e: "La rotation est obligatoire après avoir gagné le service." },
      { t: "technique", f: "qcm", q: "Comment se fait une manchette ?", o: ["Avant-bras joints, jambes fléchies", "Mains ouvertes au-dessus de la tête", "Une main au sol"], r: 0, e: "La manchette se joue avec les avant-bras, jambes fléchies pour passer sous le ballon." },
      { t: "technique", f: "vf", q: "La passe à dix doigts se joue au-dessus du front.", r: true, e: "La passe haute se joue au-dessus du front, doigts ouverts." },
      { t: "tactique", f: "courte", q: "Pourquoi baisser le filet avec des débutants ?", r: "Pour que les échanges durent et que le ballon soit jouable", e: "Un filet trop haut tue l'échange : le ballon tombe sans être joué." },
      { t: "tactique", f: "qcm", q: "Que fait l'équipe après avoir reçu le service ?", o: ["Elle organise trois touches : réception, passe, renvoi", "Elle renvoie directement", "Elle passe au libéro"], r: 0, e: "Les trois touches structurent le jeu : réception, passe, attaque." },
      { t: "vocabulaire", f: "qcm", q: "Comment appelle-t-on le joueur défenseur en maillot différent ?", o: ["Le libéro", "Le passeur", "L'ailier"], r: 0, e: "Le libéro ne peut ni attaquer ni servir, et ne joue qu'à l'arrière." },
      { t: "vocabulaire", f: "courte", q: "Comment appelle-t-on le geste qui met le ballon en jeu ?", r: "Le service", e: "Le service se fait derrière la ligne de fond." },
      { t: "sante", f: "vf", q: "Les poteaux du filet doivent être protégés et fixés.", r: true, e: "Les poteaux non protégés sont une cause fréquente de choc." },
      { t: "sante", f: "qcm", q: "Que faire des ballons pendant les consignes ?", o: ["Les poser au sol, hors des pieds", "Les garder en main", "Les lancer"], r: 0, e: "Un ballon dans les pieds pendant une consigne suffit à faire tomber un élève." },
      { t: "valeurs", f: "vf", q: "Annoncer la balle à ses partenaires fait partie du jeu et se travaille.", r: true, e: "La communication est une compétence du joueur de volley." }
    ]},

    "gymnastique-au-sol": { nom: "Gymnastique au sol", questions: [
      { t: "reglement", f: "qcm", q: "Que compte l'évaluation en gymnastique, en plus des éléments ?", o: ["La tenue et les liaisons", "La vitesse d'exécution", "Le nombre de sauts"], r: 0, e: "Un enchaînement se note sur les éléments, leur liaison et la tenue." },
      { t: "reglement", f: "vf", q: "Un élément raté peut être recommencé sans conséquence sur la note.", r: false, e: "Un élément raté ou une chute entraîne une déduction prévue par le barème." },
      { t: "reglement", f: "courte", q: "Que fait l'élève au début et à la fin de son enchaînement ?", r: "Il salue le jury", e: "Le salut marque le début et la fin du passage." },
      { t: "technique", f: "qcm", q: "Que cherche-t-on d'abord dans un équilibre ?", o: ["La tenue pendant trois secondes", "La hauteur", "La vitesse"], r: 0, e: "Un équilibre tenu est un équilibre maîtrisé." },
      { t: "technique", f: "vf", q: "Une roulade avant se termine debout, sans appui des mains.", r: false, e: "La roulade avant se termine accroupi, puis on se relève." },
      { t: "tactique", f: "courte", q: "Pourquoi construire un enchaînement plutôt que des éléments isolés ?", r: "Parce que la liaison est ce qui est évalué et ce qui s'apprend", e: "L'enchaînement oblige à maîtriser les transitions." },
      { t: "tactique", f: "qcm", q: "Que fait un élève qui attend son tour sur l'atelier ?", o: ["Il observe et parie si l'enseignant l'a formé", "Il s'entraîne à côté", "Il range le tapis"], r: 0, e: "L'observation et la parade sont des rôles d'apprentissage." },
      { t: "vocabulaire", f: "qcm", q: "Comment appelle-t-on l'aide donnée pour sécuriser un élément ?", o: ["La parade", "La liaison", "La tenue"], r: 0, e: "La parade accompagne l'élève et prévient la chute." },
      { t: "vocabulaire", f: "courte", q: "Comment appelle-t-on le fait de passer d'un élément à un autre sans arrêt ?", r: "La liaison", e: "La liaison donne sa valeur à l'enchaînement." },
      { t: "sante", f: "vf", q: "Les tapis doivent être jointifs, sans espace entre eux.", r: true, e: "Un espace entre deux tapis provoque des chutes de mains et des entorses." },
      { t: "sante", f: "qcm", q: "Quand un élément peut-il être appris ?", o: ["Quand la chute est prévue et l'aide assurée", "Quand l'élève le demande", "À la fin du cycle"], r: 0, e: "On n'apprend pas un élément sans avoir organisé la chute." },
      { t: "valeurs", f: "vf", q: "Se moquer d'un camarade qui rate un élément est contraire au fair-play.", r: true, e: "En gymnastique, le regard des autres est le premier obstacle : le respect est une condition d'apprentissage." }
    ]}
  };

  return { themes: themes, sports: sports };
})();
