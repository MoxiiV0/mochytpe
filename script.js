document.addEventListener('DOMContentLoaded', () => {
  // ===== CONFIGURACIÓN DE SONIDOS MEcANICALES =====
  // Simula teclado mecánico con efectos de "click" y "golpe de martillo"
  const mechanicalSounds = {
    // Tipos de switches mecánicos característicos
    'clicky': { // Azules/browns - sonido de click prominente
      baseFrequency: 440,
      type: 'square',
      volume: 0.15,
      clickRatio: 0.3
    },
    'tactile': { // Marrones - toque medio
      baseFrequency: 330,
      type: 'sine',
      volume: 0.12,
      clickRatio: 0.2
    },
    'linear': { // Rojos - suave, sin click
      baseFrequency: 294,
      type: 'sine',
      volume: 0.1,
      clickRatio: 0.1
    }
  };

  // Estado actual de sonido
  let currentSoundType = 'clicky';
  let audioContext = null;
  let isMuted = false;

  // Inicializar contexto de audio
  function initAudioContext() {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      // Reautomatizar si necesario
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }
    } catch (e) {
      console.error('Web Audio API no disponible');
    }
  }

  function getAudioContext() {
    if (!audioContext) initAudioContext();
    return audioContext;
  }

  // Sonido de tecla mecánica
  function playMechanicalSound(keyChar) {
    const ctx = getAudioContext();
    if (!ctx || isMuted) return;
    
    const soundConfig = mechanicalSounds[currentSoundType];
    if (!soundConfig) return;
    
    const { baseFrequency, type, volume, clickRatio } = soundConfig;
    
    // Calcular frecuencia basándose en la tecla
    // Distribuir tonos por el rango de teclas
    const keyValue = keyChar.toLowerCodePoint(0); // código ASCII
    // Mapeo simple: agudos para teclas de izquierda, graves para derecha
    const frequencyOffset = (keyValue - 97) * 2; // 97 = 'a'
    const frequency = Math.max(100, baseFrequency + frequencyOffset);
    
    // Crear oscilador principal
    const oscillator = ctx.createOscillator();
    const mainGain = ctx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    
    mainGain.gain.value = volume;
    mainGain.gain.setValueAtTime(volume, ctx.currentTime);
    
    // Desvanecimiento tipo "golpe de martillo" - rápido al inicio, luego suave
    mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    
    // Crear "click" percusivo (simula el contacto de la tecla)
    const clickOscillator = ctx.createOscillator();
    const clickGain = ctx.createGain();
    
    clickOscillator.type = 'square';
    clickOscillator.frequency.value = 1200 + Math.random() * 200;
    
    clickGain.gain.value = volume * clickRatio;
    clickGain.gain.setValueAtTime(volume * clickRatio, ctx.currentTime);
    clickGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
    
    // Conectar todo
    oscillator.connect(mainGain);
    clickOscillator.connect(clickGain);
    
    clickGain.connect(ctx.destination);
    mainGain.connect(ctx.destination);
    
    // Reproducir
    oscillator.start(ctx.currentTime);
    clickOscillator.start(ctx.currentTime);
    
    // Parar con fade out
    oscillator.stop(ctx.currentTime + 0.08);
    clickOscillator.stop(ctx.currentTime + 0.03);
  }

  // Mapeo de caracteres a frecuencias para sensación mecánica
  const keyFrequencyMap = {
    // Letras con frecuencias características de teclado mecánico
    'a': 261, 'b': 247, 'c': 277, 'd': 293, 'e': 329, 'f': 349,
    'g': 392, 'h': 415, 'i': 440, 'j': 466, 'k': 493, 'l': 523,
    'm': 293, 'n': 329, 'o': 392, 'p': 440, 'q': 261, 'r': 329,
    's': 349, 't': 392, 'u': 440, 'v': 392, 'w': 369, 'x': 415,
    'y': 440, 'z': 277,
    
    // Mayúsculas y números tienen tono ligeramente diferente
    'A': 277, '1': 329, '2': 349, '3': 392, '4': 440, '5': 494,
    '6': 523, '7': 587, '8': 659, '9': 698, '0': 784,
    
    // Símbolos
    '.': 196, ',': 247, '!': 523, '?': 392, ':': 261, ';': 329,
    '-': 293, '_': 247, '+': 523, '=': 392, '@': 330, '#': 440,
    '$': 329, '%': 392, '^': 440, '&': 349, '*': 392, '(': 261,
    ')': 329, '[': 277, ']': 369, '{': 293, '}': 329, '|': 261,
    '\\': 369, '<': 247, '>': 329, '/': 277, ' ': 0, 'Enter': 0, 'Backspace': 0
  };

  // ===== INTERFAZ Y EVENTOS =====

  // Elementos DOM
  const docContent = document.getElementById('docContent');
  const textInput = document.querySelector('.text-input');
  const settingsBar = document.getElementById('settingsBar');
  const darkModeBtn = document.getElementById('darkModeBtn');
  const settingsBtn = document.getElementById('settingsBtn');
  const wordDoc = document.querySelector('.word-doc');
  const soundToggle = document.getElementById('soundToggle');
  const statusText = document.getElementById('statusText');
  const bottomControls = document.getElementById('bottomControls');

  // Estado del modo oscuro
  let isDarkMode = false;

  // Alternar modo oscuro
  function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode', isDarkMode);
    wordDoc.classList.toggle('dark-mode', isDarkMode);
    settingsBar.classList.toggle('dark-mode', isDarkMode);
    soundToggle.classList.toggle('dark-mode', isDarkMode);
    
    // Cambiar icono
    const moonIcon = document.querySelector('.moon-icon');
    if (isDarkMode) {
      moonIcon.setAttribute('viewBox', '0 0 24 24');
      // El sol se dibujaría con SVG, pero usamos CSS para el cambio
      soundToggle.innerHTML = '☀️';
    } else {
      moonIcon.setAttribute('viewBox', '0 0 24 24');
      soundToggle.innerHTML = '🌙';
    }
  }

  // Alternar modo de sonido
  function toggleSoundMode() {
    isMuted = !isMuted;
    soundToggle.setAttribute('aria-label', isMuted ? 'Encender sonidos' : 'Apagar sonidos');
    statusText.textContent = isMuted ? 'Sonidos silenciosos' : 'Sonidos activados';
  }

  // Cambiar tipo de sonido
  function changeSoundType(type) {
    currentSoundType = type;
    const btns = document.querySelectorAll('.sound-type-btn');
    btns.forEach(btn => btn.classList.remove('active'));
    event.target?.classList.add('active');
  }

  // Event listeners
  
  // Botón modo oscuro
  darkModeBtn.addEventListener('click', toggleDarkMode);
  
  // Botón configurar (mostrar/ocultar barra)
  settingsBtn.addEventListener('click', () => {
    settingsBar.classList.toggle('expanded');
  });
  
  // Alternar sonido
  soundToggle.addEventListener('click', toggleSoundMode);
  
  // Inicializar audio después de interacción del usuario
  document.body.addEventListener('click', () => {
    initAudioContext();
  }, { once: true });

  // Capturar teclas en el textarea
  textInput.addEventListener('keydown', (event) => {
    // Evitar que las teclas del sistema afecten el textarea
    if (event.key === 'Escape') {
      textInput.blur();
      return;
    }
    
    // Capturar carácter tecleado
    if (event.key.length === 1 && event.key.match(/[a-zA-Z]/)) {
      const keyChar = event.key;
      setTimeout(() => {
        playMechanicalSound(keyChar);
        
        // Feedback visual sutil
        textInput.style.borderColor = '#d4a853';
        setTimeout(() => {
          textInput.style.borderColor = '';
        }, 50);
      }, 5);
    }
    
    // Sonido Enter
    if (event.key === 'Enter') {
      event.preventDefault(); // Evitar nuevo párrafo automático
      setTimeout(() => {
        playMechanicalSound('Enter');
        // Agregar nuevo párrafo
        const newPara = document.createElement('p');
        newPara.textContent = '';
        docContent.insertBefore(newPara, docContent.lastElementChild);
        textInput.focus();
      }, 10);
    }
    
    // Sonido Backspace
    if (event.key === 'Backspace') {
      setTimeout(() => {
        playMechanicalSound('Backspace');
        // Borrar carácter
        const currentText = textInput.value;
        textInput.value = currentText.slice(0, -1);
      }, 10);
    }
  });

  // Efecto al hacer clic en el textarea
  textInput.addEventListener('mousedown', () => {
    textInput.focus();
  });

  // Enfocar textarea al cargar
  setTimeout(() => {
    textInput.focus();
  }, 100);

  // Actualizar indicador de estado
  textInput.addEventListener('input', () => {
    statusText.textContent = textInput.value.length > 0 
      ? `Escribiendo... ${textInput.value.length} caracteres` 
      : 'Listo para escribir';
  });
});