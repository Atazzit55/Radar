/** Libellés courts des sections NAF (A à U), comme dans le filtre de la maquette. */
export const NAF_SECTIONS: Record<string, string> = {
  A: "Agriculture, sylviculture et pêche",
  B: "Industries extractives",
  C: "Industrie manufacturière",
  D: "Électricité, gaz, vapeur",
  E: "Eau, assainissement, déchets",
  F: "Construction",
  G: "Commerce, réparation d'automobiles",
  H: "Transports et entreposage",
  I: "Hébergement et restauration",
  J: "Information et communication",
  K: "Activités financières et d'assurance",
  L: "Activités immobilières",
  M: "Activités spécialisées, scientifiques",
  N: "Services administratifs et de soutien",
  O: "Administration publique",
  P: "Enseignement",
  Q: "Santé humaine et action sociale",
  R: "Arts, spectacles et loisirs",
  S: "Autres activités de services",
  T: "Activités des ménages",
  U: "Activités extra-territoriales",
};

/** Tranches d'effectif salarié de l'Insee, telles que l'API les renvoie. */
const HEADCOUNT_LABELS: Record<string, string> = {
  NN: "Non employeuse",
  "00": "0 salarié",
  "01": "1 ou 2 sal.",
  "02": "3 à 5 sal.",
  "03": "6 à 9 sal.",
  "11": "10 à 19 sal.",
  "12": "20 à 49 sal.",
  "21": "50 à 99 sal.",
  "22": "100 à 199 sal.",
  "31": "200 à 249 sal.",
  "32": "250 à 499 sal.",
  "41": "500 à 999 sal.",
  "42": "1 000 à 1 999 sal.",
  "51": "2 000 à 4 999 sal.",
  "52": "5 000 à 9 999 sal.",
  "53": "10 000 sal. et plus",
};

export const isSiren = (value: string) => /^\d{9}$/.test(value);

/** « 914820315 » devient « 914 820 315 ». */
export const formatSiren = (siren: string) => siren.replace(/(\d{3})(?=\d)/g, "$1 ");

export const headcountLabel = (code: string | null) => (code ? (HEADCOUNT_LABELS[code] ?? code) : "Non renseignée");

export const sectionLabel = (section: string | null) =>
  section ? `${section} · ${NAF_SECTIONS[section] ?? "Section inconnue"}` : "Non renseignée";

const dayFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const dateTimeFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

/** Date sans heure (colonne @db.Date) : lue en UTC pour ne pas glisser d'un jour. */
export const formatDay = (date: Date | null) => (date ? dayFormat.format(date) : "Non renseignée");

/** Horodatage d'une note, à l'heure de Paris. */
export const formatDateTime = (date: Date) => dateTimeFormat.format(date);
