/**
 * 语法页：左边一列篇目卡，右边把选中的那篇摊成成品正文。
 *
 * 稿子的来源见 `grammar.data.ts`：把 `*.nobject.json` 原样放进
 * `web/assets/grammar/` 就会自动变成一张卡，顺序与标题也都由文件名推出来。
 * 这里只管交互（选哪篇、切篇时把正文滚回顶部）与版面，渲染细节分别在
 * `GrammarDocView` / `GrammarRender` / `SyntaGraph` 里。
 *
 * 左列最后一张「workbuddy链接版」是旧入口的收容所：首页那张合并卡现在直接跳这里，
 * 当年那十条 workbuddy 链接原样收在这一页里（见 `grammar.links.ts`），点开右边
 * 就排成十张跳转卡。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiExternalLinkLine,
} from "@remixicon/react";
import DotBackground from "../../components/DotBackground/DotBackground.tsx";
import ScrollArea from "../../components/ScrollArea/ScrollArea.tsx";
import type { ScrollAreaRef } from "../../components/ScrollArea/ScrollArea.tsx";
import GrammarDocView from "./GrammarDocView";
import { grammarDocs } from "./grammar.data";
import { grammarLinkItems } from "./grammar.links";
import { loadVocabulary } from "./grammar.vocabulary";
import styles from "./GrammarPage.module.scss";

/** 左列那张「workbuddy链接版」的 key：和稿子文件路径不会撞 */
const WORKBUDDY_KEY = "workbuddy";

/** 旧入口的十张跳转卡：点任意一条在新标签页打开 */
const WorkbuddyLinks = () => (
  <article className={styles.article}>
    <h2 className={styles.docTitle}>workbuddy链接版</h2>
    <p className={styles.linkNote}>
      这十篇仍挂在 workbuddy 上，与上面渲染出来的稿子内容一致；点任意一条在新标签页打开。
    </p>

    <div className={styles.linkGrid}>
      {grammarLinkItems.map((item) => (
        <a
          key={item.href}
          className={styles.linkCard}
          href={item.href}
          target="_blank"
          rel="noreferrer"
        >
          <span className={styles.linkTitle}>{item.title}</span>
          <RiArrowRightLine size={18} className={styles.linkIcon} />
        </a>
      ))}
    </div>
  </article>
);

const GrammarPage = () => {
  /** 当前选中的篇目（默认第一篇） */
  const [activeKey, setActiveKey] = useState(grammarDocs[0]?.key ?? "");
  /** 稿纸那层滚动框：切篇要把它滚回顶部 */
  const paperRef = useRef<ScrollAreaRef | null>(null);

  /** 词表与页面一起预热：拉到之后各枚语块自己换字 */
  useEffect(() => {
    void loadVocabulary();
  }, []);

  /** 切篇：换正文，并把右边那块滚回顶部（上一片可能已经滚到中间了） */
  const selectDoc = useCallback((key: string) => {
    setActiveKey(key);
    /*
     * 桌面是 OverlayScrollbars 的视口、触屏是宿主自己，组件内部统一成
     * `scrollElement()`，这里不用关心是哪一种。
     */
    const viewport = paperRef.current?.scrollElement();
    if (viewport) viewport.scrollTop = 0;
  }, []);

  const isWorkbuddy = activeKey === WORKBUDDY_KEY;
  const activeDoc = isWorkbuddy
    ? undefined
    : (grammarDocs.find((doc) => doc.key === activeKey) ?? grammarDocs[0]);

  return (
    <div className={styles.page}>
      <DotBackground />

      <div className={styles.shell}>
        <header className={styles.header}>
          <Link to="/" className={styles.back} aria-label="返回首页">
            <RiArrowLeftLine size={20} />
          </Link>
          <h1 className={styles.heading}>自由语语法</h1>
        </header>

        <div className={styles.body}>
          {/* 左列自己滚：篇目再多也不把整页撑出去 */}
          <ScrollArea className={styles.sidebar}>
            <nav className={styles.sidebarList} aria-label="语法篇目">
              {grammarDocs.map((doc) => {
                const active = doc.key === activeDoc?.key;
                return (
                  <button
                    key={doc.key}
                    type="button"
                    className={`${styles.card} ${active ? styles.cardActive : ""}`}
                    aria-current={active ? "true" : undefined}
                    onClick={() => selectDoc(doc.key)}
                  >
                    <span className={styles.cardTitle}>{doc.title}</span>
                  </button>
                );
              })}

              {/* 稿子与旧入口之间留一道浅线：前者是站内渲染，后者是外链 */}
              {grammarDocs.length > 0 && (
                <span className={styles.sidebarDivider} aria-hidden="true" />
              )}

              <button
                type="button"
                className={`${styles.card} ${styles.cardAux} ${
                  isWorkbuddy ? styles.cardActive : ""
                }`}
                aria-current={isWorkbuddy ? "true" : undefined}
                onClick={() => selectDoc(WORKBUDDY_KEY)}
              >
                <span className={styles.cardIcon}>
                  <RiExternalLinkLine size={14} />
                </span>
                <span className={styles.cardTitle}>workbuddy链接版</span>
              </button>
            </nav>
          </ScrollArea>

          {/* 右栏也自己滚：页头与左列固定，读长文时始终知道自己在哪一篇 */}
          <ScrollArea ref={paperRef} className={styles.paper}>
            <main className={styles.paperMain}>
              {isWorkbuddy ? (
                <WorkbuddyLinks />
              ) : activeDoc ? (
                /* key 换篇即重挂：正文里的关系图不必自己处理「换了一棵树」 */
                <GrammarDocView key={activeDoc.key} doc={activeDoc} />
              ) : (
                <div className={styles.empty}>
                  <p className={styles.emptyTitle}>还没有语法稿</p>
                  <p className={styles.emptyNote}>
                    把
                    <code className={styles.code}>nobject</code>
                    稿子原样放进
                    <code className={styles.code}>web/assets/grammar/</code>
                    {"，刷新后就会出现在左边。"}
                  </p>
                  <p className={styles.emptyFile}>
                    自由语语法 — xxx.nobject.json
                  </p>
                </div>
              )}
            </main>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
};

export default GrammarPage;
