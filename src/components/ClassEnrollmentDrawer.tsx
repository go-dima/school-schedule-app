import React, { useEffect, useRef, useState } from "react";
import {
  Drawer,
  Typography,
  Tag,
  Empty,
  Alert,
  Spin,
  List,
  Descriptions,
  Space,
  Button,
  Divider,
  Select,
  Input,
  message,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PrinterOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { scheduleApi, classesApi } from "../services/api";
import { ScheduleService } from "../services/scheduleService";
import { StaffScheduleService } from "../services/staffScheduleService";
import { useStaffMembers } from "../hooks/useStaffMembers";
import type {
  ClassWithTimeSlot,
  EnrolledChild,
  ClassSlotWithTimeSlot,
} from "../types";
import { GRADES } from "../types";
import { GradesRangeTag } from "@/elements/GradesRangeTag";
import { AddedByTooltip } from "@/elements/AddedByTooltip";
import { GetGradeName } from "@/utils/grades";
import { GetDayName } from "@/utils/days";
import { printClassRoster } from "@/utils/printClassRoster";
import { trackEvent, AnalyticsEvent } from "../utils/analytics";
import { GroupTrackTags } from "./GroupTrackTags";
import { TeacherPicker } from "./TeacherPicker";
import { TextSearch } from "./TextSearch";
import { filterByText } from "@/utils/textSearch";
import { studentName } from "@/utils/personName";
import "./ClassEnrollmentDrawer.css";
import { ScopeTag } from "./ScopeTag";
import { isTestScopeEnabled } from "../utils/env";

const { Title, Text } = Typography;

// Shared layout for every inline-editable Descriptions row: value on the
// label-adjacent side, edit pencil pushed to the row's far edge.
const editableRowStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  width: "100%",
};

interface ClassEnrollmentDrawerProps {
  open: boolean;
  onClose: () => void;
  classInfo: ClassWithTimeSlot | null;
  onEdit: (classInfo: ClassWithTimeSlot) => void;
  onDelete: (classId: string) => void;
  canDelete?: boolean;
  onUpdated: (updatedClass: ClassWithTimeSlot) => void;
}

const ClassEnrollmentDrawer: React.FC<ClassEnrollmentDrawerProps> = ({
  open,
  onClose,
  classInfo,
  onEdit,
  onDelete,
  canDelete = true,
  onUpdated,
}) => {
  const { t } = useTranslation();
  const [children, setChildren] = useState<EnrolledChild[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rosterSearch, setRosterSearch] = useState("");
  const requestedClassId = useRef<string | null>(null);
  const { members: staffMembers, loading: staffMembersLoading } =
    useStaffMembers();

  // Mirrors `classInfo`, but updated optimistically by the inline-edit
  // fields below so the drawer reflects a save immediately instead of
  // waiting on the round trip through the parent's onUpdated callback.
  // Resynced whenever the parent hands us a different class (or a fresh
  // copy of the same one, e.g. after loadData()).
  const [localClassInfo, setLocalClassInfo] =
    useState<ClassWithTimeSlot | null>(classInfo);

  // Teacher, room, and grades each keep their own row-local edit toggle
  // (rather than Typography.Text's built-in `editable` prop) so the pencil
  // can be laid out independently of the value, pushed to the row's far edge.
  const [editingTeacher, setEditingTeacher] = useState(false);
  const [draftTeacher, setDraftTeacher] = useState("");
  const [editingRoom, setEditingRoom] = useState(false);
  const [draftRoom, setDraftRoom] = useState("");
  const [editingGrades, setEditingGrades] = useState(false);
  const [draftGrades, setDraftGrades] = useState<number[]>([]);

  useEffect(() => {
    setLocalClassInfo(classInfo);
    setEditingTeacher(false);
    setEditingRoom(false);
    setEditingGrades(false);
  }, [classInfo]);

  useEffect(() => {
    if (!open || !classInfo) return;

    const classId = classInfo.id;
    requestedClassId.current = classId;
    // Fresh search per open / class switch. Kept out of the [classInfo]
    // effect above so inline edits don't wipe what the user typed.
    setRosterSearch("");
    setLoading(true);
    setError(null);

    scheduleApi
      .getClassEnrolledChildren(classId)
      .then(result => {
        if (requestedClassId.current !== classId) return;
        setChildren(result);
      })
      .catch((err: unknown) => {
        if (requestedClassId.current !== classId) return;
        setError(
          err instanceof Error
            ? err.message
            : t("classManagement.page.dataLoadingError")
        );
      })
      .finally(() => {
        if (requestedClassId.current !== classId) return;
        setLoading(false);
      });
  }, [open, classInfo?.id]);

  // Shared save path for every inline-editable field: optimistic update,
  // persist, and either propagate the merged record up (on success) or
  // roll the optimistic change back and surface the error (on failure).
  const saveField = async (
    updates: Partial<
      Pick<
        ClassWithTimeSlot,
        "title" | "teacher" | "userId" | "room" | "grades"
      >
    >
  ) => {
    if (!localClassInfo) return;
    const previous = localClassInfo;
    const optimistic = { ...previous, ...updates };
    setLocalClassInfo(optimistic);
    try {
      await classesApi.updateClass(previous.id, updates);
      onUpdated(optimistic);
    } catch (err) {
      setLocalClassInfo(previous);
      message.error(
        err instanceof Error
          ? err.message
          : t("classManagement.page.classSaveError")
      );
    }
  };

  const handleTitleChange = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      message.error(t("form.class.nameRequired"));
      return;
    }
    saveField({ title: trimmed });
  };

  const startEditingTeacher = () => {
    if (!localClassInfo) return;
    setDraftTeacher(localClassInfo.teacher);
    setEditingTeacher(true);
  };

  const handleTeacherSave = () => {
    if (!localClassInfo) return;

    const trimmed = draftTeacher.trim();
    if (!trimmed) {
      message.error(t("form.class.teacherRequired"));
      return;
    }

    setEditingTeacher(false);
    // Same Linked Teacher rule as ClassForm: an exact staff display name
    // links the class, free text unlinks it, unchanged text keeps the link.
    const userId = StaffScheduleService.resolveTeacherUserId(
      trimmed,
      staffMembers,
      localClassInfo
    );
    if (
      trimmed === localClassInfo.teacher &&
      userId === (localClassInfo.userId ?? null)
    ) {
      return;
    }

    saveField({ teacher: trimmed, userId });
  };

  const startEditingRoom = () => {
    if (!localClassInfo) return;
    setDraftRoom(localClassInfo.room);
    setEditingRoom(true);
  };

  const handleRoomSave = () => {
    if (!localClassInfo) return;

    const trimmed = draftRoom.trim();
    setEditingRoom(false);
    if (trimmed === localClassInfo.room) return;

    saveField({ room: trimmed });
  };

  const startEditingGrades = () => {
    if (!localClassInfo) return;
    setDraftGrades(localClassInfo.grades);
    setEditingGrades(true);
  };

  const handleGradesSave = () => {
    if (!localClassInfo) return;

    const sortedGrades = [...draftGrades].sort((a, b) => a - b);
    if (sortedGrades.length === 0) {
      message.error(t("form.class.gradesRequired"));
      return;
    }

    setEditingGrades(false);

    const previousSorted = [...localClassInfo.grades].sort((a, b) => a - b);
    const unchanged =
      sortedGrades.length === previousSorted.length &&
      sortedGrades.every((grade, index) => grade === previousSorted[index]);
    if (unchanged) return;

    saveField({ grades: sortedGrades });
  };

  const visibleChildren = filterByText(children, rosterSearch, studentName);
  const isFiltering = visibleChildren.length !== children.length;

  const handlePrint = async () => {
    if (!localClassInfo) return;
    try {
      // The roster search is a temporary on-screen filter; print the full roster.
      await printClassRoster({ classInfo: localClassInfo, children });
      trackEvent(AnalyticsEvent.ClassRosterPrinted, {
        classId: localClassInfo.id,
      });
    } catch (err) {
      message.error(
        err instanceof Error
          ? err.message
          : t("classManagement.page.dataLoadingError")
      );
    }
  };

  // Earliest day/time first, matching the sort ClassManagementPage's own
  // table already uses for the class list itself.
  const sortedSlots = (cls: ClassWithTimeSlot): ClassSlotWithTimeSlot[] =>
    [...cls.slots].sort((a, b) =>
      a.dayOfWeek !== b.dayOfWeek
        ? a.dayOfWeek - b.dayOfWeek
        : a.timeSlot.startTime.localeCompare(b.timeSlot.startTime)
    );

  const renderTimeSlots = (cls: ClassWithTimeSlot) => {
    if (!cls.slots || cls.slots.length === 0) {
      return t("classManagement.table.noTimeSlot");
    }

    return (
      <Space direction="vertical" size={2}>
        {sortedSlots(cls).map(slot => {
          const timeRange = ScheduleService.formatTimeRange(
            slot.timeSlot.startTime,
            slot.timeSlot.endTime
          );
          return (
            <div key={`${slot.dayOfWeek}-${slot.timeSlotId}`}>
              {t("classManagement.table.dayPrefix", {
                dayName: GetDayName(slot.dayOfWeek),
              })}
              {timeRange && ` · ${timeRange}`} ({slot.timeSlot.name})
            </div>
          );
        })}
      </Space>
    );
  };

  return (
    <Drawer
      title={
        localClassInfo && (
          <Title
            level={4}
            style={{ margin: 0 }}
            editable={{ onChange: handleTitleChange }}>
            {localClassInfo.title}
          </Title>
        )
      }
      extra={
        localClassInfo && (
          // RTL: first child renders rightmost (print, edit, delete).
          <Space>
            <Button
              icon={<PrinterOutlined />}
              title={t("schedule.page.exportButton")}
              disabled={loading || children.length === 0}
              onClick={handlePrint}
            />
            <Button
              icon={<EditOutlined />}
              title={t("classManagement.table.editButton")}
              onClick={() => onEdit(localClassInfo)}
            />
            <Button
              danger
              icon={<DeleteOutlined />}
              title={t("classManagement.table.deleteButton")}
              disabled={!canDelete}
              onClick={() => onDelete(localClassInfo.id)}
            />
          </Space>
        )
      }
      placement="left"
      width={400}
      onClose={onClose}
      open={open}
      className="class-enrollment-drawer"
      styles={{ body: { padding: "16px" } }}>
      {localClassInfo && (
        <>
          <Descriptions
            size="small"
            column={1}
            bordered
            items={[
              {
                key: "teacher",
                label: t("classManagement.table.teacherColumn"),
                children: editingTeacher ? (
                  <TeacherPicker
                    autoFocus
                    members={staffMembers}
                    loading={staffMembersLoading}
                    value={draftTeacher}
                    onChange={value => setDraftTeacher(value ?? "")}
                    onBlur={handleTeacherSave}
                  />
                ) : (
                  <div style={editableRowStyle}>
                    <Text>{localClassInfo.teacher}</Text>
                    <Button
                      type="link"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={startEditingTeacher}
                    />
                  </div>
                ),
              },
              {
                key: "grades",
                label: t("classManagement.table.gradesColumn"),
                children: editingGrades ? (
                  <Select
                    mode="multiple"
                    autoFocus
                    style={{ width: "100%" }}
                    value={draftGrades}
                    onChange={setDraftGrades}
                    onBlur={handleGradesSave}
                    options={GRADES.map(grade => ({
                      value: grade,
                      label: GetGradeName(grade),
                    }))}
                  />
                ) : (
                  <div style={editableRowStyle}>
                    <GradesRangeTag
                      grades={localClassInfo.grades}
                      color="green"
                    />
                    <Button
                      type="link"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={startEditingGrades}
                    />
                  </div>
                ),
              },
              ...(localClassInfo.description
                ? [
                    {
                      key: "description",
                      label: t("classManagement.table.descriptionColumn"),
                      children: localClassInfo.description,
                    },
                  ]
                : []),
              {
                key: "room",
                label: t("classManagement.table.roomColumn"),
                children: editingRoom ? (
                  <Input
                    autoFocus
                    value={draftRoom}
                    onChange={e => setDraftRoom(e.target.value)}
                    onBlur={handleRoomSave}
                  />
                ) : (
                  <div style={editableRowStyle}>
                    <Text>
                      {localClassInfo.room ||
                        t("classManagement.table.roomNotSpecified")}
                    </Text>
                    <Button
                      type="link"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={startEditingRoom}
                    />
                  </div>
                ),
              },
              {
                key: "time",
                label: t("classManagement.table.timeColumn"),
                children: renderTimeSlots(localClassInfo),
              },
              {
                key: "type",
                label: t("classManagement.table.typeColumn"),
                children: (
                  // RTL: first child renders rightmost. Double, then type
                  // (left of it), then group/track (wraps below), the
                  // layout before #305.
                  <Space size="small" wrap>
                    {localClassInfo.isDouble && (
                      <Tag color="orange">
                        {t("classManagement.table.doubleLessonLabel")}
                      </Tag>
                    )}
                    <Tag color={localClassInfo.isMandatory ? "red" : "blue"}>
                      {localClassInfo.isMandatory
                        ? t("classManagement.table.mandatoryType")
                        : t("classManagement.table.electiveType")}
                    </Tag>
                    <GroupTrackTags
                      groupNumber={localClassInfo.groupNumber}
                      trackNumber={localClassInfo.trackNumber}
                    />
                  </Space>
                ),
              },
              ...(isTestScopeEnabled()
                ? [
                    {
                      key: "scope",
                      label: t("classManagement.table.environmentColumn"),
                      children: <ScopeTag scope={localClassInfo.scope} />,
                    },
                  ]
                : []),
            ]}
          />
          <Divider style={{ margin: "16px 0" }} />
        </>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: "20px" }}>
          <Spin />
        </div>
      ) : error ? (
        <Alert
          message={t("classManagement.page.dataLoadingError")}
          description={error}
          type="error"
          showIcon
        />
      ) : children.length === 0 ? (
        <Empty
          description={t("classManagement.enrollmentDrawer.noChildren")}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      ) : (
        <>
          {/* Caption first in the DOM: in RTL it renders on the right and the
              search on the left, at opposite edges of the drawer. */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              marginBottom: 12,
            }}>
            <Text>
              {isFiltering
                ? t("classManagement.enrollmentDrawer.filteredCount", {
                    shown: visibleChildren.length,
                    count: children.length,
                  })
                : t("schedule.enrollment.students", {
                    count: children.length,
                  })}
            </Text>
            <TextSearch
              mode="filter"
              items={children}
              getText={studentName}
              value={rosterSearch}
              onChange={setRosterSearch}
              placeholder={t("students.search.placeholder")}
              style={{ width: 180 }}
            />
          </div>
          <List
            bordered
            dataSource={visibleChildren}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={t(
                    "classManagement.enrollmentDrawer.noSearchResults"
                  )}
                />
              ),
            }}
            renderItem={child => (
              <List.Item key={child.id} className="roster-item">
                <Text className="roster-item-name">
                  {child.firstName} {child.lastName}
                </Text>
                <span className="roster-item-grade">
                  <Tag>{GetGradeName(child.grade)}</Tag>
                </span>
                <span className="roster-item-added-by">
                  <AddedByTooltip
                    displayName={child.addedByDisplayName}
                    firstName={child.addedByFirstName}
                    lastName={child.addedByLastName}
                    at={child.addedByAt}
                  />
                </span>
              </List.Item>
            )}
          />
        </>
      )}
    </Drawer>
  );
};

export default ClassEnrollmentDrawer;
