import React from "react";
import { useTranslation } from "react-i18next";
import { Space } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { BottomSheet } from "@/primitives";
import type { ApprovalFormController } from "./usePendingApprovalsController";
import { PendingApprovalForm } from "./PendingApprovalForm";

// The approve-with-role form as a bottom sheet, for mobile UI Mode. Same
// form as the desktop modal; the sheet body scrolls while its action row
// stays pinned to the bottom, above the on-screen keyboard and home bar.
export const PendingApprovalSheet: React.FC<{
  controller: ApprovalFormController;
}> = ({ controller }) => {
  const { t } = useTranslation();
  return (
    <BottomSheet
      open={controller.open}
      onClose={() => {
        if (!controller.submitting) controller.close();
      }}
      // Esc and the back gesture are blocked like the close button and the
      // backdrop, while the approval is being saved.
      keyboard={!controller.submitting}
      maskClosable={!controller.submitting}
      closable={!controller.submitting}
      title={
        <Space>
          <UserOutlined />
          {t("pendingApprovals.modal.title")}
        </Space>
      }>
      <PendingApprovalForm controller={controller} />
    </BottomSheet>
  );
};
