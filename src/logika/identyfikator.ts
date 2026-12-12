/** UUID v4 z `crypto.getRandomValues`, bo `crypto.randomUUID` działa tylko przez https i na localhost, a aplikacja bywa otwierana przez http w sieci domowej. */
export function nowyIdentyfikator(): string {
  const bajty = crypto.getRandomValues(new Uint8Array(16));
  bajty[6] = (bajty[6]! & 0x0f) | 0x40;
  bajty[8] = (bajty[8]! & 0x3f) | 0x80;
  const hex = Array.from(bajty, (bajt) => bajt.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
