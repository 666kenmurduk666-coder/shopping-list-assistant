// Filipino ulam ideas — offline list + Panlasang Pinoy recipe links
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

// Ulam pick for today — changes every day (same ulam for the whole day)
export const getUlamForToday = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  return FILIPINO_ULAM[dayOfYear % FILIPINO_ULAM.length];
};

// Random pick, avoiding the ones already shown
export const getRandomUlam = (exclude = []) => {
  const pool = FILIPINO_ULAM.filter(d => !exclude.includes(d));
  const list = pool.length > 0 ? pool : FILIPINO_ULAM;
  return list[Math.floor(Math.random() * list.length)];
};

// Panlasang Pinoy recipe search link
export const getRecipeUrl = (dishName) => {
  return `https://panlasangpinoy.com/?s=${encodeURIComponent(dishName)}`;
};