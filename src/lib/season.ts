/**
 * Seasonal theme switch. Set to `null` to turn the whole seasonal look off:
 * the <html data-theme> attribute, the snowfall/lights layer, the hero and
 * footer decorations and the logo hat are all gated on this one constant.
 */
export type SeasonalTheme = "christmas" | null;

export const SEASONAL_THEME: SeasonalTheme = "christmas";
