import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ScheduleTabsBar } from "../../components/ScheduleTabsBar";
import type { ScheduleTab } from "./scheduleView";

const LABEL_KEYS: Record<ScheduleTab, string> = {
  student: "schedule.page.labels.studentView",
  mine: "schedule.page.labels.myView",
  staff: "schedule.page.labels.staffView",
};

/**
 * The schedule page's view tabs (students, my schedule, staff), shared by the
 * desktop page and the mobile staff view: `ScheduleTabsBar` with one label per
 * tab. RTL: the first tab renders rightmost. The caller decides whether to
 * show it at all (`tabs` from `scheduleTabs`).
 */
export function ScheduleViewTabs({
  tabs,
  tab,
  onChange,
  extra,
}: {
  tabs: ScheduleTab[];
  tab: ScheduleTab;
  onChange: (tab: ScheduleTab) => void;
  /** Actions at the end of the bar (refresh, print). */
  extra?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <ScheduleTabsBar
      activeKey={tab}
      onChange={key => onChange(key as ScheduleTab)}
      items={tabs.map(key => ({ key, label: t(LABEL_KEYS[key]) }))}
      extra={extra}
    />
  );
}
