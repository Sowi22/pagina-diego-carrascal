import { PHONE } from './marca.mjs';

// Datos del sitio: servicios, turismo y preguntas frecuentes. Las páginas se arman en build.mjs.

export const SERVICES = [
  { id: 'botox', name: 'Toxina botulínica (Botox)', img: 'img/antes-despues/toxina.jpg', line: 'Suaviza arrugas sin perder tu expresión.', points: [
    'Suaviza arrugas y líneas de expresión en frente, entrecejo y contorno de ojos.',
    'Resultados naturales y armónicos, sin perder la expresión facial.',
    'Efecto rejuvenecedor, con un rostro más fresco y descansado.'] },
  { id: 'rino', name: 'Rinomodelación sin cirugía', img: 'img/casos/rino-aplicacion.jpg', line: 'Mejora tu perfil sin pasar por un quirófano.', points: [
    'Mejora el perfil nasal sin cirugía ni anestesia general.',
    'Corrige imperfecciones como la giba y define la punta nasal con ácido hialurónico.',
    'Resultados inmediatos y naturales, con mayor armonía facial.'] },
  { id: 'armonizacion', name: 'Armonización facial', img: 'img/casos/rino-perfil-1.jpg', line: 'Equilibrio y simetría, con un plan solo para ti.', points: [
    'Enfoque integral y personalizado, adaptado a la estructura de tu rostro.',
    'Equilibrio y simetría facial, respetando tus rasgos naturales.',
    'Combinación de técnicas avanzadas para resultados armónicos.'] },
  { id: 'labios', name: 'Relleno de labios', img: 'img/casos/labios-definicion.jpg', line: 'Volumen y definición, sin exageraciones.', points: [
    'Volumen, definición e hidratación en un solo tratamiento.',
    'Diseño personalizado que respeta tus facciones.',
    'Labios armónicos y elegantes, sin exageraciones.'] },
  { id: 'bio', name: 'Bioestimulación (Radiesse y Sculptra)', img: 'img/srv-armonizacion.jpg', line: 'Activa tu propio colágeno y recupera firmeza.', points: [
    'Bioestimuladores que activan la producción natural de colágeno.',
    'Mejoran la firmeza y la calidad de la piel de forma progresiva.',
    'Resultados sofisticados y naturales, sin cambiar tus rasgos.'] },
  { id: 'ojeras', name: 'Relleno de ojeras', img: 'img/srv-ojeras.jpg', line: 'Una mirada fresca y descansada.', points: [
    'Corrige el hundimiento de las ojeras, devolviendo volumen al contorno de ojos.',
    'Mejora la coloración oscura, aportando luminosidad a la mirada.',
    'Aspecto más fresco y descansado, sin perder naturalidad.'] },
  { id: 'alectomia', name: 'Alectomía', img: 'img/srv-alectomia.jpg', line: 'Alas nasales más finas, cambio permanente.', points: [
    'Mejora la proporción entre la nariz y el resto del rostro.',
    'Reduce el ancho de las alas nasales para un contorno más refinado.',
    'Procedimiento quirúrgico con cambios permanentes y visibles.'] },
  { id: 'crio', name: 'Criolipólisis', img: 'img/srv-criolipolisis.jpg', line: 'Reduce grasa localizada con frío, sin cirugía.', points: [
    'Elimina grasa localizada mediante frío controlado, sin cirugía.',
    'Define la silueta en abdomen, flancos, espalda y muslos.',
    'Tratamiento no invasivo y seguro, con mínima molestia.'] },
  { id: 'capilar', name: 'Terapias capilares', img: 'img/srv-capilar.jpg', line: 'Frena la caída y fortalece desde la raíz.', points: [
    'Frena la caída del cabello y fortalece desde la raíz.',
    'Estimula el crecimiento capilar, mejorando densidad y vitalidad.',
    'Mejora la salud del cuero cabelludo con terapias especializadas.'] },
  { id: 'laser', name: 'Láser CO₂', img: 'img/casos/laser-co2.jpg', line: 'Mejora manchas, cicatrices y líneas finas.', points: [
    'Renueva la piel en profundidad y mejora su luminosidad.',
    'Estimula la producción natural de colágeno para una piel más firme.',
    'Mejora manchas, cicatrices y líneas finas.'] },
];

// lvl 1 = suave, 2 = moderado, 3 = activo
export const TOURS = [
  { name: 'Comuna 13 y Graffitour', img: 'comuna-13.jpg', cats: ['cultura'], lvl: 2, time: '≈ 30 min desde El Poblado',
    text: 'Arte urbano, escaleras eléctricas al aire libre, música y la historia de transformación de uno de los barrios más emblemáticos de la ciudad.' },
  { name: 'Metrocable y Parque Arví', img: 'metrocable.jpg', cats: ['naturaleza'], lvl: 2, time: '≈ 1 h en Metro y Metrocable',
    text: 'Sube en teleférico sobre las montañas del valle y llega a un parque natural con senderos, bosque y mercados campesinos.' },
  { name: 'Plaza Botero', img: 'plaza-botero.jpg', cats: ['cultura', 'suave'], lvl: 1, time: '≈ 25 min en Metro',
    text: 'Esculturas monumentales de Fernando Botero al aire libre, frente al Palacio de la Cultura y junto al Museo de Antioquia.' },
  { name: 'Jardín Botánico', img: 'flores.jpg', cats: ['naturaleza', 'suave'], lvl: 1, time: '≈ 30 min desde El Poblado',
    text: 'Orquideorama, lagos y senderos tranquilos. Al lado, Parque Explora con su acuario y museo interactivo.' },
  { name: 'El Poblado y Provenza', img: 'poblado-verde.jpg', cats: ['suave', 'cultura'], lvl: 1, time: 'A minutos del consultorio',
    text: 'Cafés de especialidad, restaurantes y diseño local en las calles arboladas alrededor del consultorio.' },
  { name: 'Miradores de noche', img: 'medellin-noche.jpg', cats: ['suave'], lvl: 1, time: '≈ 20 min por Las Palmas',
    text: 'Medellín iluminada desde las montañas. Un plan tranquilo para ver el atardecer y la ciudad encendida.' },
  { name: 'Guatapé', img: 'guatape-calles.jpg', cats: ['escapada', 'suave'], lvl: 1, time: '≈ 2 h por carretera',
    text: 'Pueblo de zócalos coloridos a orillas del embalse más famoso de Antioquia. Paseos en lancha y gastronomía local.' },
  { name: 'Piedra del Peñol', img: 'piedra-penol.jpg', cats: ['escapada', 'naturaleza'], lvl: 3, time: '≈ 2 h por carretera',
    text: 'Más de 700 escalones hasta la cima para una de las vistas más impresionantes de Colombia. Mejor cuando ya estés recuperado.' },
  { name: 'Santa Elena', img: 'santa-elena.jpg', cats: ['escapada', 'naturaleza', 'suave'], lvl: 1, time: '≈ 45 min desde El Poblado',
    text: 'Tierra de silleteros: fincas de flores, tradición paisa y aire de montaña para un día tranquilo.' },
  { name: 'Ruta del café', img: 'cafe.jpg', cats: ['escapada', 'suave'], lvl: 1, time: 'Día completo',
    text: 'Visita una finca cafetera de Antioquia y descubre el recorrido del grano a la taza, con paisaje de montaña.' },
];
export const LVL = ['', 'Suave', 'Moderado', 'Activo'];

export const DAYS = [
  { t: 'Llegada', img: 'medellin-poblado.jpg', items: ['Aterriza en el aeropuerto José María Córdova.', 'Instálate en El Poblado, cerca del consultorio.', 'Cena tranquila en Provenza.'] },
  { t: 'Valoración y tratamiento', img: 'poblado-verde.jpg', items: ['Valoración médica especializada con el doctor.', 'Tu procedimiento, si es el indicado para ti.', 'Tarde de descanso en tu hotel.'] },
  { t: 'Un plan suave', img: 'plaza-botero.jpg', items: ['Jardín Botánico o Plaza Botero a tu ritmo.', 'Café de especialidad en El Poblado.', 'Siempre según las indicaciones del doctor.'] },
  { t: 'Control y ciudad', img: 'metrocable.jpg', items: ['Control con el doctor, si aplica a tu tratamiento.', 'Comuna 13 o Metrocable si ya te sientes bien.', 'Atardecer en un mirador.'] },
  { t: 'Escapada', img: 'guatape-embalse.jpg', items: ['Día en Guatapé y su embalse.', 'Últimas compras y recomendaciones de cuidado.', 'Regreso a casa con tu mejor versión.'] },
];

export const FAQ_PROC = [
  ['¿Quién es el Dr. Diego Carrascal?',
   'Es médico de la Universidad del Sinú, con Máster en Medicina Estética de la Universidad de Alcalá (Madrid) y Diplomado en Medicina Estética de la FUCS (Bogotá). Se enfoca en armonización facial y resultados naturales, ha atendido a más de 5.000 pacientes y enseña técnicas a otros médicos.'],
  ['¿Dónde atiende el Dr. Diego Carrascal?',
   'En Medellín, en el Edificio Xerox, Cra. 43A #15 Sur 15, piso 8, El Poblado, y en Apartadó, en la región de Urabá. La atención es todos los días de 7:00 a. m. a 7:00 p. m.'],
  ['¿Qué tratamientos realiza?',
   'Toxina botulínica (botox), rinomodelación sin cirugía, armonización facial, relleno de labios, bioestimulación con Radiesse y Sculptra, relleno de ojeras, alectomía, criolipólisis, terapias capilares y láser CO₂.'],
  ['¿La rinomodelación requiere cirugía?',
   'No. La rinomodelación se realiza con ácido hialurónico, sin cirugía ni anestesia general. Permite corregir imperfecciones como la giba y definir la punta nasal, con resultados inmediatos y naturales.'],
  ['¿Qué diferencia hay entre rinomodelación y alectomía?',
   'La rinomodelación no es quirúrgica y mejora el perfil nasal con ácido hialurónico. La alectomía es un procedimiento quirúrgico que reduce el ancho de las alas nasales, con cambios permanentes.'],
  ['¿El botox deja el rostro sin expresión?',
   'El objetivo es suavizar arrugas y líneas de expresión con resultados naturales y armónicos, sin perder la expresión facial.'],
  ['¿Cómo agendo una valoración?',
   `Escribe por WhatsApp al ${PHONE} o usa el formulario de contacto del sitio. Cada tratamiento inicia con una valoración médica especializada, donde el doctor te indica únicamente lo que realmente necesitas.`],
];

export const FAQ_HOME = [
  ['¿Duele?',
   'Depende del tratamiento. El botox, por ejemplo, se aplica con agujas muy finas en pocos minutos y la molestia suele ser mínima. En la valoración el doctor te explica qué puedes sentir en tu caso.'],
  ['¿Los resultados se ven naturales?',
   'Ese es el enfoque del doctor: resultados elegantes y armónicos que respetan tus rasgos. Cambios que se perciben, no se imponen.'],
  ['¿Cuánto dura el resultado?',
   'El botox suele mantenerse varios meses. El ácido hialurónico, que se usa en labios y nariz, se reabsorbe con el tiempo. La alectomía es permanente. El doctor te dice qué esperar en tu caso.'],
  ['¿Cuánto cuestan los tratamientos?',
   'El valor depende del procedimiento y de tu caso, y se define en la valoración médica. Escríbenos por WhatsApp para agendarla.'],
  ['¿Qué tratamientos realiza el Dr. Diego Carrascal?',
   'Botox, rinomodelación sin cirugía, armonización facial, relleno de labios, bioestimulación con Radiesse y Sculptra, relleno de ojeras, alectomía, criolipólisis, terapias capilares y láser CO₂.'],
  ['¿Dónde atiende el Dr. Diego Carrascal?',
   'En el Edificio Xerox, Cra. 43A #15 Sur 15, piso 8, El Poblado, Medellín, y en Apartadó (Urabá). Todos los días de 7:00 a. m. a 7:00 p. m.'],
];

export const FAQ_TOUR = [
  ['¿Cuántos días debo quedarme en Medellín?',
   'Depende del procedimiento. Los tratamientos no quirúrgicos suelen requerir estancias más cortas que procedimientos quirúrgicos como la alectomía. En la valoración el doctor te recomienda un tiempo para tu caso.'],
  ['¿Puedo hacer la valoración antes de viajar?',
   'Sí. Si estás en otra ciudad o país, el doctor puede hacer una valoración virtual antes de tu llegada a Medellín. Escríbenos por WhatsApp con el tratamiento que te interesa y tus fechas.'],
  ['¿Dónde me conviene hospedarme?',
   'En El Poblado, la zona del consultorio. Tiene amplia oferta de hoteles y apartamentos, restaurantes y cafés, y es una de las zonas preferidas por los viajeros.'],
  ['¿Cómo llego desde el aeropuerto?',
   'El Aeropuerto Internacional José María Córdova está en Rionegro. Puedes tomar taxi, transporte por aplicación o bus hacia la ciudad; el trayecto toma entre 45 y 60 minutos aproximadamente.'],
  ['¿Puedo hacer turismo después de mi procedimiento?',
   'En muchos casos sí, con algunas precauciones como el sol directo o el ejercicio intenso. El doctor te indicará qué planes son seguros para ti y desde cuándo.'],
  ['¿Atienden fuera de Medellín?',
   'Sí. También atendemos en Apartadó, en la región de Urabá.'],
];


// Otros tratamientos de la consulta (textos del sitio de Nexus Medicina Estética)
export const OTHERS = [
  ['ultraformer', 'Ultraformer MPT', 'Firmeza y perfilamiento sin cirugía.'],
  ['nanopore', 'Nanopore', 'Textura y luminosidad desde el interior.'],
  ['surcos', 'Surcos nasogenianos', 'Restaura volumen con naturalidad.'],
  ['hialuronico', 'Ácido hialurónico', 'Hidratación profunda de la piel.'],
  ['sueroterapia', 'Sueroterapia', 'Bienestar y energía desde adentro.'],
];
