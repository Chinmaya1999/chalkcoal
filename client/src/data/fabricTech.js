// Fabric technologies a product can carry. Ids are stored on the product (see server/src/models/Product.js).
export const FABRIC_TECH = [
  ['thermo', 'Adaptive Thermoregulation', 'Adaptive evaporative cooling; temperature reduction under test.'],
  ['cool', 'Cooling Technology', 'Instant cool-to-touch plus ongoing cooling.'],
  ['odour', 'Odour Control', 'Captures and neutralises odour; plant-based.'],
  ['germ', 'Antimicrobial Technology', 'Inhibits odour-causing bacteria.'],
  ['dry', 'Quick Dry Finish', 'Probiotic finish, faster drying.'],
  ['repel', 'PFC-Free Water & Stain Repellency', 'PFC-free water and stain repeller.'],
  ['allergen', 'Anti-Allergen', 'Reduces allergens at source.'],
  ['skin', 'Cosmetic Textile', 'Supports balanced skin microbiome.'],
  ['hand', 'Premium Hand Feel', 'Smooth, silky, cool handle.'],
];
export const TECH_IDS = FABRIC_TECH.map(([id]) => id);
