export async function playIntro(doc: Document) {
  const root = doc.documentElement;
  const logo = doc.querySelector<HTMLElement>(".site-head .logo");
  if (
    !logo ||
    !root.classList.contains("opening") ||
    scrollY ||
    location.hash ||
    location.pathname !== "/"
  ) {
    root.classList.remove("opening");
    return;
  }
  const stage = doc.createElement("div");
  stage.className = "brand-intro";
  stage.dir = "ltr";
  stage.setAttribute("aria-hidden", "true");
  const word = doc.createElement("div");
  stage.append(word);
  const letters = ["O", "sama\u00a0", "S", "ameh", "."].map((text) => {
    const span = doc.createElement("span");
    span.textContent = text;
    word.append(span);
    return span;
  });
  const [o, first, s, last, dot] = letters;
  const controller = new AbortController();
  const animations: Animation[] = [];
  function finish() {
    controller.abort();
    animations.forEach((animation) => animation.cancel());
    stage.remove();
    root.classList.remove("opening");
  }
  for (const event of [
    "pointerdown",
    "keydown",
    "wheel",
    "touchstart",
    "resize",
    "pagehide",
    "hashchange",
  ]) {
    window.addEventListener(event, finish, {
      signal: controller.signal,
      passive: true,
    });
  }
  try {
    await Promise.race([
      doc.fonts.load("800 64px Manrope"),
      new Promise((resolve) => setTimeout(resolve, 160)),
    ]);
    if (controller.signal.aborted || !root.classList.contains("opening"))
      return;
    doc.body.append(stage);
    const ease = "cubic-bezier(.65,0,.2,1)";
    function animate(
      el: Element,
      frames: Keyframe[],
      duration: number,
      delay = 0,
    ) {
      const animation = el.animate(
        frames.map((frame) => ({ ...frame, easing: ease })),
        {
          duration,
          delay,
          fill: "both",
        },
      );
      animations.push(animation);
      return animation;
    }
    const widths = letters.map((el) => el.getBoundingClientRect().width);
    const shift = (widths[0] + widths[2]) / 2;
    animate(
      dot,
      [
        { transform: `translate(${-shift}px,-.3em) scale(0)` },
        { transform: `translate(${-shift}px,-.3em) scale(1.2)`, offset: 0.38 },
        { transform: "translate(0,0) scale(1)" },
      ],
      700,
    );
    for (const [i, el] of [o, s].entries()) {
      animate(
        el,
        [
          { opacity: 0, transform: "translateY(.32em)" },
          { opacity: 1, transform: "none" },
        ],
        440,
        195 + i * 90,
      );
    }
    for (const el of [first, last]) {
      const expanded = {
        width: widths[letters.indexOf(el)] + "px",
        opacity: 1,
      };
      const folded = { width: "0px", opacity: 0 };
      animate(
        el,
        [
          folded,
          { ...expanded, offset: 0.25 },
          { ...expanded, offset: 0.75 },
          folded,
        ],
        1580,
        730,
      );
    }
    animate(
      word,
      [
        { transform: "scale(1.38)" },
        { transform: "scale(1)", offset: 0.25 },
        { transform: "scale(1)", offset: 0.75 },
        { transform: "scale(1.38)" },
      ],
      1580,
      730,
    );
    await Promise.all(animations.map((animation) => animation.finished));
    const end = logo.getBoundingClientRect();
    const dx = end.left + end.width / 2 - root.clientWidth / 2;
    const dy = end.top + end.height / 2 - innerHeight / 2;
    const scale =
      parseFloat(getComputedStyle(logo).fontSize) /
      parseFloat(getComputedStyle(word).fontSize);
    animate(
      stage,
      [{ backgroundColor: "#070707" }, { backgroundColor: "transparent" }],
      690,
      55,
    );
    for (const el of doc.querySelectorAll(
      "#home .intro-copy,#home .portrait-stage",
    )) {
      animate(
        el,
        [
          { opacity: 0, translate: "0 16px" },
          { opacity: 1, translate: "0 0" },
        ],
        700,
        el.matches(".intro-copy") ? 110 : 55,
      );
    }
    const fly = animate(
      word,
      [
        { transform: "scale(1.38)" },
        { transform: `translate(${dx}px,${dy}px) scale(${scale})` },
      ],
      810,
    );
    await fly.finished;
    root.classList.remove("opening");
    await Promise.all(animations.map((animation) => animation.finished));
  } finally {
    finish();
  }
}
