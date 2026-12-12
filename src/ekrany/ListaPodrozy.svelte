<main class="ekran">
  <svg class="ilustracja" aria-hidden="true" viewBox="0 0 390 200" preserveAspectRatio="xMidYMax slice">
    <rect width="390" height="200" fill="#1F3B4A" />
    <circle cx="320" cy="60" r="22" fill="#F2B84B" />
    <path d="M0 150 C60 130 120 160 190 140 S320 120 390 140 L390 200 L0 200Z" fill="#2B5163" />
    <path d="M0 175 C80 160 150 185 230 170 S340 160 390 172 L390 200 L0 200Z" fill="#36667B" />
  </svg>

  <header class="naglowek">
    <p class="marka">Globtroter</p>
    <h1>Twoje podróże</h1>
  </header>

  <section class="panel" aria-label="Lista podróży">
    <div class="pusto">
      <h2>Nie masz jeszcze podróży</h2>
      <p>Zaplanuj pierwszą: Dolinę Kłodzką, Półwysep Helski albo Puszczę Kampinoską.</p>
    </div>
  </section>

  <div class="akcja">
    <button type="button" class="przycisk-glowny">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F2B84B" stroke-width="2.4" stroke-linecap="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
      Nowa podróż
    </button>
  </div>
</main>

<style>
  .ekran {
    position: relative;
    min-height: 100dvh;
    max-width: 480px;
    margin: 0 auto;
    background: var(--tlo);
  }

  .ilustracja {
    position: absolute;
    inset: 0 0 auto;
    width: 100%;
    height: 200px;
    display: block;
  }

  .naglowek {
    position: relative;
    padding: 44px 20px 0;
    height: 116px;
    color: #fff;
  }

  .marka {
    margin: 0;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--akcent);
  }

  h1 {
    margin: 6px 0 0;
    font-size: 32px;
    font-weight: 600;
  }

  .panel {
    position: relative;
    min-height: calc(100dvh - 160px);
    box-sizing: border-box;
    padding: 24px 20px 96px;
    background: var(--panel);
    border-radius: var(--promien-panelu) var(--promien-panelu) 0 0;
  }

  .pusto h2 {
    margin: 0;
    font-size: 22px;
    color: var(--granat);
  }

  .pusto p {
    margin: 8px 0 0;
    font-size: 15px;
    line-height: 1.45;
    color: var(--tekst-cichy);
  }

  .akcja {
    position: fixed;
    left: 50%;
    bottom: 0;
    transform: translateX(-50%);
    width: 100%;
    max-width: 480px;
    box-sizing: border-box;
    padding: 12px 16px calc(16px + env(safe-area-inset-bottom));
  }

  .przycisk-glowny {
    width: 100%;
    height: 52px;
    border: 0;
    border-radius: 26px;
    background: var(--granat);
    color: #fff;
    font: 600 15px Inter, system-ui, sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    cursor: pointer;
  }

  .przycisk-glowny:focus-visible {
    outline: 3px solid var(--akcent);
    outline-offset: 2px;
  }
</style>
