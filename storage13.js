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
  let logs = raw.logs.map((l, j) => {
    if (
      !l ||
      typeof l.name !== "string" ||
      !/^\d{4}-\d\d-\d\d$/.test(l.date) ||
      !Number.isInteger(+l.set) ||
      l.set < 1
    )
      throw Error("기록 형식 확인 필요 · " + (j + 1) + "번째");
    let w = Object.values(D)
      .flatMap((a) => a.list)
      .find((a) => a.name === l.name);
    return {
      ...l,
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
  });
  const prefs = {};
  for (let [day, a] of Object.entries(D))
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
  return {
    version: 13,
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
function save(copy, key = "previous") {
  if (blocked) return Promise.resolve(false);
  S.updated = Date.now();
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
      if (!copy && r.result && r.result.data.session.date && r.result.data.session.date !== snapshot.session.date)
        store.put(r.result.data, "daily");
      store.put({ rev: from + 1, data: snapshot }, "live");
    };
    tx.oncomplete = () => ok(true);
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
    if (old && old.ts !== l.ts)
      throw Error(
        "동일한 세트에 서로 다른 시각이 있습니다. 두 백업을 따로 보관해 주세요.",
      );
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
  let b = normalize(raw),
    result = replace ? b : merged(S, b);
  if (!S.logs.length && !replace) result.prefs = b.prefs;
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
  let old = S;
  S = result;
  S.session = {};
  if (await save(old)) location.reload();
}
async function cloud(upload) {
  let id = document.querySelector("#gid").value.trim(),
    token =
      document.querySelector("#token").value.trim() ||
      (id === localStorage.GIST_SYNC_ID ? localStorage.GIST_SYNC_TOKEN : "");
  if (!/^[a-f0-9]{20,64}$/i.test(id) || !token)
    throw Error("본인의 Gist ID와 토큰을 입력하세요.");
  const headers = { Authorization: "Bearer " + token },
    url = "https://api.github.com/gists/" + id;
  let r = await fetch(url, { headers, cache: "no-store" });
  if (!r.ok) throw Error("Gist 조회 실패 " + r.status);
  let body = await r.json(),
    f = body.files["dkfit13.json"] || body.files["workout_backup.json"];
  if (body.public && upload)
    throw Error("공개 Gist에는 개인 기록을 동기화하지 않습니다.");
  if (f?.truncated) throw Error("파일이 커서 전체 JSON으로 가져와야 합니다.");
  if (!upload) {
    if (!f) throw Error("기록 파일 없음");
    return restore(JSON.parse(f.content));
  }
  const data = f ? merged(S, normalize(JSON.parse(f.content))) : S;
  if (
    !confirm(
      "비밀 Gist에 운동 기록 " +
        data.logs.length +
        "세트를 저장할까요? 링크를 아는 사람은 열람할 수 있습니다. 이전 버전 파일은 유지됩니다.",
    )
  )
    return;
  let check = await fetch(url, { headers, cache: "no-store" });
  if (
    !check.ok ||
    (await check.json()).history[0].version !== body.history[0].version
  )
    throw Error("원격 기록이 변경됐습니다. 다시 시도하세요.");
  let res = await fetch(url, {
    method: "PATCH",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      files: { "dkfit13.json": { content: JSON.stringify(data) } },
    }),
  });
  if (!res.ok) throw Error("저장 실패 " + res.status);
  localStorage.setItem("GIST_SYNC_ID", id);
  box.close();
  alert("Gist 백업 완료. 다른 기기에서는 기록 병합을 눌러 주세요.");
}
