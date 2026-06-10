/**
 * ================================================================
 *  Ruleta de Vocabulario en Inglés — Aplicación Principal
 *  Archivo: js/app.js
 *  Autor:   Neider Guindigua
 *  © 2026 Neider Guindigua. Todos los derechos reservados.
 *
 *  Módulos:
 *    1. VOCABULARIO Y TRADUCCIONES
 *    2. CONFIGURACIÓN DE LA RULETA (Canvas)
 *    3. LÓGICA DE GIRO
 *    4. SÍNTESIS DE VOZ (TTS)
 *    5. RECONOCIMIENTO DE VOZ (STT)
 *    6. PANEL DE PUNTAJE E HISTORIAL
 *    7. RETROALIMENTACIÓN VISUAL
 *    8. MODAL DE RESULTADO
 *    9. INICIALIZACIÓN
 * ================================================================
 */

'use strict';

/* ================================================================
   1. VOCABULARIO Y TRADUCCIONES
   20 palabras de uso común en inglés con su traducción al español
================================================================ */
const VOCABULARY = [
  { word: 'apple',    translation: 'manzana'    },
  { word: 'dog',      translation: 'perro'      },
  { word: 'cat',      translation: 'gato'       },
  { word: 'house',    translation: 'casa'       },
  { word: 'school',   translation: 'escuela'    },
  { word: 'water',    translation: 'agua'       },
  { word: 'book',     translation: 'libro'      },
  { word: 'teacher',  translation: 'maestro/a'  },
  { word: 'computer', translation: 'computadora'},
  { word: 'music',    translation: 'música'     },
  { word: 'flower',   translation: 'flor'       },
  { word: 'bird',     translation: 'pájaro'     },
  { word: 'sun',      translation: 'sol'        },
  { word: 'moon',     translation: 'luna'       },
  { word: 'friend',   translation: 'amigo/a'   },
  { word: 'chair',    translation: 'silla'      },
  { word: 'phone',    translation: 'teléfono'   },
  { word: 'star',     translation: 'estrella'   },
  { word: 'bread',    translation: 'pan'        },
  { word: 'tree',     translation: 'árbol'      },
];

/* Paleta de colores para cada sector de la ruleta */
const WHEEL_COLORS = [
  '#6c63ff', '#ff6b9d', '#43e7ad', '#ffd166', '#4dc9ff',
  '#f8a5c2', '#a29bfe', '#55efc4', '#fdcb6e', '#74b9ff',
  '#e17055', '#fd79a8', '#6c5ce7', '#00b894', '#e84393',
  '#0984e3', '#fab1a0', '#81ecec', '#dfe6e9', '#b2bec3',
];

/* ================================================================
   2. CONFIGURACIÓN DE LA RULETA (Canvas)
================================================================ */
const canvas  = document.getElementById('rouletteCanvas');
const ctx     = canvas.getContext('2d');
const NUM_SECTORS = VOCABULARY.length; // 20 sectores
const ARC     = (2 * Math.PI) / NUM_SECTORS; // ángulo por sector
const RADIUS  = canvas.width / 2;            // radio en píxeles

/**
 * Dibuja la ruleta en su estado actual.
 * @param {number} angle - Ángulo de rotación actual (radianes).
 */
function drawWheel(angle) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < NUM_SECTORS; i++) {
    const startAngle = angle + i * ARC;
    const endAngle   = startAngle + ARC;

    // ---- Sector de fondo ----
    ctx.beginPath();
    ctx.moveTo(RADIUS, RADIUS);
    ctx.arc(RADIUS, RADIUS, RADIUS - 8, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
    ctx.fill();

    // ---- Borde del sector ----
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth   = 2;
    ctx.stroke();

    // ---- Texto de la palabra ----
    ctx.save();
    ctx.translate(RADIUS, RADIUS);
    ctx.rotate(startAngle + ARC / 2);

    // Sombra del texto
    ctx.shadowColor   = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur    = 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;

    ctx.fillStyle = '#fff';
    ctx.font      = 'bold 13px Outfit, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(VOCABULARY[i].word, RADIUS - 18, 0);
    ctx.restore();
  }

  // ---- Círculo central decorativo ----
  ctx.beginPath();
  ctx.arc(RADIUS, RADIUS, 28, 0, 2 * Math.PI);
  const grad = ctx.createRadialGradient(RADIUS, RADIUS, 4, RADIUS, RADIUS, 28);
  grad.addColorStop(0, '#ffd166');
  grad.addColorStop(1, '#e84393');
  ctx.fillStyle = grad;
  ctx.shadowColor = 'rgba(255,209,102,0.6)';
  ctx.shadowBlur  = 16;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(RADIUS, RADIUS, 28, 0, 2 * Math.PI);
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth   = 2;
  ctx.stroke();

  // ---- Ícono central ----
  ctx.shadowBlur = 0;
  ctx.fillStyle  = '#fff';
  ctx.font       = 'bold 18px Outfit, sans-serif';
  ctx.textAlign  = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🎡', RADIUS, RADIUS);
}

/* ================================================================
   3. LÓGICA DE GIRO
================================================================ */
let currentAngle  = 0;      // Ángulo actual de la ruleta (rad)
let isSpinning    = false;   // True mientras la ruleta gira
let selectedWord  = null;    // Palabra seleccionada actual

const spinBtn = document.getElementById('spinBtn');

/**
 * Inicia el giro de la ruleta con una duración y velocidad aleatorias.
 */
function spinWheel() {
  if (isSpinning) return;

  // Limpiar estado anterior
  resetPronunciationState();

  isSpinning = true;
  spinBtn.disabled = true;
  document.getElementById('listenBtn').disabled = true;
  document.getElementById('recordBtn').disabled  = true;

  // Parámetros de la animación
  const totalRotation = (Math.random() * 5 + 8) * 2 * Math.PI; // 8–13 vueltas
  const duration      = Math.random() * 1500 + 3500;             // 3.5–5 s
  let startTime = null;

  /**
   * Frame de animación del giro.
   * Usa una función de easing "ease-out" para desacelerar gradualmente.
   * @param {number} timestamp
   */
  function animate(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed  = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Easing: easeOutCubic
    const eased   = 1 - Math.pow(1 - progress, 3);
    const angle   = currentAngle + totalRotation * eased;

    drawWheel(angle);

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // La ruleta se detuvo
      currentAngle = angle % (2 * Math.PI);
      isSpinning   = false;
      spinBtn.disabled = false;
      onWheelStop();
    }
  }

  requestAnimationFrame(animate);
}

/**
 * Determina qué sector quedó en la posición de la flecha (parte superior)
 * y muestra la palabra seleccionada.
 */
function onWheelStop() {
  // La flecha apunta a -π/2 (parte superior). Calculamos qué sector
  // cae ahí según el ángulo actual de la ruleta.
  const pointerAngle = (3 * Math.PI / 2); // 270° → parte superior
  const normalized   = ((pointerAngle - currentAngle) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
  const sectorIndex  = Math.floor(normalized / ARC) % NUM_SECTORS;

  selectedWord = VOCABULARY[sectorIndex];

  // Mostrar palabra
  showSelectedWord(selectedWord);

  // Pronunciar automáticamente después de un breve retardo
  setTimeout(() => speakWord(selectedWord.word), 700);

  // Habilitar controles
  document.getElementById('listenBtn').disabled = false;
  document.getElementById('recordBtn').disabled  = false;
}

/* ================================================================
   4. SÍNTESIS DE VOZ (Text-To-Speech)
   Utiliza la Web Speech API — SpeechSynthesis
================================================================ */

/**
 * Pronuncia una palabra en inglés usando la síntesis de voz del navegador.
 * @param {string} text - Texto a pronunciar.
 */
function speakWord(text) {
  if (!('speechSynthesis' in window)) {
    console.warn('SpeechSynthesis no está disponible en este navegador.');
    return;
  }

  // Cancelar cualquier reproducción activa
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang  = 'en-US';   // Inglés americano
  utterance.rate  = 0.85;      // Velocidad ligeramente reducida para mayor claridad
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // Seleccionar la mejor voz disponible en inglés
  const voices = window.speechSynthesis.getVoices();
  const enVoice = voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('female'))
               || voices.find(v => v.lang.startsWith('en-US'))
               || voices.find(v => v.lang.startsWith('en'));

  if (enVoice) utterance.voice = enVoice;

  window.speechSynthesis.speak(utterance);
}

// Asegurar que las voces estén cargadas (algunos navegadores las cargan asíncronamente)
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices(); // Precarga las voces
  };
}

/* ================================================================
   5. RECONOCIMIENTO DE VOZ (Speech-To-Text)
   Utiliza la Web Speech API — SpeechRecognition
================================================================ */
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isRecording = false;

/**
 * Inicializa el motor de reconocimiento de voz si está disponible.
 */
function initSpeechRecognition() {
  if (!SpeechRecognition) {
    console.warn('SpeechRecognition no está disponible en este navegador.');
    document.getElementById('recordBtn').title =
      'Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge.';
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang          = 'en-US'; // Escuchar en inglés
  recognition.continuous    = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 5;     // Considerar hasta 5 alternativas

  // ---- Eventos del reconocimiento ----

  recognition.onstart = () => {
    isRecording = true;
    updateMicStatus('active', '🎙️ Escuchando… pronuncia la palabra');
    document.getElementById('recordBtn').classList.add('recording');
    document.getElementById('recordBtnText').textContent = 'Escuchando…';
  };

  recognition.onend = () => {
    isRecording = false;
    updateMicStatus('idle', '');
    document.getElementById('recordBtn').classList.remove('recording');
    document.getElementById('recordBtnText').textContent = 'Pronunciar';
  };

  recognition.onerror = (event) => {
    isRecording = false;
    document.getElementById('recordBtn').classList.remove('recording');
    document.getElementById('recordBtnText').textContent = 'Pronunciar';

    let errorMsg = '';
    switch (event.error) {
      case 'not-allowed':
        errorMsg = '⚠️ Permiso de micrófono denegado. Habilítalo en la configuración del navegador.';
        break;
      case 'no-speech':
        errorMsg = '🔇 No se detectó voz. Intenta de nuevo.';
        break;
      case 'network':
        errorMsg = '🌐 Error de red. Verifica tu conexión a internet.';
        break;
      default:
        errorMsg = `❌ Error: ${event.error}`;
    }
    updateMicStatus('error', errorMsg);
  };

  recognition.onresult = (event) => {
    // Recopilar todas las alternativas reconocidas
    const alternatives = [];
    for (let i = 0; i < event.results[0].length; i++) {
      alternatives.push(event.results[0][i].transcript.toLowerCase().trim());
    }

    console.log('Alternativas reconocidas:', alternatives);
    evaluatePronunciation(alternatives);
  };
}

/**
 * Inicia o detiene la grabación de voz.
 */
function toggleRecording() {
  if (!recognition) {
    alert('Tu navegador no soporta reconocimiento de voz.\nUsa Google Chrome o Microsoft Edge.');
    return;
  }
  if (!selectedWord) return;

  if (isRecording) {
    recognition.stop();
  } else {
    try {
      recognition.start();
    } catch (e) {
      // Si ya estaba activo, detener y reiniciar
      recognition.stop();
      setTimeout(() => recognition.start(), 200);
    }
  }
}

/* ================================================================
   6. EVALUACIÓN DE LA PRONUNCIACIÓN
================================================================ */
let scoreTotal   = 0;
let scoreCorrect = 0;
let scoreError   = 0;
let attemptCount = 0;

/**
 * Compara las alternativas reconocidas con la palabra esperada
 * y actualiza el puntaje y la retroalimentación.
 * @param {string[]} alternatives - Palabras reconocidas por la API.
 */
function evaluatePronunciation(alternatives) {
  if (!selectedWord) return;

  const expected = selectedWord.word.toLowerCase().trim();

  // Normalizar alternativas (remover signos de puntuación)
  const normalize = (s) => s.replace(/[.,!?;:'"]/g, '').trim();
  const normalizedAlts = alternatives.map(normalize);

  // Verificar coincidencia exacta o aproximada
  let isCorrect = normalizedAlts.some(alt => alt === expected);

  // Si no hay coincidencia exacta, intentar coincidencia parcial
  // (por si el reconocedor captó palabras adicionales)
  if (!isCorrect) {
    isCorrect = normalizedAlts.some(alt => alt.split(' ').includes(expected));
  }

  // Registrar intento
  attemptCount++;
  const said = alternatives[0] || '(no detectado)';

  if (isCorrect) {
    scoreCorrect++;
    scoreTotal += 10;
    showFeedback('correct', said);
    updateScore();
    addHistoryItem(expected, said, true);
    triggerConfetti();
    showModal(true, expected);
  } else {
    scoreError++;
    showFeedback('incorrect', said);
    updateScore();
    addHistoryItem(expected, said, false);
    shakeWordCard();
    showModal(false, expected, said);
  }
}

/* ================================================================
   7. PANEL DE PUNTAJE E HISTORIAL
================================================================ */

/**
 * Actualiza los valores mostrados en el panel de puntaje
 * con una pequeña animación de "pop".
 */
function updateScore() {
  const totalEl   = document.getElementById('scoreTotal');
  const correctEl = document.getElementById('scoreCorrect');
  const errorEl   = document.getElementById('scoreError');

  totalEl.textContent   = scoreTotal;
  correctEl.textContent = scoreCorrect;
  errorEl.textContent   = scoreError;

  [totalEl, correctEl, errorEl].forEach(el => {
    el.classList.remove('pop');
    void el.offsetWidth; // Forzar reflow para reiniciar la animación
    el.classList.add('pop');
    setTimeout(() => el.classList.remove('pop'), 400);
  });
}

/**
 * Agrega un ítem al historial de intentos.
 * @param {string}  word    - Palabra esperada.
 * @param {string}  said    - Palabra pronunciada/reconocida.
 * @param {boolean} correct - Si fue correcta.
 */
function addHistoryItem(word, said, correct) {
  const historyList  = document.getElementById('historyList');
  const historyEmpty = document.getElementById('historyEmpty');

  // Ocultar mensaje vacío
  if (historyEmpty) historyEmpty.style.display = 'none';

  const item = document.createElement('div');
  item.className = `history-item ${correct ? 'correct' : 'incorrect'}`;
  item.setAttribute('role', 'listitem');
  item.innerHTML = `
    <span class="history-num">${attemptCount}.</span>
    <span class="history-word">«${word}»</span>
    <span class="history-said">→ "${said}"</span>
    <span class="history-badge ${correct ? 'correct' : 'incorrect'}">
      ${correct ? '✅ Correcto' : '❌ Incorrecto'}
    </span>
  `;

  // Insertar al inicio para mostrar el último primero
  historyList.insertBefore(item, historyList.firstChild);

  // Desplazar hacia arriba
  historyList.scrollTop = 0;
}

/* ================================================================
   8. RETROALIMENTACIÓN VISUAL
================================================================ */

/**
 * Muestra la tarjeta de la palabra seleccionada con animación.
 * @param {{ word: string, translation: string }} wordObj
 */
function showSelectedWord(wordObj) {
  const wordCard       = document.getElementById('wordCard');
  const selectedWordEl = document.getElementById('selectedWord');
  const translationEl  = document.getElementById('wordTranslation');
  const hintEl         = wordCard.querySelector('.word-card-hint');

  // Remover clases de estado anterior
  wordCard.classList.remove('correct', 'incorrect');

  // Forzar re-animación
  selectedWordEl.style.animation = 'none';
  void selectedWordEl.offsetWidth;
  selectedWordEl.style.animation = '';

  if (hintEl) hintEl.style.display = 'none';
  selectedWordEl.textContent  = wordObj.word;
  translationEl.textContent   = `(${wordObj.translation})`;

  // Limpiar retroalimentación anterior
  const feedbackPanel = document.getElementById('feedbackPanel');
  feedbackPanel.className = 'feedback-panel';
  document.getElementById('feedbackIcon').textContent    = '';
  document.getElementById('feedbackMessage').textContent = '💬 Escucha y repite la palabra';
  document.getElementById('feedbackDetail').textContent  = 'Pulsa "Pronunciar" para grabar tu voz';
}

/**
 * Muestra el resultado de la pronunciación en el panel de retroalimentación.
 * @param {'correct'|'incorrect'} result
 * @param {string} said - Lo que dijo el usuario.
 */
function showFeedback(result, said) {
  const panel   = document.getElementById('feedbackPanel');
  const icon    = document.getElementById('feedbackIcon');
  const message = document.getElementById('feedbackMessage');
  const detail  = document.getElementById('feedbackDetail');
  const wordCard = document.getElementById('wordCard');

  panel.className = `feedback-panel ${result}`;
  wordCard.classList.remove('correct', 'incorrect');
  wordCard.classList.add(result);

  icon.classList.remove('animate');
  void icon.offsetWidth;
  icon.classList.add('animate');

  if (result === 'correct') {
    icon.textContent    = '🎉';
    message.textContent = '¡Excelente pronunciación! +10 puntos';
    detail.textContent  = `Dijiste: "${said}"`;
  } else {
    icon.textContent    = '😅';
    message.textContent = '¡Casi! Inténtalo de nuevo';
    detail.textContent  = `Escuché: "${said}" | Esperaba: "${selectedWord.word}"`;
  }
}

/**
 * Agita la tarjeta de la palabra (animación de error).
 */
function shakeWordCard() {
  const wordCard = document.getElementById('wordCard');
  wordCard.classList.remove('shake');
  void wordCard.offsetWidth;
  wordCard.classList.add('shake');
  setTimeout(() => wordCard.classList.remove('shake'), 600);
}

/**
 * Actualiza el texto e ícono del estado del micrófono.
 * @param {'active'|'idle'|'error'} state
 * @param {string} message
 */
function updateMicStatus(state, message) {
  const micWaves  = document.getElementById('micWaves');
  const micText   = document.getElementById('micStatusText');

  micText.textContent = message;

  if (state === 'active') {
    micWaves.classList.add('active');
  } else {
    micWaves.classList.remove('active');
  }
}

/**
 * Restablece el estado de pronunciación al girar la ruleta de nuevo.
 */
function resetPronunciationState() {
  selectedWord = null;

  // Tarjeta de palabra
  const wordCard       = document.getElementById('wordCard');
  const hintEl         = wordCard.querySelector('.word-card-hint');
  const selectedWordEl = document.getElementById('selectedWord');
  const translationEl  = document.getElementById('wordTranslation');

  wordCard.className = 'word-card';
  if (hintEl) hintEl.style.display = '';
  selectedWordEl.textContent = '';
  translationEl.textContent  = '';

  // Retroalimentación
  const panel   = document.getElementById('feedbackPanel');
  panel.className = 'feedback-panel';
  document.getElementById('feedbackIcon').textContent    = '';
  document.getElementById('feedbackMessage').textContent = '';
  document.getElementById('feedbackDetail').textContent  = '';

  // Micrófono
  updateMicStatus('idle', '');

  // Detener grabación activa
  if (isRecording && recognition) recognition.stop();
}

/* ================================================================
   9. MODAL DE RESULTADO DESTACADO
================================================================ */

/**
 * Muestra el modal de resultado.
 * @param {boolean} isCorrect
 * @param {string}  word
 * @param {string}  [said] - Solo para errores.
 */
function showModal(isCorrect, word, said = '') {
  const modal   = document.getElementById('resultModal');
  const emoji   = document.getElementById('modalEmoji');
  const title   = document.getElementById('modalTitle');
  const body    = document.getElementById('modalBody');

  if (isCorrect) {
    emoji.textContent = '🎊';
    title.textContent = '¡Perfecto!';
    body.textContent  = `Pronunciaste correctamente la palabra "${word}". ¡Sigue así!`;
  } else {
    emoji.textContent = '💪';
    title.textContent = '¡Sigue practicando!';
    body.textContent  = `La palabra era "${word}" pero escuché "${said}". ¡Inténtalo de nuevo!`;
  }

  modal.hidden = false;
}

/**
 * Cierra el modal de resultado.
 */
function closeModal() {
  document.getElementById('resultModal').hidden = true;
}

/* ================================================================
   10. CONFETI (Animación de celebración)
================================================================ */

/**
 * Lanza una lluvia de confeti al acertar.
 */
function triggerConfetti() {
  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);

  const colors = ['#6c63ff', '#ff6b9d', '#43e7ad', '#ffd166', '#4dc9ff', '#fff'];
  const count  = 80;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';

    const size    = Math.random() * 10 + 6;
    const color   = colors[Math.floor(Math.random() * colors.length)];
    const left    = Math.random() * 100;
    const delay   = Math.random() * 0.8;
    const duration = Math.random() * 1.5 + 1.5;

    piece.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      left: ${left}%;
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
    `;

    container.appendChild(piece);
  }

  // Eliminar el contenedor después de la animación
  setTimeout(() => container.remove(), 3500);
}

/* ================================================================
   11. INICIALIZACIÓN DE LA APLICACIÓN
================================================================ */

/**
 * Punto de entrada. Se ejecuta cuando el DOM está listo.
 */
function init() {
  // Dibujar la ruleta en su estado inicial
  drawWheel(currentAngle);

  // Inicializar reconocimiento de voz
  initSpeechRecognition();

  // ---- Eventos de botones ----

  // Botón Girar
  spinBtn.addEventListener('click', spinWheel);

  // Botón Escuchar pronunciación
  document.getElementById('listenBtn').addEventListener('click', () => {
    if (selectedWord) speakWord(selectedWord.word);
  });

  // Botón Pronunciar / Grabar
  document.getElementById('recordBtn').addEventListener('click', toggleRecording);

  // Cerrar modal (botón)
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);

  // Cerrar modal (clic en el fondo)
  document.getElementById('modalBackdrop').addEventListener('click', closeModal);

  // Cerrar modal (tecla Escape)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  console.log(
    '%c🎡 Ruleta de Vocabulario en Inglés\n%c© 2026 Neider Guindigua',
    'color:#ffd166;font-size:16px;font-weight:bold;',
    'color:#b8c4e0;font-size:11px;'
  );
}

// Ejecutar al cargar el DOM
document.addEventListener('DOMContentLoaded', init);
