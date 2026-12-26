import React from "react";
import { SCHOOL_DAYS } from "@/types";
import { GetDayName } from "@/utils/days";
import "./WeekStrip.css";

// Sunday to Thursday, each as its date number then its name, the selected
// day highlighted and today marked. RTL: Sunday renders rightmost.
export const WeekStrip: React.FC<{
  dates: Date[];
  selectedDay: number;
  /** Today's day, or null when today is not in this school week. */
  today: number | null;
  onSelect: (day: number) => void;
}> = ({ dates, selectedDay, today, onSelect }) => (
  <div className="week-strip" role="tablist">
    {SCHOOL_DAYS.map(day => {
      const selected = day === selectedDay;
      return (
        <button
          key={day}
          type="button"
          role="tab"
          aria-selected={selected}
          className={`week-strip-day${selected ? " is-selected" : ""}${
            day === today ? " is-today" : ""
          }`}
          onClick={() => onSelect(day)}>
          {/* RTL: the date number renders rightmost, then the day name. */}
          <span className="week-strip-date">{dates[day]?.getDate()}</span>
          <span className="week-strip-name">{GetDayName(day)}</span>
        </button>
      );
    })}
  </div>
);
