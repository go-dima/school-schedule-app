import { AppAlert } from "@/primitives";
import { useTranslation } from "react-i18next";

export const CommittedReadOnlyBanner = () => {
  const { t } = useTranslation();

  return (
    <AppAlert
      message={t("schedule.committedReadOnlyBanner")}
      type="warning"
      showIcon
    />
  );
};
