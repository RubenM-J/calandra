import { useTranslation } from "react-i18next";

export function useLanguage() {
  const { t, i18n } = useTranslation();

  return {
    t,
    currentLanguage: i18n.language,
    changeLanguage: i18n.changeLanguage,
    languages: {
      en: "English",
      fr: "Français",
      nl: "Nederlands",
    },
  };
}
