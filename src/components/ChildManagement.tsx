import { useState } from "react";
import {
  Card,
  Button,
  List,
  Space,
  Typography,
  message,
  Spin,
  Empty,
  Tag,
} from "antd";
import { AppModal, ActionButton, confirmDelete } from "@/primitives";
import { useTranslation } from "react-i18next";
import { PlusOutlined } from "@ant-design/icons";
import { ChildForm } from "./ChildForm";
import { GroupTrackTags } from "@/elements/GroupTrackTags";
import { useChildContext } from "../contexts/ChildContext";
import { useAuth } from "../contexts/AuthContext";
import type { Child, Scope } from "../types";
import { GetGradeName } from "@/utils/grades";
import "./ChildManagement.css";

const { Title, Text } = Typography;

export function ChildManagement() {
  const { t } = useTranslation();
  const { children, loading, error, createChild, updateChild, removeChild } =
    useChildContext();
  const { roleFlags } = useAuth();
  const isAdmin = roleFlags.isAdmin;

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | undefined>();
  const [formLoading, setFormLoading] = useState(false);

  const handleCreateChild = async (data: {
    firstName: string;
    lastName: string;
    grade: number;
    groupNumber: number | null;
    scope?: Scope;
  }) => {
    setFormLoading(true);
    try {
      await createChild(
        data.firstName,
        data.lastName,
        data.grade,
        data.groupNumber
      );
      setIsFormModalOpen(false);
      setEditingChild(undefined);
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateChild = async (data: {
    firstName: string;
    lastName: string;
    grade: number;
    groupNumber: number | null;
    scope?: Scope;
  }) => {
    if (!editingChild) return;

    setFormLoading(true);
    try {
      await updateChild(editingChild.id, data);
      setIsFormModalOpen(false);
      setEditingChild(undefined);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteChild = async (childId: string) => {
    try {
      await removeChild(childId);
      message.success(t("child.management.removeSuccess"));
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : t("child.management.removeError")
      );
    }
  };

  const openEditModal = (child: Child) => {
    setEditingChild(child);
    setIsFormModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingChild(undefined);
    setIsFormModalOpen(true);
  };

  const closeModals = () => {
    setIsFormModalOpen(false);
    setEditingChild(undefined);
  };

  if (loading) {
    return (
      <div className="child-management__loading">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="child-management">
      <div className="child-management__header">
        <Title level={4} className="child-management__title">
          {t("child.management.title")}
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}>
          {t("child.management.addButton")}
        </Button>
      </div>

      {error && (
        <div className="child-management__error">
          <Text type="danger">{error}</Text>
        </div>
      )}

      {children.length === 0 ? (
        <Card>
          <Empty
            description={t("child.management.noChildren")}
            image={Empty.PRESENTED_IMAGE_SIMPLE}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openCreateModal}>
              {t("child.management.addFirstChild")}
            </Button>
          </Empty>
        </Card>
      ) : (
        <List
          grid={{ gutter: 16, column: 1 }}
          dataSource={children}
          renderItem={child => (
            <List.Item>
              <Card
                actions={[
                  <ActionButton
                    key="edit"
                    action="edit"
                    type="text"
                    onClick={() => openEditModal(child)}
                  />,
                  <ActionButton
                    key="delete"
                    action="delete"
                    type="text"
                    onClick={() =>
                      confirmDelete({
                        entity: t("child.management.deleteEntity"),
                        description: t(
                          "child.management.deleteConfirmDescription"
                        ),
                        verb: "remove",
                        onOk: () => handleDeleteChild(child.id),
                      })
                    }>
                    {t("child.management.removeButton")}
                  </ActionButton>,
                ]}>
                <Card.Meta
                  title={
                    <div className="child-management__card-title">
                      <span>
                        {child.firstName} {child.lastName}
                      </span>
                      <Space>
                        <Tag color="blue">{GetGradeName(child.grade)}</Tag>
                        <GroupTrackTags
                          groupNumber={child.groupNumber}
                          trackNumber={child.trackNumber}
                        />
                      </Space>
                    </div>
                  }
                  description={
                    <div>
                      <Text type="secondary">
                        {t("child.management.createdDate", {
                          date: new Date(child.createdAt).toLocaleDateString(
                            "he-IL"
                          ),
                        })}
                      </Text>
                    </div>
                  }
                />
              </Card>
            </List.Item>
          )}
        />
      )}

      <AppModal
        title={
          editingChild
            ? t("child.management.editModalTitle")
            : t("child.management.addModalTitle")
        }
        open={isFormModalOpen}
        onCancel={closeModals}>
        <ChildForm
          child={editingChild}
          onSubmit={editingChild ? handleUpdateChild : handleCreateChild}
          onCancel={closeModals}
          loading={formLoading}
          showScope={isAdmin}
          onDuplicateRedirect={childId => {
            const match = children.find(c => c.id === childId);
            if (match) openEditModal(match);
          }}
          canNavigateToEdit
        />
      </AppModal>
    </div>
  );
}
