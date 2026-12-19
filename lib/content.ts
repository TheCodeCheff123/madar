export type Locale = "ar" | "en";
export type Slug = "suhail" | "thurayya" | "dabaran" | "ayyuq";
export type Text = Record<Locale, string>;

// The address the site is published at. Share previews use it, so update it if the domain changes.
export const SITE_URL = "https://usemadar.pages.dev";

// Appointment requests open in the visitor's mail app, addressed here. Replace before launch.
export const CONTACT_EMAIL = "concierge@madar.example";

export const href = (locale: Locale, path: string) => `${locale === "ar" ? "" : "/en"}${path}`.replace(/\/?$/, "/");

export const samePath = (a: string, b: string) => a.replace(/\/+$/, "") === b.replace(/\/+$/, "");

export type Watch = {
  slug: Slug;
  name: Text;
  line: Text;
  intro: Text;
  star: { title: Text; body: Text };
  detail: { title: Text; body: Text };
  specs: { label: Text; value: Text }[];
  tone: string;
  deep: string;
};

const L = {
  case: { ar: "العلبة", en: "Case" },
  dial: { ar: "الميناء", en: "Dial" },
  movement: { ar: "الحركة", en: "Movement" },
  reserve: { ar: "احتياطي الطاقة", en: "Power reserve" },
  strap: { ar: "السوار", en: "Strap" },
  edition: { ar: "الإصدار", en: "Edition" },
};

export const WATCHES: Watch[] = [
  {
    slug: "suhail",
    name: { ar: "سهيل", en: "Suhail" },
    line: { ar: "توربيون مكشوف تحت نجمة ثمانية", en: "An open tourbillon beneath an eight-pointed star" },
    intro: {
      ar: "ذهب وردي وأخضر بلون النخيل. أزلنا الميناء كله، فصارت الحركة هي الواجهة، يحملها جسر على هيئة نجمة ثمانية.",
      en: "Rose gold and palm green. We took the dial away entirely, so the movement became the face, carried by a bridge shaped as an eight-pointed star.",
    },
    star: {
      title: { ar: "النجم الذي يكسر الحر", en: "The star that breaks the heat" },
      body: {
        ar: "إذا طلع سهيل في آخر أغسطس، عرف أهل الخليج أن الصيف قد ولّى. به اهتدت القوافل جنوبًا، وعليه ضُبطت مواسم البر والبحر.",
        en: "When Suhail rises in late August, the Gulf knows that summer has turned. Caravans steered south by it, and the seasons of land and sea were set to it. Astronomers elsewhere call it Canopus.",
      },
    },
    detail: {
      title: { ar: "قفص على هيئة نجمة", en: "A cage drawn as a star" },
      body: {
        ar: "مربعان متداخلان يصنعان النجمة الثمانية. يدوران معًا حول الميزان الأزرق مرة كل دقيقة.",
        en: "Two interlaced squares make the eight-pointed star. Together they turn around the blue hairspring once a minute.",
      },
    },
    specs: [
      { label: L.case, value: { ar: "ذهب وردي، ٤١ مم", en: "Rose gold, 41 mm" } },
      { label: L.dial, value: { ar: "مفرّغ، بحلقة من المينا الأخضر", en: "Openworked, green enamel flange" } },
      { label: L.movement, value: { ar: "يدوية التعبئة، بتوربيون", en: "Hand-wound tourbillon" } },
      { label: L.reserve, value: { ar: "٧٢ ساعة", en: "72 hours" } },
      { label: L.strap, value: { ar: "جلد أخضر بخياطة وردية", en: "Green leather, rose stitching" } },
      { label: L.edition, value: { ar: "٦٠ قطعة", en: "60 pieces" } },
    ],
    tone: "#d9946f",
    deep: "#0a2b21",
  },
  {
    slug: "thurayya",
    name: { ar: "الثريا", en: "Thurayya" },
    line: { ar: "سبع أخوات فوق ليل من الأفنتورين", en: "Seven sisters over an aventurine night" },
    intro: {
      ar: "ذهب أبيض واثنان وسبعون حجرًا حول سماء زرقاء. كل نجمة من نجوم الثريا في موضعها، والهلال يتبع شهرك الهجري.",
      en: "White gold and seventy-two stones around a blue sky. Each of the Pleiades sits in its own place, and the crescent follows the lunar month.",
    },
    star: {
      title: { ar: "عقد السماء", en: "The necklace of the sky" },
      body: {
        ar: "شبّهها الشعراء بعنقود العنب وبعقد من اللؤلؤ. كانت عند العرب «النجم» بلا اسم آخر، لشدة شهرتها.",
        en: "Poets compared them to a cluster of grapes and to a string of pearls. The Arabs often called them simply “the Star”, so well known that no other name was needed.",
      },
    },
    detail: {
      title: { ar: "نجوم مرصّعة باليد", en: "Stars set by hand" },
      body: {
        ar: "حجر الأفنتورين يحمل شراراته النحاسية في داخله، فلا يتشابه ميناءان. فوقه سبع نجوم، في قلب كل منها حجر.",
        en: "Aventurine carries its copper sparks within, so no two dials match. Above it sit seven stars, each with a stone at its heart.",
      },
    },
    specs: [
      { label: L.case, value: { ar: "ذهب أبيض مرصّع، ٤١ مم", en: "Gem-set white gold, 41 mm" } },
      { label: L.dial, value: { ar: "أفنتورين أزرق", en: "Blue aventurine" } },
      { label: L.movement, value: { ar: "أوتوماتيكية، بأطوار القمر", en: "Automatic, moon phase" } },
      { label: L.reserve, value: { ar: "٦٠ ساعة", en: "60 hours" } },
      { label: L.strap, value: { ar: "جلد أزرق ليلي", en: "Midnight blue leather" } },
      { label: L.edition, value: { ar: "٢٨ قطعة", en: "28 pieces" } },
    ],
    tone: "#b9c6f2",
    deep: "#0c1747",
  },
  {
    slug: "dabaran",
    name: { ar: "الدبران", en: "Dabaran" },
    line: { ar: "زخرفة عشرية بلون الجمر", en: "Ten-fold geometry the colour of embers" },
    intro: {
      ar: "علبة سوداء غير لامعة وشبكة هندسية عشرية. من خلفها يظهر الأحمر كما يظهر النجم: جمرة واحدة في سماء معتمة.",
      en: "A dark satin case and a ten-fold lattice. The red shows through it the way the star does: a single ember in a black sky.",
    },
    star: {
      title: { ar: "التابع", en: "The follower" },
      body: {
        ar: "سُمّي الدبران لأنه يدبر الثريا، أي يتبعها. تروي العرب أنه خطبها وساق إليها نجومه مهرًا، وما زال يمشي خلفها كل ليلة.",
        en: "Dabaran means the one who follows. In the old story he courts Thurayya, driving his stars before him as a dowry, and he still walks behind her every night.",
      },
    },
    detail: {
      title: { ar: "هندسة بلا بداية", en: "A line without a beginning" },
      body: {
        ar: "خط واحد يعبر الميناء عشر مرات ثم يعود إلى حيث بدأ. هكذا رُسمت أبواب المدارس والقصور.",
        en: "One line crosses the dial ten times and returns to where it began. Palace doors and madrasa walls were drawn this way.",
      },
    },
    specs: [
      { label: L.case, value: { ar: "تيتانيوم أسود، ٤١ مم", en: "Black titanium, 41 mm" } },
      { label: L.dial, value: { ar: "شبكة عشرية مفرّغة", en: "Openworked ten-fold lattice" } },
      { label: L.movement, value: { ar: "يدوية التعبئة، بتوربيون", en: "Hand-wound tourbillon" } },
      { label: L.reserve, value: { ar: "٧٢ ساعة", en: "72 hours" } },
      { label: L.strap, value: { ar: "مطاط أسود مضلّع", en: "Ribbed black rubber" } },
      { label: L.edition, value: { ar: "١٠٠ قطعة", en: "100 pieces" } },
    ],
    tone: "#e2644b",
    deep: "#48100a",
  },
  {
    slug: "ayyuq",
    name: { ar: "العيوق", en: "Ayyuq" },
    line: { ar: "اثنا عشر رقمًا عربيًا على مينا عاجي", en: "Twelve Arabic numerals on ivory enamel" },
    intro: {
      ar: "ذهب أصفر، ومينا بلون العاج، وأرقام عربية كاملة. ساعة تُقرأ من النظرة الأولى وتبقى لمن بعدك.",
      en: "Yellow gold, ivory enamel and a full set of Arabic numerals. A watch that reads at a glance and is kept for whoever comes next.",
    },
    star: {
      title: { ar: "الحارس بينهما", en: "The one who stands between" },
      body: {
        ar: "في الحكاية نفسها يقف العيوق بين الدبران والثريا فيعوق وصوله إليها. نجم ذهبي، من ألمع ما يُرى في ليالي الشتاء.",
        en: "In the same story Ayyuq stands between Dabaran and Thurayya and holds him back. A golden star, among the brightest of the winter sky. Others know it as Capella.",
      },
    },
    detail: {
      title: { ar: "موج محفور في الذهب", en: "Waves cut in gold" },
      body: {
        ar: "قلب الميناء محفور بنقش متموّج من اثنتي عشرة موجة، يتحرك الضوء عليه كما يتحرك على الرمل.",
        en: "The centre is engraved with twelve running waves. Light moves across them the way it moves across sand.",
      },
    },
    specs: [
      { label: L.case, value: { ar: "ذهب أصفر، ٤١ مم", en: "Yellow gold, 41 mm" } },
      { label: L.dial, value: { ar: "مينا عاجي ومركز محفور", en: "Ivory enamel, engraved centre" } },
      { label: L.movement, value: { ar: "أوتوماتيكية", en: "Automatic" } },
      { label: L.reserve, value: { ar: "٦٠ ساعة", en: "60 hours" } },
      { label: L.strap, value: { ar: "جلد بني بلون التمر", en: "Date-brown leather" } },
      { label: L.edition, value: { ar: "إصدار دائم", en: "Permanent collection" } },
    ],
    tone: "#e3b871",
    deep: "#3a2110",
  },
];

export const watchBySlug = (slug: string) => WATCHES.find((w) => w.slug === slug);

export const UI = {
  brand: { ar: "مدار", en: "Madar" },
  title: { ar: "مدار | ساعات بأسماء نجوم العرب", en: "Madar | Watches named for Arabian stars" },
  description: {
    ar: "مدار دار ساعات عربية. أربع ساعات تحمل أسماء أربعة نجوم سمّاها العرب: سهيل والثريا والدبران والعيوق.",
    en: "Madar is an Arab watch house. Four watches carry the names of four stars the Arabs named: Suhail, Thurayya, Dabaran and Ayyuq.",
  },
  menu: { ar: "القائمة", en: "Menu" },
  close: { ar: "إغلاق", en: "Close" },
  skip: { ar: "انتقل إلى المحتوى", en: "Skip to content" },
  language: { ar: "اللغة", en: "Language" },
  home: { ar: "الرئيسية", en: "Home" },
  collection: { ar: "المجموعة", en: "Collection" },
  maison: { ar: "الدار", en: "The house" },
  appointment: { ar: "احجز موعدًا", en: "Book an appointment" },
  discover: { ar: "اكتشف الساعة", en: "Discover the watch" },
  next: { ar: "المشهد التالي", en: "Next scene" },
  pause: { ar: "أوقف الحركة", en: "Pause motion" },
  play: { ar: "شغّل الحركة", en: "Play motion" },
  scenes: { ar: "المشاهد", en: "Scenes" },
  onRequest: { ar: "السعر عند الطلب", en: "Price on request" },
  request: { ar: "اطلب هذه الساعة", en: "Enquire about this watch" },
  drag: { ar: "اسحب لتدوير الساعة. عقاربها تشير إلى وقتك الآن.", en: "Drag to turn the watch. Its hands show your time now." },
  nextWatch: { ar: "الساعة التالية", en: "Next watch" },
  specs: { ar: "المواصفات", en: "Specifications" },
  cities: { ar: "الرياض، دبي، الدوحة، الكويت", en: "Riyadh, Dubai, Doha, Kuwait City" },
  rights: { ar: "مدار ٢٠٢٦", en: "Madar 2026" },
  notFound: { ar: "هذا المدار خالٍ", en: "Nothing in this orbit" },
  notFoundBody: { ar: "الصفحة التي تبحث عنها غير موجودة أو انتقلت.", en: "The page you are looking for does not exist or has moved." },
  backHome: { ar: "العودة إلى الرئيسية", en: "Back to home" },
} satisfies Record<string, Text>;

export type Scene = { id: string; title: Text; line: Text; path: string; media: string; tone: string };

const w = (s: Slug) => WATCHES.find((x) => x.slug === s)!;
export const SCENES: Scene[] = [
  { id: "movement", title: { ar: "الوقت مدار", en: "Time is an orbit" }, line: { ar: "ساعات عربية بأسماء نجوم العرب", en: "Arab watches, named for Arabian stars" }, path: "/collection", media: "scene-movement", tone: "#d9946f" },
  ...(["thurayya", "dabaran", "ayyuq", "suhail"] as Slug[]).map((s) => ({ id: s, title: w(s).name, line: w(s).line, path: `/watches/${s}`, media: `scene-${s}`, tone: w(s).tone })),
  { id: "case", title: { ar: "أقواس من ذهب", en: "Arches in gold" }, line: { ar: "كيف دخلت العمارة العربية إلى علبة الساعة", en: "How Arab architecture found its way into a watch case" }, path: "/maison", media: "scene-case", tone: "#e3b871" },
];

export const MAISON = {
  title: { ar: "سمّى العرب النجوم، ونحن نصنع لها ساعات", en: "The Arabs named the stars. We make their watches." },
  intro: {
    ar: "كثير من النجوم اللامعة ما زال يحمل اسمه العربي في لغات العالم. من هنا تبدأ مدار: لكل نجم ساعة، ولكل ساعة حكاية تُروى بالعربية أولًا.",
    en: "Many of the brightest stars still carry Arabic names in languages around the world. Madar begins there: one star for each watch, and a story for each, told in Arabic first.",
  },
  chapters: [
    {
      image: "detail-ayyuq",
      title: { ar: "أرقام من الخط الكوفي", en: "Numerals from Kufic script" },
      body: {
        ar: "سيقان مستقيمة وزوايا واضحة، تُقرأ من أول نظرة. كل رقم قطعة ذهب مستقلة، تُثبّت على الميناء باليد.",
        en: "Straight stems and clear corners, made to read at a glance. Each numeral is a separate piece of gold, fixed to the dial by hand.",
      },
    },
    {
      image: "detail-suhail",
      title: { ar: "النجمة الثمانية", en: "The eight-pointed star" },
      body: {
        ar: "مربع فوق مربع. هذا كل ما في الشكل الذي غطّى جدران قرطبة ومراكش وأصفهان. عندنا يحمل الجسور ويدور مع التوربيون.",
        en: "A square laid over a square. That is all there is to the figure that covers walls from Córdoba to Marrakesh and Isfahan. Here it carries the bridges and turns with the tourbillon.",
      },
    },
    {
      image: "detail-dabaran",
      title: { ar: "إطار بفصوص اثني عشر", en: "A bezel of twelve lobes" },
      body: {
        ar: "أخذنا الإطار من العقد المفصّص في المساجد الأندلسية، وجعلنا لكل ساعة فصًّا. وعلى جانب العلبة صف من الأقواس المدببة.",
        en: "The bezel comes from the multifoil arches of Andalusian mosques, with one lobe for every hour. Around the side of the case runs an arcade of pointed arches.",
      },
    },
  ],
} as const;

export const BOOKING = {
  title: { ar: "موعد خاص", en: "A private appointment" },
  intro: {
    ar: "اختر الساعة والمدينة، واكتب لنا كيف نصل إليك. يفتح الزر رسالة جاهزة في بريدك لترسلها بنفسك.",
    en: "Choose a watch and a city, and tell us how to reach you. The button opens a ready-written message in your mail app for you to send.",
  },
  name: { ar: "الاسم", en: "Name" },
  phone: { ar: "رقم الجوال", en: "Mobile number" },
  city: { ar: "المدينة", en: "City" },
  watch: { ar: "الساعة", en: "Watch" },
  note: { ar: "ملاحظة (اختياري)", en: "Note (optional)" },
  send: { ar: "جهّز الرسالة", en: "Prepare the message" },
  ready: { ar: "فتحنا الرسالة في بريدك. أرسلها من هناك ليصلنا طلبك.", en: "Your message is open in your mail app. Send it from there to reach us." },
  fallback: { ar: "لم يفتح البريد؟ راسلنا على", en: "Mail did not open? Write to" },
  errName: { ar: "اكتب اسمك لنعرف من نستقبل", en: "Enter your name so we know who to expect" },
  errPhone: { ar: "اكتب رقمًا من ثمانية أرقام على الأقل", en: "Enter a number with at least eight digits" },
  cities: [
    { ar: "الرياض", en: "Riyadh" },
    { ar: "دبي", en: "Dubai" },
    { ar: "الدوحة", en: "Doha" },
    { ar: "الكويت", en: "Kuwait City" },
  ],
};
