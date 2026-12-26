'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { projects, projectIndex } from '@/content/projects'
import { getIndexedProjectMedia, getProjectMedia } from '@/content/media'
import { ProjectDossierDrawer, type DossierEntry } from './ProjectDossierDrawer'

const CATEGORIES = ['All', 'Robotics', 'Embedded', 'Industrial', 'Software'] as const
type Category = (typeof CATEGORIES)[number]

const INDEX_GROUP_CATEGORIES: Record<string, Category> = {
  'Robotics and physical systems': 'Robotics',
  'Software and AI platforms': 'Software',
  'Industrial and automotive delivery': 'Industrial',
}

export function buildAllProjectDossiers(): readonly DossierEntry[] {
  const caseEntries: DossierEntry[] = projects.map((project) => {
    const media = getProjectMedia(project.slug)
    return {
      id: project.slug,
      kind: 'case-study',
      title: project.title,
      category: project.category,
      status: project.status,
      summary: project.proof,
      media: media.image,
      video: media.video,
      href: `/work/${project.slug}/`,
      project,
    }
  })

  const indexEntries: DossierEntry[] = projectIndex.flatMap((group) => {
    const category = INDEX_GROUP_CATEGORIES[group.group] ?? 'Industrial'
    return group.items.map((item) => ({
      id: item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      kind: 'indexed' as const,
      title: item.title,
      category: category === 'All' ? 'Industrial' : category,
      status: group.group,
      summary: item.summary,
      media: getIndexedProjectMedia(item.title),
      href: item.href ?? `/work/?q=${encodeURIComponent(item.title)}`,
    }))
  })

  return [...caseEntries, ...indexEntries]
}

export function ProjectShowcaseGrid() {
  const allEntries = useMemo(() => buildAllProjectDossiers(), [])
  const [category, setCategory] = useState<Category>('All')
  const [scope, setScope] = useState<'case-studies' | 'all'>('case-studies')
  const [activeDossier, setActiveDossier] = useState<DossierEntry | null>(null)

  const filtered = useMemo(
    () =>
      allEntries.filter((item) => {
        if (scope === 'case-studies' && item.kind !== 'case-study') return false
        return category === 'All' || item.category === category
      }),
    [allEntries, category, scope],
  )

  return (
    <div className="project-showcase">
      <div className="showcase-controls js-only">
        <div className="segmented" role="group" aria-label="Filter home projects by discipline">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="segmented" role="group" aria-label="Filter by project depth">
          <button
            type="button"
            aria-pressed={scope === 'case-studies'}
            onClick={() => setScope('case-studies')}
          >
            Case studies ({projects.length})
          </button>
          <button
            type="button"
            aria-pressed={scope === 'all'}
            onClick={() => setScope('all')}
          >
            All verified ({allEntries.length})
          </button>
        </div>
      </div>

      <p className="result-count" role="status">
        {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
      </p>

      <div className="card-grid compact" data-testid="showcase-grid">
        {filtered.map((entry) => (
          <article className="project-card showcase-card" key={entry.id} data-project={entry.id}>
            <span className="discipline">{entry.category}</span>
            <h3 id={`title-${entry.id}`}>
              {entry.project ? (
                <Link href={`/work/${entry.project.slug}/`} prefetch={false}>
                  {entry.title}
                </Link>
              ) : entry.href?.startsWith('http') ? (
                <a href={entry.href} target="_blank" rel="noopener noreferrer">
                  {entry.title}
                </a>
              ) : (
                <Link href={entry.href ?? `/work/?q=${encodeURIComponent(entry.title)}`} prefetch={false}>
                  {entry.title}
                </Link>
              )}
            </h3>
            <button
              type="button"
              className="inspect js-only"
              aria-describedby={`title-${entry.id}`}
              onClick={() => setActiveDossier(entry)}
            >
              Inspect dossier
              <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden="true">
                <path d="M8 2v12M2 8h12" />
              </svg>
            </button>
          </article>
        ))}
      </div>

      <ProjectDossierDrawer entry={activeDossier} onClose={() => setActiveDossier(null)} />
    </div>
  )
}
