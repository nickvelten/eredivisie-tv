import type { Metadata } from 'next'
import { ACTIE, CONTACT, WINACTIE_URL } from '@/lib/winactie-config'
import { WinactieTextPage } from '../Chrome'

export const metadata: Metadata = {
  title: 'Privacyverklaring | Seizoenkaartwinnen.nl',
  description: 'Welke gegevens we bij de winactie verzamelen, waarom en hoe lang.',
  alternates: { canonical: `${WINACTIE_URL}/winactie/privacy` },
  robots: { index: false, follow: true },
}

const SECTIONS = [
  {
    title: 'Wie is verantwoordelijk',
    body: [`Nick Velten, handelend onder de naam Eredivisie.tv, is verantwoordelijk voor de verwerking van je gegevens. Vragen? Mail ${CONTACT}.`],
  },
  {
    title: 'Welke gegevens',
    body: [
      'Je naam, e-mailadres, woonplaats, leeftijd, de club die je kiest, of je de nieuwsbrief wilt, je deelcode en (als je via een deellink kwam) de code van wie jou uitnodigde. Plus het moment van deelname.',
    ],
  },
  {
    title: 'Waarvoor',
    body: [
      'Om de actie uit te voeren: je deelname vastleggen, extra kansen tellen, de winnaar trekken en bereiken, en misbruik tegengaan. De grondslag is de uitvoering van de actie waarvoor je je aanmeldt.',
      'Alleen als je het vakje voor de wekelijkse e-mail aanvinkt, sturen we je die mail met de Eredivisie-wedstrijden op TV. Die mail kan tips en aanbiedingen van partners bevatten. De grondslag is je toestemming. Elke mail heeft een afmeldlink en je kunt je toestemming altijd intrekken.',
      'Club, woonplaats en leeftijd gebruiken we ook in geanonimiseerde vorm, bijvoorbeeld om te zien welke clubs de meeste fans hebben.',
    ],
  },
  {
    title: 'Delen we je gegevens',
    body: [
      'We verkopen je gegevens niet en geven ze niet aan andere partijen voor hun eigen marketing. Alleen van de winnaar geven we naam en contactgegevens aan de club, om de seizoenkaart op naam te zetten.',
      'De gegevens staan bij Vercel, onze hostingpartij, in een afgeschermde opslag in Frankfurt (EU).',
    ],
  },
  {
    title: 'Hoe lang',
    body: [
      `Deelnamegegevens bewaren we tot drie maanden na de trekking (uiterlijk ${ACTIE.drawLabel}), daarna verwijderen we ze. Gegevens van de winnaar bewaren we zolang dat wettelijk nodig is. Heb je je aangemeld voor de wekelijkse mail, dan bewaren we je naam en e-mailadres tot je je afmeldt.`,
    ],
  },
  {
    title: 'Statistieken en cookies',
    body: [
      'Met je toestemming meten we het bezoek met Google Analytics. Zonder toestemming plaatst Google Analytics geen cookies. Na deelname bewaren we in je eigen browser (localStorage) dat je meedeed, zodat je je deellink terugziet.',
    ],
  },
  {
    title: 'Je rechten',
    body: [
      `Je mag je gegevens inzien, laten aanpassen of laten verwijderen, en bezwaar maken. Mail ${CONTACT}; we reageren binnen een maand. Ben je niet tevreden, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.`,
    ],
  },
]

export default function WinactiePrivacyPage() {
  return <WinactieTextPage title="Privacy" intro={`Bij de actie "${ACTIE.title}".`} sections={SECTIONS} />
}
