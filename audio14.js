// Recorded Korean cues, aligned to silence between sentences.
const boundaries = [
  0.1, 1.72, 4.51, 6.82, 8.06, 10.68, 13.47, 15.36, 17.36, 20.08, 22.85, 24.96,
  28.06,
];
let packet,
  source,
  playGeneration = 0;
function fetchCues() {
  if (!packet)
    packet = fetch("ko14.mp3")
      .then((r) => {
        if (!r.ok) throw Error();
        return r.arrayBuffer();
      })
      .then((buf) => audio.decodeAudioData(buf))
      .catch(() => {
        packet = null;
        return null;
      });
  return packet;
}
function cancelCues() {
  playGeneration++;
  if (source) {
    source.onended = null;
    try {
      source.stop();
    } catch {}
    source = null;
  }
}
function clipFor(t) {
  if (t.includes("코칭을 켰")) return 0;
  if (t.includes("준비") || t.includes("선택한") || t.includes("시작합니다"))
    return 1;
  if (t.includes("늘렸")) return 7;
  if (t.includes("세트 완료")) return last()?.set % 2 === 0 ? 10 : 2;
  if (t.includes("10초 남")) return 3;
  if (t.includes("통증")) return 8;
  if (t.includes("마쳤")) return 9;
  if (t.includes("멈춥")) return 6;
  if (t.includes("휴식 끝")) return count() + 1 === val().set ? 11 : 4;
  return 5;
}
async function playCue(t) {
  enable();
  if (!audio) return statusVoice("오디오를 사용할 수 없습니다.");
  cancelCues();
  const ticket = playGeneration,
    index = clipFor(t);
  statusVoice("기본 음성 준비 중");
  try {
    let data = await fetchCues();
    if (ticket !== playGeneration) return;
    if (!data || audio.state !== "running") throw Error();
    let node = audio.createBufferSource(),
      gain = audio.createGain(),
      at = audio.currentTime + 0.06;
    source = node;
    node.buffer = data;
    gain.gain.value = S.volume ?? 0.92;
    node.connect(gain).connect(audio.destination);
    node.onended = () => {
      if (ticket === playGeneration) {
        source = null;
        statusVoice("기본 음성 재생 완료");
      }
    };
    node.start(
      at,
      boundaries[index],
      boundaries[index + 1] - boundaries[index],
    );
    statusVoice("기본 음성 재생 중");
  } catch {
    statusVoice("기본 음성 재생 실패 · 네트워크와 미디어 음량을 확인하세요.");
  }
}
document.addEventListener(
  "pointerdown",
  () => {
    enable();
    if (audio && S?.voice) fetchCues();
  },
  { passive: true },
);
function volumeControls() {
  return (
    '<label class="row dialogrow">음성 크기<input type=range min=10 max=100 value="' +
    Math.round((S.volume ?? 0.92) * 100) +
    '" onchange="S.volume=this.value/100;save();say(\x27선택한 목소리입니다.\x27,true)"></label><label class="row dialogrow">효과음 크기<input type=range min=5 max=100 value="' +
    Math.round((S.fxLevel ?? 0.7) * 100) +
    '" onchange="S.fxLevel=this.value/100;save();beep()"></label>'
  );
}
