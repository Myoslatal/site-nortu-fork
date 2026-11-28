/**
 * 语块里那些负数 token 的预设：标点字形 + 前后要不要空格。
 *
 * 这张表是全站唯一的标点排版口径：所有稿子都按它排，改表等于改全站，
 * 别单独为某一篇调。id 取值与稿子里落盘的负 id 一一对应，不要重排。
 */

export interface SymbolInfo {
  /** 这个符号之后补不补空格 */
  hasSpaceBehind: boolean;
  /** 这个符号之前补不补空格 */
  hasSpaceAhead: boolean;
  value: string;
}

export const SYMBOL_ID_TO_INFO: Record<number, SymbolInfo> = {
  [-101]: { hasSpaceBehind: true, hasSpaceAhead: false, value: "," },
  [-102]: { hasSpaceBehind: true, hasSpaceAhead: false, value: "." },
  [-103]: { hasSpaceBehind: true, hasSpaceAhead: false, value: "!" },
  [-104]: { hasSpaceBehind: true, hasSpaceAhead: false, value: "?" },
  [-105]: { hasSpaceBehind: true, hasSpaceAhead: false, value: ";" },
  [-106]: { hasSpaceBehind: true, hasSpaceAhead: false, value: ":" },
  // 引号：开号后面紧贴、闭号前面紧贴（`said “yyy”`）
  [-108]: { hasSpaceBehind: false, hasSpaceAhead: true, value: "“" },
  [-109]: { hasSpaceBehind: true, hasSpaceAhead: false, value: "”" },
  // 破折号 / 斜杠：两侧都紧贴（`a—b`、`a/b`）
  [-110]: { hasSpaceBehind: false, hasSpaceAhead: false, value: "—" },
  [-111]: { hasSpaceBehind: false, hasSpaceAhead: false, value: "/" },
  [-112]: { hasSpaceBehind: false, hasSpaceAhead: false, value: "\\" },
  // 同字形、但原文里两侧带空格的写法（`a / b`）：各占一个 id，排版时两侧都补空格
  [-113]: { hasSpaceBehind: true, hasSpaceAhead: true, value: "/" },
  [-114]: { hasSpaceBehind: true, hasSpaceAhead: true, value: "\\" },
  // 圆括号 / 方括号
  [-115]: { hasSpaceBehind: false, hasSpaceAhead: true, value: "(" },
  [-116]: { hasSpaceBehind: true, hasSpaceAhead: false, value: ")" },
  [-117]: { hasSpaceBehind: false, hasSpaceAhead: true, value: "[" },
  [-118]: { hasSpaceBehind: true, hasSpaceAhead: false, value: "]" },
  [-119]: { hasSpaceBehind: true, hasSpaceAhead: false, value: "..." },
  [-120]: { hasSpaceBehind: false, hasSpaceAhead: false, value: "~" },
  // 直角引号 ｢｣ / 单书名号 ‹›
  [-121]: { hasSpaceBehind: false, hasSpaceAhead: true, value: "｢" },
  [-122]: { hasSpaceBehind: true, hasSpaceAhead: false, value: "｣" },
  [-123]: { hasSpaceBehind: false, hasSpaceAhead: true, value: "‹" },
  [-124]: { hasSpaceBehind: true, hasSpaceAhead: false, value: "›" },
};

/** 粘合标记：连上两侧就紧贴，且字符本身不显示（`nuo` + `·s` → `nuos`） */
export const JOIN_MARK = "·";

/** 边界上两格共用同一枚的 `'`（`o'` + `'d` → `o'd`） */
export const SHARED_APOSTROPHE = "'";
