import {
  GraduationCap,
  UserPlus,
  ClipboardCheck,
  Megaphone,
} from "lucide-react";

const quickActions = [
  {
    id: 1,
    label: "Add Student",
    path: "/dashboard/students",
    icon: GraduationCap,
  },
  {
    id: 2,
    label: "Add Teacher",
    path: "/dashboard/teachers",
    icon: UserPlus,
  },
  {
    id: 3,
    label: "Take Attendance",
    path: "/dashboard/attendance",
    icon: ClipboardCheck,
  },
  {
    id: 4,
    label: "Send Announcement",
    path: "/dashboard/announcement",
    icon: Megaphone,
  },
];

export default quickActions;
