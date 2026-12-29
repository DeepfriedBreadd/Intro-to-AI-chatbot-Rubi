/* =====================================================================
 * knowledge.js — Rubi's knowledge base (the "expert" part of the system)
 * ---------------------------------------------------------------------
 * Loaded with a plain <script> tag BEFORE bot.js, so the constants below
 * become globals that bot.js can read. No fetch(), no server needed.
 *
 * Contents
 *   1. SYNONYM_GROUPS  – word groups used by the NLP layer. Every variant
 *                        is rewritten to its canonical word before matching.
 *   2. KNOWLEDGE_BASE  – one object per topic:
 *        topic    : display name, also used as the node name in `related`
 *        keywords : core words for the topic (strong match, weight 3)
 *        synonyms : extra words/phrases users may type (weaker match, weight 2)
 *        related  : links to other topics = edges of the Chapter 2
 *                   semantic network. Rubi suggests these as follow-ups.
 *        answer   : the reply text
 *        source   : APA 7th reference for the answer
 *        media    : (optional) pictures or videos shown under the answer.
 *                   Images: { type: "image", src, alt, caption, credit,
 *                   license, page } from Wikimedia Commons, shown with
 *                   their author and licence. Videos: { type: "video",
 *                   youtube (the video id), caption, credit }.
 *   2b. SECTIONS      – the five areas that group the topics in the menu.
 *   3. SOURCES        – the sources from "Source Links.txt".
 *
 * ABOUT THE CONTENT
 *   Answers are written from the sources in Source Links.txt (read on
 *   29 October 2026) and paraphrased into plain English. Each `source`
 *   lists the APA 7th references the answer draws on, separated by " | ".
 *   Where sources disagree (e.g. size), the answer says so. Check every
 *   answer against your own reading before submission.
 * ===================================================================== */

/* ---------------------------------------------------------------------
 * 1. SYNONYM GROUPS
 *    canonical word : [variants the user might type]
 *    Multi-word variants ("made of") are matched as phrases first, so
 *    "what is it made of" becomes "what is it material" and not "make".
 *    A few Malay words are included for local users.
 * ------------------------------------------------------------------- */
const SYNONYM_GROUPS = {
  rebanaubi:    ["rebana ubi", "rebana-ubi", "rebana", "rubi", "this drum", "the drum", "drum", "drums", "instrument", "gendang"],
  history:      ["history", "historical", "origin", "origins", "originate", "originated", "past", "background", "ancient", "invented", "beginning", "began", "sejarah", "asal"],
  name:         ["name", "named", "called", "etymology", "meaning", "means", "mean", "term", "nama", "maksud"],
  region:       ["region", "regions", "state", "states", "location", "located", "place", "places", "area", "areas", "negeri", "come from", "comes from", "came from"],
  part:         ["part", "parts", "component", "components", "structure", "anatomy", "piece", "pieces", "body", "shell", "bahagian"],
  material:     ["material", "materials", "made of", "made from", "made out of", "wood", "wooden", "timber", "hide", "leather", "kayu", "kulit", "bahan"],
  size:         ["size", "sizes", "big", "large", "huge", "heavy", "weight", "weigh", "weighs", "tall", "height", "diameter", "dimension", "dimensions", "saiz", "berat", "besar"],
  make:         ["make", "made", "making", "makes", "build", "built", "building", "construct", "constructed", "construction", "craft", "crafted", "crafting", "produce", "produced", "manufacture", "buat", "membuat"],
  craftsman:    ["craftsman", "craftsmen", "craftsperson", "maker", "makers", "artisan", "artisans", "master craftsman", "master craftsmen", "builder", "builders", "tukang", "pembuat", "adiguru"],
  decoration:   ["decoration", "decorations", "decorate", "decorated", "design", "designs", "paint", "painted", "colour", "colours", "color", "colors", "motif", "motifs", "ornament", "ornaments", "carving", "carvings", "hiasan", "corak"],
  sound:        ["sound", "sounds", "tone", "tones", "pitch", "loud", "loudness", "volume", "noise", "boom", "bunyi"],
  tuning:       ["tuning", "tune", "tuned", "tighten", "tightened", "tension", "wedge", "wedges", "adjust", "adjusted"],
  play:         ["play", "playing", "played", "plays", "player", "players", "technique", "techniques", "stroke", "strokes", "drumming", "drummer", "drummers", "bermain", "palu", "pukul"],
  rhythm:       ["rhythm", "rhythms", "pattern", "patterns", "beat", "beats", "tempo", "groove", "irama", "rentak"],
  performance:  ["performance", "performances", "perform", "performed", "ensemble", "troupe", "competition", "competitions", "contest", "festival", "festivals", "event", "events", "occasion", "occasions", "ceremony", "ceremonies", "celebration", "pertandingan", "persembahan", "pesta"],
  significance: ["significance", "significant", "culture", "cultural", "importance", "important", "role", "symbol", "symbolic", "symbolism", "heritage", "identity", "budaya", "warisan"],
  preservation: ["preservation", "preserve", "preserved", "conserve", "conservation", "survive", "survival", "nowadays", "modern", "future", "endangered", "decline", "protect", "revive", "revival", "sustain", "pemuliharaan"],
  museum:       ["museum", "museums", "muzium", "exhibit", "exhibition", "display", "displayed", "collection", "collections", "gallery", "see one", "see it", "view one"],
  learn:        ["learn", "learning", "lesson", "lessons", "class", "classes", "teach", "teacher", "course", "courses", "beginner", "beginners", "practice", "practise", "belajar", "kelas"]
};

/* ---------------------------------------------------------------------
 * 2. KNOWLEDGE BASE
 *    `related` must use the exact `topic` names below. bot.js checks the
 *    links on load and warns in the browser console if one is wrong.
 *    The links come from the arrows in the Chapter 2 semantic network:
 *    two topics are related when an arrow joins one of their nodes. To
 *    regenerate them after changing the diagram, run
 *    `python build_network.py --related` in ../semantic-network.
 * ------------------------------------------------------------------- */
const KNOWLEDGE_BASE = [
  {
    topic: "Overview",
    media: [{ type: "image", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Big_drums_from_Kelantan_province%2C_Malaysia.jpg/960px-Big_drums_from_Kelantan_province%2C_Malaysia.jpg", alt: "Several brightly painted rebana ubi drums on their stands, with a padded beater resting on one of them", caption: "Rebana ubi drums from Kelantan", credit: "DTH-BD-NVT", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Big_drums_from_Kelantan_province,_Malaysia.jpg" }],
    keywords: ["overview", "introduction", "intro", "definition", "define", "describe", "description", "basics", "general"],
    synonyms: ["explain", "summary", "in general", "general information", "picture", "pictures", "photo", "photos", "image", "images"],
    related: ["Name and meaning", "History", "Region", "Parts", "Size and weight", "Craftsmen", "Decoration", "Playing technique", "Rhythms", "Performances and festivals", "Cultural significance"],
    answer: "The rebana ubi is a large traditional Malay drum from Kelantan, on the east coast of Peninsular Malaysia. It is a membranophone: a single face of buffalo hide stretched over a hollow wooden body. It is the largest drum in the rebana family and the only one brightly decorated on both its body and its face. It is played in groups for celebrations, especially after the rice harvest, as well as for ceremonies and competitions.",
    source: "PUSAKA. (n.d.). Rebana ubi (Kelantan). Retrieved October 29, 2026, from https://www.pusaka.org/communities-rebana-ubi | Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/ | Dewan Bahasa dan Pustaka. (n.d.). Ubi. In Pusat Rujukan Persuratan Melayu. Retrieved October 29, 2026, from https://prpm.dbp.gov.my/Cari1?d=371752&keyword=Ubi"
  },
  {
    topic: "Name and meaning",
    keywords: ["name", "ubi", "etymology"],
    synonyms: ["why ubi", "why is it called", "what does ubi", "word"],
    related: ["Overview"],
    answer: "In the Kamus Dewan dictionary, \"ubi\" means a tuber or edible root, as in ubi kayu (cassava). The word \"rebana\" may come from the Arabic \"rabbana\", meaning \"our Lord\" (Pauline Fan, 2014, as cited in Siti Hajar Abdul Halim, 2024). DBP's term list describes the rebana ubi as a one-faced drum shaped like a vase. None of the sources I have explains exactly why the drum is called \"ubi\", so treat any explanation you hear with care.",
    source: "Dewan Bahasa dan Pustaka. (n.d.). Ubi. In Pusat Rujukan Persuratan Melayu. Retrieved October 29, 2026, from https://prpm.dbp.gov.my/Cari1?d=371752&keyword=Ubi | Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/"
  },
  {
    topic: "History",
    keywords: ["history"],
    synonyms: ["how old", "when was", "long ago", "evolve", "evolved", "develop", "developed"],
    related: ["Rhythms", "Overview"],
    answer: "The rebana ubi is thought to date from around the 1890s, and its origins are linked to Islamic culture. It is said to have been brought to the Malay Peninsula by Arab traders when the region was a busy centre of trade. In the past it was a way to send messages: it was played on a hilltop with different beats for different news, such as a wedding invitation or a danger warning, and some accounts say it marked prayer times. Over time it became an instrument for entertainment, ceremonies and harvest festivals.",
    source: "Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/ | Akhi Sahrul. (n.d.). The uniqueness of rebana ubi Kelantan. Qiadah: Majalah Korporat PMBK, (17), 58. Retrieved October 29, 2026, from https://www.pmbk.gov.my/majalah_qiadah/online_read/qiadah_17/files/basic-html/page58.html | Kraftangan Malaysia. (n.d.-a). Allahyarham Tuan Haji Mahmood bin Abdul Latif: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/allahyarham-tuan-haji-mahmood-bin-abdul-latif"
  },
  {
    topic: "Region",
    media: [{ type: "image", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Kelantan_in_Malaysia.svg/500px-Kelantan_in_Malaysia.svg.png", alt: "Map of Malaysia with the state of Kelantan highlighted in the north-east of Peninsular Malaysia", caption: "Kelantan, on the east coast of Peninsular Malaysia", credit: "TUBS", license: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Kelantan_in_Malaysia.svg" }],
    keywords: ["region"],
    synonyms: ["where", "which state", "where is it from", "popular", "malaysia", "kelantan", "terengganu", "kota bharu", "pasir mas", "east coast", "where are you from", "where do you come from"],
    related: ["Overview"],
    answer: "The rebana ubi belongs to the east coast of Peninsular Malaysia, especially Kelantan, where it was seen as part of the state's identity. Communities that still make and play it include Kampung Baru Pupuk, home of master craftsman Mat Yaacob bin Awang Besar, and Banggol Perdana in Pasir Mas, home of the Amok Perdana group. Today it is often performed at Gelanggang Seni in Kota Bharu.",
    source: "PUSAKA. (n.d.). Rebana ubi (Kelantan). Retrieved October 29, 2026, from https://www.pusaka.org/communities-rebana-ubi | Akhi Sahrul. (n.d.). The uniqueness of rebana ubi Kelantan. Qiadah: Majalah Korporat PMBK, (17), 58. Retrieved October 29, 2026, from https://www.pmbk.gov.my/majalah_qiadah/online_read/qiadah_17/files/basic-html/page58.html | Kraftangan Malaysia. (n.d.-b). Encik Mat Yaacob bin Awang Besar: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/encik-mat-yaacob-bin-awang-besar"
  },
  {
    topic: "Parts",
    media: [{ type: "image", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/YosriRebanaUbi.jpg/960px-YosriRebanaUbi.jpg", alt: "A rebana ubi seen from the side, with rattan lacing around its body and long wooden wedges fanning out around it", caption: "The rattan lacing and the wooden wedges (baji) that keep the skin tight", credit: "Mohamed Yosri Mohamed Yong", license: "GFDL", page: "https://commons.wikimedia.org/wiki/File:YosriRebanaUbi.jpg" }],
    keywords: ["part"],
    synonyms: ["consist", "consists", "skin", "head", "rope", "rattan", "frame"],
    related: ["Materials", "Tuning and sound", "Overview"],
    answer: "A rebana ubi has nine main components: two layers of buffalo hide that form the drum face, a cover for the face, the temelang (the hollow wooden body), rattan, rope, the baji (wooden wedges), a stand for the drum and a holder for the wedges. The hide is tightened by 14 large wedges and 14 small wedges (baji anak), slotted between the body and a rattan ring at the bottom of the drum called the peleting.",
    source: "Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/"
  },
  {
    topic: "Materials",
    keywords: ["material"],
    synonyms: ["what kind of wood", "which wood", "type of wood", "animal", "buffalo", "merbau", "leban"],
    related: ["Parts"],
    answer: "The body is cut from a block of merbau wood. Makers prefer merbau darah because it is dense, strong and does not rot easily. The face is the hide of a male buffalo over two years old: buffalo hide is thicker than cow hide, tears less easily and gives a better sound. The wedges are made of leban wood, and manau and sega emas rattan and nylon rope hold the hide in place. Master craftsman Mat Yaacob also lists tapang, mubor or laban wood for the body, plus paint for decoration.",
    source: "Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/ | Kraftangan Malaysia. (n.d.-b). Encik Mat Yaacob bin Awang Besar: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/encik-mat-yaacob-bin-awang-besar"
  },
  {
    topic: "Size and weight",
    keywords: ["size"],
    synonyms: ["how big", "how heavy", "how large", "measure", "measurement", "carry", "carried"],
    related: ["Overview"],
    answer: "Sources give slightly different sizes. PUSAKA and PMBK's Qiadah magazine describe the drum as almost 1 metre high with a face about 70 cm across. The rebana ubi made by Mat Yaacob in Kraftangan Malaysia's collection is 78 cm high and 60 cm wide. In one study, the top of the body measured 76.2 cm (30 inches) across. The solid merbau body makes it heavy, but none of the sources I checked gives a reliable weight.",
    source: "PUSAKA. (n.d.). Rebana ubi (Kelantan). Retrieved October 29, 2026, from https://www.pusaka.org/communities-rebana-ubi | Akhi Sahrul. (n.d.). The uniqueness of rebana ubi Kelantan. Qiadah: Majalah Korporat PMBK, (17), 58. Retrieved October 29, 2026, from https://www.pmbk.gov.my/majalah_qiadah/online_read/qiadah_17/files/basic-html/page58.html | Kraftangan Malaysia. (n.d.-c). Koleksi kraf. Muzium Kraf. Retrieved October 29, 2026, from https://mycraftmuseum.com/koleksi-kraf/ | Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/"
  },
  {
    topic: "Making the drum",
    media: [{ type: "video", youtube: "JnY9TdUYc5I", caption: "Jejak Semangat Rebana Ubi: how a rebana ubi is made (in Malay, 5 min)", credit: "Universiti Malaysia Kelantan (OfficialUMK)" }],
    keywords: ["make"],
    synonyms: ["process", "steps", "how long", "procedure", "handmade"],
    related: ["Craftsmen"],
    answer: "Making a rebana ubi takes skill and patience. The buffalo hide is dried in the sun for three to four days, pounded soft and punched with holes. A merbau block is turned on a lathe and hollowed out to form the body, and 14 large and 14 small wedges are cut from leban wood. The hide is then fitted, tied with nylon rope and rattan, and the wedges are hammered in while the maker tunes the drum. Tying the dried, stretched hide onto the body, called \"mengambil\", is the hardest step. Machines now help with cutting, but makers once used hand saws and axes, and an experienced maker could finish a drum in about a month.",
    source: "Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/ | Kraftangan Malaysia. (n.d.-b). Encik Mat Yaacob bin Awang Besar: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/encik-mat-yaacob-bin-awang-besar | Kraftangan Malaysia. (n.d.-a). Allahyarham Tuan Haji Mahmood bin Abdul Latif: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/allahyarham-tuan-haji-mahmood-bin-abdul-latif | PUSAKA. (n.d.). Rebana ubi (Kelantan). Retrieved October 29, 2026, from https://www.pusaka.org/communities-rebana-ubi"
  },
  {
    topic: "Craftsmen",
    keywords: ["craftsman"],
    synonyms: ["who makes", "who made", "who builds", "famous", "expert", "experts", "master", "pak mud", "mat yaacob", "mahmood", "pak isa"],
    related: ["Making the drum", "Overview"],
    answer: "Kraftangan Malaysia has named two Kelantanese master craftsmen (Adiguru Kraf) of the rebana ubi. Allahyarham Tuan Haji Mahmood bin Abdul Latif (1930 to 1998), known as Pak Mud, learned the craft from his father, led the Kampung Sokor rebana group for about 15 years and was appointed in 1996. Encik Mat Yaacob bin Awang Besar, born in 1942 in Kampung Baru Pupuk, began playing at the age of 12 and was appointed in 2006. He is known for his skill at tying the hide onto the drum. In Pasir Mas, makers such as Pak Isa and the late Pak Ya have taught young people with the Amok Perdana group.",
    source: "Kraftangan Malaysia. (n.d.-a). Allahyarham Tuan Haji Mahmood bin Abdul Latif: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/allahyarham-tuan-haji-mahmood-bin-abdul-latif | Kraftangan Malaysia. (n.d.-b). Encik Mat Yaacob bin Awang Besar: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/encik-mat-yaacob-bin-awang-besar | PUSAKA. (n.d.). Rebana ubi (Kelantan). Retrieved October 29, 2026, from https://www.pusaka.org/communities-rebana-ubi"
  },
  {
    topic: "Decoration",
    media: [{ type: "image", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Rebana_di_Muzium_Kelantan_2024.jpg/960px-Rebana_di_Muzium_Kelantan_2024.jpg", alt: "The painted face of a rebana ubi, with red flowers and green leaves around the drum skin", caption: "A decorated rebana ubi at the Kelantan State Museum", credit: "Taufik", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Rebana_di_Muzium_Kelantan_2024.jpg" }],
    keywords: ["decoration"],
    synonyms: ["look like", "looks like", "appearance", "beautiful", "pretty", "coat of arms", "crown", "kijang", "moon", "star", "how do you look", "what do you look like", "your look", "look"],
    related: ["Overview"],
    answer: "The rebana ubi is the only rebana decorated on both its body and its face. Drums are painted in bright colours with geometric or nature motifs. Many are topped with a large carved Kelantan coat of arms: a crown, a pair of kijang (barking deer), a crescent moon and a five-pointed star. Some drums carry the emblem of their group or village. Decoration also counts in competitions, where drums are judged on their decoration as well as their sound.",
    source: "PUSAKA. (n.d.). Rebana ubi (Kelantan). Retrieved October 29, 2026, from https://www.pusaka.org/communities-rebana-ubi | Dewan Bahasa dan Pustaka. (n.d.). Ubi. In Pusat Rujukan Persuratan Melayu. Retrieved October 29, 2026, from https://prpm.dbp.gov.my/Cari1?d=371752&keyword=Ubi | Kraftangan Malaysia. (n.d.-b). Encik Mat Yaacob bin Awang Besar: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/encik-mat-yaacob-bin-awang-besar | Akhi Sahrul. (n.d.). The uniqueness of rebana ubi Kelantan. Qiadah: Majalah Korporat PMBK, (17), 58. Retrieved October 29, 2026, from https://www.pmbk.gov.my/majalah_qiadah/online_read/qiadah_17/files/basic-html/page58.html"
  },
  {
    topic: "Tuning and sound",
    keywords: ["tuning", "sound"],
    synonyms: ["how does it sound", "what does it sound like", "how loud", "hear", "heard"],
    related: ["Parts"],
    answer: "The drum is tuned while the hide is being fitted. The maker ties the first layer of hide with nylon rope, slots in the 14 large and 14 small wedges, then strikes the skin until it gives the bright, ringing sound they want before tightening and knotting the rope. The second layer is tuned the same way, with the wedges hammered in to tighten the rattan. The rebana ubi is loud and its sound carries a long way, which is why it was once used to send messages between villages.",
    source: "Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/ | Kraftangan Malaysia. (n.d.-a). Allahyarham Tuan Haji Mahmood bin Abdul Latif: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/allahyarham-tuan-haji-mahmood-bin-abdul-latif"
  },
  {
    topic: "Playing technique",
    media: [{ type: "video", youtube: "3b8ws1Z2OtQ", caption: "Seni Budaya Digital: making and playing the rebana ubi and kertuk (in Malay, 21 min)", credit: "Jabatan Kebudayaan dan Kesenian Negara (JKKN) Kelantan" }],
    keywords: ["play"],
    synonyms: ["how to play", "how do you play", "how is it played", "hold", "position", "stick", "sticks", "hands", "video", "videos", "watch", "how are you played"],
    related: ["Overview"],
    answer: "The rebana ubi is either hung up or stood upright on the ground, and the skin is struck with the hand or a padded beater. It is played in pairs, traditionally at night in the open. In competitions, two people play each drum, standing on either side of it: the player on the right strikes with the left hand, and the player on the left strikes with the right hand.",
    source: "Dewan Bahasa dan Pustaka. (n.d.). Ubi. In Pusat Rujukan Persuratan Melayu. Retrieved October 29, 2026, from https://prpm.dbp.gov.my/Cari1?d=371752&keyword=Ubi | Kraftangan Malaysia. (n.d.-a). Allahyarham Tuan Haji Mahmood bin Abdul Latif: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/allahyarham-tuan-haji-mahmood-bin-abdul-latif | Akhi Sahrul. (n.d.). The uniqueness of rebana ubi Kelantan. Qiadah: Majalah Korporat PMBK, (17), 58. Retrieved October 29, 2026, from https://www.pmbk.gov.my/majalah_qiadah/online_read/qiadah_17/files/basic-html/page58.html"
  },
  {
    topic: "Rhythms",
    keywords: ["rhythm"],
    synonyms: ["song", "songs", "music", "musical", "lagu"],
    related: ["History", "Overview"],
    answer: "Rebana ubi music is played as an ensemble. A team usually has six drums and 12 players, all playing different rhythms together, and older members traditionally lead the group as a mark of respect. In the past, different beats carried different messages between villages. The sources I have don't name the individual rhythm patterns.",
    source: "Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/ | Akhi Sahrul. (n.d.). The uniqueness of rebana ubi Kelantan. Qiadah: Majalah Korporat PMBK, (17), 58. Retrieved October 29, 2026, from https://www.pmbk.gov.my/majalah_qiadah/online_read/qiadah_17/files/basic-html/page58.html"
  },
  {
    topic: "Performances and festivals",
    media: [{ type: "video", youtube: "F4TN04oQdnI", caption: "A rebana ubi performance (1 min)", credit: "PUSAKA (PentasPusaka)" }],
    keywords: ["performance"],
    synonyms: ["when is it played", "where is it played", "groups", "team", "teams", "audience", "wedding", "weddings", "harvest", "gelanggang seni", "ttewas bano", "harvest festival"],
    related: ["Overview"],
    answer: "The rebana ubi is played at ceremonies and celebrations, especially after the rice harvest, as well as for fun and in competitions between villages. Harvest festivals could run from afternoon until late at night, sometimes until dawn, with a competition called \"ttewas bano\" judging the best sound and decoration. Today it is often performed at Gelanggang Seni in Kota Bharu, and at the 2024 Festival Kesenian Rakyat Kelate in Bachok it featured in the \"Simfoni Pergendangan Kelantan\" with other Kelantanese drums. Drums are also ordered for royal installations and official openings.",
    source: "PUSAKA. (n.d.). Rebana ubi (Kelantan). Retrieved October 29, 2026, from https://www.pusaka.org/communities-rebana-ubi | Akhi Sahrul. (n.d.). The uniqueness of rebana ubi Kelantan. Qiadah: Majalah Korporat PMBK, (17), 58. Retrieved October 29, 2026, from https://www.pmbk.gov.my/majalah_qiadah/online_read/qiadah_17/files/basic-html/page58.html | Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/ | Jabatan Kebudayaan dan Kesenian Negara. (2024, August 3). Festival Kesenian Rakyat Kelate 2024 (FKRK) di Pantai Irama, Bachok rancakkan Tahun Melawat Kelantan 2024 [Press release No. 15/2024]. https://portal.jkkn.gov.my/images/berita_media/kenyataan-media/malay/2024/SIARAN_MEDIA_BIL_15_2024_-_FESTIVAL_KESENIAN_RAKYAT_KELATE.pdf | Kraftangan Malaysia. (n.d.-b). Encik Mat Yaacob bin Awang Besar: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/encik-mat-yaacob-bin-awang-besar"
  },
  {
    topic: "Cultural significance",
    keywords: ["significance"],
    synonyms: ["why is it important", "why important", "community", "communities", "society", "pride", "unity"],
    related: ["Preservation", "Overview"],
    answer: "The rebana ubi was seen as part of Kelantan's identity and is regarded as a unique intangible heritage of the state. Kelantanese Malays believe each drum has its own name and spirit, which gives it a special power of sound to create harmony with its surroundings. It brought communities together at harvest festivals, weddings and village competitions, and once linked villages as a way of sending messages.",
    source: "Akhi Sahrul. (n.d.). The uniqueness of rebana ubi Kelantan. Qiadah: Majalah Korporat PMBK, (17), 58. Retrieved October 29, 2026, from https://www.pmbk.gov.my/majalah_qiadah/online_read/qiadah_17/files/basic-html/page58.html | Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/ | PUSAKA. (n.d.). Rebana ubi (Kelantan). Retrieved October 29, 2026, from https://www.pusaka.org/communities-rebana-ubi"
  },
  {
    topic: "Preservation",
    keywords: ["preservation"],
    synonyms: ["still played", "still made", "young people", "youth", "dying", "disappear", "disappearing", "government", "support"],
    related: ["Cultural significance", "Museums and collections", "Learning to play"],
    answer: "The tradition is under pressure. Economic pressures and a lack of sustained training have reduced interest in making the drum, and only a handful of masters remain in Kelantan. Many young people prefer modern instruments such as guitars and drum kits. Efforts to keep it alive include Kraftangan Malaysia's training schemes, community groups such as Amok Perdana restoring 150-year-old drums and teaching young people, and cultural festivals organised by JKKN. One study even recommends digital games and simulations to interest young people, much like the Drum tab on this site!",
    source: "PUSAKA. (n.d.). Rebana ubi (Kelantan). Retrieved October 29, 2026, from https://www.pusaka.org/communities-rebana-ubi | Kraftangan Malaysia. (n.d.-b). Encik Mat Yaacob bin Awang Besar: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/encik-mat-yaacob-bin-awang-besar | Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. https://discol.umk.edu.my/id/eprint/14252/ | Jabatan Kebudayaan dan Kesenian Negara. (2024, August 3). Festival Kesenian Rakyat Kelate 2024 (FKRK) di Pantai Irama, Bachok rancakkan Tahun Melawat Kelantan 2024 [Press release No. 15/2024]. https://portal.jkkn.gov.my/images/berita_media/kenyataan-media/malay/2024/SIARAN_MEDIA_BIL_15_2024_-_FESTIVAL_KESENIAN_RAKYAT_KELATE.pdf"
  },
  {
    topic: "Museums and collections",
    media: [{ type: "image", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/National_Museum_of_Ethnology%2C_Osaka_-_Rebana_Ubi_-_Kelantan_in_Malaysia_-_Collected_in_2007.jpg/960px-National_Museum_of_Ethnology%2C_Osaka_-_Rebana_Ubi_-_Kelantan_in_Malaysia_-_Collected_in_2007.jpg", alt: "A painted rebana ubi on display in a museum, with its wedges spread out around the drum", caption: "A rebana ubi from Kelantan, collected in 2007, at the National Museum of Ethnology in Osaka, Japan", credit: "Yanajin33", license: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:National_Museum_of_Ethnology,_Osaka_-_Rebana_Ubi_-_Kelantan_in_Malaysia_-_Collected_in_2007.jpg" }],
    keywords: ["museum"],
    synonyms: ["where can i see", "where to see", "visit", "where can i find"],
    related: ["Preservation"],
    answer: "Kraftangan Malaysia's craft collection (Muzium Kraf) lists a rebana ubi made in 2006 by master craftsman Mat Yaacob bin Awang Besar. It is 78 cm high and made of buffalo hide and merbau wood. To see and hear the drum being played, look for performances at Gelanggang Seni in Kota Bharu and at cultural festivals in Kelantan.",
    source: "Kraftangan Malaysia. (n.d.-c). Koleksi kraf. Muzium Kraf. Retrieved October 29, 2026, from https://mycraftmuseum.com/koleksi-kraf/ | Akhi Sahrul. (n.d.). The uniqueness of rebana ubi Kelantan. Qiadah: Majalah Korporat PMBK, (17), 58. Retrieved October 29, 2026, from https://www.pmbk.gov.my/majalah_qiadah/online_read/qiadah_17/files/basic-html/page58.html"
  },
  {
    topic: "Learning to play",
    keywords: ["learn"],
    synonyms: ["can i learn", "get started", "where to learn", "join", "amok perdana", "noralam"],
    related: ["Preservation"],
    answer: "The best way to learn is with a community group or a master. In Pasir Mas, the Amok Perdana group led by Noralam Majid brings masters together to teach young people to play and make the drum. Master craftsman Mat Yaacob has trained interested locals in his workshop, including through Kraftangan Malaysia training schemes. Because the rebana ubi is played in pairs and in ensembles, expect to learn as part of a group.",
    source: "PUSAKA. (n.d.). Rebana ubi (Kelantan). Retrieved October 29, 2026, from https://www.pusaka.org/communities-rebana-ubi | Kraftangan Malaysia. (n.d.-b). Encik Mat Yaacob bin Awang Besar: Adiguru Kraf Rebana Ubi. Retrieved October 29, 2026, from https://kraftangan.gov.my/en/info/master-craftsmen/encik-mat-yaacob-bin-awang-besar"
  }
];

/* ---------------------------------------------------------------------
 * 2b. SECTIONS — the five areas shown in the opening menu, so users see
 *     5 short lines instead of 18 topics. Each area is one cluster of the
 *     Chapter 2 semantic network. Typing an area name (or an alias) lists
 *     its topics. Every topic must belong to exactly one area; bot.js
 *     warns in the console if one is missing.
 * ------------------------------------------------------------------- */
const SECTIONS = [
  {
    name: "The basics",
    aliases: ["basics", "basic", "the basics", "basic info", "basic information"],
    description: "what it is, its name, history and home",
    topics: ["Overview", "Name and meaning", "History", "Region"],
    example: "What is the rebana ubi?"
  },
  {
    name: "The drum's body",
    aliases: ["the drum's body", "drum body", "drums body", "body", "anatomy", "structure"],
    description: "its parts, materials, size and decoration",
    topics: ["Parts", "Materials", "Size and weight", "Decoration"],
    example: "What is it made of?"
  },
  {
    name: "The craft",
    aliases: ["the craft", "craft", "craftsmanship", "making"],
    description: "how it is made and who makes it",
    topics: ["Making the drum", "Craftsmen"],
    example: "Who makes the rebana ubi?"
  },
  {
    name: "Sound and play",
    aliases: ["sound and play", "sound play", "sound", "music", "playing"],
    description: "tuning, how it's played, rhythms and learning",
    topics: ["Tuning and sound", "Playing technique", "Rhythms", "Learning to play"],
    example: "How is it played?"
  },
  {
    name: "Culture and heritage",
    aliases: ["culture and heritage", "culture heritage", "culture", "heritage"],
    description: "festivals, meaning, preservation and where to see one",
    topics: ["Performances and festivals", "Cultural significance", "Preservation", "Museums and collections"],
    example: "Why is it important?"
  }
];

/* ---------------------------------------------------------------------
 * 3. SOURCES — from "Source Links.txt". Rubi lists these when the user
 * asks for sources or references. `apa` is shown before the URL.
 * ------------------------------------------------------------------- */
const SOURCES = [
  { id: 1, apa: "Kraftangan Malaysia. (n.d.-b). Encik Mat Yaacob bin Awang Besar: Adiguru Kraf Rebana Ubi.", url: "https://kraftangan.gov.my/en/info/master-craftsmen/encik-mat-yaacob-bin-awang-besar" },
  { id: 2, apa: "Kraftangan Malaysia. (n.d.-a). Allahyarham Tuan Haji Mahmood bin Abdul Latif: Adiguru Kraf Rebana Ubi.", url: "https://kraftangan.gov.my/en/info/master-craftsmen/allahyarham-tuan-haji-mahmood-bin-abdul-latif" },
  { id: 3, apa: "Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection.", url: "https://discol.umk.edu.my/id/eprint/14252/" },
  { id: 4, apa: "Siti Hajar Abdul Halim. (2024). Persepsi masyarakat di Kampung Gelang Mas, Pasir Mas, Kelantan terhadap alat muzik rebana ubi [Undergraduate final year project report, Universiti Malaysia Kelantan]. UMK Digital Special Collection. (full-text PDF)", url: "https://discol.umk.edu.my/id/eprint/14252/1/Siti%20Hajar%20Binti%20Abdul%20Halim.pdf" },
  { id: 5, apa: "PLACEHOLDER (Jurnal Arkeologi Malaysia article 232: the site returned a server error on 29 October 2026, so it has not been read or used)", url: "https://www.arkeologimalaysia.org.my/jurnalarkeologi/index.php/jurnalarkeologi/article/view/232/0" },
  { id: 6, apa: "Jabatan Kebudayaan dan Kesenian Negara. (n.d.). JKKN Kelantan.", url: "https://portal.jkkn.gov.my/index.php/ms/jkkn-kelantan" },
  { id: 7, apa: "Jabatan Kebudayaan dan Kesenian Negara. (2024, August 3). Festival Kesenian Rakyat Kelate 2024 (FKRK) di Pantai Irama, Bachok rancakkan Tahun Melawat Kelantan 2024 [Press release No. 15/2024].", url: "https://portal.jkkn.gov.my/images/berita_media/kenyataan-media/malay/2024/SIARAN_MEDIA_BIL_15_2024_-_FESTIVAL_KESENIAN_RAKYAT_KELATE.pdf" },
  { id: 8, apa: "PUSAKA. (n.d.). Rebana ubi (Kelantan).", url: "https://www.pusaka.org/communities-rebana-ubi" },
  { id: 9, apa: "Dewan Bahasa dan Pustaka. (n.d.). Ubi. In Pusat Rujukan Persuratan Melayu.", url: "https://prpm.dbp.gov.my/Cari1?d=371752&keyword=Ubi" },
  { id: 10, apa: "Kraftangan Malaysia. (n.d.-c). Koleksi kraf. Muzium Kraf.", url: "https://mycraftmuseum.com/koleksi-kraf/" },
  { id: 11, apa: "Akhi Sahrul. (n.d.). The uniqueness of rebana ubi Kelantan. Qiadah: Majalah Korporat PMBK, (17), 58.", url: "https://www.pmbk.gov.my/majalah_qiadah/online_read/qiadah_17/files/basic-html/page58.html" },
  { id: 12, apa: "Akok Channel. (2021, December 28). Takkan hilang kesenian Kelantan | Kg Kemunchup, Machang | Kelantan | Rebana ubi, kertuk, dikir barat [Video]. YouTube. (drum sounds, CC BY)", url: "https://www.youtube.com/watch?v=8Mlsl6y22gI" }
];
