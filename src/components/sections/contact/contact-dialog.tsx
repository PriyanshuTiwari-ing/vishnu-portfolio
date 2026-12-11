import { X } from 'lucide-react'
import { useId, type FormEvent } from 'react'

import { ClipDialog, DialogClose, DialogDescription, DialogTitle } from '@/components/layout/clip-dialog'
import { contact, profile } from '@/data/profile'
import { gsap } from '@/lib/gsap'
import { contactMotion } from '@/lib/motion-tokens'

interface ContactDialogProps {
  open: boolean
  onClose: () => void
}

const field =
  'type-body w-full border-0 border-b border-bone/60 bg-transparent py-3 text-bone placeholder:text-bone/60 focus-visible:border-bone focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone'

/**
 * Contact modal (REFERENCE_ANALYSIS.md §11): a blood-red panel at the left,
 * 40vw wide on desktop and full width on mobile, wiping up with a clip-path.
 * Its heading, links and form rise in after the wipe starts. Sending composes
 * an email to Vishnu in the visitor's mail app; nothing is posted elsewhere.
 */
export function ContactDialog({ open, onClose }: ContactDialogProps) {
  const id = useId()

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    const body = `${message}\n\n${name}${email ? ` <${email}>` : ''}`
    window.location.href = `mailto:${profile.email}?body=${encodeURIComponent(body)}`
  }

  return (
    <ClipDialog
      open={open}
      onRequestClose={onClose}
      openTween={contactMotion.modalOpen}
      closeTween={contactMotion.modalClose}
      intro={(panel) => {
        const { y, ...rest } = contactMotion.modalContent
        gsap.from(panel.querySelectorAll('[data-rise]'), { y, opacity: 0, ...rest })
      }}
      className="inset-y-0 left-0 flex w-full flex-col bg-blood p-8 text-bone min-[801px]:w-[40vw]"
    >
      <DialogClose
        aria-label={contact.form.close}
        className="absolute top-6 right-6 grid size-11 place-items-center rounded-full border border-bone/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone"
      >
        <X aria-hidden className="size-5" />
      </DialogClose>

      <DialogTitle data-rise className="type-section type-caps mt-16 pr-12">
        {contact.heading}
      </DialogTitle>
      <DialogDescription data-rise className="type-body mt-6 max-w-[48ch]">
        {contact.body}
      </DialogDescription>

      <ul data-rise className="type-small mt-6 flex flex-col gap-1">
        <li>
          <a className="underline-offset-4 hover:underline focus-visible:underline" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        </li>
        <li>
          <a className="underline-offset-4 hover:underline focus-visible:underline" href={profile.phoneHref}>
            {profile.phone}
          </a>
        </li>
      </ul>

      <form data-rise onSubmit={onSubmit} className="mt-10 flex flex-col gap-6 pb-8">
        <label className="flex flex-col">
          <span className="type-meta uppercase">{contact.form.name}</span>
          <input id={`${id}-name`} name="name" autoComplete="name" required className={field} />
        </label>
        <label className="flex flex-col">
          <span className="type-meta uppercase">{contact.form.email}</span>
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" required className={field} />
        </label>
        <label className="flex flex-col">
          <span className="type-meta uppercase">{contact.form.message}</span>
          <textarea id={`${id}-message`} name="message" rows={4} required className={`${field} resize-none`} />
        </label>
        <button
          type="submit"
          className="type-small mt-4 grid size-[100px] place-items-center self-start rounded-full bg-bone font-medium text-ink uppercase transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
        >
          {contact.form.submit}
        </button>
      </form>
    </ClipDialog>
  )
}
