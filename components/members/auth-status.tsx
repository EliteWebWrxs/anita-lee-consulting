import { AUTH_ERRORS, AUTH_NOTICES, authMessage } from "@/lib/auth/messages";

/** Shows the `?error=` / `?notice=` message from an auth redirect. */
export function AuthStatus({ error, notice }: { error?: unknown; notice?: unknown }) {
  const errorText = authMessage(AUTH_ERRORS, error);
  const noticeText = authMessage(AUTH_NOTICES, notice);
  return (
    <>
      {noticeText && <p role="status">{noticeText}</p>}
      {errorText && <p role="alert">{errorText}</p>}
    </>
  );
}
