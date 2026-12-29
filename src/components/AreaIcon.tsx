import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  Building2,
  CalendarClock,
  Cpu,
  GraduationCap,
  Home,
  Languages,
  Plane,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import type { AreaIconName } from "@/config/areas";

const ICON_MAP: Record<AreaIconName, LucideIcon> = {
  sparkles: Sparkles,
  send: Send,
  "graduation-cap": GraduationCap,
  cpu: Cpu,
  "calendar-clock": CalendarClock,
  "building-2": Building2,
  plane: Plane,
  briefcase: Briefcase,
  languages: Languages,
  home: Home,
  users: Users,
};

interface AreaIconProps {
  name: AreaIconName;
  className?: string;
}

/** Renders the Lucide icon mapped to an area icon identifier. */
export function AreaIcon({ name, className = "h-4 w-4 shrink-0" }: AreaIconProps) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} aria-hidden="true" />;
}
