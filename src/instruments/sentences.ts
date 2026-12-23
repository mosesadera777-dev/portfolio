export const LANGUAGES = {
  en: "English",
  ru: "Русский",
  zh: "中文",
  fr: "Français",
  es: "Español",
  ar: "العربية",
  pt: "Português",
} as const;

export type LanguageCode = keyof typeof LANGUAGES;

/** One line from a first calculus course, which the formula beside it completes. */
export const SENTENCES: Record<LanguageCode, string> = {
  en: "If f is continuous on [a, b] and F is an antiderivative of f, then",
  ru: "Если функция f непрерывна на [a, b], а F — её первообразная, то",
  zh: "若 f 在 [a, b] 上连续，且 F 是 f 的一个原函数，则",
  fr: "Si f est continue sur [a, b] et si F est une primitive de f, alors",
  es: "Si f es continua en [a, b] y F es una primitiva de f, entonces",
  ar: "إذا كانت f متصلة على [a, b] وكانت F دالة أصلية لها، فإن",
  pt: "Se f é contínua em [a, b] e F é uma primitiva de f, então",
};
