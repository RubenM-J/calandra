import "i18next";
import translationEN from "../locales/en/translation.json";

declare module "i18next" {
  interface CustomTypeOptions {
    resources: {
      translation: typeof translationEN;
    };
  }
}
