import { Icon } from "@/components/ui/icon";
import { AUTH_ERRORS, AUTH_NOTICES, authMessage } from "@/lib/auth/messages";

/** The `?error=` / `?notice=` message from an auth redirect, as notice blocks above the form (6.2). */
export function AuthStatus({ error, notice }: { error?: unknown; notice?: unknown }) {
  const errorText = authMessage(AUTH_ERRORS, error);
  const noticeText = authMessage(AUTH_NOTICES, notice);
  if (!errorText && !noticeText) return null;
  return (
    <div className="mt-6 flex flex-col gap-3">
      {noticeText && <StatusBlock kind="status">{noticeText}</StatusBlock>}
      {errorText && <StatusBlock kind="alert">{errorText}</StatusBlock>}
    </div>
  );
}

/** A notice (role="status") or error (role="alert") block in member tokens. */
export function StatusBlock({ kind, children }: { kind: "status" | "alert"; children: React.ReactNode }) {
  return (
    <p
      role={kind}
      className={`notice flex gap-3 ${kind === "alert" ? "border-l-2 border-(--m-error) text-(--m-error)" : ""}`}
    >
      <Icon name={kind === "alert" ? "error" : "info"} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
