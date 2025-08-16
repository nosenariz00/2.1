// vendorGame.js
// Motor del juego en p5 (instance mode), expuesto globalmente como VendorGame

(function () {
  const { Rectangle, Circle } = window.RectCircleUtils || {};

  function createGame(parentId, options = {}) {
    const state = {
      parentId,
      width: 800,
      height: 450,
      running: false,
      score: 0,
      best: 0,
      gravity: 0.45,
      flap: -7.6,
      bird: { x: 160, y: 200, r: 16, vy: 0 },
      pipes: [],
      pipeGap: 150,
      pipeW: 60,
      pipeSpeed: 3,
      spawnEvery: 90,
      frame: 0,
      gameOver: false,
      onScore: options.onScore || (() => {}),
      onGameOver: options.onGameOver || (() => {}),
      onReady: options.onReady || (() => {}),
      bgHue: 205
    };

    // Helpers
    function reset() {
      state.score = 0;
      state.frame = 0;
      state.bird.y = state.height / 2;
      state.bird.vy = 0;
      state.pipes = [];
      state.gameOver = false;
    }

    function addPipePair(p) {
      // hole between [minGapTop, maxGapTop]
      const margin = 40;
      const holeTop = p.random(margin, state.height - margin - state.pipeGap);
      const topH = holeTop;
      const bottomY = holeTop + state.pipeGap;
      const bottomH = state.height - bottomY;
      state.pipes.push({
        x: state.width + 20,
        passed: false,
        top: new Rectangle(0, 0, state.pipeW, topH),
        bottom: new Rectangle(0, bottomY, state.pipeW, bottomH)
      });
    }

    function birdCircle() {
      return new Circle(state.bird.x, state.bird.y, state.bird.r);
    }

    // p5 sketch in instance mode
    const sketch = (p) => {
      let parentEl;

      p.setup = () => {
        parentEl = document.getElementById(state.parentId);
        if (!parentEl) {
          console.error(`No se encontró #${state.parentId} para el juego`);
          return;
        }

        // Ajustar a contenedor
        const rect = parentEl.getBoundingClientRect();
        state.width = Math.max(320, Math.floor(rect.width));
        state.height = Math.max(240, Math.floor(rect.height));
        p.createCanvas(state.width, state.height);
        p.colorMode(p.HSB, 360, 100, 100, 100);
        reset();
        state.onReady();
      };

      p.windowResized = () => {
        const el = document.getElementById(state.parentId);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        state.width = Math.max(320, Math.floor(rect.width));
        state.height = Math.max(240, Math.floor(rect.height));
        p.resizeCanvas(state.width, state.height);
      };

      function drawBackground() {
        const h = state.bgHue;
        for (let y = 0; y < state.height; y++) {
          const t = y / state.height;
          p.stroke(h, 70, 20 + 30 * (1 - t));
          p.line(0, y, state.width, y);
        }
      }

      function drawPipes() {
        p.noStroke();
        p.fill(140, 50, 40);
        for (const pipe of state.pipes) {
          // actualizar posición
          pipe.x -= state.pipeSpeed;

          // dibujar top
          p.rect(pipe.x, pipe.top.y, pipe.top.w, pipe.top.h, 6);
          // dibujar bottom
          p.rect(pipe.x, pipe.bottom.y, pipe.bottom.w, pipe.bottom.h, 6);

          // actualizar rects reales para colisión
          pipe.top.x = pipe.x;
          pipe.bottom.x = pipe.x;

          // puntaje al pasar
          if (!pipe.passed && pipe.x + state.pipeW < state.bird.x - state.bird.r) {
            pipe.passed = true;
            state.score += 1;
            state.onScore(state.score);
          }
        }

        // remover pipes fuera
        state.pipes = state.pipes.filter((pi) => pi.x + state.pipeW > -20);

        // spawn
        state.frame++;
        if (state.frame % state.spawnEvery === 0) {
          addPipePair(p);
        }
      }

      function drawBird() {
        // físicas
        state.bird.vy += state.gravity;
        state.bird.y += state.bird.vy;

        // límites
        if (state.bird.y < state.bird.r) {
          state.bird.y = state.bird.r;
          state.bird.vy = 0;
        }
        if (state.bird.y > state.height - state.bird.r) {
          state.bird.y = state.height - state.bird.r;
          state.bird.vy = 0;
          state.gameOver = true;
        }

        // colisiones con pipes
        const c = birdCircle();
        for (const pipe of state.pipes) {
          if (pipe.top.collidesCircle(c) || pipe.bottom.collidesCircle(c)) {
            state.gameOver = true;
            break;
          }
        }

        // dibujar
        p.noStroke();
        // cuerpo
        p.fill(25, 80, 100);
        p.circle(state.bird.x, state.bird.y, state.bird.r * 2);
        // aleta
        p.fill(25, 80, 85);
        p.ellipse(state.bird.x - 10, state.bird.y + 4, 12, 8);
        // ojo
        p.fill(0, 0, 100);
        p.circle(state.bird.x + 6, state.bird.y - 4, 6);
        p.fill(0, 0, 0);
        p.circle(state.bird.x + 7, state.bird.y - 4, 2);
        // taco sonrisa :)
        p.stroke(45, 80, 90);
        p.strokeWeight(2);
        p.noFill();
        p.arc(state.bird.x, state.bird.y + 6, 10, 6, 0, p.PI);
      }

      function overlayGameOver() {
        p.push();
        p.noStroke();
        p.fill(0, 0, 0, 60);
        p.rect(0, 0, state.width, state.height);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(28);
        p.fill(0, 0, 100);
        p.text("🏁 Game Over", state.width / 2, state.height / 2 - 16);
        p.textSize(16);
        p.fill(0, 0, 90);
        p.text(`Puntaje: ${state.score}  |  Récord: ${state.best}`, state.width / 2, state.height / 2 + 8);
        p.text("Presiona R para reiniciar", state.width / 2, state.height / 2 + 32);
        p.pop();
      }

      p.draw = () => {
        if (!parentEl) return;
        drawBackground();

        if (!state.running) {
          // pantalla pausa
          p.textAlign(p.CENTER, p.CENTER);
          p.fill(0, 0, 100);
          p.textSize(18);
          p.text("Presiona Espacio o Click para volar", state.width / 2, state.height / 2);
          return;
        }

        if (!state.gameOver) {
          drawPipes();
          drawBird();
        } else {
          state.best = Math.max(state.best, state.score);
          overlayGameOver();
        }
      };

      p.mousePressed = () => {
        if (!state.running) { return; }
        if (state.gameOver) return;
        state.bird.vy = state.flap;
      };

      p.keyPressed = () => {
        if (p.key === ' ' || p.keyCode === 32) {
          if (!state.running) return;
          if (state.gameOver) return;
          state.bird.vy = state.flap;
        }
        if (p.key === 'r' || p.key === 'R') {
          if (state.gameOver) {
            reset();
          }
        }
      };
    };

    const instance = new p5(sketch, parentId);

    return {
      start() {
        if (!instance) return;
        state.running = true;
      },
      pause() {
        state.running = false;
      },
      restart() {
        state.running = true;
        state.score = 0;
        state.frame = 0;
        state.pipes = [];
        state.bird.y = state.height / 2;
        state.bird.vy = 0;
        state.gameOver = false;
        if (typeof state.onScore === 'function') state.onScore(0);
      },
      destroy() {
        try { instance.remove(); } catch (_) {}
      },
      getScore() { return state.score; },
      isOver() { return state.gameOver; },
      setCallbacks({ onScore, onGameOver } = {}) {
        if (onScore) state.onScore = onScore;
        if (onGameOver) state.onGameOver = onGameOver;
      }
    };
  }

  window.VendorGame = { create: createGame };
  console.log("✅ vendorGame.js cargado.");
})();
