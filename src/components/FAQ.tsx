const faqs = [
  {
    question: 'Waar kan ik de Eredivisie kijken?',
    answer: 'De Eredivisie wordt uitgezonden door ESPN. Je kunt ESPN ontvangen via providers als Ziggo, KPN, Odido en Canal Digitaal. Ook kun je rechtstreeks streamen via ESPN.nl.',
  },
  {
    question: 'Hoeveel kost ESPN?',
    answer: 'De prijs van ESPN varieert per provider. Bij Ziggo Sport kost het €14,95 per maand, bij KPN €15,95 per maand. Direct streamen via ESPN.nl kost €16,99 per maand.',
  },
  {
    question: 'Kan ik de Eredivisie gratis kijken?',
    answer: 'Nee, ESPN is een betaalzender. Wel bieden sommige providers proefperiodes aan. Ziggo GO is gratis voor Ziggo klanten met het Sport pakket.',
  },
  {
    question: 'Welke provider heeft alle ESPN-kanalen?',
    answer: 'ESPN.nl (de streamingdienst) heeft alle kanalen inclusief ESPN Extra. Bij kabelproviders heeft Ziggo de meeste kanalen met ESPN 1 t/m 4.',
  },
]

export function FAQ() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="flex flex-col gap-3">
        {faqs.map((faq) => (
          <details key={faq.question} className="group rounded-xl bg-white shadow-sm ring-1 ring-black/5">
            <summary className="cursor-pointer px-5 py-4 text-sm font-bold text-foreground transition-colors hover:text-accent">
              {faq.question}
            </summary>
            <p className="px-5 pb-4 text-sm text-muted leading-relaxed">{faq.answer}</p>
          </details>
        ))}
      </div>
    </>
  )
}
