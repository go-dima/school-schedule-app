import React from "react";
import { useTranslation } from "react-i18next";
import { Badge, Typography } from "@/primitives";
import "./PendingApprovalsTitle.css";

const { Title } = Typography;

// The Pending Approvals title with the count badge, on desktop (h2) and
// mobile (h4). Badge first: rightmost in RTL. Inline (not a flex Space) so
// its vertical-align: middle centres it on the letters, not the line box.
// antd's default badge colour is the theme's error red.
export const PendingApprovalsTitle: React.FC<{
  count: number;
  level: 2 | 4;
  className?: string;
}> = ({ count, level, className }) => {
  const { t } = useTranslation();
  return (
    <Title level={level} className={className}>
      {count > 0 && <Badge count={count} className="pending-approvals-count" />}
      {t("pendingApprovals.page.title")}
    </Title>
  );
};
