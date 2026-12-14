// Проверка ответа на вопрос перед отправлением.
export function normalizeAnswer(s) {
  return String(s ?? '').toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]/gu, '');
}

// Верно, если в ответе есть хотя бы одна из принятых основ («затм» → «солнечное затмение!»).
export function isCorrectAnswer(input, accept) {
  const n = normalizeAnswer(input);
  if (!n) return false;
  return (accept || []).some(a => {
    const k = normalizeAnswer(a);
    return k.length > 0 && n.includes(k);
  });
}

// 0 ошибок — без подсказки, 1–2 — первая, с третьей — вторая (если есть).
export function hintFor(wrong, hints) {
  if (!wrong || !hints?.length) return null;
  return wrong >= 3 ? hints[1] ?? hints[0] : hints[0];
}
