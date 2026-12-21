const baseDays = structuredClone(D),
  catalog = new Map();
for (const day of Object.values(D))
  for (const w of day.list) if (!catalog.has(w.id)) catalog.set(w.id, w);
for (const [file, name, cue, type] of [
  ["AIR_SQT", "맨몸 스쿼트", "발바닥 전체로 바닥을 밀어요.", "leg"],
  ["LUNGE", "런지", "앞발에 중심을 두고 천천히 돌아와요.", "leg"],
  ["DIPS", "평행봉 딥스", "어깨가 불편하면 이 동작은 건너뛰세요.", "push"],
  [
    "CAPTAINS_CHAIR_LEG_RAISE",
    "치닝디핑 레그 레이즈",
    "반동 없이 천천히 다리를 내려요.",
    "core",
  ],
  [
    "INVT_ROW",
    "인버티드 로우",
    "고정된 낮은 바가 필요해요. 몸통을 일직선으로 유지해요.",
    "pull",
  ],
  [
    "BAND_ROW",
    "밴드 로우",
    "밴드 고정을 확인하고 팔꿈치를 뒤로 당겨요.",
    "pull",
  ],
  [
    "BENCH_DIPS",
    "벤치 딥스",
    "벤치가 필요해요. 어깨가 불편하면 건너뛰세요.",
    "push",
  ],
  [
    "DECLINE_PUSH_UP",
    "디클라인 푸쉬업",
    "발을 올릴 안정적인 받침이 필요해요.",
    "push",
  ],
  [
    "PIKE_PUSH_UP",
    "파이크 푸쉬업",
    "팔에 체중이 실려요. 무리하지 마세요.",
    "push",
  ],
  [
    "DB_BENCH_PRESS",
    "덤벨 벤치프레스",
    "벤치가 없다면 플로어 프레스를 선택하세요.",
    "push",
  ],
  ["DB_FLY", "덤벨 플라이", "벤치가 필요해요. 팔꿈치를 살짝 구부려요.", "push"],
])
  catalog.set(file.toLowerCase(), {
    id: file.toLowerCase(),
    name,
    gif: file + ".gif",
    cue,
    tip: cue,
    breath: "호흡을 멈추지 마세요.",
    type,
    set: 2,
    rep: 8,
    rest: 90,
  });
const credits16 = {
  265: [
    "wger",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  320: [
    "wger",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  487: [
    "cshep442",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    2,
  ],
  567: [
    "Everkinetic",
    "CC-BY-SA 3",
    "https://creativecommons.org/licenses/by-sa/3.0/deed.en",
    2,
  ],
  572: [
    "AlucardEvil40",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  622: [
    "clafal",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  978: [
    "wger",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  979: [
    "wger",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  990: [
    "wger",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  999: [
    "philip",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  1572: [
    "Settebello",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  1640: [
    "AlucardEvil40",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  1650: [
    "AlucardEvil40",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  1651: [
    "AlucardEvil40",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  1653: [
    "AlucardEvil40",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  1965: [
    "wger",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  1968: [
    "wger",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  2674: [
    "wger",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  2675: [
    "wger",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
  2681: [
    "wger",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    2,
  ],
  1567: [
    "Mariano_O",
    "CC-BY-SA 4",
    "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
    1,
  ],
};
for (const [num, id, name, area, cue, rep = 8] of [
  [
    265,
    "glute_bridge",
    "글루트 브리지",
    "하체",
    "발로 바닥을 누르며 엉덩이를 올려요. 허리를 꺾지 않아요.",
    10,
  ],
  [
    320,
    "jumping_jack",
    "점핑 잭",
    "전신",
    "팔과 발을 벌렸다 모으면 1회예요. 가볍게 착지하세요.",
    12,
  ],
  [
    487,
    "db_rear_fly",
    "덤벨 리버스 플라이",
    "어깨",
    "벤치에 몸을 지지하고 팔꿈치를 양옆으로 벌려요.",
  ],
  [
    567,
    "db_shoulder_press",
    "덤벨 숄더 프레스",
    "어깨",
    "등받이에 등을 대고 손목과 팔꿈치를 나란히 맞춰요.",
  ],
  [
    572,
    "db_shrug",
    "덤벨 슈러그",
    "등",
    "어깨를 귀 쪽으로 올렸다가 천천히 내려요.",
    10,
  ],
  [
    622,
    "db_calf_step",
    "덤벨 카프 레이즈",
    "하체",
    "안정적인 발판에서 뒤꿈치를 천천히 올렸다 내려요.",
    10,
  ],
  [
    978,
    "hanging_knee",
    "행잉 니 레이즈",
    "코어",
    "철봉에 매달려 몸이 흔들리지 않게 무릎을 당겨요.",
    6,
  ],
  [
    979,
    "hanging_leg",
    "행잉 레그 레이즈",
    "코어",
    "철봉에 매달려 반동 없이 다리를 들고 천천히 내려요.",
    5,
  ],
  [
    990,
    "kickback",
    "덩키 킥",
    "하체",
    "골반을 정면에 두고 한쪽 발을 위로 밀어요. 좌우 합산이에요.",
    12,
  ],
  [
    999,
    "reverse_lunge",
    "리버스 런지",
    "하체",
    "한 발씩 뒤로 딛고 앞발로 밀어 일어나요. 좌우 합산이에요.",
    10,
  ],
  [
    1572,
    "bird_dog",
    "버드 독",
    "코어",
    "반대쪽 팔과 다리를 길게 뻗어요. 좌우 합산이에요.",
    10,
  ],
  [
    1640,
    "db_front_squat",
    "덤벨 프런트 스쿼트",
    "하체",
    "덤벨을 어깨 앞에 두고 발바닥 전체로 일어나요.",
  ],
  [
    1650,
    "db_side_bend",
    "덤벨 사이드 벤드",
    "코어",
    "덤벨 한 개를 들고 몸을 옆으로 기울였다 돌아와요. 좌우 합산이에요.",
    10,
  ],
  [
    1651,
    "db_reverse_lunge",
    "덤벨 리버스 런지",
    "하체",
    "덤벨을 몸 옆에 두고 뒤로 한 발씩 디뎌요. 좌우 합산이에요.",
  ],
  [
    1653,
    "db_side_squat",
    "덤벨 사이드 스쿼트",
    "하체",
    "엉덩이를 뒤로 빼며 한쪽으로 중심을 옮겨요. 좌우 합산이에요.",
  ],
  [
    1965,
    "march",
    "제자리 무릎 올리기",
    "전신",
    "몸을 세우고 무릎을 번갈아 들어요. 좌우 합산이에요.",
    20,
  ],
  [
    1968,
    "db_one_press",
    "원암 덤벨 숄더 프레스",
    "어깨",
    "몸이 옆으로 기울지 않게 덤벨 하나를 밀어요. 좌우 합산이에요.",
    10,
  ],
  [
    2674,
    "chair_knee",
    "치닝디핑 니 레이즈",
    "코어",
    "팔꿈치 패드에 기대고 무릎을 가슴 쪽으로 당겨요.",
  ],
  [
    2675,
    "chair_oblique",
    "치닝디핑 사이드 니 레이즈",
    "코어",
    "팔꿈치 패드에 기대고 무릎을 대각선으로 들어요. 좌우 합산이에요.",
  ],
  [
    2681,
    "scap_push",
    "견갑 푸시업",
    "어깨",
    "팔꿈치를 편 채로 날개뼈만 모았다가 바닥을 밀어요.",
  ],
  [
    1567,
    "db_alt_hammer",
    "덤벨 얼터네이트 해머 컬",
    "팔",
    "손바닥을 마주 보고 번갈아 팔을 접어요. 좌우 합산이에요.",
    10,
  ],
]) {
  catalog.set(id, {
    id,
    num,
    name,
    area,
    cue,
    gif: "x" + num + ".webp",
    tip: cue,
    breath: "힘을 쓸 때 내쉬고 돌아오며 들이마셔요.",
    type: {
      하체: "leg",
      코어: "core",
      등: "pull",
      팔: "pull",
      어깨: "push",
      전신: "full",
    }[area],
    set: 2,
    rep,
    rest: 75,
  });
}
function area16(w) {
  return (
    w.area ||
    (/플랭크|레그 레이즈/.test(w.name)
      ? "코어"
      : /스쿼트|데드리프트|런지/.test(w.name)
        ? "하체"
        : /페이스풀|파이크|레이즈/.test(w.name)
          ? "어깨"
          : /로우|풀업|친업/.test(w.name)
            ? "등"
            : /컬|트라이셉스|벤치 딥스/.test(w.name)
              ? "팔"
              : "가슴")
  );
}
function gear16(w) {
  return w.id.startsWith("db_")
    ? "덤벨"
    : /치닝디핑|풀업|친업|평행봉|행잉/.test(w.name)
      ? "치닝디핑"
      : /밴드/.test(w.name)
        ? "밴드"
        : "맨몸";
}
function demo16(w) {
  const pic = '<img alt="' + w.name + '" src="' + w.gif + '">';
  return credits16[w.num]?.[3] === 2
    ? "<span class=demo16>" +
        pic +
        '<img alt="" src="x' +
        w.num +
        'b.webp"></span>'
    : pic;
}
function source16(w) {
  if (!w.num) return "";
  let [author, license, url] = credits16[w.num];
  return (
    "<p><small>그림 · " +
    esc(author) +
    ' · <a href="' +
    url +
    '" target="_blank" rel="noreferrer">' +
    license +
    '</a> · <a href="NOTICE16.txt" target="_blank" rel="noreferrer">원본 출처</a></small></p>'
  );
}

const library = [...catalog.values()];
const ym = () => today.slice(0, 7);
function applyPlan() {
  for (let [day, a] of Object.entries(D)) {
    let p = S.plans?.[ym() + "-" + day];
    let ids = p?.ids || [];
    a.list = ids.length
      ? ids.map((id) => catalog.get(id)).filter(Boolean)
      : baseDays[day].list;
    if (!a.list.length) a.list = baseDays[day].list;
    for (let w of a.list)
      S.prefs[day + "-" + w.id] ??= {
        set: w.set,
        rep: w.rep,
        kg: 0,
        rest: w.rest,
      };
  }
}
let draft, month, weekday, filter;
function editor(m = ym(), day = Math.min(d, 5)) {
  month = m;
  weekday = day;
  filter = equip16 = part16 = "";
  draft = [
    ...(S.plans?.[month + "-" + day]?.ids ||
      baseDays[day].list.map((w) => w.id)),
  ];
  drawEditor();
}
function drawEditor() {
  direct16 = false;
  slot16 = -1;
  let previous = new Date(month + "-01T12:00:00");
  previous.setMonth(previous.getMonth() - 1);
  let copy =
    S.plans?.[localDate(previous).slice(0, 7) + "-" + weekday]?.ids ||
    baseDays[weekday].list.map((w) => w.id);
  modal(
    '<h2>월별 루틴</h2><div class=tools><input type=month aria-label="적용 월" value="' +
      month +
      '" onchange="if(this.value)editor(this.value,weekday)"><select aria-label="요일" onchange="editor(month,+this.value)">' +
      [...days.slice(0, 6)]
        .map(
          (x, j) =>
            '<option value="' +
            (j + 1) +
            '" ' +
            (j + 1 === weekday ? "selected" : "") +
            ">" +
            x +
            "요일</option>",
        )
        .join("") +
      "</select></div><small>선택한 달과 요일에만 적용됩니다. 지난 기록은 유지됩니다.</small><div class=tools>" +
      btn("지난달 복사", "copyDraft()") +
      btn(
        "기본 순서",
        "draft=baseDays[weekday].list.map(w=>w.id);drawEditor()",
      ) +
      "</div>" +
      draft
        .map(
          (id, j) =>
            '<div class="row order"><span>' +
            (j + 1) +
            ". " +
            catalog.get(id).name +
            "</span><div>" +
            btn("교체", "pick16(" + j + ")", "", "운동 " + (j + 1) + " 교체") +
            (j ? btn("↑", "moveItem(" + j + ")", "", "위로") : "") +
            btn("−", "draft.splice(" + j + ",1);drawEditor()", "", "빼기") +
            "</div></div>",
        )
        .join("") +
      btn("루틴 저장", "commitPlan()", "primary") +
      "<h3>운동 추가 · " +
      library.length +
      "종</h3>" +
      controls16(),
  );
  document.querySelector("#findExercise").value = filter;
  showLibrary();
  window.copyDraft = () => {
    draft = [...copy];
    drawEditor();
  };
}
let equip16 = "",
  part16 = "",
  slot16 = -1,
  direct16 = false;
function quick16() {
  if (session.end || restDay()) return;
  month = ym();
  weekday = d;
  draft = list().map((w) => w.id);
  pick16(i, true);
}
function pick16(slot, quick = false) {
  direct16 = quick;
  slot16 = slot;
  filter = equip16 = part16 = "";
  const from = catalog.get(draft[slot]);
  modal(
    "<h2>" +
      (from ? from.name + " 교체" : "운동 추가") +
      "</h2><small>" +
      Number(month.slice(-2)) +
      "월 " +
      days[weekday - 1] +
      "요일 · " +
      (from ? "같은 부위 먼저 표시" : "루틴 맨 뒤에 추가") +
      "<br>완료한 세트는 이전 운동 기록에 남아요.</small><div class=tools>" +
      (quick
        ? btn("운동 교체", "pick16(i,true)", from ? "chip" : "") +
          btn("운동 추가", "pick16(-1,true)", !from ? "chip" : "")
        : btn("목록으로", "drawEditor()")) +
      "</div>" +
      controls16(),
  );
  box.scrollTop = 0;
  showLibrary();
}
function controls16() {
  return (
    '<input placeholder="운동명, 부위, 기구 검색" aria-label="운동 검색" id=findExercise oninput="filter=this.value;showLibrary()"><div class=kinds16></div><div class="row pickTitle"><small id=results16></small><select aria-label="운동 부위" id=part16 onchange="part16=this.value;showLibrary()">' +
    ["", "가슴", "등", "어깨", "팔", "하체", "코어", "전신"]
      .map(
        (x) =>
          '<option value="' +
          x +
          '" ' +
          (x === part16 ? "selected" : "") +
          ">" +
          (x || "전체 부위") +
          "</option>",
      )
      .join("") +
    "</select></div><div id=library></div>"
  );
}
function showLibrary() {
  const from = catalog.get(draft[slot16]),
    norm = (s) =>
      s
        .replace(/\s/g, "")
        .replaceAll("푸쉬", "푸시")
        .replaceAll("턱걸이", "풀업")
        .toLowerCase();
  const subset = library.filter(
    (w) =>
      (!equip16 || gear16(w) === equip16) &&
      (!part16 || area16(w) === part16) &&
      norm(w.name + " " + area16(w) + " " + gear16(w)).includes(norm(filter)),
  );
  const rank = (w) =>
    (draft.includes(w.id) ? 30 : 0) +
    (from && area16(w) !== area16(from) ? 10 : 0) +
    (from && gear16(w) !== gear16(from) ? 2 : 0) +
    (/밴드|벤치/.test(w.name) ? 1 : 0);
  subset.sort((a, b) => rank(a) - rank(b));
  box.querySelector(".kinds16").innerHTML = [
    "",
    "덤벨",
    "치닝디핑",
    "맨몸",
    "밴드",
  ]
    .map((x) =>
      btn(
        x || "전체",
        'equip16="' + x + '";showLibrary()',
        x === equip16 ? "chip" : "",
      ),
    )
    .join("");
  box.querySelector("#results16").textContent =
    subset.length + "종 · 전체 " + library.length + "종";
  box.querySelector("#library").innerHTML =
    subset
      .map((w) => {
        const gear = gear16(w),
          included = draft.includes(w.id),
          j = library.indexOf(w);
        const need = /벤치|덤벨 플라이|리버스 플라이|^덤벨 숄더/.test(w.name)
          ? " · 벤치"
          : /카프/.test(w.name)
            ? " · 발판"
            : /인버티드/.test(w.name)
              ? " · 낮은 바"
              : "";
        return (
          '<div class="row order"><img loading=lazy src="' +
          w.gif +
          '" alt=""><span>' +
          w.name +
          "<small>" +
          gear +
          " · " +
          area16(w) +
          need +
          "</small></span>" +
          (included
            ? "<small>" + (from === w ? "현재" : "포함") + "</small>"
            : btn(
                from ? "교체" : "추가",
                "choose16(" + j + ")",
                "choose16",
                w.name + (from ? " 교체" : " 추가"),
              )) +
          "</div>"
        );
      })
      .join("") ||
    "<p>조건에 맞는 운동이 없어요.</p>" +
      btn(
        "필터 초기화",
        "filter=equip16=part16='';box.querySelector('#findExercise').value=box.querySelector('#part16').value='';showLibrary()",
      );
}
function choose16(j) {
  const w = library[j];
  if (draft.includes(w.id)) return;
  if (slot16 < 0 && draft.length >= 15)
    return alert("하루에 최대 15개까지 추가할 수 있어요.");
  if (slot16 < 0) draft.push(w.id);
  else draft[slot16] = w.id;
  if (direct16) {
    commitPlan(w.id);
    return;
  }
  const swap = slot16 >= 0;
  drawEditor();
  if (swap) box.scrollTop = 0;
}
function moveItem(j) {
  [draft[j - 1], draft[j]] = [draft[j], draft[j - 1]];
  drawEditor();
}
function commitPlan(focus) {
  if (!draft.length || draft.length > 15)
    return alert("운동을 1~15개 선택하세요.");
  if (month === ym() && weekday === d && session.end)
    return alert("휴식을 마치고 저장하세요.");
  const old = structuredClone(S),
    selected = focus || list()[i]?.id;
  S.plans[month + "-" + weekday] = {
    ids: [...draft],
    at: Math.max(now(), (Number(S.plans[month + "-" + weekday]?.at) || 0) + 1),
  };
  applyPlan();
  i = Math.max(
    0,
    list().findIndex((x) => x.id === selected),
  );
  session.i = i;
  session.actual = null;
  box.close();
  save(old);
  render();
  if (focus) {
    beep("nav");
    say(list()[i].name + ". " + list()[i].cue);
  }
}
let speaking,
  spoken = "",
  voiceState = "",
  voiceTimer;
function voices() {
  return (
    window.speechSynthesis?.getVoices().filter((v) => /^ko/i.test(v.lang)) || []
  );
}
function statusVoice(s) {
  voiceState = s;
  for (let el of document.querySelectorAll(".voiceStatus")) el.textContent = s;
}
function stopSpeech() {
  cancelCues();
  clearTimeout(voiceTimer);
  speaking = null;
  window.speechSynthesis?.cancel();
}
function say(t, force = false) {
  spoken = t;
  let node = document.querySelector("#liveCue");
  if (node && !force && (session.end || t.includes("통증")))
    node.textContent = t;
  if (!force && !S.voice) return;
  stopSpeech();
  enable();
  if (
    S.voiceURI === "bundle" ||
    !window.speechSynthesis ||
    !window.SpeechSynthesisUtterance ||
    !voices().length
  )
    return playCue(t);
  try {
    const u = new SpeechSynthesisUtterance(t),
      vs = voices(),
      v =
        vs.find((x) => x.voiceURI === S.voiceURI) ||
        vs.find((x) => x.localService) ||
        vs[0];
    speaking = u;
    u.lang = "ko-KR";
    if (v) u.voice = v;
    u.rate = 0.99;
    u.volume = S.volume ?? 0.92;
    statusVoice("음성 준비 중");
    u.onstart = () => {
      if (u === speaking) {
        clearTimeout(voiceTimer);
        statusVoice("재생 중");
      }
    };
    u.onend = () => {
      if (u === speaking) {
        clearTimeout(voiceTimer);
        statusVoice("재생 완료");
        speaking = null;
      }
    };
    u.onerror = () => {
      if (u === speaking) {
        clearTimeout(voiceTimer);
        speaking = null;
        playCue(t);
      }
    };
    voiceTimer = setTimeout(() => {
      if (u === speaking) {
        stopSpeech();
        playCue(t);
      }
    }, 4500);
    speechSynthesis.resume();
    speechSynthesis.speak(u);
  } catch {
    playCue(t);
  }
}
function voiceToggle() {
  S.voice = !S.voice;
  save();
  if (S.voice)
    say("음성 코칭을 켰어요. 세트를 마치면 휴식 시간을 알려드릴게요.");
  else {
    stopSpeech();
    statusVoice("음성 꺼짐");
  }
  render();
  if (box.open) settings();
}
function voicePanel() {
  return (
    "<div class=tools>" +
    btn(
      "효과음 " + (sound ? "켬" : "끔"),
      "enable();S.sound=sound=!sound;beep();save();settings()",
      sound ? "chip" : "",
    ) +
    btn(
      "음성 " + (S.voice ? "켬" : "끔"),
      "voiceToggle()",
      S.voice ? "chip" : "",
    ) +
    btn("시험 재생", 'say("준비되셨나요? 첫 세트를 시작하세요.",true)') +
    '</div><select id=voiceSelect aria-label="한국어 음성" onchange="S.voiceURI=this.value;save();say(\x27선택한 목소리입니다.\x27,true)"></select><p class=voiceStatus>' +
    esc(voiceState) +
    "</p>" +
    volumeControls() +
    "<p>" +
    "</p><div class=tools>" +
    btn(
      "자동 코칭 " + (S.auto ? "켬" : "끔"),
      "S.auto=!S.auto;save();settings();render()",
      S.auto ? "chip" : "",
    ) +
    btn("월별 루틴", "editor()") +
    "</div><small>두 번 연속 여유롭게 달성하면 횟수를 조절합니다. 중량과 세트 추가는 직접 적용합니다.</small>"
  );
}
function fillVoices() {
  let el = document.querySelector("#voiceSelect");
  if (el) {
    el.innerHTML =
      '<option value="">한국어 자동 선택</option><option value="bundle">기본 코치 · 한국어</option>' +
      voices()
        .map(
          (v) =>
            '<option value="' +
            esc(v.voiceURI) +
            '">' +
            esc(v.name) +
            "</option>",
        )
        .join("");
    el.value = S.voiceURI || "";
  }
}
window.speechSynthesis?.addEventListener?.("voiceschanged", fillVoices);
function prior(w) {
  let data = S.logs
    .filter((l) => l.exercise === w.id && l.date < today)
    .sort((a, b) => b.date.localeCompare(a.date) || a.set - b.set);
  return data.filter((l) => l.date === data[0]?.date);
}
function planCoach() {
  if (
    tab ||
    restDay() ||
    !S.auto ||
    session.end ||
    count() ||
    session.plans?.[key()]
  )
    return;
  let w = list()[i],
    v = val(),
    c = coach(w, v);
  if (c.change?.rep && c.change.rep === v.rep + 1 && v.rep < 999) {
    session.plans ??= {};
    session.plans[key()] = { old: v.rep, rep: v.rep + 1 };
    v.rep++;
    v.at = now();
    save();
  }
}
function cancelPlan() {
  let p = session.plans[key()];
  val().rep = p.old;
  val().at = now();
  session.plans[key()] = { manual: true };
  session.actual = null;
  save();
  render();
}
function panel(w, v, c, n) {
  const p = session.plans?.[key()],
    l = last(),
    prev = prior(w),
    r = prev[n];
  let text = c.text,
    action =
      !session.end && !n && c.change ? btn("적용", "suggest()", "chip") : "";
  if (p?.rep && !n && !session.end) {
    text =
      "두 번 연속 여유 있게 마쳐 " +
      p.old +
      "회에서 " +
      p.rep +
      "회로 올렸어요.";
    action = btn("되돌리기", "cancelPlan()");
  }
  if (n && n < v.set) text = [w.cue, w.breath, w.mind || w.cue][n % 3];
  if (n >= v.set)
    text =
      "이 운동을 마쳤어요. " +
      (next() >= 0
        ? "다음은 " + list()[next()].name + "입니다."
        : "기록 탭에서 오늘의 결과를 확인하세요.");
  if (session.end)
    text =
      (spoken.includes("세트 완료") ||
      spoken.includes("남았어요") ||
      spoken.includes("늘렸")
        ? spoken
        : "") || "호흡을 고르세요. 휴식이 끝나면 알려드릴게요.";
  if (
    (l?.effort === "통증" && l.exercise === w.id) ||
    prev.some((x) => x.effort === "통증")
  ) {
    text = "통증을 기록한 동작입니다. 불편하면 건너뛰세요.";
    action = "";
  } else if (l?.slot === key() && l.effort === "힘듦" && n < v.set)
    text = "무리해서 채우지 마세요. 남은 세트는 여유 있게 진행해요.";
  if (r && !session.end && n < v.set)
    text =
      "지난번 " +
      (n + 1) +
      "세트 " +
      (weighted(w) && r.kg ? r.kg + "kg · " : "") +
      (r.repActual ?? "–") +
      (w.id === "plank" ? "초" : "회") +
      "  /  " +
      text;
  return (
    '<div class="mentor"><div class=row><em>DK COACH</em>' +
    btn(
      S.voice ? "음성 켬" : "음성 끔",
      "voiceToggle()",
      S.voice ? "chip" : "",
    ) +
    "</div><div class=row><p id=liveCue aria-live=polite>" +
    esc(text) +
    "</p>" +
    action +
    "</div></div>"
  );
}
function sessionHistory() {
  let ls = S.logs.filter((l) => l.date === focusDate),
    dates = [...new Set(S.logs.map((x) => x.date))].sort().reverse(),
    names = [...new Set(ls.map((l) => l.name))];
  let cards = names
    .map((name) => {
      let a = ls.filter((l) => l.name === name).sort((x, y) => x.set - y.set),
        older = S.logs
          .filter((l) => l.name === name && l.date < focusDate)
          .sort((x, y) => y.date.localeCompare(x.date)),
        prev = older
          .filter((l) => l.date === older[0]?.date)
          .sort((x, y) => x.set - y.set),
        unit = a[0].exercise === "plank" ? "초" : "회";
      let total = (x) => x.reduce((s, l) => s + (+l.repActual || 0), 0),
        delta = total(a) - total(prev);
      let cells = (x) =>
        x
          .map(
            (l) =>
              "<div><b>" +
              esc(l.repActual ?? "–") +
              unit +
              "</b><small>" +
              (weighted(l)
                ? l.kg
                  ? l.kg + "kg"
                  : "미입력"
                : unit === "초"
                  ? "유지"
                  : "맨몸") +
              "</small></div>",
          )
          .join("");
      return (
        "<article class=result><div class=row><b>" +
        esc(name) +
        "</b><em>" +
        (prev.length && [...a, ...prev].every((l) => l.repActual != null)
          ? (delta > 0 ? "+" : "") + delta + unit
          : a.length + "세트") +
        "</em></div><div class=scroll><div class=rounds><small>선택일</small>" +
        cells(a) +
        "</div>" +
        (prev.length
          ? '<div class="rounds prior"><small>' +
            prev[0].date.slice(5) +
            "</small>" +
            cells(prev) +
            "</div>"
          : "") +
        "</div><details><summary>세트별 상세 및 수정</summary>" +
        a
          .map(
            (l) =>
              "<div class=log>" +
              btn("수정", "fixLog(" + S.logs.indexOf(l) + ")", "edit") +
              esc(l.set) +
              "세트 · " +
              esc(l.effort || "강도 미입력") +
              "<small>휴식 " +
              esc(l.restUsed ?? "–") +
              "초</small></div>",
          )
          .join("") +
        "</details></article>"
      );
    })
    .join("");
  return (
    "<section><div class=row><h2>운동 기록</h2>" +
    btn("달력", "modal(calendar());bindCal()") +
    '</div><div class=tools><input aria-label="조회일" type=date value="' +
    focusDate +
    '" onchange="if(this.value){focusDate=this.value;render()}">' +
    btn(
      "최근 기록",
      "focusDate=S.logs.map(l=>l.date).sort().pop()||today;render()",
    ) +
    "</div><div class=dates>" +
    dates
      .slice(0, 12)
      .map((t) =>
        btn(
          t.slice(5),
          "focusDate='" + t + "';render()",
          t === focusDate ? "chip" : "",
        ),
      )
      .join("") +
    "</div><div class=summary>" +
    names.length +
    "종목　" +
    ls.length +
    "세트" +
    (volume(ls) ? "　덤벨 " + volume(ls).toLocaleString() + " kg" : "") +
    "</div>" +
    (cards || "<p>이날은 기록이 없어요. 최근 기록을 눌러 보세요.</p>") +
    "</section>"
  );
}
function bindCal() {
  box
    .querySelectorAll(".calendar button")
    .forEach((b) => b.addEventListener("click", () => box.close()));
}
