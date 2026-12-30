// Placeholder content: replace with real RMW projects, copy and contact details.

export type ArtVariant = "orbit" | "steps" | "bloom" | "signal" | "arches" | "cut";

export type Project = {
  title: string;
  summary: string;
  discipline: string;
  /** Shown until `media` is set. */
  art: ArtVariant;
  /** Direct link to your own image or video. */
  media?: { type: "image" | "video"; url: string; alt: string };
};

export const projects: Project[] = [
  { title: "Project one", summary: "A one-line result or idea goes here.", discipline: "Brand identity", art: "orbit" },
  { title: "Project two", summary: "A one-line result or idea goes here.", discipline: "Campaign", art: "steps" },
  { title: "Project three", summary: "A one-line result or idea goes here.", discipline: "Film", art: "bloom" },
  { title: "Project four", summary: "A one-line result or idea goes here.", discipline: "Digital", art: "signal" },
  { title: "Project five", summary: "A one-line result or idea goes here.", discipline: "Real estate launch", art: "arches" },
  { title: "Project six", summary: "A one-line result or idea goes here.", discipline: "Print and outdoor", art: "cut" },
];

export const services = [
  { title: "Brand", detail: "Naming, identity systems and the guidelines that keep them consistent." },
  { title: "Campaigns", detail: "One idea carried across print, outdoor, radio, social and search." },
  { title: "Film", detail: "Scripts, shoots and edits, from launch films to short social cuts." },
  { title: "Digital", detail: "Websites, landing pages and the performance media that feeds them." },
];

export const steps = [
  { title: "Listen", detail: "We start with the business problem and the people it affects." },
  { title: "Shape", detail: "We agree on one idea before anyone opens a design file." },
  { title: "Make", detail: "Design, film and code happen side by side, so nothing drifts." },
  { title: "Measure", detail: "We watch what the work does in market, then improve it." },
];

/** Dummy names. Replace with real client names or logos. */
export const clients = ["Client one", "Client two", "Client three", "Client four", "Client five", "Client six"];

/** Dummy figures. Replace with numbers you can stand behind. */
export const stats = [
  { value: "00", label: "Projects delivered" },
  { value: "00", label: "Years in practice" },
  { value: "00", label: "Industries served" },
];

/** Dummy quote. Replace with a real, approved testimonial. */
export const testimonial = {
  quote: "A short client quote goes here, two sentences at most, about what changed after the project.",
  name: "Client name",
  role: "Role, company",
};

export const contact = { email: "hello@example.com" };
