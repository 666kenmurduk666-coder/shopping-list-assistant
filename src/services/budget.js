import priceDB from './priceDB.json';

const BUDGET_TIERS = {
  BUDGET: 'budget',
  MID_RANGE: 'mid_range',
  PREMIUM: 'premium',
};

/**
 * Estimate total budget for a list of items
 * @param {Array} items - Array of item objects with name and quantity (optional)
 * @param {string} tier - Budget tier: 'budget', 'mid_range', or 'premium'
 * @returns {Object} Budget estimation result
 */
export const estimateBudget = (items, tier = BUDGET_TIERS.BUDGET) => {
  const tierMultipliers = {
    [BUDGET_TIERS.BUDGET]: 0.8,      // 20% below average
    [BUDGET_TIERS.MID_RANGE]: 1.0,   // Average price
    [BUDGET_TIERS.PREMIUM]: 1.3,     // 30% above average
  };

  const multiplier = tierMultipliers[tier] || 1.0;
  let total = 0;
  const itemBreakdown = [];

  items.forEach(item => {
    const itemName = item.name.toLowerCase().trim();
    let price = priceDB[itemName] || 0;

    // If exact match not found, try partial matching
    if (price === 0) {
      const foundKey = Object.keys(priceDB).find(key => 
        itemName.includes(key) || key.includes(itemName)
      );
      if (foundKey) {
        price = priceDB[foundKey];
      }
    }

    // Default price if still not found
    if (price === 0) {
      price = 50.00; // Default fallback price
    }

    const quantity = item.quantity || 1;
    const itemTotal = price * quantity * multiplier;
    total += itemTotal;

    itemBreakdown.push({
      name: item.name,
      unitPrice: price,
      quantity,
      tierPrice: price * multiplier,
      total: itemTotal,
    });
  });

  return {
    total: Number(total.toFixed(2)),
    tier,
    itemBreakdown,
    formattedTotal: `₱${total.toFixed(2)}`,
  };
};

/**
 * Get budget tier label for display
 * @param {string} tier - Budget tier
 * @returns {string} Human readable label
 */
export const getBudgetTierLabel = (tier) => {
  const labels = {
    [BUDGET_TIERS.BUDGET]: 'Ipinupuri',
    [BUDGET_TIERS.MID_RANGE]: 'Karaniwan',
    [BUDGET_TIERS.PREMIUM]: 'Premium',
  };
  return labels[tier] || tier;
};

export default {
  estimateBudget,
  BUDGET_TIERS,
  getBudgetTierLabel,
};