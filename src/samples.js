export function demo(d, idx, ar) {
  const t = (en, arab) => (ar ? arab : en);
  d.innerHTML =
    "<span class=tag>" + t("INTERACTIVE SAMPLE", "نموذج تفاعلي") + "</span>";
  if (idx === 0) {
    d.innerHTML +=
      '<div class=mini><span></span><span></span><span></span></div><input type=range min=38 max=100 value=100 aria-label="Width"><small>' +
      t("Drag to resize the layout", "حرّك المؤشر لتغيير العرض") +
      "</small>";
    d.querySelector("input").oninput = (e) =>
      (d.querySelector(".mini").style.width = e.target.value + "%");
  }
  if (idx === 1) {
    d.innerHTML +=
      "<h3>" +
      t("Pick a time", "اختار ميعاد") +
      '</h3><div class=row style="gap:6px" dir=ltr>' +
      ["10:30", "12:00", "14:30"]
        .map((x) => "<button class=btn>" + x + "</button>")
        .join("") +
      "</div><small></small>";
    d.querySelectorAll("button").forEach(
      (b) =>
        (b.onclick = () => {
          d.querySelectorAll("button").forEach((x) =>
            x.classList.toggle("main", x === b),
          );
          d.querySelector("small").innerText =
            t("Sample booking · ", "حجز تجريبي · ") + b.innerText;
        }),
    );
  }
  if (idx === 2) {
    d.innerHTML +=
      "<h3></h3><div class=bars>" +
      "<i></i>".repeat(7) +
      "</div><button class=btn></button>";
    let mo = true;
    (d.querySelector("button").onclick = () => {
      mo = !mo;
      let v = mo ? [38, 62, 22, 83, 57, 90, 66] : [10, 4, 12, 8, 5, 10, 14];
      d.querySelectorAll(".bars i").forEach(
        (b, i) => (b.style.height = (v[i] / Math.max(...v)) * 100 + "%"),
      );
      d.querySelector("h3").innerText =
        v.reduce((a, b) => a + b) +
        t(" requests", " طلب") +
        (mo ? t(" this month", " الشهر ده") : t(" this week", " الأسبوع ده"));
      d.querySelector("button").innerText = mo
        ? t("Show week", "عرض الأسبوع")
        : t("Show month", "عرض الشهر");
    })();
  }
  if (idx === 3) {
    let n = 4;
    d.innerHTML +=
      "<strong>A042</strong><h3></h3><button class=btn>" +
      t("Simulate update", "تجربة تحديث") +
      " ↗</button>";
    (d.querySelector("button").onclick = () => {
      n = (n + 3) % 4;
      d.querySelector("h3").innerText = n
        ? t("People ahead · ", "قبلك · ") + n
        : t("Your turn", "دورك دلوقتي");
    })();
  }
  if (idx === 4 || idx === 6) {
    let state = false;
    d.innerHTML +=
      '<div class=row style="width:100%"></div><button class=btn></button>';
    const r = d.querySelector(".row"),
      b = d.querySelector("button");
    (b.onclick = () => {
      state = !state;
      if (idx === 4) {
        r.dir = state ? "ltr" : "rtl";
        r.innerHTML = state
          ? "<span>Review booking</span><b>Next →</b>"
          : "<span>مراجعة الحجز</span><b>التالي ←</b>";
        b.textContent = state ? "العربية" : "English";
      } else {
        r.textContent = state
          ? t("Student · Track my request", "طالب · متابعة طلبي")
          : t("Teacher · Review requests", "مدرّس · مراجعة الطلبات");
        b.textContent = t("Switch role", "تبديل الدور");
      }
    })();
  }
  if (idx === 5) {
    d.innerHTML +=
      "<output></output><button class=btn>" +
      t("Retry", "إعادة المحاولة") +
      "</button>";
    let b = d.querySelector("button"),
      r = d.querySelector("output");
    r.textContent = t("Connection lost", "انقطع الاتصال");
    b.onclick = () => {
      r.textContent = t("Loading…", "جار التحميل…");
      b.disabled = true;
      setTimeout(() => {
        r.textContent = t("3 courses loaded", "تم تحميل ٣ كورسات");
        b.disabled = false;
        b.textContent = t("Reload", "تحديث");
      }, 600);
    };
  }
  if (idx === 7) {
    d.innerHTML +=
      '<input type=text placeholder="' +
      t("Search subjects", "ابحث عن مادة") +
      '"><output></output>';
    let el = d.querySelector("input");
    (el.oninput = () =>
      (d.querySelector("output").textContent =
        t(
          ["Chemistry", "Maths", "English"],
          ["الكيمياء", "الرياضيات", "الإنجليزية"],
        )
          .filter((s) =>
            s.toLowerCase().includes(el.value.trim().toLowerCase()),
          )
          .join(" · ") || t("No results", "لا توجد نتائج")))();
  }
}
