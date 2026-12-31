// Filipino ulam ideas + weekly menu rotation
import { RECIPES } from './recipes';

// Mahabang listahan ng mga kilalang Filipino ulam (para sa AI at reference)
export const FILIPINO_ULAM = [
  'Adobong Manok',
  'Adobong Baboy',
  'Sinigang na Baboy',
  'Sinigang na Bangus',
  'Tinolang Manok',
  'Nilagang Baka',
  'Beef Caldereta',
  'Kare-Kare',
  'Pork Menudo',
  'Chicken Afritada',
  'Beef Mechado',
  'Bistek Tagalog',
  'Ginisang Monggo',
  'Pinakbet',
  'Tortang Talong',
  'Picadillo na Giniling',
  'Fried Chicken',
  'Sweet and Sour Fish',
  'Lumpiang Shanghai',
  'Pancit Guisado',
  'Bicol Express',
  'Ginataang Kalabasa with Sitaw',
  'Inihaw na Liempo',
  'Escabeche',
  'Sarciadong Isda',
  'Sinampalukang Manok',
  'Bulalo',
  'Ginisang Upo with Hipon',
  'Chicken Sopas',
  'Arroz Caldo',
];

// Mga ulam na may buong recipe sa loob ng app (offline-ready)
const RECIPE_DISHES = RECIPES.map((r) => r.name);

// Ulam pick for today — nag-iiba araw-araw; laging may kasamang recipe
export const getUlamForToday = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  return RECIPE_DISHES[dayOfYear % RECIPE_DISHES.length];
};

// Random pick, iniiwasan ang mga nakita na
export const getRandomUlam = (exclude = []) => {
  const pool = RECIPE_DISHES.filter((d) => !exclude.includes(d));
  const list = pool.length > 0 ? pool : RECIPE_DISHES;
  return list[Math.floor(Math.random() * list.length)];
};

const DAY_NAMES = ['Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado', 'Linggo'];

// Buong linggong menu — 7 magkakaibang ulam na may recipe; nag-iiba kada linggo
export const buildWeeklyMenu = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const weekNumber = Math.floor((now - start) / (7 * 86400000));
  const offset = (weekNumber * 7) % RECIPE_DISHES.length;
  const rotated = [
    ...RECIPE_DISHES.slice(offset),
    ...RECIPE_DISHES.slice(0, offset),
  ];
  return DAY_NAMES.map((day, i) => ({ day, dish: rotated[i] }));
};
