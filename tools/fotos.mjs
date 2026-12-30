// Prepara las fotos de casos a la medida de cada espacio (necesita ffmpeg): node tools/fotos.mjs
// Solo recorta, endereza, iguala escala y agranda. El "antes" y el "después" reciben el mismo tratamiento:
// nunca se retoca piel, labios ni facciones.
import { execFileSync } from 'node:child_process';
const SRC = '../03-contenido/imagenes/casos-originales/', OUT = 'assets/img/antes-despues/';
const nivel = 'rotate=-0.0228:bilinear=1';        // endereza los ojos del "después"
const suave = 'deblock=filter=weak:block=8,hqdn3d=1.5:1.5:0:0'; // quita cuadros de compresión
const fotos = [
  // salida, original, recorte (ancho:alto:x:y), tamaño final, filtro previo
  ['rostro-antes', 'rejuvenecimiento-antes', '1080:1080:0:0', '1080:1080'],
  ['rostro-despues', 'rejuvenecimiento-despues', '931:931:87:34', '1080:1080', nivel],
  ['rostro-antes-ancho', 'rejuvenecimiento-antes', '1080:675:0:320', '1280:800'],
  ['rostro-despues-ancho', 'rejuvenecimiento-despues', '931:582:87:310', '1280:800', nivel],
  ['labios-2-antes', 'labios-2-antes', '440:440:0:0', '960:960', suave],
  ['labios-2-despues', 'labios-2-despues', '440:440:0:0', '960:960', suave],
  ['labios-2-antes-ancho', 'labios-2-antes', '440:275:0:125', '1280:800', suave],
  ['labios-2-despues-ancho', 'labios-2-despues', '440:275:0:125', '1280:800', suave],
  ['labios-1-antes', 'labios-1-antes', '375:375:0:0', '960:960', suave],
  ['labios-1-despues', 'labios-1-despues', '375:375:0:0', '960:960', suave],
  ['galeria-labios', 'labios-definicion', '800:1000:140:0', '800:1000'],
  ['galeria-perfil', 'rino-perfil-2', '640:800:80:40', '800:1000'],
  ['galeria-volumen', 'labios-volumen', '920:1150:100:60', '800:1000'],
  ['galeria-mandibula', 'ultraformer-2', '464:580:0:0', '800:1000'],
  // fotogramas de los videos del doctor, sin los subtítulos
  ['deseo-perfil', 'video-perfil', '600:750:0:170', '960:1200'],
  ['deseo-labios', 'video-labios', '720:900:0:120', '960:1200'],
  ['deseo-rostro', 'video-rostro', '704:880:16:90', '960:1200'],
  ['cita-1', 'cita-escribes', '540:405:0:400', '960:720'],
  ['cita-2', 'cita-valoracion', '720:540:0:170', '960:720'],
  ['cita-3', 'cita-plan', '720:540:0:270', '960:720'],
  ['cita-4', 'cita-acompana', '720:540:0:425', '960:720'],
  ['toxina', 'aplicacion-loop', '720:600:0:280', '1260:1050'],
];
for (const [out, src, crop, size, pre] of fotos)
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${SRC}${src}.jpg`, '-vf', `${pre ? pre + ',' : ''}crop=${crop},scale=${size}:flags=lanczos`, '-frames:v', '1', '-q:v', '3', `${OUT}${out}.jpg`]);
console.log(`✓ ${fotos.length} fotos`);

// Copia ligera (.webp) de cada foto; build.mjs la usa sola en las páginas y deja el .jpg para buscadores y redes
import { readdirSync } from 'node:fs';
let n = 0;
for (const f of readdirSync('assets/img', { recursive: true }).map(x => x.replaceAll('\\', '/'))) {
  if (!f.endsWith('.jpg') || f === 'compartir.jpg') continue;
  const max = /medellin-noche|retrato/.test(f) ? 1400 : f.startsWith('turismo/') ? 1100 : 1000;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `assets/img/${f}`, '-vf', `scale='min(${max},iw)':-2:flags=lanczos`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', '-compression_level', '6', `assets/img/${f.replace(/jpg$/, 'webp')}`]);
  n++;
}
for (const f of readdirSync('assets/video').filter(x => x.endsWith('.jpg')))
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `assets/video/${f}`, '-vf', "scale='min(640,iw)':-2:flags=lanczos", '-frames:v', '1', '-c:v', 'libwebp', '-quality', '78', `assets/video/${f.replace(/jpg$/, 'webp')}`]);
console.log(`✓ ${n} copias ligeras`);
