import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Breadcrumbs, JsonLd, breadcrumbJsonLd } from '@/components/marketing/breadcrumbs'
import { Faq } from '@/components/marketing/faq'
import { Container, Eyebrow } from '@/components/marketing/section'
import { Button } from '@/components/ui/button'
import { INDUSTRIES, LOCALE_META, localizedPath, type Industry } from '@/lib/i18n/config'
import { absoluteUrl, site } from '@/lib/site'
import { getFormatLocale, getLocale, getT } from '@/server/i18n'
import { marketingMetadata } from '@/server/marketing-metadata'
import { getPlanPrice } from '@/server/pricing'

const isIndustry = (v: string): v is Industry => (INDUSTRIES as readonly string[]).includes(v)

export async function generateMetadata({ params }: PageProps<'/for/[industry]'>) {
  const { industry } = await params
  if (!isIndustry(industry)) return {}
  const [t, price] = await Promise.all([
    getT('marketing-pages'),
    getFormatLocale().then(getPlanPrice),
  ])
  return marketingMetadata({
    path: `/for/${industry}`,
    title: t(`industries.${industry}.meta.title`),
    description: t(`industries.${industry}.meta.description`, {
      price: price.display,
      days: site.trialDays,
    }),
  })
}

/** Hournook for one kind of appointment based business: /for/{industry}, in every language. */
export default async function IndustryPage({ params }: PageProps<'/for/[industry]'>) {
  const { industry } = await params
  if (!isIndustry(industry)) notFound()
  const [t, locale, price] = await Promise.all([
    getT('marketing-pages'),
    getLocale(),
    getFormatLocale().then(getPlanPrice),
  ])
  const vars = { price: price.display, days: site.trialDays }
  const href = (p: string) => localizedPath(p, locale)
  const k = `industries.${industry}`
  const path = href(`/for/${industry}`)
  const crumbs = [
    { name: t('nav.home'), href: href('/') },
    { name: t(`${k}.name`), href: path },
  ]
  const faq = (['q1', 'q2'] as const).map((q) => ({
    q: t(`${k}.${q}.q`, vars),
    a: t(`${k}.${q}.a`, vars),
  }))
  const tag = LOCALE_META[locale].tag
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${absoluteUrl(path)}#webpage`,
        url: absoluteUrl(path),
        name: t(`${k}.meta.title`),
        description: t(`${k}.meta.description`, vars),
        inLanguage: tag,
        isPartOf: { '@id': `${site.url}/#website` },
        about: { '@id': `${site.url}/#software` },
      },
      breadcrumbJsonLd(crumbs),
      {
        '@type': 'FAQPage',
        '@id': `${absoluteUrl(path)}#faq`,
        inLanguage: tag,
        mainEntity: faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <section aria-labelledby="industry-title">
        <Container className="pt-10 pb-12 sm:pt-14 lg:pt-16">
          <Breadcrumbs items={crumbs} label={t('nav.breadcrumb')} />
          <div className="mt-8 max-w-3xl">
            <Eyebrow>{t('industry.kicker')}</Eyebrow>
            <h1
              id="industry-title"
              className="mt-4 text-[2.1rem] leading-[1.08] font-bold tracking-[-0.03em] text-balance sm:text-5xl"
            >
              {t(`${k}.title`)}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-pretty text-muted-foreground">
              {t(`${k}.intro`, vars)}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="h-auto min-h-12 whitespace-normal">
                <Link href="/signup">
                  {t('industry.cta')} <ArrowRight aria-hidden className="rtl:-scale-x-100" />
                </Link>
              </Button>
              <Link
                href={href('/pricing')}
                className="inline-flex min-h-11 items-center px-1 font-medium text-primary underline-offset-4 hover:underline"
              >
                {t('industry.pricing')}
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="industry-how"
        className="border-y border-border bg-surface-2/40 py-14 sm:py-20"
      >
        <Container>
          <h2 id="industry-how" className="text-h3">
            {t('industry.how')}
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {(['s1', 's2', 's3'] as const).map((s) => (
              <li key={s} className="rounded-[18px] border border-border bg-surface p-5">
                <h3 className="font-sans text-[17px] font-semibold tracking-normal">
                  {t(`${k}.${s}.title`)}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                  {t(`${k}.${s}.text`, vars)}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="industry-faq" className="py-14 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <h2 id="industry-faq" className="text-h3">
            {t('industry.faq')}
          </h2>
          <Faq items={faq} />
        </Container>
      </section>

      <section aria-labelledby="industry-others" className="pb-16 sm:pb-24">
        <Container>
          <h2 id="industry-others" className="font-sans text-lg font-semibold tracking-normal">
            {t('industry.others')}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {INDUSTRIES.filter((i) => i !== industry).map((i) => (
              <li key={i}>
                <Link
                  href={href(`/for/${i}`)}
                  className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-[15px] hover:bg-surface-2"
                >
                  {t(`industries.${i}.name`)}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={href('/about')}
                className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-[15px] hover:bg-surface-2"
              >
                {t('nav.about')}
              </Link>
            </li>
          </ul>
        </Container>
      </section>
    </>
  )
}
