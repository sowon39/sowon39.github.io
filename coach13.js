function coach(w, v) {
  let old = S.logs
    .filter((l) => l.exercise === w.id && l.date < today)
    .sort((a, b) => b.date.localeCompare(a.date));
  let dates = [...new Set(old.map((l) => l.date))],
    recent = dates
      .slice(0, 2)
      .map((date) => old.filter((l) => l.date === date));
  let last = recent[0] || [],
    prev = last.map((l) => l.repActual ?? "–").join(" · "),
    unit = w.id === "plank" ? "초" : "회";
  const say = (text, change) => ({
    prev: last.length
      ? dates[0].slice(5) +
        "　" +
        prev +
        unit +
        (weighted(w) && last[0].kg ? " · " + last[0].kg + "kg" : "")
      : "",
    text,
    change,
  });
  if (!last.length)
    return say("오늘은 기본 목표로 시작하고 실제 수행한 만큼 기록하세요.");
  if (last.some((l) => l.effort === "통증"))
    return say("지난번 통증을 기록했어요. 불편하면 이 운동은 건너뛰세요.");
  if (last.some((l) => l.effort === "힘듦" || l.effort === "한계"))
    return say(
      "지난번 강도가 높았어요. 오늘은 여유가 없으면 한 세트 줄여 보세요.",
      v.set > 1 ? { set: v.set - 1 } : null,
    );
  if (weighted(w) && v.kg === 0 && last[0].kg)
    return say("지난번 중량을 불러올까요?", { kg: last[0].kg });
  if (!last.every((l) => l.repActual != null))
    return say("실제 수행 횟수를 남기면 다음 운동과 비교할 수 있어요.");
  if (last.some((l) => l.repActual < v.rep))
    return say(
      "지난번에 목표에 못 미친 세트가 있어요. 이번엔 같은 목표로 진행하세요.",
    );
  const easy =
    recent.length === 2 &&
    recent.every(
      (group) =>
        group.length === v.set &&
        group.every(
          (l) =>
            (!weighted(w) || l.kg === v.kg) &&
            l.repActual >= v.rep &&
            l.effort === "여유" &&
            l.plannedRep === v.rep,
        ),
    );
  if (!easy || unit === "초")
    return say("자세가 안정적이고 여유가 남으면 완료 후 ‘여유’를 선택하세요.");
  if (weighted(w) && v.kg >= 5 && v.rep >= w.rep + 2)
    return say("두 번 연속 여유 있게 마쳤어요. 총중량만 0.5kg 높여 볼까요?", {
      kg: v.kg + 0.5,
    });
  if (v.rep < w.rep + 3)
    return say(
      "두 번 연속 여유 있게 마쳤어요. 이번엔 한 세트당 1회 더 해볼까요?",
      { rep: v.rep + 1 },
    );
  if (v.set < 4)
    return say(
      "두 번 연속 여유가 있었어요. 시간이 충분하면 한 세트 추가할까요?",
      { set: v.set + 1 },
    );
  return say("목표를 안정적으로 채웠어요. 오늘은 같은 강도로 진행하세요.");
}
