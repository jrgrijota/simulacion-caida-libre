// RETOS de la escena de Caída libre. Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en js/escena.js
// (comprobarRetos y valorarCalculo). Sin álbum.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-caida-libre-retos',
    retos: [
        { id: 'apolo', txt: 'Como en el Apolo 15: suelta la pluma y la bola de acero a la vez en la Luna.', pista: 'En Vertical, activa «Comparar».' },
        { id: 'alcance', txt: 'El mayor alcance: desde el suelo y sin aire, encuentra el ángulo que llega más lejos.' },
        { id: 'gemelos', txt: 'Ángulos gemelos: consigue el mismo alcance con dos ángulos distintos.' },
        { id: 'horizontal', txt: 'Horizontal y soltada: lanza en horizontal y suelta otra bola a la vez. ¿Cuál llega antes?', pista: 'En Parabólico, activa «Soltar otra».' },
        { id: 'calculista', n: 4, txt: 'Calculista: acierta los cuatro problemas de «Calcula y comprueba».' },
    ],
    progreso: (r, d) => r.id === 'calculista' ? Object.keys(d.calc || {}).length / 4 : (d.hechos[r.id] ? 1 : 0),
});
