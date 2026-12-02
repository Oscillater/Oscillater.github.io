import { motion, useReducedMotion } from "framer-motion";
import Link from "@docusaurus/Link";
import useGlobalData from "@docusaurus/useGlobalData";
import { projects } from "../../data/projects";
import { homeSections, type HomeSection, type HomeTag } from "../../data/homeSections";
import { seededRandom } from "../../utils/seededRandom";
import styles from "./styles.module.css";

/**
 * 「格物 / 致知 / 有所得」三个入口：左侧大标题 + 一句话，右侧一叠"地层"。
 * 一层 = 一个入口，层界是一道不规则波浪（三组不同频率/相位的正弦叠加），
 * 像沉积剖面被水冲刷出来的起伏。
 *
 * 「有所得」里每道波的振幅跟该 tag 的篇数走（诗歌 61 篇最夸张、游记 3 篇近乎平直），
 * 所以那一叠的起伏本身就是信息；格物 / 致知没有篇数，统一用最小振幅。
 */

/** 技术笔记展示几个 tag（按文章数从多到少截取） */
const TECH_TAG_LIMIT = 4;

/** 地层色：从 hero 主色 #00b3ff 往白里调的一串深浅，与 banner 同色系 */
const STRATA_COLORS = [
  "#ebf9ff",
  "#ccf0ff",
  "#a6e4ff",
  "#80d9ff",
  "#59ceff",
  "#33c2ff",
  "#00b3ff",
];

/** 波的最小 / 最大振幅（px）：最小值给没有篇数的层（分类、作品），最大值给篇数最多的 tag */
const AMP_MIN = 20;
const AMP_MAX = 56;

interface BlogTag {
  label: string;
  permalink: string;
  items?: unknown[];
}

interface Layer extends HomeTag {
  /** 篇数（只有 blog tag 有），决定这道波的高度 */
  count?: number;
  /** 这道波的振幅（px） */
  amp: number;
}

interface Group {
  label: string;
  layers: Layer[];
}

/* ---- 不规则波 ---- */

const EDGE_W = 400;
const EDGE_H = 26;

/** 层界的不规则波（三组不同频率的正弦叠加），返回填充面的 path */
function edgeFillPath(seed: string): string {
  const rand = seededRandom(seed);
  const mid = EDGE_H * 0.55;
  const harmonics = [
    { freq: 0.7 + rand() * 0.9, amp: 5.2, phase: rand() * Math.PI * 2 },
    { freq: 1.8 + rand() * 1.4, amp: 2.3, phase: rand() * Math.PI * 2 },
    { freq: 3.4 + rand() * 1.8, amp: 1.0, phase: rand() * Math.PI * 2 },
  ];
  const points: string[] = [];
  for (let x = 0; x <= EDGE_W; x += 6) {
    let y = mid;
    for (const h of harmonics) {
      y += h.amp * Math.sin((x / EDGE_W) * Math.PI * 2 * h.freq + h.phase);
    }
    points.push(`${x} ${y.toFixed(1)}`);
  }
  return `M0 ${EDGE_H} L${points.join(" L")} L${EDGE_W} ${EDGE_H} Z`;
}

/* ---- 数据 ---- */

function layersByCount(raw: Record<string, BlogTag> | undefined, limit?: number): Layer[] {
  return Object.values(raw ?? {})
    .map((tag) => ({
      label: tag.label,
      href: tag.permalink,
      count: Array.isArray(tag.items) ? tag.items.length : 0,
      amp: AMP_MIN,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/** 项目名的全称带括号注释，首页只取书名号/括号前那截 */
function shortTitle(title: string): string {
  return title.split(/[（(]/)[0].trim();
}

function projectLayers(): Layer[] {
  return projects.map((project) => {
    const internal = project.links.find((link) => link.url.startsWith("/"));
    return {
      label: shortTitle(project.title),
      href: internal?.url ?? project.links[0]?.url ?? "/blog",
      amp: AMP_MIN,
    };
  });
}

/** 有所得：作品 / 技术笔记 / 文学创作，各一叠地层 */
function useContentGroups(): Group[] {
  const globalData = useGlobalData() as Record<string, unknown>;
  const blog = globalData["docusaurus-plugin-content-blog"] as
    | Record<string, Record<string, unknown>>
    | undefined;
  const techTags = blog?.["tech-notes"]?.["blogTags_tech-notes"] as
    | Record<string, BlogTag>
    | undefined;
  const litTags = blog?.["default"]?.["blogTags_default"] as Record<string, BlogTag> | undefined;

  return [
    { label: "作品", layers: projectLayers() },
    { label: "技术笔记", layers: layersByCount(techTags, TECH_TAG_LIMIT) },
    { label: "文学创作", layers: layersByCount(litTags) },
  ];
}

/** 篇数 → 幅：同一把尺子里最厚的 tag 达到 AMP_MAX，没有篇数的用 AMP_MIN */
function amplitudeFor(count: number | undefined, max: number): number {
  if (!count) return AMP_MIN;
  return AMP_MIN + ((AMP_MAX - AMP_MIN) * count) / Math.max(1, max);
}

/**
 * 整叠地层的侧邊遮罩：左右两条边各带一点不规则起伏，
 * 免得整段看起来像一根竖得死直的色卡。
 */
function strataMask(seed: string): string {
  const rand = seededRandom(`${seed}-mask`);
  const steps = 9;
  const phase = rand() * Math.PI * 2;
  // 始终处于 viewBox 内：最深处也不到 100，避免波谷被裁成平台。
  const bottomY = (x: number) =>
    96.5 + 1.4 * Math.sin(x * 0.09 + phase)
    + 0.6 * Math.sin(x * 0.17 + phase * 1.7);
  const leftX = 1.2;
  const rightX = 98.8;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // 最后一点就是底边端点，不再多走到 y=100 后折返。
    const lx = i === steps ? leftX : 0.3 + rand() * 1.8;
    const rx = i === steps ? rightX : 99.7 - rand() * 1.8;
    left.push(`${lx.toFixed(2)} ${(t * bottomY(leftX)).toFixed(2)}`);
    right.unshift(`${rx.toFixed(2)} ${(t * bottomY(rightX)).toFixed(2)}`);
  }
  const bottom: string[] = [];
  // 密采样平缓的长波，避免锯齿与突然的凹口。
  for (let i = 1; i <= 160; i++) {
    const x = leftX + ((rightX - leftX) * i) / 160;
    bottom.push(`${x.toFixed(3)} ${bottomY(x).toFixed(3)}`);
  }
  const d = `M${left.join(" L")} L${bottom.join(" L")} L${right.join(" L")} Z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" fill="#fff"/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

function Strata({ group, seed }: { group: Group; seed: string }) {
  return (
    <div
      className={styles.strata}
      style={
        {
          // 每一叠用自己的第一层留出顶部波的空间（不能用板块级的值：
          // 「文学创作」第一层是篇数最多的那个 tag，振幅可能远大于 20px）
          "--first-amp": `${(group.layers[0]?.amp ?? AMP_MIN).toFixed(1)}px`,
          maskImage: strataMask(seed),
          WebkitMaskImage: strataMask(seed),
          maskSize: "100% 100%",
          WebkitMaskSize: "100% 100%",
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
        } as React.CSSProperties
      }
    >
      {group.layers.map((layer, i) => {
        const amp = layer.amp;
        const color = STRATA_COLORS[i % STRATA_COLORS.length];
        // 每层自己的波形：同一种子会让上下层重叠一模一样
        const edge = edgeFillPath(`${seed}-${layer.label}`);
        return (
          <Link
            key={layer.href}
            to={layer.href}
            className={styles.layer}
            style={
              {
                "--layer-color": color,
                "--layer-amp": `${amp.toFixed(1)}px`,
              } as React.CSSProperties
            }
          >
            {/* 这一层的上沿：不规则波，盖住上一层底部，形成层界 */}
            <svg
              className={styles.edge}
              viewBox={`0 0 ${EDGE_W} ${EDGE_H}`}
              preserveAspectRatio="none"
              aria-hidden={true}
              focusable={false}
            >
              <path d={edge} className={styles.edgeFill} />
            </svg>

            <span className={styles.layerLabel}>{layer.label}</span>
            {typeof layer.count === "number" && layer.count > 0 && (
              <span className={styles.layerCount}>{layer.count}</span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

function SectionItem({ section, index }: { section: HomeSection; index: number }) {
  const reduced = useReducedMotion();
  const contentGroups = useContentGroups();
  const reveal = {
    initial: reduced ? false : { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.4 as const },
  };

  // 格物 / 致知：一叠、振幅统一；有所得：三叠、振幅跟篇数走（三叠共用一把尺子）
  // 格物 / 致知：一叠、振幅统一；有所得：三叠、振幅跟篇数走（三叠共用一把尺子）
  const contentMax = Math.max(
    1,
    ...contentGroups.flatMap((group) => group.layers.map((layer) => layer.count ?? 0))
  );
  const groups: Group[] = section.tags
    ? [{ label: "", layers: section.tags.map((tag) => ({ ...tag, amp: AMP_MIN })) }]
    : contentGroups.map((group) => ({
        ...group,
        layers: group.layers.map((layer) => ({
          ...layer,
          amp: amplitudeFor(layer.count, contentMax),
        })),
      }));

  return (
    <section
      className={styles.section}
      /* 第一层的波高决定标题栏要向下让出多少，两边的顶线才对得上 */
      style={{ "--first-amp": `${(groups[0]?.layers[0]?.amp ?? AMP_MIN).toFixed(1)}px` } as React.CSSProperties}
    >
      <div className={styles.header}>
        <motion.h2 {...reveal} transition={{ duration: 0.6, delay: index * 0.08, ease: "easeOut" }}>
          {/* 整个标题即入口，点字跳转 */}
          <Link to={section.href} className={styles.titleLink}>
            {section.title}
            <svg
              className={styles.titleWave}
              viewBox="0 0 122 14"
              preserveAspectRatio="none"
              aria-hidden={true}
              focusable={false}
            >
              <path
                d="M2 8 Q 17 2 32 8 T 62 8 T 92 8 T 122 8"
                className={styles.titleWavePath}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </Link>
        </motion.h2>
        <motion.p
          className={styles.intro}
          {...reveal}
          transition={{ duration: 0.6, delay: 0.1 + index * 0.08, ease: "easeOut" }}
        >
          {section.intro}
        </motion.p>
      </div>

      <motion.div
        className={styles.strataRow}
        initial={reduced ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, delay: 0.15 + index * 0.08 }}
      >
        {groups.map((group, groupIndex) => (
          <div key={group.label || section.id} className={styles.group}>
            {group.label && <span className={styles.groupLabel}>{group.label}</span>}
            <Strata group={group} seed={`${section.id}-${group.label || "all"}-${groupIndex}`} />
          </div>
        ))}
      </motion.div>
    </section>
  );
}

export default function HomeShowcase(): JSX.Element {
  return (
    <nav className={styles.showcase} aria-label="站内板块">
      {/* 格物 / 致知 一行各占一半（内部仍是标题左、地层右）；有所得 换行独占 */}
      <div className={styles.pair}>
        {homeSections.slice(0, 2).map((section, idx) => (
          <SectionItem key={section.id} section={section} index={idx} />
        ))}
      </div>
      <SectionItem section={homeSections[2]} index={2} />
    </nav>
  );
}
