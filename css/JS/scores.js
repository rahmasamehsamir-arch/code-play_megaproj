/*
 * Code & Play — shared score store.
 *
 * Every game loads this file and calls CodePlayScores.submit(...) when a round
 * ends. Scores are saved in the browser's localStorage, together with the
 * player's username, and read back by leaderboard.html.
 *
 * Entry shape: { game, username, date, ...gameSpecificFields }
 *   memory      -> { difficulty, moves }
 *   guess       -> { difficulty, attempts }
 *   tictactoe   -> { difficulty, result: "win" | "loss" | "draw" }
 *   vibe        -> { vibe }
 */
(function () {
  const SCORES_KEY = "codeplay-scores";
  const USERNAME_KEY = "codeplay-username";
  const MAX_ENTRIES = 1000;
  const MAX_NAME_LENGTH = 20;

  function readAll() {
    try {
      const data = JSON.parse(localStorage.getItem(SCORES_KEY));
      return Array.isArray(data) ? data : [];
    } catch (err) {
      return [];
    }
  }

  function writeAll(entries) {
    localStorage.setItem(SCORES_KEY, JSON.stringify(entries.slice(-MAX_ENTRIES)));
  }

  function cleanName(name) {
    return String(name || "").trim().replace(/\s+/g, " ").slice(0, MAX_NAME_LENGTH);
  }

  function getUsername() {
    return cleanName(localStorage.getItem(USERNAME_KEY)) || null;
  }

  function setUsername(name) {
    const clean = cleanName(name);
    if (!clean) return null;
    localStorage.setItem(USERNAME_KEY, clean);
    return clean;
  }

  /* ---------- Username dialog (injected, styled inline so it works on any page) ---------- */

  let pendingDialog = null;

  function askUsername(message) {
    if (pendingDialog) return pendingDialog;

    pendingDialog = new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.style.cssText =
        "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;" +
        "padding:16px;background:rgba(1,1,28,0.85);backdrop-filter:blur(6px);font-family:fantasy;letter-spacing:0.04em;";

      const box = document.createElement("form");
      box.style.cssText =
        "width:min(100%,380px);padding:28px 24px;border-radius:18px;background:rgb(8,8,48);" +
        "border:1px solid rgba(0,255,255,0.35);color:#fff;text-align:center;box-shadow:0 0 40px rgba(0,255,255,0.15);";

      const title = document.createElement("h2");
      title.textContent = "Enter your username";
      title.style.cssText = "margin:0 0 8px;font-weight:400;color:aqua;background:transparent;";

      const text = document.createElement("p");
      text.textContent = message || "Your scores will appear on the leaderboard under this name.";
      text.style.cssText = "margin:0 0 18px;color:rgba(255,255,255,0.7);line-height:1.5;background:transparent;";

      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = MAX_NAME_LENGTH;
      input.placeholder = "e.g. PixelHero";
      input.value = getUsername() || "";
      input.required = true;
      input.style.cssText =
        "width:100%;box-sizing:border-box;padding:12px 14px;margin-bottom:16px;border-radius:10px;" +
        "border:1px solid rgba(255,255,255,0.25);background:rgb(1,1,28);color:#fff;font:inherit;font-size:1.05rem;";

      const button = document.createElement("button");
      button.type = "submit";
      button.textContent = "Save";
      button.style.cssText =
        "padding:12px 28px;border:none;border-radius:10px;background:orange;color:#000;font:inherit;" +
        "font-size:1.05rem;cursor:pointer;";

      box.append(title, text, input, button);
      overlay.append(box);
      document.body.append(overlay);
      input.focus();

      box.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = setUsername(input.value);
        if (!name) {
          input.focus();
          return;
        }
        overlay.remove();
        pendingDialog = null;
        resolve(name);
      });
    });

    return pendingDialog;
  }

  async function ensureUsername() {
    return getUsername() || askUsername();
  }

  /* ---------- Public API ---------- */

  async function submit(game, data) {
    // Record the finish time now, before the username dialog (which may take a while).
    const date = new Date().toISOString();
    const username = await ensureUsername();
    const entries = readAll();
    entries.push({ game, username, date, ...data });
    writeAll(entries);
    return username;
  }

  function getAll(game) {
    const entries = readAll();
    return game ? entries.filter((e) => e.game === game) : entries;
  }

  function clear(game) {
    writeAll(game ? readAll().filter((e) => e.game !== game) : []);
  }

  window.CodePlayScores = {
    getUsername,
    setUsername,
    askUsername,
    ensureUsername,
    submit,
    getAll,
    clear,
  };
})();
