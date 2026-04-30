import type { IReadingSession } from "@/types/sessions";

/**
 * Trigger a browser download of a JSON object as a file.
 */
export function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Downloads the session data as a JSON file.
 */
export function exportSessionAsFile(session: IReadingSession): void {
  downloadJson(session, `session-${session.id.slice(0, 8)}.json`);
}
