// Datos estructurados (JSON-LD) para buscadores y asistentes de IA.
import { SITE, PHONE, EMAIL, SLOGAN, IG, FB, MAPS } from './marca.mjs';
import { SERVICES } from './contenido.mjs';
import { PROCS } from './procedimientos.mjs';

export const TODAY = new Date().toISOString().slice(0, 10);
const href = p => p.path;
const procHref = id => `/procedimientos/${PROCS[id].slug}`;

export const CLINIC_ID = `${SITE}/#clinica`;
export const DOCTOR_ID = `${SITE}/#doctor`;

export function schemaGraph(page) {
  const url = SITE + href(page);
  const clinic = {
    '@type': ['MedicalClinic', 'MedicalBusiness'], '@id': CLINIC_ID,
    name: 'Dr. Diego Carrascal · Medicina Estética', alternateName: 'Dr. Diego Carrascal',
    slogan: SLOGAN, url: SITE + '/',
    logo: `${SITE}/assets/img/marca/icono-dorado.png`,
    image: [`${SITE}/assets/img/compartir.jpg`, `${SITE}/assets/img/dr-diego-carrascal-retrato.jpg`],
    description: 'Consultorio de medicina estética avanzada del Dr. Diego Carrascal en Medellín, con enfoque en armonización facial y resultados sofisticados y naturales.',
    telephone: PHONE, email: EMAIL,
    address: { '@type': 'PostalAddress', streetAddress: 'Cra. 43A #15 Sur 15, Edificio Xerox, piso 8',
      addressLocality: 'Medellín', addressRegion: 'Antioquia', postalCode: '050022', addressCountry: 'CO' },
    geo: { '@type': 'GeoCoordinates', latitude: 6.1912183, longitude: -75.5769333 },
    hasMap: MAPS,
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '07:00', closes: '19:00' }],
    areaServed: ['Medellín', 'El Poblado', 'Valle de Aburrá', 'Antioquia', 'Apartadó', 'Urabá', 'Colombia']
      .map(n => ({ '@type': 'Place', name: n })),
    availableService: SERVICES.map(s => ({ '@type': 'MedicalProcedure', name: s.name, description: s.points.join(' '),
      url: SITE + procHref(s.id) })),
    founder: { '@id': DOCTOR_ID }, employee: { '@id': DOCTOR_ID },
    sameAs: [IG, FB], knowsLanguage: 'es',
  };
  const doctor = {
    '@type': 'Person', '@id': DOCTOR_ID, name: 'Diego Carrascal', honorificPrefix: 'Dr.',
    jobTitle: 'Médico estético', description: 'Médico especializado en medicina estética avanzada en Medellín, con enfoque en armonización facial y resultados naturales. Docente en medicina estética.',
    image: `${SITE}/assets/img/dr-diego-carrascal-retrato.jpg`, url: `${SITE}/quienes-somos`,
    worksFor: { '@id': CLINIC_ID },
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Universidad del Sinú' },
      { '@type': 'CollegeOrUniversity', name: 'Universidad de Alcalá' },
      { '@type': 'CollegeOrUniversity', name: 'Fundación Universitaria de Ciencias de la Salud (FUCS)' },
    ],
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'Médico', recognizedBy: { '@type': 'CollegeOrUniversity', name: 'Universidad del Sinú' } },
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'Máster en Medicina Estética', recognizedBy: { '@type': 'CollegeOrUniversity', name: 'Universidad de Alcalá' } },
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certificate', name: 'Diplomado en Medicina Estética', recognizedBy: { '@type': 'CollegeOrUniversity', name: 'Fundación Universitaria de Ciencias de la Salud (FUCS)' } },
    ],
    knowsAbout: ['Medicina estética', 'Armonización facial', 'Rinomodelación', 'Relleno de labios', 'Toxina botulínica', 'Bioestimulación con Radiesse', 'Bioestimulación con Sculptra', 'Láser CO2', 'Criolipólisis', 'Relleno de ojeras', 'Alectomía', 'Terapias capilares'],
    sameAs: [IG],
  };
  const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE + '/', name: 'Dr. Diego Carrascal · Medicina Estética',
    inLanguage: 'es-CO', publisher: { '@id': CLINIC_ID } };
  const webpage = { '@type': page.type, '@id': `${url}#webpage`, url, name: page.title, description: page.description,
    inLanguage: 'es-CO', isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': page.id === 'quienes-somos' ? DOCTOR_ID : CLINIC_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE}/assets/img/compartir.jpg` }, dateModified: TODAY };
  const graph = [website, clinic, doctor, webpage];
  if (page.path !== '/') {
    webpage.breadcrumb = { '@id': `${url}#breadcrumb` };
    const crumbs = page.crumbs || [['Inicio', '/'], [page.label, page.path]];
    graph.push({ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: crumbs.map(([name, path], i) =>
      ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });
  }
  if (page.extraWebPage) Object.assign(webpage, page.extraWebPage);
  if (page.extraGraph) graph.push(...page.extraGraph);
  if (page.faq) graph.push({ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: page.faq.map(([q, a]) =>
    ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1);
}

