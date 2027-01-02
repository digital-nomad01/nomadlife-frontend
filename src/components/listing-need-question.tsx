'use client'

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { submitListingNeed } from "@/app/actions"
import { trackEvent } from "@/lib/analytics"

const OPTIONS: { value: string; label: string }[] = [
  { value: 'wifi_speed', label: 'Wi-Fi speed' },
  { value: 'backup_power', label: 'Backup power' },
  { value: 'price', label: 'Price' },
  { value: 'quiet', label: 'How quiet it is' },
  { value: 'hours', label: 'Opening hours' },
  { value: 'other', label: 'Something else' },
]

const storageKey = (spaceId: string) => `nomadlife:need-answered:${spaceId}`

/**
 * One-tap question on each listing: "What do you need to know before working here?"
 * Answers go to Supabase (listing_needs) and a GA event, so the weekly review
 * can see which details visitors miss most.
 */
export default function ListingNeedQuestion({ spaceId, spaceName }: { spaceId: string; spaceName: string }) {
  const [state, setState] = useState<'ask' | 'other' | 'sending' | 'done' | 'error'>('ask')
  const [detail, setDetail] = useState('')

  useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey(spaceId))) setState('done')
    } catch {
      // storage can be blocked; just ask again
    }
  }, [spaceId])

  const send = async (need: string, text?: string) => {
    setState('sending')
    const result = await submitListingNeed({ spaceId, need, detail: text })
    if (!result.success) {
      setState('error')
      return
    }
    trackEvent('listing_need', { need, space_id: spaceId, space_name: spaceName })
    try {
      window.localStorage.setItem(storageKey(spaceId), need)
    } catch {}
    setState('done')
  }

  return (
    <section className="mb-8 rounded-lg border border-gray-200 bg-gray-50 p-5" aria-live="polite">
      {state === 'done' ? (
        <p className="text-gray-700">Thanks! That helps us decide what to add to listings next.</p>
      ) : (
        <>
          <h2 className="mb-3 font-semibold text-gray-900">What do you need to know before working here?</h2>
          {state === 'other' ? (
            <form
              className="flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault()
                send('other', detail)
              }}
            >
              <input
                type="text"
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                maxLength={200}
                placeholder="Tell us in a few words"
                aria-label="What else do you need to know?"
                className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
                autoFocus
              />
              <Button type="submit" className="bg-coral-500 hover:bg-coral-600 text-white">
                Send
              </Button>
            </form>
          ) : (
            <div className="flex flex-wrap gap-2">
              {OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={state === 'sending'}
                  onClick={() => (option.value === 'other' ? setState('other') : send(option.value))}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          )}
          {state === 'error' && (
            <p className="mt-2 text-sm text-red-600">Something went wrong. Please try again.</p>
          )}
        </>
      )}
    </section>
  )
}
