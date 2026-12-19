import { Tag } from "@/primitives";
import { useTranslation } from "react-i18next";

interface LessonTypeTagProps {
  isMandatory: boolean;
}

/** A lesson's type: red "mandatory" or blue "elective". */
export const LessonTypeTag = ({ isMandatory }: LessonTypeTagProps) => {
  const { t } = useTranslation();

  return (
    <Tag color={isMandatory ? "red" : "blue"}>
      {isMandatory
        ? t("classManagement.table.mandatoryType")
        : t("classManagement.table.electiveType")}
    </Tag>
  );
};
