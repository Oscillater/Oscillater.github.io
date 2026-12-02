/**
 * 确定性伪随机：由字符串种子生成一个 0~1 的序列。
 *
 * 首页那几处波浪的相位都靠它：同一个种子每次构建、每次 hydrate 都得到同一条波形，
 * 所以 SSR 和客户端不会打架，热更新也不会让图形跳变。
 */
function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function seededRandom(seed: string): () => number {
  let state = hashString(seed) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
