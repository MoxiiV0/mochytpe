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
  let volume = 70;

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
    const keyValue = keyChar.charCodeAt(0); // código ASCII
    // Mapeo simple: agudos para teclas de izquierda, graves para derecha
    const frequencyOffset = (keyValue - 97) * 2; // 97 = 'a'
    const frequency = Math.max(100, baseFrequency + frequencyOffset);
    
    // Calcular volumen con el slider
    const adjustedVolume = volume / 100 * volume; // Ajustar volumen
    
    // Crear oscilador principal
    const oscillator = ctx.createOscillator();
    const mainGain = ctx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    
    mainGain.gain.value = adjustedVolume;
    mainGain.gain.setValueAtTime(adjustedVolume, ctx.currentTime);
    
    // Desvanecimiento tipo "golpe de martillo" - rápido al inicio, luego suave
    mainGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    
    // Crear "click" percusivo (simula el contacto de la tecla)
    const clickOscillator = ctx.createOscillator();
    const clickGain = ctx.createGain();
    
    clickOscillator.type = 'square';
    clickOscillator.frequency.value = 1200 + Math.random() * 200;
    
    clickGain.gain.value = adjustedVolume * clickRatio;
    clickGain.gain.setValueAtTime(adjustedVolume * clickRatio, ctx.currentTime);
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

  // ===== INTERFAZ Y EVENTOS =====

  // Elementos DOM
  const docContent = document.getElementById('docContent');
  const textInput = document.querySelector('.text-input');
  const settingsBar = document.getElementById('settingsBar');
  const settingsPanel = document.getElementById('settingsPanel');
  const darkModeBtn = document.getElementById('darkModeBtn');
  const settingsBtn = document.getElementById('settingsBtn');
  const wordDoc = document.querySelector('.word-doc');
  const soundToggle = document.getElementById('soundToggle');
  const statusText = document.getElementById('statusText');
  const bottomControls = document.getElementById('bottomControls');
  const volumeSlider = document.getElementById('volumeSlider');
  const volumeValue = document.getElementById('volumeValue');
  const soundEnabled = document.getElementById('soundEnabled');
  const docDate = document.getElementById('docDate');

  // Estado del modo oscuro
  let isDarkMode = false;

  // Alternar modo oscuro
  function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode', isDarkMode);
    wordDoc.classList.toggle('dark-mode', isDarkMode);
    settingsBar.classList.toggle('dark-mode', isDarkMode);
    settingsPanel.classList.toggle('dark-mode', isDarkMode);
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

  // Cambiar volumen
  function changeVolume(value) {
    volume = value;
    volumeValue.textContent = `${value}%`;
  }

  // Mostrar/ocultar panel de configuración
  function toggleSettingsPanel() {
    settingsPanel.style.display = settingsPanel.style.display === 'none' ? 'block' : 'none';
  }

  // Event listeners
  
  // Botón modo oscuro
  darkModeBtn.addEventListener('click', toggleDarkMode);
  
  // Botón configurar (mostrar/ocultar panel)
  settingsBtn.addEventListener('click', toggleSettingsPanel);
  
  // Alternar sonido
  soundToggle.addEventListener('click', toggleSoundMode);
  
  // Inicializar audio después de interacción del usuario
  document.body.addEventListener('click', () => {
    initAudioContext();
  }, { once: true });

  // Manejar teclas en el área de contenido
  docContent.addEventListener('keydown', (event) => {
    // Evitar que las teclas del sistema afecten el área
    if (event.key === 'Escape') {
      docContent.blur();
      return;
    }
    
    // Capturar carácter tecleado
    if (event.key.length === 1 && event.key.match(/[a-zA-Z]/)) {
      const keyChar = event.key;
      setTimeout(() => {
        playMechanicalSound(keyChar);
        
        // Feedback visual sutil
        docContent.style.borderColor = '#d4a853';
        setTimeout(() => {
          docContent.style.borderColor = '';
        }, 50);
      }, 5);
    }
    
    // Sonido Enter
    if (event.key === 'Enter') {
      setTimeout(() => {
        playMechanicalSound('Enter');
      }, 10);
    }
    
    // Sonido Backspace
    if (event.key === 'Backspace') {
      setTimeout(() => {
        playMechanicalSound('Backspace');
      }, 10);
    }
  });

  // Efecto al hacer clic en el área de contenido
  docContent.addEventListener('mousedown', () => {
    docContent.focus();
  });

  // Enfocar área al cargar
  setTimeout(() => {
    docContent.focus();
  }, 100);

  // Actualizar indicador de estado
  docContent.addEventListener('input', () => {
    const text = docContent.textContent || '';
    statusText.textContent = text.length > 0 
      ? `Escribiendo... ${text.length} caracteres` 
      : 'Listo para escribir';
  });

  // Configurar fecha en el encabezado
  const today = new Date();
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  docDate.textContent = today.toLocaleDateString('es-ES', options);

  // Configurar botones de tipo de sonido
  document.querySelectorAll('.sound-type-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const type = e.currentTarget.dataset.type;
      changeSoundType(type);
    });
  });

  // Configurar slider de volumen
  volumeSlider.addEventListener('input', (e) => {
    changeVolume(e.target.value);
  });

  // Configurar toggle de sonido
  soundEnabled.addEventListener('change', (e) => {
    isMuted = !e.target.checked;
    soundToggle.setAttribute('aria-label', isMuted ? 'Encender sonidos' : 'Apagar sonidos');
    statusText.textContent = isMuted ? 'Sonidos silenciosos' : 'Sonidos activados';
  });

  // Animación de entrada
  setTimeout(() => {
    const textarea = document.querySelector('.text-input');
    if (textarea) {
      textarea.style.opacity = '1';
      textarea.style.transform = 'translateY(0)';
    }
  }, 300);
});