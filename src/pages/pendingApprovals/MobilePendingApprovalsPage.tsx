import React from "react";
import { useTranslation } from "react-i18next";
import { Alert, Badge, Button, Spin, Typography } from "antd";
import { ReloadOutlined, UserOutlined } from "@ant-design/icons";
import { usePendingApprovalsController } from "./usePendingApprovalsController";
import { PendingApprovalCard } from "./PendingApprovalCard";
import { PendingApprovalSheet } from "./PendingApprovalSheet";
import "./MobilePendingApprovalsPage.css";

const { Title, Text } = Typography;

// Pending Approvals in mobile UI Mode: a card per pending signup instead of
// the desktop table, on the same controller.
const MobilePendingApprovalsPage: React.FC = () => {
  const { t } = useTranslation();
  const {
    canApproveSignups,
    pendingApprovals,
    loading,
    initialLoading,
    error,
    actionLoading,
    lastRefresh,
    loadData,
    startApproval,
    reject,
    approvalForm,
  } = usePendingApprovalsController();

  if (!canApproveSignups) {
    return (
      <Alert
        message={t("pendingApprovals.page.noPermissionMessage")}
        description={t("pendingApprovals.page.noPermissionDescription")}
        type="error"
        showIcon
      />
    );
  }

  if (initialLoading) {
    return (
      <div className="mobile-approvals-loading">
        <Spin size="large" />
        <Text type="secondary">{t("pendingApprovals.page.loadingTitle")}</Text>
      </div>
    );
  }

  return (
    <div className="mobile-approvals">
      <div className="mobile-approvals-header">
        <Title level={4} className="mobile-approvals-title">
          {/* Badge first: rightmost in RTL. Inline (not a flex Space) so its
             vertical-align: middle centres it on the letters, not the line box. */}
          {pendingApprovals.length > 0 && (
            <Badge
              count={pendingApprovals.length}
              color="#ff4d4f"
              className="pending-approvals-count"
            />
          )}
          {t("pendingApprovals.page.title")}
        </Title>
        <Button
          icon={<ReloadOutlined />}
          onClick={loadData}
          loading={loading}
          aria-label={t("common.buttons.refresh")}
          className="mobile-approvals-refresh"
        />
      </div>
      {lastRefresh && (
        <Text type="secondary" className="mobile-approvals-last-refresh">
          {t("pendingApprovals.page.lastRefreshLabel")}
          {lastRefresh.toLocaleTimeString("he-IL")}
        </Text>
      )}

      {error && (
        <Alert
          message={t("pendingApprovals.page.loadErrorAlertMessage")}
          description={error}
          type="error"
          showIcon
          closable
        />
      )}

      <Spin spinning={loading && !initialLoading}>
        {pendingApprovals.length === 0 ? (
          <div className="mobile-approvals-empty">
            <UserOutlined className="mobile-approvals-empty-icon" />
            <Title level={5} type="secondary">
              {t("pendingApprovals.page.emptyTitle")}
            </Title>
            <Text type="secondary">
              {t("pendingApprovals.page.emptyDescription")}
            </Text>
          </div>
        ) : (
          <div className="mobile-approvals-list">
            {pendingApprovals.map(approval => (
              <PendingApprovalCard
                key={approval.id}
                approval={approval}
                busy={actionLoading === approval.id}
                onApprove={startApproval}
                onReject={reject}
              />
            ))}
          </div>
        )}
      </Spin>

      <PendingApprovalSheet controller={approvalForm} />
    </div>
  );
};

export default MobilePendingApprovalsPage;
