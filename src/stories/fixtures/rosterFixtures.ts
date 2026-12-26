import type { EnrolledChild } from "@/types";
import { mockStudents } from "./studentFixtures";

// A class roster for stories: the fixture students, one with a long name,
// each added by the same person.
export const roster: EnrolledChild[] = [
  ...mockStudents,
  {
    ...mockStudents[0],
    id: "student-long",
    firstName: "נועה-שרה-רחל-אביגיל",
    lastName: "לוי-כהן-אברהם-בן-דוד",
  },
].map(child => ({
  ...child,
  addedByUserId: "user-1",
  addedByFirstName: "אורית",
  addedByLastName: "שמש",
  addedByDisplayName: "אורית שמש",
  addedByAt: "2026-09-01T08:00:00Z",
}));
