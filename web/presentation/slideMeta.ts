import { slides } from "./slides";

/** Index pour les redirections /carte, /diagramme, … vers `/presentation?slide=`. */
export const livrableSlideIndex = {
  cover: 0,
  stack: 2,
  carte: 3,
  diagramme: 4,
  parcours: 7,
  contrats: 9,
  module: 9,
  remplacement: 10,
  recherche: 11,
  /** Redirige vers la démo en direct (qui exécute `npm test`). */
  tests: 12,
  presentation: 12,
} as const;

export const slideCount = slides.length;
