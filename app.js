
(function () {
  "use strict";

  const STORAGE_KEY = "codearena_state_v2";
  const LEGACY_STORAGE_KEY = "codearena_state_v1";

  const THEMES = [
    { id: "midnight", label: "Midnight" },
    { id: "light", label: "Daylight" },
    { id: "amber", label: "Amber Code" },
    { id: "violet", label: "Cyber Violet" }
  ];

  const DIFF_RANK = { Easy: 1, Medium: 2, Hard: 3 };

  const LANGUAGES = {
    javascript: { label: "JavaScript", runnable: true },
    typescript: { label: "TypeScript", runnable: true },
    python: { label: "Python 3", runnable: false },
    java: { label: "Java", runnable: false },
    cpp: { label: "C++", runnable: false },
    c: { label: "C", runnable: false }
  };

  function createDefaultState() {
    return {
      solvedIds: [],
      bookmarkedIds: [],
      drafts: {},
      submissions: [],
      prepChecks: {},
      attempts: 0,
      passedRuns: 0,
      streak: 0,
      lastSolveDate: null,
      lastProblemId: CODEARENA_PROBLEMS[0].id,
      language: "javascript",
      theme: "midnight",
      editorFontSize: 15,
      splitPercent: 47
    };
  }

  let state = loadState();
  const params = new URLSearchParams(window.location.search);
  let currentProblemId = resolveInitialProblemId();
  let currentTraceStep = 0;

  // Problems sort state
  let sortKey = "id";
  let sortDir = 1; // 1 asc, -1 desc

  // Submissions filter state
  let verdictFilter = "All";

  // Workspace console / results state
  let activeSampleIdx = 0;
  let activeResultIdx = 0;
  let latestResults = [];

  // Timer state
  let timerSeconds = 0;
  let timerInterval = null;

  // Sandbox runner state
  let pendingRun = null;
  let sandboxReady = false;
  let queuedPayload = null;

  // Shared DOM References
  const themeSwitcher = document.getElementById("theme-switcher");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeCurrentLabel = document.getElementById("theme-current-label");
  const themeMenu = document.getElementById("theme-menu");
  const themeOptions = themeMenu ? themeMenu.querySelectorAll(".theme-option") : [];
  const topicDropdown = document.getElementById("topic-dropdown");
  const navStreak = document.getElementById("nav-streak");

  // Stats / Mastery Ring DOM References (index, problems, submissions)
  const progressRing = document.getElementById("progress-ring");
  const ringValue = document.getElementById("ring-value");
  const ringPct = document.getElementById("ring-pct");
  const statEasy = document.getElementById("stat-easy");
  const statMedium = document.getElementById("stat-medium");
  const statHard = document.getElementById("stat-hard");
  const statSaved = document.getElementById("stat-saved");
  const statAttempts = document.getElementById("stat-attempts");
  const statAccepted = document.getElementById("stat-accepted");
  const statMastery = document.getElementById("stat-mastery");
  const statPassRate = document.getElementById("stat-pass-rate");
  const barEasy = document.getElementById("bar-easy");
  const barMedium = document.getElementById("bar-medium");
  const barHard = document.getElementById("bar-hard");
  const barPassRate = document.getElementById("bar-pass-rate");
  const topicMasteryGrid = document.getElementById("topic-mastery-grid");
  const exportProgressBtn = document.getElementById("export-progress-btn");

  // Home DOM References
  const continueSolvingBtn = document.getElementById("continue-solving-btn");
  const dailyDate = document.getElementById("daily-date");
  const dailyTitle = document.getElementById("daily-title");
  const dailyDifficulty = document.getElementById("daily-difficulty");
  const dailyTopic = document.getElementById("daily-topic");
  const dailyStatus = document.getElementById("daily-status");
  const dailySummary = document.getElementById("daily-summary");
  const dailySolveBtn = document.getElementById("daily-solve-btn");
  const homeRandomBtn = document.getElementById("home-random-btn");
  const homeRecentList = document.getElementById("home-recent-list");

  // Problems Page DOM References
  const searchInput = document.getElementById("search-input");
  const difficultyFilter = document.getElementById("difficulty-filter");
  const topicFilter = document.getElementById("topic-filter");
  const statusFilter = document.getElementById("status-filter");
  const clearFiltersBtn = document.getElementById("clear-filters-btn");
  const resetProgressBtn = document.getElementById("reset-progress-btn");
  const pickRandomBtn = document.getElementById("pick-random-btn");
  const topicChips = document.querySelectorAll("[data-chip-topic]");
  const sortButtons = document.querySelectorAll(".sort-btn");
  const visibleCount = document.getElementById("visible-count");
  const totalCount = document.getElementById("total-count");
  const problemsTbody = document.getElementById("problems-tbody");

  // Workspace Page DOM References
  const ideSplit = document.getElementById("ide-split");
  const splitResizer = document.getElementById("split-resizer");
  const prevProblemBtn = document.getElementById("prev-problem-btn");
  const nextProblemBtn = document.getElementById("next-problem-btn");
  const wsRandomBtn = document.getElementById("ws-random-btn");
  const workspaceCounter = document.getElementById("workspace-counter");
  const timerDot = document.getElementById("timer-dot");
  const timerDisplay = document.getElementById("timer-display");
  const timerToggleBtn = document.getElementById("timer-toggle-btn");
  const timerResetBtn = document.getElementById("timer-reset-btn");

  const leftTabs = document.querySelectorAll("[data-left-tab]");
  const leftPanels = document.querySelectorAll("[data-left-panel]");
  const consoleTabs = document.querySelectorAll("[data-console-tab]");
  const consolePanels = document.querySelectorAll("[data-console-panel]");

  const workspaceTitle = document.getElementById("workspace-title");
  const workspaceDifficulty = document.getElementById("workspace-difficulty");
  const workspaceTopic = document.getElementById("workspace-topic");
  const workspaceStatus = document.getElementById("workspace-status");
  const bookmarkBtn = document.getElementById("bookmark-btn");
  const workspaceDescription = document.getElementById("workspace-description");
  const workspaceExamples = document.getElementById("workspace-examples");
  const workspaceConstraints = document.getElementById("workspace-constraints");
  const traceCaption = document.getElementById("trace-caption");
  const traceStepLabel = document.getElementById("trace-step-label");
  const tracePrevBtn = document.getElementById("trace-prev-btn");
  const traceNextBtn = document.getElementById("trace-next-btn");
  const traceTbody = document.getElementById("trace-tbody");
  const workspaceHints = document.getElementById("workspace-hints");
  const workspaceComplexity = document.getElementById("workspace-complexity");
  const wsSubCount = document.getElementById("ws-sub-count");
  const wsSubmissionsTbody = document.getElementById("ws-submissions-tbody");

  const editorForm = document.getElementById("editor-form");
  const langSelect = document.getElementById("lang-select");
  const langSupportBadge = document.getElementById("lang-support-badge");
  const copyCodeBtn = document.getElementById("copy-code-btn");
  const fnSignature = document.getElementById("fn-signature");
  const codeEditor = document.getElementById("code-editor");
  const codeHighlight = document.getElementById("code-highlight");
  const codeHighlightInner = document.getElementById("code-highlight-inner");
  const activeLineBar = document.getElementById("active-line-bar");
  const lockedBanner = document.getElementById("locked-banner");
  const lockedBannerTitle = document.getElementById("locked-banner-title");
  const lockedBannerText = document.getElementById("locked-banner-text");
  const lockedBannerCta = document.getElementById("locked-banner-cta");
  const runSampleBtn = document.getElementById("run-sample-btn");
  const submitBtn = document.getElementById("submit-btn");
  const lineNumbers = document.getElementById("line-numbers");
  const cursorPos = document.getElementById("cursor-pos");
  const fontDecBtn = document.getElementById("font-dec-btn");
  const fontIncBtn = document.getElementById("font-inc-btn");
  const resetCodeBtn = document.getElementById("reset-code-btn");
  const sampleCasePills = document.getElementById("sample-case-pills");
  const sampleCaseDetail = document.getElementById("sample-case-detail");
  const resultCasePills = document.getElementById("result-case-pills");
  const verdictBadge = document.getElementById("verdict-badge");
  const resultsSummary = document.getElementById("results-summary");
  const testResultsList = document.getElementById("test-results-list");
  const sandboxFrame = document.getElementById("sandbox-runner");

  // Submissions Page DOM References
  const submissionsTbody = document.getElementById("submissions-tbody");
  const clearHistoryBtn = document.getElementById("clear-history-btn");
  const verdictChips = document.querySelectorAll("[data-verdict-filter]");

  // Patterns Page DOM References
  const copyButtons = document.querySelectorAll(".copy-btn");
  const flashcards = document.querySelectorAll(".flashcard");

  // Interview Prep Page DOM References
  const prepChecklist = document.getElementById("prep-checklist");
  const prepProgressLabel = document.getElementById("prep-progress-label");
  const prepProgressBar = document.getElementById("prep-progress-bar");
  const resetChecklistBtn = document.getElementById("reset-checklist-btn");

  /* ---------- Toast Notifications ---------- */
  let toastContainer = null;
  function showToast(message, kind) {
    if (!toastContainer) {
      toastContainer = document.createElement("div");
      toastContainer.className = "toast-container";
      toastContainer.setAttribute("aria-live", "polite");
      document.body.appendChild(toastContainer);
    }
    const toast = document.createElement("div");
    toast.className = "toast" + (kind ? " " + kind : "");
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 260);
    }, 2600);
  }

  /* ---------- Persistence & Date Helpers ---------- */
  function getLocalDateKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        // Carry over UI preferences from v1 while starting sequential lock fresh at #1
        const base = createDefaultState();
        const oldRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (oldRaw) {
          const old = JSON.parse(oldRaw);
          if (old && typeof old === "object") {
            if (old.theme) base.theme = old.theme;
            if (old.language && LANGUAGES[old.language]) base.language = old.language;
            if (typeof old.editorFontSize === "number") base.editorFontSize = old.editorFontSize;
            if (typeof old.splitPercent === "number") base.splitPercent = old.splitPercent;
            if (old.prepChecks && typeof old.prepChecks === "object") base.prepChecks = old.prepChecks;
          }
        }
        return base;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return createDefaultState();
      const base = createDefaultState();
      return Object.assign(base, parsed, {
        solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds : [],
        bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
        submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
        drafts: parsed.drafts && typeof parsed.drafts === "object" ? parsed.drafts : {},
        prepChecks: parsed.prepChecks && typeof parsed.prepChecks === "object" ? parsed.prepChecks : {},
        language: parsed.language && LANGUAGES[parsed.language] ? parsed.language : "javascript",
        editorFontSize: typeof parsed.editorFontSize === "number" ? parsed.editorFontSize : 15,
        splitPercent: typeof parsed.splitPercent === "number" ? parsed.splitPercent : 47
      });
    } catch (err) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors
    }
  }

  function getProblemById(id) {
    return CODEARENA_PROBLEMS.find(function (p) {
      return p.id === id;
    }) || CODEARENA_PROBLEMS[0];
  }

  function resolveInitialProblemId() {
    const idParam = Number(params.get("id"));
    if (idParam && CODEARENA_PROBLEMS.some(function (p) { return p.id === idParam; })) {
      return idParam;
    }
    if (state.lastProblemId && CODEARENA_PROBLEMS.some(function (p) { return p.id === state.lastProblemId; })) {
      return state.lastProblemId;
    }
    return CODEARENA_PROBLEMS[0].id;
  }

  /* ---------- Sequential Problem Locking ---------- */
  function isProblemUnlocked(problemId) {
    const idx = CODEARENA_PROBLEMS.findIndex(function (p) { return p.id === problemId; });
    if (idx <= 0) return true;
    // Strict sequential lock: every earlier problem (#1..#(N-1)) must be solved first
    for (let i = 0; i < idx; i++) {
      if (state.solvedIds.indexOf(CODEARENA_PROBLEMS[i].id) === -1) {
        return false;
      }
    }
    return true;
  }

  function getNextUnlockedProblemId() {
    for (let i = 0; i < CODEARENA_PROBLEMS.length; i++) {
      const p = CODEARENA_PROBLEMS[i];
      if (isProblemUnlocked(p.id) && state.solvedIds.indexOf(p.id) === -1) return p.id;
    }
    return CODEARENA_PROBLEMS[0].id;
  }

  function pickRandomProblemId(excludeId) {
    const unlockedUnsolved = CODEARENA_PROBLEMS.filter(function (p) {
      return isProblemUnlocked(p.id) && state.solvedIds.indexOf(p.id) === -1 && p.id !== excludeId;
    });
    if (unlockedUnsolved.length > 0) {
      return unlockedUnsolved[Math.floor(Math.random() * unlockedUnsolved.length)].id;
    }
    const unlocked = CODEARENA_PROBLEMS.filter(function (p) {
      return isProblemUnlocked(p.id) && p.id !== excludeId;
    });
    if (unlocked.length > 0) {
      return unlocked[Math.floor(Math.random() * unlocked.length)].id;
    }
    return getNextUnlockedProblemId();
  }

  /* ---------- Multi-Language Starter Templates ---------- */
  function toSnakeCase(name) {
    return name.replace(/([A-Z])/g, "_$1").toLowerCase();
  }

  function parseParams(signature) {
    const m = signature.match(/\(([^)]*)\)/);
    if (!m || !m[1].trim()) return [];
    return m[1].split(",").map(function (s) { return s.trim(); });
  }

  function getDraftKey(problemId, lang) {
    return lang === "javascript" ? String(problemId) : problemId + ":" + lang;
  }

  function getStarterCode(problem, lang) {
    const paramsList = parseParams(problem.signature);
    const fn = problem.fnName;
    const snake = toSnakeCase(fn);

    if (lang === "javascript") return problem.starterCode;
    if (lang === "typescript") {
      const typedArgs = paramsList.map(function (a) { return a + ": any"; }).join(", ");
      return "function " + fn + "(" + typedArgs + "): any {\n  // Write your TypeScript solution for: " + problem.title + "\n  // TypeScript runs live inside the CodeArena sandbox\n\n}\n";
    }
    if (lang === "python") {
      const pyArgs = paramsList.map(toSnakeCase).join(", ");
      return "def " + snake + "(" + pyArgs + "):\n    # Write your Python 3 solution for: " + problem.title + "\n    # Switch to JavaScript or TypeScript to run automated tests offline\n    pass\n";
    }
    if (lang === "java") {
      const javaArgs = paramsList.map(function (a) { return "Object " + a; }).join(", ");
      return "class Solution {\n    public Object " + fn + "(" + javaArgs + ") {\n        // Write your Java solution for: " + problem.title + "\n        // Switch to JavaScript or TypeScript to run automated tests offline\n        return null;\n    }\n}\n";
    }
    if (lang === "cpp") {
      const cppArgs = paramsList.map(function (a) { return "auto " + a; }).join(", ");
      return "#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    // Write your C++ solution for: " + problem.title + "\n    // Switch to JavaScript or TypeScript to run automated tests offline\n    auto " + fn + "(" + cppArgs + ") {\n        \n    }\n};\n";
    }
    if (lang === "c") {
      const cArgs = paramsList.map(function (a) { return "void* " + a; }).join(", ");
      return "#include <stdio.h>\n#include <stdlib.h>\n\n// Write your C solution for: " + problem.title + "\n// Switch to JavaScript or TypeScript to run automated tests offline\nvoid* " + snake + "(" + cArgs + ") {\n    return NULL;\n}\n";
    }
    return problem.starterCode;
  }

  function updateLanguageUI() {
    const lang = state.language && LANGUAGES[state.language] ? state.language : "javascript";
    state.language = lang;
    if (langSelect) langSelect.value = lang;
    if (langSupportBadge) {
      const info = LANGUAGES[lang];
      langSupportBadge.textContent = info.runnable ? "Live Runner" : "Draft Mode";
      langSupportBadge.className = "lang-badge " + (info.runnable ? "runnable" : "draft");
    }
  }

  /* ---------- Theme ---------- */
  function normalizeTheme(themeId) {
    if (themeId === "dark") return "midnight";
    const match = THEMES.find(function (t) { return t.id === themeId; });
    return match ? match.id : "midnight";
  }

  function applyTheme() {
    const activeTheme = normalizeTheme(state.theme);
    state.theme = activeTheme;
    document.documentElement.setAttribute("data-theme", activeTheme);

    if (themeCurrentLabel) {
      const meta = THEMES.find(function (t) { return t.id === activeTheme; }) || THEMES[0];
      themeCurrentLabel.textContent = meta.label;
    }

    themeOptions.forEach(function (opt) {
      const isSelected = opt.getAttribute("data-theme-value") === activeTheme;
      opt.classList.toggle("is-active", isSelected);
      opt.setAttribute("aria-checked", isSelected ? "true" : "false");
    });
  }

  function setTheme(themeId) {
    state.theme = normalizeTheme(themeId);
    saveState();
    applyTheme();
    closeThemeMenu();
    const meta = THEMES.find(function (t) { return t.id === state.theme; });
    if (meta) showToast("Theme switched to " + meta.label);
  }

  function openThemeMenu() {
    if (!themeSwitcher || !themeToggleBtn) return;
    themeSwitcher.classList.add("open");
    themeToggleBtn.setAttribute("aria-expanded", "true");
  }

  function closeThemeMenu() {
    if (!themeSwitcher || !themeToggleBtn) return;
    themeSwitcher.classList.remove("open");
    themeToggleBtn.setAttribute("aria-expanded", "false");
  }

  function toggleThemeMenu() {
    if (!themeSwitcher) return;
    if (themeSwitcher.classList.contains("open")) {
      closeThemeMenu();
    } else {
      openThemeMenu();
    }
  }

  /* ---------- Stats, Mastery Ring & Streak ---------- */
  function renderStats() {
    const total = CODEARENA_PROBLEMS.length;
    const solvedCount = state.solvedIds.length;
    const pct = total ? Math.round((solvedCount / total) * 100) : 0;

    if (navStreak) {
      const dayLabel = state.streak === 1 ? "day" : "days";
      navStreak.textContent = "\u2605 " + state.streak + " " + dayLabel + " streak";
    }

    if (progressRing) {
      progressRing.style.setProperty("--pct", pct + "%");
    }
    if (ringValue) ringValue.textContent = solvedCount + " / " + total;
    if (ringPct) ringPct.textContent = pct + "%";

    const easyProblems = CODEARENA_PROBLEMS.filter(function (p) { return p.difficulty === "Easy"; });
    const mediumProblems = CODEARENA_PROBLEMS.filter(function (p) { return p.difficulty === "Medium"; });
    const hardProblems = CODEARENA_PROBLEMS.filter(function (p) { return p.difficulty === "Hard"; });

    const easySolved = easyProblems.filter(function (p) {
      return state.solvedIds.indexOf(p.id) !== -1;
    }).length;
    const mediumSolved = mediumProblems.filter(function (p) {
      return state.solvedIds.indexOf(p.id) !== -1;
    }).length;
    const hardSolved = hardProblems.filter(function (p) {
      return state.solvedIds.indexOf(p.id) !== -1;
    }).length;

    const passPct = state.attempts === 0 ? 0 : Math.round((state.passedRuns / state.attempts) * 100);

    if (statEasy) statEasy.textContent = easySolved + " / " + easyProblems.length;
    if (statMedium) statMedium.textContent = mediumSolved + " / " + mediumProblems.length;
    if (statHard) statHard.textContent = hardSolved + " / " + hardProblems.length;
    if (statSaved) statSaved.textContent = String(state.bookmarkedIds.length);
    if (statAttempts) statAttempts.textContent = String(state.attempts);
    if (statAccepted) statAccepted.textContent = String(state.passedRuns);
    if (statMastery) statMastery.textContent = solvedCount + " / " + total;
    if (statPassRate) {
      statPassRate.textContent = state.attempts === 0 ? "No runs yet" : passPct + "% accepted";
    }

    // Update mastery progress bars (context-aware for submissions page vs overview)
    if (statMastery && barPassRate && barEasy && barMedium) {
      barPassRate.style.width = passPct + "%";
      barEasy.style.width = pct + "%";
      barMedium.style.width = passPct + "%";
    } else {
      if (barEasy) barEasy.style.width = Math.round((easySolved / Math.max(1, easyProblems.length)) * 100) + "%";
      if (barMedium) barMedium.style.width = Math.round((mediumSolved / Math.max(1, mediumProblems.length)) * 100) + "%";
      if (barHard) barHard.style.width = Math.round((hardSolved / Math.max(1, hardProblems.length)) * 100) + "%";
      if (barPassRate) barPassRate.style.width = passPct + "%";
    }

    // Populate live Topic Mastery grid on Home page
    if (topicMasteryGrid) {
      const topicMap = {};
      CODEARENA_PROBLEMS.forEach(function (p) {
        if (!topicMap[p.topic]) topicMap[p.topic] = { total: 0, solved: 0 };
        topicMap[p.topic].total += 1;
        if (state.solvedIds.indexOf(p.id) !== -1) topicMap[p.topic].solved += 1;
      });
      topicMasteryGrid.innerHTML = "";
      Object.keys(topicMap).sort().forEach(function (topic) {
        const info = topicMap[topic];
        const pctTopic = Math.round((info.solved / info.total) * 100);
        const card = document.createElement("a");
        card.className = "topic-stat-card";
        card.href = "CodeArena1.html?topic=" + encodeURIComponent(topic);
        card.innerHTML =
          "<div class=\"topic-stat-head\"><span>" + escapeHtml(topic) + "</span><span>" + info.solved + "/" + info.total + "</span></div>" +
          "<div class=\"meter-track\"><div class=\"meter-fill\" style=\"width:" + pctTopic + "%\"></div></div>";
        topicMasteryGrid.appendChild(card);
      });
    }
  }

  function updateStreak() {
    const today = getLocalDateKey(new Date());
    if (state.lastSolveDate === today) return;

    const y = new Date();
    y.setDate(y.getDate() - 1);
    const yesterday = getLocalDateKey(y);
    if (state.lastSolveDate === yesterday) {
      state.streak += 1;
    } else {
      state.streak = 1;
    }
    state.lastSolveDate = today;
  }

  /* ---------- Home Page Highlights ---------- */
  function renderHomeHighlights() {
    if (continueSolvingBtn) {
      const last = getProblemById(state.lastProblemId);
      const hasProgress = state.lastProblemId && (state.drafts[last.id] || state.solvedIds.length > 0);
      continueSolvingBtn.href = "CodeArena4.html?id=" + last.id;
      continueSolvingBtn.textContent = hasProgress
        ? "\u25B6 Continue #" + last.id + " " + last.title
        : "\u25B6 Start Solving";
    }

    if (dailyTitle) {
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 0);
      const dayOfYear = Math.floor((now - start) / 86400000);
      const daily = CODEARENA_PROBLEMS[dayOfYear % CODEARENA_PROBLEMS.length];
      const isSolved = state.solvedIds.indexOf(daily.id) !== -1;
      const dailyUnlocked = isProblemUnlocked(daily.id);
      const nextOpenId = getNextUnlockedProblemId();

      if (dailyDate) {
        dailyDate.textContent = now.toLocaleDateString([], { month: "short", day: "numeric" });
      }
      dailyTitle.textContent = daily.id + ". " + daily.title;
      if (dailyDifficulty) {
        dailyDifficulty.textContent = daily.difficulty;
        dailyDifficulty.setAttribute("data-difficulty", daily.difficulty);
      }
      if (dailyTopic) dailyTopic.textContent = daily.topic;
      if (dailyStatus) {
        if (!dailyUnlocked) {
          dailyStatus.textContent = "\uD83D\uDD12 Locked";
          dailyStatus.className = "status-badge";
        } else {
          dailyStatus.textContent = isSolved ? "\u2713 Solved" : "Unsolved";
          dailyStatus.className = isSolved ? "status-badge is-solved" : "status-badge";
        }
      }
      if (dailySummary) {
        dailySummary.textContent = dailyUnlocked
          ? "Keep your daily streak alive by solving today's featured problem with full hidden tests."
          : "Unlocks sequentially after solving earlier challenges. Start with #" + nextOpenId + " to climb toward today's pick!";
      }
      if (dailySolveBtn) {
        if (!dailyUnlocked) {
          dailySolveBtn.href = "CodeArena4.html?id=" + nextOpenId;
          dailySolveBtn.textContent = "\u25B6 Unlock via #" + nextOpenId;
        } else {
          dailySolveBtn.href = "CodeArena4.html?id=" + daily.id;
          dailySolveBtn.textContent = isSolved ? "\u2713 Review Daily" : "\u25B6 Solve Daily";
        }
      }
    }

    if (homeRecentList) {
      homeRecentList.innerHTML = "";
      const recent = state.submissions.slice(0, 3);
      if (recent.length === 0) {
        const li = document.createElement("li");
        li.className = "recent-item";
        li.innerHTML = "<span class=\"muted\">No submissions yet. Solve your first challenge to track runs!</span>";
        homeRecentList.appendChild(li);
        return;
      }

      recent.forEach(function (sub) {
        const li = document.createElement("li");
        li.className = "recent-item";

        const link = document.createElement("a");
        link.href = "CodeArena4.html?id=" + sub.problemId;
        link.textContent = sub.problemId + ". " + sub.problemTitle;

        const meta = document.createElement("div");
        meta.className = "recent-meta";

        const badge = document.createElement("span");
        badge.className = "verdict-badge";
        badge.setAttribute("data-verdict", sub.verdict === "Accepted" ? "pass" : "fail");
        badge.textContent = sub.verdict;

        const time = document.createElement("span");
        time.textContent = sub.time;

        meta.appendChild(badge);
        meta.appendChild(time);
        li.appendChild(link);
        li.appendChild(meta);
        homeRecentList.appendChild(li);
      });
    }
  }

  /* ---------- Catalog Table (problems.html) ---------- */
  function syncTopicChips(activeTopic) {
    topicChips.forEach(function (chip) {
      chip.classList.toggle("is-active", chip.getAttribute("data-chip-topic") === activeTopic);
    });
  }

  function syncTopicUrl(topicVal) {
    try {
      const next = topicVal === "All"
        ? window.location.pathname
        : window.location.pathname + "?topic=" + encodeURIComponent(topicVal);
      window.history.replaceState(null, "", next);
    } catch (err) {
      // Ignore replaceState restrictions
    }
  }

  function renderCatalog() {
    if (!problemsTbody) return;

    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const idQuery = query.replace(/^#/, "");
    const diff = difficultyFilter ? difficultyFilter.value : "All";
    const topic = topicFilter ? topicFilter.value : "All";
    const status = statusFilter ? statusFilter.value : "All";

    syncTopicChips(topic);

    const filtered = CODEARENA_PROBLEMS.filter(function (p) {
      const isSolved = state.solvedIds.indexOf(p.id) !== -1;
      const isSaved = state.bookmarkedIds.indexOf(p.id) !== -1;
      const matchesQuery = !query ||
        p.title.toLowerCase().indexOf(query) !== -1 ||
        p.topic.toLowerCase().indexOf(query) !== -1 ||
        String(p.id) === idQuery;
      const matchesDiff = diff === "All" || p.difficulty === diff;
      const matchesTopic = topic === "All" || p.topic === topic;
      const matchesStatus = status === "All" ||
        (status === "Solved" && isSolved) ||
        (status === "Todo" && !isSolved) ||
        (status === "Saved" && isSaved);

      return matchesQuery && matchesDiff && matchesTopic && matchesStatus;
    });

    filtered.sort(function (a, b) {
      if (sortKey === "title") return a.title.localeCompare(b.title) * sortDir;
      if (sortKey === "difficulty") return ((DIFF_RANK[a.difficulty] || 0) - (DIFF_RANK[b.difficulty] || 0)) * sortDir;
      return (a.id - b.id) * sortDir;
    });

    // Update active sort indicators on column headers
    sortButtons.forEach(function (btn) {
      const key = btn.getAttribute("data-sort");
      const icon = btn.querySelector("span");
      const isSorted = key === sortKey;
      btn.classList.toggle("is-sorted", isSorted);
      const th = btn.closest("th");
      if (th) th.setAttribute("aria-sort", isSorted ? (sortDir === 1 ? "ascending" : "descending") : "none");
      if (icon) icon.textContent = isSorted ? (sortDir === 1 ? "\u2191" : "\u2193") : "\u2195";
    });

    if (totalCount) totalCount.textContent = String(CODEARENA_PROBLEMS.length);
    if (visibleCount) visibleCount.textContent = String(filtered.length);
    problemsTbody.innerHTML = "";

    if (filtered.length === 0) {
      const emptyRow = document.createElement("tr");
      const emptyCell = document.createElement("td");
      emptyCell.colSpan = 7;
      emptyCell.className = "empty-cell";
      emptyCell.textContent = "No matching problems. Try clearing your filters.";
      emptyRow.appendChild(emptyCell);
      problemsTbody.appendChild(emptyRow);
      return;
    }

    filtered.forEach(function (problem) {
      const isSolved = state.solvedIds.indexOf(problem.id) !== -1;
      const isSaved = state.bookmarkedIds.indexOf(problem.id) !== -1;
      const unlocked = isProblemUnlocked(problem.id);
      const prevIdx = CODEARENA_PROBLEMS.findIndex(function (p) { return p.id === problem.id; }) - 1;
      const reqId = prevIdx >= 0 ? CODEARENA_PROBLEMS[prevIdx].id : 1;

      const tr = document.createElement("tr");
      if (problem.id === state.lastProblemId && unlocked) {
        tr.classList.add("row-active");
      }
      if (!unlocked) {
        tr.classList.add("row-locked");
      }

      const statusTd = document.createElement("td");
      const statusSpan = document.createElement("span");
      statusSpan.className = isSolved ? "status-mark solved" : "status-mark";
      statusSpan.title = !unlocked ? "Solve #" + reqId + " to unlock" : (isSolved ? "Solved" : "Unlocked");
      statusSpan.textContent = !unlocked ? "\uD83D\uDD12" : (isSolved ? "\u2713" : "\u2014");
      statusTd.appendChild(statusSpan);

      const idTd = document.createElement("td");
      idTd.textContent = String(problem.id);

      const titleTd = document.createElement("td");
      const titleWrap = document.createElement("div");
      titleWrap.className = "table-title-cell";

      const starBtn = document.createElement("button");
      starBtn.type = "button";
      starBtn.className = "star-btn" + (isSaved ? " is-saved" : "");
      starBtn.setAttribute("aria-pressed", isSaved ? "true" : "false");
      starBtn.setAttribute("aria-label", isSaved ? "Remove bookmark" : "Bookmark problem");
      starBtn.textContent = isSaved ? "\u2605" : "\u2606";
      starBtn.addEventListener("click", function () {
        toggleBookmark(problem.id);
        renderCatalog();
      });

      let titleEl;
      if (unlocked) {
        titleEl = document.createElement("a");
        titleEl.className = "problem-link";
        titleEl.href = "CodeArena4.html?id=" + problem.id;
        titleEl.textContent = problem.title;
      } else {
        titleEl = document.createElement("span");
        titleEl.className = "locked-link";
        titleEl.textContent = problem.title;
        titleEl.addEventListener("click", function () {
          showToast("Solve #" + reqId + " first to unlock #" + problem.id, "error");
        });
      }

      titleWrap.appendChild(starBtn);
      titleWrap.appendChild(titleEl);
      titleTd.appendChild(titleWrap);

      const topicTd = document.createElement("td");
      const topicSpan = document.createElement("span");
      topicSpan.className = "topic-badge";
      topicSpan.textContent = problem.topic;
      topicTd.appendChild(topicSpan);

      const diffTd = document.createElement("td");
      const diffSpan = document.createElement("span");
      diffSpan.className = "difficulty-badge";
      diffSpan.setAttribute("data-difficulty", problem.difficulty);
      diffSpan.textContent = problem.difficulty;
      diffTd.appendChild(diffSpan);

      const targetTd = document.createElement("td");
      targetTd.textContent = problem.target;

      const actionTd = document.createElement("td");
      if (unlocked) {
        const solveLink = document.createElement("a");
        solveLink.className = "btn btn-outline btn-small";
        solveLink.href = "CodeArena4.html?id=" + problem.id;
        solveLink.textContent = isSolved ? "Review" : "Solve";
        actionTd.appendChild(solveLink);
      } else {
        const lockBtn = document.createElement("button");
        lockBtn.type = "button";
        lockBtn.className = "lock-pill";
        lockBtn.textContent = "\uD83D\uDD12 Solve #" + reqId;
        lockBtn.addEventListener("click", function () {
          showToast("Solve #" + reqId + " first to unlock #" + problem.id, "error");
        });
        actionTd.appendChild(lockBtn);
      }

      tr.appendChild(statusTd);
      tr.appendChild(idTd);
      tr.appendChild(titleTd);
      tr.appendChild(topicTd);
      tr.appendChild(diffTd);
      tr.appendChild(targetTd);
      tr.appendChild(actionTd);
      problemsTbody.appendChild(tr);
    });
  }

  function toggleBookmark(problemId) {
    const pos = state.bookmarkedIds.indexOf(problemId);
    if (pos === -1) {
      state.bookmarkedIds.push(problemId);
      showToast("Problem bookmarked", "success");
    } else {
      state.bookmarkedIds.splice(pos, 1);
      showToast("Bookmark removed");
    }
    saveState();
  }

  /* ---------- Workspace IDE Tabs & Helpers ---------- */
  function switchLeftTab(tabName) {
    leftTabs.forEach(function (tab) {
      const active = tab.getAttribute("data-left-tab") === tabName;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    leftPanels.forEach(function (panel) {
      panel.classList.toggle("is-active", panel.getAttribute("data-left-panel") === tabName);
    });
  }

  function switchConsoleTab(tabName) {
    consoleTabs.forEach(function (tab) {
      const active = tab.getAttribute("data-console-tab") === tabName;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    consolePanels.forEach(function (panel) {
      panel.classList.toggle("is-active", panel.getAttribute("data-console-panel") === tabName);
    });
  }

  /* ---------- Interactive Syntax Highlighting ---------- */
  const LANG_KEYWORDS = {
    javascript: /\b(?:function|const|let|var|return|if|else|for|while|do|switch|case|break|continue|of|in|new|typeof|instanceof|try|catch|finally|throw|class|extends|true|false|null|undefined|Infinity|NaN|this|async|await)\b/,
    typescript: /\b(?:function|const|let|var|return|if|else|for|while|do|switch|case|break|continue|of|in|new|typeof|instanceof|try|catch|finally|throw|class|extends|interface|type|as|true|false|null|undefined|Infinity|NaN|this|async|await)\b/,
    python: /\b(?:def|return|if|elif|else|for|while|in|not|and|or|break|continue|pass|class|import|from|try|except|finally|raise|with|as|lambda|yield|True|False|None|self|is)\b/,
    java: /\b(?:class|public|private|protected|static|final|void|return|if|else|for|while|do|switch|case|break|continue|new|try|catch|finally|throw|throws|extends|implements|true|false|null|this|import|package)\b/,
    cpp: /\b(?:class|struct|public|private|protected|static|const|constexpr|auto|void|return|if|else|for|while|do|switch|case|break|continue|new|delete|try|catch|throw|using|namespace|true|false|nullptr|NULL|this|template|typename|include)\b/,
    c: /\b(?:struct|typedef|static|const|void|return|if|else|for|while|do|switch|case|break|continue|sizeof|NULL|true|false|extern|inline)\b/
  };

  const LANG_TYPES = /\b(?:int|long|short|float|double|char|bool|boolean|byte|string|String|number|any|unknown|never|Object|Integer|Boolean|Character|List|ArrayList|Map|HashMap|Set|HashSet|Stack|Queue|Array|Record|vector|unordered_map|unordered_set|pair|size_t)\b/;

  function highlightCode(source, lang) {
    const kwRegex = LANG_KEYWORDS[lang] || LANG_KEYWORDS.javascript;
    const isPython = lang === "python";
    const isCLike = lang === "c" || lang === "cpp";

    const pattern = isPython
      ? /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*(?=\s*\()|\b[A-Za-z_]\w*\b|[+\-*/%=!<>&|^~]+|[{}()[\],.:;])/g
      : /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|^[ \t]*#[A-Za-z_]\w*[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*(?=\s*\()|\b[A-Za-z_$][\w$]*\b|[+\-*/%=!<>&|^~?:]+|[{}()[\],.;])/gm;

    let result = "";
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(source)) !== null) {
      if (match.index > lastIndex) {
        result += escapeHtml(source.slice(lastIndex, match.index));
      }
      const token = match[0];
      const safe = escapeHtml(token);
      let cls = "";

      if (isPython && token.startsWith("#")) cls = "tok-com";
      else if (token.startsWith("//") || token.startsWith("/*")) cls = "tok-com";
      else if (isCLike && /^\s*#/.test(token)) cls = "tok-prep";
      else if (token.startsWith("\"") || token.startsWith("'") || token.startsWith("`")) cls = "tok-str";
      else if (/^\d/.test(token)) cls = "tok-num";
      else if (/^[+\-*/%=!<>&|^~?:]+$/.test(token) || /^[{}()[\]]$/.test(token)) cls = "tok-op";
      else if (kwRegex.test(token)) cls = "tok-kw";
      else if (LANG_TYPES.test(token) && lang !== "javascript") cls = "tok-type";
      else if (/^[A-Za-z_$]/.test(token) && source.slice(pattern.lastIndex).match(/^\s*\(/)) cls = "tok-fn";

      result += cls ? "<span class=\"" + cls + "\">" + safe + "</span>" : safe;
      lastIndex = pattern.lastIndex;
    }

    if (lastIndex < source.length) {
      result += escapeHtml(source.slice(lastIndex));
    }

    // Trailing newline keeps highlight height aligned with textarea scrolling
    if (source.endsWith("\n")) result += " ";
    return result;
  }

  function updateHighlight() {
    if (!codeEditor || !codeHighlightInner) return;
    codeHighlightInner.innerHTML = highlightCode(codeEditor.value, state.language || "javascript");
    if (codeHighlight) {
      codeHighlight.scrollTop = codeEditor.scrollTop;
      codeHighlight.scrollLeft = codeEditor.scrollLeft;
    }
  }

  function getActiveLineNumber() {
    if (!codeEditor) return 1;
    const before = codeEditor.value.slice(0, codeEditor.selectionStart);
    return before.split("\n").length;
  }

  function updateLineNumbers() {
    if (!codeEditor || !lineNumbers) return;
    const count = codeEditor.value.split("\n").length;
    const activeLn = getActiveLineNumber();
    let html = "";
    for (let i = 1; i <= count; i++) {
      html += "<span class=\"ln-num" + (i === activeLn ? " is-active" : "") + "\">" + i + "</span>";
    }
    lineNumbers.innerHTML = html;
    lineNumbers.scrollTop = codeEditor.scrollTop;

    if (activeLineBar) {
      const sz = state.editorFontSize || 15;
      const lineH = sz * 1.68;
      const topOffset = 14 + (activeLn - 1) * lineH - codeEditor.scrollTop;
      activeLineBar.style.height = lineH + "px";
      activeLineBar.style.transform = "translateY(" + topOffset + "px)";
    }
  }

  function updateCursorStatus() {
    if (!codeEditor || !cursorPos) return;
    const before = codeEditor.value.slice(0, codeEditor.selectionStart);
    const lines = before.split("\n");
    const ln = lines.length;
    const col = lines[lines.length - 1].length + 1;
    cursorPos.innerHTML =
      "Ln " + ln + ", Col " + col +
      " &bull; <kbd>Ctrl</kbd>+<kbd>Enter</kbd> Run &bull; <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd> Submit";
    updateLineNumbers();
  }

  function applyEditorFontSize() {
    if (!codeEditor || !lineNumbers) return;
    const sz = Math.max(12, Math.min(22, state.editorFontSize || 15));
    state.editorFontSize = sz;
    codeEditor.style.fontSize = sz + "px";
    lineNumbers.style.fontSize = sz + "px";
    if (codeHighlight) codeHighlight.style.fontSize = sz + "px";
    updateLineNumbers();
  }

  function applySplitWidth() {
    if (!ideSplit) return;
    const pct = Math.max(28, Math.min(72, state.splitPercent || 47));
    state.splitPercent = pct;
    ideSplit.style.setProperty("--left-width", pct + "%");
  }

  function renderSampleCases(problem) {
    if (!sampleCasePills || !sampleCaseDetail) return;
    sampleCasePills.innerHTML = "";
    const tests = problem.sampleTests;
    if (activeSampleIdx >= tests.length) activeSampleIdx = 0;

    tests.forEach(function (t, i) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "case-pill" + (i === activeSampleIdx ? " is-active" : "");
      btn.textContent = "Case " + (i + 1);
      btn.addEventListener("click", function () {
        activeSampleIdx = i;
        renderSampleCases(problem);
      });
      sampleCasePills.appendChild(btn);
    });

    const current = tests[activeSampleIdx];
    sampleCaseDetail.innerHTML =
      "<p><strong>Input:</strong> <code>" + escapeHtml(formatArgs(current.args)) + "</code></p>" +
      "<p><strong>Expected:</strong> <code>" + escapeHtml(JSON.stringify(current.expected)) + "</code></p>";
  }

  function renderProblemSubmissions(problemId) {
    if (!wsSubmissionsTbody) return;
    const list = state.submissions.filter(function (s) { return s.problemId === problemId; });
    if (wsSubCount) wsSubCount.textContent = String(list.length);

    wsSubmissionsTbody.innerHTML = "";
    if (list.length === 0) {
      wsSubmissionsTbody.innerHTML =
        "<tr><td colspan=\"4\" class=\"empty-cell\">No submissions for this problem yet.</td></tr>";
      return;
    }

    list.forEach(function (sub) {
      const tr = document.createElement("tr");
      const timeTd = document.createElement("td");
      timeTd.textContent = sub.time;

      const verdictTd = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "verdict-badge";
      badge.setAttribute("data-verdict", sub.verdict === "Accepted" ? "pass" : "fail");
      badge.textContent = sub.verdict;
      verdictTd.appendChild(badge);

      const passedTd = document.createElement("td");
      passedTd.textContent = sub.passed + " / " + sub.total;

      const actTd = document.createElement("td");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost btn-small";
      btn.textContent = "Load";
      btn.addEventListener("click", function () {
        if (!isProblemUnlocked(problemId)) {
          showToast("This problem is locked", "error");
          return;
        }
        const subLang = sub.language && LANGUAGES[sub.language] ? sub.language : "javascript";
        state.language = subLang;
        updateLanguageUI();
        codeEditor.value = sub.code;
        state.drafts[getDraftKey(problemId, subLang)] = sub.code;
        saveState();
        updateHighlight();
        updateLineNumbers();
        updateCursorStatus();
        showToast("Loaded previous " + LANGUAGES[subLang].label + " submission");
      });
      actTd.appendChild(btn);

      tr.appendChild(timeTd);
      tr.appendChild(verdictTd);
      tr.appendChild(passedTd);
      tr.appendChild(actTd);
      wsSubmissionsTbody.appendChild(tr);
    });
  }

  function renderResultView() {
    if (!resultCasePills || !testResultsList) return;
    resultCasePills.innerHTML = "";
    testResultsList.innerHTML = "";

    if (latestResults.length === 0) return;
    if (activeResultIdx >= latestResults.length) activeResultIdx = 0;

    latestResults.forEach(function (res, i) {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "case-pill " + (res.passed ? "is-pass" : "is-fail") + (i === activeResultIdx ? " is-active" : "");
      pill.textContent = (res.passed ? "\u2713 " : "\u2717 ") + (res.hidden ? "Hidden " : "Case ") + res.index;
      pill.addEventListener("click", function () {
        activeResultIdx = i;
        renderResultView();
      });
      resultCasePills.appendChild(pill);
    });

    const res = latestResults[activeResultIdx];
    const card = document.createElement("div");
    card.className = "test-case-card " + (res.passed ? "pass" : "fail");

    const label = res.hidden ? "Hidden Case " + res.index : "Sample Case " + res.index;
    let html =
      "<div class=\"test-case-head\">" +
      "<span>" + (res.passed ? "\u2713 " : "\u2717 ") + label + "</span>" +
      "<span class=\"muted\">" + escapeHtml(res.ms) + " ms</span>" +
      "</div>";

    if (!res.hidden || !res.passed) {
      html += "<p><strong>Input:</strong> <code>" + escapeHtml(formatArgs(res.args)) + "</code></p>";
      html += "<p><strong>Expected:</strong> <code>" + escapeHtml(JSON.stringify(res.expected)) + "</code></p>";
      if (res.error) {
        html += "<p><strong>Error:</strong> <code>" + escapeHtml(res.error) + "</code></p>";
      } else {
        const actualText = res.isUndefined ? "undefined" : res.actualText;
        html += "<p><strong>Actual:</strong> <code>" + escapeHtml(actualText) + "</code></p>";
      }
    } else {
      html += "<p class=\"muted\">Hidden edge case passed.</p>";
    }

    if (res.logs && res.logs.length > 0) {
      html += "<p style=\"margin-top:8px;\"><strong>Stdout:</strong></p>";
      html += "<div class=\"stdout-box\">" + escapeHtml(res.logs.join("\n")) + "</div>";
    }

    card.innerHTML = html;
    testResultsList.appendChild(card);
  }

  /* ---------- Workspace (workspace.html) ---------- */
  function openProblem(problemId) {
    if (!workspaceTitle) return;

    // Cancel any stale in-flight test run from the previous problem
    if (pendingRun && pendingRun.timeoutId) {
      clearTimeout(pendingRun.timeoutId);
      pendingRun = null;
      queuedPayload = null;
    }

    const problem = getProblemById(problemId);
    currentProblemId = problem.id;
    currentTraceStep = 0;
    activeSampleIdx = 0;
    activeResultIdx = 0;
    latestResults = [];
    state.lastProblemId = problem.id;
    saveState();

    document.title = problem.id + ". " + problem.title + " — CodeArena";

    try {
      window.history.replaceState(null, "", window.location.pathname + "?id=" + problem.id);
    } catch (err) {
      // Ignore replaceState restrictions on file:// origins
    }

    const idx = CODEARENA_PROBLEMS.findIndex(function (p) { return p.id === problem.id; });
    const unlocked = isProblemUnlocked(problem.id);
    const nextUnlocked = idx < CODEARENA_PROBLEMS.length - 1 && isProblemUnlocked(CODEARENA_PROBLEMS[idx + 1].id);
    workspaceCounter.textContent = "Problem " + (idx + 1) + " of " + CODEARENA_PROBLEMS.length;
    prevProblemBtn.disabled = idx === 0;
    nextProblemBtn.disabled = !nextUnlocked;
    nextProblemBtn.title = nextUnlocked
      ? "Next problem"
      : (idx < CODEARENA_PROBLEMS.length - 1 ? "Solve #" + problem.id + " to unlock #" + CODEARENA_PROBLEMS[idx + 1].id : "Last problem");

    if (lockedBanner) {
      if (!unlocked) {
        const reqProblem = CODEARENA_PROBLEMS[idx - 1];
        const nextOpenId = getNextUnlockedProblemId();
        lockedBanner.classList.add("is-visible");
        if (lockedBannerTitle) lockedBannerTitle.textContent = "\uD83D\uDD12 Problem #" + problem.id + " is Locked";
        if (lockedBannerText) lockedBannerText.textContent = "Pass all tests on #" + reqProblem.id + " (" + reqProblem.title + ") to unlock this challenge.";
        if (lockedBannerCta) {
          lockedBannerCta.href = "CodeArena4.html?id=" + nextOpenId;
          lockedBannerCta.textContent = "Go to #" + nextOpenId + " \u2192";
        }
      } else {
        lockedBanner.classList.remove("is-visible");
      }
    }
    if (runSampleBtn) runSampleBtn.disabled = !unlocked;
    if (submitBtn) submitBtn.disabled = !unlocked;
    if (resetCodeBtn) resetCodeBtn.disabled = !unlocked;
    if (codeEditor) {
      codeEditor.readOnly = !unlocked;
      const wrap = codeEditor.closest(".ide-editor-wrap");
      if (wrap) wrap.classList.toggle("is-locked", !unlocked);
    }

    workspaceTitle.textContent = problem.id + ". " + problem.title;
    workspaceDifficulty.textContent = problem.difficulty;
    workspaceDifficulty.setAttribute("data-difficulty", problem.difficulty);
    workspaceTopic.textContent = problem.topic;

    const isSolved = state.solvedIds.indexOf(problem.id) !== -1;
    workspaceStatus.textContent = isSolved ? "\u2713 Solved" : "Unsolved";
    workspaceStatus.className = isSolved ? "status-badge is-solved" : "status-badge";

    updateBookmarkButton();

    workspaceDescription.innerHTML = "";
    problem.description.forEach(function (htmlParagraph) {
      const p = document.createElement("p");
      p.innerHTML = htmlParagraph;
      workspaceDescription.appendChild(p);
    });

    workspaceExamples.innerHTML = "";
    problem.examples.forEach(function (ex, i) {
      const box = document.createElement("div");
      box.className = "example-box";
      box.innerHTML =
        "<p><strong>Example " + (i + 1) + "</strong></p>" +
        "<p><strong>Input:</strong> <code>" + escapeHtml(ex.input) + "</code></p>" +
        "<p><strong>Output:</strong> <samp>" + escapeHtml(ex.output) + "</samp></p>" +
        "<p class=\"muted\">" + escapeHtml(ex.note) + "</p>";
      workspaceExamples.appendChild(box);
    });

    workspaceConstraints.innerHTML = "";
    problem.constraints.forEach(function (item) {
      const li = document.createElement("li");
      li.textContent = item;
      workspaceConstraints.appendChild(li);
    });

    traceCaption.textContent = problem.traceCaption;
    renderTrace(problem);

    workspaceHints.innerHTML = "";
    problem.hints.forEach(function (hint) {
      const li = document.createElement("li");
      li.textContent = hint;
      workspaceHints.appendChild(li);
    });

    workspaceComplexity.innerHTML =
      "<dt>Time</dt><dd><code>" + escapeHtml(problem.complexity.time) + "</code></dd>" +
      "<dt>Space</dt><dd><code>" + escapeHtml(problem.complexity.space) + "</code></dd>";

    fnSignature.textContent = problem.signature;
    updateLanguageUI();
    const dKey = getDraftKey(problem.id, state.language);
    codeEditor.value = state.drafts[dKey] !== undefined
      ? state.drafts[dKey]
      : getStarterCode(problem, state.language);
    updateHighlight();
    updateLineNumbers();
    updateCursorStatus();

    setVerdict("idle", "Ready");
    resultsSummary.textContent = "Click Run to test examples or Submit for hidden edge cases.";
    if (resultCasePills) resultCasePills.innerHTML = "";
    testResultsList.innerHTML = "";

    renderSampleCases(problem);
    renderProblemSubmissions(problem.id);
    switchConsoleTab("cases");
  }

  function updateBookmarkButton() {
    if (!bookmarkBtn) return;
    const isSaved = state.bookmarkedIds.indexOf(currentProblemId) !== -1;
    bookmarkBtn.textContent = isSaved ? "\u2605 Saved" : "\u2606 Save";
  }

  function renderTrace(problem) {
    if (!traceTbody) return;
    const steps = problem.traceSteps;
    traceStepLabel.textContent = "Step " + (currentTraceStep + 1) + " / " + steps.length;
    tracePrevBtn.disabled = currentTraceStep === 0;
    traceNextBtn.disabled = currentTraceStep >= steps.length - 1;

    traceTbody.innerHTML = "";
    steps.forEach(function (row, idx) {
      const tr = document.createElement("tr");
      if (idx === currentTraceStep) tr.className = "trace-current";
      else if (idx > currentTraceStep) tr.className = "trace-future";

      const tdStep = document.createElement("td");
      tdStep.textContent = String(row.step);

      const tdState = document.createElement("td");
      const stateCode = document.createElement("code");
      stateCode.textContent = row.state;
      tdState.appendChild(stateCode);

      const tdDecision = document.createElement("td");
      tdDecision.textContent = row.decision;

      tr.appendChild(tdStep);
      tr.appendChild(tdState);
      tr.appendChild(tdDecision);
      traceTbody.appendChild(tr);
    });
  }

  /* ---------- Timer (workspace.html) ---------- */
  function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function updateTimerUI() {
    if (!timerDisplay) return;
    timerDisplay.textContent = formatTime(timerSeconds);
    const mins = Math.floor(timerSeconds / 60);
    const secs = timerSeconds % 60;
    timerDisplay.setAttribute("datetime", "PT" + mins + "M" + secs + "S");
  }

  function toggleTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerDot.classList.remove("running");
      timerToggleBtn.textContent = "Start";
    } else {
      timerInterval = setInterval(function () {
        timerSeconds += 1;
        updateTimerUI();
      }, 1000);
      timerDot.classList.add("running");
      timerToggleBtn.textContent = "Pause";
    }
  }

  function resetTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerSeconds = 0;
    timerDot.classList.remove("running");
    timerToggleBtn.textContent = "Start";
    updateTimerUI();
  }

  /* ---------- Sandboxed Iframe Runner with console.log Capture ---------- */
  function buildSandboxSrcdoc() {
    return (
      "<!DOCTYPE html><html><head><meta charset='utf-8'></head><body><script>" +
      "function safeStr(v) {" +
      "  try { return JSON.stringify(v); } catch (e) { return String(v); }" +
      "}" +
      "function normalize(val, mode) {" +
      "  if (mode === 'groupSort' && Array.isArray(val)) {" +
      "    return val.map(function (g) { return Array.isArray(g) ? g.slice().sort() : g; })" +
      "      .sort(function (a, b) { return safeStr(a).localeCompare(safeStr(b)); });" +
      "  }" +
      "  return val;" +
      "}" +
      "function splitTopLevelParams(args) {" +
      "  var out = [], cur = '', depth = 0;" +
      "  for (var idx = 0; idx < args.length; idx++) {" +
      "    var ch = args[idx];" +
      "    if (ch === '<' || ch === '(' || ch === '[' || ch === '{') depth++;" +
      "    else if (ch === '>' || ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);" +
      "    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; }" +
      "    else cur += ch;" +
      "  }" +
      "  if (cur.trim()) out.push(cur);" +
      "  return out;" +
      "}" +
      "function stripTsTypes(src) {" +
      "  return src" +
      "    .replace(/function\\s+([A-Za-z_$][\\w$]*)\\s*<[^>]*>\\s*\\(/g, 'function $1(')" +
      "    .replace(/\\(([^)]*)\\)\\s*:\\s*[A-Za-z_$][\\w$<>,\\[\\]\\s|&?]*\\{/g, function (_, args) {" +
      "      var clean = splitTopLevelParams(args).map(function (p) {" +
      "        return p.replace(/\\??\\s*:\\s*[^=]+/, '');" +
      "      }).join(',');" +
      "      return '(' + clean + ') {';" +
      "    })" +
      "    .replace(/\\b(let|const|var)\\s+([A-Za-z_$][\\w$]*)\\s*:\\s*[^=;\\n]+/g, '$1 $2')" +
      "    .replace(/\\s+as\\s+[A-Za-z_$][\\w$<>,\\[\\]]*/g, '');" +
      "}" +
      "window.addEventListener('message', function (ev) {" +
      "  var data = ev.data;" +
      "  if (!data || !data.runId) return;" +
      "  var results = [];" +
      "  var userFn = null;" +
      "  var capturedLogs = [];" +
      "  var execCode = data.language === 'typescript' ? stripTsTypes(data.code) : data.code;" +
      "  var fakeConsole = {" +
      "    log: function () {" +
      "      if (capturedLogs.length >= 25) return;" +
      "      var parts = [];" +
      "      for (var k = 0; k < arguments.length; k++) {" +
      "        var a = arguments[k];" +
      "        parts.push(typeof a === 'string' ? a : safeStr(a));" +
      "      }" +
      "      capturedLogs.push(parts.join(' '));" +
      "    }," +
      "    warn: function () { fakeConsole.log.apply(null, arguments); }," +
      "    error: function () { fakeConsole.log.apply(null, arguments); }" +
      "  };" +
      "  try {" +
      "    var factory = new Function('console', execCode + '\\nreturn typeof ' + data.fnName + ' === \"function\" ? ' + data.fnName + ' : null;');" +
      "    userFn = factory(fakeConsole);" +
      "    if (!userFn) {" +
      "      window.parent.postMessage({ runId: data.runId, error: 'Function ' + data.fnName + ' not found. Keep the starter function name unchanged.' }, '*');" +
      "      return;" +
      "    }" +
      "  } catch (err) {" +
      "    window.parent.postMessage({ runId: data.runId, error: 'Syntax / Load Error: ' + err.message }, '*');" +
      "    return;" +
      "  }" +
      "  for (var i = 0; i < data.tests.length; i++) {" +
      "    var t = data.tests[i];" +
      "    capturedLogs = [];" +
      "    var clonedArgs = JSON.parse(JSON.stringify(t.args));" +
      "    var start = performance.now();" +
      "    try {" +
      "      var actual = userFn.apply(null, clonedArgs);" +
      "      var elapsed = (performance.now() - start).toFixed(2);" +
      "      var normActual = safeStr(normalize(actual, data.compareMode));" +
      "      var normExpected = safeStr(normalize(t.expected, data.compareMode));" +
      "      results.push({" +
      "        index: i + 1," +
      "        hidden: !!t.hidden," +
      "        args: t.args," +
      "        expected: t.expected," +
      "        actualText: safeStr(actual)," +
      "        isUndefined: actual === undefined," +
      "        passed: normActual === normExpected," +
      "        ms: elapsed," +
      "        logs: capturedLogs.slice()" +
      "      });" +
      "    } catch (err) {" +
      "      results.push({" +
      "        index: i + 1," +
      "        hidden: !!t.hidden," +
      "        args: t.args," +
      "        expected: t.expected," +
      "        error: err.message," +
      "        passed: false," +
      "        ms: (performance.now() - start).toFixed(2)," +
      "        logs: capturedLogs.slice()" +
      "      });" +
      "    }" +
      "  }" +
      "  window.parent.postMessage({ runId: data.runId, results: results }, '*');" +
      "});" +
      "<\/script></body></html>"
    );
  }

  function initSandbox() {
    if (!sandboxFrame) return;
    sandboxReady = false;
    sandboxFrame.srcdoc = buildSandboxSrcdoc();
  }

  function runCode(mode) {
    if (!sandboxFrame || !codeEditor) return;

    const problem = getProblemById(currentProblemId);
    if (!isProblemUnlocked(problem.id)) {
      const nextOpen = getNextUnlockedProblemId();
      showToast("Locked! Solve #" + nextOpen + " first to unlock #" + problem.id, "error");
      return;
    }

    const code = codeEditor.value;
    const lang = state.language && LANGUAGES[state.language] ? state.language : "javascript";
    state.drafts[getDraftKey(problem.id, lang)] = code;
    saveState();

    if (!LANGUAGES[lang].runnable) {
      switchConsoleTab("results");
      setVerdict("idle", LANGUAGES[lang].label);
      latestResults = [];
      if (resultCasePills) resultCasePills.innerHTML = "";
      resultsSummary.textContent = "Draft saved locally in " + LANGUAGES[lang].label + ".";
      testResultsList.innerHTML =
        "<div class=\"test-case-card\">" +
        "<div class=\"test-case-head\"><span>" + escapeHtml(LANGUAGES[lang].label) + " Offline Runner Note</span></div>" +
        "<p class=\"muted\">Because CodeArena runs 100% client-side with zero backend server, automated test execution runs natively in <strong>JavaScript</strong> and <strong>TypeScript</strong>. Your " +
        escapeHtml(LANGUAGES[lang].label) + " draft is safely saved &mdash; click <strong>Copy</strong> to test locally, or switch to JavaScript/TypeScript to pass and unlock the next problem.</p>" +
        "</div>";
      showToast(LANGUAGES[lang].label + " draft saved (switch to JS/TS to run)");
      return;
    }

    const tests = problem.sampleTests.map(function (t) {
      return { args: t.args, expected: t.expected, hidden: false };
    });

    if (mode === "submit") {
      problem.hiddenTests.forEach(function (t) {
        tests.push({ args: t.args, expected: t.expected, hidden: true });
      });
    }

    const runId = "run_" + Date.now() + "_" + Math.floor(Math.random() * 10000);

    if (pendingRun && pendingRun.timeoutId) {
      clearTimeout(pendingRun.timeoutId);
    }

    switchConsoleTab("results");
    setVerdict("running", "Running...");
    resultsSummary.textContent = "Executing " + tests.length + " test case(s) in sandbox...";
    latestResults = [];
    if (resultCasePills) resultCasePills.innerHTML = "";
    testResultsList.innerHTML = "";

    const timeoutId = setTimeout(function () {
      if (pendingRun && pendingRun.runId === runId) {
        pendingRun = null;
        if (queuedPayload && queuedPayload.runId === runId) {
          queuedPayload = null;
        }
        initSandbox();
        setVerdict("fail", "Timed Out");
        resultsSummary.textContent = "Execution exceeded 2 seconds. Check for an infinite loop.";
        showToast("Execution timed out (2s limit)", "error");
      }
    }, 2000);

    pendingRun = {
      runId: runId,
      mode: mode,
      language: lang,
      problem: problem,
      code: code,
      timeoutId: timeoutId
    };

    const payload = {
      runId: runId,
      fnName: problem.fnName,
      language: lang,
      code: code,
      tests: tests,
      compareMode: problem.compareMode || "exact"
    };

    if (sandboxReady && sandboxFrame.contentWindow) {
      sandboxFrame.contentWindow.postMessage(payload, "*");
    } else {
      queuedPayload = payload;
    }
  }

  function setVerdict(kind, text) {
    if (!verdictBadge) return;
    verdictBadge.setAttribute("data-verdict", kind);
    verdictBadge.textContent = text;
  }

  /* ---------- Submissions (submissions.html) ---------- */
  function recordSubmission(problem, code, verdict, passed, total, totalMs, language) {
    state.attempts += 1;
    if (verdict === "Accepted") state.passedRuns += 1;

    state.submissions.unshift({
      id: Date.now(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      problemId: problem.id,
      problemTitle: problem.title,
      language: language && LANGUAGES[language] ? language : "javascript",
      verdict: verdict,
      passed: passed,
      total: total,
      ms: totalMs !== undefined ? totalMs : null,
      code: code
    });

    if (state.submissions.length > 25) {
      state.submissions.pop();
    }

    saveState();
    renderStats();
    renderSubmissions();
    renderProblemSubmissions(problem.id);
  }

  function renderSubmissions() {
    if (!submissionsTbody) return;

    verdictChips.forEach(function (chip) {
      chip.classList.toggle("is-active", chip.getAttribute("data-verdict-filter") === verdictFilter);
    });

    const filtered = state.submissions.filter(function (s) {
      return verdictFilter === "All" || s.verdict === verdictFilter;
    });

    submissionsTbody.innerHTML = "";
    if (filtered.length === 0) {
      const msg = state.submissions.length === 0
        ? "No submissions yet. Open a problem in the Workspace and run your first solution!"
        : "No submissions match the selected verdict filter.";
      submissionsTbody.innerHTML = "<tr><td colspan=\"6\" class=\"empty-cell\">" + msg + "</td></tr>";
      return;
    }

    filtered.forEach(function (sub) {
      const tr = document.createElement("tr");

      const timeTd = document.createElement("td");
      timeTd.textContent = sub.time;

      const probTd = document.createElement("td");
      const probLink = document.createElement("a");
      probLink.className = "problem-link";
      probLink.href = "CodeArena4.html?id=" + sub.problemId;
      probLink.textContent = sub.problemId + ". " + sub.problemTitle;
      probTd.appendChild(probLink);

      const verdictTd = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "verdict-badge";
      badge.setAttribute("data-verdict", sub.verdict === "Accepted" ? "pass" : "fail");
      badge.textContent = sub.verdict;
      verdictTd.appendChild(badge);

      const passedTd = document.createElement("td");
      const ratio = sub.total > 0 ? Math.round((sub.passed / sub.total) * 100) : 0;
      const meter = document.createElement("div");
      meter.className = "inline-meter";
      meter.innerHTML =
        "<span>" + sub.passed + " / " + sub.total + "</span>" +
        "<div class=\"mini-bar\"><div class=\"mini-bar-fill" + (sub.verdict === "Accepted" ? "" : " fail") + "\" style=\"width:" + ratio + "%\"></div></div>";
      passedTd.appendChild(meter);

      const msTd = document.createElement("td");
      msTd.textContent = sub.ms !== null && sub.ms !== undefined ? sub.ms + " ms" : "—";

      const actionTd = document.createElement("td");
      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "btn btn-ghost btn-small";
      loadBtn.textContent = "Load Code";
      loadBtn.addEventListener("click", function () {
        const subLang = sub.language && LANGUAGES[sub.language] ? sub.language : "javascript";
        state.language = subLang;
        state.drafts[getDraftKey(sub.problemId, subLang)] = sub.code;
        state.lastProblemId = sub.problemId;
        saveState();
        window.location.href = "CodeArena4.html?id=" + sub.problemId;
      });
      actionTd.appendChild(loadBtn);

      tr.appendChild(timeTd);
      tr.appendChild(probTd);
      tr.appendChild(verdictTd);
      tr.appendChild(passedTd);
      tr.appendChild(msTd);
      tr.appendChild(actionTd);
      submissionsTbody.appendChild(tr);
    });
  }

  /* ---------- Utilities ---------- */
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatArgs(args) {
    return args.map(function (a) { return JSON.stringify(a); }).join(", ");
  }

  /* ---------- Shared Theme Listeners ---------- */
  if (themeToggleBtn && themeSwitcher) {
    themeToggleBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      toggleThemeMenu();
    });

    themeOptions.forEach(function (opt) {
      opt.addEventListener("click", function () {
        setTheme(opt.getAttribute("data-theme-value"));
      });
    });

    document.addEventListener("click", function (ev) {
      if (!themeSwitcher.contains(ev.target)) {
        closeThemeMenu();
      }
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        closeThemeMenu();
      }
    });
  }

  /* ---------- Home Page Listeners ---------- */
  if (homeRandomBtn) {
    homeRandomBtn.addEventListener("click", function () {
      window.location.href = "CodeArena4.html?id=" + pickRandomProblemId(null);
    });
  }

  /* ---------- Problems Page Listeners ---------- */
  if (problemsTbody) {
    const initialTopic = params.get("topic");
    if (initialTopic && topicFilter) {
      const hasOption = Array.prototype.some.call(topicFilter.options, function (opt) {
        return opt.value === initialTopic;
      });
      if (hasOption) topicFilter.value = initialTopic;
    }

    if (searchInput) searchInput.addEventListener("input", renderCatalog);
    if (difficultyFilter) difficultyFilter.addEventListener("change", renderCatalog);
    if (topicFilter) {
      topicFilter.addEventListener("change", function () {
        syncTopicUrl(topicFilter.value);
        renderCatalog();
      });
    }
    if (statusFilter) statusFilter.addEventListener("change", renderCatalog);

    topicChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        const picked = chip.getAttribute("data-chip-topic");
        if (topicFilter) topicFilter.value = picked;
        syncTopicUrl(picked);
        renderCatalog();
      });
    });

    sortButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-sort");
        if (sortKey === key) sortDir *= -1;
        else { sortKey = key; sortDir = 1; }
        renderCatalog();
      });
    });

    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener("click", function () {
        if (searchInput) searchInput.value = "";
        if (difficultyFilter) difficultyFilter.value = "All";
        if (topicFilter) topicFilter.value = "All";
        if (statusFilter) statusFilter.value = "All";
        syncTopicUrl("All");
        renderCatalog();
      });
    }

    if (pickRandomBtn) {
      pickRandomBtn.addEventListener("click", function () {
        window.location.href = "CodeArena4.html?id=" + pickRandomProblemId(null);
      });
    }

    if (topicDropdown) {
      topicDropdown.querySelectorAll("a[data-topic-pick]").forEach(function (link) {
        link.addEventListener("click", function (ev) {
          ev.preventDefault();
          const picked = link.getAttribute("data-topic-pick");
          if (topicFilter) topicFilter.value = picked;
          syncTopicUrl(picked);
          renderCatalog();
        });
      });
    }

    if (resetProgressBtn) {
      resetProgressBtn.addEventListener("click", function () {
        if (!window.confirm("Reset all solved problems, bookmarks, drafts, and submissions? Your theme and language preferences will be kept.")) return;
        const keepTheme = state.theme;
        const keepLang = state.language;
        state = Object.assign(createDefaultState(), { theme: keepTheme, language: keepLang });
        saveState();
        renderStats();
        renderCatalog();
        showToast("Saved progress reset");
      });
    }
  }

  /* ---------- Patterns Page Copy Buttons ---------- */
  copyButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const card = btn.closest(".pattern-card");
      const codeEl = card ? card.querySelector("pre code") : null;
      if (!codeEl) return;
      const text = codeEl.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = "\u2713 Copied";
          showToast("Template copied to clipboard", "success");
          setTimeout(function () { btn.textContent = "Copy"; }, 1600);
        }).catch(function () {
          showToast("Copy unavailable in this browser context", "error");
        });
      }
    });
  });

  /* ---------- Patterns Flashcards ---------- */
  flashcards.forEach(function (card) {
    card.addEventListener("click", function () {
      const flipped = card.classList.toggle("is-flipped");
      const hint = card.querySelector(".flashcard-hint");
      if (hint) hint.textContent = flipped ? "Click to hide" : "Click to flip \u2192";
    });
  });

  /* ---------- Interview Prep Checklist ---------- */
  if (prepChecklist) {
    const checkboxes = prepChecklist.querySelectorAll("input[data-prep-id]");
    function renderChecklistProgress() {
      let done = 0;
      checkboxes.forEach(function (cb) {
        const id = cb.getAttribute("data-prep-id");
        const checked = !!state.prepChecks[id];
        cb.checked = checked;
        const item = cb.closest(".checklist-item");
        if (item) item.classList.toggle("is-done", checked);
        if (checked) done += 1;
      });
      const total = checkboxes.length;
      if (prepProgressLabel) prepProgressLabel.textContent = done + " / " + total + " completed";
      if (prepProgressBar) prepProgressBar.style.width = Math.round((done / Math.max(1, total)) * 100) + "%";
    }

    checkboxes.forEach(function (cb) {
      cb.addEventListener("change", function () {
        state.prepChecks[cb.getAttribute("data-prep-id")] = cb.checked;
        saveState();
        renderChecklistProgress();
      });
    });

    if (resetChecklistBtn) {
      resetChecklistBtn.addEventListener("click", function () {
        state.prepChecks = {};
        saveState();
        renderChecklistProgress();
        showToast("Checklist reset");
      });
    }

    renderChecklistProgress();
  }

  /* ---------- Workspace Page Listeners ---------- */
  if (sandboxFrame && workspaceTitle) {
    applyEditorFontSize();
    applySplitWidth();

    leftTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchLeftTab(tab.getAttribute("data-left-tab"));
      });
    });

    consoleTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchConsoleTab(tab.getAttribute("data-console-tab"));
      });
    });

    // Draggable split-pane resizer
    if (splitResizer && ideSplit) {
      let dragging = false;

      splitResizer.addEventListener("pointerdown", function (ev) {
        dragging = true;
        splitResizer.classList.add("dragging");
        splitResizer.setPointerCapture(ev.pointerId);
      });

      splitResizer.addEventListener("pointermove", function (ev) {
        if (!dragging) return;
        const rect = ideSplit.getBoundingClientRect();
        const pct = ((ev.clientX - rect.left) / rect.width) * 100;
        state.splitPercent = Math.max(28, Math.min(72, pct));
        ideSplit.style.setProperty("--left-width", state.splitPercent + "%");
      });

      function stopDrag() {
        if (!dragging) return;
        dragging = false;
        splitResizer.classList.remove("dragging");
        saveState();
      }

      splitResizer.addEventListener("pointerup", stopDrag);
      splitResizer.addEventListener("pointercancel", stopDrag);
    }

    if (langSelect) {
      langSelect.addEventListener("change", function () {
        const problem = getProblemById(currentProblemId);
        // Save current language draft before switching
        state.drafts[getDraftKey(problem.id, state.language)] = codeEditor.value;
        state.language = langSelect.value;
        saveState();
        updateLanguageUI();
        const nextKey = getDraftKey(problem.id, state.language);
        codeEditor.value = state.drafts[nextKey] !== undefined
          ? state.drafts[nextKey]
          : getStarterCode(problem, state.language);
        updateHighlight();
        updateLineNumbers();
        updateCursorStatus();
        showToast("Switched to " + LANGUAGES[state.language].label);
      });
    }

    if (copyCodeBtn) {
      copyCodeBtn.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(codeEditor.value).then(function () {
            copyCodeBtn.textContent = "\u2713 Copied";
            showToast("Code copied to clipboard", "success");
            setTimeout(function () { copyCodeBtn.textContent = "Copy"; }, 1500);
          }).catch(function () {
            showToast("Copy unavailable in this browser context", "error");
          });
        }
      });
    }

    if (fontDecBtn) {
      fontDecBtn.addEventListener("click", function () {
        state.editorFontSize = Math.max(12, state.editorFontSize - 1);
        applyEditorFontSize();
        saveState();
      });
    }

    if (fontIncBtn) {
      fontIncBtn.addEventListener("click", function () {
        state.editorFontSize = Math.min(22, state.editorFontSize + 1);
        applyEditorFontSize();
        saveState();
      });
    }

    sandboxFrame.addEventListener("load", function () {
      sandboxReady = true;
      if (queuedPayload && sandboxFrame.contentWindow) {
        sandboxFrame.contentWindow.postMessage(queuedPayload, "*");
        queuedPayload = null;
      }
    });

    window.addEventListener("message", function (event) {
      if (event.source !== sandboxFrame.contentWindow) return;
      const data = event.data;
      if (!data || !pendingRun || data.runId !== pendingRun.runId) return;

      const job = pendingRun;
      clearTimeout(job.timeoutId);
      pendingRun = null;

      if (data.error) {
        setVerdict("fail", "Error");
        resultsSummary.textContent = data.error;
        showToast("Code error — check Test Result", "error");
        if (job.mode === "submit") {
          recordSubmission(job.problem, job.code, "Error", 0, job.problem.sampleTests.length + job.problem.hiddenTests.length, null, job.language);
        }
        return;
      }

      latestResults = data.results;
      const passedCount = latestResults.filter(function (r) { return r.passed; }).length;
      const allPassed = passedCount === latestResults.length;
      const firstFailIdx = latestResults.findIndex(function (r) { return !r.passed; });
      activeResultIdx = firstFailIdx !== -1 ? firstFailIdx : 0;

      const totalMs = latestResults.reduce(function (sum, r) {
        return sum + (parseFloat(r.ms) || 0);
      }, 0).toFixed(2);

      setVerdict(allPassed ? "pass" : "fail", allPassed ? "Accepted" : "Needs Work");
      resultsSummary.textContent = passedCount + " of " + latestResults.length + " test case(s) passed (" + totalMs + " ms).";
      renderResultView();

      if (job.mode === "submit") {
        recordSubmission(job.problem, job.code, allPassed ? "Accepted" : "Failed", passedCount, latestResults.length, totalMs, job.language);
        if (allPassed) {
          const isNewSolve = state.solvedIds.indexOf(job.problem.id) === -1;
          if (isNewSolve) {
            state.solvedIds.push(job.problem.id);
            updateStreak();
            workspaceStatus.textContent = "\u2713 Solved";
            workspaceStatus.className = "status-badge is-solved";
          }
          const curIdx = CODEARENA_PROBLEMS.findIndex(function (p) { return p.id === job.problem.id; });
          const nextProb = curIdx < CODEARENA_PROBLEMS.length - 1 ? CODEARENA_PROBLEMS[curIdx + 1] : null;
          if (nextProb) {
            nextProblemBtn.disabled = false;
            nextProblemBtn.title = "Next problem";
            showToast(isNewSolve ? "Accepted! #" + nextProb.id + " " + nextProb.title + " unlocked!" : "Accepted! All " + latestResults.length + " tests passed", "success");
          } else {
            showToast("Accepted! You conquered all " + CODEARENA_PROBLEMS.length + " challenges!", "success");
          }
        } else {
          showToast(passedCount + " / " + latestResults.length + " tests passed", "error");
        }
        saveState();
        renderStats();
      }
    });

    prevProblemBtn.addEventListener("click", function () {
      const idx = CODEARENA_PROBLEMS.findIndex(function (p) { return p.id === currentProblemId; });
      if (idx > 0) openProblem(CODEARENA_PROBLEMS[idx - 1].id);
    });

    nextProblemBtn.addEventListener("click", function () {
      const idx = CODEARENA_PROBLEMS.findIndex(function (p) { return p.id === currentProblemId; });
      if (idx < CODEARENA_PROBLEMS.length - 1) {
        const nextP = CODEARENA_PROBLEMS[idx + 1];
        if (isProblemUnlocked(nextP.id)) openProblem(nextP.id);
        else showToast("Solve #" + currentProblemId + " first to unlock #" + nextP.id, "error");
      }
    });

    if (wsRandomBtn) {
      wsRandomBtn.addEventListener("click", function () {
        const nextId = pickRandomProblemId(currentProblemId);
        if (nextId === currentProblemId) {
          showToast("Solve #" + currentProblemId + " first to unlock more problems!", "error");
          return;
        }
        openProblem(nextId);
      });
    }

    bookmarkBtn.addEventListener("click", function () {
      toggleBookmark(currentProblemId);
      updateBookmarkButton();
    });

    tracePrevBtn.addEventListener("click", function () {
      if (currentTraceStep > 0) {
        currentTraceStep -= 1;
        renderTrace(getProblemById(currentProblemId));
      }
    });

    traceNextBtn.addEventListener("click", function () {
      const problem = getProblemById(currentProblemId);
      if (currentTraceStep < problem.traceSteps.length - 1) {
        currentTraceStep += 1;
        renderTrace(problem);
      }
    });

    timerToggleBtn.addEventListener("click", toggleTimer);
    timerResetBtn.addEventListener("click", resetTimer);

    codeEditor.addEventListener("input", function () {
      if (codeEditor.readOnly) return;
      state.drafts[getDraftKey(currentProblemId, state.language)] = codeEditor.value;
      saveState();
      updateHighlight();
      updateLineNumbers();
      updateCursorStatus();
    });

    codeEditor.addEventListener("scroll", function () {
      if (lineNumbers) lineNumbers.scrollTop = codeEditor.scrollTop;
      if (codeHighlight) {
        codeHighlight.scrollTop = codeEditor.scrollTop;
        codeHighlight.scrollLeft = codeEditor.scrollLeft;
      }
      updateLineNumbers();
    });

    codeEditor.addEventListener("click", updateCursorStatus);
    codeEditor.addEventListener("keyup", updateCursorStatus);

    codeEditor.addEventListener("keydown", function (ev) {
      if (codeEditor.readOnly) return;
      const start = codeEditor.selectionStart;
      const end = codeEditor.selectionEnd;
      const val = codeEditor.value;

      if (ev.key === "Tab") {
        ev.preventDefault();
        if (ev.shiftKey) {
          // Unindent current line by up to 2 spaces
          const lineStart = val.lastIndexOf("\n", start - 1) + 1;
          const leading = val.slice(lineStart, lineStart + 2);
          const removeCount = leading.startsWith("  ") ? 2 : (leading.startsWith(" ") ? 1 : 0);
          if (removeCount > 0) {
            codeEditor.value = val.slice(0, lineStart) + val.slice(lineStart + removeCount);
            codeEditor.selectionStart = Math.max(lineStart, start - removeCount);
            codeEditor.selectionEnd = Math.max(lineStart, end - removeCount);
          }
        } else {
          codeEditor.value = val.slice(0, start) + "  " + val.slice(end);
          codeEditor.selectionStart = codeEditor.selectionEnd = start + 2;
        }
        state.drafts[getDraftKey(currentProblemId, state.language)] = codeEditor.value;
        saveState();
        updateHighlight();
        updateLineNumbers();
        updateCursorStatus();
      } else if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) {
        ev.preventDefault();
        runCode(ev.shiftKey ? "submit" : "sample");
      } else if (ev.key === "Enter") {
        // Smart auto-indent preserving current line's leading spaces (+2 after '{')
        ev.preventDefault();
        const lineStart = val.lastIndexOf("\n", start - 1) + 1;
        const currentLine = val.slice(lineStart, start);
        const match = currentLine.match(/^\s*/);
        let indent = match ? match[0] : "";
        if (currentLine.trimEnd().endsWith("{")) indent += "  ";
        codeEditor.value = val.slice(0, start) + "\n" + indent + val.slice(end);
        codeEditor.selectionStart = codeEditor.selectionEnd = start + 1 + indent.length;
        state.drafts[getDraftKey(currentProblemId, state.language)] = codeEditor.value;
        saveState();
        updateHighlight();
        updateLineNumbers();
        updateCursorStatus();
      }
    });

    resetCodeBtn.addEventListener("click", function () {
      const problem = getProblemById(currentProblemId);
      if (!isProblemUnlocked(problem.id)) return;
      codeEditor.value = getStarterCode(problem, state.language);
      delete state.drafts[getDraftKey(problem.id, state.language)];
      saveState();
      updateHighlight();
      updateLineNumbers();
      updateCursorStatus();
      showToast("Starter code restored");
    });

    runSampleBtn.addEventListener("click", function () {
      runCode("sample");
    });

    editorForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      runCode("submit");
    });
  }

  /* ---------- Submissions Page Listeners ---------- */
  verdictChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      verdictFilter = chip.getAttribute("data-verdict-filter");
      renderSubmissions();
    });
  });

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", function () {
      if (state.submissions.length === 0) return;
      if (!window.confirm("Clear all saved submission history? Your solved checkmarks will remain.")) return;
      state.submissions = [];
      saveState();
      renderSubmissions();
      showToast("Submission history cleared");
    });
  }

  if (exportProgressBtn) {
    exportProgressBtn.addEventListener("click", function () {
      const payload = JSON.stringify(state, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "codearena-progress-" + getLocalDateKey(new Date()) + ".json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Progress backup exported", "success");
    });
  }

  /* ---------- Initialize ---------- */
  applyTheme();
  renderStats();
  renderHomeHighlights();
  renderCatalog();
  renderSubmissions();
  if (sandboxFrame && workspaceTitle) {
    initSandbox();
    openProblem(currentProblemId);
  }
})();
