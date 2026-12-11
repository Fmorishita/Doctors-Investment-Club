// Meta Pixel en el navegador. Si no hay NEXT_PUBLIC_META_PIXEL_ID, no hace nada.
type Fbq = (...args: unknown[]) => void;

export function track(event: string, params: Record<string, unknown> = {}, eventId?: string) {
  if (typeof window === "undefined") return;
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  if (!fbq) return;
  const standard = ["Lead", "Contact", "ViewContent", "CompleteRegistration", "Schedule"];
  const kind = standard.includes(event) ? "track" : "trackCustom";
  if (eventId) fbq(kind, event, params, { eventID: eventId });
  else fbq(kind, event, params);
}
