// 결과 카드 공개 연출 — 완성된 .share-card 를 뒤집힌 도감 카드로 덮고, 누르면 뒤집어 보여준다.
// 다 뒤집힌 뒤에는 감싼 구조를 걷어내 카드만 남긴다(이미지 저장이 3D 변형의 영향을 받지 않도록).
const REVEAL_FLIP_MS = 800;
const REVEAL_FADE_MS = 200;
const REVEAL_EASE = "cubic-bezier(0.77, 0, 0.175, 1)";

// mount: .share-card 하나가 들어 있는 컨테이너. onRevealed: 카드가 다 뒤집힌 뒤 한 번 호출.
function sealCard(mount, testName, onRevealed) {
  const card = mount.querySelector(".share-card");
  const scene = document.createElement("div");
  scene.className = "reveal";
  const inner = document.createElement("div");
  inner.className = "reveal-inner";
  inner.append(card, buildCardBack(testName));
  scene.append(inner);
  mount.replaceChildren(scene);

  // 뒤집기 전에는 화면낭독기·키보드로도 결과가 먼저 드러나지 않게 한다.
  card.inert = true;
  const back = inner.querySelector(".reveal-back");
  back.addEventListener("click", async () => {
    back.disabled = true;
    await playReveal(inner, back);
    card.inert = false;
    mount.replaceChildren(card);
    onRevealed();
    const title = card.querySelector(".sc-name");
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }, { once: true });
}

function buildCardBack(testName) {
  const back = document.createElement("button");
  back.type = "button";
  back.className = "reveal-back";
  const logo = document.createElement("img");
  logo.src = "assets/logo-mark.svg";
  logo.alt = "";
  logo.width = 72;
  logo.height = 72;
  const name = document.createElement("span");
  name.className = "reveal-name";
  name.textContent = testName;
  const title = document.createElement("strong");
  title.className = "reveal-title";
  title.textContent = "내 유형을 찾았어요";
  const hint = document.createElement("span");
  hint.className = "reveal-hint";
  hint.textContent = "카드를 눌러 확인하기";
  back.append(logo, name, title, hint);
  return back;
}

// '동작 줄이기'를 켠 사람에게는 회전 대신 뒷면이 옅어지며 결과가 드러난다.
function playReveal(inner, back) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return back.animate([{ opacity: 1 }, { opacity: 0 }], { duration: REVEAL_FADE_MS, easing: "ease", fill: "forwards" }).finished;
  }
  return inner.animate(
    [{ transform: "rotateY(180deg)" }, { transform: "rotateY(360deg)" }],
    { duration: REVEAL_FLIP_MS, easing: REVEAL_EASE, fill: "forwards" }
  ).finished;
}
