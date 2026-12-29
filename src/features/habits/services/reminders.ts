export type ReminderPermission =
  | NotificationPermission
  | "unsupported";

export async function requestReminderPermission(): Promise<ReminderPermission> {
  if (!("Notification" in window)) {
    return "unsupported";
  }

  if (window.Notification.permission !== "default") {
    return window.Notification.permission;
  }

  return window.Notification.requestPermission();
}
