import React from "react";
import { useLanguage } from "../../hooks/useTranslation";

const Parent: React.FC = () => {
  const { t, changeLanguage, currentLanguage, languages } = useLanguage();

  return (
    <div className="language-switcher">
      <span>{t("language")}: </span>
      {Object.entries(languages).map(([code, name]) => (
        <button
          key={code}
          onClick={() => changeLanguage(code)}
          className={currentLanguage === code ? "active" : ""}
        >
          {name}
        </button>
      ))}
    </div>
  );
};

export default Parent;
