export const SHORTCUT_NAME = "Add Tasks to Reminders";

export function buildShortcutUrl(name: string, text: string) {
  return `shortcuts://run-shortcut?name=${encodeURIComponent(name)}&input=text&text=${encodeURIComponent(
    text
  )}`;
}

export function runShortcutWithText(text: string, name: string = SHORTCUT_NAME) {
  const url = buildShortcutUrl(name, text);
  // Attempt to open the Apple Shortcuts app
  try {
    window.location.href = url;
  } catch {
    // Fallback for some browsers
    window.open(url, "_self");
  }
}
