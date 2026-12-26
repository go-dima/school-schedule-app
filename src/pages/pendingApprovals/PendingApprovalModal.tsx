import React from "react";
import { useTranslation } from "react-i18next";
import { Space } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { AppModal } from "@/primitives";
import type { ApprovalFormController } from "./usePendingApprovalsController";
import { PendingApprovalForm } from "./PendingApprovalForm";

// The approve-with-role form as a modal, for desktop UI Mode. Mobile shows
// the same form in PendingApprovalSheet.
export const PendingApprovalModal: React.FC<{
  controller: ApprovalFormController;
}> = ({ controller }) => {
  const { t } = useTranslation();
  return (
    <AppModal
      title={
        <Space>
          <UserOutlined />
          {t("pendingApprovals.modal.title")}
        </Space>
      }
      open={controller.open}
      onCancel={controller.close}
      width={500}>
      <PendingApprovalForm controller={controller} />
    </AppModal>
  );
};
