import * as DialogPrimitive from '@radix-ui/react-dialog'
import { useEffect, useRef, useState, type ReactNode } from 'react'

import { useLenis } from '@/hooks/use-lenis'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { gsap, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

interface Tween {
  duration: number
  ease: string
}

interface ClipDialogProps {
  open: boolean
  /** Called when the visitor asks to close (Escape, outside click, close button). */
  onRequestClose: () => void
  openTween: Tween
  closeTween: Tween
  /** clip-path the panel opens from and closes to. */
  from?: string
  to?: string
  /** Extra entrance motion for the content, run after the panel starts opening. */
  intro?: (panel: HTMLElement) => void
  className?: string
  overlayClassName?: string
  children: ReactNode
}

/**
 * A modal panel that wipes in with a clip-path, as the reference's contact
 * modal and case-study side bar do (REFERENCE_ANALYSIS.md §7, §11). Radix
 * Dialog supplies the focus trap, Escape, focus return and aria-modal; GSAP
 * owns the wipe. The panel stays mounted until its close wipe finishes, and
 * Lenis is stopped while it is open so the page underneath does not scroll.
 */
export function ClipDialog({
  open,
  onRequestClose,
  openTween,
  closeTween,
  from = 'inset(100% 0% 0% 0%)',
  to = 'inset(0% 0% 100% 0%)',
  intro,
  className,
  overlayClassName,
  children,
}: ClipDialogProps) {
  const [mounted, setMounted] = useState(open)
  const panel = useRef<HTMLDivElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const lenis = useLenis()
  const reduce = usePrefersReducedMotion()

  const [returnTo, setReturnTo] = useState<HTMLElement | null>(null)

  // Mount as soon as it opens; unmount only once the close wipe is done.
  // The trigger still has focus here (this render follows its event), so
  // remember it: focus goes back to it when the panel unmounts.
  if (open && !mounted) {
    setReturnTo(document.activeElement instanceof HTMLElement ? document.activeElement : null)
    setMounted(true)
  }

  useEffect(() => {
    if (!mounted) return
    lenis?.stop()
    return () => lenis?.start()
  }, [mounted, lenis])

  useGSAP(
    () => {
      const el = panel.current
      if (!mounted || !el) return
      if (open) {
        if (reduce) return
        gsap.fromTo(el, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', ...openTween })
        gsap.fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: openTween.duration * 0.6 })
        intro?.(el)
      } else if (reduce) {
        setMounted(false)
      } else {
        gsap.to(overlay.current, { opacity: 0, duration: closeTween.duration })
        gsap.to(el, { clipPath: to, ...closeTween, overwrite: true, onComplete: () => setMounted(false) })
      }
    },
    { dependencies: [open, mounted], revertOnUpdate: false },
  )

  return (
    <DialogPrimitive.Root open={mounted} onOpenChange={(next) => !next && onRequestClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay ref={overlay} className={cn('fixed inset-0 z-[4000] bg-ink/70', overlayClassName)} />
        <DialogPrimitive.Content
          ref={panel}
          data-lenis-prevent
          // While closing, ignore further dismiss attempts.
          onInteractOutside={(event) => !open && event.preventDefault()}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            returnTo?.focus({ preventScroll: true })
          }}
          className={cn('fixed z-[4001] overflow-y-auto overscroll-contain outline-none', className)}
        >
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Children must include a DialogTitle and a DialogDescription (Radix names the dialog by them). */
export const DialogClose = DialogPrimitive.Close
export const DialogTitle = DialogPrimitive.Title
export const DialogDescription = DialogPrimitive.Description
