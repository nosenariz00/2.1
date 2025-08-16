// main.js
// Punto de entrada: asegura el orden, inicia flujo tras cargar DOM y escucha eventos

import { checkIfUserHasNFT } from './nftCheck.js';
import { contract, getCurrentAccount } from './wallet.js';

console.log('🚀 Iniciando aplicación...');

document.addEventListener('DOMContentLoaded', () => {
  console.log('📄 DOM cargado');

  document.getElementById('playBtn').addEventListener('click', async () => {
    const user = getCurrentAccount ? getCurrentAccount() : null;
    if (!contract || !user) {
      alert('Conecta tu wallet antes de jugar.');
      return;
    }
    const hasNFT = await checkIfUserHasNFT(contract, user);
    if (hasNFT) {
      document.getElementById('lobby').classList.add('hidden');
      document.getElementById('gameScreen').classList.remove('hidden');
      document.body.classList.add('game-active');
      const uiCanvas = document.getElementById('gameCanvas');
      if (uiCanvas) uiCanvas.style.display = 'none';
      const flappyContainer = document.getElementById('flappyContainer');
      if (flappyContainer) {
        // Elimina todos los canvas hijos
        const canvases = flappyContainer.getElementsByTagName('canvas');
        while (canvases.length > 0) {
          canvases[0].remove();
        }
        // Elimina scripts previos de flappyGame.js
        const scripts = document.querySelectorAll('script[data-flappy]');
        scripts.forEach(s => s.remove());
      }
      // Carga SIEMPRE flappyGame.js (no dependas de window._flappyLoaded)
      const script = document.createElement('script');
      script.src = 'flappyGame.js';
      script.setAttribute('data-flappy', 'true');
      document.body.appendChild(script);
    } else {
      alert('Necesitas tener al menos 1 NFT para jugar.');
    }
  });

  // Reiniciar el juego (recarga la página para limpiar p5.js)
  document.getElementById('restartBtn').addEventListener('click', () => {
    // Si quieres reiniciar sin recargar, deberías exponer una función global en flappyGame.js
    // Por simplicidad, recargamos la página:
    window.location.reload();
  });

  // Salir del juego y volver al lobby
  document.getElementById('backBtn').addEventListener('click', () => {
    document.getElementById('gameScreen').classList.add('hidden');
    document.getElementById('lobby').classList.remove('hidden');
    document.body.classList.remove('game-active');
    // Limpia el canvas de p5.js si existe
    if (window.p5 && window.p5.instance) {
      try { window.p5.instance.remove(); } catch (e) {}
    }
    // Elimina todos los canvas y scripts de flappyGame.js
    const flappyContainer = document.getElementById('flappyContainer');
    if (flappyContainer) {
      const canvases = flappyContainer.getElementsByTagName('canvas');
      while (canvases.length > 0) {
        canvases[0].remove();
      }
      const scripts = document.querySelectorAll('script[data-flappy]');
      scripts.forEach(s => s.remove());
    }
    const uiCanvas = document.getElementById('gameCanvas');
    if (uiCanvas) uiCanvas.style.display = 'none';
  });

  // Al cargar, muestra solo el lobby y oculta el juego
  document.getElementById('lobby').classList.remove('hidden');
  document.getElementById('gameScreen').classList.add('hidden');

  console.log('✅ Aplicación lista para conectar wallet y mint.');
});
  