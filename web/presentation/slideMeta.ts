import { slides } from "./slides";

/** Index pour les redirections /carte, /diagramme, … vers `/presentation?slide=`. */
export const livrableSlideIndex = {
  cover: 0,
  carte: 2,
  diagramme: 3,
  parcours: 8,
  contrats: 12,
  module: 11,
  tests: 14,
  remplacement: 13,
  presentation: 15,
} as const;

export const slideCount = slides.length;
