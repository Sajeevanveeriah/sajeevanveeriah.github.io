import Link from 'next/link'
import Image from 'next/image'
import { Masthead } from '@/components/Masthead'
import { ContactBand, SiteFooter } from '@/components/SiteFooter'
import { ArrowUpRight } from '@/components/icons'
import { RoverPlate } from '@/components/RoverPlate'
import { EngineeringLab } from '@/components/EngineeringLab'
import { SystemsBus } from '@/components/SystemsBus'
import { ProjectShowcaseGrid } from '@/components/ProjectShowcaseGrid'
import { QueueSimulator } from '@/components/QueueSimulator'
import { InteractiveRoadmap } from '@/components/InteractiveRoadmap'
import { PictureMedia } from '@/components/PictureMedia'
import { LoopingVideo } from '@/components/LoopingVideo'
import { projects, projectIndex } from '@/content/projects'
import { publishedPosts, formatPostDate, postTopic } from '@/content/blog'
import { getPostMedia, getProjectMedia } from '@/content/media'
import { site, experience, foundation, practiceDomains } from '@/content/site'

const selectedWork = [
  {
    slug: 'autonomous-navigation-rover',
    title: 'Autonomous Navigation Rover',
    category: 'Robotics',
    summary: 'I built a differential-drive rover and tested its navigation and recovery in Gazebo.',
    href: '/work/autonomous-navigation-rover/',
  },
  {
    slug: 'industrial-display-controller',
    title: 'Industrial Display Controller',
    category: 'Mechatronics',
    summary: 'I designed the four-layer board and wrote the firmware for an industrial weight display.',
    href: '/work/industrial-display-controller/',
  },
  {
    slug: 'dooen-plant-process-model',
    title: 'Dooen Plant Process Model',
    category: 'Independent simulation',
    summary: 'I modelled a potato processing line in Octave and checked the browser version against 14 simulated runs.',
    href: '/work/dooen-plant-process-model/',
  },
] as const

export default function Home() {
  const research = projects.filter((p) => p.publication)
  const posts = publishedPosts().slice(0, 3)
  const totalProjects = projects.length + projectIndex.reduce((n, g) => n + g.items.length, 0)
  return (
    <>
      <Masthead />
      <main id="main" className="portfolio-home">
        <section className="container hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="location">
              <svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true">
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.8" />
              </svg>
              {site.location}
            </p>
            <h1 id="hero-title">
              <span className="line"><span>Sajeevan</span></span>{' '}
              <span className="line"><span>Veeriah</span></span>
            </h1>
            <p className="hero-role">{site.jobTitle}</p>
            <p className="hero-lede">
              I work on industrial IT and control systems at{' '}
              <a href="#experience">Farm Frites Australia</a>.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#work">
                View work
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 3v17M5 13l7 7 7-7" />
                </svg>
              </a>
              <a className="text-link" href={site.resume}>
                Resume (PDF) <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
          <RoverPlate />
        </section>

        <section className="section container" id="work" aria-labelledby="featured-title">
          <div className="section-head selected-heading">
            <h2 id="featured-title">Selected work</h2>
            <Link className="text-link" href="/work/" prefetch={false}>
              All {totalProjects} projects <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="selected-projects">
            {selectedWork.map((project) => {
              const media = getProjectMedia(project.slug)
              return (
                <article className="selected-project" key={project.slug}>
                  <div className="media-frame">
                    {project.slug === 'industrial-display-controller' ? (
                      <Image src="/assets/display-controller/20260915-Display-Controller-CAD-Overview-Rev00.webp"
                        alt="CAD view of the display controller board" width={960} height={720} />
                    ) : media.video ? (
                      <LoopingVideo video={media.video} showCaption={false} />
                    ) : (
                      <PictureMedia media={media.image} />
                    )}
                  </div>
                  <p className="discipline">{project.category}</p>
                  <h3>
                    <Link href={project.href} prefetch={false}>
                      {project.title} <ArrowUpRight size={20} />
                    </Link>
                  </h3>
                  <p>{project.summary}</p>
                </article>
              )
            })}
          </div>

          <ProjectShowcaseGrid />

          <section className="research-band" id="research" aria-labelledby="research-title">
            <h2 id="research-title">Independent research</h2>
            <ul>
              {research.map((p) => (
                <li key={p.slug}>
                  <h3>
                    <Link href={`/work/${p.slug}/`} prefetch={false}>
                      {p.title}
                    </Link>
                  </h3>
                  <p>{p.proof}</p>
                  <a className="text-link" href={p.publication!.url}>
                    {p.publication!.label} <ArrowUpRight />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </section>

        <section className="section container" id="lab" aria-labelledby="lab-title">
          <div className="section-head">
            <div>
              <h2 id="lab-title">Robotics lab</h2>
              <p>Set a waypoint for the rover, move a robot arm or tune a PID controller. The simulations run in your browser without ROS 2.</p>
            </div>
          </div>
          <EngineeringLab />
        </section>

        <section className="section container system-overview" aria-labelledby="systems-title">
          <div className="section-head">
            <h2 id="systems-title">One system, six layers</h2>
          </div>
          <SystemsBus />
        </section>

        <section className="section" aria-label="Career and learning">
          <div className="container split">
            <div id="experience">
              <h2>Experience</h2>
              <ol className="compact-timeline">
                {experience.map((e) => (
                  <li key={e.role}>
                    <span className="period">{e.period}</span>
                    <div>
                      <strong>{e.role}</strong>
                      <span>{e.organisation}</span>
                    </div>
                  </li>
                ))}
              </ol>
              <Link className="text-link" href="/about/#experience" prefetch={false}>
                Full career timeline <ArrowUpRight />
              </Link>
            </div>
            <div>
              <h2>Robotics learning plan</h2>
              <InteractiveRoadmap />
              <Link className="text-link" href="/notes/" prefetch={false}>
                Open the roadmap <ArrowUpRight />
              </Link>
            </div>
          </div>
        </section>

        <section className="section container" id="capabilities" aria-labelledby="foundation-title">
          <div className="section-head">
            <h2 id="foundation-title">Qualifications and skills</h2>
          </div>
          <div className="foundation">
            <div className="foundation-facts">
              <div>
                <h3>Education</h3>
                {foundation.education.map((e) => (
                  <p key={e}>{e}</p>
                ))}
              </div>
              <div>
                <h3>Membership</h3>
                <p>{foundation.professional[0]}</p>
              </div>
              <div>
                <h3>Languages</h3>
                <p>{foundation.languages.join(', ')}</p>
              </div>
            </div>
            <div className="toolkit">
              {practiceDomains.map((d) => (
                <div key={d.title}>
                  <h3>{d.title}</h3>
                  <p>{d.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section container" id="journal" aria-labelledby="journal-title">
          <div className="section-head">
            <h2 id="journal-title">Recent writing</h2>
            <Link className="text-link" href="/blog/" prefetch={false}>
              All posts <ArrowUpRight />
            </Link>
          </div>
          <div className="post-grid">
            {posts.map((post) => {
              const rich = getPostMedia(post.slug)
              return (
                <article className="post-card" key={post.slug}>
                  <div className="media-frame">
                    {rich.video ? (
                      <LoopingVideo video={rich.video} showCaption={false} />
                    ) : (
                      <PictureMedia media={rich.image} />
                    )}
                  </div>
                  <p className="post-meta">
                    <span className="topic">{postTopic(post)}</span>
                    <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                  </p>
                  <h3>
                    <Link href={`/blog/${post.slug}/`} prefetch={false}>
                      {post.title}
                    </Link>
                  </h3>
                  <p>{post.description}</p>
                </article>
              )
            })}
          </div>
          <div className="home-sim-wrap">
            <QueueSimulator />
          </div>
        </section>

        <ContactBand />

        <section className="section container" id="project-index" aria-labelledby="index-title">
          <div className="section-head">
            <h2 id="index-title">Complete project index</h2>
            <Link className="text-link" href="/work/" prefetch={false}>
              Search the catalogue <ArrowUpRight />
            </Link>
          </div>
          <div className="project-index">
            <div>
              <h3>Case studies</h3>
              <ul>
                {projects.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/work/${p.slug}/`} prefetch={false}>
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {projectIndex.map((g) => (
              <div key={g.group}>
                <h3>{g.group}</h3>
                <ul>
                  {g.items.map((p) => (
                    <li key={p.title}>
                      <Link href={`/work/?q=${encodeURIComponent(p.title)}`} prefetch={false}>
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter contact={false} />
    </>
  )
}
