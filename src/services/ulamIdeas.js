// Ulam ideas + weekly menu rotation — kumukuha sa malaking carenderia database
import { DISH_DATABASE, HEALTHY_POOL } from './dishDatabase';

const ALL_DISH_NAMES = DISH_DATABASE.map((d) => d[0]);

const getDayOfYear = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
};

// Ulam pick for today — nag-iiba araw-araw
export const getUlamForToday = () => {
  const dayOfYear = getDayOfYear();
  return ALL_DISH_NAMES[dayOfYear % ALL_DISH_NAMES.length];
};

// Random carenderia pick, iniiwasan ang mga nakita na
export const getRandomUlam = (exclude = []) => {
  const pool = ALL_DISH_NAMES.filter((d) => !exclude.includes(d));
  const list = pool.length > 0 ? pool : ALL_DISH_NAMES;
  return list[Math.floor(Math.random() * list.length)];
};

// Healthy / pang-papayat pick for today
export const getHealthyForToday = () => {
  const dayOfYear = getDayOfYear();
  return HEALTHY_POOL[dayOfYear % HEALTHY_POOL.length];
};

// Random healthy pick
export const getRandomHealthy = (exclude = []) => {
  const pool = HEALTHY_POOL.filter((d) => !exclude.includes(d));
  const list = pool.length > 0 ? pool : HEALTHY_POOL;
  return list[Math.floor(Math.random() * list.length)];
};

const DAY_NAMES = ['Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado', 'Linggo'];

// Buong linggong menu — 7 magkakaibang ulam; nag-iiba kada linggo
export const buildWeeklyMenu = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const weekNumber = Math.floor((now - start) / (7 * 86400000));
  const offset = (weekNumber * 7) % ALL_DISH_NAMES.length;
  const rotated = [
    ...ALL_DISH_NAMES.slice(offset),
    ...ALL_DISH_NAMES.slice(0, offset),
  ];
  return DAY_NAMES.map((day, i) => ({ day, dish: rotated[i] }));
};
