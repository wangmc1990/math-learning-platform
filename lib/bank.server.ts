import fs from 'fs';
import path from 'path';
import type { Question } from './questions';

type Cache = { mtimeMs: number; questions: Question[] };

let cache: Cache | null = null;

function bankDir(): string {
  return path.join(process.cwd(), 'data', 'bank');
}

/**
 * 读取 data/bank/*.json 题库（运行时读取，不打包进前端 bundle）。
 * 补题只需向 data/bank/ 放入 JSON 文件，不需要重新构建。
 */
export function loadBank(): Question[] {
  const dir = bankDir();
  let files: string[] = [];
  try {
    files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .sort();
  } catch {
    return [];
  }
  if (files.length === 0) return [];

  let mtimeMs = 0;
  for (const f of files) {
    try {
      mtimeMs = Math.max(mtimeMs, fs.statSync(path.join(dir, f)).mtimeMs);
    } catch {
      /* ignore */
    }
  }
  if (cache && cache.mtimeMs === mtimeMs) return cache.questions;

  const questions: Question[] = [];
  for (const f of files) {
    try {
      const raw = fs.readFileSync(path.join(dir, f), 'utf8');
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) questions.push(...(arr as Question[]));
    } catch (e) {
      console.error('[bank] failed to parse', f, e);
    }
  }
  cache = { mtimeMs, questions };
  return questions;
}
