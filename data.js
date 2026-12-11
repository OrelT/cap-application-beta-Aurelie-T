// Données pédagogiques 100 % alignées sur le cours de 3e TQ (Création graphique)
// Palette officielle pipetée sur le cercle chromatique HD d'Aurélie Tirrito

const APP_CONFIG = {
  accessCode: "3TQ2026",
  storageKey: "cap_couleur_beta_v1"
};

// 12 teintes exactes du cercle chromatique (ordre horaire 1 -> 12, Magenta en haut)
const WHEEL_COLORS = [
  { num: 1,  name: "Magenta",      hex: "#941761", cat: "P", temp: "chaude", textLight: true,  mix: null },
  { num: 2,  name: "Rouge-violet", hex: "#8B2083", cat: "T", temp: "chaude", textLight: true,  mix: ["Magenta", "Violet"] },
  { num: 3,  name: "Violet",       hex: "#6A2784", cat: "S", temp: "froide", textLight: true,  mix: ["Magenta", "Cyan"] },
  { num: 4,  name: "Bleu-violet",  hex: "#26367B", cat: "T", temp: "froide", textLight: true,  mix: ["Cyan", "Violet"] },
  { num: 5,  name: "Cyan",         hex: "#0F5494", cat: "P", temp: "froide", textLight: true,  mix: null },
  { num: 6,  name: "Bleu-vert",    hex: "#158296", cat: "T", temp: "froide", textLight: true,  mix: ["Cyan", "Vert"] },
  { num: 7,  name: "Vert",         hex: "#45AD3C", cat: "S", temp: "froide", textLight: true,  mix: ["Cyan", "Jaune"] },
  { num: 8,  name: "Jaune-vert",   hex: "#9AC43E", cat: "T", temp: "froide", textLight: false, mix: ["Jaune", "Vert"] },
  { num: 9,  name: "Jaune",        hex: "#EEEA76", cat: "P", temp: "chaude", textLight: false, mix: null },
  { num: 10, name: "Jaune-orangé", hex: "#FABE29", cat: "T", temp: "chaude", textLight: false, mix: ["Jaune", "Orange"] },
  { num: 11, name: "Orange",       hex: "#F18B3B", cat: "S", temp: "chaude", textLight: false, mix: ["Magenta", "Jaune"] },
  { num: 12, name: "Rouge-orangé", hex: "#CC1917", cat: "T", temp: "chaude", textLight: true,  mix: ["Magenta", "Orange"] }
];

// 8 Flashcards 3D avec les vrais visuels HD du dossier
const FLASHCARDS = [
  {
    id: 1,
    title: "La synthèse additive",
    img: "01_synthese_additive.png",
    accent: "#CC1917",
    textAccent: "#A61110",
    paperRef: "Fiche A & Théorie 3.5.9",
    html: `
      <p>Manière de créer des couleurs avec de la <strong>lumière</strong> (écrans : télévision, ordinateur, smartphone) à partir de 3 lumières de base : <strong>Rouge, Vert, Bleu (RVB)</strong>.</p>
      <ul>
        <li><strong>Sans lumière</strong> : on obtient du noir.</li>
        <li><strong>3 lumières au maximum</strong> : on obtient du blanc.</li>
        <li><strong>2 par 2</strong> : on obtient cyan, magenta et jaune (CMJ).</li>
      </ul>`
  },
  {
    id: 2,
    title: "La synthèse soustractive",
    img: "02_synthese_soustractive.png",
    accent: "#941761",
    textAccent: "#831255",
    paperRef: "Fiche A & Théorie 3.5.9",
    html: `
      <p>Manière de créer des couleurs en mélangeant des <strong>encres, peintures ou pigments</strong> (art et impression) à partir de <strong>Cyan, Magenta, Jaune (CMJ)</strong>.</p>
      <ul>
        <li><strong>Sans encre</strong> : le support reste blanc.</li>
        <li><strong>Plus de pigments</strong> = couleur plus sombre.</li>
        <li><strong>En imprimerie</strong> : ajout du noir pur → <strong>CMJN</strong>.</li>
      </ul>`
  },
  {
    id: 3,
    title: "Le cercle chromatique",
    img: "03_cercle_chromatique.png",
    accent: "#6A2784",
    textAccent: "#5B1E73",
    paperRef: "Fiche B & Atelier 3.5.5",
    html: `
      <p>Représentation visuelle qui organise les <strong>12 couleurs</strong> sous forme de cercle pour comprendre leurs relations.</p>
      <p>On y retrouve les couleurs <strong>primaires</strong>, <strong>secondaires</strong> et <strong>tertiaires</strong>. Il aide aussi à repérer les couleurs opposées (complémentaires) et les harmonies.</p>`
  },
  {
    id: 4,
    title: "Les couleurs primaires",
    img: "04_primaires_notext.png",
    accent: "#0F5494",
    textAccent: "#0B467D",
    paperRef: "Fiche A & Fiche B (3.5.8)",
    html: `
      <p>Ce sont les <strong>trois couleurs de base</strong> en synthèse soustractive : le <strong>cyan</strong>, le <strong>magenta</strong> et le <strong>jaune</strong>.</p>
      <p>Elles ne peuvent pas être créées en mélangeant d’autres couleurs : en peinture, on part toujours de ces trois teintes pures.</p>`
  },
  {
    id: 5,
    title: "Les couleurs secondaires",
    img: "05_secondaires_notext.png",
    accent: "#45AD3C",
    textAccent: "#1D6F24",
    paperRef: "Annexe 3.5.6 & Fiche C",
    html: `
      <p>Obtenues en mélangeant <strong>deux couleurs primaires</strong> en proportions égales :</p>
      <ul>
        <li><strong>Cyan + Jaune</strong> = Vert</li>
        <li><strong>Magenta + Jaune</strong> = Orange</li>
        <li><strong>Magenta + Cyan</strong> = Violet</li>
      </ul>
      <p>Elles se placent exactement entre les deux primaires qui les créent.</p>`
  },
  {
    id: 6,
    title: "Les couleurs tertiaires",
    img: "06_tertiaires_notext.png",
    accent: "#158296",
    textAccent: "#0C5F6E",
    paperRef: "Annexe 3.5.6 & Fiche C",
    html: `
      <p>Obtenues en mélangeant <strong>une primaire avec une secondaire voisine</strong> (6 teintes intermédiaires) :</p>
      <ul class="cols2-list">
        <li>• Jaune-orangé</li>
        <li>• Rouge-orangé</li>
        <li>• Rouge-violet</li>
        <li>• Bleu-violet</li>
        <li>• Bleu-vert</li>
        <li>• Jaune-vert</li>
      </ul>
      <p>Elles enrichissent le cercle chromatique avec des nuances précises.</p>`
  },
  {
    id: 7,
    title: "Les couleurs chaudes",
    img: "07_chaudes.png",
    accent: "#F18B3B",
    textAccent: "#9A3412",
    paperRef: "Fiche B & Fiche C (3.5.8)",
    html: `
      <p>Elles rappellent le <strong>feu, le soleil, la chaleur</strong>… et évoquent l’énergie, la passion et la créativité.</p>
      <p>Sur le cercle chromatique, elles débutent au <strong>jaune</strong> et se terminent au <strong>rouge-violet</strong> inclus (dans le rouge-violet, le magenta chaud est majoritaire face au cyan).</p>`
  },
  {
    id: 8,
    title: "Les couleurs froides",
    img: "08_froides.png",
    accent: "#26367B",
    paperRef: "Fiche B & Fiche C (3.5.8)",
    html: `
      <p>Elles rappellent l’<strong>eau, la glace, la nuit, la végétation</strong>… et évoquent le calme, la nature et la spiritualité.</p>
      <p>Sur le cercle chromatique, elles débutent au <strong>violet</strong> et se terminent au <strong>jaune-vert</strong> inclus (il suffit d’une touche de cyan pour refroidir le jaune).</p>`
  }
];

// Module 2 : QCM en 3 NIVEAUX PROGRESSIFS (24 questions originales, zéro doublon avec 3.6)
const QCM_LEVELS = [
  {
    id: "qcm-1",
    level: 1,
    title: "Niveau 1 — Les bases essentielles",
    desc: "Vérifie les définitions clés : synthèses RVB/CMJ, primaires, secondaires, tertiaires et températures.",
    questions: [
      {
        q: "Quelle synthèse utilise la lumière (écrans : télévision, ordinateur, smartphone) pour produire des couleurs ?",
        options: ["La synthèse soustractive (CMJ/CMJN)", "La synthèse additive (RVB)", "La synthèse acrylique", "La synthèse complémentaire"],
        ans: 1,
        cardId: 1,
        exp: "La synthèse additive additionne trois lumières de base : Rouge, Vert et Bleu (RVB) sur tous les écrans. Astuce : en additionnant RVB deux par deux (R+V = Jaune, V+B = Cyan, R+B = Magenta), on retrouve justement les 3 couleurs de la synthèse soustractive (CMJ) !"
      },
      {
        q: "En synthèse additive, qu’obtient-on si aucune des trois lumières RVB n’est allumée ?",
        options: ["Du blanc pur", "Du gris clair", "Du noir", "Du cyan"],
        ans: 2,
        cardId: 1,
        exp: "Sans lumière sur un écran, il n’y a aucune émission lumineuse : l’écran reste noir."
      },
      {
        q: "Quelles sont les trois couleurs primaires de la synthèse soustractive ?",
        options: ["Rouge, Vert, Bleu", "Cyan, Magenta, Jaune", "Orange, Vert, Violet", "Bleu, Blanc, Rouge"],
        ans: 1,
        cardId: 4,
        exp: "En peinture comme en imprimerie, les 3 primaires sont le Cyan, le Magenta et le Jaune (CMJ). Pense au vocabulaire précis d’atelier : on dit « cyan » (pas bleu clair) et « magenta » (pas rose) !"
      },
      {
        q: "Pourquoi dit-on que le cyan, le magenta et le jaune sont des couleurs « primaires » ?",
        options: [
          "Parce qu’elles sont toujours chaudes",
          "Parce qu’on ne peut pas les fabriquer en mélangeant d’autres pigments",
          "Parce qu’on les utilise uniquement sur écran",
          "Parce qu’elles sont plus foncées que les autres"
        ],
        ans: 1,
        cardId: 4,
        exp: "Le cyan, le magenta et le jaune sont les seules couleurs propres à elles-mêmes, impossibles à reproduire par mélange d’encres ou de peintures : en atelier, on part toujours de ces 3 teintes pures."
      },
      {
        q: "Comment obtient-on une couleur secondaire ?",
        options: [
          "En mélangeant deux couleurs primaires en proportions égales",
          "En ajoutant du blanc à une primaire",
          "En mélangeant les trois primaires ensemble",
          "En mélangeant deux couleurs opposées"
        ],
        ans: 0,
        cardId: 5,
        exp: "Deux primaires en proportions égales donnent une secondaire : Vert (Cyan+Jaune), Orange (Magenta+Jaune) ou Violet (Magenta+Cyan)."
      },
      {
        q: "Combien de couleurs tertiaires compte le cercle chromatique complet à 12 teintes ?",
        options: ["3 tertiaires", "4 tertiaires", "6 tertiaires", "8 tertiaires"],
        ans: 2,
        cardId: 6,
        exp: "Le cercle comporte 3 primaires + 3 secondaires + 6 tertiaires = 12 teintes au total."
      },
      {
        q: "Quelles sensations évoquent principalement les couleurs chaudes ?",
        options: ["L’eau, la glace et la nuit", "Le feu, le soleil, l’énergie et la passion", "Uniquement le calme et la solitude", "La transparence du verre"],
        ans: 1,
        cardId: 7,
        exp: "Les couleurs chaudes rappellent le feu, le soleil et la chaleur ; elles évoquent l’énergie, la passion et la créativité."
      },
      {
        q: "Quelles sont les bornes exactes de la famille des couleurs froides sur le cercle chromatique ?",
        options: ["Du jaune au rouge-violet", "Du violet au jaune-vert", "Du magenta au cyan", "De l’orange au vert"],
        ans: 1,
        cardId: 8,
        exp: "Les couleurs froides débutent au violet et se terminent au jaune-vert inclus."
      }
    ]
  },
  {
    id: "qcm-2",
    level: 2,
    title: "Niveau 2 — Atelier & Infographie",
    desc: "Applique le vocabulaire dans des cas concrets de peinture, d’imprimerie et déjoue les pièges du cercle.",
    questions: [
      {
        q: "En imprimerie, pourquoi ajoute-t-on une cartouche de Noir (N) au système CMJ ?",
        options: [
          "Parce que le mélange CMJ donne un brun/gris très sombre, pas un noir profond et net",
          "Pour que l’affiche brille comme un écran de téléphone",
          "Pour remplacer complètement le magenta",
          "Pour rendre les couleurs plus pastel"
        ],
        ans: 0,
        cardId: 2,
        exp: "En synthèse soustractive, mélanger les trois couleurs CMJ donne une couleur très sombre, proche du noir, mais pas un noir pur : en imprimerie, on ajoute le Noir (CMJN) pour des textes nets."
      },
      {
        q: "Tu crées une bannière animée destinée uniquement à une chaîne YouTube. Quelle synthèse choisis-tu ?",
        options: [
          "La synthèse soustractive (CMJN)",
          "La synthèse additive (RVB)",
          "La synthèse soustractive (CMJ)",
          "Indifféremment RVB ou CMJN"
        ],
        ans: 1,
        cardId: 1,
        exp: "Tout support diffusé uniquement sur écran (web, vidéo, smartphone) utilise la synthèse additive (RVB)."
      },
      {
        q: "En mélangeant deux par deux les trois lumières RVB, quelles trois couleurs obtient-on ?",
        options: ["Orange, Vert, Violet", "Cyan, Magenta, Jaune", "Noir, Gris, Blanc", "Rouge-orangé, Bleu-vert, Jaune-vert"],
        ans: 1,
        cardId: 1,
        exp: "Super astuce pour ne plus confondre : R+V = Jaune, V+B = Cyan, R+B = Magenta → on retrouve justement le CMJ !"
      },
      {
        q: "En peinture acrylique, un élève ajoute du noir à du magenta. A-t-il créé une couleur tertiaire ?",
        options: [
          "Oui, toute couleur mélangée devient tertiaire",
          "Non : ajouter du noir rend seulement la couleur plus sombre, ce n’est pas une tertiaire",
          "Oui, cela donne du rouge-violet",
          "Non, cela donne une couleur primaire"
        ],
        ans: 1,
        cardId: 6,
        exp: "Une couleur tertiaire s’obtient uniquement en mélangeant une couleur primaire avec une couleur secondaire VOISINE sur le cercle. Ajouter du noir ou du blanc rend seulement la couleur plus sombre ou plus claire."
      },
      {
        q: "Pourquoi le jaune-vert est-il classé dans les couleurs FROIDES malgré la présence du jaune ?",
        options: [
          "Par hasard, par convention historique",
          "Parce que le jaune est très sensible : dès une petite touche de cyan, il vire vers la fraîcheur du vert",
          "Parce qu’il contient du violet",
          "En réalité, il appartient aux couleurs chaudes"
        ],
        ans: 1,
        cardId: 8,
        exp: "Le jaune est très lumineux et sensible : il suffit d’une touche de cyan (eau, glace, végétation) pour le faire basculer côté froid."
      },
      {
        q: "Pourquoi le rouge-violet appartient-il au contraire aux couleurs CHAUDES ?",
        options: [
          "Parce que le magenta chaud y est majoritaire (~2/3) face au cyan (~1/3)",
          "Parce qu’il ne contient pas du tout de cyan",
          "Parce qu’il est juste à côté du jaune",
          "Parce que toutes les tertiaires sont chaudes"
        ],
        ans: 0,
        cardId: 7,
        exp: "Le rouge-violet (Magenta + Violet) contient une majorité de magenta chaud : la teinte se réchauffe et bascule du côté chaud."
      },
      {
        q: "Au crayon de couleur, comment créer une ombre naturelle et réaliste sur un fruit rouge ?",
        options: [
          "En appuyant très fort avec du noir pur uniquement",
          "En posant d’abord un léger voile de sa couleur complémentaire (vert) puis en repassant au rouge",
          "En ajoutant du jaune-orangé dans l’ombre",
          "En laissant la zone entièrement blanche"
        ],
        ans: 1,
        cardId: 3,
        exp: "Exemple concret d’atelier : pour dessiner une fraise au crayon de couleur, on pose d’abord un léger voile de sa couleur complémentaire (vert) dans la zone d’ombre, puis on repasse au rouge par-dessus — les deux teintes opposées se neutralisent pour créer une ombre réaliste !"
      },
      {
        q: "Quelle couleur se trouve placée exactement entre le Cyan et le Magenta sur le cercle chromatique ?",
        options: ["Le Vert", "L’Orange", "Le Violet", "Le Jaune-vert"],
        ans: 2,
        cardId: 5,
        exp: "Magenta + Cyan = Violet (secondaire), entouré des deux tertiaires Rouge-violet et Bleu-violet."
      }
    ]
  },
  {
    id: "qcm-3",
    level: 3,
    title: "Niveau 3 — Défi Expert & Commandes clients",
    desc: "Mets-toi dans la peau d’un(e) graphiste pro : analyse des briefs clients et débusque les erreurs de synthèse et de palette !",
    questions: [
      {
        context: "Brief client A : Une station de ski commande une application mobile présentant la météo des pistes en temps réel (neige, glace, air pur).",
        q: "Quel duo « palette + synthèse » est parfaitement cohérent avec cette commande ?",
        options: [
          "Cyan, bleu-vert et bleu-violet en synthèse additive (RVB)",
          "Cyan, bleu-vert et bleu-violet en synthèse soustractive (CMJN)",
          "Rouge-orangé et jaune-orangé en synthèse additive (RVB)",
          "Magenta et orange en synthèse soustractive (CMJN)"
        ],
        ans: 0,
        cardId: 8,
        exp: "Neige et fraîcheur → couleurs froides (cyan, bleu-vert, bleu-violet). Application mobile sur écran → synthèse additive (RVB)."
      },
      {
        context: "Brief client B : Une boulangerie artisanale fait imprimer 2 000 dépliants papier pour annoncer son pain cuit au feu de bois.",
        q: "Quelle palette et quelle synthèse recommandes-tu ?",
        options: [
          "Jaune, jaune-orangé et orange en synthèse additive (RVB)",
          "Jaune, jaune-orangé et orange en synthèse soustractive (CMJN)",
          "Violet, bleu-violet et cyan en synthèse soustractive (CMJN)",
          "Vert et jaune-vert en synthèse additive (RVB)"
        ],
        ans: 1,
        cardId: 2,
        exp: "Chaleur et convivialité du feu de bois → couleurs chaudes. Dépliants imprimés sur papier → synthèse soustractive (CMJN)."
      },
      {
        context: "Erreur de stagiaire : Un apprenti prépare un catalogue papier en RVB avec du rouge-orangé pour une marque de tisanes apaisantes à la menthe.",
        q: "Combien d’erreurs majeures contient sa proposition ?",
        options: [
          "Aucune erreur : la synthèse et les couleurs sont cohérentes",
          "1 erreur : seule la synthèse colorimétrique est inadaptée",
          "2 erreurs : la synthèse colorimétrique ET la température des couleurs sont inadaptées",
          "1 erreur : seule la température des couleurs est inadaptée"
        ],
        ans: 2,
        cardId: 2,
        exp: "Double erreur : papier = synthèse soustractive (CMJN), et tisane apaisante/menthe = couleurs froides (vert, bleu-vert, jaune-vert)."
      },
      {
        context: "Brief client C : Un festival d’été de musique latine souhaite une série de stories Instagram très énergiques et festives.",
        q: "Quelle réponse est complète et rigoureuse pour cette commande ?",
        options: [
          "Couleurs chaudes (jaune, orange, rouge-orangé) + synthèse additive (RVB)",
          "Couleurs chaudes + « RVB » (sans nommer la synthèse)",
          "Couleurs chaudes (jaune, orange, rouge-orangé) + synthèse soustractive (CMJN)",
          "Couleurs froides (cyan, violet) + synthèse additive (RVB)"
        ],
        ans: 0,
        cardId: 7,
        exp: "Une justification pro relie toujours : (1) le choix de teintes au message (énergie = chaudes) et (2) le nom complet de la synthèse au support (écran = synthèse additive RVB)."
      },
      {
        context: "Défi atelier : Pour repeindre une zone manquante du cercle chromatique, tu dois recréer exactement du « Bleu-vert » mais tu n’as que les 3 primaires (Cyan, Magenta, Jaune).",
        q: "Quelle est la bonne démarche en deux étapes ?",
        options: [
          "Mélanger Cyan + Magenta pour faire du vert, puis ajouter du cyan",
          "Mélanger Cyan + Jaune pour obtenir du Vert, puis mélanger ce Vert avec du Cyan",
          "Mélanger Jaune + Magenta, puis ajouter du cyan",
          "Mélanger les trois primaires en proportions égales"
        ],
        ans: 1,
        cardId: 6,
        exp: "Bleu-vert (T) = Cyan (P) + Vert (S). Et le Vert (S) se fabrique d’abord avec Cyan + Jaune !"
      },
      {
        context: "Contrôle avant impression : Un camarade a préparé son affiche en RVB sur ordinateur, mais elle doit maintenant partir chez l’imprimeur.",
        q: "Pourquoi faut-il préparer le fichier en synthèse soustractive (CMJN) avant l’impression ?",
        options: [
          "Parce que l’imprimerie crée les couleurs avec des encres (cyan, magenta, jaune et noir) sur papier, et non avec de la lumière comme un écran",
          "Parce que le papier émet de la lumière rouge, verte et bleue",
          "Parce que les couleurs froides n’existent pas en RVB",
          "Ce n’est pas utile : RVB et CMJN fonctionnent exactement de la même manière"
        ],
        ans: 0,
        cardId: 2,
        exp: "Les écrans fonctionnent avec de la lumière (synthèse additive RVB), tandis que l’imprimerie utilise des encres sur papier (synthèse soustractive CMJN)."
      },
      {
        context: "Brief client D : Une association écologique publie une affiche A3 imprimée dans la rue pour protéger les forêts et les rivières.",
        q: "Quelle combinaison correspond exactement au cahier des charges ?",
        options: [
          "Vert, jaune-vert et bleu-vert en synthèse soustractive (CMJN)",
          "Vert, jaune-vert et bleu-vert en synthèse additive (RVB)",
          "Rouge-violet et magenta en synthèse soustractive (CMJN)",
          "Jaune et orange en synthèse additive (RVB)"
        ],
        ans: 0,
        cardId: 8,
        exp: "Nature, forêts et eau → famille des couleurs froides (vert, jaune-vert, bleu-vert). Affiche A3 imprimée → synthèse soustractive (CMJN)."
      },
      {
        context: "Vérification de cercle : Sur un cercle chromatique, un camarade place la ligne de séparation entre le Bleu-violet et le Cyan d’un côté, et entre le Jaune et le Jaune-orangé de l’autre.",
        q: "Où doit réellement passer la ligne diagonale correcte ?",
        options: [
          "Entre le Rouge-violet / Violet d’un côté, et entre le Jaune / Jaune-vert de l’autre",
          "Entre le Magenta / Rouge-violet d’un côté, et entre le Jaune-vert / Vert de l’autre",
          "Horizontalement entre le Cyan et le Jaune",
          "Verticalement en passant sur le Magenta et le Vert"
        ],
        ans: 0,
        cardId: 3,
        exp: "La frontière exacte sépare Rouge-violet (chaud) / Violet (froid) d’un côté, et Jaune (chaud) / Jaune-vert (froid) de l’autre."
      }
    ]
  }
];

// Module 3 : LABO CHROMATIQUE — 6 ateliers x 3 niveaux + Mode Duo fun (facultatif)
const LABO_CONFIG = {
  cercle: [
    { id: "labo-cercle-1", level: 1, title: "Niveau 1 — Découverte guidée", desc: "Le cercle est coloré à l’endroit : clique la bonne pastille pour chaque teinte et retiens sa catégorie (P, S ou T)." },
    { id: "labo-cercle-2", level: 2, title: "Niveau 2 — Cercle vierge (repère aléatoire)", desc: "Une seule couleur primaire est affichée en repère : retrouve 6 teintes grâce à l’ordre chromatique !" },
    { id: "labo-cercle-3", level: 3, title: "Niveau 3 — Boss : Rotations aléatoires !", desc: "À chaque défi, le cercle tourne sur un angle différent ! Ne te fie pas à une position fixe, utilise la logique du cercle." }
  ],
  melanges: [
    { id: "labo-mel-1", level: 1, title: "Niveau 1 — Les 3 secondaires", desc: "Trouve le résultat exact des mélanges entre deux couleurs primaires (Cyan, Magenta, Jaune)." },
    { id: "labo-mel-2", level: 2, title: "Niveau 2 — Les 6 tertiaires", desc: "Maîtrise les 6 mélanges directs « primaire + secondaire voisine » avec aperçu des vraies teintes." },
    { id: "labo-mel-3", level: 3, title: "Niveau 3 — Recettes à l’envers !", desc: "On te donne la couleur finale : clique les 2 bonnes couleurs dans la palette pour la fabriquer !" }
  ],
  temperatures: [
    { id: "labo-temp-1", level: 1, title: "Niveau 1 — Teintes franches", desc: "Classe 6 couleurs bien marquées dans la famille des couleurs chaudes ou froides." },
    { id: "labo-temp-2", level: 2, title: "Niveau 2 — Pièges aux frontières", desc: "Toutes les zones sensibles du cercle : Jaune, Jaune-vert, Violet, Rouge-violet… déjoue les pièges !" },
    { id: "labo-temp-3", level: 3, title: "Niveau 3 — Chasse à l’intrus !", desc: "Dans chaque palette de 4 couleurs, repère l’unique intrus qui n’appartient pas à la même température." }
  ],
  duel: [
    { id: "labo-duel-1", level: 1, title: "Niveau 1 — Duel RVB vs CMJ/CMJN", desc: "Trie 8 propriétés entre Synthèse additive (RVB) et Synthèse soustractive (CMJ/CMJN) — idéal pour préparer le tableau comparatif !" },
    { id: "labo-duel-2", level: 2, title: "Niveau 2 — Défi Visuels sans texte", desc: "Reconnais en un coup d’œil les 8 visuels du cours sans aucun mot affiché !" },
    { id: "labo-duel-3", level: 3, title: "Niveau 3 — Vrai ou Faux Pièges Pro", desc: "6 affirmations pièges d’infographie et d’atelier : démêle le vrai du faux avec explications." }
  ],
  detective: [
    { id: "labo-det-1", level: 1, title: "Niveau 1 — 2 couleurs inversées", desc: "Un stagiaire a inversé 2 pastilles sur le cercle chromatique ! Clique sur une pastille mal placée." },
    { id: "labo-det-2", level: 2, title: "Niveau 2 — Erreur de légende (P/S/T)", desc: "Repère et corrige les erreurs glissées dans les fiches d’identité des couleurs (catégorie ou mélange)." },
    { id: "labo-det-3", level: 3, title: "Niveau 3 — Boss : Cercle pivoté saboté !", desc: "Le cercle a tourné ET cache des anomalies de couleurs ou de ligne chaud/froid. À toi de jouer les détectives !" }
  ],
  commandes: [
    { id: "labo-cmd-1", level: 1, title: "Niveau 1 — Commande Affiche Papier", desc: "Un festival d’automne commande une affiche imprimée : choisis la palette, la justification et le nom complet de la synthèse." },
    { id: "labo-cmd-2", level: 2, title: "Niveau 2 — Commande App Mobile", desc: "Une appli de plongée sous-marine sur smartphone : construis ta réponse complète en 3 étapes + modèle rédigé." },
    { id: "labo-cmd-3", level: 3, title: "Niveau 3 — Double support (Print + Web)", desc: "Un glacier lance à la fois un menu papier ET des posts réseaux sociaux : ne mélange pas les synthèses !" }
  ],
  duo: [
    { id: "labo-duo-fun", level: 1, title: "🤝 Match amical à 2 (8 manches)", desc: "Bonus 100 % facultatif pour s’amuser à deux sur le même appareil ! Joueur 1 et Joueur 2 répondent tour à tour (sans compter dans la note)." }
  ]
};

const DUEL_RVB_CMJN = [
  { text: "Crée des couleurs à partir de la lumière", side: "RVB", exp: "Synthèse additive = on additionne de la lumière (Rouge, Vert, Bleu).", cardId: 1 },
  { text: "Utilise des encres, peintures ou pigments", side: "CMJN", exp: "Synthèse soustractive = pigments et encres (Cyan, Magenta, Jaune + Noir).", cardId: 2 },
  { text: "Utilisée pour les écrans (TV, smartphone, ordinateur)", side: "RVB", exp: "Tous les écrans lumineux fonctionnent en synthèse additive (RVB).", cardId: 1 },
  { text: "Sans encre ni peinture, le support reste blanc", side: "CMJN", exp: "Sur papier blanc, l’absence d’encre laisse voir le blanc du support.", cardId: 2 },
  { text: "Avec les 3 couleurs de base au maximum, on obtient du blanc", side: "RVB", exp: "Rouge + Vert + Bleu lumineux au max = lumière blanche !", cardId: 1 },
  { text: "On ajoute du Noir (N) en imprimerie pour des textes nets", side: "CMJN", exp: "CMJ seul donne un brun/gris très sombre → on ajoute le N (CMJN).", cardId: 2 },
  { text: "Plus on mélange de couleurs ensemble, plus le résultat s’assombrit", side: "CMJN", exp: "En synthèse soustractive, les pigments absorbent la lumière et assombrissent le mélange.", cardId: 2 },
  { text: "En mélangeant les 3 couleurs de base deux par deux, on obtient Cyan, Magenta, Jaune", side: "RVB", exp: "R+V = Jaune, V+B = Cyan, R+B = Magenta !", cardId: 1 }
];

const DUEL_VF_PRO = [
  { stmt: "Écrire uniquement « CMJN » suffit comme réponse complète quand on demande la synthèse.", isTrue: false, exp: "Il faut toujours écrire le nom complet : « synthèse soustractive (CMJN) » ou « synthèse additive (RVB) » !", cardId: 2 },
  { stmt: "Le cyan peut être fabriqué à l’acrylique en mélangeant du bleu-violet et du bleu-vert.", isTrue: false, exp: "Faux ! Le cyan est une couleur primaire : impossible à créer en mélangeant d’autres peintures.", cardId: 4 },
  { stmt: "Sur le cercle chromatique, une couleur tertiaire est toujours entourée d’une primaire et d’une secondaire.", isTrue: true, exp: "Exact ! Chaque tertiaire naît du mélange de la primaire et de la secondaire voisines qui l’encadrent.", cardId: 6 },
  { stmt: "Le jaune-vert appartient aux couleurs chaudes parce qu’il contient du jaune.", isTrue: false, exp: "Piège ! Le jaune est sensible : une touche de cyan suffit pour le faire basculer dans les couleurs FROIDES.", cardId: 8 },
  { stmt: "Deux couleurs opposées sur le cercle (complémentaires) permettent de créer des ombres réalistes en dessin.", isTrue: true, exp: "Oui ! Par exemple, poser du vert dans l’ombre d’une fraise au crayon avant de repasser au rouge.", cardId: 3 },
  { stmt: "Dans le rouge-violet, la couleur chaude (magenta) est majoritaire face au cyan.", isTrue: true, exp: "Oui (~2/3 magenta contre 1/3 cyan), c’est pourquoi le rouge-violet appartient aux couleurs CHAUDES.", cardId: 7 }
];

const DETECTIVE_CASES = {
  1: [
    { swap: [3, 7], rotation: 0, exp: "Le Violet (n° 3, entre Magenta et Cyan) et le Vert (n° 7, entre Cyan et Jaune) ont été inversés !" },
    { swap: [11, 5], rotation: 0, exp: "L’Orange (n° 11, entre Jaune et Magenta) et le Cyan (n° 5, primaire froide) ont été inversés !" },
    { swap: [2, 10], rotation: 0, exp: "Le Rouge-violet (n° 2, à côté du Magenta) et le Jaune-orangé (n° 10, à côté du Jaune) ont été inversés !" },
    { swap: [4, 8], rotation: 0, exp: "Le Bleu-violet (n° 4) et le Jaune-vert (n° 8) ont été échangés de place !" }
  ],
  2: [
    { card: "Vert — Couleur primaire (Cyan + Jaune)", wrongPart: "Catégorie : « primaire »", fix: "Le Vert est une couleur SECONDAIRE (obtenue en mélangeant 2 primaires : Cyan + Jaune).", options: ["La catégorie (« primaire »)", "Le mélange (« Cyan + Jaune »)", "Le nom de la couleur (« Vert »)", "Aucune erreur sur cette fiche"], ans: 0, cardId: 5 },
    { card: "Jaune-vert — Couleur tertiaire — Famille : Chaude", wrongPart: "Famille : « Chaude »", fix: "Le Jaune-vert est la dernière couleur FROIDE sur le cercle chromatique.", options: ["La catégorie (« tertiaire »)", "La famille (« Chaude »)", "Le nom de la couleur (« Jaune-vert »)", "Aucune erreur sur cette fiche"], ans: 1, cardId: 8 },
    { card: "Rouge-orangé — Mélange : Jaune + Violet", wrongPart: "Mélange : « Jaune + Violet »", fix: "Le Rouge-orangé s’obtient en mélangeant Magenta (primaire) + Orange (secondaire voisine).", options: ["Le nom de la couleur (« Rouge-orangé »)", "Le mélange (« Jaune + Violet »)", "Sa présence sur le cercle chromatique", "Aucune erreur sur cette fiche"], ans: 1, cardId: 6 },
    { card: "Synthèse additive — Couleurs de base : Cyan, Magenta, Jaune", wrongPart: "Couleurs de base : CMJ", fix: "La synthèse additive (lumière/écrans) utilise Rouge, Vert, Bleu (RVB), pas CMJ.", options: ["Les couleurs de base (« Cyan, Magenta, Jaune »)", "Le nom (« Synthèse additive »)", "L’existence d’une synthèse à 3 couleurs", "Aucune erreur sur cette fiche"], ans: 0, cardId: 1 },
    { card: "Rouge-violet — Couleur tertiaire — Famille : Froide", wrongPart: "Famille : « Froide »", fix: "Le Rouge-violet appartient aux couleurs CHAUDES (majorité de magenta chaud).", options: ["La catégorie (« tertiaire »)", "La famille (« Froide »)", "Le nom de la couleur (« Rouge-violet »)", "Aucune erreur sur cette fiche"], ans: 1, cardId: 7 }
  ],
  3: [
    { swap: [1, 7], rotation: -120, exp: "Même avec le cercle pivoté (Cyan en haut), on repère que le Magenta (n° 1) et le Vert (n° 7) ont été inversés !" },
    { swap: [6, 12], rotation: 90, exp: "Sur ce cercle tourné d’un quart de tour, le Bleu-vert (n° 6, voisin du Cyan) et le Rouge-orangé (n° 12) ont été échangés !" },
    { swap: [9, 3], rotation: 150, exp: "Le Jaune (n° 9, primaire chaude) et le Violet (n° 3, secondaire froide) ont pris la place l’un de l’autre !" },
    { swap: [8, 2], rotation: -60, exp: "Piège aux frontières ! Le Jaune-vert (n° 8, froid) et le Rouge-violet (n° 2, chaud) ont été inversés !" }
  ]
};

const STUDIO_COMMANDES = {
  1: {
    brief: "Commande 1 (Support PAPIER) : Une commune organise un « Marché d’Automne » (châtaignes grillées, feu de bois, ambiance conviviale) et te demande une affiche A3 imprimée.",
    steps: [
      {
        q: "Étape 1/3 — Quelle famille de couleurs et quelles teintes choisis-tu pour le message ?",
        options: [
          "Couleurs chaudes (jaune-orangé, orange, rouge-orangé) pour évoquer la chaleur, le feu et la convivialité",
          "Couleurs froides (cyan, bleu-vert, violet) pour évoquer la glace et le calme",
          "Uniquement du noir et du gris"
        ],
        ans: 0,
        exp: "Parfait ! L’automne chaleureux et le feu de bois appellent des couleurs chaudes (jaune-orangé, orange, rouge-orangé).",
        cardId: 7
      },
      {
        q: "Étape 2/3 — Quel nom COMPLET de synthèse dois-tu indiquer pour cette affiche imprimée ?",
        options: [
          "Simplement « CMJN »",
          "La synthèse soustractive (CMJN)",
          "La synthèse additive (RVB)"
        ],
        ans: 1,
        exp: "N’oublie jamais à l’évaluation : écris toujours le nom COMPLET « synthèse soustractive (CMJN) » (pas juste le sigle) !",
        cardId: 2
      },
      {
        q: "Étape 3/3 — Comment justifier le choix de cette synthèse ?",
        options: [
          "Parce que l’affiche est imprimée sur papier avec des encres/pigments (cyan, magenta, jaune + noir pour des textes nets)",
          "Parce que le papier produit de la lumière rouge, verte et bleue",
          "Parce que les couleurs chaudes fonctionnent uniquement en imprimerie"
        ],
        ans: 0,
        exp: "Justification impeccable ! Support papier = encres/pigments = synthèse soustractive (CMJN).",
        cardId: 2
      }
    ],
    modelAnswer: "« Je choisis des couleurs chaudes (jaune-orangé, orange et rouge-orangé) car elles évoquent la chaleur, le feu de bois et la convivialité du marché d’automne. Pour la synthèse colorimétrique, j’utilise la synthèse soustractive (CMJN), car l’affiche sera imprimée sur papier à l’aide d’encres (avec ajout du noir pour la netteté des textes). »"
  },
  2: {
    brief: "Commande 2 (Support ÉCRAN) : Un club de plongée sous-marine lance une application mobile sur smartphone pour découvrir les fonds marins calmes et apaisants.",
    steps: [
      {
        q: "Étape 1/3 — Quelles couleurs correspondent le mieux à l’univers demandé ?",
        options: [
          "Couleurs froides (cyan, bleu-vert, bleu-violet) qui rappellent l’eau, la fraîcheur et le calme",
          "Couleurs chaudes (rouge-orangé, jaune, magenta) pour l’énergie du feu",
          "Uniquement du jaune-orangé et de l’orange"
        ],
        ans: 0,
        exp: "Exact ! L’eau, les fonds marins et le calme correspondent directement aux couleurs froides.",
        cardId: 8
      },
      {
        q: "Étape 2/3 — Quelle synthèse complète dois-tu utiliser pour cette application smartphone ?",
        options: [
          "La synthèse soustractive (CMJN)",
          "La synthèse additive (RVB)",
          "Juste « RVB » sans préciser synthèse"
        ],
        ans: 1,
        exp: "Bravo ! On précise toujours le nom complet : « synthèse additive (RVB) ».",
        cardId: 1
      },
      {
        q: "Étape 3/3 — Pourquoi la synthèse additive (RVB) est-elle obligatoire ici ?",
        options: [
          "Parce qu’une application mobile s’affiche sur un écran lumineux qui crée les couleurs en additionnant les lumières rouge, verte et bleue",
          "Parce que les smartphones utilisent des cartouches d’encre cyan et magenta",
          "Parce que les couleurs froides n’existent pas en CMJN"
        ],
        ans: 0,
        exp: "Superbe justification de la synthèse liée au support écran !",
        cardId: 1
      }
    ],
    modelAnswer: "« Je propose une palette de couleurs froides (cyan, bleu-vert et bleu-violet) car elles rappellent l’eau, la mer et transmettent une sensation de calme. Comme le projet est une application mobile affichée sur écran lumineux, j’utilise la synthèse additive (RVB), qui génère les couleurs par addition de lumières rouge, verte et bleue. »"
  },
  3: {
    brief: "Commande 3 (DOUBLE SUPPORT) : Un glacier artisanal te commande à la fois un menu imprimé sur carton ET des visuels publicitaires pour les écrans des réseaux sociaux (ambiance fraîcheur fruitée).",
    steps: [
      {
        q: "Étape 1/3 — Pour le MENU IMPRIMÉ sur carton, quelle synthèse complète prépares-tu ?",
        options: [
          "La synthèse soustractive (CMJN)",
          "La synthèse additive (RVB)",
          "Simplement « CMJN » (sans nommer la synthèse)"
        ],
        ans: 0,
        exp: "Oui ! Tout support imprimé (menu, flyer, affiche) passe obligatoirement en synthèse soustractive (CMJN) — toujours écrite en entier.",
        cardId: 2
      },
      {
        q: "Étape 2/3 — Pour les VISUELS RÉSEAUX SOCIAUX sur smartphone, quelle synthèse complète utilises-tu ?",
        options: [
          "La synthèse soustractive (CMJN)",
          "La synthèse additive (RVB)",
          "Simplement « RVB » (sans nommer la synthèse)"
        ],
        ans: 1,
        exp: "Parfait ! En agence, un graphiste adapte toujours sa synthèse au support final : CMJN pour le print, RVB pour le web/écrans.",
        cardId: 1
      },
      {
        q: "Étape 3/3 — Quelle famille de couleurs traduira la fraîcheur des glaces et pourquoi ?",
        options: [
          "Les couleurs froides (cyan, bleu-vert, jaune-vert) car elles rappellent l’eau, la glace et la fraîcheur",
          "Les couleurs chaudes (jaune, orange, rouge-orangé) car elles rappellent le feu et le soleil",
          "Uniquement le noir et le gris"
        ],
        ans: 0,
        exp: "Exact ! Les couleurs froides (du violet au jaune-vert) rappellent l’eau, la glace et la fraîcheur.",
        cardId: 8
      }
    ],
    modelAnswer: "« Je choisis des couleurs froides (cyan, bleu-vert et jaune-vert) car elles rappellent l’eau, la glace et transmettent une sensation de fraîcheur. Je prépare les fichiers dans la bonne synthèse selon chaque support : la synthèse soustractive (CMJN) pour le menu imprimé sur carton avec des encres, et la synthèse additive (RVB) pour les visuels affichés sur les écrans des réseaux sociaux. »"
  }
};

const DUO_QUESTIONS = [
  { q: "Cyan + Jaune en peinture, ça donne quoi ?", opts: ["Vert", "Orange", "Violet", "Bleu-vert"], ans: 0, tip: "Cyan + Jaune = Vert (Théorie 3.5.9 / Annexe 3.5.6).", cardId: 5 },
  { q: "Le Jaune-vert est-il chaud ou froid ?", opts: ["Froid", "Chaud", "Neutre", "Primaire"], ans: 0, tip: "Le jaune est très sensible : une petite touche de cyan (eau, glace, fraîcheur) suffit pour le faire basculer côté FROID (dernière couleur froide — Fiche B / 3.5.9).", cardId: 8 },
  { q: "Quelle synthèse sert pour un écran de smartphone ?", opts: ["Synthèse soustractive (CMJN)", "Synthèse additive (RVB)", "Synthèse acrylique", "Synthèse tertiaire"], ans: 1, tip: "Écran = lumière = Synthèse additive (RVB) (Fiche A / 3.5.9).", cardId: 1 },
  { q: "Magenta + Orange donne quelle tertiaire ?", opts: ["Jaune-orangé", "Rouge-orangé", "Rouge-violet", "Violet"], ans: 1, tip: "Magenta (P) + Orange (S) = Rouge-orangé (T) (Annexe 3.5.6).", cardId: 6 },
  { q: "Le Rouge-violet appartient à quelle famille ?", opts: ["Couleurs froides", "Couleurs chaudes", "Couleurs primaires", "Couleurs secondaires"], ans: 1, tip: "Dans le rouge-violet (magenta + violet), la couleur chaude (magenta) est majoritaire (~2/3 contre ~1/3 de cyan) → Couleurs CHAUDES ! (3.5.9).", cardId: 7 },
  { q: "Que donne le mélange des 3 lumières RVB au maximum ?", opts: ["Du noir", "Du brun", "Du blanc", "Du gris"], ans: 2, tip: "3 lumières RVB au maximum = Blanc ! (Fiche A / 3.5.9).", cardId: 1 },
  { q: "Quelles 2 couleurs mélanger pour obtenir du Bleu-violet ?", opts: ["Cyan + Violet", "Magenta + Violet", "Cyan + Vert", "Jaune + Violet"], ans: 0, tip: "Bleu-violet (T) = Cyan (P) + Violet (S) (Fiche C / 3.5.6).", cardId: 6 },
  { q: "Pour imprimer une affiche papier, quelle synthèse complète utilise-t-on ?", opts: ["Synthèse additive (RVB)", "Synthèse soustractive (CMJN)", "Synthèse lumineuse", "Synthèse primaire"], ans: 1, tip: "Impression papier = encres = Synthèse soustractive (CMJN) (3.5.9).", cardId: 2 }
];

const INTRUDER_CHALLENGES = [
  {
    prompt: "Palette CHAUDE pour un festival d’été : clique sur l’unique couleur FROIDE qui s’est glissée par erreur !",
    colors: ["Jaune", "Orange", "Rouge-violet", "Jaune-vert"],
    intruder: "Jaune-vert",
    exp: "Piège classique ! Le Jaune-vert est bien la dernière couleur FROIDE (le Rouge-violet, lui, est chaud !)."
  },
  {
    prompt: "Palette FROIDE pour une appli météo hivernale : clique sur l’unique couleur CHAUDE intruse !",
    colors: ["Cyan", "Bleu-vert", "Violet", "Rouge-violet"],
    intruder: "Rouge-violet",
    exp: "Le Rouge-violet contient une majorité de magenta chaud : il marque la limite des couleurs CHAUDES !"
  },
  {
    prompt: "Palette FROIDE pour une marque de cosmétiques naturels : clique sur l’intrus CHAUD !",
    colors: ["Vert", "Jaune-vert", "Bleu-violet", "Jaune"],
    intruder: "Jaune",
    exp: "Le Jaune pur marque le début des couleurs CHAUDES (alors que le Jaune-vert et le Vert sont froids)."
  },
  {
    prompt: "Palette CHAUDE pour une affiche de sport dynamique : clique sur l’unique couleur FROIDE intruse !",
    colors: ["Magenta", "Rouge-orangé", "Jaune-orangé", "Violet"],
    intruder: "Violet",
    exp: "Le Violet marque le début des couleurs FROIDES (juste après le Rouge-violet qui est chaud)."
  },
  {
    prompt: "Palette FROIDE pour un aquarium : clique sur l’intrus CHAUD !",
    colors: ["Cyan", "Bleu-violet", "Bleu-vert", "Jaune-orangé"],
    intruder: "Jaune-orangé",
    exp: "Le Jaune-orangé (entre Jaune et Orange) est une teinte tertiaire clairement CHAUDE."
  }
];

// Analyse sémantique locale rigoureuse pour les 8 Flashcards 3D :
// - vérifie les idées clés (dans les propres mots de l'élève)
// - détecte les erreurs de sens, inversions et confusions (redFlags) pour ne JAMAIS valider une phrase fausse !
const ORAL_RULES = {
  1: {
    summary: "Couleurs créées avec de la lumière (écrans : TV, PC, smartphone) à partir de Rouge, Vert, Bleu (RVB) ; sans lumière = noir, 3 lumières au max = blanc.",
    concepts: [
      { label: "lumière / écrans (TV, PC, smartphone)", any: ["lumiere", "lumieres", "lumineux", "lumineuse", "ecran", "ecrans", "tele", "television", "tv", "ordinateur", "pc", "smartphone", "telephone", "tablette", "additionne", "additionner", "addition"] },
      { label: "les 3 lumières de base (Rouge, Vert, Bleu / RVB)", any: ["rvb", "rgb"], minCount: { words: ["rouge", "vert", "bleu"], count: 2 } },
      { label: "effet (noir sans lumière / blanc au maximum / CMJ deux par deux)", any: ["blanc", "noir", "maximum", "max", "deux par deux", "2 par 2"] }
    ],
    redFlags: [
      { regex: /\b(encre|encres|peinture|peintures|pigment|pigments|imprimer|imprimerie|impression|papier|acrylique|cmjn)\b/, unless: /\b(pas|contraire|oppose|difference|alors que|tandis que)\b/, msg: "Attention : tu sembles confondre avec la synthèse soustractive (encres, peintures, papier, CMJN) ! La synthèse additive fonctionne uniquement avec de la LUMIÈRE (écrans, RVB)." },
      { regex: /\b(pas|jamais|aucune|sans)\s+(de\s+|la\s+|d\s+)?(lumiere|ecran|rvb|rgb)\b/, unless: /\bsans lumiere.{0,25}\bnoir\b|\bnoir.{0,25}\bsans lumiere\b/, msg: "Attention au sens : la synthèse additive repose justement sur la LUMIÈRE (écrans) et les 3 lumières RVB !" },
      { regex: /\b(sans lumiere|aucune lumiere|eteint).{0,25}\bblanc\b|\b(maximum|max|trois lumieres|3 lumieres|toutes).{0,25}\bnoir\b/, msg: "Sens inversé ! Sans lumière, l’écran est NOIR ; avec les 3 lumières RVB au maximum, on obtient du BLANC." }
    ]
  },
  2: {
    summary: "Couleurs créées en mélangeant des encres, peintures ou pigments (art, impression papier) à partir de Cyan, Magenta, Jaune (CMJ) + Noir en imprimerie (CMJN).",
    concepts: [
      { label: "encres, peintures, pigments ou impression papier", any: ["encre", "encres", "peinture", "peintures", "pigment", "pigments", "papier", "impression", "imprimer", "imprimerie", "acrylique", "matiere"] },
      { label: "les 3 couleurs de base (Cyan, Magenta, Jaune / CMJ / CMJN)", any: ["cmj", "cmjn"], minCount: { words: ["cyan", "magenta", "jaune"], count: 2 } },
      { label: "support blanc sans encre, assombrissement ou ajout du Noir (CMJN)", any: ["noir", "sombre", "assombri", "assombrit", "fonce", "foncee", "brun", "blanc", "cmjn"] }
    ],
    redFlags: [
      { regex: /\b(lumiere|lumieres|ecran|ecrans|television|tele|smartphone|rvb|rgb|additive)\b/, unless: /\b(pas|contraire|oppose|difference|absorbe|absorbent|alors que|tandis que)\b/, msg: "Attention : tu sembles confondre avec la synthèse additive (lumière, écrans, RVB) ! En synthèse soustractive, on utilise des ENCRES / PEINTURES (CMJ / CMJN)." },
      { regex: /\b(pas|jamais|sans)\s+(d\s+|de\s+|les\s+)?(encre|peinture|pigment|cmj|cmjn)\b/, unless: /\bsans encre.{0,25}\bblanc\b|\bblanc.{0,25}\bsans encre\b/, msg: "Attention au sens : la synthèse soustractive utilise bien des encres, peintures ou pigments (CMJ/CMJN) !" },
      { regex: /\b(plus on melange|plus de pigments|plus d encre).{0,30}\b(clair|eclaire|blanc|lumineux)\b/, msg: "Sens inversé ! Plus on ajoute de pigments en synthèse soustractive, plus la couleur s’ASSOMBRIT." }
    ]
  },
  3: {
    summary: "Représentation visuelle circulaire qui organise les 12 couleurs (primaires, secondaires, tertiaires) et aide à repérer opposées/complémentaires et harmonies.",
    concepts: [
      { label: "cercle / roue organisant les 12 couleurs", any: ["12", "douze"], requireAlso: ["cercle", "roue", "couleur", "couleurs", "teinte", "teintes", "organise", "classe", "representation"] },
      { label: "les 3 catégories (primaires, secondaires, tertiaires)", minCount: { words: ["primaire", "secondaire", "tertiaire"], count: 2 } },
      { label: "relations, couleurs opposées (complémentaires) ou harmonies", any: ["oppose", "opposee", "opposees", "complementaire", "complementaires", "harmonie", "harmonies", "association", "associations", "chaude", "chaudes", "froide", "froides", "temperature", "relations", "relation"] }
    ],
    redFlags: [
      { regex: /\b(3|trois|6|six|8|huit|10|dix|24)\s+(couleurs|teintes)\s+(au total|en tout|seulement|uniquement)\b/, msg: "Attention : le cercle chromatique étudié en classe comporte exactement 12 couleurs (3 primaires + 3 secondaires + 6 tertiaires)." },
      { regex: /\b(carre|triangle|ligne droite)\b/, unless: /\b(pas|non|triangle central)\b/, msg: "Attention : le cercle chromatique organise les 12 couleurs sous forme de CERCLE." }
    ]
  },
  4: {
    summary: "Les 3 couleurs de base en synthèse soustractive (Cyan, Magenta, Jaune) : impossibles à obtenir en mélangeant d’autres couleurs.",
    concepts: [
      { label: "les 3 couleurs : cyan, magenta et jaune", any: ["cmj"], minCount: { words: ["cyan", "magenta", "jaune"], count: 2 } },
      { label: "couleurs de base impossibles à obtenir par mélange", any: ["impossible", "ne peut pas", "peut pas", "peux pas", "pas creer", "pas les creer", "pas fabriquer", "pas les fabriquer", "pas obtenir", "pas les obtenir", "pas reproduire", "pas melanger", "propres a elles", "pures", "aucun melange"] }
    ],
    redFlags: [
      { regex: /\b(rouge|vert|orange|violet)\b/, unless: /\b(pas|non|contraire|secondaire|tertiaire|rvb|lumiere)\b/, msg: "Attention au vocabulaire d’atelier : les 3 couleurs primaires en synthèse soustractive sont Cyan, Magenta et Jaune (et non rouge, vert, orange ou violet) !" },
      { regex: /\b(on peut|peuvent|obtenue|obtenues|cree|creees|fabrique|fabriquees).{0,25}\b(melang|creer|fabriquer|obtenir)\b/, unless: /\b(ne|pas|impossible|jamais|aucun|ni)\b/, msg: "Attention au sens : les couleurs primaires NE PEUVENT PAS être fabriquées en mélangeant d’autres couleurs ! Ce sont les teintes de base pures." }
    ]
  },
  5: {
    summary: "Obtenues en mélangeant 2 couleurs primaires en proportions égales : Vert (Cyan+Jaune), Orange (Magenta+Jaune) et Violet (Magenta+Cyan).",
    concepts: [
      { label: "mélange de 2 couleurs primaires (en proportions égales)", requireAllGroups: [["melange", "melangeant", "melanger", "combine", "addition"], ["deux", "2"], ["primaire", "primaires"]] },
      { label: "les résultats : vert, orange et violet", minCount: { words: ["vert", "orange", "violet"], count: 2 } }
    ],
    redFlags: [
      { regex: /\b(trois|3)\s+(couleurs\s+)?primaires\b/, unless: /\b(pas|non)\b/, msg: "Attention : mélanger les 3 primaires ensemble donne un brun/gris sombre ! Une secondaire s’obtient avec seulement DEUX primaires." },
      { regex: /\bprimaire.{0,20}\bsecondaire\b|\bsecondaire.{0,20}\bprimaire\b/, unless: /\b(entre|situee|placee|pas|tertiaire)\b/, msg: "Attention : mélanger une primaire + une secondaire voisine donne une couleur TERTIAIRE, pas une secondaire !" },
      { regex: /\b(impossible|ne peut pas|peut pas).{0,25}\b(melang|fabriquer|creer|obtenir)\b/, msg: "Attention au sens : ce sont les primaires qu’on ne peut pas fabriquer ; les secondaires s’obtiennent bien par mélange de 2 primaires !" }
    ]
  },
  6: {
    summary: "Obtenues en mélangeant 1 couleur primaire + 1 couleur secondaire voisine (6 teintes : jaune-orangé, rouge-orangé, rouge-violet, bleu-violet, bleu-vert, jaune-vert).",
    concepts: [
      { label: "mélange d’une primaire + une secondaire voisine", requireAllGroups: [["primaire", "primaires"], ["secondaire", "secondaires"]] },
      { label: "6 teintes intermédiaires (ex. jaune-orangé, bleu-vert, rouge-violet…)", any: ["6", "six", "intermediaire", "intermediaires", "voisine", "voisines"], minCount: { words: ["jaune-orange", "rouge-orange", "rouge-violet", "bleu-violet", "bleu-vert", "jaune-vert"], count: 2 } }
    ],
    redFlags: [
      { regex: /\b(deux|2)\s+(couleurs\s+)?primaires\b/, unless: /\b(pas|non|secondaire)\b/, msg: "Attention : mélanger 2 primaires donne une couleur SECONDAIRE ! Une tertiaire = 1 primaire + 1 secondaire voisine." },
      { regex: /\b(noir|blanc)\b/, unless: /\b(pas|non|clair|sombre|clarte)\b/, msg: "Attention : ajouter du blanc ou du noir rend seulement la couleur plus claire ou plus sombre, cela ne crée pas une couleur tertiaire !" },
      { regex: /\b(trois|3)\s+(couleurs\s+)?primaires\b/, unless: /\b(pas|non)\b/, msg: "Attention : les 3 primaires ensemble donnent un brun/gris sombre, pas une couleur tertiaire !" }
    ]
  },
  7: {
    summary: "Évoquent le feu, le soleil, la chaleur, l’énergie et la passion ; sur le cercle, elles vont du jaune au rouge-violet inclus.",
    concepts: [
      { label: "sensations : feu, soleil, chaleur, énergie, passion", any: ["feu", "soleil", "chaleur", "energie", "passion", "creativite", "dynamisme", "dynamique", "braise", "ete", "chaleureux", "chaleureuse"] },
      { label: "teintes / bornes : du jaune au rouge-violet inclus", minCount: { words: ["jaune", "rouge-violet", "orange", "rouge-orange", "jaune-orange", "magenta"], count: 2 } }
    ],
    redFlags: [
      { regex: /\b(eau|glace|neige|hiver|nuit|calme|fraicheur|mer|cyan|vert|bleu-vert|jaune-vert|bleu-violet)\b/, unless: /\b(pas|non|contraire|oppose|face au cyan|contre|jusqu|avant|sauf)\b/, msg: "Attention : tu cites une teinte ou une sensation liée aux couleurs FROIDES ! Les couleurs chaudes évoquent le feu/soleil et vont du jaune au rouge-violet." },
      { regex: /\bdu violet au jaune-vert\b/, msg: "Sens inversé ! Du violet au jaune-vert, ce sont les couleurs FROIDES. Les couleurs chaudes vont du jaune au rouge-violet." }
    ]
  },
  8: {
    summary: "Évoquent l’eau, la glace, la nuit, la végétation et le calme ; sur le cercle, elles vont du violet au jaune-vert inclus.",
    concepts: [
      { label: "sensations : eau, glace, nuit, nature/végétation, calme, fraîcheur", any: ["eau", "glace", "nuit", "vegetation", "nature", "calme", "spiritualite", "fraicheur", "frais", "mer", "hiver", "neige", "foret", "apaisant", "apaisante"] },
      { label: "teintes / bornes : du violet au jaune-vert inclus", minCount: { words: ["violet", "jaune-vert", "cyan", "bleu", "vert", "bleu-vert", "bleu-violet"], count: 2 } }
    ],
    redFlags: [
      { regex: /\b(feu|soleil|chaleur|braise|orange|rouge-orange|jaune-orange|rouge-violet|magenta)\b/, unless: /\b(pas|non|contraire|oppose|sauf|apres)\b/, msg: "Attention : tu cites une teinte ou une sensation liée aux couleurs CHAUDES ! Les couleurs froides évoquent l’eau/la glace/le calme et vont du violet au jaune-vert." },
      { regex: /\bdu jaune au rouge-violet\b/, msg: "Sens inversé ! Du jaune au rouge-violet, ce sont les couleurs CHAUDES. Les couleurs froides vont du violet au jaune-vert." }
    ]
  }
};
