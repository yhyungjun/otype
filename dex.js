// 도감 칸 — 테스트마다 한 칸씩 두고, 가장 최근 결과로 칸을 채운다. 빈칸은 그 테스트로 가는 링크다.
// 이 기기의 도감에서 처음 보는 결과는 화면 가운데에서 날아와 제 칸에 꽂힌다.
// 전역 의존: TESTS(tests/registry.js).
const DEX_SEEN_KEY = "otype:dex-seen";
const DEX_FLY_MS = 750;
const DEX_FADE_MS = 200;
const DEX_STAGGER_MS = 280;
const DEX_EASE = "cubic-bezier(0.77, 0, 0.175, 1)";

function readSeenIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(DEX_SEEN_KEY));
    return new Set(Array.isArray(ids) ? ids : []);
  } catch (e) {
    console.warn("도감 확인 기록을 읽지 못했어요:", e);
    return new Set();
  }
}

function writeSeenIds(ids) {
  try {
    localStorage.setItem(DEX_SEEN_KEY, JSON.stringify(ids));
  } catch (e) {
    console.warn("도감 확인 기록을 저장하지 못했어요:", e);
  }
}

// rows: 최신순 결과 목록. onOpen(row): 채운 칸을 눌렀을 때. 반환한 요소는 화면에 붙인 뒤 playDex 로 재생한다.
function buildDex(rows, onOpen) {
  const seen = readSeenIds();
  const slots = TESTS.map((t) => {
    const row = rows.find((r) => (r.test_id || "ocean") === t.meta.id);
    return { test: t, row, isNew: Boolean(row) && !seen.has(row.id) };
  });
  const filled = slots.filter((s) => s.row).length;

  const dex = document.createElement("section");
  dex.className = "dex";
  const title = document.createElement("h2");
  title.className = "dex-title";
  title.textContent = dexTitle(filled, slots.length);
  const list = document.createElement("ul");
  list.className = "dex-grid";
  list.append(...slots.map((s) => dexSlot(s, onOpen)));
  dex.append(title, list);
  return dex;
}

function dexTitle(filled, total) {
  if (filled === 0) return "첫 칸을 채워 볼까요?";
  if (filled === total) return `${total}칸을 모두 채웠어요`;
  return `${total}칸 중 ${filled}칸을 채웠어요`;
}

function dexSlot({ test, row, isNew }, onOpen) {
  const li = document.createElement("li");
  li.className = "dex-slot";
  if (!row) {
    const link = document.createElement("a");
    link.className = "dex-empty";
    link.href = `test.html?id=${encodeURIComponent(test.meta.id)}`;
    link.append(dexText("dex-emoji", test.meta.icon, true), dexText("dex-name", "아직 빈칸"), dexText("dex-test", test.meta.name));
    li.append(link);
    return li;
  }
  const { type } = test.buildProfile(row.scores);
  const card = document.createElement("button");
  card.type = "button";
  card.className = "dex-card" + (isNew ? " is-new" : "");
  card.append(dexText("dex-emoji", type.emoji || test.meta.icon, true), dexText("dex-name", type.title), dexText("dex-test", test.meta.name));
  if (isNew) card.append(dexText("dex-badge", "새로 얻음"));
  card.addEventListener("click", () => onOpen(row));
  li.append(card);
  return li;
}

function dexText(className, text, isDecorative = false) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  if (isDecorative) span.setAttribute("aria-hidden", "true");
  return span;
}

// 새 카드를 꽂는 움직임을 재생하고, 지금 결과를 모두 '본 것'으로 기록한다.
function playDex(dex, rows) {
  const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  dex.querySelectorAll(".dex-card.is-new").forEach((card, i) => {
    if (isReduced) {
      card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DEX_FADE_MS, easing: "ease" });
      return;
    }
    const box = card.getBoundingClientRect();
    const dx = window.innerWidth / 2 - (box.left + box.width / 2);
    const dy = window.innerHeight / 2 - (box.top + box.height / 2);
    card.classList.add("is-flying");
    card.animate(
      [
        { opacity: 0, transform: `translate(${dx}px, ${dy + 40}px) scale(1.3) rotate(-5deg)` },
        { opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(1.4) rotate(-5deg)`, offset: 0.3, easing: DEX_EASE },
        { opacity: 1, transform: "none" },
      ],
      { duration: DEX_FLY_MS, delay: i * DEX_STAGGER_MS, easing: "ease-out", fill: "backwards" }
    ).finished.then(() => card.classList.remove("is-flying"));
  });
  writeSeenIds(rows.map((r) => r.id));
}
