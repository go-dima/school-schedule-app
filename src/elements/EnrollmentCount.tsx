import React from "react";
import { UserOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import "./EnrollmentCount.css";

interface EnrollmentCountProps {
  count: number;
  className?: string;
}

export const EnrollmentCount: React.FC<EnrollmentCountProps> = ({
  count,
  className = "",
}) => {
  const { t } = useTranslation();

  return (
    <span
      className={`enrollment-count text-small text-secondary ${className}`}
      title={t("schedule.enrollment.students", { count })}>
      <UserOutlined />
      <span>{count}</span>
    </span>
  );
};

export default EnrollmentCount;
