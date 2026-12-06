/* Leaderboard page: reads scores saved by CodePlayScores and renders 4 tables. */
(function () {
  const TOP_N = 10;
  const LEVEL_ORDER = { hard: 3, medium: 2, easy: 1 };
  const filters = { memory: "all", guess: "all" };

  const me = () => CodePlayScores.getUsername();

  /* ---------- Helpers ---------- */

  // Finish timestamp cell: "6 Dec 2026, 02:23" with full date/time (incl. seconds) on hover.
  function timeCell(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return cell("--");

    const td = document.createElement("td");
    td.className = "lb-time";
    const time = document.createElement("time");
    time.dateTime = d.toISOString();
    time.title = d.toLocaleString(undefined, { dateStyle: "full", timeStyle: "medium" });
    time.textContent = d.toLocaleString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    td.append(time);
    return td;
  }

  function cell(text, className) {
    const td = document.createElement("td");
    td.textContent = text;
    if (className) td.className = className;
    return td;
  }

  function rankCell(rank) {
    const medals = { 1: "🥇", 2: "🥈", 3: "🥉" };
    return cell(medals[rank] || rank, `lb-rank lb-rank--${rank}`);
  }

  function renderRows(tbodyId, rows, columnCount, emptyMessage) {
    const tbody = document.getElementById(tbodyId);
    tbody.replaceChildren();

    if (!rows.length) {
      const tr = document.createElement("tr");
      tr.className = "lb-empty";
      const td = cell(emptyMessage);
      td.colSpan = columnCount;
      tr.append(td);
      tbody.append(tr);
      return;
    }

    rows.slice(0, TOP_N).forEach(({ username, cells }) => {
      const tr = document.createElement("tr");
      if (username === me()) tr.classList.add("is-me");
      tr.append(...cells);
      tbody.append(tr);
    });
  }

  function groupBy(entries, keyFn) {
    const map = new Map();
    entries.forEach((e) => {
      const key = keyFn(e);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(e);
    });
    return map;
  }

  /* ---------- Tic-Tac-Toe: W/D/L + points per player ---------- */

  function renderTicTacToe() {
    const groups = groupBy(CodePlayScores.getAll("tictactoe"), (e) => e.username);

    const stats = [...groups].map(([username, games]) => {
      const s = { username, wins: 0, draws: 0, losses: 0, points: 0 };
      games.forEach((g) => {
        if (g.result === "win") {
          s.wins++;
          s.points += g.difficulty === "hard" ? 3 : 1;
        } else if (g.result === "draw") {
          s.draws++;
          if (g.difficulty === "hard") s.points += 1;
        } else {
          s.losses++;
        }
      });
      s.total = games.length;
      s.lastDate = games.reduce((a, g) => (new Date(g.date) > new Date(a) ? g.date : a), games[0].date);
      s.winRate = s.total ? Math.round((s.wins / s.total) * 100) : 0;
      return s;
    });

    stats.sort((a, b) => b.points - a.points || b.winRate - a.winRate || a.losses - b.losses);

    const rows = stats.map((s, i) => ({
      username: s.username,
      cells: [
        rankCell(i + 1),
        cell(s.username, "lb-name"),
        cell(s.wins),
        cell(s.draws),
        cell(s.losses),
        cell(`${s.winRate}%`),
        cell(s.points, "lb-score"),
        timeCell(s.lastDate),
      ],
    }));

    renderRows("tictactoe-body", rows, 8, "No games vs the CPU yet. Be the first!");
  }

  /* ---------- Memory & Guess: best (lowest) score per player per level ---------- */

  function renderBestScoreTable(game, field) {
    const filter = filters[game];
    const entries = CodePlayScores.getAll(game).filter(
      (e) => Number.isFinite(e[field]) && (filter === "all" || e.difficulty === filter)
    );

    const groups = groupBy(entries, (e) => `${e.username}|${e.difficulty}`);

    const bests = [...groups].map(([, games]) => {
      const best = games.reduce((a, b) => (b[field] < a[field] ? b : a));
      return { ...best, wins: games.length };
    });

    bests.sort(
      (a, b) =>
        (LEVEL_ORDER[b.difficulty] || 0) - (LEVEL_ORDER[a.difficulty] || 0) ||
        a[field] - b[field] ||
        new Date(a.date) - new Date(b.date)
    );

    const rows = bests.map((b, i) => ({
      username: b.username,
      cells: [
        rankCell(i + 1),
        cell(b.username, "lb-name"),
        cell(b.difficulty || "--", "lb-level"),
        cell(b[field], "lb-score"),
        cell(b.wins),
        timeCell(b.date),
      ],
    }));

    const level = filter === "all" ? "" : ` on ${filter}`;
    renderRows(`${game}-body`, rows, 6, `No wins${level} yet. Be the first!`);
  }

  /* ---------- Vibe: latest result per player ---------- */

  function renderVibe() {
    const groups = groupBy(CodePlayScores.getAll("vibe"), (e) => e.username);

    const latest = [...groups].map(([username, plays]) => {
      const last = plays.reduce((a, b) => (new Date(b.date) > new Date(a.date) ? b : a));
      return { username, vibe: last.vibe, date: last.date, plays: plays.length };
    });

    latest.sort((a, b) => new Date(b.date) - new Date(a.date));

    const rows = latest.map((v) => ({
      username: v.username,
      cells: [
        cell(v.username, "lb-name"),
        cell(v.vibe || "--", "lb-score"),
        cell(v.plays),
        timeCell(v.date),
      ],
    }));

    renderRows("vibe-body", rows, 4, "Nobody has discovered their vibe yet.");
  }

  /* ---------- Page ---------- */

  function renderAll() {
    document.getElementById("current-user").textContent = me() || "Guest";
    renderTicTacToe();
    renderBestScoreTable("memory", "moves");
    renderBestScoreTable("guess", "attempts");
    renderVibe();
  }

  document.querySelectorAll(".lb-filters").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest(".lb-filter");
      if (!btn) return;
      const game = group.dataset.table;
      filters[game] = btn.dataset.difficulty;
      group.querySelectorAll(".lb-filter").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderBestScoreTable(game, game === "memory" ? "moves" : "attempts");
    });
  });

  document.getElementById("change-user-btn").addEventListener("click", async () => {
    await CodePlayScores.askUsername("New scores will be saved under this name.");
    renderAll();
  });

  document.getElementById("clear-btn").addEventListener("click", () => {
    if (confirm("Delete all saved scores from this browser? This cannot be undone.")) {
      CodePlayScores.clear();
      renderAll();
    }
  });

  // Refresh if scores change in another tab (e.g. a game finished while this page is open).
  window.addEventListener("storage", renderAll);

  renderAll();
})();
