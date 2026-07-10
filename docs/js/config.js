/* ============================================================
   CONFIG.JS — Restaurant Data & Configuration
   Central source of truth for all dynamic content.
   Edit this file to update restaurant info, menu, hours, etc.
   ============================================================ */

const RESTAURANT = {

  /* ── Basic Info ── */
  name: "Au Merle Blanc",
  nameShort: "Merle Blanc",
  tagline: "Restaurant — Cuisine Française Contemporaine",
  description: "Un lieu calme et chaleureux qui propose une cuisine de qualité au cœur de Nancy, depuis 1995.",

  /* ── Contact ── */
  address: {
    street: "8 Rue des Ponts",
    city: "Nancy",
    zip: "54000",
    country: "France",
    full: "8 Rue des Ponts, 54000 Nancy, France"
  },
  phone: "+33 3 83 32 71 27",
  phoneDisplay: "03 83 32 71 27",
  phoneLink: "tel:+33383327127",
  email: "contact@aumerleblanc.fr",
  gps: { lat: 48.68951230, lng: 6.18097280 },
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2635.8!2d6.1809!3d48.6895!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDjCsDQxJzIyLjIiTiA2wrAxMCc1MS4zIkU!5e0!3m2!1sfr!2sfr!4v1!5m2!1sfr!2sfr",

  /* ── Social Media ── */
  social: {
    facebook: "https://www.facebook.com/aumerleblanc",
    instagram: "https://www.instagram.com/aumerleblanc"
  },

  /* ── Opening Hours ── */
  hours: {
    monday:    { lunch: "12:00 – 13:30", dinner: null },
    tuesday:   { lunch: "12:00 – 13:30", dinner: null },
    wednesday: { lunch: "12:00 – 13:30", dinner: null },
    thursday:  { lunch: "12:00 – 13:30", dinner: null },
    friday:    { lunch: "12:00 – 13:30", dinner: "19:00 – 20:30" },
    saturday:  { lunch: "12:00 – 13:30", dinner: "19:00 – 20:30" },
    sunday:    { lunch: null, dinner: null }
  },

  /* Human-readable hours for display */
  hoursSummary: {
    lunch: "Lundi au Samedi — 12h00 à 13h30",
    dinner: "Vendredi et Samedi soir — Sur réservation",
    closed: "Fermé le Dimanche"
  },

  /* ── Menu ── 
     Menu data lives in data/menu.json.
     Edit that file to add/remove/rename dishes, categories, or prices.
     ── */

  /* ── Reviews / Testimonials ── 
     Review data lives in data/reviews.json.
     Edit that file to add/remove reviews.
     ── */

  /* ── History / Story ── */
  history: {
    founded: 1995,
    formerName: "Les Feuillants",
    currentName: "Au Merle Blanc",
    quote: "C'est ici ! Envie de s'installer dans un endroit calme et chaleureux qui propose une cuisine de qualité ? C'est ici, au Merle Blanc !",
    quoteSource: "Le Petit Futé",
    timeline: [
      {
        year: 1995,
        title: "Les Feuillants Voient le Jour",
        text: "Le restaurant Les Feuillants est créé à Nancy, rapidement reconnu pour sa cuisine française soignée et son accueil chaleureux."
      },
      {
        year: "Années 2000",
        title: "Une Réputation Solidifiée",
        text: "Pendant plus de vingt ans, Les Feuillants s'impose comme une adresse incontournable de la gastronomie nancéienne."
      },
      {
        year: "2015",
        title: "Naissance d'Au Merle Blanc",
        text: "Le chef-fondateur lance un nouveau concept : Au Merle Blanc, un lieu accueillant et chaleureux alliant classiques et touches contemporaines."
      },
      {
        year: "2025",
        title: "30 Ans de Passion",
        text: "Trois décennies déjà depuis la création en 1995. Une aventure gastronomique qui continue de ravir les palais nancéiens."
      }
    ]
  },

  /* ── Announcement ── */
  announcement: {
    active: false,
    text: "Le restaurant sera fermé du 12 au 15 juillet 2026. À bientôt !",
    link: null
  },

  /* ── Form Endpoint (Formspree) ── */
  formEndpoint: "https://formspree.io/f/YOUR_FORM_ID",

  /* ── Images Config ── */
  images: {
    hero: [
      { src: "assets/images/hero/AUMERLE11.jpg", alt: "Intérieur élégant du restaurant Au Merle Blanc" },
      { src: "assets/images/hero/AUMERLE16.jpg", alt: "Salle du restaurant Au Merle Blanc" },
      { src: "assets/images/hero/AUMERLE19.jpg", alt: "Ambiance du restaurant" }
    ],
    logo: "assets/images/logo/merle-blanc-logo.svg"
  }
};

/* ── Navigation Items ── */
const NAV_ITEMS = [
  { label: "Accueil", href: "index.html", page: "home" },
  { label: "La Carte", href: "pages/carte.html", page: "carte" },
  { label: "Actualités", href: "pages/actualites.html", page: "actualites" },
  { label: "Notre Histoire", href: "pages/histoire.html", page: "histoire" },
  { label: "Galerie", href: "pages/galerie.html", page: "galerie" },
  { label: "Contact", href: "pages/contact.html", page: "contact" },
  { label: "Réservation", href: "pages/reserve.html", page: "reserve", accent: true }
];

/* ── Gallery Images ──
   All 54 restaurant photos, categorized into 7 luxury categories.
   Each entry: src, alt, caption, category, w (width), h (height).
   w/h used by masonry for correct aspect-ratio before load.
   Categories: starters, mains, desserts, drinks, restaurant, terrace, events
   ── */
const GALLERY_IMAGES = [

  /* ═══ STARTERS (Entrées) ═══ */
  { src:"assets/images/food/AUMERLE10.jpg", alt:"Tartare de bœuf", caption:"Tartare de Bœuf — Assaisonnement maison", category:"starters", w:1960, h:2811 },
  { src:"assets/images/food/AUMERLE15.jpg", alt:"Foie gras mi-cuit", caption:"Foie Gras Maison — Brioche toastée", category:"starters", w:2112, h:2855 },
  { src:"assets/images/food/AUMERLE21.jpg", alt:"Caquelon du Braconnier", caption:"Le Caquelon du Braconnier — Spécialité d'hiver", category:"starters", w:2160, h:3840 },
  { src:"assets/images/food/AUMERLE28.jpg", alt:"Escargots de Bourgogne", caption:"Escargots de Bourgogne — Beurre persillé", category:"starters", w:2250, h:4000 },
  { src:"assets/images/food/AUMERLE38.jpg", alt:"Velouté de saison", caption:"Velouté du Jour — Crème d'huile truffée", category:"starters", w:1838, h:3840 },
  { src:"assets/images/food/AUMERLE40.jpg", alt:"Salade composée", caption:"Salade de Saison — Vinaigrette au miel", category:"starters", w:1838, h:3840 },
  { src:"assets/images/food/AUMERLE1.jpg", alt:"Amuse-bouche du chef", caption:"Amuse-Bouche — Création du moment", category:"starters", w:1560, h:1311 },

  /* ═══ MAIN COURSES (Plats) ═══ */
  { src:"assets/images/food/AUMERLE3.jpg", alt:"Dorade Royale au Risotto", caption:"Dorade Royale — Risotto crémeux aux herbes", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE4.jpg", alt:"Rognons de Veau", caption:"Rognons de Veau — Sauce moutarde, pommes fondantes", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE8.jpg", alt:"Volaille de Louhanna", caption:"Volaille de Louhanna — Jus corsé, légumes glacés", category:"mains", w:2250, h:4000 },
  { src:"assets/images/food/AUMERLE9.jpg", alt:"Lapin Fermier en Croûte", caption:"Lapin Fermier — Farce aux herbes, jus réduit", category:"mains", w:2448, h:3264 },
  { src:"assets/images/food/AUMERLE20.jpg", alt:"Cabillaud Frais", caption:"Cabillaud Poché — Sauce vierge, légumes croquants", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE23.jpg", alt:"Risotto aux Champignons", caption:"Risotto — Champignons des bois, parmesan", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE24.jpg", alt:"Chorizo et Fruits de Mer", caption:"Chorizo & Fruits de Mer — Sauce tomate épicée", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE30.jpg", alt:"Filet Américain", caption:"Filet Américain — Recette traditionnelle", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE31.jpg", alt:"Assiette du chef", caption:"Création du Chef — Produits de saison", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE33.jpg", alt:"Table garnie", caption:"Table Garnie — Vue d'ensemble de nos assiettes", category:"mains", w:3410, h:1875 },
  { src:"assets/images/food/AUMERLE34.jpg", alt:"Plat de viande", caption:"Viande Bovine — Cuisson maîtrisée", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE35.jpg", alt:"Poisson de saison", caption:"Poisson de Saison — Accompagnement frais", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE36.jpg", alt:"Volaille rôtie", caption:"Volaille Rôtie — Herbes de Provence", category:"mains", w:2448, h:3264 },
  { src:"assets/images/food/AUMERLE39.jpg", alt:"Gastronomie nancéienne", caption:"Saveurs de Nancy — Traditions lorraines", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE42.jpg", alt:"Assiette colorée", caption:"Assiette du Moment — Fraîcheur et saveurs", category:"mains", w:3000, h:4000 },
  { src:"assets/images/food/AUMERLE44.jpg", alt:"Plat raffiné", caption:"Cuisine Raffinée — Équilibre des saveurs", category:"mains", w:3000, h:4000 },

  /* ═══ DESSERTS ═══ */
  { src:"assets/images/desserts/AUMERLE12.jpg", alt:"Gâteau Chocolat Fondant", caption:"Chocolat Fondant — Cœur coulant, glace vanille", category:"desserts", w:1944, h:4000 },
  { src:"assets/images/desserts/AUMERLE29.jpg", alt:"Flan au Citron Sicilien", caption:"Flan Citron Sicilien — Coulis de fruits rouges", category:"desserts", w:3000, h:4000 },
  { src:"assets/images/desserts/AUMERLE32.jpg", alt:"Crème Brûlée", caption:"Crème Brûlée — Vanille de Madagascar", category:"desserts", w:2250, h:4000 },
  { src:"assets/images/desserts/AUMERLE37.jpg", alt:"Parfait Maison", caption:"Parfait Maison — Coulis de passion, tuile sablée", category:"desserts", w:2250, h:4000 },
  { src:"assets/images/desserts/AUMERLE49.jpg", alt:"Café Liégeois", caption:"Café Liégeois — Crème glacée au café", category:"desserts", w:1944, h:4000 },
  { src:"assets/images/desserts/AUMERLE54.jpg", alt:"Vacherin Glacé", caption:"Vacherin — Sorbets de saison, chantilly", category:"desserts", w:1838, h:3840 },
  { src:"assets/images/desserts/AUMERLE55.jpg", alt:"Gaufres en Mouillette", caption:"Gaufres en Mouillette — Douceur signature", category:"desserts", w:1440, h:2560 },

  /* ═══ DRINKS (Boissons) ═══ */
  { src:"assets/images/drinks/AUMERLE27.jpg", alt:"Verre de Chablis", caption:"Verre de Chablis — Vin de Bourgogne, frais et minéral", category:"drinks", w:3003, h:4000 },
  { src:"assets/images/drinks/AUMERLE50.jpg", alt:"Service de Champagne", caption:"Champagne — Sélection de maisons partenaires", category:"drinks", w:3024, h:3024 },

  /* ═══ RESTAURANT (Intérieur) ═══ */
  { src:"assets/images/interior/AUMERLE22.jpg", alt:"Salle à manger", caption:"La Salle — Élégance et raffinement", category:"restaurant", w:4000, h:3000 },
  { src:"assets/images/interior/AUMERLE2.jpg", alt:"Espace salon", caption:"Espace Salon — Intimité et confort", category:"restaurant", w:4000, h:3000 },
  { src:"assets/images/interior/AUMERLE6.jpg", alt:"Coin intime", caption:"Coin Intime — Ambiance feutrée", category:"restaurant", w:4000, h:3000 },
  { src:"assets/images/interior/AUMERLE17.jpg", alt:"Service en salle", caption:"Service — Le professionnalisme au quotidien", category:"restaurant", w:3264, h:2448 },
  { src:"assets/images/interior/AUMERLE18.jpg", alt:"Table dressée", caption:"Table Dressée — Les détails font la différence", category:"restaurant", w:4000, h:3003 },
  { src:"assets/images/interior/AUMERLE25.jpg", alt:"Décoration murale", caption:"Décor — Un intérieur soigné", category:"restaurant", w:4000, h:3000 },
  { src:"assets/images/interior/AUMERLE13.jpg", alt:"Détail de décor", caption:"Détails — L'âme du restaurant", category:"restaurant", w:2872, h:2215 },
  { src:"assets/images/hero/AUMERLE11.jpg", alt:"Vue panoramique de la salle", caption:"Panoramique — La grandeur d'Au Merle Blanc", category:"restaurant", w:4000, h:2250 },
  { src:"assets/images/hero/AUMERLE16.jpg", alt:"Ambiance tamisée", caption:"Ambiance — Lumière tamisée, moments privilégiés", category:"restaurant", w:4000, h:2250 },
  { src:"assets/images/hero/AUMERLE19.jpg", alt:"Décoration contemporaine", caption:"Contemporain — Classique et modernité", category:"restaurant", w:4000, h:2250 },
  { src:"assets/images/interior/AUMERLE43.jpg", alt:"Table d'hôte", caption:"Table d'Hôte — Convivialité et partage", category:"restaurant", w:3264, h:2448 },

  /* ═══ TERRACE (Extérieur) ═══ */
  { src:"assets/images/exterior/AUMERLE14.jpg", alt:"Façade du restaurant", caption:"Façade — 8 Rue des Ponts, Nancy", category:"terrace", w:2248, h:1472 },
  { src:"assets/images/exterior/AUMERLE7.jpg", alt:"Vue extérieure", caption:"Vue Extérieure — Au cœur de Nancy", category:"terrace", w:4000, h:2250 },
  { src:"assets/images/exterior/AUMERLE1.jpg", alt:"Entrée du restaurant", caption:"Entrée — Vous êtes les bienvenus", category:"terrace", w:1560, h:1311 },
  { src:"assets/images/hero/AUMERLE45.jpg", alt:"Terrasse en soir d'été", caption:"Terrasse — Les beaux soirs d'été", category:"terrace", w:4000, h:1833 },
  { src:"assets/images/hero/AUMERLE47.jpg", alt:"Vue nocturne", caption:"Nocturne — Le restaurant illuminate la nuit", category:"terrace", w:4000, h:1833 },
  { src:"assets/images/hero/AUMERLE48.jpg", alt:"Atmosphère extérieure", caption:"Plein Air — Profitez de la belle saison", category:"terrace", w:4000, h:1944 },
  { src:"assets/images/hero/AUMERLE51.jpg", alt:"Ambiance de terrasse", caption:"Ambiance — Terrasse chaleureuse", category:"terrace", w:4000, h:2250 },
  { src:"assets/images/hero/AUMERLE52.jpg", alt:"Vue sur la rue", caption:"Rue des Ponts — Le charme de Nancy", category:"terrace", w:4000, h:2250 },

  /* ═══ EVENTS (Événements) ═══ */
  { src:"assets/images/events/AUMERLE26.jpg", alt:"Réception privée", caption:"Réception — Événements privés sur mesure", category:"events", w:3024, h:3024 },
  { src:"assets/images/events/AUMERLE46.jpg", alt:"Célébration", caption:"Célébration — Anniversaire, baptismes...", category:"events", w:3024, h:3024 },
  { src:"assets/images/events/AUMERLE53.jpg", alt:"Table d'honneur", caption:"Table d'Honneur — Moments inoubliables", category:"events", w:3024, h:3024 },
  { src:"assets/images/events/AUMERLE41.jpg", alt:"Salle aménagée", caption:"Salle Privée — Vos événements professionnels", category:"events", w:4000, h:2250 },
  { src:"assets/images/food/AUMERLE20.jpg", alt:"Menu événement", caption:"Menu Événement — Prestations sur mesure", category:"events", w:3000, h:4000 }
];
