import { useTranslation } from "react-i18next";

export const AppFooter = () => {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-border">
      <div className="px-1 py-0">
        <div className="flex items-center justify-left text-sm text-muted-foreground">
          <p>{t("common.copyright")}</p>
        </div>
      </div>
    </footer>
  );
};
