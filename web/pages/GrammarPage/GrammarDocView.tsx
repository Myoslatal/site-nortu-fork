/**
 * 一篇语法稿的成品形态：标题 + 正文。
 * 正文一块一块摊：段落交给 `RenderSegments`，段落语块直接摊成正文，
 * 语法树块画成关系图。块与块之间就是「换行」——模型里没有换行符，换行即换块。
 */
import styles from "./GrammarPage.module.scss";
import type { GrammarDoc } from "./grammar.data";
import { RenderChip, RenderSegments } from "./GrammarRender";
import SyntaGraph from "./SyntaGraph";

const GrammarDocView = ({ doc }: { doc: GrammarDoc }) => (
  <article className={styles.article}>
    <h2 className={styles.docTitle}>{doc.title}</h2>

    <div className={styles.doc}>
      {doc.blocks.map((block, blockIndex) => (
        <div key={blockIndex} className={styles.block}>
          {block.type === "nortu" ? (
            <RenderChip tokens={block.data.tokens} />
          ) : block.type === "syntanode" ? (
            <SyntaGraph node={block.data.node} />
          ) : (
            <RenderSegments segments={block.data.segments} />
          )}
        </div>
      ))}
    </div>
  </article>
);

export default GrammarDocView;
