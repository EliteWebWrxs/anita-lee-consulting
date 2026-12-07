import { ContentText } from "@/components/content/needed";
import { Icon } from "@/components/ui/icon";
import { isSlotRenderable } from "@/lib/content/needed";

/** List with teal checks ("for you if") or ink-muted dashes ("not for you if"). [NEEDED]-only items drop out in production. */
export function CheckList({ items, mark = "check", className }: { items: string[]; mark?: "check" | "dash"; className?: string }) {
  const shown = items.filter((item) => isSlotRenderable(item));
  if (shown.length === 0) return null;
  return (
    <ul className={`flex flex-col gap-4 ${className ?? ""}`}>
      {shown.map((item) => (
        <li key={item} className="flex gap-3">
          <Icon name={mark} size={24} className={mark === "check" ? "text-teal [[data-tone=dark]_&]:text-aqua" : "text-ink-muted"} />
          <span>
            <ContentText text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}
