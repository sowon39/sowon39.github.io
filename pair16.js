// Pair only two present devices. No link, persistence of private keys or external QR service.
const pairing = (() => {
  let flow, verifiedToken;
  function synced(token) {
    verifiedToken = token;
  }
  function forget() {
    verifiedToken = undefined;
  }
  const fineNote =
    "새 기기에 기존 인증 전체가 저장됩니다. GitHub가 세부 권한 목록을 앱에 제공하지 않으므로 다른 권한도 함께 전달될 수 있어요.";

  const enc = new TextEncoder(),
    algo = { name: "RSA-OAEP", hash: "SHA-256" };
  const b64 = (b) =>
    btoa(String.fromCharCode(...new Uint8Array(b)))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "");
  const unpack64 = (s) =>
    Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) =>
      c.charCodeAt(0),
    );
  const stop = (s) => s?.getTracks().forEach((t) => t.stop());
  function clear() {
    if (!flow) return;
    stop(flow.stream);
    clearInterval(flow.timer);
    clearInterval(flow.frame);
    flow = null;
  }
  const current = (x) => x === flow && box.open && Date.now() < x.until;
  const note =
    "두 기기 모두 이 계정의 모든 Gist를 읽고 수정할 수 있어요. 본인 기기에서만 진행하세요. 연결 해제는 이 기기의 저장값만 지우며 GitHub에서 권한을 취소하면 두 기기 모두 중지됩니다.";
  function page(body) {
    modal('<section class="pair16">' + body + "</section>");
    box.scrollTop = 0;
  }
  function fail(x, msg) {
    if (x !== flow) return;
    clear();
    if (box.open)
      page(
        "<h2>연결을 마치지 못했어요</h2><p>" +
          esc(msg) +
          "</p>" +
          btn("다시 시작", "pairing.home()", "chip") +
          btn("설정", "settings()"),
      );
  }
  function home() {
    clear();
    page(
      "<h2>QR로 기기 연결</h2><p>두 기기에서 DK FIT를 열고 역할을 선택하세요.</p>" +
        btn("새 기기에서 QR 만들기", "pairing.start(false)", "primary") +
        btn("기존 기기로 QR 읽기", "pairing.start(true)", "pairSource") +
        "<small>새 기기에 표시된 QR과 숫자를 기존 기기에서 확인한 다음, 새 기기로 응답 QR을 읽으세요. 연결 후에는 자동으로 동기화됩니다.</small><p>" +
        note +
        "</p>" +
        btn("설정으로", "settings()"),
    );
  }
  async function check(token, send) {
    const res = await fetch("https://api.github.com/user", {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      redirect: "error",
      credentials: "omit",
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok || (await res.json()).id !== ownerNumber) throw Error("owner");
    const scopes = res.headers.get("X-OAuth-Scopes")?.trim();
    if (scopes === "gist") return false;
    if (scopes || !token.startsWith("github_pat_")) throw Error("scope");
    // For fine-grained PATs, the API does not enumerate other grants.
    // Require a verified DK FIT sync in this session and explicit confirmation on both devices.
    if (send && verifiedToken !== token) throw Error("sync");
    return true;
  }
  function problem(e) {
    return e.message === "sync"
      ? "이 기기에서 아직 동기화가 확인되지 않았어요. 설정에서 ‘지금 확인’을 눌러 동기화를 마친 뒤 다시 시도하세요."
      : e.message === "scope"
        ? "Gist 전용 권한만 연결할 수 있어요. 기존 인증은 그대로 유지됩니다."
        : e.message === "owner"
          ? "기존 GitHub 계정과 인증 만료 여부를 확인하세요."
          : "인터넷 연결과 브라우저 지원 여부를 확인하세요.";
  }
  async function number(req) {
    const digest = await crypto.subtle.digest("SHA-256", enc.encode(req));
    return String(new DataView(digest).getUint32(0) % 1000000).padStart(6, "0");
  }
  function showQR(x, txt, heading, body) {
    if (!current(x)) return;
    page(
      "<h2>" +
        heading +
        '</h2><canvas aria-label="기기 연결 QR"></canvas><div id=valid16></div>' +
        body,
    );
    return makeQR(box.querySelector("canvas"), txt, {
      errorCorrectionLevel: "M",
      scale: 6,
      margin: 4,
    });
  }
  async function start(send) {
    if (window.top !== window.self || !window.isSecureContext)
      return page("<p>DK FIT를 브라우저에서 직접 열어 주세요.</p>");
    clear();
    const x = (flow = { send, until: Date.now() + 180000 });
    x.timer = setInterval(() => {
      if (!current(x))
        return fail(x, "유효시간이 끝났어요. 새 QR로 다시 연결하세요.");
      const t = box.querySelector("#valid16");
      if (t)
        t.textContent = fmt(Math.ceil((x.until - Date.now()) / 1000)) + " 남음";
    }, 300);
    page("<h2>" + (send ? "기존 연결 확인 중" : "일회용 QR 준비 중") + "</h2>");
    try {
      if (send) {
        if (!connected())
          return fail(
            x,
            "동기화가 연결된 기기에서 QR을 읽어 주세요. 두 기기 모두 연결이 없다면 먼저 한 기기에서 GitHub 인증이 필요해요.",
          );
        x.fine = await check(localStorage.GIST_SYNC_TOKEN, true);
        if (current(x)) scan();
      } else {
        const keys = await crypto.subtle.generateKey(
          {
            ...algo,
            publicExponent: new Uint8Array([1, 0, 1]),
            modulusLength: 2048,
          },
          false,
          ["encrypt", "decrypt"],
        );
        x.secret = keys.privateKey;
        x.req = [
          "DK16",
          x.until,
          b64(crypto.getRandomValues(new Uint8Array(16))),
          (await crypto.subtle.exportKey("jwk", keys.publicKey)).n,
        ].join(".");
        const code = await number(x.req);
        await showQR(
          x,
          x.req,
          "기존 기기로 읽어 주세요",
          "<strong>" +
            code +
            "</strong><p>기존 기기에 위 번호를 입력하세요. 응답 QR이 나오면 아래 버튼을 누르세요.</p>" +
            btn("응답 QR 읽기", "pairing.scan()", "primary"),
        );
      }
    } catch (e) {
      fail(x, problem(e));
    }
  }
  async function scan() {
    const x = flow;
    if (!x || !current(x)) return;
    page(
      "<h2>" +
        (x.send ? "새 기기의 QR 읽기" : "기존 기기의 응답 읽기") +
        "</h2><video autoplay playsinline muted></video><p id=cam16>카메라를 허용하고 QR 전체를 맞춰 주세요.</p>" +
        btn("카메라 전환", "pairing.flip()", "chip"),
    );
    const camera = (x.attempt = (x.attempt || 0) + 1);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: x.front ? "user" : "environment" } },
        audio: false,
      });
      if (!current(x) || camera !== x.attempt) return stop(stream);
      x.stream = stream;
      const v = box.querySelector("video"),
        canvas = document.createElement("canvas"),
        ctx = canvas.getContext("2d", { willReadFrequently: true });
      v.srcObject = stream;
      v.muted = true;
      await v.play();
      if (!current(x) || camera !== x.attempt) return stop(stream);
      x.frame = setInterval(() => {
        if (!v.videoWidth || !current(x) || v.readyState < 2) return;
        const size = Math.min(v.videoWidth, v.videoHeight),
          n = Math.min(900, size);
        canvas.width = canvas.height = n;
        ctx.drawImage(
          v,
          (v.videoWidth - size) / 2,
          (v.videoHeight - size) / 2,
          size,
          size,
          0,
          0,
          n,
          n,
        );
        const code = scanQR(ctx.getImageData(0, 0, n, n).data, n, n, {
          inversionAttempts: "dontInvert",
        })?.data;
        if (!code) return;
        if (!code.startsWith(x.send ? "DK16." : "DK16R.")) {
          box.querySelector("#cam16").textContent =
            "DK FIT의 올바른 QR을 보여 주세요.";
          return;
        }
        clearInterval(x.frame);
        stop(stream);
        read(x, code);
      }, 230);
    } catch {
      if (current(x) && camera === x.attempt)
        fail(x, "카메라 권한을 허용하고 다시 시작하세요.");
    }
  }
  function flip() {
    if (!flow) return;
    stop(flow.stream);
    clearInterval(flow.frame);
    flow.front = !flow.front;
    scan();
  }
  async function read(x, code) {
    try {
      if (x.send) {
        if (!/^DK16\.\d{13}\.[\w-]{22}\.[\w-]{342}$/.test(code)) throw Error();
        const [, until, , n] = code.split(".");
        if (+until <= Date.now() || +until > Date.now() + 185000) throw Error();
        x.until = Math.min(x.until, +until);
        x.req = code;
        x.pub = await crypto.subtle.importKey(
          "jwk",
          { kty: "RSA", n, e: "AQAB" },
          algo,
          false,
          ["encrypt"],
        );
        x.code = await number(code);
        if (!current(x)) return;
        page(
          '<h2>새 기기 확인</h2><p>지금 내 앞에 있는 새 기기 화면의 숫자 6자리를 입력하세요. 다른 사람이 보낸 번호는 사용하지 마세요.</p><input aria-label="확인 번호" inputmode=numeric maxlength=6 id=pin16 autocomplete=off placeholder="확인 번호 6자리"><p>' +
            note +
            "</p>" +
            (x.fine
              ? "<p>" +
                fineNote +
                "</p><label class=agree16><input type=checkbox id=scope16> 내 운동 백업 전용 인증이며 새 기기와 공유하는 데 동의합니다.</label>"
              : "") +
            btn("이 기기의 Gist 권한 공유", "pairing.approve()", "primary"),
        );
      } else {
        if (!/^DK16R\.[\w-]{342}$/.test(code)) throw Error();
        x.token = new TextDecoder().decode(
          await crypto.subtle.decrypt(
            { name: algo.name, label: enc.encode(x.req) },
            x.secret,
            unpack64(code.split(".")[1]),
          ),
        );
        x.secret = null;
        if (!current(x)) return;
        x.fine = x.token.startsWith("github_pat_");
        page(
          "<h2>자동 동기화를 켤까요?</h2><p>이 브라우저에 기존 기기의 Gist 인증을 저장합니다. 두 기기의 기록과 루틴이 합쳐져요.</p><small>" +
            note +
            "</small>" +
            (x.fine ? "<p>" + fineNote + "</p>" : "") +
            btn("이 기기에 연결", "pairing.approve()", "primary"),
        );
      }
    } catch {
      fail(x, "기기 또는 QR이 일치하지 않아요.");
    }
  }
  async function approve() {
    const x = flow;
    if (!x || !current(x) || x.busy) return;
    if (x.send && box.querySelector("#pin16")?.value !== x.code)
      return fail(x, "확인 번호가 달라서 연결하지 않았어요.");
    if (x.send && x.fine && !box.querySelector("#scope16")?.checked)
      return alert("운동 백업 전용 인증인지 먼저 확인해 주세요.");
    x.busy = true;
    const token = x.send ? localStorage.GIST_SYNC_TOKEN : x.token;
    try {
      if (!token || (x.send && !connected())) throw Error("owner");
      if ((await check(token, x.send)) !== x.fine) throw Error("scope");
      if (!current(x)) return;
      if (x.send) {
        if (!connected() || localStorage.GIST_SYNC_TOKEN !== token)
          throw Error("owner");
        const response = await crypto.subtle.encrypt(
          { name: algo.name, label: enc.encode(x.req) },
          x.pub,
          enc.encode(token),
        );
        await showQR(
          x,
          "DK16R." + b64(response),
          "새 기기로 읽어 주세요",
          "<p>새 기기에서 ‘응답 QR 읽기’를 누르세요. 연결이 끝나면 이 창을 닫으세요.</p>",
        );
      } else {
        if (syncBusy)
          return fail(x, "진행 중인 동기화가 끝나면 다시 연결하세요.");
        localStorage.GIST_SYNC_TOKEN = token;
        localStorage.dk14Pause = "0";
        clear();
        settings();
        box.querySelector("#syncPanel").open = true;
        syncNow();
      }
    } catch (e) {
      fail(x, problem(e));
    }
  }
  document.querySelector("#box").addEventListener("close", () => {
    clear();
    if (box.querySelector(".pair16")) box.replaceChildren();
  });
  addEventListener("pagehide", () => {
    if (flow) {
      clear();
      box.close();
    }
  });
  return { home, start, scan, flip, approve, synced, forget };
})();
