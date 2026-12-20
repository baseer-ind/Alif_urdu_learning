// Server log text for a failed Google call: the key removed, anything that looks like
// a Google API key masked, and the length bounded. Request bodies (recordings, text)
// are never passed here.
export function safeProviderMessage(message: string, key: string): string {
  return message
    .split(key).join('[redacted]')
    .split(encodeURIComponent(key)).join('[redacted]')
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted]')
    .replace(/\s+/g, ' ')
    .slice(0, 300);
}
