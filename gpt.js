class TelegramDice {
  constructor() {
    this.diceEl = document.getElementById("dice");
    this.resultEl = document.getElementById("result");
    this.rollBtn = document.getElementById("rollBtn");
    this.totalEl = document.getElementById("totalRolls");
    this.historyEl = document.getElementById("history");

    this.totalRolls = 0;
    this.history = [];

    this.isRolling = false;

    this.initTelegramApp();
    this.loadFromStorage();
    this.updateDisplay();
    this.bindEvents();
  }

  initTelegramApp() {
    if (window.Telegram?.WebApp) {
      this.tg = window.Telegram.WebApp;
      this.tg.ready();
      this.tg.expand();
      this.tg.enableClosingConfirmation();
      console.log("Telegram WebApp инициализирован");
    } else {
      console.log("Запуск вне Telegram");
    }
  }

  bindEvents() {
    this.rollBtn.addEventListener("click", () => this.rollDice());
    this.diceEl.addEventListener("click", () => this.rollDice());

    document.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        this.rollDice();
      }
    });

    let touchStartY = 0;
    document.addEventListener("touchstart", (e) => {
      touchStartY = e.touches[0].clientY;
    });

    document.addEventListener("touchend", (e) => {
      const diff = touchStartY - e.changedTouches[0].clientY;
      if (diff > 60) this.rollDice();
    });
  }

  rollDice() {
    if (this.isRolling) return;
    this.isRolling = true;

    const value = Math.floor(Math.random() * 6) + 1;
    console.log("Бросок:", value);

    this.diceEl.classList.add("rolling", "hidden-dots");
    this.resultEl.classList.remove("show");

    if (this.tg?.HapticFeedback) {
      this.tg.HapticFeedback.impactOccurred("medium");
    }

    setTimeout(() => {
      this.showResult(value);
      this.isRolling = false;
    }, 900);
  }

  showResult(value) {
    this.diceEl.classList.remove("rolling", "hidden-dots");
    this.diceEl.setAttribute("data-value", value);

    this.totalRolls++;
    this.history.unshift(value);
    this.history = this.history.slice(0, 3);

    this.resultEl.textContent = `Результат: ${value}`;
    this.resultEl.classList.add("show");

    this.saveToStorage();
    this.updateDisplay();
  }

  updateDisplay() {
    this.totalEl.textContent = this.totalRolls;
    this.historyEl.textContent =
      this.history.length ? this.history.join(", ") : "—";
  }

  saveToStorage() {
    localStorage.setItem(
      "telegram_dice_stats",
      JSON.stringify({
        total: this.totalRolls,
        history: this.history,
      })
    );
  }

  loadFromStorage() {
    const data = localStorage.getItem("telegram_dice_stats");
    if (!data) return;

    try {
      const parsed = JSON.parse(data);
      this.totalRolls = parsed.total || 0;
      this.history = parsed.history || [];
    } catch (e) {
      console.warn("Ошибка чтения localStorage");
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new TelegramDice();
});
