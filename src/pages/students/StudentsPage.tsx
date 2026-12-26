import React from "react";
import {
  Card,
  Button,
  Typography,
  Empty,
  Select,
  Dropdown,
  MenuProps,
} from "antd";
import {
  AppModal,
  AppTable,
  type AppTableColumns,
  confirmDelete,
  FilterPlace,
  FiltersBar,
  PageLoading,
  actionMenuItem,
} from "@/primitives";
import { useTranslation } from "react-i18next";
import {
  PlusOutlined,
  UserOutlined,
  UserDeleteOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import { ChildForm } from "../../components/ChildForm";
import { StudentSearchSelector } from "../../components/StudentSearchSelector";
import { GroupTrackTags } from "@/elements/GroupTrackTags";
import type { Scope } from "@/types";
import {
  useStudentsController,
  type ChildWithParent,
} from "./useStudentsController";
import { GRADES } from "@/types";

import { GetGradeName } from "@/utils/grades";
import { ScopeTag } from "@/elements/ScopeTag";
import { ScopeFilter } from "@/elements/ScopeSelector";
import { isTestScopeEnabled } from "../../utils/env";
import { ALL_SCOPES } from "../../constants/scopes";
import "./StudentsPage.css";

const { Text } = Typography;

const ParentIcon: React.FC<{ assignedParent: boolean }> = ({
  assignedParent,
}) => {
  return (
    <span>
      {assignedParent ? (
        <UserOutlined className="parent-icon parent-icon--assigned" />
      ) : (
        <UserDeleteOutlined className="parent-icon parent-icon--missing" />
      )}
    </span>
  );
};

const StudentsPage: React.FC = () => {
  const { t } = useTranslation();
  const { access, list, filters, form, actions } = useStudentsController();
  // The scope filter is admin-only and hidden where test data is off (then
  // its state stays all-on, and it is neither shown nor counted).
  const showScope = access.isAdmin && isTestScopeEnabled();

  const columns: AppTableColumns<ChildWithParent> = [
    {
      title: t("students.table.name"),
      key: "name",
      render: (_, record) => (
        <span className="student-name">
          <ParentIcon assignedParent={record.assignedParent} />{" "}
          {record.firstName} {record.lastName}
        </span>
      ),
    },
    {
      title: t("students.table.grade"),
      dataIndex: "grade",
      key: "grade",
      width: 120,
      card: "meta",
      render: (grade: number) => GetGradeName(grade),
    },
    {
      title: t("students.table.groupTrack"),
      key: "groupTrack",
      width: 140,
      card: "aside",
      align: "center",
      render: (_, record) => (
        <GroupTrackTags
          groupNumber={record.groupNumber}
          trackNumber={record.trackNumber}
        />
      ),
    },
    // Production loads prod data only, so the column would always read prod.
    ...(isTestScopeEnabled()
      ? [
          {
            title: t("students.table.scope"),
            dataIndex: "scope",
            key: "scope",
            width: 100,
            render: (scope: Scope) => <ScopeTag scope={scope} />,
          },
        ]
      : []),
    {
      title: t("students.table.createdDate"),
      dataIndex: "createdAt",
      key: "createdAt",
      width: 120,
      render: (createdAt: string) =>
        new Date(createdAt).toLocaleDateString("he-IL"),
    },
    {
      title: t("students.page.createdByColumn"),
      dataIndex: "createdByName",
      key: "createdByName",
      render: (name: string | null) => name ?? "—",
    },
    {
      title: t("students.table.actions"),
      key: "actions",
      width: 60,
      render: (_, record) => {
        const menuItems: MenuProps["items"] = [
          actionMenuItem("edit", { onClick: () => form.openEdit(record) }),
          ...(access.canClaim(record)
            ? [
                {
                  key: "claim",
                  label: t("students.page.claimAction"),
                  icon: <UserOutlined />,
                  onClick: () => actions.claim(record.id),
                },
              ]
            : []),
          {
            type: "divider" as const,
          },
          actionMenuItem("delete", {
            label: t("students.page.removeButton"),
            onClick: () => {
              confirmDelete({
                entity: t("students.page.deleteEntity"),
                description: t("students.page.deleteConfirmDescription"),
                onOk: () => actions.remove(record.id),
              });
            },
          }),
        ];

        return (
          <Dropdown
            menu={{ items: menuItems }}
            trigger={["click"]}
            placement="bottomLeft">
            <Button
              type="text"
              icon={<MoreOutlined />}
              size="small"
              title={t("students.table.actions")}
            />
          </Dropdown>
        );
      },
    },
  ];

  // Check permissions
  if (!access.canManageRoster) {
    return (
      <div className="page-content">
        <Card>
          <Empty
            description={t("students.page.noPermission")}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </Card>
      </div>
    );
  }

  if (list.loading) {
    return <PageLoading />;
  }

  return (
    <div className="page-content">
      {/* FiltersBar lists items right to left: the first child is
          rightmost. On screen, right to left: grade, name search | Add,
          scope (admin). */}
      <FiltersBar
        // The grade and the scope are in a phone's sheet; the search stays on
        // the bar and is not counted.
        activeCount={
          (filters.grade === undefined ? 0 : 1) +
          (showScope && filters.scopes.length < ALL_SCOPES.length ? 1 : 0)
        }
        onClearAll={filters.clear}
        actions={
          <>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={form.openCreate}>
              {t("students.page.addButton")}
            </Button>
            {showScope && (
              <FilterPlace on="sheet" label={t("students.table.scope")}>
                <ScopeFilter
                  value={filters.scopes}
                  onChange={filters.setScopes}
                />
              </FilterPlace>
            )}
          </>
        }>
        {/* Listed right to left (the first child is rightmost): grade, then
            search. Actions, right to left: add, scope. On a phone only the
            search stays on the bar (FilterPlace); the rest is in the sheet. */}
        <FilterPlace on="sheet" label={t("students.table.grade")}>
          <Select
            value={filters.grade}
            onChange={filters.setGrade}
            placeholder={t("students.filter.allGrades")}
            allowClear
            className="filter-control--120">
            {GRADES.map(grade => (
              <Select.Option key={grade} value={grade}>
                {GetGradeName(grade)}
              </Select.Option>
            ))}
          </Select>
        </FilterPlace>
        <FilterPlace on="page">
          <StudentSearchSelector
            children={list.items}
            onChildAdded={actions.childAdded}
            onSearchChange={filters.setSearch}
            placeholder={t("students.search.placeholder")}
            className="filter-control--250"
            mode="filter"
            value={filters.search}
            defaultGrade={filters.grade || 1}
          />
        </FilterPlace>
      </FiltersBar>

      {list.error && (
        <div className="students-error">
          <Text type="danger">{list.error}</Text>
        </div>
      )}

      <Card>
        <AppTable
          columns={columns}
          dataSource={list.items}
          rowKey="id"
          pagination={{
            pageSize: 50,
            noun: t("common.table.noun.students"),
          }}
          locale={{
            emptyText: (
              <Empty
                description={t("students.page.noStudents")}
                image={Empty.PRESENTED_IMAGE_SIMPLE}>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={form.openCreate}>
                  {t("students.page.addFirstStudent")}
                </Button>
              </Empty>
            ),
          }}
        />
      </Card>

      <AppModal
        title={
          form.editing
            ? t("students.page.editModalTitle")
            : t("students.page.addModalTitle")
        }
        open={form.open}
        onCancel={form.close}>
        <ChildForm
          child={form.editing}
          onSubmit={form.editing ? actions.update : actions.create}
          onCancel={form.close}
          loading={form.loading}
          showScope={access.isAdmin}
          onDuplicateRedirect={actions.duplicateRedirect}
          canNavigateToEdit
        />
      </AppModal>
    </div>
  );
};

export default StudentsPage;
