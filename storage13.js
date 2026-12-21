let db,
  S,
  rev = 0,
  blocked = false;
const localDate = (x = new Date()) =>
  [
    x.getFullYear(),
    String(x.getMonth() + 1).padStart(2, "0"),
    String(x.getDate()).padStart(2, "0"),
  ].join("-");
const esc = (x) =>
  String(x ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const legacyKeys = [
  "logs",
  "sets",
  "reps",
  "progress_by_date",
  "local_updatedAt",
  "rest_notif",
  "compare_alert",
];
function legacy(src = localStorage) {
  const get = (k, def) => {
    let x = src["dk_os_v121_" + k];
    return x == null ? def : JSON.parse(x);
  };
  return {
    logs: get("logs", []),
    customSets: get("sets", {}),
    customReps: get("reps", {}),
    progressByDate: get("progress_by_date", {}),
    sound: src.dk_os_v121_rest_notif !== "0",
  };
}
function normalize(raw) {
  if (raw?.kind === "localStorageDump") raw = legacy(raw.data);
  if (!Array.isArray(raw?.logs)) throw Error("운동 백업 파일이 아닙니다.");
  let logs = [...raw.logs, ...Object.values(raw.pendingSet || {})].map(
    (l, j) => {
      if (
        !l ||
        typeof l.name !== "string" ||
        !/^\d{4}-\d\d-\d\d$/.test(l.date) ||
        !Number.isInteger(+l.set) ||
        l.set < 1
      )
        throw Error("기록 형식 확인 필요 · " + (j + 1) + "번째");
      let w =
        Object.values(baseDays)
          .flatMap((a) => a.list)
          .find((a) => a.name === l.name) ||
        library.find((a) => a.name === l.name);
      return {
        ...l,
        repActual: l.repActual == null ? null : Number(l.repActual),
        uid: String(
          l.uid ||
            l.logKey ||
            [l.date, l.exerciseId || l.name, l.set, l.ts].join("|"),
        ),
        exercise: w?.id || "old",
        slot: String(
          l.slot || String(l.exerciseId).split("-")[0] + "-" + (w?.id || "old"),
        ),
        kg: +l.kg || 0,
      };
    },
  );
  const prefs = {};
  for (let [day, a] of Object.entries(baseDays))
    a.list.forEach((w, j) => {
      let k = day + "-" + w.id,
        old = day + "-" + j,
        v = raw.prefs?.[k] || {};
      const num = (x, def, max, min = 1) =>
        Number.isFinite(+x) && +x >= min && +x <= max ? +x : def;
      prefs[k] = {
        set: num(v.set ?? raw.customSets?.[old], w.set, 50),
        rep: num(v.rep ?? raw.customReps?.[old], w.rep, 999),
        kg: num(v.kg, 0, 999, 0),
        rest: num(v.rest, w.rest, 900, 5),
      };
    });
  for (let day = 1; day <= 6; day++)
    for (let w of library) {
      const key = day + "-" + w.id,
        v = raw.prefs?.[key];
      if (!v) continue;
      if (
        ![v.rep, v.kg, v.set, v.rest].every(Number.isFinite) ||
        v.set < 1 ||
        v.set > 50 ||
        v.rep < 1 ||
        v.rep > 999 ||
        v.kg < 0 ||
        v.kg > 999 ||
        v.rest < 5 ||
        v.rest > 900
      )
        throw Error("목표 값 확인 필요");
      prefs[key] = {
        rep: v.rep,
        kg: v.kg,
        set: v.set,
        rest: v.rest,
        at: Number(v.at) || 0,
      };
    }
  let plans = {};
  for (let [k, p] of Object.entries(raw.plans || {}))
    if (
      /^\d{4}-\d{2}-[1-6]$/.test(k) &&
      Array.isArray(p.ids) &&
      p.ids.length &&
      p.ids.length <= 15 &&
      p.ids.every((x) => catalog.has(x))
    )
      plans[k] = { ids: [...new Set(p.ids)], at: Number(p.at) || 0 };
  return {
    plans,
    auto: raw.auto !== false,
    version: 14,
    logs,
    prefs,
    progressByDate: raw.progressByDate || {},
    sound: raw.sound !== false,
    voice: raw.voice === true,
    deleted: raw.deleted || {},
    session: {},
    updated: Date.now(),
  };
}
function read(key) {
  return new Promise((ok, no) => {
    let r = db.transaction("fit").objectStore("fit").get(key);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
async function initDB() {
  db = await new Promise((ok, no) => {
    let r = indexedDB.open("DKFit13", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("fit");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  let record = await read("live");
  if (record) {
    S = record.data;
    rev = record.rev;
    return;
  }
  const old = legacy();
  S = normalize(old);
  if (S.logs.length !== old.logs.length) throw Error("이전 기록 불일치");
  await save(old, "original");
}
function save(copy, key = "previous", remote = false) {
  if (blocked) return Promise.resolve(false);
  S.updated = Date.now();
  if (!remote && S.session?.date) S.session.at = Math.max(S.updated,(Number(S.session.at)||0)+1);
  let from = rev++,
    snapshot = structuredClone(S);
  return new Promise((ok, no) => {
    let tx = db.transaction("fit", "readwrite"),
      store = tx.objectStore("fit"),
      r = store.get("live");
    r.onsuccess = () => {
      if ((r.result?.rev || 0) !== from) {
        tx.abort();
        return;
      }
      if (copy) store.put(copy, key);
      if (
        !copy &&
        r.result &&
        r.result.data.session.date &&
        r.result.data.session.date !== snapshot.session.date
      )
        store.put(r.result.data, "daily");
      store.put({ rev: from + 1, data: snapshot }, "live");
    };
    tx.oncomplete = () => {
      ok(true);
      if (!remote && S.version === 14) scheduleSync();
    };
    tx.onabort = () => no(Error("저장 충돌 또는 용량 부족"));
  }).catch((e) => {
    blocked = true;
    alert(
      "기록 저장이 중단됐습니다. 다른 탭을 닫고 현재 기록을 JSON으로 내보낸 뒤 다시 열어 주세요.",
    );
    return false;
  });
}
function download(data, label = "DKFit") {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  a.download = label + "-" + localDate() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function merged(a, b) {
  let tomb = { ...a.deleted, ...b.deleted },
    m = new Map();
  for (let l of [...a.logs, ...b.logs]) {
    if (Object.hasOwn(tomb, l.uid)) continue;
    let old = m.get(l.uid);
    if (old && old.ts !== l.ts) {
      const pair = [old, l].sort((x, y) =>
        String(x.ts).localeCompare(String(y.ts)),
      );
      m.set(old.uid, pair[0]);
      const alt = pair[1],
        uid = old.uid + "@" + alt.ts;
      if (!Object.hasOwn(tomb, uid) && !m.has(uid)) m.set(uid, { ...alt, uid });
      continue;
    }
    if (!old || (+l.edited || 0) > (+old.edited || 0)) m.set(l.uid, l);
  }
  return {
    ...a,
    deleted: tomb,
    logs: [...m.values()].sort((x, y) =>
      String(x.ts).localeCompare(String(y.ts)),
    ),
  };
}
async function restore(raw, replace = false) {
  let b = resolveSlots(normalize(raw)),
    result = replace ? b : merged(S, b);
  if (!replace) {
    result = combine(S, b);
    if (!S.logs.length) result.prefs = b.prefs;
  }
  if (
    !confirm(
      "현재 " +
        S.logs.length +
        "세트 → " +
        result.logs.length +
        "세트. " +
        (replace ? "백업으로 되돌립니다." : "기록을 병합합니다.") +
        " 현재 상태도 별도 보관합니다.",
    )
  )
    return;
  if (replace) {
    localStorage.dk14Pause = "1";
    alert(
      "복원본 보호를 위해 동기화를 잠시 멈춥니다. 설정에서 다시 연결할 수 있습니다.",
    );
  }
  let old = S;
  result.upgrade15 = true;
  S = result;
  S.session = {};
  if (await save(old)) location.reload();
}
