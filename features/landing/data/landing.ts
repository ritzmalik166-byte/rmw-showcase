// The projects and films are RMW's own. All other copy and contact details still come
// from the Figma reference (screenshots of 4design.co.in). Replace them before publishing.

export const brand = {
  name: "4:DESIGN",
  role: "Consultants",
  location: "New Delhi, India",
  year: 2026,
};

const phone = "+91 981 122 5522";
const email = "info@4design.co.in";
const address = "B-10, Chirag Enclave, Greater Kailash 1, New Delhi 110048";

export const contact = {
  address,
  phoneHref: `tel:${phone.replaceAll(" ", "")}`,
  mailHref: `mailto:${email}`,
  // The design does not show the account name, so this opens Instagram's home page.
  instagramHref: "https://www.instagram.com/",
  whatsappHref: `https://wa.me/${phone.replace(/\D/g, "")}`,
  mapHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
};

export const contactLinks = [
  { label: phone, note: "Call", href: contact.phoneHref, tight: true },
  { label: email, note: "Mail", href: contact.mailHref },
  { label: "Instagram", note: "Follow", href: contact.instagramHref },
  { label: "Find us", note: "Location", href: contact.mapHref },
];

export const navigation = [
  { label: "Work", href: "/#work" },
  { label: "What we do", href: "/#services" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

const BLOB = "https://contenaissance.blob.core.windows.net/ct-assets";
const SITE = "https://www.contenaissance.com/videos";
const CREATIVES = "/portfolio-creatives";

type MediaBase = { caption: string; alt: string; width: number; height: number };
export type ImageMedia = MediaBase & { type: "image"; src: string };
export type VideoMedia = MediaBase & {
  type: "video";
  src: string;
  poster: string;
  /** The file is stored on its side, so turn it 90 degrees anticlockwise. */
  rotate?: boolean;
};
export type Project = ImageMedia | VideoMedia;

const image = (file: string, width: number, height: number, caption: string, alt: string): Project => ({
  type: "image", src: `${CREATIVES}/${file}.avif`, width, height, caption, alt,
});

const film = (src: string, poster: string, caption: string, alt: string): VideoMedia => ({
  type: "video", src, poster: `${CREATIVES}/posters/${poster}.webp`, width: 1280, height: 720, caption, alt,
});

const reel = (src: string, poster: string, caption: string, alt: string): VideoMedia => ({
  ...film(src, poster, caption, alt), width: 720, height: 1280,
});

export const showreel = film(`${SITE}/next-gen-stories.mp4`, "next-gen-stories", "Ritz Media World - Next-gen stories", "Ritz Media World film of people in colourful Rajasthani dress at sunset");

/**
 * One inner array per desktop row. Items in a row share one height, and their
 * widths follow their proportions, so nothing is cropped. Use each file once.
 */
export const projectRows: Project[][] = [
  [
    film(`${BLOB}/Mzha%20Nhi%20Aaya-02.1.mp4`, "mzha-nhi-aaya", "Mzha Nhi Aaya - Brand film", "Armoured king on a golden throne in front of his army"),
    reel(`${SITE}/commercial.mp4`, "commercial", "Risland Sky Mansion - Commercial", "Man in royal dress presenting the Sky Mansion towers"),
    reel(`${SITE}/documentary-films.mp4`, "documentary-films", "Real estate film", "Residential towers seen from the ground and the air"),
  ],
  [
    image("gulshan-empire-hoarding", 1229, 817, "Gulshan Empire - Outdoor", "Night hoarding reading: every game of chess has just one king"),
    film(`${SITE}/3d-website-experience.mp4`, "3d-website-experience", "Gulshan - One King campaign film", "White chess knight on a dark board"),
  ],
  [
    reel(`${BLOB}/auto.mp4`, "auto", "AI film - Golf", "Man in a white suit holding a golf club on a green"),
    film(`${BLOB}/07.mp4`, "07", "AI walkthrough for developers", "Furnished apartment interiors"),
    reel(`${BLOB}/01.mp4`, "01", "AI visualisation film", "Woman in a navy off-shoulder dress"),
  ],
  [
    image("rmw-bhai-poster", 1229, 1738, "RMW - Bhai poster", "Hindi type poster with a cartoon boss asking about a report"),
    image("rmw-bhasad-poster", 1229, 1846, "RMW - Bhasad poster", "Pink Hindi type poster about focusing on the deadline"),
    image("rmw-taurus-poster", 1229, 1846, "RMW - Taurus poster", "Red bull illustration on an orange poster"),
    image("rmw-social-grid", 1026, 1280, "RMW - Social media series", "Grid of colourful Ritz Media World social posts"),
  ],
  [
    film(`${SITE}/ai-visual-showcase.mp4`, "ai-visual-showcase", "AI visual showcase", "Edelstein Empire township entrance at dusk"),
    reel(`${BLOB}/12.mp4`, "12", "AI film - Krishna", "Krishna playing the flute in deep blue light"),
    reel(`${BLOB}/10.mp4`, "10", "AI film - Mythology", "Woman in gold jewellery holding fire in her hands"),
  ],
  [
    image("highway-greens-hoarding", 1229, 817, "Highway Greens - Outdoor", "Hoarding with a sculpted leaf logo and a hanging bird nest"),
    image("highway-greens-nature", 1229, 817, "Highway Greens - A Rare Shade of Nature", "Green hoarding showing a child on a parent's shoulders"),
  ],
  [
    reel(`${BLOB}/13.mp4`, "13", "Festive animation - Diwali snacks", "Animated snack character dancing among diyas"),
    film(`${SITE}/webgl-interface.mp4`, "webgl-interface", "North Wind - Brand film", "Woman resting beside the water"),
    reel(`${BLOB}/14.mp4`, "14", "Festive animation - Karwa Chauth", "Animated astronauts in embroidered space suits"),
  ],
  [
    image("anantram-brochure-cover", 1229, 1229, "Anantram - Brochure cover", "Red Anantram brochure cover, opened flat"),
    image("anantram-brochure-spread", 1229, 1229, "Anantram - Brochure spread", "Anantram brochure open at a portrait of a couple"),
    image("civitech-santoni-brochure", 1229, 1229, "Civitech Santoni - Brochure", "Green and gold Santoni brochure set"),
    image("cat-brand-identity", 1080, 1023, "Brand identity", "Hand sketching a metallic R monogram on paper"),
  ],
  [
    { ...film(`${BLOB}/15.mp4`, "15", "AI film - Creatures of the deep", "Giant turtle carrying a mountain through the sea"), rotate: true },
    reel(`${BLOB}/09.mp4`, "09", "AI film - Shiva", "Shiva smiling in blue light"),
    reel(`${BLOB}/03.mp4`, "03", "AI camera angle study", "Five camera angles of a woman in sunglasses"),
  ],
  [
    image("fabluxe-be-the-one", 1229, 975, "Fab Luxe - Be The One", "Man in a red suit behind the words Be The One"),
    image("eternia-print-ad", 1026, 1280, "Eternia - Print ad", "Eternia towers revealed by a paint brush stroke"),
    image("mansha-instagram-grid", 1026, 1280, "Mansha - Instagram grid", "Mansha logo built from earth across an Instagram grid"),
  ],
  [
    image("onyx-food-court-hoarding", 1229, 817, "Onyx - Food court outdoor", "Onyx food court hoarding against a blue sky"),
    film(`${BLOB}/04.mp4`, "04", "AI film - Ramayana", "Woman in an orange sari sitting beneath a banyan tree"),
  ],
  [
    image("presidential-box", 640, 553, "Presidential - Gift box", "Gold photo frame in a red presentation box"),
    image("presidential-frame", 640, 553, "Presidential - Photo frame", "Gold P-shaped photo frame on marble"),
    image("surahi-packaging", 1026, 1280, "Surahi - Packaging", "Surahi bottle beside a cut-glass tumbler"),
    image("eon1-throne", 1026, 1280, "EON1 - Key visual", "Towers seated on a red and gold throne"),
  ],
  [
    film(`${BLOB}/08.MP4`, "08", "AI film - Spotlight", "Performer in a hat standing under a spotlight"),
    image("logo-1", 256, 319, "Numax Civil Lines - Logo", "Numax Civil Lines sign on a grey wall"),
    image("logo-2", 256, 319, "Kinza Estate - Logo", "Kinza Estate sign on a grey wall"),
    film(`${SITE}/motion-website-reel.mp4`, "motion-website-reel", "RMW - Services reel", "Folk musician and a cartoon character in the desert"),
  ],
];

// The animated page shows the same work, regrouped by format. Every item lands in one group.
const allWork = projectRows.flat();
const ratio = (item: Project) => item.width / item.height;
const tableFiles = ["anantram-brochure-cover", "anantram-brochure-spread", "civitech-santoni-brochure", "cat-brand-identity", "presidential-box", "presidential-frame", "logo-1", "logo-2"];
const onTable = (item: Project) => tableFiles.some((file) => item.src.endsWith(`/${file}.avif`));
const isVideo = (item: Project): item is VideoMedia => item.type === "video";
const isImage = (item: Project): item is ImageMedia => item.type === "image";

export const films = allWork.filter(isVideo).filter((item) => ratio(item) > 1);
export const reels = allWork.filter(isVideo).filter((item) => ratio(item) < 1);
export const hoardings = allWork.filter(isImage).filter((item) => ratio(item) > 1.4);
export const tableWork = allWork.filter(isImage).filter(onTable);
export const posters = allWork.filter(isImage).filter((item) => ratio(item) <= 1.4 && !onTable(item));

export const services = [
  { title: "Branding", detail: "Brand strategy and positioning, brand naming, logo and brand identity design, packaging design and brand guidelines." },
  { title: "Digital", detail: "Social media management, content, Google Ads and social advertising, and performance marketing with lead generation." },
  { title: "Production", detail: "Brand films and photography, motion graphics, 3D renders and visual effects." },
  { title: "Space", detail: "Office, retail and hospitality space branding, with signage design and wayfinding." },
  { title: "AI", detail: "AI films and visual storytelling, AI photography and image creation, AI campaign development, content at scale and AI-powered marketing." },
];

export const industries = [
  { title: "HoReCa", detail: "Brand strategy and identity, menus, packaging, spatial branding and marketing for hotels, restaurants, bars and cafés, creating distinctive experiences across every touchpoint." },
  { title: "Food and Beverage", detail: "Brand positioning, naming, visual identity and packaging for food and beverage brands, building distinctive brand worlds that capture attention, communicate value and stand out in a competitive market." },
  { title: "Consumer Brands", detail: "Brand strategy, naming, identity, packaging and integrated marketing for consumer brands, building distinctive identities that connect with audiences, stand out in competitive markets and drive recognition." },
  { title: "Corporates", detail: "Corporate brand strategy, identity systems, brand communication and marketing campaigns that articulate an organisation’s vision, establish credibility and strengthen its market presence." },
  { title: "Architects", detail: "Brand identity, portfolios, websites, project presentations and architectural visualisation that communicate a practice’s philosophy, showcase its work and strengthen its professional presence." },
];

export const numbers = [
  { value: "175+", label: "Projects" },
  { value: "20+", label: "Years of building brands" },
  { value: "12+", label: "Awards and Honours", detail: "Recognised by Creativity International Awards, World Brand Design Society, Asia-Pacific Design, Dieline and Packaging of the World." },
];
