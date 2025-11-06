import { TFunction } from "i18next";

/**
 * Get the translated category name from a category key
 * @param categoryKey - The category abbreviation (e.g., "CAT_HAIR", "CAT_NAIL")
 * @param t - The translation function from useTranslation or useLanguage hook
 * @returns The translated category name
 */
export const getCategoryName = (categoryKey: string | null | undefined, t: TFunction): string => {
  if (!categoryKey) return "Other";
  
  // If it's a valid category key, use translation
  if (categoryKey.startsWith("CAT_")) {
    return t(categoryKey as any);
  }
  
  // Fallback to the key itself if not a standard category
  return categoryKey;
};

/**
 * Category key to translation key mapping
 * Use this with the t() function to get translated category names
 */
export const CATEGORY_KEYS = {
  CAT_HAIR: "CAT_HAIR",
  CAT_NAIL: "CAT_NAIL",
  CAT_SK_FA: "CAT_SK_FA",
  CAT_BR_LA: "CAT_BR_LA",
  CAT_HAIR_R: "CAT_HAIR_R",
  CAT_BODY: "CAT_BODY",
  CAT_MAS: "CAT_MAS",
  CAT_MAKEUP: "CAT_MAKEUP",
  CAT_PMU: "CAT_PMU",
  CAT_TA_PI: "CAT_TA_PI",
  CAT_WE_HO: "CAT_WE_HO",
  CAT_MED_AE: "CAT_MED_AE",
  CAT_SPORT: "CAT_SPORT",
} as const;

export type CategoryKey = keyof typeof CATEGORY_KEYS;
