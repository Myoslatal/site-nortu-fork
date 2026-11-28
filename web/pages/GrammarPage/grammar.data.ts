/**
 * 语法稿的数据来源：`web/assets/grammar/*.nobject.json`。
 *
 * 放稿子的方式就一条：把 `自由语语法 — xxx.nobject.json` **原样**放进
 * `web/assets/grammar/`，刷新页面就多一张卡。
 * 文件名不用改、内容不用动——卡片标题就是从文件名里剥掉「自由语语法 — 」和
 * `.nobject.json` 后缀得来的。
 *
 * 用 `import.meta.glob` 在构建时一次性收进来（eager + default）：文件跟着 bundle 走，
 * 没有运行时请求，也就不存在「路径写错就整页空白」的问题。
 *
 * 一份稿子都没放时，页面显示一条空态提示（见 GrammarPage），不会报错。
 */
import type { Block, NobjectFile } from "./grammar.type";

export interface GrammarDoc {
  /** 文件路径，用作列表 key（同一篇稿子只可能有一个文件） */
  key: string;
  /** 篇目名：文件名去掉前缀与后缀 */
  title: string;
  blocks: Block[];
}

const modules = import.meta.glob("../../assets/grammar/*.nobject.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

/**
 * 篇目顺序：先按首页「自由语语法」弹窗里那十篇的次序排，再放后来补的几篇。
 * 不在表里的新稿子一律排在末尾、按篇名排——所以以后加文件不用回来改这张表。
 */
const ORDER = [
  "语块",
  "“动词时态”",
  "主宾 主被动",
  "uv",
  "使动",
  "更 最 倍",
  "能 可能",
  "数字",
  "ud、xu从句",
  "xuz“从句”",
  "o' ons",
  "单复数",
  "“时间状语从句”",
  "其他“状语从句”",
  "语块组合一般规则",
  "疑问句",
];

const TITLE_PREFIX = /^自由语语法\s*[—–-]\s*/;
const FILE_SUFFIX = /\.nobject\.json$/i;

/** `.../自由语语法 — 使动.nobject.json` → `使动` */
const topicOfPath = (path: string): string => {
  const name = path.slice(path.lastIndexOf("/") + 1);
  return name.replace(FILE_SUFFIX, "").replace(TITLE_PREFIX, "").trim();
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** 只认 `{ type: "nobject", data: { blocks: [...] } }` 这个信封 */
const isNobjectFile = (value: unknown): value is NobjectFile =>
  isRecord(value) &&
  value.type === "nobject" &&
  isRecord(value.data) &&
  Array.isArray(value.data.blocks);

const KNOWN_BLOCK_TYPES = new Set(["text", "nortu", "syntanode"]);

/** 块这一层只校验类型与 data 存在：再往下是稿件落盘时写好的，可信 */
const isBlock = (value: unknown): value is Block =>
  isRecord(value) &&
  typeof value.type === "string" &&
  KNOWN_BLOCK_TYPES.has(value.type) &&
  isRecord(value.data);

const byOrder = (a: GrammarDoc, b: GrammarDoc): number => {
  const ai = ORDER.indexOf(a.title);
  const bi = ORDER.indexOf(b.title);

  if (ai !== -1 && bi !== -1) return ai - bi;
  if (ai !== -1) return -1;
  if (bi !== -1) return 1;

  return a.title.localeCompare(b.title, "zh-Hans-CN");
};

export const grammarDocs: GrammarDoc[] = Object.entries(modules)
  .flatMap(([path, value]): GrammarDoc[] => {
    if (!isNobjectFile(value)) return [];

    const blocks = value.data.blocks.filter(isBlock);
    if (blocks.length === 0) return [];

    return [{ key: path, title: topicOfPath(path), blocks }];
  })
  .sort(byOrder);
