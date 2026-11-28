import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";
import styles from "./Popover.module.scss";

/** 浮层与视口边缘的最小安全距离 */
const VIEWPORT_PADDING = 8;

/** 箭头的边长：45° 方块旋转后，对外露出约 7px */
const ARROW_SIZE = 10;

/** 旋转 45° 后的半宽（size * √2 / 2），用于把箭头整体留在浮层边缘之内 */
const ARROW_HALF = ARROW_SIZE * Math.SQRT1_2;

/** 优先弹出方向：填不下时沿同一条轴翻到对面 */
type PopoverSide = "top" | "bottom" | "left" | "right";

/** 上下弹出（占一列）还是左右弹出（占一行）：决定对齐锚点用哪条轴、箭头画在哪条边上 */
const isVerticalSide = (side: PopoverSide) => side === "top" || side === "bottom";

/**
 * 各方向下箭头要画的两条边（其余两条不画，由 inherit 来的底色盖住浮层的描边接缝）。
 *
 * 45° 顺时针转后，顶点对应原方块的角：上=左上、右=右上、下=右下、左=左下。
 * 键是**浮层自己**在锚点哪一侧（`bottom` 即浮层在下方、箭头朝上）。
 */
const ARROW_EDGE_CLASS: Record<PopoverSide, string> = {
  bottom: styles.arrowBottom,
  top: styles.arrowTop,
  right: styles.arrowRight,
  left: styles.arrowLeft,
};

/**
 * 箭头的定位：沿所在边偏移 `offset`，另一条轴压在浮层边缘上（一半在里、一半在外）。
 * 左右弹出时箭头贴的是左/右缘，故偏移走 `top`。
 */
const arrowEdgeStyle = (side: PopoverSide, offset: number): CSSProperties =>
  isVerticalSide(side)
    ? {
        left: offset,
        ...(side === "bottom"
          ? { top: -ARROW_SIZE / 2 }
          : { bottom: -ARROW_SIZE / 2 }),
      }
    : {
        top: offset,
        ...(side === "right"
          ? { left: -ARROW_SIZE / 2 }
          : { right: -ARROW_SIZE / 2 }),
      };

interface PopoverProps {
  /** 定位锚点：浮层相对该元素的矩形定位 */
  anchorRef: RefObject<HTMLElement | null>;
  /** 是否展示，完全受控（由调用方决定 hover / 点击等触发时机） */
  open: boolean;
  /**
   * 是否带指向锚点的箭头（必传：箭头属于视觉决策，由调用方明确表态，不给默认值）。
   *
   * 箭头用「旋转 45° 的方块」拼，底色与描边色走 `inherit`，即**继承浮层自身的
   * `background-color` / `border-color`**——所以开箭头时配色（含描边）必须写在
   * `className` 上（如词条卡的 `.wordCard`），不能只写在子节点上。
   */
  arrow: boolean;
  /** 优先弹出方向，空间不足时自动翻转 */
  side?: PopoverSide;
  /** 与锚点的间距（不含箭头露出的那截；开箭头时记得把这个值一起放宽） */
  offset?: number;
  /**
   * 沿「与弹出方向垂直的那条轴」如何对齐锚点：
   * 上下弹出时是水平轴（`start` 与锚点左缘齐平，`center` 以锚点水平中轴居中），
   * 左右弹出时是垂直轴（`start` 与锚点上缘齐平，`center` 以锚点垂直中轴居中）。
   */
  align?: "start" | "center";
  /** 浮层容器的附加类名（视觉样式由调用方决定，组件本身只有定位与层级） */
  className?: string;
  children: ReactNode;
}

/**
 * 无样式浮层：portal 到 body，基于锚点矩形定位，自动翻转、可选居中与贴边修正。
 * 定位在 layout 阶段同步完成，不会先渲染到 (0,0) 再跳位，hover 时立即出现在正确位置。
 *
 * 层级取 70：高于页面里的普通内容，低于弹窗那几层（100）——词条卡只出现在正文里，
 * 不落进弹窗内部。
 */
const Popover = ({
  anchorRef,
  open,
  arrow,
  side = "bottom",
  offset = 8,
  align = "start",
  className = "",
  children,
}: PopoverProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    /** 实际生效的方向（可能被翻转，箭头要跟着换边） */
    side: PopoverSide;
    /** 箭头沿所在边的偏移：左右弹出时相对浮层上缘，上下弹出时相对浮层左缘 */
    arrowOffset: number;
  } | null>(null);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }

    const update = () => {
      const anchor = anchorRef.current;
      const content = contentRef.current;
      if (!anchor || !content) return;

      const rect = anchor.getBoundingClientRect();
      const width = content.offsetWidth;
      const height = content.offsetHeight;
      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;

      // 优先方向放不下时翻到另一侧（只沿同一条轴翻，不会从上下跑到左右）
      let resolvedSide = side;
      if (side === "top" && rect.top - offset - height < VIEWPORT_PADDING) {
        resolvedSide = "bottom";
      } else if (
        side === "bottom" &&
        rect.bottom + offset + height > viewportH - VIEWPORT_PADDING
      ) {
        resolvedSide = "top";
      } else if (
        side === "right" &&
        rect.right + offset + width > viewportW - VIEWPORT_PADDING
      ) {
        resolvedSide = "left";
      } else if (
        side === "left" &&
        rect.left - offset - width < VIEWPORT_PADDING
      ) {
        resolvedSide = "right";
      }

      // 沿弹出方向的贴边距离
      const rawTop =
        resolvedSide === "bottom"
          ? rect.bottom + offset
          : resolvedSide === "top"
            ? rect.top - offset - height
            : // 左右弹出时垂直方向不受限，按 align 对齐：居中即把锚点中轴当作浮层中轴
              align === "center"
              ? rect.top + (rect.height - height) / 2
              : rect.top;
      const rawLeft =
        resolvedSide === "right"
          ? rect.right + offset
          : resolvedSide === "left"
            ? rect.left - offset - width
            : align === "center"
              ? rect.left + (rect.width - width) / 2
              : rect.left;
      // 水平贴边 + 垂直兜底，保证浮层完整可见
      const top = Math.min(
        Math.max(rawTop, VIEWPORT_PADDING),
        Math.max(viewportH - height - VIEWPORT_PADDING, VIEWPORT_PADDING),
      );
      const left = Math.min(
        Math.max(rawLeft, VIEWPORT_PADDING),
        Math.max(viewportW - width - VIEWPORT_PADDING, VIEWPORT_PADDING),
      );

      // 箭头落在浮层朝向锚点的那条边上，对准锚点在该边方向上的中点；
      // 浮层被贴边推回来时箭头同样跟着走，不会指偏。
      const alongEdge = isVerticalSide(resolvedSide)
        ? { anchorCenter: rect.left + rect.width / 2, origin: left, extent: width }
        : { anchorCenter: rect.top + rect.height / 2, origin: top, extent: height };

      // 下界/上界取「半个箭头斜宽」——旋转后的方块比原边长外扩 √2/2 倍，
      // 不加这一截就会在浮层两端露到外面去。
      const arrowMin = ARROW_HALF - ARROW_SIZE / 2;
      const arrowOffset = Math.min(
        Math.max(
          alongEdge.anchorCenter - alongEdge.origin - ARROW_SIZE / 2,
          arrowMin,
        ),
        Math.max(alongEdge.extent - ARROW_HALF - ARROW_SIZE / 2, arrowMin),
      );

      setPos((prev) =>
        prev &&
        prev.top === top &&
        prev.left === left &&
        prev.side === resolvedSide &&
        prev.arrowOffset === arrowOffset
          ? prev
          : { top, left, side: resolvedSide, arrowOffset },
      );
    };

    update();
    // 滚动（含内部滚动容器）与窗口尺寸变化时跟随锚点
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, side, offset, align, anchorRef, children]);

  if (!open) return null;

  return createPortal(
    <div
      ref={contentRef}
      className={`${styles.popover} ${className}`}
      style={{
        top: pos?.top ?? 0,
        left: pos?.left ?? 0,
        visibility: pos ? undefined : "hidden",
      }}
    >
      {children}

      {/*
        箭头：45° 方块，中心压在浮层朝向锚点的那条边上（一半在里、一半在外）。
        只画朝外的两条边，朝内那两条不画——由 `inherit` 来的底色盖住浮层自身的描边接缝。
        绝对定位，不参与父级 flex 布局（浮层常常就是个 flex 容器）。
      */}
      {arrow && pos && (
        <span
          aria-hidden="true"
          className={`${styles.arrow} ${ARROW_EDGE_CLASS[pos.side]}`}
          style={{
            ...arrowEdgeStyle(pos.side, pos.arrowOffset),
            // 边长只在这里取：写死在类名里会与 ARROW_SIZE 各存一份
            width: ARROW_SIZE,
            height: ARROW_SIZE,
            // `inherit` 取自浮层自身：底色盖住接缝、描边色与浮层的边框同色
            backgroundColor: "inherit",
            borderColor: "inherit",
          }}
        />
      )}
    </div>,
    document.body,
  );
};

export default Popover;
export type { PopoverProps };
