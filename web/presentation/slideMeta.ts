import { slides } from "./slides";

/** Index pour les redirections /carte, /diagramme, … vers `/presentation?slide=`. */
export const livrableSlideIndex = {
  cover: 0,
  carte: 1,
  diagramme: 2,
  parcours: 5,
  contrats: 7,
  module: 7,
  remplacement: 8,
  tests: 9,
  presentation: 10,
} as const;

export const slideCount = slides.length;
