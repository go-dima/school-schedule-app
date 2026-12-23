import React from "react";
import { useTranslation } from "react-i18next";
import { Typography, Space, Alert, Tag } from "antd";
import { UserOutlined, ClockCircleOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  ActionBar,
  ActionButton,
  AppAlert,
  AppModal,
  AppTable,
  confirmDanger,
  EmailText,
  PageCard,
  PageHeader,
  PageLoading,
} from "@/primitives";
import type { PendingApproval, UserRole } from "@/types";
import { ROLE_TAG_COLORS } from "../../constants/roleColors";
import {
  formatApprovalDate,
  usePendingApprovalsController,
} from "./usePendingApprovalsController";
import { PendingApprovalForm } from "./PendingApprovalForm";
import { PendingApprovalsTitle } from "./PendingApprovalsTitle";
import "./PendingApprovalsPage.css";

const { Title, Text } = Typography;

interface PendingApprovalsPageProps {}

const PendingApprovalsPage: React.FC<PendingApprovalsPageProps> = () => {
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

  const columns: ColumnsType<PendingApproval> = [
    {
      title: t("pendingApprovals.table.fullNameColumn"),
      key: "fullName",
      width: 200,
      render: (_, record) => {
        const firstName = record.user.firstName || "";
        const lastName = record.user.lastName || "";
        const fullName = `${firstName} ${lastName}`.trim();

        return (
          <Space>
            <UserOutlined />
            <div>
              {fullName ? (
                <Text strong>{fullName}</Text>
              ) : (
                <Text type="secondary">
                  {t("pendingApprovals.table.noName")}
                </Text>
              )}
            </div>
          </Space>
        );
      },
    },
    {
      title: t("pendingApprovals.table.emailColumn"),
      dataIndex: ["user", "email"],
      key: "email",
      width: 220,
      render: (email: string) => <EmailText email={email} />,
    },
    {
      title: t("pendingApprovals.table.roleColumn"),
      dataIndex: "role",
      key: "role",
      width: 120,
      render: (role: UserRole) => (
        <Tag color={ROLE_TAG_COLORS[role]}>{t(`roles.${role}`, role)}</Tag>
      ),
    },
    {
      title: t("pendingApprovals.table.createdAtColumn"),
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      render: (date: string) => (
        <Space>
          <ClockCircleOutlined />
          <Text>{formatApprovalDate(date)}</Text>
        </Space>
      ),
    },
    {
      title: t("pendingApprovals.table.actionsColumn"),
      key: "actions",
      width: 200,
      render: (_, record) => (
        <Space>
          <ActionButton
            action="approve"
            loading={actionLoading === record.id}
            size="small"
            onClick={() => startApproval(record)}>
            {t("pendingApprovals.table.approveButton")}
          </ActionButton>
          <ActionButton
            action="reject"
            loading={actionLoading === record.id}
            size="small"
            onClick={() =>
              confirmDanger({
                title: t("pendingApprovals.table.rejectConfirmTitle"),
                content: t("pendingApprovals.table.rejectConfirmDescription", {
                  email: record.user.email,
                }),
                okText: t("common.actions.reject"),
                onOk: () => reject(record),
              })
            }
          />
        </Space>
      ),
    },
  ];

  if (!canApproveSignups) {
    return (
      <div className="page-content">
        <Alert
          message={t("pendingApprovals.page.noPermissionMessage")}
          description={t("pendingApprovals.page.noPermissionDescription")}
          type="error"
          showIcon
        />
      </div>
    );
  }

  if (initialLoading) {
    return <PageLoading label={t("pendingApprovals.page.loadingTitle")} />;
  }

  return (
    <div className="page-content">
      <div className="pending-approvals-header">
        <fieldset
          className={`pending-approvals-controls${
            loading ? " pending-approvals-controls--disabled" : ""
          }`}
          disabled={loading}
          aria-disabled={loading}>
          <PageHeader
            title={
              <PendingApprovalsTitle
                count={pendingApprovals.length}
                level={2}
              />
            }
            actions={
              <ActionBar
                actions={{
                  refresh: { onClick: loadData, loading, disabled: loading },
                }}
              />
            }
          />
        </fieldset>

        <AppAlert
          message={t("pendingApprovals.page.alertMessage")}
          description={
            <div>
              {t("pendingApprovals.page.alertDescription")}
              {lastRefresh && (
                <div className="pending-approvals-last-refresh">
                  <ClockCircleOutlined />{" "}
                  {t("pendingApprovals.page.lastRefreshLabel")}
                  {lastRefresh.toLocaleTimeString("he-IL")}
                </div>
              )}
            </div>
          }
          type="info"
          showIcon
        />
      </div>

      {error && (
        <AppAlert
          message={t("pendingApprovals.page.loadErrorAlertMessage")}
          description={error}
          type="error"
          showIcon
          closable
        />
      )}

      <PageCard>
        {pendingApprovals.length === 0 ? (
          <div className="pending-approvals-empty">
            <UserOutlined className="pending-approvals-empty-icon" />
            <Title level={4} type="secondary">
              {t("pendingApprovals.page.emptyTitle")}
            </Title>
            <Text type="secondary">
              {t("pendingApprovals.page.emptyDescription")}
            </Text>
          </div>
        ) : (
          <AppTable<PendingApproval>
            variant="card"
            columns={columns}
            dataSource={pendingApprovals}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: 10,
              noun: t("common.table.noun.requests"),
            }}
            scroll={{ x: 800 }}
          />
        )}
      </PageCard>

      {/* Role Assignment Modal */}
      <AppModal
        title={
          <Space>
            <UserOutlined />
            {t("pendingApprovals.modal.title")}
          </Space>
        }
        open={approvalForm.open}
        onCancel={approvalForm.close}
        width={500}>
        <PendingApprovalForm controller={approvalForm} />
      </AppModal>
    </div>
  );
};

export default PendingApprovalsPage;
