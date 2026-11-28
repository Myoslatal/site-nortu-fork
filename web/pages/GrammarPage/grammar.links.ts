/**
 * 原先挂在 workbuddy 上的十篇语法文档。
 *
 * 首页「自由语语法」合并卡改成直接跳本站 `/grammar` 之后，这十条链接没有消失：
 * 它们收进语法页左列最后那张「workbuddy链接版」卡里，点开就在右侧原样排成十张跳转卡。
 * 顺序与话题写法都照抄首页当年那份弹窗，不跟稿子文件名对齐（`更 最` 对 `更 最 倍`）。
 */
export interface GrammarLinkItem {
  title: string;
  href: string;
}

export const grammarLinkItems: GrammarLinkItem[] = [
  {
    title: "语块",
    href: "https://workbuddy.link/p/AZsFvGlJSBD0xUBIci1tku?source=2",
  },
  {
    title: "“动词时态”",
    href: "https://workbuddy.link/p/Nvrs3hfpDlKN87QraceNQk?source=2",
  },
  {
    title: "主宾 主被动",
    href: "https://workbuddy.link/p/MdpfGOnPuUQkhs5VOcuJVu?source=2",
  },
  {
    title: "uv",
    href: "https://workbuddy.link/p/Ia9RUMvqSUTAWC7kgjhXYZ?source=2",
  },
  {
    title: "使动",
    href: "https://workbuddy.link/p/pc3ladNQ9ql2QUEW6zwlTY?source=2",
  },
  {
    title: "更 最",
    href: "https://workbuddy.link/p/g2JXp1fqiEPMrAxr2D9HKD?source=2",
  },
  {
    title: "能 可能",
    href: "https://workbuddy.link/p/ghnDckzD9lCU3HWmJCtk3I?source=2",
  },
  {
    title: "数字",
    href: "https://workbuddy.link/p/CzZKnp818PhxBGHbvLUOaz?source=2",
  },
  {
    title: "ud、ux从句",
    href: "https://workbuddy.link/p/eyXBXGANXNNwbWQPNPb0b6?source=2",
  },
  {
    title: "xuz“从句”",
    href: "https://workbuddy.link/p/kuZDfaOIx64rJ7ba9W21o0?source=2",
  },
];
