export interface EnchereSeed { slug: string; offreDepart: number; nbOffres: number; dureeMinutes: number }
export const ENCHERES: EnchereSeed[] = [
  { slug: "mbappe-velocity", offreDepart: 12400, nbOffres: 28, dureeMinutes: 252 },
  { slug: "vini-elite", offreDepart: 6100, nbOffres: 17, dureeMinutes: 114 },
  { slug: "bellingham-midfielder", offreDepart: 7200, nbOffres: 21, dureeMinutes: 45 },
  { slug: "yamal-rookie", offreDepart: 3100, nbOffres: 34, dureeMinutes: 720 },
  { slug: "musiala-rare", offreDepart: 2400, nbOffres: 9, dureeMinutes: 3 },
];
export const PAS_MINIMUM = 50;
