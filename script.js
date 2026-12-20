document.addEventListener('DOMContentLoaded', () => {
  // Sonidos de teclas mecánicas - usando la API Web Audio Tone Generator
  // Cada letra tiene un tono ligeramente diferente para simular un teclado mecánico
  const keySounds = {
    // Fila superior números
    '1': { frequency: 330, type: 'sine', volume: 0.15 },
    '2': { frequency: 349, type: 'sine', volume: 0.15 },
    '3': { frequency: 392, type: 'sine', volume: 0.15 },
    '4': { frequency: 440, type: 'sine', volume: 0.15 },
    '5': { frequency: 494, type: 'sine', volume: 0.15 },
    '6': { frequency: 523, type: 'sine', volume: 0.15 },
    '7': { frequency: 587, type: 'sine', volume: 0.15 },
    '8': { frequency: 659, type: 'sine', volume: 0.15 },
    '9': { frequency: 698, type: 'sine', volume: 0.15 },
    '0': { frequency: 784, type: 'sine', volume: 0.15 },
    
    // Fila principal letras
    'q': { frequency: 262, type: 'sine', volume: 0.12 },
    'w': { frequency: 294, type: 'sine', volume: 0.12 },
    'e': { frequency: 330, type: 'sine', volume: 0.12 },
    'r': { frequency: 349, type: 'sine', volume: 0.12 },
    't': { frequency: 392, type: 'sine', volume: 0.12 },
    'y': { frequency: 440, type: 'sine', volume: 0.12 },
    'u': { frequency: 494, type: 'sine', volume: 0.12 },
    'i': { frequency: 523, type: 'sine', volume: 0.12 },
    'o': { frequency: 587, type: 'sine', volume: 0.12 },
    'p': { frequency: 659, type: 'sine', volume: 0.12 },
    
    // Fila inferior letras
    'a': { frequency: 277, type 'sine', volume: 0.12 },
    's': { frequency: 311, type: 'sine', volume: 0.12 },
    'd': { frequency: 349, type: 'sine', volume: 0.12 },
    'f': { frequency: 392, type: 'sine', volume: 0.12 },
    'g': { frequency: 440, type: 'sine', volume: 0.12 },
    'h': { frequency: 494, type: 'sine', volume: 0.12 },
    'j': { frequency: 523, type: 'sine', volume: 0.12 },
    'k': { frequency: 587, type: 'sine', volume: 0.12 },
    'l': { frequency: 659, type: 'sine', volume: 0.12 },
    
    // Fila inferior más
    ';': { frequency: 698, type: 'sine', volume: 0.12 },
    "'": { frequency: 784, type: 'sine', volume: 0.12 },
    
    // Tecla Enter
    'Enter': { frequency: 247, type: 'sine', volume: 0.2 },
    
    // Tecla Backspace
    'Backspace': { frequency: 294, type: 'sine', volume: 0.2 },
    
    // Tecla Tab
    'Tab': { frequency: 262, type: 'sine', volume: 0.2 },
    
    // Tecla Shift
    'Shift': { frequency: 220, type: 'sine', volume: 0.15 },
    
    // Tecla Ctrl
    'Ctrl': { frequency: 220, type: 'sine', volume: 0.15 },
    
    // Tecla Espacio
    'Espacio': { frequency: 131, type: 'sine', volume: 0.05 },
    
    // Tecla Enter grande
    'Entr': { frequency: 247, type: 'sine', volume: 0.2 },
  };

  // Crear contexto de audio una sola vez
  let audioContext = null;
  
  function getAudioContext() {
    if (!audioContext) {
      try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        console.error('Web Audio API no soportada');
        return null;
      }
    }
    return audioContext;
  }

  // Generar tono de teclado
  function playKeySound(keyData) {
    const ctx = getAudioContext();
    if (!ctx) return;
    
    if (ctx.state === 'suspended') {
      // Reanudar contexto de audio después de interacción del usuario
      ctx.resume();
    }
    
    const { frequency, type, volume } = keyData;
    
    // Crear oscilador
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    
    gainNode.gain.value = volume;
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    
    // Conectar: oscilador -> ganancia -> destino
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    // Reproducir
    oscillator.start(ctx.currentTime);
    
    // Desvanecimiento suave
    oscillator.stop(ctx.currentTime + 0.1);
    
    // Agregar un pequeño "click" percusivo para sensación mecánica
    const clickOscillator = ctx.createOscillator();
    const clickGain = ctx.createGain();
    
    clickOscillator.type = 'sine';
    clickOscillator.frequency.value = 800;
    clickGain.gain.value = 0.1 * volume;
    clickGain.gain.setValueAtTime(0.1 * volume, ctx.currentTime);
    clickGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    
    clickOscillator.connect(clickGain);
    clickGain.connect(ctx.destination);
    
    clickOscillator.start(ctx.currentTime);
    clickOscillator.stop(ctx.currentTime + 0.05);
  }

  // Mapear tecla del DOM a sonido
  function getSoundForKey(keyElement) {
    const key = keyElement.dataset.key;
    return keySounds[key] || null;
  }

  // Manejar pulsación de tecla
  function handleKeyDown(event) {
    const keyElement = event.target.closest('.key');
    if (!keyElement) return;
    
    // Visual feedback
    keyElement.classList.add('key-active');
    
    // Obtener y reproducir sonido
    const soundData = getSoundForKey(keyElement);
    if (soundData) {
      playKeySound(soundData);
    }
    
    // Pequeño delay para remover clase visual
    setTimeout(() => {
      keyElement.classList.remove('key-active');
    }, 50);
  }

  // Agregar evento de teclado global
  document.addEventListener('keydown', (event) => {
    // Solo reaccionar a teclas imprimibles y teclas del teclado
    const key = event.key.toLowerCase();
    
    // Buscar elemento de teclado correspondiente
    const keyElement = document.querySelector(`.key[data-key="${event.key}"`) || 
                       document.querySelector(`.key[data-key="${key}"`);
    
    if (keyElement) {
      handleKeyDown(event);
    }
  });

  // Agregar eventos a los elementos del teclado en pantalla
  document.querySelectorAll('.key').forEach(key => {
    key.addEventListener('mousedown', (e) => {
      e.preventDefault();
      handleKeyDown(e);
    });
    
    key.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
      }
    });
  });

  // Botón para reiniciar/reanudar sonidos
  const soundsIndicator = document.createElement('div');
  soundsIndicator.className = 'sounds-indicator';
  soundsIndicator.innerHTML = '🔊 Sonidos activados';
  document.body.appendChild(soundsIndicator);

  // Reducir motion support
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (prefersReducedMotion.matches) {
    document.documentElement.style.setProperty('--shadow-color', 'rgba(0, 0, 0, 0.02)');
  }

  // Animación sutil cuando carga la página
  setTimeout(() => {
    const keyboard = document.querySelector('.keyboard-container');
    if (keyboard) {
      keyboard.style.opacity = '1';
      keyboard.style.transform = 'translateY(0)';
    }
  }, 300);
});