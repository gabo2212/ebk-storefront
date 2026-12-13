import { slides } from "./slides";

/** Index pour les redirections /carte, /diagramme, … vers `/presentation?slide=`. */
export const livrableSlideIndex = {
  cover: 0,
  /** Ancienne diapo agenda supprimée — on envoie vers la carte. */
  agenda: 1,
  carte: 1,
  diagramme: 2,
  parcours: 3,
  contrats: 4,
  module: 5,
  vitrine: 6,
  tests: 7,
  remplacement: 8,
  presentation: 9,
  close: 9,
} as const;

export const slideCount = slides.length;