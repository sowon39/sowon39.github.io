let syncText = "연결 확인 중",
  syncBusy = false,
  syncPending = false,
  syncTimer;
const ownerNumber = 185143404,
  markerFile = "dkfit-15-index.json";
function showSync(s) {
  syncText = s;
  document.querySelectorAll(".syncText").forEach((el) => (el.textContent = s));
  document.querySelectorAll(".syncBadge").forEach((el) => {
    el.dataset.state = s.startsWith("동기화 완료")
      ? "ok"
      : s === "동기화 중"
        ? "busy"
        : "check";
    el.title = s;
    el.setAttribute("aria-label", s + " · 설정");
  });
}
function connected() {
  return localStorage.dk14Pause !== "1" && !!localStorage.GIST_SYNC_TOKEN;
}
function scheduleSync(delay = 750) {
  clearTimeout(syncTimer);
  if (!connected()) {
    showSync(
      localStorage.dk14Pause === "1"
        ? "동기화 중지"
        : "기기 저장 · GitHub 연결 필요",
    );
    return;
  }
  if (delay === 750) showSync("기기 저장 · 전송 대기");
  syncTimer = setTimeout(
    syncNow,
    document.hidden && delay === 750 ? 50 : delay,
  );
}
function remotePanel() {
  return (
    btn("QR로 기기 연결", "pairing.home()", "chip link16") +
    conflictPanel() +
    "<details id=syncPanel " +
    (!connected() ? "open" : "") +
    "><summary>기기 간 자동 동기화</summary><p class=syncText>" +
    esc(syncText) +
    "</p><small>기록은 이 브라우저에 먼저 저장됩니다. 연결한 기기끼리 같은 GitHub 계정의 별도 비밀 Gist로 동기화합니다. 링크를 아는 사람은 내용을 볼 수 있습니다.</small><p id=checkInfo>" +
    esc(
      localStorage.dkProof ||
        "아직 이 기기에서 원격 저장을 검증하지 않았습니다.",
    ) +
    "</p><div class=tools>" +
    btn("지금 확인", "syncNow()") +
    btn("연결 해제", "disconnectDevice()") +
    '</div><details><summary>최초 인증 · 권한 갱신</summary><small>두 기기 모두 연결된 적이 없거나 인증이 만료된 경우에만 한 기기에서 설정하세요. 다른 기기는 QR로 연결할 수 있어요. 토큰은 채팅에 보내지 마세요.</small><p><a target="_blank" rel="noreferrer" href="https://github.com/settings/tokens/new?scopes=gist&description=DK-Fit-sync">GitHub에서 Gist 전용 권한 발급</a></p><input type=password autocomplete=off id=token placeholder="Gist 권한 토큰">' +
    btn("이 기기 연결", "connectDevice()", "chip") +
    "</details></details>"
  );
}
function disconnectDevice() {
  if (syncBusy) return alert("동기화가 끝난 후 해제해 주세요.");
  pairing.forget();
  localStorage.removeItem("GIST_SYNC_TOKEN");
  localStorage.dk14Pause = "1";
  showSync("동기화 중지");
  settings();
}
async function connectDevice() {
  if (syncBusy) return;
  let token =
    document.querySelector("#token").value.trim() ||
    localStorage.GIST_SYNC_TOKEN;
  if (!token) return alert("이 기기에서 사용할 GitHub 토큰을 입력하세요.");
  if (
    !confirm(
      "본인 소유 기기에서만 연결하세요. 이 브라우저에 토큰을 저장하고 같은 계정의 비밀 Gist로 운동 기록을 동기화합니다.",
    )
  )
    return;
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
function requireOwner(body) {
  if (
    body.public !== false ||
    body.owner?.id !== ownerNumber ||
    !/^[a-f0-9]{20,64}$/i.test(body.id)
  )
    throw Error("본인 비밀 Gist 확인 필요");
  return body;
}
async function getTargets(api) {
  const me = await api("user");
  if (me.id !== ownerNumber) throw Error("GitHub 계정 확인 필요");
  const spaces = [],
    sources = [],
    known = localStorage.GIST_SYNC_ID;
  for (let page = 1; page <= 20; page++) {
    let items = await api("gists?per_page=100&page=" + page);
    if (!Array.isArray(items)) throw Error("저장소 목록 오류");
    for (let item of items) {
      if (item.owner?.id !== ownerNumber || item.public !== false) continue;
      let keys = Object.keys(item.files);
      if (keys.includes(markerFile)) spaces.push(requireOwner(item));
      else if (
        item.id === known ||
        keys.includes("workout_backup.json") ||
        keys.includes("dkfit13.json") ||
        keys.some((k) => /^dkfit14-[a-f0-9-]+\.json$/.test(k))
      )
        sources.push(requireOwner(item));
    }
    if (items.length < 100) break;
    if (page === 20) throw Error("저장소 목록 확인 필요");
  }
  if (!spaces.length) {
    if (localStorage.dkSpace15) throw Error("기존 저장소를 찾을 수 없음");
    const created = await api("gists", {
      method: "POST",
      body: JSON.stringify({
        public: false,
        description: "DK Fit · device sync",
        files: { [markerFile]: { content: '{"format":"dkfit15"}' } },
      }),
    });
    spaces.push(requireOwner(created));
  }
  spaces.sort((a, b) => a.id.localeCompare(b.id));
  localStorage.dkSpace15 = spaces[0].id;
  return { spaces, sources };
}
async function pack(state) {
  let bytes = new TextEncoder().encode(JSON.stringify(shareable(state)));
  if (!window.CompressionStream || !window.DecompressionStream)
    throw Error("브라우저 업데이트 필요");
  let stream = new Blob([bytes])
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  let array = new Uint8Array(await new Response(stream).arrayBuffer()),
    s = "";
  for (let i = 0; i < array.length; i += 8192)
    s += String.fromCharCode(...array.subarray(i, i + 8192));
  return btoa(s);
}
async function unpack(s) {
  const bytes = Uint8Array.from(atob(s), (x) => x.charCodeAt(0));
  return JSON.parse(
    await new Response(
      new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
    ).text(),
  );
}
async function syncNow() {
  clearTimeout(syncTimer);
  if (!connected()) {
    scheduleSync();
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
  const editing = () => box.open && !box.querySelector("#syncPanel");
  if (editing()) {
    scheduleSync(3500);
    return;
  }
  syncBusy = true;
  showSync("동기화 중");
  try {
    const token = localStorage.GIST_SYNC_TOKEN;
    const api = async (path, opts = {}) => {
      if (!connected() || localStorage.GIST_SYNC_TOKEN !== token)
        throw Error("인증 변경됨");
      let res = await fetch("https://api.github.com/" + path, {
        ...opts,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(23000),
        headers: {
          Authorization: "Bearer " + token,
          Accept: "application/vnd.github+json",
          ...(opts.body ? { "Content-Type": "application/json" } : {}),
        },
      });
      if (!res.ok)
        throw Error(
          "GitHub " +
            res.status +
            ([401, 403].includes(res.status)
              ? " · 인증 및 Gist 권한 확인"
              : ""),
        );
      return res.json();
    };
    const { spaces, sources } = await getTargets(api);
    const device = localStorage.dk14Device || crypto.randomUUID();
    localStorage.dk14Device = device;
    const file = "device-" + device + ".gz64",
      target = spaces[0].id;
    let remote = [],
      own,
      deviceCount = 0,
      imported = {};
    const readSpace = async (id) => {
      let body = requireOwner(await api("gists/" + id));
      if (body.truncated || body.id !== id)
        throw Error("저장소 전체 확인 필요");
      return body;
    };
    for (let item of [...sources, ...spaces]) {
      const isSource = sources.includes(item);
      if (isSource && localStorage["dkRead" + item.id] === item.updated_at)
        continue;
      const body = await readSpace(item.id);
      if (!isSource && !body.files[markerFile])
        throw Error("저장소 형식 불일치");
      for (let [k, f] of Object.entries(body.files)) {
        let zipped = /^device-[a-f0-9-]+\.gz64$/.test(k);
        if (
          isSource
            ? !/^(workout_backup|dkfit13|dkfit14-[a-f0-9-]+)\.json$/.test(k)
            : !zipped
        )
          continue;
        if (f.truncated || !f.content) throw Error("백업 파일 용량 확인 필요");
        if (zipped) deviceCount++;
        if (item.id === target && k === file) own = f.content;
        let raw = zipped ? await unpack(f.content) : JSON.parse(f.content);
        if (
          isSource &&
          k === "workout_backup.json" &&
          !raw?.data?.dk_os_v121_logs &&
          !Array.isArray(raw?.logs)
        )
          continue;
        let data = normalize(raw);
        if (!isSource || raw.version === 14) data.session = raw.session || {};
        remote.push(data);
      }
      if (isSource) imported["dkRead" + item.id] = item.updated_at;
    }
    if (editing() || blocked) {
      syncPending = true;
      return;
    }
    let start = rev,
      state = S;
    for (let data of remote) state = combine(state, data);
    let content = await pack(state);
    if (content.length > 915000) throw Error("백업 파일 분할 필요");
    if (start !== rev || editing()) {
      syncPending = true;
      return;
    }
    if (JSON.stringify(shareable(state)) !== JSON.stringify(shareable(S))) {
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
    let savedRev = rev;
    if (own !== content) {
      await api("gists/" + target, {
        method: "PATCH",
        body: JSON.stringify({ files: { [file]: { content } } }),
      });
      const checked = await readSpace(target);
      if (checked.files[file]?.content !== content)
        throw Error("원격 재검증 대기");
      if (!own) deviceCount++;
    }
    if (rev !== savedRev || (syncPending && blocked)) {
      syncPending = true;
      return;
    }
    for (let [k, v] of Object.entries(imported)) localStorage[k] = v;
    const note =
      new Date().toLocaleString("ko-KR") +
      " · " +
      S.logs.length.toLocaleString() +
      "세트 확인 · 기기 파일 " +
      deviceCount +
      "개";
    if (!connected() || localStorage.GIST_SYNC_TOKEN !== token)
      throw Error("인증 변경됨");
    localStorage.dkProof = note;
    pairing.synced(token);
    const el = document.querySelector("#checkInfo");
    if (el) el.textContent = note;
    showSync(
      Object.keys(S.pendingSet || {}).length ? "겹친 세트 확인" : "동기화 완료",
    );
  } catch (e) {
    showSync(
      "기기 저장 · " +
        (/^(GitHub|본인|기존|저장소|브라우저|백업|원격|동일한|기록|목표)/.test(
          e.message,
        )
          ? e.message
          : "다시 연결 중"),
    );
  } finally {
    syncBusy = false;
    if (syncPending) {
      syncPending = false;
      scheduleSync(800);
    }
  }
}
function startSync() {
  // A just-saved set may still be in transit when the other device wakes.
  let follow;
  function catchUp() {
    clearTimeout(follow);
    if (document.hidden) {
      if (connected() && !syncBusy) syncNow();
      return;
    }
    scheduleSync(50);
    follow = setTimeout(() => {
      if (!document.hidden && connected()) syncNow();
    }, 4200);
  }
  catchUp();
  addEventListener("online", catchUp);
  addEventListener("pageshow", catchUp);
  document.addEventListener("visibilitychange", catchUp);
  setInterval(() => {
    if (!document.hidden && connected()) syncNow();
  }, 30000);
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
          (x.exercise === "plank" ? "초" : "회") +
          (weighted(x) && x.kg ? " · " + x.kg + "kg" : "") +
          "<div class=tools>" +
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
