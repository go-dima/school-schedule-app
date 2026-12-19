import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Table,
  Button,
  Tag,
  Space,
  Typography,
  message,
  Divider,
  Modal,
  Alert,
} from "antd";
import { UserOutlined, SettingOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { FiltersBar } from "../components/FiltersBar";
import { ToggleFilterGroup } from "../components/ToggleFilterGroup";
import { RoleTagPicker } from "../components/RoleTagPicker";
import { useAuth } from "../contexts/AuthContext";
import { ApiError, childrenApi, usersApi } from "../services/api";
import type {
  Child,
  ChildAccountLink,
  Scope,
  UserRoleData,
  UserRole,
  UserWithRoles,
} from "../types";
import { ChildAccountLinkPicker } from "../components/ChildAccountLinkPicker";
import {
  EMPTY_CHILD_LINK_DRAFT,
  childLinkValue,
  type ChildLinkDraft,
} from "../components/childAccountLink";
import { ROLE_TAG_COLORS } from "../constants/roleColors";
import { ALL_ROLES } from "../constants/roles";
import { validateRoleSet, type RoleSetError } from "../services/roleRules";
import { trackEvent, AnalyticsEvent } from "../utils/analytics";
import { isTestScopeEnabled } from "../utils/env";
import "./UserManagementPage.css";
import { ScopeFilter, ScopeSelect } from "../components/ScopeSelector";
import { ALL_SCOPES } from "../constants/scopes";
import { TextSearch } from "../components/TextSearch";
import { filterByText } from "@/utils/textSearch";
import { okFirstFooter } from "../components/modalFooter";

const ROLE_SET_ERROR_KEYS: Record<RoleSetError, string> = {
  noRoles: "userManagement.page.noRolesValidationError",
  exclusiveCombined: "userManagement.page.childExclusiveValidationError",
  elevatedWithoutBase: "userManagement.page.baseRoleValidationError",
};

const { Text } = Typography;

// Roles that make a user staff (and so give them a display name).
const STAFF_ROLES: UserRole[] = ["admin", "staff", "moderator"];

// A user's searchable names: first + last, and the display name.
const userNames = (user: UserWithRoles): string[] =>
  [
    [user.firstName, user.lastName].filter(Boolean).join(" "),
    user.displayName,
  ].filter((name): name is string => !!name);

// Joined with "\n" so a query can't match across the two names.
const userSearchName = (user: UserWithRoles) => userNames(user).join("\n");

// Postgres unique_violation: the display name belongs to someone else.
const UNIQUE_VIOLATION = "23505";

interface UserManagementPageProps {}

const UserManagementPage: React.FC<UserManagementPageProps> = () => {
  const { t } = useTranslation();
  const { user: currentUser, roleFlags } = useAuth();
  // Scope (test/prod) is admin-only and hidden in production, where test
  // users aren't fetched at all.
  const showScope = roleFlags.isAdmin && isTestScopeEnabled();
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  // Every role starts ON (toggled via ToggleFilterGroup below) -- semantically
  // equivalent to the old empty-array "no filter" default, but the UI always
  // shows each role's on/off state instead of hiding it behind a dropdown.
  const [roleFilter, setRoleFilter] = useState<UserRole[]>(ALL_ROLES);
  // Both scopes start ON, equivalent to "no filter" (as on StudentsPage).
  const [scopeFilter, setScopeFilter] = useState<Scope[]>([...ALL_SCOPES]);
  const [nameSearch, setNameSearch] = useState("");
  // Granting child needs a student record to link, as at approval.
  const [childLink, setChildLink] = useState<ChildLinkDraft>(
    EMPTY_CHILD_LINK_DRAFT
  );
  const [unlinkedStudents, setUnlinkedStudents] = useState<Child[]>([]);
  const [unlinkedLoading, setUnlinkedLoading] = useState(false);
  const needsChildLink =
    modalVisible &&
    selectedRoles.length === 1 &&
    selectedRoles[0] === "child" &&
    !selectedUser?.roles.some(role => role.role === "child" && role.approved);
  const childLinkComplete = childLinkValue(childLink) !== undefined;

  useEffect(() => {
    if (!needsChildLink) return;
    let cancelled = false;
    setUnlinkedLoading(true);
    childrenApi
      .getUnlinkedChildren()
      .then(students => {
        if (!cancelled) setUnlinkedStudents(students);
      })
      .catch(err => {
        if (!cancelled) {
          message.error(
            err instanceof Error
              ? err.message
              : t("pendingApprovals.childLink.loadError")
          );
        }
      })
      .finally(() => {
        if (!cancelled) setUnlinkedLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [needsChildLink, t]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      setUsers(await usersApi.getAllUsersWithRoles());
    } catch (error) {
      message.error(t("userManagement.page.loadError"));
    } finally {
      setLoading(false);
    }
  };

  // Admin-only RPC (admin_set_display_name): admins can't UPDATE other
  // users' rows directly. Blank clears the name.
  const handleDisplayNameChange = async (
    user: UserWithRoles,
    value: string
  ) => {
    const displayName = value.trim() || undefined;
    if (displayName === user.displayName) return;
    try {
      await usersApi.adminSetDisplayName(user.id, value);
      setUsers(prev =>
        prev.map(u => (u.id === user.id ? { ...u, displayName } : u))
      );
      message.success(t("userManagement.page.displayNameUpdated"));
    } catch (error) {
      message.error(
        error instanceof ApiError && error.code === UNIQUE_VIOLATION
          ? t("profile.page.displayNameTaken")
          : t("userManagement.page.displayNameError")
      );
    }
  };

  // Admin-only RPC (admin_set_user_scope): admins can't UPDATE other users'
  // rows directly, and a trigger stops anyone else from changing scope.
  const handleScopeChange = async (user: UserWithRoles, scope: Scope) => {
    if (scope === user.scope) return;
    try {
      await usersApi.adminSetUserScope(user.id, scope);
      setUsers(prev => prev.map(u => (u.id === user.id ? { ...u, scope } : u)));
      message.success(t("userManagement.page.scopeUpdated"));
    } catch (error) {
      message.error(t("userManagement.page.scopeError"));
    }
  };

  const handleManageRoles = (user: UserWithRoles) => {
    setSelectedUser(user);
    setSelectedRoles(
      user.roles.filter(role => role.approved).map(role => role.role)
    );
    setValidationError(null);
    setChildLink(EMPTY_CHILD_LINK_DRAFT);
    setModalVisible(true);
  };

  const toggleRole = (role: UserRole, checked: boolean) => {
    setValidationError(null);
    setSelectedRoles(prev =>
      checked ? [...prev, role] : prev.filter(r => r !== role)
    );
  };

  const grantRole = async (userId: string, role: UserRole) => {
    await usersApi.requestRole(userId, role);
    const userRoles = await usersApi.getUserRoles(userId);
    const newRole = userRoles.find(r => r.role === role && !r.approved);
    if (newRole) {
      await usersApi.approveRole(newRole.id);
    }
    if (role === "moderator") {
      trackEvent(AnalyticsEvent.ModeratorGranted);
    } else if (role === "admin") {
      trackEvent(AnalyticsEvent.AdminGranted);
    }
  };

  const revokeRole = async (role: UserRoleData) => {
    await usersApi.revokeApprovedRole(role.id);
    if (role.role === "moderator") {
      trackEvent(AnalyticsEvent.ModeratorRevoked);
    } else if (role.role === "admin") {
      trackEvent(AnalyticsEvent.AdminRevoked);
    }
  };

  const applyRoleChanges = async (
    user: UserWithRoles,
    desired: UserRole[],
    childLink: ChildAccountLink | undefined
  ) => {
    const current = user.roles
      .filter(role => role.approved)
      .map(role => role.role);

    const toAdd = desired.filter(role => !current.includes(role));
    const toRemove = user.roles.filter(
      role => role.approved && !desired.includes(role.role)
    );

    // child is exclusive (validateRoleSet), so granting it means every other
    // role goes. approve_child_account rejects while another approved role
    // remains, so those are revoked first; it then grants child and links
    // the student in one step.
    if (toAdd.includes("child")) {
      if (!childLink)
        throw new Error(t("pendingApprovals.childLink.incomplete"));
      for (const role of toRemove) await revokeRole(role);
      await usersApi.approveChildUser(user.id, childLink);
      return;
    }

    // Revoking child also clears the student link, and goes first so the
    // user is never child plus something else.
    if (toRemove.some(role => role.role === "child")) {
      await usersApi.unlinkChildUser(user.id);
    }

    for (const role of toAdd) await grantRole(user.id, role);
    for (const role of toRemove) {
      if (role.role !== "child") await revokeRole(role);
    }
  };

  const saveRoles = async () => {
    if (!selectedUser) return;

    const roleSetError = validateRoleSet(selectedRoles);
    if (roleSetError) {
      setValidationError(t(ROLE_SET_ERROR_KEYS[roleSetError]));
      return;
    }
    setValidationError(null);

    const isSelfDemotion =
      selectedUser.id === currentUser?.id &&
      selectedUser.roles.some(role => role.role === "admin" && role.approved) &&
      !selectedRoles.includes("admin");

    const performSave = async () => {
      setActionLoading(true);
      try {
        await applyRoleChanges(
          selectedUser,
          selectedRoles,
          childLinkValue(childLink)
        );
        message.success(
          t("userManagement.page.updateSuccess", { email: selectedUser.email })
        );
        trackEvent(AnalyticsEvent.UserRoleChanged, {
          roleCount: selectedRoles.length,
        });
        loadUsers(); // Reload the users list
        setModalVisible(false);
        setSelectedUser(null);
      } catch (error) {
        message.error(
          error instanceof Error
            ? error.message
            : t("userManagement.page.updateError")
        );
        // A partial apply may have already committed some grants/revokes to
        // the DB before the failure -- resync the table to actual DB state.
        loadUsers();
      } finally {
        setActionLoading(false);
      }
    };

    if (isSelfDemotion) {
      Modal.confirm({
        title: t("userManagement.page.selfDemotion.title"),
        content: t("userManagement.page.selfDemotion.description"),
        okText: t("userManagement.page.selfDemotion.confirmButton"),
        cancelText: t("common.buttons.cancel"),
        okButtonProps: { danger: true },
        onOk: performSave,
        footer: okFirstFooter,
      });
      return;
    }

    await performSave();
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Role and scope filters first: the name suggestions come from these.
  const roleScopeUsers = useMemo(
    () =>
      users.filter(
        user =>
          user.roles.some(role => roleFilter.includes(role.role)) &&
          scopeFilter.includes(user.scope)
      ),
    [users, roleFilter, scopeFilter]
  );

  const filteredUsers = useMemo(
    () => filterByText(roleScopeUsers, nameSearch, userSearchName),
    [roleScopeUsers, nameSearch]
  );

  // Each name once, so a suggestion fills in a single name.
  const nameSuggestions = useMemo(
    () => Array.from(new Set(roleScopeUsers.flatMap(userNames))),
    [roleScopeUsers]
  );

  const columns: ColumnsType<UserWithRoles> = [
    {
      title: t("userManagement.table.nameColumn"),
      key: "name",
      width: 110,
      sorter: (a, b) =>
        `${a.firstName || ""} ${a.lastName || ""}`
          .trim()
          .localeCompare(`${b.firstName || ""} ${b.lastName || ""}`.trim()),
      render: (_, record) => {
        const firstName = record.firstName || "";
        const lastName = record.lastName || "";
        const fullName = `${firstName} ${lastName}`.trim();

        return (
          <Space>
            <UserOutlined />
            {fullName ? (
              <Text strong>{fullName}</Text>
            ) : (
              <Text type="secondary">{t("userManagement.table.noName")}</Text>
            )}
          </Space>
        );
      },
    },
    {
      title: t("userManagement.table.displayNameColumn"),
      key: "displayName",
      width: 130,
      sorter: (a, b) =>
        (a.displayName || "").localeCompare(b.displayName || ""),
      render: (_, record) =>
        record.roles.some(
          role => role.approved && STAFF_ROLES.includes(role.role)
        ) ? (
          <Text
            editable={{
              tooltip: t("userManagement.table.editDisplayName"),
              onChange: value => handleDisplayNameChange(record, value),
            }}>
            {record.displayName || ""}
          </Text>
        ) : null,
    },
    {
      title: t("userManagement.table.emailColumn"),
      key: "email",
      width: 140,
      dataIndex: "email",
      sorter: (a, b) => a.email.localeCompare(b.email),
      render: (email: string) => (
        <Text copyable={{ tooltips: false }}>{email}</Text>
      ),
    },
    {
      title: t("userManagement.table.createdAtColumn"),
      key: "createdAt",
      width: 60,
      dataIndex: "createdAt",
      sorter: (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      defaultSortOrder: "descend",
      render: (date: string) => (
        <Text style={{ fontSize: "12px" }}>
          {new Date(date).toLocaleDateString("he-IL")}
        </Text>
      ),
    },
    {
      title: t("userManagement.table.lastSignInColumn"),
      key: "lastSignInAt",
      width: 60,
      dataIndex: "lastSignInAt",
      sorter: (a, b) =>
        new Date(a.lastSignInAt || 0).getTime() -
        new Date(b.lastSignInAt || 0).getTime(),
      render: (date?: string) => {
        if (!date) {
          return (
            <Text type="secondary" style={{ fontSize: "12px" }}>
              {t("userManagement.table.neverSignedIn")}
            </Text>
          );
        }

        const signInDate = new Date(date);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - signInDate.getTime());
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
        const diffMinutes = Math.floor(diffTime / (1000 * 60));

        let displayText = "";
        if (diffDays > 7) {
          displayText = signInDate.toLocaleDateString("he-IL");
        } else if (diffDays > 0) {
          displayText = t("userManagement.table.daysAgo", {
            count: diffDays,
          });
        } else if (diffHours > 0) {
          displayText = t("userManagement.table.hoursAgo", {
            count: diffHours,
          });
        } else if (diffMinutes > 0) {
          displayText = t("userManagement.table.minutesAgo", {
            count: diffMinutes,
          });
        } else {
          displayText = t("userManagement.table.now");
        }

        return (
          <Text
            style={{ fontSize: "12px" }}
            title={signInDate.toLocaleString("he-IL")}>
            {displayText}
          </Text>
        );
      },
    },
    {
      title: t("userManagement.table.rolesColumn"),
      key: "roles",
      width: 50,
      sorter: (a, b) =>
        a.roles
          .map(role => t(`roles.${role.role}`, role.role))
          .sort()
          .join(",")
          .localeCompare(
            b.roles
              .map(role => t(`roles.${role.role}`, role.role))
              .sort()
              .join(",")
          ),
      render: (_, record) => (
        <Space wrap>
          {record.roles.map(role => (
            <Tag
              key={role.id}
              color={ROLE_TAG_COLORS[role.role]}
              style={{
                opacity: role.approved ? 1 : 0.6,
                margin: "2px",
                fontSize: "12px",
              }}>
              {t(`roles.${role.role}`, role.role)}
              {!role.approved && t("userManagement.table.pendingSuffix")}
            </Tag>
          ))}
          {record.roles.length === 0 && (
            <Text type="secondary" style={{ fontSize: "12px" }}>
              {t("userManagement.table.noRoles")}
            </Text>
          )}
        </Space>
      ),
    },
    ...(showScope
      ? [
          {
            title: t("userManagement.table.scopeColumn"),
            key: "scope",
            width: 60,
            sorter: (a: UserWithRoles, b: UserWithRoles) =>
              a.scope.localeCompare(b.scope),
            render: (_: unknown, record: UserWithRoles) => (
              <ScopeSelect
                size="small"
                variant="borderless"
                value={record.scope}
                onChange={scope => handleScopeChange(record, scope)}
                popupMatchSelectWidth={false}
              />
            ),
          },
        ]
      : []),
    {
      title: t("userManagement.table.actionsColumn"),
      key: "actions",
      width: 90,
      align: "center",
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<SettingOutlined />}
            onClick={() => handleManageRoles(record)}>
            {t("userManagement.table.manageRolesButton")}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="page-content">
      <Alert
        message={t("userManagement.page.alertMessage")}
        description={t("userManagement.page.alertDescription")}
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <FiltersBar
        canRefresh
        onRefresh={loadUsers}
        refreshing={loading}
        disabled={loading}
        // Scope sits on the actions side, beside the refresh button.
        actions={
          showScope && (
            <ScopeFilter value={scopeFilter} onChange={setScopeFilter} />
          )
        }>
        {/* Listed right to left (the first child is rightmost): role
            toggles, name search | refresh (FiltersBar adds it first), scope. */}
        <ToggleFilterGroup<UserRole>
          value={roleFilter}
          onChange={setRoleFilter}
          options={ALL_ROLES.map(role => ({
            value: role,
            label: t(`roles.${role}`, role),
            color: ROLE_TAG_COLORS[role],
          }))}
        />
        <TextSearch<string>
          mode="filter"
          items={nameSuggestions}
          getText={name => name}
          value={nameSearch}
          onChange={setNameSearch}
          placeholder={t("userManagement.search.placeholder")}
          style={{ minWidth: 220 }}
        />
      </FiltersBar>

      <Table<UserWithRoles>
        columns={columns}
        dataSource={filteredUsers}
        rowKey="id"
        loading={loading}
        size="small"
        pagination={{
          pageSize: 50,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            t("userManagement.table.pagination", {
              start: range[0],
              end: range[1],
              total,
            }),
        }}
        locale={{
          emptyText: t("userManagement.table.emptyText"),
        }}
        scroll={{ x: 1170 }}
      />

      <Modal
        title={t("userManagement.modal.title")}
        open={modalVisible}
        onOk={saveRoles}
        onCancel={() => {
          setModalVisible(false);
          setSelectedUser(null);
          setValidationError(null);
        }}
        confirmLoading={actionLoading}
        okText={t("common.buttons.save")}
        cancelText={t("common.buttons.cancel")}
        okButtonProps={{
          disabled:
            selectedRoles.length === 0 ||
            (needsChildLink && !childLinkComplete),
        }}
        footer={(_, { OkBtn, CancelBtn }) => (
          // Left edge, like every footer; RTL: first child rightmost (save,
          // cancel, then any validation message).
          <Space className="form-footer">
            <OkBtn />
            <CancelBtn />
            {selectedRoles.length === 0 && (
              <Text type="danger" style={{ fontSize: 13 }}>
                {t("userManagement.page.noRolesValidationError")}
              </Text>
            )}
            {needsChildLink && !childLinkComplete && (
              <Text type="danger" style={{ fontSize: 13 }}>
                {t("pendingApprovals.childLink.incomplete")}
              </Text>
            )}
          </Space>
        )}>
        <p>
          {t("userManagement.modal.description")}{" "}
          <strong>{selectedUser?.email}</strong>:
        </p>
        <div style={{ marginBottom: 16 }}>
          <RoleTagPicker
            roles={ALL_ROLES}
            selected={selectedRoles}
            onToggle={toggleRole}
          />
        </div>
        {needsChildLink && (
          <div style={{ marginBottom: 16 }}>
            <Divider orientation="right" plain>
              <Text strong>{t("pendingApprovals.childLink.title")}</Text>
            </Divider>
            <Text
              type="secondary"
              style={{ display: "block", marginBottom: 12 }}>
              {t("pendingApprovals.childLink.description")}
            </Text>
            <ChildAccountLinkPicker
              students={unlinkedStudents}
              value={childLink}
              onChange={setChildLink}
              loading={unlinkedLoading}
              disabled={actionLoading}
            />
          </div>
        )}
        {validationError && (
          <Alert
            message={validationError}
            type="error"
            showIcon
            style={{ marginTop: 8 }}
          />
        )}
      </Modal>
    </div>
  );
};

export default UserManagementPage;
