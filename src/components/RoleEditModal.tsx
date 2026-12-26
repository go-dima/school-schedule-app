import React from "react";
import { useTranslation } from "react-i18next";
import { Divider, Typography } from "antd";
import { AppAlert, AppModal, EmailText, modalFooter } from "@/primitives";
import { RoleTagPicker } from "@/elements/RoleTagPicker";
import type { Child, UserRole } from "@/types";
import { ALL_ROLES } from "../constants/roles";
import { ChildAccountLinkPicker } from "./ChildAccountLinkPicker";
import type { ChildLinkDraft } from "./childAccountLink";
import "./RoleEditModal.css";

const { Text } = Typography;

export interface RoleEditModalProps {
  open: boolean;
  email?: string | null;
  selectedRoles: UserRole[];
  onToggleRole: (role: UserRole, checked: boolean) => void;
  /** Granting child alone needs a linked student, like approval does. */
  needsChildLink: boolean;
  childLinkComplete: boolean;
  childLink: ChildLinkDraft;
  onChildLinkChange: (draft: ChildLinkDraft) => void;
  /** Students the child account can link to. */
  students: Child[];
  studentsLoading: boolean;
  saving: boolean;
  validationError: string | null;
  onSave: () => void;
  onCancel: () => void;
}

// UserManagementPage's role-edit modal. The page owns the state and the save.
export const RoleEditModal: React.FC<RoleEditModalProps> = ({
  open,
  email,
  selectedRoles,
  onToggleRole,
  needsChildLink,
  childLinkComplete,
  childLink,
  onChildLinkChange,
  students,
  studentsLoading,
  saving,
  validationError,
  onSave,
  onCancel,
}) => {
  const { t } = useTranslation();

  return (
    <AppModal
      title={t("userManagement.modal.title")}
      open={open}
      onOk={onSave}
      onCancel={onCancel}
      confirmLoading={saving}
      okText={t("common.actions.save")}
      okButtonProps={{
        disabled:
          selectedRoles.length === 0 || (needsChildLink && !childLinkComplete),
      }}
      // RTL: save (rightmost), cancel, then any validation message.
      footer={modalFooter(
        <>
          {selectedRoles.length === 0 && (
            <Text type="danger">
              {t("userManagement.page.noRolesValidationError")}
            </Text>
          )}
          {needsChildLink && !childLinkComplete && (
            <Text type="danger">
              {t("pendingApprovals.childLink.incomplete")}
            </Text>
          )}
        </>
      )}>
      <p>
        {t("userManagement.modal.description")}{" "}
        <strong>
          <EmailText email={email} />
        </strong>
        :
      </p>
      <div className="role-picker-section">
        <RoleTagPicker
          roles={ALL_ROLES}
          selected={selectedRoles}
          onToggle={onToggleRole}
        />
      </div>
      {needsChildLink && (
        <div className="child-link-section child-link-section--compact">
          <Divider orientation="right" plain>
            <Text strong>{t("pendingApprovals.childLink.title")}</Text>
          </Divider>
          <Text type="secondary" className="child-link-description">
            {t("pendingApprovals.childLink.description")}
          </Text>
          <ChildAccountLinkPicker
            students={students}
            value={childLink}
            onChange={onChildLinkChange}
            loading={studentsLoading}
            disabled={saving}
          />
        </div>
      )}
      {validationError && (
        <AppAlert message={validationError} type="error" showIcon />
      )}
    </AppModal>
  );
};
