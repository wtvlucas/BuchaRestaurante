/* =========================================================
   BUCHA: traduções (PT / EN) e dados do menu
   Para editar textos, basta alterar as strings abaixo.
   ========================================================= */
const LOREM_S = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
const LOREM_M = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam.";
const LOREM_L = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet. Duis sagittis ipsum.";

window.BUCHA_I18N = {
  pt: {
    "nav.menu": "Menu",
    "nav.about": "Sobre nós",
    "nav.location": "Localização",
    "nav.contact": "Contacto",

    "hero.eyebrow": "Porto",
    "hero.title1": "Burek",
    "hero.title2": "a sério.",
    "hero.lead": LOREM_M,
    "hero.cta1": "Ver o menu",
    "hero.cta2": "Onde estamos",

    "marquee": ["BUCHA", "Burek", "Porto"],

    "explode.eyebrow": "Por dentro",
    "explode.title": "Camada a camada.",
    "explode.text": LOREM_M,
    "explode.l1": "Massa",
    "explode.l2": "Recheio",
    "explode.l3": "Embrulho",

    "ph.photo": "Fotografia",

    "about.eyebrow": "Sobre nós",
    "about.title": "Sobre nós.",
    "about.p1": LOREM_L,
    "about.p2": LOREM_M,

    "menu.eyebrow": "Menu",
    "menu.title": "O nosso menu.",
    "menu.tab1": "Burek",
    "menu.tab2": "Bebidas",
    "menu.intro": LOREM_M,
    "menu.introDrinks": LOREM_M,

    "loc.eyebrow": "Localização",
    "loc.title": "Encontra-nos no Porto.",
    "loc.text": LOREM_M,
    "loc.address": "Morada",
    "loc.hours": "Horário",
    "loc.days1": "Segunda a Sexta",
    "loc.days2": "Sábado e Domingo",
    "loc.to": "às",
    "loc.status": "Agora",
    "loc.open": "Aberto agora",
    "loc.closed": "Fechado",
    "loc.cta": "Como chegar",

    "cta.title": "Tens fome?",
    "cta.text": LOREM_S,

    "footer.tag": LOREM_S,
    "footer.explore": "Explorar",
    "footer.info": "Informação",
    "footer.faq": "FAQ",
    "footer.privacy": "Privacidade",
    "footer.complaints": "Livro de Reclamações",
    "footer.follow": "Segue-nos",
    "footer.top": "Voltar ao topo ↑"
  },

  en: {
    "nav.menu": "Menu",
    "nav.about": "About us",
    "nav.location": "Location",
    "nav.contact": "Contact",

    "hero.eyebrow": "Porto",
    "hero.title1": "Burek",
    "hero.title2": "for real.",
    "hero.lead": LOREM_M,
    "hero.cta1": "See the menu",
    "hero.cta2": "Find us",

    "marquee": ["BUCHA", "Burek", "Porto"],

    "explode.eyebrow": "Inside",
    "explode.title": "Layer by layer.",
    "explode.text": LOREM_M,
    "explode.l1": "Pastry",
    "explode.l2": "Filling",
    "explode.l3": "Wrap",

    "ph.photo": "Photo",

    "about.eyebrow": "About us",
    "about.title": "About us.",
    "about.p1": LOREM_L,
    "about.p2": LOREM_M,

    "menu.eyebrow": "Menu",
    "menu.title": "Our menu.",
    "menu.tab1": "Burek",
    "menu.tab2": "Drinks",
    "menu.intro": LOREM_M,
    "menu.introDrinks": LOREM_M,

    "loc.eyebrow": "Location",
    "loc.title": "Find us in Porto.",
    "loc.text": LOREM_M,
    "loc.address": "Address",
    "loc.hours": "Hours",
    "loc.days1": "Monday to Friday",
    "loc.days2": "Saturday and Sunday",
    "loc.to": "to",
    "loc.status": "Now",
    "loc.open": "Open now",
    "loc.closed": "Closed",
    "loc.cta": "Get directions",

    "cta.title": "Hungry?",
    "cta.text": LOREM_S,

    "footer.tag": LOREM_S,
    "footer.explore": "Explore",
    "footer.info": "Information",
    "footer.faq": "FAQ",
    "footer.privacy": "Privacy",
    "footer.complaints": "Complaints Book",
    "footer.follow": "Follow us",
    "footer.top": "Back to top ↑"
  }
};

/* ---------- Menu ----------
   fill: cor do recheio na ilustração (burek)
   drink: cor da bebida na ilustração
------------------------------------------------------------- */
window.BUCHA_MENU = {
  burek: [
    { price: 5.5, fill: "#F3E7C2", cheese: true, pt: { name: "Burek de Queijo" },       en: { name: "Cheese Burek" } },
    { price: 5.9, fill: "#7FB24A", pt: { name: "Queijo & Espinafres" },   en: { name: "Cheese & Spinach" } },
    { price: 5.0, fill: "#EAC77A", pt: { name: "Burek de Batata" },       en: { name: "Potato Burek" } },
    { price: 6.5, fill: "#D49A5C", pt: { name: "Burek de Frango" },       en: { name: "Chicken Burek" } },
    { price: 6.9, fill: "#9E5B3A", pt: { name: "Burek de Vitela" },       en: { name: "Veal Burek" } },
    { price: 6.0, fill: "#E36B4A", pt: { name: "Burek do Mês" },          en: { name: "Burek of the Month" } }
  ],
  drinks: [
    { price: 2.5, drink: "#F4F1E8", pt: { name: "Ayran" },            en: { name: "Ayran" } },
    { price: 3.5, drink: "#FFB020", pt: { name: "Sumo de Laranja" },  en: { name: "Orange Juice" } },
    { price: 1.8, drink: "#CFE8F5", pt: { name: "Água" },             en: { name: "Water" } },
    { price: 1.2, drink: "#3B2416", pt: { name: "Café" },             en: { name: "Espresso" } },
    { price: 2.8, drink: "#C79A6B", pt: { name: "Cappuccino" },       en: { name: "Cappuccino" } },
    { price: 3.8, drink: "#8DBA4A", pt: { name: "Matcha Latte" },     en: { name: "Matcha Latte" } }
  ]
};
window.BUCHA_LOREM = LOREM_S;
