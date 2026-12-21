function modal(s) {
  box.innerHTML =
    "<div class=row><em>DK FIT</em>" +
    btn("닫기", "box.close()") +
    "</div><br>" +
    s;
  if (!box.open) box.showModal();
}
function enable() {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
  } catch {}
}
function beep(event = "ready") {
  if (!sound) return;
  enable();
  if (!audio) return;
  let notes = {
    start: [480, 640],
    done: [700],
    tick: [760],
    ready: [660, 990],
    all: [523, 659, 784, 1046],
    undo: [480, 360],
    nav: [510],
    warn: [560, 420],
  }[event] || [660];
  const length =
    event === "tick"
      ? 0.105
      : event === "nav"
        ? 0.065
        : event === "all"
          ? 0.29
          : 0.18;
  const loud =
    (S.fxLevel ?? 0.7) *
    (event === "nav" ? 0.055 : event === "tick" ? 0.19 : 0.22);
  for (let [n, hz] of notes.entries()) {
    const t = audio.currentTime + n * (event === "all" ? 0.135 : 0.11);
    for (let mult of [1, 2]) {
      let o = audio.createOscillator(),
        g = audio.createGain();
      o.frequency.value = hz * mult;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(loud / (mult === 1 ? 1 : 8), t + 0.009);
      g.gain.exponentialRampToValueAtTime(0.0001, t + length);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + length + 0.03);
    }
  }
}
const app = document.querySelector("#app"),
  box = document.querySelector("#box"),
  days = "월화수목금토일";
let today = localDate(),
  d = new Date().getDay() || 7,
  i = 0,
  extra = false,
  tab = 0,
  audio,
  sound,
  lock,
  session,
  focusDate = today,
  msg = "",
  period = 7;
const paths = {
  back: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  check: "M4 12l5 5L20 6",
  undo: "M8 4L3 9l5 5M4 9h10a6 6 0 010 12h-3",
  play: "M6 4v16l14-8Z",
  pause: "M8 5v14M16 5v14",
  menu: "M4 6h16M4 12h16M4 18h16",
  gear: "M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 104 0 2 2 0 10-4 0M13 17a2 2 0 104 0 2 2 0 10-4 0",
  info: "M22 12a10 10 0 11-20 0 10 10 0 1120 0M12 11v5M12 7v.2",
};
const icon = (k) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    paths[k] +
    '"/></svg>',
  btn = (t, f, c = "", label = "") =>
    "<button " +
    (label ? 'aria-label="' + label + '" ' : "") +
    'class="' +
    c +
    '" onclick="' +
    esc(f) +
    '">' +
    t +
    "</button>",
  fmt = (n) =>
    [Math.floor(n / 60), n % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":"),
  list = () => D[d]?.list || [],
  key = (j = i) => d + "-" + list()[j].id,
  val = (j = i) => S.prefs[key(j)],
  rows = (j = i) => S.logs.filter((l) => l.date === today && l.slot === key(j)),
  count = (j) => rows(j).length,
  restDay = () => d === 7 || (d === 6 && !extra);
const now = () => Date.now(),
  elapsed = () => session.ms + (session.start ? now() - session.start : 0);
async function awake() {
  try {
    if (session.start && !document.hidden && (!lock || lock.released))
      lock = await navigator.wakeLock.request("screen");
  } catch {}
}
function toggle() {
  beep(session.start ? "undo" : "start");
  enable();
  if (session.start) {
    session.ms = elapsed();
    session.start = 0;
    lock?.release();
  } else {
    session.start = now();
    awake();
  }
  save();
  render();
  say(
    session.start && !restDay()
      ? list()[i].name + " 시작합니다. " + list()[i].cue
      : "운동을 잠시 멈춥니다.",
  );
}
function menu() {
  let html =
    "<div class=days>" +
    [...days]
      .map((t, j) => btn(t, "day(" + (j + 1) + ")", d === j + 1 ? "sel" : ""))
      .join("") +
    "</div>";
  if (restDay()) return "<h2>주말 휴식</h2>" + html;
  let sum = list().reduce((a, w, j) => a + val(j).set, 0),
    n = list().reduce((a, w, j) => a + count(j), 0);
  return (
    "<div class=row><h2>" +
    days[d - 1] +
    "요일 루틴</h2><em>" +
    n +
    " / " +
    sum +
    ' 세트</em></div><progress value="' +
    n +
    '" max="' +
    sum +
    '"></progress>' +
    html +
    list()
      .map((w, j) =>
        btn(
          "<b>" +
            (count(j) >= val(j).set
              ? icon("check")
              : String(j + 1).padStart(2, "0")) +
            "</b><span>" +
            w.name +
            "<small>" +
            count(j) +
            " / " +
            val(j).set +
            "세트　·　" +
            val(j).rep +
            (w.id === "plank" ? "초" : "회") +
            "　·　" +
            val(j).rest +
            "초</small></span>",
          "go(" + j + ")",
          "item " + (i === j ? "active" : ""),
        ),
      )
      .join("")
  );
}
function day(x) {
  if (session.end && (d !== x || d === 6)) {
    alert("휴식을 끝낸 후 요일을 변경하세요.");
    return;
  }
  d = x;
  extra = false;
  go(0);
}
function go(j) {
  session.actual = null;
  box.close();
  i = j;
  tab = 0;
  msg = "";
  Object.assign(session, { d, i, extra });
  if (!restDay() && !session.end) say(list()[i].name + ". " + list()[i].cue);
  save();
  render();
}
function next() {
  for (let k = 1; k <= list().length; k++) {
    let j = (i + k) % list().length;
    if (count(j) < val(j).set) return j;
  }
  return -1;
}
function adjust(k, n) {
  let v = val();
  v[k] = Math.min(999, Math.max(k === "rep" ? 1 : 0, v[k] + n));
  v.at = Math.max(now(), (Number(v.at) || 0) + 1);
  save();
  render();
}
function counter(k, t, n) {
  return (
    "<div class=counter>" +
    btn("−", "adjust(\x27" + k + "\x27,-" + n + ")", "", t + " 감소") +
    btn(
      "<small>" + t + "</small><b>" + (val()[k] || "–") + "</b>",
      "targets()",
      "num",
    ) +
    btn("+", "adjust(\x27" + k + "\x27," + n + ")", "", t + " 증가") +
    "</div>"
  );
}
function weighted(w) {
  return (w.id || w.exercise || "").startsWith("db_");
}
function gearName(w) {
  if (weighted(w)) return "덤벨";
  if (w.id === "plank") return "버티기";
  if (/밴드/.test(w.name)) return "밴드";
  return gear16(w);
}
function kgLabel(w) {
  return [
    "db_goblet_sqt",
    "db_oh_triceps_ext",
    "db_one_press",
    "db_side_bend",
  ].includes(w.id)
    ? "덤벨 1개 kg"
    : "사용 중량 합계 kg";
}
function lastSummary() {
  const idx = next(),
    w = list()[idx];
  if (!w)
    return (
      '<div class="coming"><em>오늘 루틴 완료</em>' +
      btn("결과 확인", "view(1)") +
      "</div>"
    );
  return (
    '<div class="coming"><div><small>다음 운동</small><b>' +
    w.name +
    "</b></div><span>" +
    val(idx).set +
    "세트 × " +
    val(idx).rep +
    (w.id === "plank" ? "초" : "회") +
    "</span></div>"
  );
}
function logCsv() {
  const fields = [
    "날짜",
    "종목",
    "세트",
    "실제 횟수",
    "유지 시간(초)",
    "덤벨 총중량(kg)",
    "기존 입력 중량(미분류)",
    "목표 횟수 또는 초",
    "휴식(초)",
    "체감 강도",
    "저장시각",
    "세트 ID",
  ];
  const cell = (x) => {
    let t = String(x ?? "");
    return (
      '"' + (/^[=+@\-\t\r]/.test(t) ? "'" : "") + t.replaceAll('"', '""') + '"'
    );
  };
  const lines = [
    fields,
    ...S.logs.map((l) => [
      l.date,
      l.name,
      l.set,
      l.exercise === "plank" ? "" : l.repActual,
      l.exercise === "plank" ? l.repActual : "",
      weighted(l) ? l.kg || "" : "",
      !weighted(l) ? l.kg || "" : "",
      l.plannedRep,
      l.restUsed,
      l.effort,
      l.ts,
      l.uid,
    ]),
  ];
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      ["\ufeff" + lines.map((r) => r.map(cell).join(",")).join("\r\n")],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  a.download = "DKFit-" + today + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function targets() {
  let v = val();
  modal(
    "<h2>운동 목표</h2><p>" +
      list()[i].name +
      "</p><form id=goals>" +
      [
        ["set", "세트", Math.max(1, count()), 50],
        ["rep", "목표 " + (list()[i].id === "plank" ? "초" : "횟수"), 1, 999],
        ...(weighted(list()[i]) ? [["kg", kgLabel(list()[i]), 0, 999]] : []),
        ["rest", "휴식 초", 5, 900],
      ]
        .map(
          ([k, t, min, max]) =>
            '<label class="row dialogrow">' +
            t +
            '<input type=number required name="' +
            k +
            '" step="' +
            (k === "kg" ? 0.1 : 1) +
            '" min="' +
            min +
            '" max="' +
            max +
            '" value="' +
            v[k] +
            '"></label>',
        )
        .join("") +
      "<small>" +
      (weighted(list()[i])
        ? "실제로 든 덤벨의 무게를 입력하세요. 두 개면 합산합니다. "
        : gearName(list()[i]) + " 운동은 중량을 입력하지 않습니다. ") +
      "완료한 세트는 유지됩니다.</small><button class=primary>목표 저장</button></form>",
  );
  document.querySelector("#goals").onsubmit = (e) => {
    e.preventDefault();
    for (let [k, x] of new FormData(e.target)) v[k] = Number(x);
    v.at = Math.max(now(), (Number(v.at) || 0) + 1);
    session.plans ??= {};
    session.plans[key()] = { manual: true };
    session.actual = null;
    box.close();
    save();
    render();
  };
}
function suggest() {
  let v = val(),
    c = coach(list()[i], v);
  if (c.change) {
    Object.assign(v, c.change);
    v.at = Math.max(now(), (Number(v.at) || 0) + 1);
    save();
    render();
  }
}
function finish() {
  if (blocked || session.end || count() >= val().set || localDate() !== today)
    return;
  enable();
  if (
    last()?.effort === "통증" &&
    last().slot === key() &&
    !confirm("통증이 있으면 운동을 중단하세요. 이미 수행한 세트만 기록할까요?")
  )
    return;
  if (!session.start) {
    session.start = now();
    awake();
  }
  let v = val(),
    w = list()[i],
    no = count() + 1,
    uid = crypto.randomUUID();
  S.logs.push({
    uid,
    slot: key(),
    exercise: w.id,
    name: w.name,
    type: w.type || D[d].type,
    date: today,
    ts: new Date().toISOString(),
    set: no,
    kg: weighted(w) ? v.kg : 0,
    repActual: session.actual ?? v.rep,
    plannedRep: v.rep,
    plannedSetTotal: v.set,
    restPlanned: v.rest,
    effort: "보통",
    elapsed: Math.round(elapsed() / 1000),
  });
  session.actual = null;
  session.alertAt = 0;
  session.last = uid;
  session.origin = key();
  session.from = now();
  session.end = next() < 0 ? 0 : now() + v.rest * 1000;
  msg = "";
  if (!session.end) {
    session.ms = elapsed();
    session.start = 0;
    lock?.release();
    msg = "오늘 루틴 완료";
    beep("all");
  } else beep("done");
  let l = last();
  if (
    S.auto &&
    session.end &&
    l.repActual <= v.rep * 0.75 &&
    w.id !== "plank"
  ) {
    session.end += 15000;
    l.extraRest = 15;
  }
  save();
  render();
  say(
    session.end
      ? no +
          "세트 완료. " +
          (l.extraRest ? "휴식을 15초 늘렸어요. " : "") +
          (v.rest + (l.extraRest || 0)) +
          "초 쉬세요."
      : "오늘 훈련을 마쳤어요. 모두 " +
          S.logs.filter((x) => x.date === today).length +
          "세트입니다.",
  );
}
const last = () => S.logs.find((l) => l.uid === session.last);
function effort(j) {
  let l = last();
  if (!l) return;
  l.effort = ["여유", "보통", "힘듦", "통증"][j];
  l.edited = Math.max(now(), (Number(l.edited) || 0) + 1);
  if (j === 3) say("통증이 있으면 이 동작을 멈추세요.");
  if (j === 2 && session.end && S.auto && !l.extraRest) {
    l.extraRest = 15;
    session.end += 15000;
    say("휴식 시간을 15초 늘렸어요.");
  }
  save();
  render();
}
function rating() {
  let l = last();
  return l
    ? "<div class=tools><small>직전 세트</small>" +
        ["여유", "보통", "힘듦", "통증"]
          .map((s, j) =>
            btn(s, "effort(" + j + ")", l.effort === s ? "chip" : ""),
          )
          .join("") +
        "</div>" +
        (l.effort === "통증"
          ? "<p class=warn>이 동작은 멈추고 통증이 계속되면 전문가와 상담하세요.</p>"
          : "")
    : "";
}
function undo() {
  let l = last();
  if (!l || !confirm(l.name + " " + l.set + "세트를 취소할까요?")) return;
  beep("undo");
  stopSpeech();
  S.deleted[l.uid] = now();
  S.logs = S.logs.filter((x) => x.uid !== l.uid);
  session.last = null;
  session.end = 0;
  session.actual = null;
  d = +l.slot.split("-")[0];
  extra = d === 6;
  go(
    Math.max(
      0,
      list().findIndex((x) => x.id === l.exercise),
    ),
  );
}
function resume(auto) {
  let l = last();
  if (l) {
    l.restUsed = Math.round((now() - session.from) / 1000);
    l.edited = Math.max(now(), (Number(l.edited) || 0) + 1);
  }
  session.end = 0;
  session.alertAt = 0;
  if (!auto) beep("ready");
  if (auto) {
    beep();
    navigator.vibrate?.([120, 100, 120]);
  }
  if (key() === session.origin && count() >= val().set && next() >= 0)
    i = next();
  session.i = i;
  session.actual = null;
  msg = auto ? "휴식 끝" : "휴식 종료";
  save();
  render();
  if (l?.effort === "통증") say("통증이 있으면 쉬어 가세요.");
  else
    say(
      "휴식 끝. " +
        list()[i].name +
        " " +
        (count() + 1) +
        "세트, " +
        val().rep +
        (list()[i].id === "plank" ? "초" : "회") +
        "입니다.",
    );
}
function shift(sec) {
  beep("nav");
  session.end += sec * 1000;
  save();
  tick();
}
function detail() {
  let w = list()[i];
  modal(
    "<h2>" +
      w.name +
      "</h2><div class=detail16>" +
      demo16(w) +
      "</div><p>" +
      w.breath +
      '</p><br><small style="white-space:pre-line">' +
      w.tip +
      "\n" +
      (w.guide || "") +
      "</small>" +
      source16(w),
  );
}
function actual(n) {
  session.actual = Math.max(
    1,
    Math.min(999, (session.actual ?? val().rep) + n),
  );
  save();
  render();
}
function workout() {
  if (restDay())
    return (
      "<section><em>REST DAY</em><h1>오늘은 쉬는 날</h1><p>주말은 주간 목표에서 제외합니다.</p><div class=tools>" +
      btn("월요일 루틴 보기", "day(1)") +
      (d === 6 ? btn("기존 토요일 루틴", "extra=true;go(0)") : "") +
      "</div></section>"
    );
  let w = list()[i],
    v = val(),
    n = count(),
    a = next(),
    c = coach(w, v),
    unit = w.id === "plank" ? "초" : "회",
    actualRep = session.actual ?? v.rep;
  let target = n < v.set ? i : a;
  let hero =
    "<div class=hero>" +
    btn(demo16(w), "detail()", "picture") +
    "<div><em>" +
    gearName(w) +
    "　 ·　" +
    (i + 1) +
    " / " +
    list().length +
    "</em><h1>" +
    w.name +
    "</h1><p>" +
    w.cue +
    "</p>" +
    (session.end
      ? ""
      : "<div class=hero16>" +
        btn("운동 교체", "quick16()", "swap16") +
        btn(icon("info") + " 자세", "detail()", "plain", "자세와 호흡") +
        "</div>") +
    "</div></div>";
  let steps =
    "<div class=steps>" +
    Array.from(
      { length: v.set },
      (_, j) =>
        '<div class="' +
        (j < n ? "done" : j === n ? "live" : "") +
        '">' +
        (j < n ? "✓ " + (rows()[j].repActual ?? "–") + unit : j + 1 + "세트") +
        "</div>",
    ).join("") +
    "</div>";
  let rest =
    "<div class=rest>휴식 중　·　" +
    (target >= 0
      ? list()[target].name + " " + (count(target) + 1) + "세트"
      : "") +
    "<b id=remain></b><div class=row>" +
    btn("−15초", "shift(-15)") +
    btn("+15초", "shift(15)") +
    btn("바로 시작", "resume(false)") +
    "</div></div>" +
    rating();
  let work =
    "<div class=row><small>" +
    "목표 " +
    v.rep +
    unit +
    "　·　휴식 " +
    v.rest +
    "초</small>" +
    btn(icon("gear") + " " + v.set + "세트", "targets()", "plain") +
    '</div><div class="row ' +
    (weighted(w) ? "weights" : "solo") +
    '">' +
    (weighted(w) ? counter("kg", kgLabel(w), 0.5) : "") +
    "<div class=counter>" +
    btn("−", "actual(-1)", "", "실제 수치 감소") +
    btn(
      "<small>실제 " +
        (unit === "초" ? "시간" : "횟수") +
        "</small><b>" +
        actualRep +
        "</b>",
      "editActual()",
      "num",
    ) +
    btn("+", "actual(1)", "", "실제 수치 증가") +
    "</div></div>" +
    btn(
      n < v.set
        ? icon("check") + (n + 1) + "세트 완료　·　" + actualRep + unit
        : a >= 0
          ? "다음 미완료 운동"
          : "훈련 결과 확인",
      n < v.set ? "finish()" : a >= 0 ? "go(" + a + ")" : "view(1)",
      "primary",
    );
  return (
    "<section>" +
    hero +
    steps +
    (session.end ? rest : work) +
    '<div class="row foot">' +
    btn(
      icon("back") + " 이전",
      "go(" + ((i + list().length - 1) % list().length) + ")",
    ) +
    (last()
      ? btn(icon("undo") + " 직전 취소", "undo()")
      : btn("목표 설정", "targets()")) +
    btn("다음 " + icon("next"), "go(" + ((i + 1) % list().length) + ")") +
    "</div>" +
    panel(w, v, c, n) +
    (!session.end
      ? "" + (last() && (last().effort === "통증" || a < 0) ? rating() : "")
      : "") +
    "</section>"
  );
}
function view(n) {
  tab = n;
  render();
}
const volume = (ls) =>
  Math.round(
    ls.reduce(
      (s, l) => s + (!weighted(l) ? 0 : l.kg * (Number(l.repActual) || 0)),
      0,
    ) * 10,
  ) / 10;
function stats() {
  let since = (n) => {
      let t = new Date();
      t.setDate(t.getDate() - n);
      return localDate(t);
    },
    group = (n) =>
      S.logs.filter(
        (l) =>
          l.date >= since((n + 1) * period - 1) && l.date <= since(n * period),
      ),
    bars = [3, 2, 1, 0].map((n) => group(n).length),
    ls = group(0),
    diff = ls.length - bars[2];
  let names = [...new Set(ls.map((l) => l.name))];
  return (
    "<section><h2>훈련 분석</h2><div class=tools>" +
    [7, 28, 90]
      .map((n) =>
        btn(n + "일", "period=" + n + ";render()", period === n ? "chip" : ""),
      )
      .join("") +
    "</div><small>" +
    since(period - 1) +
    " ~ " +
    today +
    "</small><h1>" +
    new Set(ls.map((l) => l.date)).size +
    "일　" +
    ls.length +
    "세트</h1><p>직전 " +
    period +
    "일 대비 " +
    (diff > 0 ? "+" : "") +
    diff +
    "세트</p>" +
    (volume(ls)
      ? "<small>덤벨 볼륨 " +
        volume(ls).toLocaleString() +
        " kg · 중량 × 횟수</small>"
      : "") +
    "<div class=chart>" +
    bars
      .map(
        (n, j) =>
          "<div>" +
          n +
          '<i style="height:' +
          Math.max(2, (n * 100) / Math.max(1, ...bars)) +
          'px"></i><small>' +
          (j === 3 ? "최근" : period * (3 - j) + "일 전") +
          "</small></div>",
      )
      .join("") +
    "</div>" +
    names
      .map((name) => {
        let a = ls.filter((l) => l.name === name);
        return (
          "<div class=log>" +
          esc(name) +
          "<small>" +
          a.length +
          "세트　·　" +
          a.reduce((s, l) => s + (+l.repActual || 0), 0) +
          (a[0].exercise === "plank" ? "초" : "회") +
          (weighted(a[0]) && a.some((l) => l.kg)
            ? "　·　최고 " + Math.max(...a.map((l) => l.kg)) + " kg"
            : "") +
          "</small></div>"
        );
      })
      .join("") +
    "</section>"
  );
}
function attempt(fn) {
  Promise.resolve()
    .then(fn)
    .catch((e) => alert(e.message));
}
async function fromDB(k) {
  let data = await read(k);
  if (!data) throw Error("저장된 백업 없음");
  await restore(data, true);
}
function settings() {
  modal(
    "<h2>알림과 기록</h2>" +
      remotePanel() +
      voicePanel() +
      "<p>이 기기 · " +
      S.logs.length +
      "세트</p><small>기록은 이 브라우저에 저장됩니다. 다른 기기는 같은 GitHub 계정으로 연결하세요.</small><div class=tools>" +
      btn("엑셀용 CSV", "logCsv()") +
      btn("JSON 내보내기", "download(S)", "chip") +
      btn("JSON 병합", 'document.querySelector("#importer").click()') +
      '</div><input hidden type=file id=importer accept=".json,application/json"><div class=tools>' +
      btn(
        "업데이트 전 원본",
        'attempt(async()=>{let x=await read("v14original");if(x)download(x,"DKFit-v14")})',
      ) +
      btn("직전 사용일 복원", 'attempt(()=>fromDB("daily"))') +
      btn("이전 상태 복원", 'attempt(()=>fromDB("previous"))') +
      btn(
        "최초 기록 내려받기",
        'attempt(async()=>download(await read("original"),"DKFit-original"))',
      ) +
      btn(
        "동기화 전 백업",
        'attempt(async()=>{let x=await read("beforeSync");if(x)download(x);else alert("아직 동기화 내역이 없습니다.")})',
      ) +
      btn(
        "13 버전 백업",
        'attempt(async()=>{let x=await read("v13");if(x)download(x);else alert("이 기기에는 13 버전 기록이 없습니다.")})',
      ) +
      "</div><p class=note>DK FIT 16</p>",
  );
  fillVoices();
  document.querySelector("#importer").onchange = (e) => {
    let f = e.target.files[0];
    if (f) attempt(async () => restore(JSON.parse(await f.text())));
  };
}
function render() {
  planCoach();
  app.innerHTML =
    "<header><strong>DK <em>FIT</em></strong><nav>" +
    ["훈련", "기록", "분석"]
      .map((t, n) => btn(t, "view(" + n + ")", tab === n ? "active" : ""))
      .join("") +
    "</nav><div class=row>" +
    btn(
      icon(session.start ? "pause" : "play") + "<span id=clock></span>",
      "toggle()",
      "clock",
      "운동 시간 시작 또는 정지",
    ) +
    btn(icon("gear"), "settings()", "plain syncBadge", "설정") +
    '</div></header><div class="mob row">' +
    btn(icon("menu") + " " + days[d - 1] + "요일", "modal(menu())") +
    btn("월별 루틴", "editor()", "plain") +
    "</div><main><aside>" +
    menu() +
    (!restDay() ? lastSummary() : "") +
    btn("월별 루틴 편집", "editor()", "organize") +
    "</aside>" +
    (tab === 1 ? sessionHistory() : tab === 2 ? stats() : workout()) +
    "</main>";
  showSync(syncText);
  if (tab && session.end)
    app
      .querySelector("main section")
      .insertAdjacentHTML(
        "afterbegin",
        btn("휴식 <span id=remain></span>", "view(0)", "chip"),
      );
  tick();
}
function tick() {
  if (today !== localDate()) {
    location.reload();
    return;
  }
  let clock = document.querySelector("#clock");
  if (clock) clock.textContent = fmt(Math.max(0, Math.floor(elapsed() / 1000)));
  if (session.end) {
    let t = Math.ceil((session.end - now()) / 1000),
      el = document.querySelector("#remain");
    if (t <= 0) {
      resume(true);
      return;
    }
    if (el) {
      el.textContent = fmt(t);
      el.parentElement.classList.toggle("urgent", t <= 10);
    }
    if (t === 10 && session.warn !== session.end) {
      session.warn = session.end;
      if (!S.voice) beep("warn");
      say("10초 남았어요.");
    }
    if (t <= 3 && session.alertAt !== t) {
      session.alertAt = t;
      beep("tick");
    }
  }
}
async function boot() {
  await initDB();
  if (S.version !== 14) {
    const old = structuredClone(S);
    S.version = 14;
    S.plans = {};
    S.auto = true;
    for (let [k, v] of Object.entries(S.prefs)) v.at = S.updated || 1;
    await save(old, "v13", true);
  }
  S.plans ??= {};
  applyPlan();
  if (!S.upgrade15) {
    let copy = structuredClone(S);
    S.upgrade15 = true;
    await save(copy, "v14original", true);
  }
  sound = S.sound;
  if (S.session.date !== today)
    S.session = { date: today, d, i: 0, ms: 0, start: 0, end: 0 };
  session = S.session;
  d = session.d;
  i = session.i;
  extra = session.extra;
  i = Math.min(i, Math.max(0, list().length - 1));
  render();
  startSync();
  setInterval(tick, 250);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      tick();
      awake();
    }
  });
  if ("serviceWorker" in navigator)
    navigator.serviceWorker.register("./fit-worker.js").catch(() => {});
}
boot().catch((e) => {
  app.innerHTML =
    "<h2>기록을 열 수 없습니다</h2><p>기존 저장값은 그대로 두었습니다. " +
    esc(e.message) +
    "</p>" +
    btn(
      "기존 데이터 내려받기",
      'download(Object.fromEntries(legacyKeys.map(k=>["dk_os_v121_"+k,localStorage["dk_os_v121_"+k]??null])))',
    );
});
function calendar() {
  let date = new Date(focusDate + "T12:00:00"),
    year = date.getFullYear(),
    month = date.getMonth(),
    len = new Date(year, month + 1, 0).getDate(),
    first = (new Date(year, month, 1).getDay() + 6) % 7;
  const marks = new Set(S.logs.map((l) => l.date));
  return (
    "<div class=row>" +
    btn(icon("back"), "monthBy(-1)", "", "이전 달") +
    "<b>" +
    year +
    "년 " +
    (month + 1) +
    "월</b>" +
    btn(icon("next"), "monthBy(1)", "", "다음 달") +
    "</div><div class=calendar>" +
    [...days].map((t) => "<small>" + t + "</small>").join("") +
    "<span></span>".repeat(first) +
    Array.from({ length: len }, (_, n) => {
      let key = localDate(new Date(year, month, n + 1));
      return btn(
        n + 1,
        "focusDate='" + key + "';render()",
        key === focusDate ? "chip chosen" : marks.has(key) ? "chip" : "plain",
      );
    }).join("") +
    "</div>"
  );
}
function monthBy(n) {
  let t = new Date(focusDate + "T12:00:00");
  t.setDate(1);
  t.setMonth(t.getMonth() + n);
  focusDate = localDate(t);
  render();
  if (box.open) {
    modal(calendar());
    bindCal();
  }
}
function fixLog(n) {
  let l = S.logs[n];
  modal(
    "<h2>" +
      esc(l.name) +
      " · " +
      esc(l.set) +
      "세트</h2><p>" +
      l.date +
      '</p><form id=fix><label class="row dialogrow">실제 ' +
      (l.exercise === "plank" ? "초" : "횟수") +
      '<input required name=rep type=number min=1 max=999 value="' +
      esc(l.repActual) +
      '"></label>' +
      (weighted(l)
        ? '<label class="row dialogrow">덤벨 합계 kg<input required name=kg type=number step=0.1 min=0 max=999 value="' +
          l.kg +
          '"></label>'
        : "") +
      "<button class=primary>기록 수정</button></form>",
  );
  document.querySelector("#fix").onsubmit = (e) => {
    e.preventDefault();
    const old = structuredClone(S),
      data = new FormData(e.target);
    l.repActual = +data.get("rep");
    if (data.has("kg")) l.kg = +data.get("kg");
    l.edited = Math.max(now(), (Number(l.edited) || 0) + 1);
    save(old);
    box.close();
    render();
  };
}

function editActual() {
  const value = session.actual ?? val().rep;
  modal(
    "<h2>이번 세트 " +
      (list()[i].id === "plank" ? "시간(초)" : "횟수") +
      '</h2><form id=justNow><input aria-label="이번 세트 실제 수치" style="width:100%;font-size:32px;text-align:center" type=number inputmode=numeric min=1 max=999 required value="' +
      value +
      '"><p>다음 세트 목표는 바뀌지 않아요.</p><button class=primary>확인</button></form>',
  );
  let form = box.querySelector("#justNow"),
    input = form.querySelector("input");
  input.focus();
  input.select();
  form.onsubmit = (e) => {
    e.preventDefault();
    session.actual = Number(input.value);
    save();
    box.close();
    render();
  };
}
