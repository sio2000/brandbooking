import Link from 'next/link'
import { rich } from '@/components/i18n/rich'
import { Breadcrumbs, JsonLd, breadcrumbJsonLd } from '@/components/marketing/breadcrumbs'
import { Container, Eyebrow } from '@/components/marketing/section'
import { LOCALE_META, localizedPath } from '@/lib/i18n/config'
import { company } from '@/lib/legal'
import { absoluteUrl, site } from '@/lib/site'
import { getFormatLocale, getLocale, getT } from '@/server/i18n'
import { marketingMetadata } from '@/server/marketing-metadata'
import { getPlanPrice } from '@/server/pricing'

export async function generateMetadata() {
  const t = await getT('marketing-pages')
  return marketingMetadata({
    path: '/about',
    title: t('about.meta.title'),
    description: t('about.meta.description'),
  })
}

/** Who makes Hournook: DevTaskHub, what the product does, how to reach us. */
export default async function AboutPage() {
  const [t, locale, price] = await Promise.all([
    getT('marketing-pages'),
    getLocale(),
    getFormatLocale().then(getPlanPrice),
  ])
  const href = (p: string) => localizedPath(p, locale)
  const path = href('/about')
  const crumbs = [
    { name: t('nav.home'), href: href('/') },
    { name: t('nav.about'), href: path },
  ]
  const links = [
    { key: 'website', url: company.website },
    { key: 'instagram', url: company.profiles.instagram },
    { key: 'tiktok', url: company.profiles.tiktok },
  ] as const
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${absoluteUrl(path)}#webpage`,
        url: absoluteUrl(path),
        name: t('about.meta.title'),
        description: t('about.meta.description'),
        inLanguage: LOCALE_META[locale].tag,
        isPartOf: { '@id': `${site.url}/#website` },
        about: { '@id': `${site.url}/#organization` },
      },
      breadcrumbJsonLd(crumbs),
    ],
  }
  const prose =
    'mt-3 text-[16px] leading-relaxed text-muted-foreground [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4'

  return (
    <>
      <JsonLd data={jsonLd} />
      <Container className="pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-16">
        <Breadcrumbs items={crumbs} label={t('nav.breadcrumb')} />
        <article className="mt-8 max-w-3xl">
          <Eyebrow>{t('about.kicker')}</Eyebrow>
          <h1 className="mt-4 text-[2.1rem] leading-[1.08] font-bold tracking-[-0.03em] text-balance sm:text-5xl">
            {t('about.title')}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-pretty text-muted-foreground">
            {t('about.intro')}
          </p>

          <h2 className="mt-12 text-h3">{t('about.product.title')}</h2>
          <p className={prose}>
            {t('about.product.text', { price: price.display, days: site.trialDays })}
          </p>

          <h2 className="mt-10 text-h3">{t('about.company.title')}</h2>
          <p className={prose}>
            {rich(t('about.company.text'), {
              link: (c) => <Link href={href('/legal')}>{c}</Link>,
            })}
          </p>

          <h2 className="mt-10 text-h3">{t('about.contact.title')}</h2>
          <p className={prose}>
            {rich(t('about.contact.text', { email: company.email }), {
              mail: (c) => <a href={`mailto:${company.email}`}>{c}</a>,
            })}
          </p>

          <h2 className="mt-10 text-h3">{t('about.social.title')}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {links.map((l) => (
              <li key={l.key}>
                <a
                  href={l.url}
                  rel="noopener"
                  className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-[15px] hover:bg-surface-2"
                >
                  {t(`about.social.${l.key}`)}
                </a>
              </li>
            ))}
          </ul>
        </article>
      </Container>
    </>
  )
}
