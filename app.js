
    const MODES = {
      work:  { label: "Work",        duration: 25*60 },
      short: { label: "Short Break", duration:  5*60 },
    };

    let mode     = "work";
    let timeLeft = MODES.work.duration;
    let running  = false;
    let interval = null;
    let sessions = parseInt(localStorage.getItem("pomodoro-sessions") || "0");

    const timerEl  = document.getElementById("timer");
    const modeEl   = document.getElementById("mode");
    const startBtn = document.getElementById("startBtn");
    const resetBtn = document.getElementById("resetBtn");
    const ring     = document.getElementById("ring");
    const card     = document.querySelector(".card");

    const CIRCUMFERENCE = 553;
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    function playDing() {
      const osc    = audioCtx.createOscillator();
      const gain   = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.type      = "sine";
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.4);

      gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);

      osc.start();
      osc.stop(audioCtx.currentTime + 1.2);
    }

    function render() {
      const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
      const secs = String(timeLeft % 60).padStart(2, "0");
      timerEl.textContent = `${mins}:${secs}`;

      const progress = timeLeft / MODES[mode].duration;
      ring.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);

      modeEl.textContent = MODES[mode].label;
      startBtn.textContent = running ? "Pause" : "Start";

      card.classList.toggle("break", mode === "short");
      document.getElementById("sessionCount").textContent = sessions;
    }

    function switchMode() {
      if (mode === "work") {
        sessions++;
        localStorage.setItem("pomodoro-sessions", sessions);
        mode = "short";
        }
      else                 { mode = "work"; }
      timeLeft = MODES[mode].duration;
    }

    function tick() {
      if (timeLeft <= 0) {
        clearInterval(interval);
        running = false;
        playDing();
        switchMode();
        render();
        return;
      }
      timeLeft--;
      render();
    }

    startBtn.addEventListener("click", () => {
      if (running) {
        clearInterval(interval);
        running = false;
      } else {
        audioCtx.resume();
        interval = setInterval(tick, 1000);
        running  = true;
      }
      render();
    });

    resetBtn.addEventListener("click", () => {
      clearInterval(interval);
      running  = false;
      mode     = "work";
      timeLeft = MODES.work.duration;
      render();
    });

    render();
