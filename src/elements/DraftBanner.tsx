import { AppAlert } from "@/primitives";
import { useTranslation } from "react-i18next";

export const DraftBanner = () => {
  const { t } = useTranslation();

  return <AppAlert message={t("schedule.draftBanner")} type="info" showIcon />;
};
