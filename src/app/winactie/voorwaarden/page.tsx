import type { Metadata } from 'next'
import { ACTIE, CONTACT, WINACTIE_DOMAIN, WINACTIE_URL } from '@/lib/winactie-config'
import { WinactieTextPage } from '../Chrome'

export const metadata: Metadata = {
  title: 'Actievoorwaarden | Seizoenkaartwinnen.nl',
  description: `De voorwaarden van de actie "${ACTIE.title}" van eredivisie.tv.`,
  alternates: { canonical: `${WINACTIE_URL}/winactie/voorwaarden` },
  robots: { index: false, follow: true },
}

const SECTIONS = [
  {
    title: 'Organisator',
    body: [
      `Deze actie wordt georganiseerd door Nick Velten, handelend onder de naam Eredivisie.tv (hierna: de organisator), bereikbaar via ${CONTACT}. De actie loopt via ${WINACTIE_DOMAIN} en eredivisie.tv.`,
      'De actie is niet georganiseerd door, gesponsord door of gelieerd aan de Eredivisie, de KNVB of een van de clubs. Clubnamen en clubkleuren worden alleen gebruikt om je keuze aan te geven.',
    ],
  },
  {
    title: 'Looptijd',
    body: [`Meedoen kan van ${ACTIE.startLabel} tot en met ${ACTIE.endLabel}, 23:59 uur. Inzendingen na dat moment tellen niet mee.`],
  },
  {
    title: 'Wie mag meedoen',
    body: [
      `Iedereen van ${ACTIE.minAge} jaar of ouder die in Nederland woont. Meedoen kan één keer per persoon en per e-mailadres.`,
      'Meedoen is gratis. Je hoeft niets te kopen en er zijn geen kosten aan verbonden, behalve de normale kosten van je internetverbinding.',
      'De organisator en de mensen die direct bij de organisatie van de actie betrokken zijn, zijn uitgesloten van deelname.',
    ],
  },
  {
    title: 'Zo doe je mee',
    body: [
      `Kies op ${WINACTIE_DOMAIN} je club, vul je naam, e-mailadres, woonplaats en leeftijd in, ga akkoord met deze voorwaarden en verstuur het formulier. Daarmee heb je één kans.`,
      `Na deelname krijg je een persoonlijke deellink. Voor elke nieuwe deelnemer die via jouw link meedoet, krijg je één extra kans, met een maximum van ${ACTIE.maxExtraChances} extra kansen. Deelnemers via een deellink moeten zelf aan deze voorwaarden voldoen.`,
      'Inzendingen met onjuiste of onvolledige gegevens, meerdere inzendingen van dezelfde persoon en deelname via nep-adressen of geautomatiseerde middelen tellen niet mee. De bijbehorende extra kansen vervallen dan ook.',
    ],
  },
  {
    title: 'De prijs',
    body: [
      `Er is één prijs: een seizoenkaart voor seizoen ${ACTIE.season} van de club die de winnaar bij deelname koos, tot een waarde van €${ACTIE.maxValue}. Speelt die club in ${ACTIE.season} niet in de Eredivisie, dan geldt de seizoenkaart ook voor de competitie waarin de club dan speelt.`,
      'De organisator koopt de seizoenkaart samen met de winnaar bij de club, op naam van de winnaar. De winnaar moet daarvoor voldoen aan de voorwaarden van de club, zoals een clubkaart of lidmaatschap. Kan de kaart door de club niet worden geleverd (bijvoorbeeld door een wachtlijst of uitverkochte vakken), dan ontvangt de winnaar een vervangende prijs van gelijke waarde in overleg.',
      'De prijs is persoonlijk en niet inwisselbaar voor geld. Eventuele kansspelbelasting komt voor rekening van de organisator.',
    ],
  },
  {
    title: 'Trekking en bekendmaking',
    body: [
      `Uiterlijk ${ACTIE.drawLabel} trekt de organisator de winnaar willekeurig uit alle geldige kansen. De winnaar krijgt binnen 7 dagen na de trekking bericht per e-mail.`,
      'Reageert de winnaar niet binnen 14 dagen, of voldoet de winnaar niet aan deze voorwaarden, dan wordt op dezelfde manier een nieuwe winnaar getrokken.',
      'Met toestemming van de winnaar maken we de voornaam en woonplaats bekend op deze site. Er wordt geen correspondentie gevoerd over de uitslag.',
    ],
  },
  {
    title: 'Persoonsgegevens',
    body: [
      'We gebruiken je gegevens alleen voor deze actie, en voor onze wekelijkse e-mail als je daar apart toestemming voor geeft. We verkopen je gegevens niet. Lees meer in de privacyverklaring op deze site.',
    ],
  },
  {
    title: 'Overig',
    body: [
      'Deze actie volgt de Gedragscode Promotionele Kansspelen 2014. De organisator is niet aansprakelijk voor technische storingen, of voor schade door deelname of door het gebruik van de prijs, behalve bij opzet of grove schuld.',
      'Bij misbruik, fraude of overmacht mag de organisator een deelnemer uitsluiten of de actie aanpassen of stoppen, zonder dat de deelnemers daardoor benadeeld worden. Wijzigingen worden op deze pagina bekendgemaakt.',
      `Vragen of klachten kun je mailen naar ${CONTACT}. We reageren binnen 7 dagen. Op deze voorwaarden is Nederlands recht van toepassing.`,
    ],
  },
]

export default function VoorwaardenPage() {
  return (
    <WinactieTextPage
      title="Actievoorwaarden"
      intro={`${ACTIE.title}, ${ACTIE.startLabel} tot en met ${ACTIE.endLabel}. Versie ${ACTIE.startLabel}.`}
      sections={SECTIONS}
    />
  )
}
