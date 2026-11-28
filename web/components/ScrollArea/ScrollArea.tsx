/**
 * 全站的滚动条：桌面上用 OverlayScrollbars 包一层，皮肤统一走
 * `ScrollArea.module.scss`；触屏设备（手机 / 平板）不初始化它，退化成
 * 一个 `overflow: auto` 的外壳，交给系统自己的滚动条——手机上那条本来就
 * 不常驻、跟手也更自然，没必要为它再画一条假的。
 *
 * 桌面滚动条不占版面（浮在内容边上），指针移开就收，手柄悬停时加粗一档。
 * 站里任何「要自己滚」的容器都该用这个组件，不要再写 `overflow: auto` 让浏览器
 * 画原生那条——两套滚动条并排出现会露馅。
 *
 * 用法：
 *   <ScrollArea className={styles.paper}>
 *     <div className={styles.paperInner}>…</div>
 *   </ScrollArea>
 *
 * 注意两件事：
 * 1. **宿主自己要定宽高**：组件只负责「在宿主里滚」，宿主是 flex 布局里的零尺寸时
 *    它也撑不开（`.paper` 的 `flex: 1` / `.sidebar` 的 `width` 都写在各自的 module 里）。
 * 2. **宿主的子元素会被包进 `.os-viewport`**：宿主自己的 `display: flex` / `gap`
 *    传不到子元素上，要排布就再垫一层（如 `.sidebarList`）。
 */
import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useSyncExternalStore,
} from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { OverlayScrollbarsComponent } from "overlayscrollbars-react";
import type {
  OverlayScrollbarsComponentProps,
  OverlayScrollbarsComponentRef,
} from "overlayscrollbars-react";
import type { OverlayScrollbars } from "overlayscrollbars";
import "overlayscrollbars/overlayscrollbars.css";
import styles from "./ScrollArea.module.scss";

/**
 * 组件 ref：两种模式下都能找到「真正在滚的那个元素」。
 * - 桌面：OverlayScrollbars 的视口（`osInstance` 也给得出来）；
 * - 触屏：宿主自己（`osInstance` 为 `null`）。
 */
export type ScrollAreaRef = {
  /** 底层实例；触屏退化时没有 */
  osInstance: () => OverlayScrollbars | null;
  /** 真正在滚的元素：重置滚动位置、读 scrollTop 都用它 */
  scrollElement: () => HTMLElement | null;
};

type ScrollAreaProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "className" | "children"
> & {
  className?: string;
  children?: ReactNode;
  /**
   * OverlayScrollbars 的选项，会与下面的默认值浅合并（`scrollbars` 一项逐字段合并）。
   * 传 `false` 表示完全用默认初始化，不覆盖任何东西。
   */
  options?: OverlayScrollbarsComponentProps["options"];
};

/**
 * 默认选项：滚动条「移开就收」（`leave`），且不延迟——
 * 滚动时随内容一起出现、指针离开立刻消失。
 */
const DEFAULT_OPTIONS = {
  scrollbars: { autoHide: "leave" as const, autoHideDelay: 0 },
};

/** 粗指针 + 不能悬停 = 触屏（手机 / 平板）；带触摸屏的笔电仍按桌面处理 */
const TOUCH_QUERY = "(hover: none) and (pointer: coarse)";

const subscribeTouch = (onStoreChange: () => void) => {
  const query = window.matchMedia(TOUCH_QUERY);
  query.addEventListener("change", onStoreChange);
  return () => query.removeEventListener("change", onStoreChange);
};

const getTouchSnapshot = () => window.matchMedia(TOUCH_QUERY).matches;

/** 构建期等没有 window 的场合一律按桌面处理 */
const getTouchServerSnapshot = () => false;

const ScrollArea = forwardRef<ScrollAreaRef, ScrollAreaProps>(
  function ScrollArea({ className = "", options, children, ...rest }, ref) {
    const osRef = useRef<OverlayScrollbarsComponentRef<"div"> | null>(null);
    const nativeRef = useRef<HTMLDivElement | null>(null);
    const isTouch = useSyncExternalStore(
      subscribeTouch,
      getTouchSnapshot,
      getTouchServerSnapshot,
    );

    useImperativeHandle(
      ref,
      () => ({
        osInstance: () => osRef.current?.osInstance() ?? null,
        scrollElement: () =>
          osRef.current?.osInstance()?.elements().scrollOffsetElement ??
          nativeRef.current,
      }),
      [],
    );

    /* 触屏：不挂 OverlayScrollbars，宿主自己滚，交给系统那条滚动条 */
    if (isTouch) {
      return (
        <div
          ref={nativeRef}
          className={`${styles.native} ${className}`.trim()}
          {...rest}
        >
          {children}
        </div>
      );
    }

    const merged =
      options === false || options === null
        ? options
        : {
            ...options,
            scrollbars: {
              ...DEFAULT_OPTIONS.scrollbars,
              ...options?.scrollbars,
            },
          };

    return (
      <OverlayScrollbarsComponent
        ref={osRef}
        className={`${styles.scrollbar} ${className}`.trim()}
        options={merged}
        {...rest}
      >
        {children}
      </OverlayScrollbarsComponent>
    );
  },
);

export default ScrollArea;
export type { ScrollAreaProps };
