import { VOCAB_DICT, LEVEL_META, LEVEL_ORDER, lookupWord } from "../data/vocab.js";
import { BUILTIN_SPEECHES } from "../data/speeches.js";

const STORAGE_KEYS = {
  vocabBook: "ai_speech_vocab_book_v1",
  customSpeeches: "ai_speech_custom_v1",
  activeSpeechId: "ai_speech_active_id_v1",
  activeLevels: "ai_speech_active_levels_v1",
};

const state = {
  speeches: [],
  activeSpeechId: null,
  activeSegIndex: 0,
  subtitleMode: "bilingual", // bilingual | en | blind
  blindRevealed: false,
  loopSegment: false,
  playbackRate: 1,
  activeLevels: new Set(LEVEL_ORDER),
  vocabBook: [], // [{ word, phonetic, levels, meaning, context, addedAt }]
  player: null,
  playerReady: false,
  playerFailed: false,
  isPlaying: false,
  timerId: null,
  ytApiLoading: false,
  fcIndex: 0,
  fcFlipped: false,
  currentPopWord: null,
};

// ---------------- DOM Refs ----------------
const el = {
  speechList: document.getElementById("speech-list"),
  metaSpeaker: document.getElementById("meta-speaker"),
  metaYear: document.getElementById("meta-year"),
  metaVenue: document.getElementById("meta-venue"),
  speechTitle: document.getElementById("speech-title"),
  speechMetaLine: document.getElementById("speech-meta-line"),
  playerFallback: document.getElementById("player-fallback"),
  btnFallbackTts: document.getElementById("btn-fallback-tts"),
  btnFallbackRetry: document.getElementById("btn-fallback-retry"),
  timeCurrent: document.getElementById("time-current"),
  timeDuration: document.getElementById("time-duration"),
  progressTrack: document.getElementById("progress-track"),
  progressFill: document.getElementById("progress-fill"),
  progressThumb: document.getElementById("progress-thumb"),
  btnPrev: document.getElementById("btn-prev"),
  btnPlay: document.getElementById("btn-play"),
  btnNext: document.getElementById("btn-next"),
  btnLoop: document.getElementById("btn-loop"),
  btnTts: document.getElementById("btn-tts"),
  speedSelect: document.getElementById("speed-select"),
  subEn: document.getElementById("sub-en"),
  subZh: document.getElementById("sub-zh"),
  btnRevealBlind: document.getElementById("btn-reveal-blind"),
  activeWordCards: document.getElementById("active-word-cards"),
  transcriptList: document.getElementById("transcript-list"),
  speechWordlist: document.getElementById("speech-wordlist"),
  speechVocabCount: document.getElementById("speech-vocab-count"),
  wordlistSearch: document.getElementById("wordlist-search"),
  btnSaveAllSpeech: document.getElementById("btn-save-all-speech"),
  speechInfoBody: document.getElementById("speech-info-body"),
  vocabCountBadge: document.getElementById("vocab-count-badge"),
  // Popover
  popover: document.getElementById("word-popover"),
  popWord: document.getElementById("pop-word"),
  popPhonetic: document.getElementById("pop-phonetic"),
  popLevels: document.getElementById("pop-levels"),
  popMeaning: document.getElementById("pop-meaning"),
  popContext: document.getElementById("pop-context"),
  popClose: document.getElementById("pop-close"),
  popSpeak: document.getElementById("pop-speak"),
  popSave: document.getElementById("pop-save"),
  // Drawer
  btnOpenVocabBook: document.getElementById("btn-open-vocab-book"),
  drawerBackdrop: document.getElementById("vocab-drawer-backdrop"),
  drawer: document.getElementById("vocab-drawer"),
  drawerCount: document.getElementById("drawer-count"),
  btnCloseDrawer: document.getElementById("btn-close-drawer"),
  btnFlashcardToggle: document.getElementById("btn-flashcard-toggle"),
  btnExportVocab: document.getElementById("btn-export-vocab"),
  drawerListView: document.getElementById("drawer-list-view"),
  drawerLevelFilter: document.getElementById("drawer-level-filter"),
  drawerSearch: document.getElementById("drawer-search"),
  drawerVocabList: document.getElementById("drawer-vocab-list"),
  drawerFlashcardView: document.getElementById("drawer-flashcard-view"),
  fcCounter: document.getElementById("fc-counter"),
  btnFcExit: document.getElementById("btn-fc-exit"),
  flashcardBox: document.getElementById("flashcard-box"),
  fcWord: document.getElementById("fc-word"),
  fcPhonetic: document.getElementById("fc-phonetic"),
  fcLevels: document.getElementById("fc-levels"),
  fcMeaning: document.getElementById("fc-meaning"),
  fcContext: document.getElementById("fc-context"),
  btnFcPrev: document.getElementById("btn-fc-prev"),
  btnFcSpeak: document.getElementById("btn-fc-speak"),
  btnFcNext: document.getElementById("btn-fc-next"),
  // Import Modal
  btnOpenImport: document.getElementById("btn-open-import"),
  importBackdrop: document.getElementById("import-modal-backdrop"),
  importModal: document.getElementById("import-modal"),
  btnCloseImport: document.getElementById("btn-close-import"),
  btnCancelImport: document.getElementById("btn-cancel-import"),
  importForm: document.getElementById("import-form"),
  impUrl: document.getElementById("imp-url"),
  impSpeaker: document.getElementById("imp-speaker"),
  impYear: document.getElementById("imp-year"),
  impVenue: document.getElementById("imp-venue"),
  impTitle: document.getElementById("imp-title"),
  impSubs: document.getElementById("imp-subs"),
  impError: document.getElementById("imp-error"),
  // Toast
  toast: document.getElementById("toast"),
};

// ---------------- Utils ----------------
function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let toastTimer = null;
function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.add("hidden"), 2200);
}

function speakText(text, rate = 0.95) {
  if (!("speechSynthesis" in window)) {
    showToast("当前浏览器不支持语音朗读");
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate;
  window.speechSynthesis.speak(u);
}

function getActiveSpeech() {
  return state.speeches.find((s) => s.id === state.activeSpeechId) || state.speeches[0];
}

function getPrimaryLevel(levels) {
  if (!levels || !levels.length) return null;
  // 优先展示与当前开启等级匹配的最高级别
  const priority = ["ai", "nawl", "ielts", "cet6", "cet4"];
  for (const lv of priority) {
    if (levels.includes(lv) && state.activeLevels.has(lv)) return lv;
  }
  return null;
}

function getDisplayLevel(levels) {
  if (!levels || !levels.length) return "cet6";
  const priority = ["ai", "nawl", "ielts", "cet6", "cet4"];
  return priority.find((lv) => levels.includes(lv)) || levels[0];
}

function renderLevelTags(levels) {
  if (!levels || !levels.length) return "";
  return levels
    .filter((lv) => LEVEL_META[lv])
    .map((lv) => `<span class="level-tag lt-${lv}">${LEVEL_META[lv].short}</span>`)
    .join("");
}

function isSaved(word) {
  const key = word.toLowerCase();
  return state.vocabBook.some((item) => item.word.toLowerCase() === key);
}

// ---------------- Tokenize & Highlight ----------------
function renderHighlightedEnglish(sentence, segKeywords = []) {
  const parts = sentence.split(/([A-Za-z][A-Za-z'-]*)/);
  const kwMap = new Map();
  for (const kw of segKeywords) {
    kwMap.set(kw.toLowerCase(), kw);
  }
  return parts
    .map((part) => {
      if (!/^[A-Za-z]/.test(part)) return escapeHtml(part);
      const entry = lookupWord(part);
      if (entry) {
        const primary = getPrimaryLevel(entry.levels);
        const isKw = kwMap.has(entry.word.toLowerCase()) || kwMap.has(part.toLowerCase());
        if (primary) {
          return `<span class="tok tok-hl lvl-${primary}" data-word="${escapeHtml(entry.word)}" data-surface="${escapeHtml(part)}" title="${escapeHtml(entry.meaning)}">${escapeHtml(part)}</span>`;
        }
        if (isKw) {
          const fallbackLv = getDisplayLevel(entry.levels);
          return `<span class="tok" data-word="${escapeHtml(entry.word)}" data-surface="${escapeHtml(part)}" data-fallback-lv="${fallbackLv}">${escapeHtml(part)}</span>`;
        }
      }
      return `<span class="tok" data-word="${escapeHtml(part.toLowerCase())}" data-surface="${escapeHtml(part)}">${escapeHtml(part)}</span>`;
    })
    .join("");
}

// 获取某句话应该展示的核心词卡
function getSegmentCards(seg) {
  const cards = [];
  const seen = new Set();
  const explicit = seg.keywords || [];

  for (const w of explicit) {
    const entry = lookupWord(w);
    if (entry && !seen.has(entry.word.toLowerCase())) {
      const primary = getPrimaryLevel(entry.levels);
      if (primary || explicit.length <= 3) {
        seen.add(entry.word.toLowerCase());
        cards.push(entry);
      }
    }
  }

  // 如果显式关键词不足，自动从句子中扫描词典匹配的高等级词汇
  if (cards.length < 3) {
    const tokens = seg.en.match(/[A-Za-z][A-Za-z'-]*/g) || [];
    for (const tok of tokens) {
      const entry = lookupWord(tok);
      if (!entry) continue;
      const key = entry.word.toLowerCase();
      if (seen.has(key)) continue;
      const primary = getPrimaryLevel(entry.levels);
      if (primary) {
        seen.add(key);
        cards.push(entry);
        if (cards.length >= 3) break;
      }
    }
  }

  return cards.slice(0, 3);
}

// 获取整场演讲的全部词汇列表
function getSpeechVocabList(speech) {
  const map = new Map();
  for (const seg of speech.segments) {
    for (const w of seg.keywords || []) {
      const entry = lookupWord(w);
      if (entry && !map.has(entry.word.toLowerCase())) {
        map.set(entry.word.toLowerCase(), { ...entry, context: seg.en });
      }
    }
    const tokens = seg.en.match(/[A-Za-z][A-Za-z'-]*/g) || [];
    for (const tok of tokens) {
      const entry = lookupWord(tok);
      if (entry && !map.has(entry.word.toLowerCase())) {
        map.set(entry.word.toLowerCase(), { ...entry, context: seg.en });
      }
    }
  }
  const priority = { ai: 0, nawl: 1, ielts: 2, cet6: 3, cet4: 4 };
  return Array.from(map.values()).sort((a, b) => {
    const pa = priority[getDisplayLevel(a.levels)] ?? 9;
    const pb = priority[getDisplayLevel(b.levels)] ?? 9;
    return pa !== pb ? pa - pb : a.word.localeCompare(b.word);
  });
}

// ---------------- Rendering ----------------
function renderSpeechList() {
  el.speechList.innerHTML = state.speeches
    .map((sp) => {
      const active = sp.id === state.activeSpeechId ? "active" : "";
      const delBtn = sp.isCustom
        ? `<span class="sc-del" data-del-speech="${escapeHtml(sp.id)}">删除</span>`
        : "";
      return `
        <button class="speech-card ${active}" data-speech-id="${escapeHtml(sp.id)}" type="button">
          <div class="sc-top">
            <span class="sc-speaker">${escapeHtml(sp.speaker)}</span>
            <span class="sc-year">${escapeHtml(sp.year || "")}</span>
          </div>
          <div class="sc-title">${escapeHtml(sp.title)}</div>
          ${delBtn}
        </button>
      `;
    })
    .join("");
}

function renderSpeechHeader(speech) {
  el.metaSpeaker.textContent = speech.speaker;
  el.metaYear.textContent = speech.year || "";
  el.metaVenue.textContent = speech.venue || "公开演讲";
  el.speechTitle.textContent = speech.title;
  const dur = Math.max(0, Math.round((speech.clipEnd || 0) - (speech.clipStart || 0)));
  const count = speech.segments ? speech.segments.length : 0;
  const label = speech.isFull ? "完整演讲" : "完整章节";
  el.speechMetaLine.textContent = `原声 · 非 AI 配音 · ${label} ${formatTime(dur)} · ${count} 句精读 · 词表：CET-4 / CET-6 / IELTS / NAWL / AI`;
  el.timeDuration.textContent = formatTime(dur);
}

function renderActiveSubtitle() {
  const speech = getActiveSpeech();
  const seg = speech.segments[state.activeSegIndex] || speech.segments[0];
  if (!seg) return;

  if (state.subtitleMode === "blind" && !state.blindRevealed) {
    el.subEn.classList.add("hidden");
    el.subZh.classList.add("hidden");
    el.btnRevealBlind.classList.remove("hidden");
  } else {
    el.subEn.classList.remove("hidden");
    el.btnRevealBlind.classList.add("hidden");
    el.subEn.innerHTML = renderHighlightedEnglish(seg.en, seg.keywords || []);
    if (state.subtitleMode === "en") {
      el.subZh.classList.add("hidden");
    } else {
      el.subZh.classList.remove("hidden");
      el.subZh.textContent = seg.zh || "";
    }
  }

  renderActiveWordCards(seg);
  highlightTranscriptRow();
}

function renderActiveWordCards(seg) {
  const cards = getSegmentCards(seg);
  if (!cards.length) {
    el.activeWordCards.innerHTML = `<div class="wc-empty">当前句子暂无标色词，点击上方任意英文单词均可查词。</div>`;
    return;
  }
  el.activeWordCards.innerHTML = cards
    .map((entry) => {
      const lv = getDisplayLevel(entry.levels);
      const saved = isSaved(entry.word);
      return `
        <div class="word-card bc-${lv}" data-card-word="${escapeHtml(entry.word)}">
          <div class="wc-main">
            <div class="wc-row1">
              <span class="wc-word lvl-${lv}">${escapeHtml(entry.word)}</span>
              <span class="wc-phonetic">${escapeHtml(entry.phonetic || "")}</span>
              ${renderLevelTags(entry.levels)}
            </div>
            <div class="wc-row2">
              <span class="wc-meaning">${escapeHtml(entry.meaning)}</span>
            </div>
          </div>
          <div class="wc-actions">
            <button class="icon-btn" data-speak-word="${escapeHtml(entry.word)}" title="朗读单词" type="button">🔊</button>
            <button class="icon-btn" data-save-word="${escapeHtml(entry.word)}" title="${saved ? "已收藏" : "收藏到生词本"}" type="button">${saved ? "★" : "☆"}</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderTranscript(speech) {
  const base = speech.clipStart || 0;
  el.transcriptList.innerHTML = speech.segments
    .map((seg, idx) => {
      const active = idx === state.activeSegIndex ? "active" : "";
      const relTime = formatTime(seg.start - base);
      return `
        <div class="tr-item ${active}" data-seg-idx="${idx}">
          <div class="tr-time">${relTime}</div>
          <div class="tr-en">${renderHighlightedEnglish(seg.en, seg.keywords || [])}</div>
          <div class="tr-zh">${escapeHtml(seg.zh || "")}</div>
        </div>
      `;
    })
    .join("");
}

function highlightTranscriptRow() {
  const rows = el.transcriptList.querySelectorAll(".tr-item");
  rows.forEach((row) => {
    const idx = Number(row.dataset.segIdx);
    const isActive = idx === state.activeSegIndex;
    row.classList.toggle("active", isActive);
    if (isActive && state.isPlaying) {
      row.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
}

function renderSpeechWordlist() {
  const speech = getActiveSpeech();
  const list = getSpeechVocabList(speech);
  el.speechVocabCount.textContent = String(list.length);
  const q = (el.wordlistSearch.value || "").trim().toLowerCase();
  const filtered = list.filter(
    (item) =>
      !q ||
      item.word.toLowerCase().includes(q) ||
      (item.meaning || "").toLowerCase().includes(q)
  );
  if (!filtered.length) {
    el.speechWordlist.innerHTML = `<div class="wc-empty">没有匹配的词汇</div>`;
    return;
  }
  el.speechWordlist.innerHTML = filtered
    .map((item) => {
      const lv = getDisplayLevel(item.levels);
      const saved = isSaved(item.word);
      return `
        <div class="wl-item">
          <div style="min-width:0">
            <div>
              <span class="wl-word lvl-${lv}">${escapeHtml(item.word)}</span>
              <span class="wl-phonetic">${escapeHtml(item.phonetic || "")}</span>
            </div>
            <div style="margin:4px 0 2px;display:flex;gap:4px;flex-wrap:wrap">${renderLevelTags(item.levels)}</div>
            <div class="wl-meaning">${escapeHtml(item.meaning)}</div>
          </div>
          <div class="wc-actions">
            <button class="icon-btn" data-speak-word="${escapeHtml(item.word)}" type="button" title="发音">🔊</button>
            <button class="icon-btn" data-save-word="${escapeHtml(item.word)}" type="button" title="${saved ? "移出生词本" : "加入生词本"}">${saved ? "★" : "☆"}</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderSpeechInfo(speech) {
  const tags = (speech.tags || [])
    .map((t) => `<span class="info-tag">#${escapeHtml(t)}</span>`)
    .join("");
  const ytUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(speech.youtubeId)}&t=${Math.floor(speech.clipStart || 0)}s`;
  el.speechInfoBody.innerHTML = `
    <h3>${escapeHtml(speech.speaker)}${speech.role ? ` · ${escapeHtml(speech.role)}` : ""}</h3>
    <p>${escapeHtml(speech.summary || "精选真实 AI 科技领袖公开演讲原声片段，配合同步双语字幕与分层词汇标色进行精读训练。")}</p>
    <div class="info-tags">${tags}</div>
    <p>原视频链接：<a class="info-link" href="${ytUrl}" target="_blank" rel="noopener noreferrer">在 YouTube 打开原视频 ↗</a></p>
  `;
}

function renderVocabCounts() {
  el.vocabCountBadge.textContent = String(state.vocabBook.length);
  el.drawerCount.textContent = String(state.vocabBook.length);
}

function renderDrawerList() {
  const lvFilter = el.drawerLevelFilter.value;
  const q = (el.drawerSearch.value || "").trim().toLowerCase();
  const filtered = state.vocabBook.filter((item) => {
    const matchLv = lvFilter === "all" || (item.levels || []).includes(lvFilter);
    const matchQ = !q || item.word.toLowerCase().includes(q) || (item.meaning || "").toLowerCase().includes(q);
    return matchLv && matchQ;
  });

  if (!filtered.length) {
    el.drawerVocabList.innerHTML = `<div class="wc-empty">${state.vocabBook.length ? "当前筛选条件下没有生词。" : "生词本还是空的，点击字幕里的单词或词卡上的 ☆ 即可收藏。"}</div>`;
    return;
  }

  el.drawerVocabList.innerHTML = filtered
    .map((item) => {
      const lv = getDisplayLevel(item.levels);
      return `
        <div class="wl-item">
          <div style="min-width:0">
            <div>
              <span class="wl-word lvl-${lv}">${escapeHtml(item.word)}</span>
              <span class="wl-phonetic">${escapeHtml(item.phonetic || "")}</span>
            </div>
            <div style="margin:4px 0 2px;display:flex;gap:4px;flex-wrap:wrap">${renderLevelTags(item.levels)}</div>
            <div class="wl-meaning">${escapeHtml(item.meaning)}</div>
          </div>
          <div class="wc-actions">
            <button class="icon-btn" data-speak-word="${escapeHtml(item.word)}" type="button" title="发音">🔊</button>
            <button class="icon-btn" data-remove-vocab="${escapeHtml(item.word)}" type="button" title="移除">🗑</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderFlashcard() {
  const list = state.vocabBook;
  if (!list.length) {
    el.fcCounter.textContent = "0 / 0";
    el.fcWord.textContent = "暂无生词";
    el.fcPhonetic.textContent = "";
    el.fcLevels.innerHTML = "";
    el.fcMeaning.textContent = "先收藏几个单词再来闪卡自测吧！";
    el.fcContext.textContent = "";
    return;
  }
  state.fcIndex = ((state.fcIndex % list.length) + list.length) % list.length;
  const item = list[state.fcIndex];
  el.fcCounter.textContent = `${state.fcIndex + 1} / ${list.length}`;
  el.fcWord.textContent = item.word;
  el.fcPhonetic.textContent = item.phonetic || "";
  el.fcLevels.innerHTML = renderLevelTags(item.levels);
  el.fcMeaning.textContent = item.meaning;
  el.fcContext.textContent = item.context ? `原句：${item.context}` : "";

  const front = el.flashcardBox.querySelector(".fc-front");
  const back = el.flashcardBox.querySelector(".fc-back");
  front.classList.toggle("hidden", state.fcFlipped);
  back.classList.toggle("hidden", !state.fcFlipped);
}

// ---------------- Vocab Book Actions ----------------
function toggleSaveWord(word, context = "") {
  const entry = lookupWord(word) || {
    word: word.toLowerCase(),
    phonetic: "",
    levels: [],
    meaning: "自定义生词（可对照原句理解）",
  };
  const key = entry.word.toLowerCase();
  const idx = state.vocabBook.findIndex((i) => i.word.toLowerCase() === key);
  if (idx >= 0) {
    state.vocabBook.splice(idx, 1);
    showToast(`已移除：${entry.word}`);
  } else {
    state.vocabBook.unshift({
      word: entry.word,
      phonetic: entry.phonetic || "",
      levels: entry.levels || [],
      meaning: entry.meaning || "",
      context: context || getActiveSpeech().segments[state.activeSegIndex]?.en || "",
      addedAt: Date.now(),
    });
    showToast(`已加入生词本：${entry.word}`);
  }
  saveJson(STORAGE_KEYS.vocabBook, state.vocabBook);
  renderVocabCounts();
  renderActiveWordCards(getActiveSpeech().segments[state.activeSegIndex]);
  renderSpeechWordlist();
  if (!el.drawer.classList.contains("hidden")) {
    renderDrawerList();
    renderFlashcard();
  }
  if (state.currentPopWord && state.currentPopWord.word.toLowerCase() === key) {
    updatePopoverSaveBtn(entry.word);
  }
}

function exportVocabTxt() {
  if (!state.vocabBook.length) {
    showToast("生词本为空，无法导出");
    return;
  }
  const lines = state.vocabBook.map((i) => {
    const lvs = (i.levels || []).map((l) => LEVEL_META[l]?.short || l).join("/");
    return `${i.word}\t${i.phonetic || ""}\t[${lvs}]\t${i.meaning}\t${i.context || ""}`;
  });
  const blob = new Blob(["\ufeff单词\t音标\t等级\t释义\t原句\n" + lines.join("\n")], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "AI演讲生词本.txt";
  a.click();
  URL.revokeObjectURL(url);
  showToast("已导出生词本 TXT");
}

// ---------------- Word Popover ----------------
function updatePopoverSaveBtn(word) {
  const saved = isSaved(word);
  el.popSave.textContent = saved ? "★ 已在生词本" : "☆ 加入生词本";
}

function openWordPopover(targetEl, rawWord, contextSentence = "") {
  const entry = lookupWord(rawWord) || {
    word: rawWord,
    phonetic: "",
    levels: [],
    meaning: "暂无内置释义，可点击朗读听音或收藏到生词本。",
  };
  state.currentPopWord = { ...entry, context: contextSentence };
  el.popWord.textContent = entry.word;
  el.popPhonetic.textContent = entry.phonetic || "";
  el.popLevels.innerHTML = renderLevelTags(entry.levels);
  el.popMeaning.textContent = entry.meaning;
  el.popContext.textContent = contextSentence || getActiveSpeech().segments[state.activeSegIndex]?.en || "";
  el.popContext.classList.toggle("hidden", !el.popContext.textContent);
  updatePopoverSaveBtn(entry.word);

  el.popover.classList.remove("hidden");
  const rect = targetEl.getBoundingClientRect();
  const pw = 310;
  const ph = el.popover.offsetHeight || 200;
  let left = rect.left + rect.width / 2 - pw / 2;
  left = Math.max(12, Math.min(window.innerWidth - pw - 12, left));
  let top = rect.bottom + 8;
  if (top + ph > window.innerHeight - 12) {
    top = Math.max(12, rect.top - ph - 8);
  }
  el.popover.style.left = `${left}px`;
  el.popover.style.top = `${top}px`;
}

function closeWordPopover() {
  el.popover.classList.add("hidden");
  state.currentPopWord = null;
}

// ---------------- YouTube Player Integration ----------------
function loadYouTubeApi() {
  if (window.YT && window.YT.Player) {
    createYtPlayer();
    return;
  }
  if (state.ytApiLoading) return;
  state.ytApiLoading = true;

  window.onYouTubeIframeAPIReady = () => {
    state.ytApiLoading = false;
    createYtPlayer();
  };

  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  tag.onerror = () => {
    state.ytApiLoading = false;
    state.playerFailed = true;
    el.playerFallback.classList.remove("hidden");
  };
  document.head.appendChild(tag);

  // 超时兜底（若网络无法访问 YouTube）
  setTimeout(() => {
    if (!state.playerReady && !window.YT?.Player) {
      state.playerFailed = true;
      el.playerFallback.classList.remove("hidden");
    }
  }, 8500);
}

function createYtPlayer() {
  const speech = getActiveSpeech();
  if (!speech) return;
  el.playerFallback.classList.add("hidden");
  state.playerFailed = false;

  try {
    state.player = new window.YT.Player("yt-player", {
      videoId: speech.youtubeId,
      playerVars: {
        start: Math.floor(speech.clipStart || 0),
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        cc_load_policy: 0,
        iv_load_policy: 3,
      },
      events: {
        onReady: () => {
          state.playerReady = true;
          el.playerFallback.classList.add("hidden");
          startSyncTimer();
        },
        onStateChange: (e) => {
          const YT = window.YT;
          if (!YT) return;
          if (e.data === YT.PlayerState.PLAYING) {
            state.isPlaying = true;
            el.btnPlay.textContent = "⏸";
          } else {
            state.isPlaying = false;
            el.btnPlay.textContent = "▶";
          }
        },
        onError: () => {
          state.playerFailed = true;
          el.playerFallback.classList.remove("hidden");
        },
      },
    });
  } catch {
    state.playerFailed = true;
    el.playerFallback.classList.remove("hidden");
  }
}

function loadSpeechIntoPlayer(speech) {
  if (!state.playerReady || !state.player?.cueVideoById) return;
  try {
    state.player.cueVideoById({
      videoId: speech.youtubeId,
      startSeconds: speech.clipStart || 0,
    });
    state.player.setPlaybackRate(state.playbackRate);
    el.btnPlay.textContent = "▶";
    state.isPlaying = false;
  } catch {}
}

function startSyncTimer() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    if (!state.playerReady || !state.player?.getCurrentTime) return;
    const speech = getActiveSpeech();
    if (!speech || !speech.segments.length) return;
    const cur = state.player.getCurrentTime();
    const start = speech.clipStart || 0;
    const clipEnd = speech.clipEnd || speech.segments[speech.segments.length - 1].end;
    const playerDur = typeof state.player.getDuration === "function" ? state.player.getDuration() : 0;
    const end = playerDur > clipEnd ? playerDur : clipEnd;
    const dur = Math.max(1, end - start);
    const pct = Math.max(0, Math.min(100, ((cur - start) / dur) * 100));
    el.progressFill.style.width = `${pct}%`;
    el.progressThumb.style.left = `${pct}%`;
    el.timeCurrent.textContent = formatTime(cur - start);
    if (playerDur > 0 && el.timeDuration) {
      el.timeDuration.textContent = formatTime(Math.max(clipEnd - start, playerDur - start));
    }

    // 单句循环
    if (state.loopSegment && state.isPlaying) {
      const seg = speech.segments[state.activeSegIndex];
      if (seg && cur >= seg.end - 0.12) {
        state.player.seekTo(seg.start, true);
        return;
      }
    }

    // 播放超过最后一句精读字幕时友好提示（允许自由顺播原片）
    const lastSeg = speech.segments[speech.segments.length - 1];
    if (lastSeg && cur > lastSeg.end + 1.5 && state.isPlaying) {
      el.subEn.classList.remove("hidden");
      el.subZh.classList.remove("hidden");
      el.btnRevealBlind.classList.add("hidden");
      el.subEn.textContent = "精读字幕已结束，视频继续播放中";
      el.subZh.textContent = "可继续观看完整原片，或点击右侧任意句子回听精读。";
      return;
    }

    // 匹配当前句子索引
    let found = state.activeSegIndex;
    for (let i = 0; i < speech.segments.length; i++) {
      const s = speech.segments[i];
      if (cur >= s.start - 0.15 && cur < s.end + 0.15) {
        found = i;
        break;
      }
    }
    if (found !== state.activeSegIndex) {
      state.activeSegIndex = found;
      state.blindRevealed = false;
      renderActiveSubtitle();
    }
  }, 120);
}

function seekToSegment(idx, autoPlay = true) {
  const speech = getActiveSpeech();
  if (!speech || !speech.segments.length) return;
  state.activeSegIndex = Math.max(0, Math.min(speech.segments.length - 1, idx));
  state.blindRevealed = false;
  renderActiveSubtitle();
  const seg = speech.segments[state.activeSegIndex];
  const base = speech.clipStart || 0;
  const end = speech.clipEnd || speech.segments[speech.segments.length - 1].end;
  const pct = Math.max(0, Math.min(100, ((seg.start - base) / Math.max(1, end - base)) * 100));
  el.progressFill.style.width = `${pct}%`;
  el.progressThumb.style.left = `${pct}%`;
  el.timeCurrent.textContent = formatTime(seg.start - base);

  if (state.playerReady && state.player?.seekTo) {
    state.player.seekTo(seg.start, true);
    if (autoPlay && state.player.playVideo) state.player.playVideo();
  }
}

function togglePlay() {
  if (!state.playerReady || !state.player?.getPlayerState) {
    const seg = getActiveSpeech()?.segments[state.activeSegIndex];
    if (seg) speakText(seg.en, state.playbackRate);
    return;
  }
  const st = state.player.getPlayerState();
  if (st === window.YT.PlayerState.PLAYING) {
    state.player.pauseVideo();
  } else {
    state.player.playVideo();
  }
}

function selectSpeech(id) {
  const sp = state.speeches.find((s) => s.id === id);
  if (!sp) return;
  state.activeSpeechId = sp.id;
  state.activeSegIndex = 0;
  state.blindRevealed = false;
  saveJson(STORAGE_KEYS.activeSpeechId, sp.id);
  renderSpeechList();
  renderSpeechHeader(sp);
  renderTranscript(sp);
  renderActiveSubtitle();
  renderSpeechWordlist();
  renderSpeechInfo(sp);
  el.progressFill.style.width = "0%";
  el.progressThumb.style.left = "0%";
  el.timeCurrent.textContent = "0:00";
  loadSpeechIntoPlayer(sp);
}

// ---------------- Custom Speech Import ----------------
function extractYoutubeId(input) {
  const s = (input || "").trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = s.match(p);
    if (m) return m[1];
  }
  return null;
}

function parseTimeSrt(str) {
  const m = str.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

function parseSubtitlesInput(raw) {
  const text = (raw || "").trim();
  if (!text) return [];

  // SRT format detection
  if (/-->/.test(text)) {
    const blocks = text.split(/\n\s*\n/);
    const segs = [];
    for (const block of blocks) {
      const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const timeIdx = lines.findIndex((l) => l.includes("-->"));
      if (timeIdx === -1) continue;
      const [sStr, eStr] = lines[timeIdx].split("-->");
      const content = lines.slice(timeIdx + 1).join(" ").trim();
      if (!content) continue;
      const [en, zh] = content.split("|").map((x) => x.trim());
      segs.push({
        start: Math.round(parseTimeSrt(sStr) * 10) / 10,
        end: Math.round(parseTimeSrt(eStr) * 10) / 10,
        en,
        zh: zh || "",
        keywords: [],
      });
    }
    return segs;
  }

  // Plain line-by-line format
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let t = 0;
  return lines.map((line) => {
    const [en, zh] = line.split("|").map((x) => x.trim());
    const dur = Math.max(3, Math.min(9, Math.round((en.split(/\s+/).length / 2.6) * 10) / 10));
    const seg = { start: Math.round(t * 10) / 10, end: Math.round((t + dur) * 10) / 10, en, zh: zh || "", keywords: [] };
    t += dur;
    return seg;
  });
}

// ---------------- Event Bindings ----------------
function bindEvents() {
  // Speech switch & delete
  el.speechList.addEventListener("click", (e) => {
    const delBtn = e.target.closest("[data-del-speech]");
    if (delBtn) {
      e.stopPropagation();
      const id = delBtn.dataset.delSpeech;
      const customs = loadJson(STORAGE_KEYS.customSpeeches, []).filter((s) => s.id !== id);
      saveJson(STORAGE_KEYS.customSpeeches, customs);
      state.speeches = [...BUILTIN_SPEECHES, ...customs];
      if (state.activeSpeechId === id) {
        selectSpeech(state.speeches[0].id);
      } else {
        renderSpeechList();
      }
      showToast("已删除自定义演讲");
      return;
    }
    const card = e.target.closest("[data-speech-id]");
    if (card) selectSpeech(card.dataset.speechId);
  });

  // Controls
  el.btnPlay.addEventListener("click", togglePlay);
  el.btnPrev.addEventListener("click", () => seekToSegment(state.activeSegIndex - 1));
  el.btnNext.addEventListener("click", () => seekToSegment(state.activeSegIndex + 1));
  el.btnLoop.addEventListener("click", () => {
    state.loopSegment = !state.loopSegment;
    el.btnLoop.classList.toggle("active", state.loopSegment);
    showToast(state.loopSegment ? "已开启单句循环" : "已关闭单句循环");
  });
  el.btnTts.addEventListener("click", () => {
    const seg = getActiveSpeech()?.segments[state.activeSegIndex];
    if (seg) speakText(seg.en, state.playbackRate);
  });
  el.btnFallbackTts.addEventListener("click", () => {
    const seg = getActiveSpeech()?.segments[state.activeSegIndex];
    if (seg) speakText(seg.en, state.playbackRate);
  });
  el.btnFallbackRetry.addEventListener("click", () => {
    el.playerFallback.classList.add("hidden");
    state.playerFailed = false;
    if (state.playerReady) {
      loadSpeechIntoPlayer(getActiveSpeech());
    } else {
      state.ytApiLoading = false;
      loadYouTubeApi();
    }
  });
  el.speedSelect.addEventListener("change", () => {
    state.playbackRate = Number(el.speedSelect.value);
    if (state.playerReady && state.player?.setPlaybackRate) {
      state.player.setPlaybackRate(state.playbackRate);
    }
  });
  el.btnRevealBlind.addEventListener("click", () => {
    state.blindRevealed = true;
    renderActiveSubtitle();
  });

  // Progress scrub
  el.progressTrack.addEventListener("click", (e) => {
    const speech = getActiveSpeech();
    const rect = el.progressTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const start = speech.clipStart || 0;
    const clipEnd = speech.clipEnd || speech.segments[speech.segments.length - 1].end;
    const playerDur = state.playerReady && typeof state.player?.getDuration === "function" ? state.player.getDuration() : 0;
    const end = playerDur > clipEnd ? playerDur : clipEnd;
    const target = start + ratio * (end - start);
    if (state.playerReady && state.player?.seekTo) {
      state.player.seekTo(target, true);
    }
    const idx = speech.segments.findIndex((s) => target >= s.start && target <= s.end);
    if (idx >= 0) {
      state.activeSegIndex = idx;
      renderActiveSubtitle();
    }
  });

  // Subtitle mode switch
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.subtitleMode = btn.dataset.mode;
      state.blindRevealed = false;
      renderActiveSubtitle();
    });
  });

  // Level filters
  document.querySelectorAll(".level-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const lv = chip.dataset.level;
      if (state.activeLevels.has(lv)) {
        state.activeLevels.delete(lv);
        chip.classList.remove("active");
      } else {
        state.activeLevels.add(lv);
        chip.classList.add("active");
      }
      saveJson(STORAGE_KEYS.activeLevels, Array.from(state.activeLevels));
      renderActiveSubtitle();
      renderTranscript(getActiveSpeech());
    });
  });

  // Side tabs
  document.querySelectorAll(".side-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".side-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".side-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(`panel-${tab.dataset.tab}`).classList.add("active");
    });
  });

  // Transcript click (seek OR token lookup)
  el.transcriptList.addEventListener("click", (e) => {
    const tok = e.target.closest(".tok");
    const row = e.target.closest(".tr-item");
    if (tok && e.target.closest(".tr-en")) {
      e.stopPropagation();
      const idx = Number(row?.dataset.segIdx ?? 0);
      const seg = getActiveSpeech().segments[idx];
      openWordPopover(tok, tok.dataset.word || tok.textContent, seg?.en || "");
      return;
    }
    if (row) {
      seekToSegment(Number(row.dataset.segIdx), true);
    }
  });

  // Live subtitle token click
  el.subEn.addEventListener("click", (e) => {
    const tok = e.target.closest(".tok");
    if (!tok) return;
    const seg = getActiveSpeech().segments[state.activeSegIndex];
    openWordPopover(tok, tok.dataset.word || tok.textContent, seg?.en || "");
  });

  // Delegated word card / wordlist / drawer actions
  document.addEventListener("click", (e) => {
    const speakBtn = e.target.closest("[data-speak-word]");
    if (speakBtn) {
      e.stopPropagation();
      speakText(speakBtn.dataset.speakWord, 0.92);
      return;
    }
    const saveBtn = e.target.closest("[data-save-word]");
    if (saveBtn) {
      e.stopPropagation();
      toggleSaveWord(saveBtn.dataset.saveWord);
      return;
    }
    const rmBtn = e.target.closest("[data-remove-vocab]");
    if (rmBtn) {
      e.stopPropagation();
      toggleSaveWord(rmBtn.dataset.removeVocab);
      return;
    }
    const card = e.target.closest("[data-card-word]");
    if (card) {
      const seg = getActiveSpeech().segments[state.activeSegIndex];
      openWordPopover(card, card.dataset.cardWord, seg?.en || "");
      return;
    }
    // Close popover if clicking outside
    if (!el.popover.classList.contains("hidden") && !e.target.closest("#word-popover") && !e.target.closest(".tok")) {
      closeWordPopover();
    }
  });

  // Popover buttons
  el.popClose.addEventListener("click", closeWordPopover);
  el.popSpeak.addEventListener("click", () => {
    if (state.currentPopWord) speakText(state.currentPopWord.word, 0.9);
  });
  el.popSave.addEventListener("click", () => {
    if (state.currentPopWord) toggleSaveWord(state.currentPopWord.word, state.currentPopWord.context);
  });

  // Wordlist search & save all
  el.wordlistSearch.addEventListener("input", renderSpeechWordlist);
  el.btnSaveAllSpeech.addEventListener("click", () => {
    const list = getSpeechVocabList(getActiveSpeech());
    let added = 0;
    for (const item of list) {
      if (!isSaved(item.word)) {
        state.vocabBook.unshift({
          word: item.word,
          phonetic: item.phonetic || "",
          levels: item.levels || [],
          meaning: item.meaning || "",
          context: item.context || "",
          addedAt: Date.now(),
        });
        added++;
      }
    }
    saveJson(STORAGE_KEYS.vocabBook, state.vocabBook);
    renderVocabCounts();
    renderSpeechWordlist();
    renderActiveWordCards(getActiveSpeech().segments[state.activeSegIndex]);
    showToast(added ? `已批量加入 ${added} 个新词` : "本期词汇均已在生词本中");
  });

  // Drawer open/close
  const openDrawer = () => {
    el.drawerBackdrop.classList.remove("hidden");
    el.drawer.classList.remove("hidden");
    el.drawerListView.classList.remove("hidden");
    el.drawerFlashcardView.classList.add("hidden");
    renderDrawerList();
  };
  const closeDrawer = () => {
    el.drawerBackdrop.classList.add("hidden");
    el.drawer.classList.add("hidden");
  };
  el.btnOpenVocabBook.addEventListener("click", openDrawer);
  el.btnCloseDrawer.addEventListener("click", closeDrawer);
  el.drawerBackdrop.addEventListener("click", closeDrawer);
  el.drawerLevelFilter.addEventListener("change", renderDrawerList);
  el.drawerSearch.addEventListener("input", renderDrawerList);
  el.btnExportVocab.addEventListener("click", exportVocabTxt);

  // Flashcard mode
  el.btnFlashcardToggle.addEventListener("click", () => {
    el.drawerListView.classList.add("hidden");
    el.drawerFlashcardView.classList.remove("hidden");
    state.fcFlipped = false;
    state.fcIndex = 0;
    renderFlashcard();
  });
  el.btnFcExit.addEventListener("click", () => {
    el.drawerFlashcardView.classList.add("hidden");
    el.drawerListView.classList.remove("hidden");
    renderDrawerList();
  });
  el.flashcardBox.addEventListener("click", () => {
    state.fcFlipped = !state.fcFlipped;
    renderFlashcard();
  });
  el.btnFcPrev.addEventListener("click", () => {
    state.fcIndex--;
    state.fcFlipped = false;
    renderFlashcard();
  });
  el.btnFcNext.addEventListener("click", () => {
    state.fcIndex++;
    state.fcFlipped = false;
    renderFlashcard();
  });
  el.btnFcSpeak.addEventListener("click", () => {
    const item = state.vocabBook[state.fcIndex];
    if (item) speakText(item.word, 0.9);
  });

  // Import modal
  const openImport = () => {
    el.importBackdrop.classList.remove("hidden");
    el.importModal.classList.remove("hidden");
    el.impError.classList.add("hidden");
  };
  const closeImport = () => {
    el.importBackdrop.classList.add("hidden");
    el.importModal.classList.add("hidden");
  };
  el.btnOpenImport.addEventListener("click", openImport);
  el.btnCloseImport.addEventListener("click", closeImport);
  el.btnCancelImport.addEventListener("click", closeImport);
  el.importBackdrop.addEventListener("click", closeImport);

  el.importForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const vid = extractYoutubeId(el.impUrl.value);
    if (!vid) {
      el.impError.textContent = "无法识别 YouTube 视频 ID，请检查链接格式。";
      el.impError.classList.remove("hidden");
      return;
    }
    const segs = parseSubtitlesInput(el.impSubs.value);
    if (!segs.length) {
      el.impError.textContent = "请至少输入一句有效字幕。";
      el.impError.classList.remove("hidden");
      return;
    }
    const newSpeech = {
      id: `custom-${Date.now()}`,
      speaker: el.impSpeaker.value.trim(),
      role: "自定义导入",
      year: el.impYear.value.trim() || "2025",
      venue: el.impVenue.value.trim() || "YouTube",
      title: el.impTitle.value.trim(),
      summary: "由用户通过「导入新演讲」添加到本地浏览器，已自动匹配词典标色。",
      youtubeId: vid,
      clipStart: segs[0].start,
      clipEnd: segs[segs.length - 1].end,
      tags: ["自定义", "原声精读"],
      isCustom: true,
      segments: segs,
    };
    const customs = loadJson(STORAGE_KEYS.customSpeeches, []);
    customs.push(newSpeech);
    saveJson(STORAGE_KEYS.customSpeeches, customs);
    state.speeches = [...BUILTIN_SPEECHES, ...customs];
    closeImport();
    el.importForm.reset();
    selectSpeech(newSpeech.id);
    showToast("导入成功，已自动匹配词汇标色！");
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (e.code === "Space") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      seekToSegment(state.activeSegIndex - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      seekToSegment(state.activeSegIndex + 1);
    } else if (e.key === "r" || e.key === "R") {
      el.btnLoop.click();
    } else if (e.key === "b" || e.key === "B") {
      const next = state.subtitleMode === "blind" ? "bilingual" : "blind";
      document.querySelector(`.mode-btn[data-mode="${next}"]`)?.click();
    } else if (e.key === "s" || e.key === "S") {
      const seg = getActiveSpeech()?.segments[state.activeSegIndex];
      if (seg) speakText(seg.en, state.playbackRate);
    } else if (e.key === "Escape") {
      closeWordPopover();
      closeDrawer();
      closeImport();
    }
  });
}

// ---------------- Init ----------------
function init() {
  state.vocabBook = loadJson(STORAGE_KEYS.vocabBook, []);
  const savedLevels = loadJson(STORAGE_KEYS.activeLevels, null);
  if (Array.isArray(savedLevels)) {
    state.activeLevels = new Set(savedLevels);
    document.querySelectorAll(".level-chip").forEach((chip) => {
      chip.classList.toggle("active", state.activeLevels.has(chip.dataset.level));
    });
  }

  const customs = loadJson(STORAGE_KEYS.customSpeeches, []);
  state.speeches = [...BUILTIN_SPEECHES, ...customs];

  const savedId = loadJson(STORAGE_KEYS.activeSpeechId, null);
  const initial = state.speeches.find((s) => s.id === savedId) || state.speeches[0];
  state.activeSpeechId = initial.id;

  renderVocabCounts();
  renderSpeechList();
  renderSpeechHeader(initial);
  renderTranscript(initial);
  renderActiveSubtitle();
  renderSpeechWordlist();
  renderSpeechInfo(initial);
  bindEvents();
  loadYouTubeApi();
}

init();
