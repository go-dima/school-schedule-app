import React, { useState } from "react";
import {
  AppAlert,
  AppButton,
  AppDrawer,
  Empty,
  FormFooter,
  Space,
  Tag,
  Typography,
  usePrimitivesMode,
} from "@/primitives";
import { useTranslation } from "react-i18next";
import { ScheduleService } from "@/services/scheduleService";
import { formatTimeRange } from "../utils/timeSlots";
import type {
  TimeSlot,
  ClassWithTimeSlot,
  ScheduleOverrideWithTimeSlot,
} from "@/types";
import CreateClassButton from "./CreateClassButton";
import ClassSelectionCard from "./ClassSelectionCard";
import { OverrideSelectionCard } from "./OverrideSelectionCard";
import "./ClassSelectionDrawer.css";
import { GetDayName } from "@/utils/days";

const { Title } = Typography;

/** What a select / unselect callback may answer: `false` or a throw is a
 * failure. The desktop drawer ignores the answer; the mobile sheet reads it. */
type ClassChangeResult = void | boolean | Promise<void | boolean>;

const succeeded = async (change: ClassChangeResult): Promise<boolean> => {
  try {
    return (await change) !== false;
  } catch {
    return false;
  }
};

interface ClassSelectionDrawerProps {
  open: boolean;
  onClose: () => void;
  timeSlot: TimeSlot;
  dayOfWeek: number;
  classes: ClassWithTimeSlot[];
  selectedClasses?: string[];
  draftPickedClassIds?: string[];
  lockedClassIds?: string[];
  onClassSelect?: (classId: string) => ClassChangeResult;
  onClassUnselect?: (classId: string) => ClassChangeResult;
  conflictingClasses?: ClassWithTimeSlot[];
  canSelectClasses?: boolean;
  isAdmin?: boolean;
  onCreateClass?: (timeSlotId: string, dayOfWeek: number) => void;
  timeSlots?: TimeSlot[]; // Add timeSlots for calculating double lesson ranges
  canCreateOverride?: boolean;
  onCreateOverride?: (timeSlotId: string, dayOfWeek: number) => void;
  overridesForSlot?: ScheduleOverrideWithTimeSlot[];
  onOverrideEdit?: (override: ScheduleOverrideWithTimeSlot) => void;
  onDeleteOverride?: (override: ScheduleOverrideWithTimeSlot) => void;
}

const ClassSelectionDrawer: React.FC<ClassSelectionDrawerProps> = ({
  open,
  onClose,
  timeSlot,
  dayOfWeek,
  classes,
  selectedClasses = [],
  draftPickedClassIds = [],
  lockedClassIds = [],
  onClassSelect,
  onClassUnselect,
  conflictingClasses = [],
  canSelectClasses = false,
  isAdmin = false,
  onCreateClass,
  timeSlots = [],
  canCreateOverride = false,
  onCreateOverride,
  overridesForSlot = [],
  onOverrideEdit,
  onDeleteOverride,
}) => {
  const { t } = useTranslation();
  const timeRange = formatTimeRange(timeSlot.startTime, timeSlot.endTime);

  // On a phone (ADR 0007) a tap marks a class and Confirm saves; on desktop a
  // tap saves at once. A view-only drawer has nothing to confirm.
  const mobile = usePrimitivesMode() === "mobile";
  const confirmMode = mobile && canSelectClasses;
  // `selectedClasses` may be the child's whole week; the sheet edits only
  // this slot's classes, so everything below works on `slotSaved`. A saved
  // class outside `classes` is never read, marked or written. (A saved
  // Double Lesson is listed in both of its slots, so it counts in each.)
  const slotIds = new Set(classes.map(cls => cls.id));
  const slotSaved = selectedClasses.filter(id => slotIds.has(id));
  const [pending, setPending] = useState<string[]>(slotSaved);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // A sheet that opens again starts from what is saved, with no old error.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPending(slotSaved);
      setSaving(false);
      setError(null);
    }
  }
  // The classes shown as chosen: the pending choice in confirm mode, else
  // what is saved.
  const chosen = confirmMode ? pending : selectedClasses;

  // Use passed timeSlots or extract from classes as fallback
  const allTimeSlots =
    timeSlots.length > 0
      ? timeSlots.sort((a, b) => a.startTime.localeCompare(b.startTime))
      : classes
          .flatMap(cls => cls.slots.map(slot => slot.timeSlot))
          .filter(
            (slot, index, self) =>
              self.findIndex(s => s.id === slot.id) === index
          )
          .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleClassToggle = (classId: string) => {
    const isSelected = selectedClasses.includes(classId);

    if (isSelected && onClassUnselect) {
      onClassUnselect(classId);
    } else if (!isSelected && onClassSelect) {
      onClassSelect(classId);
    }
  };

  const isLocked = (cls: ClassWithTimeSlot) =>
    cls.trackNumber !== null || lockedClassIds.includes(cls.id);

  // A pending mark: a tap on a marked class unmarks it, a tap on another
  // class replaces the mark (a slot holds one choice). A locked marked class
  // cannot be replaced, so then the other classes are greyed out.
  const handlePendingToggle = (classId: string) => {
    setError(null);
    setPending(prev =>
      prev.includes(classId) ? prev.filter(id => id !== classId) : [classId]
    );
  };

  const lockedMarked = chosen.some(id => {
    const cls = classes.find(c => c.id === id);
    return cls ? isLocked(cls) : lockedClassIds.includes(id);
  });

  // Confirm: remove what was unmarked, then add the new mark, from a snapshot
  // of what is saved now (each write refetches and changes the prop). The
  // first failure undoes the writes already made, newest first; the error
  // says whether the old choice is back.
  const handleConfirm = async () => {
    const saved = [...slotSaved];
    const removes = saved.filter(id => !pending.includes(id));
    const adds = pending.filter(id => !saved.includes(id));
    const believed = new Set(saved);
    const done: { op: "select" | "unselect"; id: string }[] = [];

    const write = async (op: "select" | "unselect", id: string) => {
      const change = op === "select" ? onClassSelect : onClassUnselect;
      const ok = await succeeded(change?.(id));
      if (ok) {
        done.push({ op, id });
        if (op === "select") believed.add(id);
        else believed.delete(id);
      }
      return ok;
    };

    setSaving(true);
    setError(null);
    let failed = false;
    for (const id of removes) {
      if (!(await write("unselect", id))) {
        failed = true;
        break;
      }
    }
    for (const id of failed ? [] : adds) {
      if (!(await write("select", id))) {
        failed = true;
        break;
      }
    }

    if (!failed) {
      setSaving(false);
      onClose();
      return;
    }

    const written = [...done];
    let restored = true;
    for (const step of written.reverse()) {
      const undo = step.op === "select" ? onClassUnselect : onClassSelect;
      if (await succeeded(undo?.(step.id))) {
        if (step.op === "select") believed.delete(step.id);
        else believed.add(step.id);
      } else {
        restored = false;
      }
    }
    setSaving(false);
    if (written.length === 0) {
      setError(t("schedule.drawer.saveFailed"));
      return;
    }
    setPending([...believed]);
    setError(
      t(
        restored
          ? "schedule.drawer.replaceFailedRestored"
          : "schedule.drawer.replaceFailedNotRestored"
      )
    );
  };

  const renderClassCard = (
    cls: ClassWithTimeSlot,
    isGrayedOut: boolean = false
  ) => (
    <ClassSelectionCard
      key={cls.id}
      cls={cls}
      isGrayedOut={isGrayedOut}
      isSelected={chosen.includes(cls.id)}
      isLocked={isLocked(cls)}
      hasConflict={conflictingClasses.some(conflict => conflict.id === cls.id)}
      canSelectClasses={canSelectClasses}
      onToggle={() =>
        confirmMode ? handlePendingToggle(cls.id) : handleClassToggle(cls.id)
      }
      allTimeSlots={allTimeSlots}
      isDraftPick={draftPickedClassIds.includes(cls.id)}
      showReason={mobile}
    />
  );

  // The sections follow what is saved, on both platforms, so a tap never
  // moves a card out from under the finger; the mark shows on the card.
  const selectedClassesInTimeSlot = classes.filter(cls =>
    selectedClasses.includes(cls.id)
  );
  const availableClasses = ScheduleService.orderClassesByPickStatus(
    classes.filter(cls => !selectedClasses.includes(cls.id)),
    new Set(draftPickedClassIds)
  );
  // Desktop: any selected class greys the rest out (unselect first). Confirm
  // mode: only a locked one does, since a tap replaces an unlocked mark.
  const greyOutAvailable = confirmMode
    ? lockedMarked
    : selectedClassesInTimeSlot.length > 0;
  const savedChoice = [...slotSaved].sort().join();
  const unchanged = savedChoice === [...pending].sort().join();

  return (
    <AppDrawer
      title={
        <div className="drawer-title">
          <Title level={4} className="title-flush">
            {canSelectClasses
              ? t("schedule.drawer.selectionTitle")
              : t("schedule.drawer.viewTitle")}
          </Title>
          <div className="time-slot-info">
            <Tag color="blue">
              {t("schedule.drawer.dayNamePrefix", {
                dayName: GetDayName(dayOfWeek),
              })}
            </Tag>
            <Tag color="green">{timeRange}</Tag>
            <Tag>{timeSlot.name}</Tag>
          </div>
        </div>
      }
      // Closing is ignored while Confirm is writing: a half-saved choice
      // must report its outcome.
      onClose={saving ? undefined : onClose}
      keyboard={saving ? false : undefined}
      maskClosable={saving ? false : undefined}
      open={open}
      footer={
        confirmMode ? (
          <FormFooter
            note={
              error ? (
                <AppAlert type="error" showIcon message={error} />
              ) : undefined
            }>
            <AppButton
              type="primary"
              loading={saving}
              disabled={unchanged}
              onClick={handleConfirm}>
              {t("common.ok")}
            </AppButton>
            <AppButton disabled={saving} onClick={onClose}>
              {t("common.actions.cancel")}
            </AppButton>
          </FormFooter>
        ) : undefined
      }
      className="class-selection-drawer rtl-drawer">
      <div className="drawer-content">
        {overridesForSlot.length > 0 && (
          <div className="override-selection-section">
            <Space direction="vertical" size="small">
              {overridesForSlot.map(o => (
                <OverrideSelectionCard
                  key={o.id}
                  override={o}
                  onEdit={onOverrideEdit}
                  onDelete={onDeleteOverride}
                />
              ))}
            </Space>
          </div>
        )}

        {classes.length === 0 ? (
          <Empty
            description={t("schedule.drawer.noClassesAvailable")}
            image={Empty.PRESENTED_IMAGE_SIMPLE}>
            {isAdmin && onCreateClass && (
              <CreateClassButton
                onCreateClass={onCreateClass}
                timeSlotId={timeSlot.id}
                dayOfWeek={dayOfWeek}
                className="empty-create-class"
              />
            )}
          </Empty>
        ) : (
          <Space direction="vertical" size="middle">
            {selectedClassesInTimeSlot.length > 0 && (
              <div className="selected-classes-section">
                <Title level={5}>
                  {t("schedule.drawer.selectedClassesSection")}
                </Title>
                <Space direction="vertical" size="small">
                  {selectedClassesInTimeSlot.map(cls =>
                    renderClassCard(cls, false)
                  )}
                </Space>
              </div>
            )}

            {availableClasses.length > 0 && (
              <div className="available-classes-section">
                <Title level={5}>
                  {selectedClassesInTimeSlot.length > 0
                    ? t("schedule.drawer.otherAvailableClasses")
                    : t("schedule.drawer.availableClasses")}
                </Title>
                <Space direction="vertical" size="small">
                  {availableClasses.map(cls =>
                    renderClassCard(cls, greyOutAvailable)
                  )}
                </Space>
              </div>
            )}

            {isAdmin && onCreateClass && (
              <CreateClassButton
                onCreateClass={onCreateClass}
                timeSlotId={timeSlot.id}
                dayOfWeek={dayOfWeek}
              />
            )}
          </Space>
        )}

        {/* Independent of the classes.length branch above -- a slot with no
            catalog classes at all is exactly one of the cases staff need to
            drop an override into, so this must not live only in the
            has-classes branch. Hidden once an override already exists here
            (see overridesForSlot section above): replacing a slot with a
            second override isn't a supported flow. */}
        {overridesForSlot.length === 0 &&
          canCreateOverride &&
          onCreateOverride && (
            // Orange matches the override lessons in the timetable.
            <AppButton
              color="orange"
              variant="solid"
              className="override-create-button"
              onClick={() => onCreateOverride(timeSlot.id, dayOfWeek)}
              block>
              {t("schedule.override.buttonLabel")}
            </AppButton>
          )}
      </div>
    </AppDrawer>
  );
};

export default ClassSelectionDrawer;
