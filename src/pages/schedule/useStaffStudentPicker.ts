import { useAuth } from "@/contexts/AuthContext";
import { useAllChildrenContext } from "@/contexts/AllChildrenContext";
import { ScheduleService } from "@/services/scheduleService";
import type { Child } from "@/types";

// The student a staff viewer picked on the Schedule page: whether this viewer
// acts as staff, the roster (AllChildrenContext), and select / add. Grade
// follows the picked student through `setGrade`. The Group/Track update stays
// in useChildScheduleController (it needs the catalog and selections, which
// load after this hook), built from `updateChild` and `setSelected`.
export function useStaffStudentPicker({
  setGrade,
}: {
  setGrade: (grade: number | undefined) => void;
}) {
  const { roleFlags, permissions } = useAuth();
  const {
    children: list,
    loading,
    selectedChild: selected,
    setSelectedChild: setSelected,
    updateChild,
  } = useAllChildrenContext();

  // False for a staff+parent user, who acts as a parent here (#192);
  // `isStaff` alone means "holds the role".
  const active = ScheduleService.actsAsStaffInStudentView({
    isStaff: roleFlags.isStaff,
    canPickSchedule: permissions.canPickSchedule,
  });

  const select = (childId: string | undefined) => {
    if (!childId) {
      setSelected(undefined);
      return;
    }
    const child = list.find(c => c.id === childId);
    if (child) {
      // Use React's batching by updating states together
      setSelected(child);
      setGrade(child.grade);
    } else {
      setSelected(undefined);
    }
  };

  // A new student created via StudentSearchSelector is auto-selected.
  const add = (newChild: Child) => {
    setSelected(newChild);
    setGrade(newChild.grade);
  };

  return {
    active,
    selected,
    list,
    loading,
    select,
    add,
    updateChild,
    setSelected,
  };
}
