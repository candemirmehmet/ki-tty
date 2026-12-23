// Which window errors the shell lets pass. No DOM access beyond DOMException, so a test runs it without a page.

/**
 * True for a harmless browser error that must not send her Home: audio the browser refused or interrupted
 * (AbortError, NotAllowedError), Chrome's "ResizeObserver loop" note, and a cross-origin "Script error."
 * without an error object (an extension, never the app).
 */
export function isBenignError(e: { readonly message?: string; readonly error?: unknown; readonly reason?: unknown }): boolean {
  const { reason, message } = e;
  if (typeof DOMException !== "undefined" && reason instanceof DOMException && (reason.name === "AbortError" || reason.name === "NotAllowedError")) return true;
  if (typeof message === "string" && message.startsWith("ResizeObserver loop")) return true;
  if (message === "Script error." && e.error == null) return true;
  return false;
}
