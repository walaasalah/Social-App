import { Bookmark } from "lucide-react";

export default function SavedBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
      <Bookmark size={12} aria-hidden="true" />
      Saved
    </span>
  );
}
