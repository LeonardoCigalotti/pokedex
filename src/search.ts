// deixa o texto digitado igual o nome da api, ex: "Mr. Mime" vira "mr-mime" e "Farfetch'd" vira "farfetchd"
export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/♀/g, '-f')
    .replace(/♂/g, '-m')
    .replace(/[.'’:]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

export function levenshtein(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

// ordem dos resultados: nome igual, depois comeca com, depois contem, depois os com erro de digitacao
export function suggest<T extends { name: string }>(query: string, items: T[], limit = 8): T[] {
  const q = normalize(query);
  if (!q) return [];
  const maxDist = Math.max(1, Math.floor(q.length / 3));
  const scored: { item: T; score: number }[] = [];
  for (const item of items) {
    const n = item.name;
    let score: number;
    if (n === q) score = 0;
    else if (n.startsWith(q)) score = 1;
    else if (n.includes(q)) score = 2;
    else {
      // compara com o nome todo e com o comeco dele, assim acha mesmo se digitou so metade e errou
      const d = Math.min(levenshtein(q, n), levenshtein(q, n.slice(0, q.length)) + 1);
      if (d > maxDist) continue;
      score = 3 + d;
    }
    scored.push({ item, score });
  }
  return scored
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((s) => s.item);
}
