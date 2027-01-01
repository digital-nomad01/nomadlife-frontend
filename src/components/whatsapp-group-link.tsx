'use client'

import { WHATSAPP_GROUP_URL } from "@/config/site"
import { trackWhatsAppGroup } from "@/lib/analytics"

/** Link to the NomadLife WhatsApp group that counts taps. Usable from server components. */
export default function WhatsAppGroupLink({
  from,
  children,
  className,
}: {
  from: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <a
      href={WHATSAPP_GROUP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => trackWhatsAppGroup(from)}
    >
      {children}
    </a>
  )
}
