let syncText = "기기 저장",
  syncBusy = false,
  syncPending = false,
  syncTimer;
function showSync(s) {
  syncText = s;
  document.querySelectorAll(".syncText").forEach((x) => (x.textContent = s));
}
function connected() {
  return (
    localStorage.dk14Pause !== "1" &&
    localStorage.GIST_SYNC_TOKEN &&
    /^[a-f0-9]{20,64}$/i.test(localStorage.GIST_SYNC_ID || "")
  );
}
function scheduleSync(delay = 1000) {
  if (!connected()) {
    showSync(
      localStorage.dk14Pause === "1" ? "동기화 중지" : "기기 저장 · 연결 필요",
    );
    return;
  }
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncNow, delay);
}
function remotePanel() {
  return (
    conflictPanel() +
    ("<details><summary>기기 간 자동 동기화</summary><p class=syncText>" +
      esc(syncText) +
      '</p><small>본인 소유 비밀 Gist를 사용하세요. 링크를 가진 사람은 내용을 볼 수 있습니다. 연결 시 이 브라우저에 토큰을 저장합니다. 공용 기기에서는 사용하지 마세요.</small><p><input id=gid placeholder="Gist ID" value="' +
      esc(localStorage.GIST_SYNC_ID || "") +
      '"><input type=password autocomplete=off id=token placeholder="Gist 토큰"></p><div class=tools>' +
      btn("연결 및 병합", "connectDevice()") +
      btn("지금 동기화", "syncNow()") +
      btn("연결 해제", "disconnectDevice()") +
      "</div></details>")
  );
}
function disconnectDevice() {
  if (syncBusy) return alert("동기화를 마친 뒤 해제해 주세요.");
  localStorage.removeItem("GIST_SYNC_TOKEN");
  localStorage.dk14Pause = "1";
  showSync("동기화 중지");
  settings();
}
async function connectDevice() {
  if (syncBusy) return;
  let id = document.querySelector("#gid").value.trim(),
    token =
      document.querySelector("#token").value.trim() ||
      (id === localStorage.GIST_SYNC_ID ? localStorage.GIST_SYNC_TOKEN : "");
  if (!/^[a-f0-9]{20,64}$/i.test(id) || !token)
    return alert("Gist ID와 토큰을 입력하세요.");
  if (!confirm("이 기기의 기록과 루틴을 본인의 비밀 Gist에 자동 저장할까요?"))
    return;
  localStorage.GIST_SYNC_ID = id;
  localStorage.GIST_SYNC_TOKEN = token;
  localStorage.dk14Pause = "0";
  document.querySelector("#token").value = "";
  await syncNow();
}
function shareable(x) {
  return {
    version: 14,
    logs: [...x.logs, ...Object.values(x.pendingSet || {})],
    deleted: x.deleted,
    plans: x.plans,
    prefs: x.prefs,
    session: x.session,
  };
}
function combine(a, b) {
  let mergedData = resolveSlots(
    merged(
      { ...a, logs: shareable(a).logs },
      { ...b, logs: shareable(b).logs },
    ),
  );
  for (let k of ["plans", "prefs"]) {
    mergedData[k] = { ...a[k] };
    for (let [id, v] of Object.entries(b[k] || {}))
      if (!mergedData[k][id] || (+v.at || 0) > (+mergedData[k][id].at || 0))
        mergedData[k][id] = v;
  }
  let z = b.session;
  if (
    z?.date === today &&
    z.at > (a.session.at || 0) &&
    z.at <= now() + 120000 &&
    Number.isInteger(z.d) &&
    z.d >= 1 &&
    z.d <= 7 &&
    Number.isInteger(z.i) &&
    ["start", "end", "ms"].every((k) => Number.isFinite(z[k]) && z[k] >= 0)
  ) {
    mergedData.session = { ...z, actual: null, plans: {} };
  }
  return mergedData;
}
async function syncNow() {
  if (!connected()) {
    showSync("기기 저장 · 연결 필요");
    return;
  }
  if (syncBusy) {
    syncPending = true;
    return;
  }
  if (blocked || !navigator.onLine) {
    showSync("기기 저장 · 연결 대기");
    return;
  }
  if (box.open && !document.querySelector("#gid")) {
    scheduleSync(5000);
    return;
  }
  syncBusy = true;
  showSync("동기화 중");
  try {
    const id = localStorage.GIST_SYNC_ID,
      token = localStorage.GIST_SYNC_TOKEN;
    const api = async (path, opts = {}) => {
      let res = await fetch("https://api.github.com/" + path, {
        ...opts,
        cache: "no-store",
        signal: AbortSignal.timeout(18000),
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) throw Error("GitHub " + res.status);
      return res.json();
    };
    const body = await api("gists/" + id);
    if (body.public !== false || !body.owner?.id)
      throw Error("비밀 Gist 확인 필요");
    if (sessionStorage.dk14Verified !== id) {
      let me = await api("user");
      if (me.id !== body.owner.id) throw Error("Gist 소유자 불일치");
      sessionStorage.dk14Verified = id;
    }
    if (box.open && !document.querySelector("#gid")) {
      syncPending = true;
      return;
    }
    let device = localStorage.dk14Device || crypto.randomUUID();
    localStorage.dk14Device = device;
    const file = "dkfit14-" + device + ".json";
    const files = Object.keys(body.files).filter((k) =>
      /^dkfit14-[a-f0-9-]+\.json$/.test(k),
    );
    if (body.truncated) throw Error("전체 파일 확인 필요");
    if (!files.length || !body.files[file]) {
      let legacyFile = body.files["dkfit13.json"]
        ? "dkfit13.json"
        : "workout_backup.json";
      if (body.files[legacyFile]) files.unshift(legacyFile);
    }
    let state = S;
    for (let k of files.sort()) {
      let f = body.files[k];
      if (f.truncated || !f.content) throw Error("기록 파일 용량 확인 필요");
      const raw = JSON.parse(f.content);
      let data = normalize(raw);
      if (raw.version === 14) data.session = raw.session || {};
      state = combine(state, data);
    }
    if (!connected() || localStorage.GIST_SYNC_ID !== id) return;
    let content = JSON.stringify(shareable(state));
    if (content.length > 850000 || new Blob([content]).size > 950000)
      throw Error("백업 용량 확인 필요");
    if (content !== JSON.stringify(shareable(S))) {
      const backup = S;
      S = state;
      session = S.session;
      applyPlan();
      d = session.d;
      i = Math.min(Math.max(0, session.i), Math.max(0, list().length - 1));
      session.i = i;
      extra = session.extra;
      if (!(await save(backup, "beforeSync", true))) return;
      render();
      awake();
    }
    if (
      connected() &&
      localStorage.GIST_SYNC_ID === id &&
      body.files[file]?.content !== content
    ) {
      const out = await api("gists/" + id, {
        method: "PATCH",
        body: JSON.stringify({ files: { [file]: { content } } }),
      });
      if (!out.files?.[file]) throw Error("저장 확인 필요");
    }
    showSync(
      (Object.keys(S.pendingSet || {}).length
        ? "겹친 세트 확인 · "
        : "동기화 완료 · ") +
        new Date().toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
    );
  } catch (e) {
    showSync(
      "기기 저장 · " +
        (/^(GitHub|Gist|비밀|기록|전체|백업|저장)/.test(e.message)
          ? e.message
          : "재시도 대기"),
    );
  } finally {
    syncBusy = false;
    if (syncPending) {
      syncPending = false;
      scheduleSync(600);
    }
  }
}
function startSync() {
  scheduleSync(100);
  addEventListener("online", () => scheduleSync(100));
  addEventListener("pageshow", () => scheduleSync(100));
  document.addEventListener("visibilitychange", () => scheduleSync(50));
  setInterval(() => {
    if (!document.hidden && connected()) syncNow();
  }, 45000);
}
// A repeated tap on two offline devices can refer to a single logical set.
// Preserve both source records and ask before treating them as separate sets.
function resolveSlots(state) {
  let by = new Map(),
    conflicts = {};
  for (let l of state.logs) {
    let k = [l.date, l.slot, l.set].join("|"),
      old = by.get(k);
    if (!old || l.exercise === "old") {
      by.set(l.exercise === "old" ? k + "|" + l.uid : k, l);
      continue;
    }
    let win =
      String(old.ts) < String(l.ts) || (old.ts === l.ts && old.uid < l.uid)
        ? old
        : l;
    let other = win === l ? old : l;
    by.set(k, win);
    conflicts[other.uid] = other;
  }
  state.logs = [...by.values()];
  state.pendingSet = conflicts;
  return state;
}
function conflictPanel() {
  let pending = Object.values(S.pendingSet || {});
  if (!pending.length) return "";
  return (
    "<h3>겹친 세트 확인</h3><small>같은 날, 같은 위치의 기록을 한 번만 집계했어요. 별도 세트라면 추가하세요.</small>" +
    pending
      .map(
        (x, j) =>
          "<div class=log>" +
          esc(x.date) +
          " " +
          esc(x.name) +
          " " +
          esc(x.set) +
          "세트 · " +
          esc(x.repActual) +
          "회 " +
          x.kg +
          "kg<div class=tools>" +
          btn("중복 맞음", "confirmSlot(" + j + ",false)") +
          btn("별도 세트", "confirmSlot(" + j + ",true)") +
          "</div></div>",
      )
      .join("")
  );
}
function confirmSlot(j, separate) {
  let x = Object.values(S.pendingSet)[j];
  if (!x) return;
  let old = structuredClone(S);
  if (separate) {
    x.set =
      1 +
      Math.max(
        0,
        ...S.logs
          .filter((l) => l.slot === x.slot && l.date === x.date)
          .map((l) => l.set),
      );
    x.edited = now();
    S.logs.push(x);
  } else S.deleted[x.uid] = now();
  delete S.pendingSet[x.uid];
  save(old);
  settings();
  render();
}
