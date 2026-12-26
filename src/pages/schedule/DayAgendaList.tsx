import React from "react";
import { useTranslation } from "react-i18next";
import { Card } from "antd";
import { LeftOutlined } from "@ant-design/icons";
import { MobileLessonCard } from "../../components/lessonCard/MobileLessonCard";
import {
  classLesson,
  overrideLesson,
} from "../../components/lessonCard/lessonCardModel";
import {
  getTimeSlotDisplayInfo,
  isBreakTimeSlot,
  isMeetingTimeSlot,
} from "../../utils/timeSlots";
import type { TimeSlot } from "@/types";
import type { AgendaEntry } from "./dayAgenda";
// Same cell and card styles as the desktop grid.
import "../../components/ScheduleTable.css";
import "./DayAgendaList.css";

// One school day as a vertical list: the time on the right (RTL), and
// beside it the same cell the desktop grid shows for that day and slot.
// Read only, unless `onSlotTap` is given: then a lesson row (a selected
// class, or classes on offer) is a button that opens the class-selection
// sheet, and a conflicting row says why in text. Breaks, meetings, overrides
// and slots with nothing on offer never open it. Like the desktop grid,
// cards carry no lock marks.
export const DayAgendaList: React.FC<{
  entries: AgendaEntry[];
  onSlotTap?: (timeSlot: TimeSlot) => void;
}> = ({ entries, onSlotTap }) => {
  const { t } = useTranslation();

  const optionCountText = (count: number) =>
    count === 1
      ? t("schedule.table.oneClass")
      : t("schedule.table.multipleClasses", { count });

  const cell = (entry: AgendaEntry) => {
    switch (entry.kind) {
      case "overrides":
        return (
          <div className="schedule-cell selected-classes">
            {entry.overrides.map(o => (
              <MobileLessonCard key={o.id} lesson={overrideLesson(o)} />
            ))}
          </div>
        );
      // A brief: no mandatory or double-lesson tint on the cell (the grid
      // has it); only a conflict is marked.
      case "selected":
        return (
          <div
            className={`schedule-cell selected-classes${
              entry.hasConflict ? " conflict" : ""
            }`}
            title={
              entry.hasConflict
                ? t("schedule.table.conflictTooltip")
                : undefined
            }>
            {entry.classes.map(cls => (
              <MobileLessonCard
                key={cls.id}
                lesson={classLesson(cls, {
                  isContinuation: entry.continuationIds.includes(cls.id),
                })}
              />
            ))}
          </div>
        );
      case "nonLesson": {
        const info = getTimeSlotDisplayInfo(entry.timeSlot);
        return (
          <div
            className={`schedule-cell ${info.cssClass}`}
            title={info.description}>
            <Card size="small" className="non-lesson-card">
              <div className="non-lesson-content">
                <div className="slot-name">{entry.timeSlot.name}</div>
                {!isBreakTimeSlot(entry.timeSlot) &&
                  !isMeetingTimeSlot(entry.timeSlot) && (
                    <div className="slot-description">{info.description}</div>
                  )}
              </div>
            </Card>
          </div>
        );
      }
      case "unselected":
        return (
          <div className="schedule-cell multiple">
            <Card size="small" className="class-card">
              <div className="multiple-classes">
                <div className="class-count">
                  {optionCountText(entry.optionCount)}
                </div>
              </div>
            </Card>
          </div>
        );
      case "empty":
        return (
          <div className="schedule-cell empty">
            {t("schedule.table.noClasses")}
          </div>
        );
    }
  };

  // A tappable row: the cell, the reason when it conflicts, and a chevron at
  // the reading end (left in RTL). Not a <button>: the cell holds cards.
  const tappableCell = (
    entry: Extract<AgendaEntry, { kind: "selected" | "unselected" }>,
    tap: (timeSlot: TimeSlot) => void
  ) => {
    const content =
      entry.kind === "selected"
        ? entry.classes.map(cls => cls.title).join(", ")
        : optionCountText(entry.optionCount);
    return (
      <div
        className="day-agenda-cell day-agenda-cell--tap"
        role="button"
        tabIndex={0}
        // The label replaces the children's text, so it carries the
        // conflict reason too.
        aria-label={[
          `${entry.timeSlot.startTime.slice(0, 5)} ${content}`,
          entry.kind === "selected" && entry.hasConflict
            ? t("schedule.table.conflictTooltip")
            : null,
        ]
          .filter(Boolean)
          .join(". ")}
        onClick={() => tap(entry.timeSlot)}
        onKeyDown={e => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            tap(entry.timeSlot);
          }
        }}>
        <div className="day-agenda-cell-body">
          {cell(entry)}
          {entry.kind === "selected" && entry.hasConflict && (
            <div className="day-agenda-note">
              {t("schedule.table.conflictTooltip")}
            </div>
          )}
        </div>
        <LeftOutlined className="day-agenda-chevron" aria-hidden />
      </div>
    );
  };

  return (
    <ol className="day-agenda">
      {entries.map(entry => {
        const compact = entry.kind === "nonLesson";
        return (
          <li
            key={entry.timeSlot.id}
            className={`day-agenda-row${compact ? " is-compact" : ""}`}>
            <div className="day-agenda-time">
              {entry.timeSlot.startTime.slice(0, 5)}
            </div>
            {onSlotTap &&
            (entry.kind === "selected" || entry.kind === "unselected") ? (
              tappableCell(entry, onSlotTap)
            ) : (
              <div className="day-agenda-cell">{cell(entry)}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
};
