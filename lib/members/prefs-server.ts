import "server-only";
import { cookies } from "next/headers";
import { parseTextSize, parseTheme, TEXT_SIZE_COOKIE, THEME_COOKIE, type TextSize, type Theme } from "./prefs";

export async function readMemberPrefs(): Promise<{ theme: Theme; textSize: TextSize }> {
  const jar = await cookies();
  return { theme: parseTheme(jar.get(THEME_COOKIE)?.value), textSize: parseTextSize(jar.get(TEXT_SIZE_COOKIE)?.value) };
}
