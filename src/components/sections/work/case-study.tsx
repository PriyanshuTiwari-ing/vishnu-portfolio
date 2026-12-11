import { ArrowLeft, ArrowUpRight } from 'lucide-react'

import { ClipDialog, DialogClose, DialogDescription, DialogTitle } from '@/components/layout/clip-dialog'
import { projectLabels, type Project } from '@/data/projects'
import { gsap } from '@/lib/gsap'
import { workMotion } from '@/lib/motion-tokens'

interface CaseStudyProps {
  project: Project | null
  open: boolean
  onClose: () => void
}

const linkClass =
  'type-small inline-flex items-center gap-2 rounded-full border border-bone/40 px-4 py-2 text-bone uppercase hover:bg-bone hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone'

/**
 * Case-study side bar (REFERENCE_ANALYSIS.md §7, opened from a work card):
 * the panel wipes up, its hero image opens from the centre, then the date,
 * title and text, tags and gallery rise in turn. Content is the project's
 * own record in src/data/projects.ts, with the live site's labels.
 */
export function CaseStudy({ project, open, onClose }: CaseStudyProps) {
  const intro = (panel: HTMLElement) => {
    const { sheetImage, sheetText, sheetTags, sheetGallery } = workMotion
    gsap.fromTo(panel.querySelector('[data-cs-hero]'), { clipPath: 'inset(50% 50% 50% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ...sheetImage })
    const { y: ty, ...text } = sheetText
    gsap.from(panel.querySelectorAll('[data-cs-text]'), { y: ty, opacity: 0, ...text })
    const { y: gy, scale, ...tags } = sheetTags
    gsap.from(panel.querySelectorAll('[data-cs-tag]'), { y: gy, scale, opacity: 0, ...tags })
    const { y: iy, ...gallery } = sheetGallery
    gsap.from(panel.querySelectorAll('[data-cs-gallery]'), { y: iy, opacity: 0, ...gallery })
  }

  const detail = project?.detail
  const tags = detail?.tags ?? []
  const second = detail?.screen ?? project?.mobile

  return (
    <ClipDialog
      open={open}
      onRequestClose={onClose}
      openTween={{ duration: workMotion.sheet.open, ease: workMotion.sheet.ease }}
      closeTween={{ duration: workMotion.sheet.close, ease: workMotion.sheet.ease }}
      to="inset(100% 0% 0% 0%)"
      intro={intro}
      className="inset-y-0 right-0 w-full bg-ink text-bone min-[801px]:w-[min(64vw,72rem)] min-[801px]:border-l min-[801px]:border-bone/15"
    >
      {project && (
        <article className="flex flex-col gap-8 p-6 min-[801px]:p-12">
          <DialogClose className={`${linkClass} self-start`}>
            <ArrowLeft aria-hidden className="size-4" />
            {projectLabels.back}
          </DialogClose>

          {project.card && (
            <div data-cs-hero className="overflow-hidden rounded-md">
              <img src={project.card.src} alt={project.card.alt} width={1280} height={720} className="h-auto w-full" />
            </div>
          )}

          <header className="flex flex-col gap-4">
            <p data-cs-text className="type-meta text-bone/70 uppercase">
              {project.kind}
              {project.kicker && <span className="ml-4 text-bone">{project.kicker}</span>}
            </p>
            <DialogTitle data-cs-text className="type-section type-caps text-bone">
              {project.title}
            </DialogTitle>
            <DialogDescription data-cs-text className="type-lead max-w-[48ch] text-bone">
              {project.description}
            </DialogDescription>
          </header>

          {tags.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag} data-cs-tag className="type-meta rounded-full bg-blood px-3 py-1 text-bone uppercase">
                  {tag}
                </li>
              ))}
            </ul>
          )}

          {(project.liveHref || project.githubHref) && (
            <div data-cs-text className="flex flex-wrap gap-3">
              {project.liveHref && (
                <a href={project.liveHref} target="_blank" rel="noreferrer" className={linkClass}>
                  {projectLabels.live}
                  <ArrowUpRight aria-hidden className="size-4" />
                </a>
              )}
              {project.githubHref && (
                <a href={project.githubHref} target="_blank" rel="noreferrer" className={linkClass}>
                  {projectLabels.github}
                  <ArrowUpRight aria-hidden className="size-4" />
                </a>
              )}
            </div>
          )}

          <dl data-cs-text className="grid gap-6 min-[801px]:grid-cols-3">
            {detail?.service && (
              <div>
                <dt className="type-meta text-bone/70 uppercase">{projectLabels.service}</dt>
                <dd className="type-body mt-2">{detail.service}</dd>
              </div>
            )}
            {detail?.role && (
              <div>
                <dt className="type-meta text-bone/70 uppercase">{projectLabels.role}</dt>
                <dd className="type-body mt-2">{detail.role}</dd>
              </div>
            )}
            {project.stack.length > 0 && (
              <div>
                <dt className="type-meta text-bone/70 uppercase">{projectLabels.tools}</dt>
                <dd className="mt-2">
                  <ul className="type-body flex flex-wrap gap-x-3">
                    {project.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>

          {detail?.summary && (
            <p data-cs-text className="type-body max-w-[64ch] text-bone">
              {detail.summary}
            </p>
          )}

          {second && (
            <div data-cs-gallery className="overflow-hidden rounded-md bg-bone/5 p-6">
              <img
                src={second.src}
                alt={second.alt}
                loading="lazy"
                width={390}
                height={844}
                className="mx-auto h-auto w-[min(100%,20rem)]"
              />
            </div>
          )}

          {detail?.reflection && (
            <p data-cs-gallery className="type-lead max-w-[48ch] text-bone">
              {detail.reflection}
            </p>
          )}
        </article>
      )}
    </ClipDialog>
  )
}
