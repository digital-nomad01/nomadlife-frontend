// Small wrapper around Google Analytics (gtag) events.
// Does nothing when analytics isn't loaded (no NEXT_PUBLIC_GA_MEASUREMENT_ID),
// so it is always safe to call.

type EventParams = Record<string, string | number | boolean | undefined>

export type ContactChannel =
  | 'phone'
  | 'email'
  | 'website'
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'directions'
  | 'contact_button'

export function trackEvent(name: string, params: EventParams = {}) {
  if (typeof window === 'undefined') return
  const gtag = (window as any).gtag
  if (typeof gtag !== 'function') return
  try {
    gtag('event', name, params)
  } catch {
    // never let analytics break the page
  }
}

/** A visitor tapped a way to reach a listed space. */
export function trackContactClick(
  channel: ContactChannel,
  space: { id: string | number; name: string }
) {
  trackEvent('contact_click', {
    channel,
    space_id: String(space.id),
    space_name: space.name,
  })
}

/** A visitor tapped "List Your Space". */
export function trackListYourSpace(from: string) {
  trackEvent('list_your_space_click', { from })
}

/** A visitor tapped a link to join the NomadLife WhatsApp group. */
export function trackWhatsAppGroup(from: string) {
  trackEvent('whatsapp_group_click', { from })
}
