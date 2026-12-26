import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from './icons'
import { ThemeSelect } from './Theme'
import { ContactForm } from './ContactForm'
import { site } from '@/content/site'

export function ContactBand() {
  return (
    <section className="contact-band" id="contact" aria-labelledby="contact-title">
      <div className="container contact-inner">
        <div className="contact-intro">
          <h2 id="contact-title">Get in touch</h2>
          <p>For project enquiries, tell me what you are working on and where you need help. I will reply by email.</p>
          <p>For consulting work, the <Link href="/services/" prefetch={false}>services page</Link> covers scope, fees and testing.</p>
        </div>
        <ContactForm />
        <div className="services" id="services" role="region" aria-labelledby="services-title">
          <span id="services-title">Need technical help?</span>
          <Link href="/services/" prefetch={false}>Request a service <ArrowUpRight /></Link>
          <Link href="/notes/" prefetch={false}>Learning resources <ArrowUpRight /></Link>
        </div>
      </div>
    </section>
  )
}

const explore = [
  ['/work/', 'Work'],
  ['/services/', 'Services'],
  ['/about/', 'About'],
  ['/blog/', 'Journal'],
  ['/notes/', 'Notes'],
] as const

export function SiteFooter({ contact = true }: { contact?: boolean }) {
  return (
    <>
      {contact && <ContactBand />}
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Link prefetch={false} className="footer-name" href="/">
              <Image src={site.logo} alt="" width={36} height={36} />
              <span>{site.name}</span>
            </Link>
            <p>{site.jobTitle}</p>
            <p>{site.location}</p>
          </div>
          <nav className="footer-links" aria-label="Site">
            <h2>Explore</h2>
            {explore.map(([href, label]) => <Link prefetch={false} key={href} href={href}>{label}</Link>)}
          </nav>
          <nav className="footer-links" aria-label="Professional links">
            <h2>Elsewhere</h2>
            <a href={site.github}>GitHub</a>
            <a href={site.resume} download>Resume PDF</a>
            <Link prefetch={false} href="/blog/feed.xml">RSS</Link>
            <a href={site.support.url} target="_blank" rel="noopener noreferrer">{site.support.label}</a>
          </nav>
          <div className="footer-meta">
            <ThemeSelect />
            <p>© {new Date(site.updated).getFullYear()} {site.name}. Voltwyn is my engineering practice.</p>
          </div>
        </div>
      </footer>
    </>
  )
}
