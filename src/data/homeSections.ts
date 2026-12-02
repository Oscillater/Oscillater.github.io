/**
 * 主页「格物 / 致知 / 有所得」三个入口。
 *
 * 格物 / 致知：标题 + 一句话 + 该侧边栏的顶层分类（docs 插件不在 global data 里
 * 暴露分类树，所以这份清单一手动维护，与 sidebars.ts 保持一致）。
 * 有所得：作品 + 技术笔记 / 文学创作的真实 tag，运行时从 blog 插件的 global data 取，
 * 所以新写的文章打了新 tag，首页自动就有。
 */

export interface HomeTag {
  label: string;
  href: string;
}

export interface HomeSection {
  id: "gewu" | "zhizhi" | "suode";
  title: string;
  intro: string;
  href: string;
  /** 静态分类清单；有所得留空，改用内容里的真实 tag */
  tags?: HomeTag[];
}

export const homeSections: HomeSection[] = [
  {
    id: "gewu",
    title: "格物",
    intro: "泛理工科笔记与感想思考",
    // 指向侧边栏第一个分类的索引页(与导航栏 docSidebar 的行为一致)
    href: "/docs/category/physics",
    tags: [
      { label: "物理", href: "/docs/category/physics" },
      { label: "硬件", href: "/docs/category/ee" },
      { label: "软件", href: "/docs/category/cs" },
      { label: "驾驶", href: "/docs/category/drive" },
    ],
  },
  {
    id: "zhizhi",
    title: "致知",
    intro: "人文社科相关笔记",
    href: "/docs/category/literature",
    tags: [
      { label: "文学", href: "/docs/category/literature" },
      { label: "政治", href: "/docs/category/politics" },
      { label: "经济", href: "/docs/category/economy" },
      { label: "论文阅读", href: "/docs/category/paperreading" },
    ],
  },
  {
    id: "suode",
    title: "有所得",
    intro: "我的作品、技术博客与文学创作",
    href: "/blog",
  },
];
