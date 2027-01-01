// ============================================================================
// SHOPEE AFFILIATE — kumita sa bawat click papunta sa Shopee
// ============================================================================
// Paano gumana:
// 1. Sa https://affiliate.shopee.ph/dashboard — gumawa ng affiliate link
//    (kahit anong product o gamit ang Link Generator)
// 2. Kopyahin ang link pattern na may tracking params, hal:
//    https://shopee.ph/search?keyword={keyword}&af_siteid=xxxx&utm_source=affiliate
// 3. I-paste sa Settings → "Shopee Affiliate" — palitan ang {keyword} placeholder
// 4. Bawat "Bumili sa Shopee" button sa app ay gagamit ng link template na iyon
//    → kumikita ka sa bawat order ng mga user!
//
// Kung walang template, gagamit ng plain Shopee search (walang commission).

import AsyncStorage from '@react-native-async-storage/async-storage';

const AFFILIATE_KEY = '@palengke:shopee_affiliate';

// Default: plain Shopee search (walang affiliate tracking)
export const DEFAULT_TEMPLATE = 'https://shopee.ph/search?keyword={keyword}';

export const getAffiliateTemplate = async () => {
  try {
    const saved = await AsyncStorage.getItem(AFFILIATE_KEY);
    return saved && saved.includes('{keyword}') ? saved : DEFAULT_TEMPLATE;
  } catch {
    return DEFAULT_TEMPLATE;
  }
};

export const saveAffiliateTemplate = async (template) => {
  const clean = String(template || '').trim();
  if (clean && !clean.includes('{keyword}')) return false; // dapat may {keyword}
  await AsyncStorage.setItem(AFFILIATE_KEY, clean || DEFAULT_TEMPLATE);
  return true;
};

// Gumawa ng Shopee link para sa isang item o search query
export const buildShopeeLink = async (keyword) => {
  const template = await getAffiliateTemplate();
  const q = encodeURIComponent(String(keyword || '').trim());
  return template.replace('{keyword}', q);
};

// Synchronous version (kapag may naka-cache na template)
let cachedTemplate = null;
export const primeAffiliateTemplate = async () => {
  cachedTemplate = await getAffiliateTemplate();
};
export const buildShopeeLinkSync = (keyword) => {
  const q = encodeURIComponent(String(keyword || '').trim());
  return (cachedTemplate || DEFAULT_TEMPLATE).replace('{keyword}', q);
};

// Ipakita kung affiliate mode ba (may tracking) o plain search lang
export const isAffiliateActive = async () => {
  const t = await getAffiliateTemplate();
  return t !== DEFAULT_TEMPLATE;
};
