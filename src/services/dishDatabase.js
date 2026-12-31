// ============================================================================
// CARENDERIA DISH DATABASE — 70+ karaniwang ulam na madalas itinda sa carenderia
// Compact tuple: [pangalan, emoji, paraan ng luto, [mga sangkap]]
// Ang mga sangkap ay pwedeng gawing shopping list nang isang tap.
// ============================================================================

export const METHOD_GUIDES = {
  adobo: {
    time: '40 min', level: 'Madali',
    steps: [
      'Igisa ang bawang at sibuyas sa kaunting mantika hanggang mabango.',
      'Ilagay ang karne o manok at lutuin hanggang mag-brown ang ibabaw.',
      'Ibuhos ang toyo at kalahating tasa ng tubig; pakuluan ng 10 minuto.',
      'Ilagay ang suka at dahon ng laurel; huwag haluin ng 3 minuto para hindi maasim nang hilaw.',
      'Takpan at lutuin sa mahinang apoy hanggang lumambot; pagkatapos ay buksan at pakuluan hanggang kumonti ang sabaw.',
    ],
  },
  sinigang: {
    time: '50 min', level: 'Madali',
    steps: [
      'Pakuluan ang karne, buto, o ulo ng isda sa tubig; alisin ang bula na lumalabas sa ibabaw.',
      'Ilagay ang sibuyas at kamatis; lutuin ng 5 minuto.',
      'Ilagay ang matitigas na gulay (labanos, gabi, o mais) at lutuin ng 5 minuto.',
      'Ilagay ang malalambot na gulay (sitaw, okra, kangkong, o mustasa) sa huling 2 minuto.',
      'Tunawin ang sinigang mix o sampalok; timplahan ng patis o asin ayon sa panlasa.',
    ],
  },
  nilaga: {
    time: '1 oras', level: 'Madali',
    steps: [
      'Pakuluan ang karne sa tubig na may sibuyas at buong paminta; hinaan ang apoy at lutuin hanggang lumambot.',
      'Ilagay ang patatas, saba, o karot; lutuin ng 5 minuto.',
      'Ilagay ang repolyo o pechay bago patayin ang apoy.',
      'Timplahan ng asin o patis; ihain kasama ng kanin at sawsawan.',
    ],
  },
  ginisa: {
    time: '30 min', level: 'Madali',
    steps: [
      'Igisa ang bawang, sibuyas, at kamatis sa mantika hanggang lumambot.',
      'Ilagay ang karne, giniling, hipon, o tokwa (kung mayroon) at lutuin nang maigi.',
      'Ilagay ang pangunahing gulay at kaunting tubig; takpan at lutuin hanggang lumambot pero medyo malutong pa.',
      'Timplahan ng asin, patis, o paminta; ihain nang mainit.',
    ],
  },
  prito: {
    time: '25 min', level: 'Madali',
    steps: [
      'Timplahan ang pangunahing sangkap ng asin at paminta (o ibabad sa simpleng marinade).',
      'Painitin nang maigi ang mantika sa kawali.',
      'Prituhin ang pagkain hanggang maging golden brown at maluto ang loob.',
      'Patuyuin sa paper towel at ihain na may sawsawan (suka, toyo, o ketchup).',
    ],
  },
  ihaw: {
    time: '45 min', level: 'Madali',
    steps: [
      'I-marinate ang karne o manok ng toyo, calamansi, bawang, asin, at paminta ng hindi bababa sa 30 minuto.',
      'Painitin ang ihawan o grill pan.',
      'Ihawin ang karne at paminsan-minsang pahiran ng marinade hanggang maluto at magkaroon ng magandang char.',
      'Ihain na may suka-toyo sawsawan, kanin, at atsara.',
    ],
  },
  ginataan: {
    time: '40 min', level: 'Madali',
    steps: [
      'Igisa ang bawang, sibuyas, at luya (kung kailangan) sa mantika.',
      'Ilagay ang karne, hipon, o gulay at bahagyang lutuin.',
      'Ibuhos ang coconut milk (gata) at kaunting tubig; pakuluan nang dahan-dahan at huwag masyadong haluin para hindi mag-curdle.',
      'Ilagay ang mga gulay o sili at lutuin hanggang lumambot.',
      'Timplahan ng asin, patis, o shrimp paste ayon sa recipe.',
    ],
  },
  torta: {
    time: '15 min', level: 'Madali',
    steps: [
      'Paghaluin sa bowl ang itlog, sibuyas, asin, paminta, at ang pangunahing sangkap (talong, giniling, o dulong).',
      'Painitin ang mantika sa kawali sa katamtamang apoy.',
      'Ibuhos ang mixture at hubugin na parang omelet.',
      'I-flip kapag golden na ang ilalim at iprito ang kabilang panig; ihain nang mainit.',
    ],
  },
  paksiw: {
    time: '30 min', level: 'Madali',
    steps: [
      'Pagsamahin sa kawali ang isda o pata, suka, bawang, luya, sibuyas, at buong paminta.',
      'Pakuluan nang hindi hinahalo ng 3-5 minuto para maluto ang hilaw na suka.',
      'Magdagdag ng tubig, asin o patis, at kaunting asukal kung gusto.',
      'Takpan at lutuin hanggang maluto ang sangkap; pwedeng magdagdag ng banana blossom.',
    ],
  },
  pancit: {
    time: '35 min', level: 'Madali',
    steps: [
      'Ibabad ang noodles sa tubig ayon sa tagubilin ng package; huwag sobrahan ng lambot.',
      'Igisa ang bawang, sibuyas, karne, at hipon sa mantika.',
      'Ilagay ang matitigas na gulay at kaunting sabaw o tubig na may toyo; pakuluan.',
      'Ilagay ang noodles at malalambot na gulay; haluin hanggang lumambot ang noodles at sumipsip ng sabaw.',
      'Timplahan ng paminta at ihain na may calamansi.',
    ],
  },
  sopas: {
    time: '40 min', level: 'Madali',
    steps: [
      'Igisa ang bawang, sibuyas, at luya sa kaunting mantika.',
      'Ilagay ang karne at lutuin; ibuhos ang sabaw o tubig at pakuluan.',
      'Ilagay ang noodles o macaroni at lutuin ayon sa package.',
      'Magdagdag ng gatas (para sa creamy sopas), gulay, at hiniwang itlog; timplahan ng asin at paminta.',
    ],
  },
  lugaw: {
    time: '50 min', level: 'Madali',
    steps: [
      'Igisa ang bawang, sibuyas, at luya.',
      'Ilagay ang kanin at haluin ng 2 minuto.',
      'Ibuhos ang maraming tubig o sabaw at lutuin ng 30-40 minuto hanggang lumambot at lumapot ang lugaw; haluin paminsan-minsan.',
      'Timplahan ng asin o patis; ihain na may itlog, tokwa, o laman ng manok.',
    ],
  },
  stew: {
    time: '1 oras', level: 'Katamtaman',
    steps: [
      'Igisa ang bawang, sibuyas, at kamatis sa mantika.',
      'Ilagay ang karne at lutuin hanggang mag-brown.',
      'Ibuhos ang tomato sauce at tubig o broth; maglagay ng laurel; pakuluan at lutuin hanggang lumambot ang karne.',
      'Ilagay ang patatas, karot, at bell pepper; lutuin ng 10 minuto.',
      'Magdagdag ng peas o atay kung kailangan; timplahan ng asin, paminta, at kaunting asukal.',
    ],
  },
  kinilaw: {
    time: '20 min', level: 'Madali',
    steps: [
      'Hiwain ng maliliit na cubes ang sariwang isda (tuna, tanigue, o tangigue).',
      'Hugasan sa suka at sandaling patuyuin.',
      'Haluin sa suka o calamansi juice hanggang maputi at maluto ang isda sa asim.',
      'Ilagay ang hiniwang sibuyas, luya, sili, asin, at paminta; palamigin bago ihain.',
    ],
  },
  sisig: {
    time: '1 oras', level: 'Katamtaman',
    steps: [
      'Pakuluan ang tainga, pisngi, at atay ng baboy hanggang lumambot; pagkatapos ay ihawin o prituhin nang bahagya.',
      'Hiwain ng napakaliit ang karne.',
      'Igisa ang sibuyas at sili; ilagay ang karne at haluin sa mainit na kawali.',
      'Timplahan ng calamansi, toyo, at asin; ihain sa mainit na plato na may hilaw na itlog sa ibabaw kung gusto.',
    ],
  },
  relleno: {
    time: '1 oras', level: 'Katamtaman',
    steps: [
      'Ingatang alisin ang mga buto at laman ng isda nang hindi nasisira ang balat.',
      'Igisa ang laman ng isda, giniling na baboy, sibuyas, bawang, karot, at pasas; palamigin.',
      'Haluin ang pinalamig na palaman sa hilaw na itlog at lagyan sa loob ng isda; i-seal ng toothpick o sinulid.',
      'Iprito o i-bake hanggang golden at maluto; hiwain at ihain.',
    ],
  },
  dinuguan: {
    time: '50 min', level: 'Katamtaman',
    steps: [
      'Igisa ang bawang, sibuyas, at luya.',
      'Ilagay ang hiniwang baboy at lutuin; magdagdag ng suka at kaunting toyo.',
      'Ibuhos ang dugo ng baboy na hinalo sa kaunting tubig, habang patuloy na hinahalo.',
      'Lutuin ng 15-20 minuto hanggang kumapal ang sarsa; timplahan ng asin at sili.',
    ],
  },
  embutido: {
    time: '1 oras', level: 'Katamtaman',
    steps: [
      'Paghaluin ang giniling na baboy, itlog, harina o breadcrumbs, pasas, karot, at asin/paminta.',
      'Ikalat sa aluminum foil; ilagay sa gitna ang hiniwang hotdog at itlog.',
      'I-roll nang mahigpit at i-steam ng 45-60 minuto.',
      'Palamigin bago hiwain; pwedeng prituhin ang mga hiwa bago ihain.',
    ],
  },
  palabok: {
    time: '40 min', level: 'Katamtaman',
    steps: [
      'Ibabad ang rice noodles (bihon/palapok) sa maligamgam na tubig; patuyuin.',
      'Gumawa ng orange sauce: igisa ang bawang at sibuyas, magdagdag ng annatto water, sabaw, at harina o cornstarch para kumapal; timplahan ng patis.',
      'Ilagay ang noodles sa plato at ibuhos ang sauce.',
      'Lagyan ng toppings: tinapa flakes, chicharon, hiniwang itlog, hipon, at spring onion.',
    ],
  },
  steam: {
    time: '25 min', level: 'Madali',
    steps: [
      'Hugasan at ihanda ang isda o manok; lagyan ng kaunting asin at paminta.',
      'Maglagay ng luya, spring onion, at bawang sa ibabaw.',
      'I-steam ng 10-15 minuto (depende sa kapal) hanggang maluto.',
      'Budburan ng kaunting toyo at mainit na mantika o sesame oil; ihain na may calamansi.',
    ],
  },
  salad: {
    time: '15 min', level: 'Madali',
    steps: [
      'Hugasan nang maigi ang mga gulay at patuyuin.',
      'Hiwain ayon sa gusto at pagsama-samahin sa bowl.',
      'Timplahan ng suka o calamansi, kaunting asin, at paminta; pwedeng lagyan ng kaunting bagoong o itlog.',
      'Haluin bago ihain; pinakamasarap na presko at malamig.',
    ],
  },
};

// [pangalan, emoji, paraan, [sangkap]]
export const DISH_DATABASE = [
  // --- Manok at baboy classics ---
  ['Adobong Manok', '🍗', 'adobo', ['Manok (hiniwa)', 'Toyo', 'Suka', 'Bawang', 'Laurel', 'Paminta', 'Mantika']],
  ['Adobong Baboy', '🥓', 'adobo', ['Liempo o kasim ng baboy', 'Toyo', 'Suka', 'Bawang', 'Laurel', 'Paminta', 'Mantika']],
  ['Adobong Pusit', '🦑', 'adobo', ['Pusit', 'Toyo', 'Suka', 'Bawang', 'Sibuyas', 'Paminta']],
  ['Pork Menudo', '🍛', 'stew', ['Baboy (cubes)', 'Atay ng baboy', 'Tomato sauce', 'Patatas', 'Karot', 'Green peas', 'Sibuyas at bawang']],
  ['Chicken Afritada', '🍅', 'stew', ['Manok', 'Tomato sauce', 'Patatas', 'Karot', 'Bell pepper', 'Green peas', 'Sibuyas at bawang']],
  ['Beef Mechado', '🥩', 'stew', ['Beef (cubes)', 'Tomato sauce', 'Patatas', 'Karot', 'Soy sauce', 'Calamansi', 'Laurel']],
  ['Beef Caldereta', '🥘', 'stew', ['Beef brisket', 'Tomato sauce', 'Atay o liver spread', 'Patatas', 'Karot', 'Bell pepper', 'Green peas']],
  ['Kare-Kare', '🥜', 'stew', ['Tuwalya o pata ng baka', 'Peanut butter', 'Toasted rice', 'Talong', 'Sitaw', 'Puso ng saging', 'Bagoong alamang']],
  ['Bistek Tagalog', '🧅', 'ginisa', ['Beef sirloin (hiniwa manipis)', 'Toyo', 'Calamansi', 'Maraming sibuyas', 'Bawang', 'Mantika']],
  ['Bicol Express', '🌶️', 'ginataan', ['Baboy (cubes)', 'Coconut milk', 'Shrimp paste (bagoong)', 'Siling haba', 'Bawang', 'Sibuyas', 'Luya']],
  ['Laing', '🌿', 'ginataan', ['Tuyong dahon ng gabi', 'Coconut milk', 'Shrimp paste o hipon', 'Sili', 'Bawang', 'Sibuyas', 'Luya']],
  ['Humba', '🍖', 'paksiw', ['Pork belly', 'Toyo', 'Suka', 'Brown sugar', 'Black beans (tausi)', 'Banana blossom', 'Bawang']],
  ['Hamonado', '🍍', 'stew', ['Pork chops o liempo', 'Pineapple juice', 'Toyo', 'Asukal', 'Bawang', 'Laurel']],
  ['Paksiw na Pata', '🍖', 'paksiw', ['Pata ng baboy', 'Suka', 'Toyo', 'Bawang', 'Laurel', 'Banana blossom', 'Asukal']],
  ['Paksiw na Isda', '🐟', 'paksiw', ['Isda (galunggong o tilapia)', 'Suka', 'Luya', 'Bawang', 'Sibuyas', 'Ampalaya (optional)']],
  ['Dinuguan', '🩸', 'dinuguan', ['Baboy (liempo/laman-loob)', 'Dugo ng baboy', 'Suka', 'Sili', 'Bawang', 'Sibuyas', 'Luya']],
  ['Sisig', '🥓', 'sisig', ['Pisngi at tainga ng baboy', 'Atay ng manok', 'Calamansi', 'Sibuyas', 'Sili', 'Itlog (optional)']],
  ['Lechon Kawali', '🐷', 'prito', ['Pork belly (buo)', 'Asin', 'Paminta', 'Laurel', 'Tubig (pampakulo)', 'Mantika (pamprito)']],
  ['Crispy Pata', '🍗', 'prito', ['Pata ng baboy', 'Asin', 'Paminta', 'Bawang', 'Laurel', 'Mantika']],
  ['Inihaw na Liempo', '🔥', 'ihaw', ['Pork belly slices', 'Toyo', 'Calamansi', 'Bawang', 'Asin at paminta']],
  ['Inihaw na Manok', '🍗', 'ihaw', ['Manok (hiniwa)', 'Toyo', 'Calamansi', 'Bawang', 'Annatto o mantika', 'Asin at paminta']],
  ['Pork Chop', '🥩', 'prito', ['Pork chops', 'Asin at paminta', 'Harina (optional)', 'Mantika', 'Sawsawan']],
  ['Picadillo na Giniling', '🥘', 'ginisa', ['Giniling na baboy o baka', 'Patatas (cubes)', 'Karot', 'Green peas', 'Kamatis', 'Bawang at sibuyas']],
  ['Embutido', '🍞', 'embutido', ['Giniling na baboy', 'Itlog', 'Hotdog', 'Pasas', 'Karot', 'Breadcrumbs o harina']],
  ['Beef Broccoli', '🥦', 'ginisa', ['Beef slices', 'Broccoli', 'Oyster sauce', 'Bawang', 'Luya', 'Cornstarch']],

  // --- Sabaw at nilaga ---
  ['Nilagang Baka', '🍲', 'nilaga', ['Beef ribs o brisket', 'Mais (corn)', 'Repolyo', 'Pechay', 'Patatas', 'Saba', 'Sibuyas', 'Buong paminta']],
  ['Bulalo', '🦴', 'nilaga', ['Beef shank na may buto at utak', 'Mais', 'Pechay', 'Repolyo', 'Sibuyas', 'Paminta']],
  ['Pochero', '🥘', 'stew', ['Baka o baboy', 'Chorizo', 'Chickpeas', 'Saba', 'Patatas', 'Repolyo', 'Tomato sauce']],
  ['Tinolang Manok', '🍜', 'nilaga', ['Manok', 'Luya', 'Sibuyas', 'Bawang', 'Sayote o papaya', 'Dahon ng sili o malunggay', 'Patis']],
  ['Chicken Curry', '🍛', 'ginataan', ['Manok', 'Coconut milk', 'Curry powder', 'Patatas', 'Karot', 'Bell pepper', 'Sibuyas at bawang']],
  ['Chicken Pastel', '🥧', 'stew', ['Manok (hiniwa)', 'Hotdog', 'Chorizo', 'Mushroom', 'Green peas', 'Evaporated milk o cream', 'Karot']],
  ['Pininyahang Manok', '🍍', 'ginataan', ['Manok', 'Pinya (chunks)', 'Evaporated milk o gata', 'Karot', 'Patatas', 'Bell pepper']],

  // --- Sinigang at isda ---
  ['Sinigang na Baboy', '🍲', 'sinigang', ['Buto-buto ng baboy', 'Sinigang mix o sampalok', 'Labanos', 'Talong', 'Sitaw', 'Kamatis', 'Sibuyas']],
  ['Sinigang na Bangus', '🐟', 'sinigang', ['Bangus (hiniwa)', 'Sinigang mix', 'Talong', 'Sitaw', 'Labanos', 'Kamatis', 'Mustasa']],
  ['Sinigang na Hipon', '🦐', 'sinigang', ['Hipon', 'Sinigang mix', 'Labanos', 'Kangkong', 'Sitaw', 'Kamatis', 'Sibuyas']],
  ['Pritong Tilapia', '🐟', 'prito', ['Tilapia', 'Asin', 'Paminta', 'Mantika', 'Suka o toyo (sawsawan)']],
  ['Pritong Galunggong', '🐟', 'prito', ['Galunggong', 'Asin', 'Mantika', 'Suka na may sili']],
  ['Daing na Bangus', '🐟', 'prito', ['Bangus (butterflied)', 'Suka', 'Bawang', 'Paminta', 'Asin']],
  ['Rellenong Bangus', '🐟', 'relleno', ['Bangus', 'Giniling na baboy', 'Itlog', 'Karot', 'Pasas', 'Sibuyas at bawang']],
  ['Escabeche', '🐟', 'escabeche' in METHOD_GUIDES ? 'escabeche' : 'ginisa', ['Pritong isda (tilapia o maya-maya)', 'Karot (julienne)', 'Bell pepper', 'Sibuyas', 'Pinya (optional)', 'Suka at asukal (sweet-sour sauce)']],
  ['Ginataang Tilapia', '🥥', 'ginataan', ['Tilapia', 'Coconut milk', 'Pechay o mustasa', 'Luya', 'Sili', 'Bawang']],
  ['Ginataang Hipon', '🦐', 'ginataan', ['Hipon', 'Coconut milk', 'Kalabasa o sitaw', 'Bawang', 'Sibuyas', 'Sili']],
  ['Ginataang Langka', '🍈', 'ginataan', ['Unripe langka (jackfruit)', 'Coconut milk', 'Dulong o dried fish', 'Bawang', 'Sibuyas', 'Shrimp paste']],
  ['Ginataang Sitaw at Kalabasa', '🎃', 'ginataan', ['Kalabasa', 'Sitaw', 'Coconut milk', 'Hipon o baboy (optional)', 'Bawang', 'Sibuyas']],
  ['Kinilaw na Isda', '🐟', 'kinilaw', ['Sariwang tuna o tanigue', 'Suka o calamansi', 'Sibuyas', 'Luya', 'Sili', 'Asin at paminta']],
  ['Garlic Butter Shrimp', '🦐', 'ginisa', ['Hipon (may balat o binalatan)', 'Butter', 'Maraming bawang', 'Calamansi o lemon', 'Parsley (optional)']],
  ['Ukoy', '🦐', 'torta', ['Hipon (maliit)', 'Togue o kalabasa (ginayat)', 'Itlog', 'Harina', 'Bawang', 'Asin at paminta']],

  // --- Mga gulay ---
  ['Ginisang Monggo', '🌱', 'ginisa', ['Munggo beans', 'Baboy o tinapa', 'Malunggay o spinach', 'Kamatis', 'Sibuyas at bawang', 'Patis']],
  ['Ginisang Upo', '🥒', 'ginisa', ['Upo (bottle gourd)', 'Giniling na baboy o hipon', 'Bawang', 'Sibuyas', 'Kamatis', 'Patis']],
  ['Ginisang Ampalaya', '🥬', 'ginisa', ['Ampalaya (hiniwa at binabad sa asin)', 'Itlog', 'Kamatis', 'Sibuyas', 'Bawang']],
  ['Ginisang Sayote', '🥒', 'ginisa', ['Sayote (hiniwa)', 'Giniling o hipon', 'Bawang', 'Sibuyas', 'Kamatis', 'Patis']],
  ['Ginisang Repolyo', '🥬', 'ginisa', ['Repolyo (hiniwa)', 'Giniling na baboy', 'Karot', 'Bawang', 'Sibuyas', 'Toyo']],
  ['Ginisang Togue', '🌱', 'ginisa', ['Togue (mung sprouts)', 'Tokwa', 'Hipon o karne (optional)', 'Karot', 'Bawang', 'Toyo']],
  ['Ginisang Kalabasa', '🎃', 'ginisa', ['Kalabasa (cubes)', 'Hipon o baboy', 'Bawang', 'Sibuyas', 'Patis']],
  ['Pinakbet', '🥬', 'ginisa', ['Talong', 'Kalabasa', 'Sitaw', 'Ampalaya', 'Okra', 'Kamatis', 'Bagoong at baboy']],
  ['Chop Suey', '🥦', 'ginisa', ['Repolyo', 'Karot', 'Bell pepper', 'Sayote o broccoli', 'Chicken o baboy', 'Quail eggs', 'Cornstarch sauce']],
  ['Lumpiang Gulay', '🌯', 'ginisa', ['Lumpia wrapper', 'Repolyo', 'Karot', 'Togue', 'Tokwa o hipon', 'Bawang']],
  ['Lumpiang Shanghai', '🌯', 'prito', ['Lumpia wrapper', 'Giniling na baboy', 'Karot', 'Sibuyas', 'Itlog', 'Asin at paminta']],
  ['Tortang Talong', '🍆', 'torta', ['Talong', 'Itlog', 'Sibuyas', 'Asin at paminta', 'Mantika']],
  ['Tortang Giniling', '🥚', 'torta', ['Giniling na baboy (luto na)', 'Itlog', 'Sibuyas', 'Asin at paminta']],
  ['Tortang Dulong', '🐟', 'torta', ['Dulong (silverfish)', 'Itlog', 'Sibuyas', 'Harina (kaunti)', 'Asin at paminta']],

  // --- Pancit, noodles, lugaw ---
  ['Pancit Bihon', '🍜', 'pancit', ['Bihon noodles', 'Manok o baboy', 'Hipon', 'Repolyo', 'Karot', 'Sitaw', 'Toyo at calamansi']],
  ['Pancit Canton', '🍜', 'pancit', ['Canton noodles', 'Baboy o manok', 'Hipon', 'Repolyo', 'Karot', 'Sitaw', 'Toyo at oyster sauce']],
  ['Pancit Palabok', '🍝', 'palabok', ['Palabok o bihon noodles', 'Tinapa flakes', 'Chicharon', 'Itlog (hiniwa)', 'Hipon', 'Spring onion', 'Annatto sauce']],
  ['Pancit Molo', '🥟', 'sopas', ['Molo wrapper (siomai dumpling)', 'Giniling na baboy', 'Chicken broth', 'Hipon', 'Bawang', 'Spring onion']],
  ['Lomi', '🍜', 'sopas', ['Lomi noodles (makapal)', 'Baboy o manok', 'Chicharon', 'Itlog', 'Karot', 'Repolyo', 'Cornstarch (pampalapot)']],
  ['Batchoy', '🍜', 'sopas', ['Mami noodles', 'Pork laman-loob', 'Chicharon', 'Itlog', 'Spring onion', 'Bawang']],
  ['Chicken Mami', '🍜', 'sopas', ['Mami egg noodles', 'Chicken breast', 'Chicken broth', 'Repolyo', 'Karot', 'Itlog']],
  ['Arroz Caldo', '🍚', 'lugaw', ['Malagkit o ordinaryong kanin', 'Manok', 'Luya', 'Bawang', 'Safflower o kasubha', 'Itlog', 'Spring onion']],
  ['Goto', '🍚', 'lugaw', ['Kanin (lugaw)', 'Tuwa ng baka o tripe', 'Luya', 'Bawang', 'Itlog', 'Tokwa', 'Spring onion']],
  ['Champorado', '🍫', 'lugaw', ['Malagkit na kanin', 'Tablea o cocoa', 'Asukal', 'Gatas (optional)']],
  ['Sopas', '🥣', 'sopas', ['Macaroni', 'Manok (ginayat)', 'Evaporated milk', 'Karot', 'Repolyo', 'Hotdog (optional)']],

  // --- Almusal / carenderia staples ---
  ['Tapsilog (Tapa)', '🥩', 'prito', ['Tapa (cured beef)', 'Bawang', 'Toyo', 'Calamansi', 'Asukal', 'Sinangag at itlog (kasama sa silog)']],
  ['Longganisa', '🌭', 'prito', ['Longganisa (sweet o garlic)', 'Mantika (kaunti)', 'Sinangag at itlog']],
  ['Tocino', '🍖', 'prito', ['Tocino (cured pork)', 'Mantika (kaunti)', 'Tubig (pampalambot)', 'Sinangag at itlog']],
  ['Corned Beef Guisado', '🥫', 'ginisa', ['Corned beef (lata)', 'Sibuyas', 'Bawang', 'Patatas (optional)', 'Itlog (optional)']],
  ['Sinangag na Kanin', '🍚', 'ginisa', ['Kanin (masarap kung kanin gabi)', 'Bawang', 'Mantika', 'Asin']],
  ['Nilagang Baka na may Mais', '🌽', 'nilaga', ['Beef ribs o brisket', 'Mais (corn on the cob)', 'Pechay', 'Repolyo', 'Patatas', 'Saba', 'Sibuyas', 'Buong paminta']],
  ['Nilagang Baboy', '🍲', 'nilaga', ['Pork ribs o kasim', 'Pechay', 'Repolyo', 'Patatas', 'Saba', 'Sibuyas', 'Paminta']],
  ['Nilagang Manok', '🍲', 'nilaga', ['Manok (hiniwa)', 'Pechay', 'Repolyo', 'Sayote', 'Sibuyas', 'Paminta', 'Patis']],
  ['Nilagang Buto-buto ng Baka', '🦴', 'nilaga', ['Buto-buto ng baka (neck bones)', 'Mais', 'Pechay', 'Repolyo', 'Patatas', 'Sibuyas', 'Paminta']],
  ['Kinamatisang Baka', '🍅', 'nilaga', ['Beef (hiniwa)', 'Kamatis (marami)', 'Sibuyas', 'Bawang', 'Pechay', 'Patis']],
  ['Balbacua', '🍲', 'nilaga', ['Pata, buntot, o balat ng baka', 'Mais', 'Pechay', 'Sibuyas', 'Bawang', 'Paminta', 'Patis']],
];

// ============================================================================
// HEALTHY / PANG-PAPAYAT DISHES — high protein, maraming gulay, mababa sa taba
// ============================================================================
export const HEALTHY_DISHES = [
  ['Inihaw na Chicken Breast', '🍗', 'ihaw', ['Chicken breast (walang balat)', 'Calamansi', 'Bawang', 'Toyo (kaunti)', 'Paminta']],
  ['Steamed Tilapia with Ginger', '🐟', 'steam', ['Tilapia (buo)', 'Luya', 'Spring onion', 'Toyo (kaunti)', 'Calamansi']],
  ['Pesang Isda', '🐟', 'nilaga', ['Isda (maya-maya o tilapia)', 'Luya', 'Pechay', 'Sayote', 'Sibuyas', 'Patis']],
  ['Pesang Manok', '🍲', 'nilaga', ['Chicken breast o manok', 'Luya', 'Sayote', 'Pechay', 'Sibuyas', 'Patis']],
  ['Ginisang Tokwa at Sitaw', '🧈', 'ginisa', ['Tokwa (firm tofu)', 'Sitaw', 'Bawang', 'Sibuyas', 'Toyo', 'Kaunting mantika']],
  ['Tofu Vegetable Stir-Fry', '🥦', 'ginisa', ['Tokwa', 'Broccoli', 'Karot', 'Bell pepper', 'Bawang', 'Oyster sauce (kaunti)']],
  ['Chicken Breast with Broccoli', '🥦', 'ginisa', ['Chicken breast (hiniwa manipis)', 'Broccoli', 'Bawang', 'Oyster sauce', 'Cornstarch (kaunti)']],
  ['Ginisang Ampalaya with Egg', '🥬', 'ginisa', ['Ampalaya', 'Itlog', 'Kamatis', 'Sibuyas', 'Bawang']],
  ['Ensaladang Pipino', '🥒', 'salad', ['Pipino (cucumber)', 'Sibuyas', 'Kamatis', 'Suka o calamansi', 'Asin', 'Paminta']],
  ['Ensaladang Mangga', '🥭', 'salad', ['Hilaw na mangga', 'Kamatis', 'Sibuyas', 'Bagoong (kaunti) o asin']],
  ['Ensaladang Talong', '🍆', 'salad', ['Talong (inihaw)', 'Kamatis', 'Sibuyas', 'Bagoong o suka', 'Itlog (optional)']],
  ['Ensaladang Pako', '🌿', 'salad', ['Pako (fiddlehead fern)', 'Kamatis', 'Itlog na maalat (optional)', 'Suka', 'Sibuyas']],
  ['Kinilaw na Tuna', '🐟', 'kinilaw', ['Sariwang tuna', 'Suka o calamansi', 'Sibuyas', 'Luya', 'Sili', 'Asin']],
  ['Grilled Tuna Steak', '🐟', 'ihaw', ['Tuna steak', 'Calamansi', 'Toyo (kaunti)', 'Bawang', 'Paminta']],
  ['Ginisang Gulay na Sabaw', '🥣', 'nilaga', ['Pechay', 'Repolyo', 'Karot', 'Sayote', 'Sibuyas', 'Bawang', 'Patis']],
  ['Misua with Patola', '🍜', 'sopas', ['Misua noodles', 'Patola (loofah)', 'Patis', 'Bawang', 'Sibuyas', 'Hipon o manok (optional)']],
  ['Adobong Sitaw with Tokwa', '🫛', 'adobo', ['Sitaw', 'Tokwa', 'Toyo', 'Suka', 'Bawang', 'Laurel']],
  ['Baked Bangus with Kamatis', '🐟', 'steam', ['Bangus (hiniwa)', 'Kamatis', 'Sibuyas', 'Bawang', 'Luya', 'Paminta']],
  ['Veggie Omelet', '🥚', 'torta', ['Itlog (2)', 'Karot (ginayat)', 'Sitaw o spinach', 'Sibuyas', 'Asin at paminta']],
  ['Ginisang Monggo (Diet Version)', '🌱', 'ginisa', ['Munggo', 'Malunggay o spinach', 'Kamatis', 'Sibuyas at bawang', 'Patis', 'Hipon (optional, walang baboy)']],
  ['Fresh Lumpia (Lumpiang Sariwa)', '🌯', 'ginisa', ['Sariwang lumpia wrapper', 'Ubod o singkamas', 'Karot', 'Lettuce', 'Hipon o tokwa', 'Peanut-garlic sauce (kaunti)']],
  ['Chicken Lettuce Wraps', '🥬', 'ginisa', ['Giniling na chicken breast', 'Lettuce leaves', 'Bawang', 'Sibuyas', 'Karot', 'Toyo (kaunti)']],
];

// Mga healthy na ulam na meron na sa main database (reused)
export const HEALTHY_POOL = [
  ...HEALTHY_DISHES.map((d) => d[0]),
  'Sinigang na Hipon',
  'Sinigang na Bangus',
  'Tinolang Manok',
  'Ginisang Monggo',
  'Pinakbet',
  'Ginisang Sayote',
  'Ginisang Upo',
  'Ginisang Togue',
  'Ginisang Repolyo',
  'Ginataang Sitaw at Kalabasa',
  'Kinilaw na Isda',
];

const ALL_DISHES = [...DISH_DATABASE, ...HEALTHY_DISHES];

// Paghahanap ng dish mula sa pangalan (kahit bahagyang magkaiba)
export const findDish = (dishName) => {
  if (!dishName) return null;
  const q = dishName.toLowerCase().trim();
  const qNorm = q.replace(/[^a-z0-9]/g, '');

  return (
    ALL_DISHES.find(([name]) => {
      const n = name.toLowerCase();
      const nNorm = n.replace(/[^a-z0-9]/g, '');
      return (
        q === n ||
        q.includes(n) ||
        n.includes(q) ||
        qNorm === nNorm ||
        (qNorm.length >= 5 && nNorm.includes(qNorm)) ||
        (nNorm.length >= 5 && qNorm.includes(nNorm))
      );
    }) || null
  );
};

// Gumagawa ng buong recipe object mula sa database dish + method guide
export const buildRecipeFromDish = (dishName) => {
  const dish = findDish(dishName);
  if (!dish) return null;

  const [name, emoji, method, ingredients] = dish;
  const guide = METHOD_GUIDES[method] || METHOD_GUIDES.ginisa;

  return {
    id: `dish-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name,
    emoji,
    ingredients,
    steps: guide.steps,
    tip: null,
    basic: true,
    meta: { time: guide.time, servings: '4', level: guide.level },
  };
};
