document.addEventListener('DOMContentLoaded', () => {
  // Sonidos de letras mecánicas suaves - tono sinusoidal por cada tecla
  const letterSounds = {
    // Vocales y consonantes con tonos diferentes
    'a': { frequency: 261.63, type: 'sine', volume: 0.08 },   // C4
    'e': { frequency: 329.63, type: 'sine', volume: 0.08 },   // E4
    'i': { frequency: 392.00, type: 'sine', volume: 0.08 },   // G4
    'o': { frequency: 440.00, type: 'sine', volume: 0.08 },   // A4
    'u': { frequency: 493.88, type: 'sine', volume: 0.08 },   // B4
    
    'b': { frequency: 246.94, type: 'sine', volume: 0.08 },   // B3
    'c': { frequency: 277.18, type: 'sine', volume: 0.08 },   // C4 sostenido
    'd': { frequency: 293.66, type: 'sine', volume: 0.08 },   // D4
    'f': { frequency: 349.23, type: 'sine', volume: 0.08 },   // F4
    'g': { frequency: 392.00, type: 'sine', volume: 0.08 },   // G4
    'h': { frequency: 415.30, type: 'sine', volume: 0.08 },   // G#4
    'j': { frequency: 466.16, type: 'sine', volume: 0.08 },   // A#4
    'k': { frequency: 493.88, type: 'sine', volume: 0.08 },   // B4
    'l': { frequency: 523.25, type: 'sine', volume: 0.08 },   // C5
    
    'm': { frequency: 293.66, type: 'sine', volume: 0.08 },   // D4
    'n': { frequency: 329.63, type: 'sine', volume: 0.08 },   // E4
    'p': { frequency: 392.00, type: 'sine', volume: 0.08 },   // G4
    'q': { frequency: 261.63, type: 'sine', volume: 0.08 },   // C4
    'r': { frequency: 329.63, type: 'sine', volume: 0.08 },   // E4
    's': { frequency: 293.66, type: 'sine', volume: 0.08 },   // D4
    't': { frequency: 349.23, type: 'sine', volume: 0.08 },   // F4
    'v': { frequency: 329.63, type: 'sine', volume: 0.08 },   // E4
    'w': { frequency: 369.99, type: 'sine', volume: 0.08 },   // E4 natural
    'x': { frequency: 415.30, type: 'sine', volume: 0.08 },   // G#4
    'y': { frequency: 440.00, type: 'sine', volume: 0.08 },   // A4
    'z': { frequency: 277.18, type: 'sine', volume: 0.08 },   // C#4
    
    // Símbolos y caracteres comunes
    '.': { frequency: 196.00, type: 'sine', volume: 0.05 },   // G3
    ',': { frequency: 246.94, type: 'sine', volume: 0.05 },   // B3
    '!': { frequency: 523.25, type: 'square', volume: 0.08 }, // C5
    '?': { frequency: 392.00, type: 'sine', volume: 0.08 },   // G4
    ':': { frequency: 261.63, type: 'sine', volume: 0.05 },   // C4
    ';': { frequency: 329.63, type: 'sine', volume: 0.05 },   // E4
    '-': { frequency: 293.66, type: 'sine', volume: 0.05 },   // D4
    '_': { frequency: 246.94, type: 'sine', volume: 0.05 },   // B3
    '+': { frequency: 523.25, type: 'square', volume: 0.1 },  // C5 fuerte
    '=': { frequency: 392.00, type: 'sine', volume: 0.08 },   // G4
    '@': { frequency: 330.00, type: 'sine', volume: 0.08 },   // E4# 
    '#': { frequency: 440.00, type: 'sine', volume: 0.08 },   // A4
    '$': { frequency: 329.63, type: 'sine', volume: 0.08 },   // E4
    '%': { frequency: 392.00, type: 'sine', volume: 0.08 },   // G4
    '^': { frequency: 440.00, type: 'square', volume: 0.08 }, // A4
    '&': { frequency: 349.23, type: 'sine', volume: 0.08 },   // F4
    '*': { frequency: 392.00, type: 'square', volume: 0.08 }, // G4
    '(': { frequency: 261.63, type: 'sine', volume: 0.05 },   // C4
    ')': { frequency: 329.63, type: 'sine', volume: 0.05 },   // E4
    '_': { frequency: 293.66, type: 'sine', volume: 0.05 },   // D4
    '[': { frequency: 277.18, type: 'sine', volume: 0.05 },   // C#4
    ']': { frequency: 369.99, type: 'sine', volume: 0.05 },   // E4 natural
    '{': { frequency: 293.66, type: 'sine', volume: 0.05 },   // D4
    '}': { frequency: 329.63, type: 'sine', volume: 0.05 },   // E4
    '|': { frequency: 261.63, type: 'sine', volume: 0.05 },   // C4
    '\\': { frequency: 369.99, type: 'sine', volume: 0.05 },  // E4 natural
    '<': { frequency: 246.94, type: 'sine', volume: 0.05 },   // B3
    '>': { frequency: 329.63, type: 'sine', volume: 0.05 },   // E4
    '/': { frequency: 277.18, type: 'sine', volume: 0.05 },   // C#4
    ' ': { frequency: 0, type: 'sine', volume: 0.01 },        // Espacio - silencioso pero registra
    '\n': { frequency: 0, type: 'sine', volume: 0.01 },       // Enter - silencioso
  };

  // Contexto de audio
  let audioContext = null;
  
  function getAudioContext() {
    if (!audioContext) {
      try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        // Reautomatizar después de interacción del usuario
        if (audioContext.state === 'suspended') {
          audioContext.resume();
        }
      } catch (e) {
        console.error('Web Audio API no soportada');
        return null;
      }
    }
    return audioContext;
  }

  // Generar tono de letra
  function playLetterSound(letter) {
    const ctx = getAudioContext();
    if (!ctx) return;
    
    const soundData = letterSounds[letter.toLowerCase()];
    if (!soundData) return;
    
    const { frequency, type, volume } = soundData;
    
    if (frequency === 0) return; // Espacio o enter - no hacer sonido
    
    // Crear oscilador
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    
    gainNode.gain.value = volume;
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    // Desvanecimiento suave en 100ms
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    
    // Conectar
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    // Iniciar y detener con fade out
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.1);
    
    // Pequeño "click" percusivo para sensación mecánica
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    
    clickOsc.type = 'sine';
    clickOsc.frequency.value = 1000;
    clickGain.gain.value = 0.05 * volume;
    clickGain.gain.setValueAtTime(0.05 * volume, ctx.currentTime);
    clickGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);
    
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    
    clickOsc.start(ctx.currentTime);
    clickOsc.stop(ctx.currentTime + 0.02);
  }

  // Área de texto
  const textArea = document.getElementById('textArea');
  
  // Manejar escritura en el textarea
  textArea.addEventListener('keydown', (event) => {
    const key = event.key;
    
    // Ignorar teclas del sistema (flechas, Ctrl, etc.) pero capturar letras
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    
    // Capturar letras escritas
    if (key.length === 1 && key.match(/[a-z]/i)) {
      // Pequeño delay para que el carácter se escriba primero
      setTimeout(() => {
        playLetterSound(key);
      }, 10);
    }
    
    // Sonido para Enter
    if (key === 'Enter') {
      setTimeout(() => {
        playLetterSound('enter');
      }, 10);
    }
    
    // Sonido para Backspace
    if (key === 'Backspace') {
      setTimeout(() => {
        playLetterSound('backspace');
      }, 10);
    }
  });

  // Sonidos para clicks en el textarea (simular escritura)
  textArea.addEventListener('mousedown', (event) => {
    // No reproducir sonido en cada click del mouse, solo en teclas
  });

  // Botón de silencio/toggle
  const toggleSound = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'running') {
      ctx.suspend().then(() => {
        console.log('Sonidos suspendidos');
      });
    } else if (ctx && ctx.state === 'suspended') {
      ctx.resume().then(() => {
        console.log('Sonidos reanudados');
      });
    }
  };

  // Agregar botón de toggle
  const toggleBtn = document.createElement('button');
  toggleBtn.style.position = 'fixed';
  toggleBtn.style.top = '20px';
  toggleBtn.style.right = '20px';
  toggleBtn.style.padding = '8px 16px';
  toggleBtn.style.background = 'var(--accent-color)';
  toggleBtn.style.color = 'white';
  toggleBtn.style.border = 'none';
  toggleBtn.style.borderRadius = '6px';
  toggleBtn.style.fontSize = '0.85rem';
  toggleBtn.style.cursor = 'pointer';
  toggleBtn.style.zIndex = '1000';
  toggleBtn.innerHTML = '🔇 Silenciar';
  toggleBtn.addEventListener('click', toggleSound);
  document.body.appendChild(toggleBtn);

  // Efecto visual sutil cuando el textarea foca
  textArea.addEventListener('focus', () => {
    textArea.style.borderColor = '#d4a853';
    textArea.style.boxShadow = '0 0 0 4px rgba(212, 168, 83, 0.1)';
  });

  textArea.addEventListener('blur', () => {
    textArea.style.borderColor = '#e8e8e8';
    textArea.style.boxShadow = 'none';
  });

  // Mostrar última letra sonada (para retroalimentación visual sutil)
  const soundIndicator = document.createElement('div');
  soundIndicator.className = 'letter-sound';
  soundIndicator.innerHTML = 'Sonido: <span>A</span>';
  document.body.appendChild(soundIndicator);

  // Actualizar indicador de última letra
  let lastLetter = '';
  textArea.addEventListener('keydown', (event) => {
    if (event.key.length === 1 && event.key.match(/[a-z]/i)) {
      lastLetter = event.key.toLowerCase();
      soundIndicator.innerHTML = `Sonido: <span>${lastLetter.toUpperCase()}</span>`;
      
      // Restaurar después de 200ms
      setTimeout(() => {
        soundIndicator.innerHTML = 'Sonido: <span>A</span>';
      }, 200);
    }
  });

  // Animación de entrada
  setTimeout(() => {
    const textarea = document.querySelector('textarea');
    if (textarea) {
      textarea.style.opacity = '1';
      textarea.style.transform = 'translateY(0)';
    }
  }, 300);
});