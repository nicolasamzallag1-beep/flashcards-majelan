/* =========================
   Données par défaut (tes flashcards)
   ========================= */
const DEFAULT_DATA_RAW = `
| Quel est le nom de l'agence de communication basée à Lyon qui se spécialise en SEO et en intelligence artificielle ?  | Atelier Majelan.|
|:----|:----|
| Quel est le slogan de l'agence Atelier Majelan ? | L’agence qui manie communication, SEO et intelligence artificielle.|
| Quels sont les trois verbes d'action qu'Atelier Majelan utilise pour décrire son approche ?| On crée, on forme, on automatise. |
| Selon Atelier Majelan, quel est le principal avantage pour le client de leur collaboration ?  | Le client gagne du temps et ses projets gagnent en impact.|
| Combien d'années d'expérience l'Atelier Majelan revendique-t-il ?  | Plus de 10 ans. |
| Combien de sites web l'Atelier Majelan a-t-il réalisés ?  | Plus de 140. |
| Combien de formations financées par les OPCO l'Atelier Majelan a-t-il réalisées ? | Plus de 100. |
| Quel service de l'Atelier Majelan vise à offrir un site "intuitif, pro, rapide à 100% et sur-mesure" ? | La création de site web. |
| L'objectif du service de référencement de l'Atelier Majelan est de transformer la présence en ligne en un ____.| levier de croissance  |
| Sur quelles plateformes l'Atelier Majelan promet-il de positionner ses clients en premier sur leurs mots-clés ? | Sur Google et ChatGPT.|
| Quel service se charge de la conception de logos, flyers, et plaquettes pour assurer une cohérence visuelle ?| Le service de support print et d'identité visuelle. |
| Quel est le principal bénéfice de l'utilisation de l'IA pour la communication, selon l'Atelier Majelan ?  | Gagner un temps précieux au quotidien.  |
| Le service de gestion des réseaux sociaux de l'Atelier Majelan a pour but de créer des contenus réguliers, pertinents et à ____. | votre image  |
| Citez deux types de contenus créés par Atelier Majelan pour les réseaux sociaux.  | Image, vidéos, story et réels Instagram (deux réponses parmi celles-ci). |
| Quel service de l'agence s'occupe de l'organisation de lancements de produits, salons, ou soirées privées ?  | Le service événementiel. |
| Pour quel client l'Atelier Majelan a-t-il créé un site vitrine pour présenter des solutions d'infogérance et de cloud privé ?  | Admicom.  |
| Quel type de prestation l'Atelier Majelan a-t-il réalisé pour Abeilles Environnement ?  | La création d'une identité graphique et une communication globale. |
| Pour quel client l'agence a-t-elle mené une mission de "Communication 360°" ?  | D-Sécurité Groupe. |
| Quel service a été fourni à Bas Photovoltaïque ? | La création d'un site web.  |
| Dans quelle ville se situe l'agence Atelier Majelan ?  | À Chassieu, près de Lyon.|
| Quelle est l'adresse email de contact de l'Atelier Majelan ? | contact@atelier-majelan.com.|
| L'approche de l'Atelier Majelan consiste à travailler aux côtés du client, en faisant partie de son ____.| équipe |
| Selon l'Atelier Majelan, un site web professionnel doit être conçu pour ____. | convertir |
| Le service de référencement vise à booster durablement la ____ en ligne.| visibilité|
| Quel est l'objectif principal de la gestion de communauté sur les réseaux sociaux par l'agence ? | Animer la communauté et augmenter l’engagement.  |
| Quel est le délai de réponse promis par Atelier Majelan lors d'une prise de contact ?| L'agence répond sous 24h.|
| L'utilisation de l'IA dans la communication permet d'accélérer la prospection, les ventes et la ____. | croissance|
| Pour le client D-Sécurité Groupe, la communication 360° visait à valoriser les marques, supports et ____ du groupe.  | services  |
`.trim();

/* =========================
   Utilitaires
   ========================= */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-show");
  window.clearTimeout(toast._id);
  toast._id = window.setTimeout(() => t.classList.remove("is-show"), 1600);
}

function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

function stableId(s){
  // hash simple (FNV-1a)
  let h = 2166136261;
  for (let i = 0; i < s.length; i++){
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return "c_" + (h >>> 0).toString(16);
}

function shuffle(arr){
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickWeightedIndex(weights){
  const sum = weights.reduce((acc, w) => acc + w, 0);
  let r = Math.random() * sum;
  for (let i = 0; i < weights.length; i++){
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

/* =========================
   Parsing (CSV ou tableau Markdown)
   ========================= */
function parseMarkdownTable(text){
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const cards = [];
  for (const line of lines){
    if (!line.includes("|")) continue;
    // ignore align row like |:---|:---|
    if (/^\|\s*:?-{2,}/.test(line)) continue;

    const parts = line.split("|").map(p => p.trim()).filter(p => p.length > 0);
    if (parts.length < 2) continue;

    const q = parts[0];
    const a = parts.slice(1).join(" | "); // au cas où…
    if (!q || !a) continue;
    cards.push({ q, a });
  }
  return cards;
}

function parseAny(text){
  // 1) markdown table
  const md = parseMarkdownTable(text);
  if (md.length >= 3) return md;

  // 2) CSV via PapaParse si dispo
  if (window.Papa){
    const res = window.Papa.parse(text, { skipEmptyLines: true });
    const rows = (res.data || []).filter(r => Array.isArray(r) && r.length >= 2);
    const cards = rows.map(r => ({
      q: String(r[0] ?? "").trim(),
      a: String(r[1] ?? "").trim(),
    })).filter(x => x.q && x.a);

    if (cards.length >= 3) return cards;
  }

  // 3) fallback “split” simple
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const cards = [];
  for (const l of lines){
    const m = l.split(/[;\t,]/);
    if (m.length >= 2){
      const q = m[0].trim();
      const a = m.slice(1).join(" ").trim();
      if (q && a) cards.push({ q, a });
    }
  }
  return cards;
}

/* =========================
   Stockage local (progression + score)
   ========================= */
const LS_KEY = "am_flashcards_v1";
const LS_THEME = "am_theme_v1";

function loadState(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  }catch{
    return null;
  }
}

function saveState(st){
  localStorage.setItem(LS_KEY, JSON.stringify(st));
}

function defaultProgress(cards){
  const byId = {};
  for (const c of cards){
    const id = stableId(c.q + "||" + c.a);
    byId[id] = { box: 1, seen: 0, correct: 0, wrong: 0 };
  }
  return {
    version: 1,
    cardsRaw: DEFAULT_DATA_RAW,
    score: 0,
    streak: 0,
    totalCorrect: 0,
    totalWrong: 0,
    progressById: byId,
    lastMode: "learn"
  };
}

/* =========================
   App state
   ========================= */
let cards = [];
let state = null;
let mode = "learn";
let current = null; // {id, q, a}
let sprint = null;  // sprint state

function setTheme(next){
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(LS_THEME, next);
}

function initTheme(){
  const saved = localStorage.getItem(LS_THEME);
  if (saved === "dark" || saved === "light"){
    setTheme(saved);
  }else{
    setTheme("light");
  }
}

/* =========================
   Leitner selection
   ========================= */
function nextCard(){
  // weight: box 1 -> 6, box 2 -> 3, box 3 -> 2, box 4 -> 1.3, box 5 -> 1
  const list = cards.map(c => {
    const id = stableId(c.q + "||" + c.a);
    const p = state.progressById[id] || { box: 1, seen: 0, correct: 0, wrong: 0 };
    const box = clamp(p.box ?? 1, 1, 5);
    const weightMap = {1: 6, 2: 3, 3: 2, 4: 1.3, 5: 1};
    return { ...c, id, box, w: weightMap[box] ?? 2 };
  });
  const idx = pickWeightedIndex(list.map(x => x.w));
  current = list[idx];
  return current;
}

/* =========================
   UI rendering
   ========================= */
function updateHud(){
  $("#hudScore").textContent = String(state.score ?? 0);
  $("#hudStreak").textContent = String(state.streak ?? 0);

  const correct = state.totalCorrect ?? 0;
  const wrong = state.totalWrong ?? 0;
  const total = correct + wrong;
  $("#hudAcc").textContent = total ? `${Math.round((correct / total) * 100)}%` : "—";

  $("#hudCount").textContent = String(cards.length);
}

function setActiveTab(m){
  $$(".tab").forEach(t => t.classList.toggle("is-active", t.dataset.mode === m));
}

function showImportPane(show){
  $("#importPane").classList.toggle("is-hidden", !show);
}

function renderLearn(){
  showImportPane(false);
  const c = nextCard();
  const p = state.progressById[c.id] || { box: 1, seen: 0, correct: 0, wrong: 0 };

  $("#stage").innerHTML = `
    <div class="card" id="learnCard">
      <div class="card__meta">
        <div class="badge">Boîte ${p.box ?? 1} / 5</div>
        <div>Vue ${p.seen ?? 0} fois</div>
      </div>

      <div class="card__text">${escapeHtml(c.q)}</div>

      <div class="card__answer" id="answer">${escapeHtml(c.a)}</div>

      <div class="actions">
        <button class="btn" id="btnFlip" type="button">Voir la réponse</button>
        <button class="btn btn--ghost" id="btnSkip" type="button">Passer</button>
        <button class="btn btn--ghost" id="btnKnown" type="button">Je savais</button>
        <button class="btn btn--ghost" id="btnUnknown" type="button">Je ne savais pas</button>
      </div>
    </div>
  `;

  const cardEl = $("#learnCard");
  $("#btnFlip").addEventListener("click", () => {
    cardEl.classList.toggle("is-flipped");
  });
  $("#btnSkip").addEventListener("click", () => {
    toast("Carte passée");
    renderLearn();
  });
  $("#btnKnown").addEventListener("click", () => {
    applyResult(c.id, true, "learn");
    toast("+10 (connu)");
    renderLearn();
  });
  $("#btnUnknown").addEventListener("click", () => {
    applyResult(c.id, false, "learn");
    toast("Revu bientôt");
    renderLearn();
  });
}

function renderQuiz(isSprint = false){
  showImportPane(false);
  const c = nextCard();

  // Build choices
  const others = shuffle(cards.filter(x => (x.q !== c.q || x.a !== c.a))).slice(0, 3);
  const choices = shuffle([c.a, ...others.map(o => o.a)]);

  $("#stage").innerHTML = `
    <div class="card">
      <div class="card__meta">
        <div class="badge">${isSprint ? "Sprint" : "Quiz"}</div>
        <div>${isSprint ? `Temps: <span id="sprintTime">60</span>s` : "Choisis la bonne réponse"}</div>
      </div>

      <div class="card__text">${escapeHtml(c.q)}</div>

      <div class="grid" id="choices">
        ${choices.map((txt, i) => `<button class="choice" data-i="${i}" type="button">${escapeHtml(txt)}</button>`).join("")}
      </div>

      <div class="actions">
        <button class="btn btn--ghost" id="btnNext" type="button">Question suivante</button>
      </div>
    </div>
  `;

  let locked = false;
  const choiceEls = $$("#choices .choice");
  choiceEls.forEach((el) => {
    el.addEventListener("click", () => {
      if (locked) return;
      locked = true;
      const picked = el.textContent;
      const ok = picked.trim() === c.a.trim();

      // mark
      choiceEls.forEach(b => {
        if (b.textContent.trim() === c.a.trim()) b.classList.add("is-correct");
      });
      if (!ok) el.classList.add("is-wrong");

      applyResult(stableId(c.q + "||" + c.a), ok, isSprint ? "sprint" : "quiz");
      toast(ok ? "+15 (bon)" : "-5 (raté)");
      if (isSprint) sprint.answered++;
    });
  });

  $("#btnNext").addEventListener("click", () => {
    if (isSprint && sprint?.ended) return;
    renderQuiz(isSprint);
  });

  if (isSprint) startOrUpdateSprintTimer();
}

function renderSprintIntro(){
  showImportPane(false);
  $("#stage").innerHTML = `
    <div class="card">
      <div class="card__meta">
        <div class="badge">Sprint 60s</div>
        <div>Maximum de bonnes réponses</div>
      </div>

      <div class="card__text">Prêt ? Tu as 60 secondes.</div>

      <div class="card__answer" style="display:block">
        Règles : +15 si bon, -5 si faux, bonus de série conservé.
      </div>

      <div class="actions">
        <button class="btn" id="btnStartSprint" type="button">Démarrer</button>
      </div>
    </div>
  `;
  $("#btnStartSprint").addEventListener("click", () => {
    sprint = { remaining: 60, timerId: null, ended: false, answered: 0 };
    renderQuiz(true);
  });
}

function renderImport(){
  showImportPane(true);
  $("#stage").innerHTML = `
    <div class="card">
      <div class="card__meta">
        <div class="badge">Importer</div>
        <div>CSV ou tableau Markdown</div>
      </div>
      <div class="card__text">Charge de nouvelles flashcards.</div>
      <div class="card__answer" style="display:block">
        Format attendu : 2 colonnes (Question | Réponse).
      </div>
    </div>
  `;
}

function render(){
  setActiveTab(mode);
  state.lastMode = mode;
  saveState(state);
  updateHud();

  if (mode === "learn") return renderLearn();
  if (mode === "quiz") return renderQuiz(false);
  if (mode === "sprint") return renderSprintIntro();
  if (mode === "import") return renderImport();
}

function escapeHtml(str){
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* =========================
   Scoring + progression
   ========================= */
function applyResult(cardId, isCorrect, fromMode){
  const p = state.progressById[cardId] || { box: 1, seen: 0, correct: 0, wrong: 0 };
  p.seen = (p.seen || 0) + 1;

  if (isCorrect){
    p.correct = (p.correct || 0) + 1;
    p.box = clamp((p.box || 1) + 1, 1, 5);

    state.totalCorrect = (state.totalCorrect || 0) + 1;
    state.streak = (state.streak || 0) + 1;

    const base = (fromMode === "learn") ? 10 : 15;
    const bonus = Math.min(10, Math.floor((state.streak || 0) / 3)); // petit bonus
    state.score = (state.score || 0) + base + bonus;
  }else{
    p.wrong = (p.wrong || 0) + 1;
    p.box = 1;

    state.totalWrong = (state.totalWrong || 0) + 1;
    state.streak = 0;

    const malus = (fromMode === "learn") ? 0 : 5;
    state.score = (state.score || 0) - malus;
  }

  state.progressById[cardId] = p;
  saveState(state);
  updateHud();
}

/* =========================
   Sprint timer
   ========================= */
function startOrUpdateSprintTimer(){
  if (!sprint || sprint.ended) return;

  const timeEl = $("#sprintTime");
  if (timeEl) timeEl.textContent = String(sprint.remaining);

  if (sprint.timerId) return;

  sprint.timerId = window.setInterval(() => {
    sprint.remaining--;
    const el = $("#sprintTime");
    if (el) el.textContent = String(sprint.remaining);

    if (sprint.remaining <= 0){
      sprint.ended = true;
      window.clearInterval(sprint.timerId);
      sprint.timerId = null;
      renderSprintEnd();
    }
  }, 1000);
}

function renderSprintEnd(){
  showImportPane(false);
  $("#stage").innerHTML = `
    <div class="card">
      <div class="card__meta">
        <div class="badge">Sprint terminé</div>
        <div>Questions répondues: ${sprint.answered}</div>
      </div>

      <div class="card__text">Score total: ${state.score}</div>

      <div class="card__answer" style="display:block">
        Précision: ${$("#hudAcc").textContent} — Série max (non stockée) : continue en mode Quiz ou Apprendre.
      </div>

      <div class="actions">
        <button class="btn" id="btnReplay" type="button">Rejouer</button>
        <button class="btn btn--ghost" id="btnToLearn" type="button">Revenir à Apprendre</button>
      </div>
    </div>
  `;
  $("#btnReplay").addEventListener("click", () => {
    sprint = { remaining: 60, timerId: null, ended: false, answered: 0 };
    renderQuiz(true);
  });
  $("#btnToLearn").addEventListener("click", () => {
    sprint = null;
    mode = "learn";
    render();
  });
}

/* =========================
   Import / Export progression
   ========================= */
function setCardsFromText(rawText){
  const parsed = parseAny(rawText);
  if (!parsed.length){
    toast("Impossible de lire des cartes");
    return;
  }
  cards = parsed;
  // reset progress to match new deck
  state.cardsRaw = rawText;
  state.progressById = {};
  for (const c of cards){
    const id = stableId(c.q + "||" + c.a);
    state.progressById[id] = { box: 1, seen: 0, correct: 0, wrong: 0 };
  }
  state.score = 0;
  state.streak = 0;
  state.totalCorrect = 0;
  state.totalWrong = 0;
  saveState(state);
  toast(`Deck chargé (${cards.length} cartes)`);
  updateHud();
  mode = "learn";
  render();
}

function exportProgress(){
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "atelier-majelan-progress.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function importProgressFile(file){
  const reader = new FileReader();
  reader.onload = () => {
    try{
      const obj = JSON.parse(reader.result);
      if (!obj || typeof obj !== "object") throw new Error("bad json");
      state = obj;
      cards = parseAny(state.cardsRaw || DEFAULT_DATA_RAW);
      toast("Progression importée");
      mode = state.lastMode || "learn";
      updateHud();
      render();
    }catch{
      toast("Fichier de progression invalide");
    }
  };
  reader.readAsText(file, "utf-8");
}

/* =========================
   Wiring
   ========================= */
function wire(){
  $$(".tab").forEach(btn => {
    btn.addEventListener("click", () => {
      const m = btn.dataset.mode;
      if (!m) return;
      mode = m;
      render();
    });
  });

  $("#btnTheme").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    setTheme(cur === "light" ? "dark" : "light");
  });

  $("#btnReset").addEventListener("click", () => {
    if (!confirm("Réinitialiser score + progression ?")) return;
    state = defaultProgress(cards);
    saveState(state);
    toast("Réinitialisé");
    render();
  });

  $("#fileInput").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setCardsFromText(String(reader.result || ""));
    reader.readAsText(f, "utf-8");
  });

  $("#btnLoadPaste").addEventListener("click", () => {
    const txt = $("#pasteInput").value || "";
    setCardsFromText(txt);
  });

  $("#btnRestoreDefault").addEventListener("click", () => {
    setCardsFromText(DEFAULT_DATA_RAW);
    $("#pasteInput").value = "";
  });

  $("#btnExportProgress").addEventListener("click", (e) => {
    e.preventDefault();
    exportProgress();
  });

  $("#btnImportProgress").addEventListener("click", (e) => {
    e.preventDefault();
    $("#progressFile").click();
  });

  $("#progressFile").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    importProgressFile(f);
    e.target.value = "";
  });
}

function bootstrap(){
  initTheme();

  const existing = loadState();
  if (existing){
    state = existing;
    cards = parseAny(state.cardsRaw || DEFAULT_DATA_RAW);
    // si cartes vides -> fallback
    if (!cards.length) cards = parseAny(DEFAULT_DATA_RAW);
  }else{
    cards = parseAny(DEFAULT_DATA_RAW);
    state = defaultProgress(cards);
    saveState(state);
  }

  mode = state.lastMode || "learn";
  wire();
  render();
}

bootstrap();
