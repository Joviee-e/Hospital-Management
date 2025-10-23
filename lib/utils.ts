import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to merge Tailwind class names safely
 * (used by shadcn/ui and other Tailwind projects)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
