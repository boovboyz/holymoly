import type { User } from "@/lib/types";
import type { ClassValue } from "clsx";

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function getCurrentUser(): User {
  // Placeholder user data
  return {
    id: 1,
    name: "Alice Johnson",
    email: "alice@company.com",
    isSystemAdmin: true,
    groups: [
      { groupId: 1, groupName: "Engineering", role: "admin" },
      { groupId: 2, groupName: "Sales", role: "viewer" },
    ],
  };
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString();
}
