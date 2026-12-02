import type { CSSProperties } from "react";
import styles from "./styles.module.css";

/**
 * hero banner 下沿的三道正弦波。
 *
 * 用 canvas + rAF 无限重绘太浪费，改成三条填充 SVG，用 CSS 横向平移做「流动」：
 * 合成器就能跑，不占主线程，prefers-reduced-motion 下停成一张静态图。
 *
 * 无缝循环的要点：svg 宽度是容器的 200%，所以平移 1 个波长 = 平移容器宽度的 200/cycles %；
 * 位移到这个位置时右侧的内容相位与左侧完全一致，接上时不跳。
 */

const VIEW_W = 1200;
const VIEW_H = 180;
/** 波峰所在的基线（相对 band 高度的比例） */
const BASE_Y = VIEW_H * 0.62;

interface Band {
  amplitude: number;
  /** 整幅 viewBox 里包含几个完整周期；周期数决定波长与位移量 */
  cycles: number;
  alpha: number;
  duration: number;
  /** 错开起始相位，避免三条波在同一条竖线上同时起伏 */
  phase: number;
}

// 由近及远：振幅依次加大、波长依次变长、透明度依次降低
const BANDS: Band[] = [
  { amplitude: 18, cycles: 9, alpha: 0.5, duration: 22, phase: 0 },
  { amplitude: 30, cycles: 7, alpha: 0.35, duration: 32, phase: 1.4 },
  { amplitude: 44, cycles: 5, alpha: 0.15, duration: 44, phase: 2.7 },
];

function bandPath({ amplitude, cycles, phase }: Band): string {
  const wavelength = VIEW_W / cycles;
  const points: string[] = [];
  for (let x = 0; x <= VIEW_W; x += 6) {
    const y = BASE_Y + amplitude * Math.sin((x / wavelength) * Math.PI * 2 + phase);
    points.push(`${x} ${y.toFixed(1)}`);
  }
  // 从波形向下封口，填满整条 band
  return `M0 ${VIEW_H} L${points.join(" L")} L${VIEW_W} ${VIEW_H} Z`;
}

export default function HeroWaves(): JSX.Element {
  return (
    <div className={styles.heroWaves} aria-hidden={true}>
      {BANDS.map((band) => (
        <div
          key={band.cycles}
          className={styles.band}
          style={
            {
              animationDuration: `${band.duration}s`,
              "--drift": `${-200 / band.cycles}%`,
            } as CSSProperties
          }
        >
          <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none" focusable={false}>
            <path d={bandPath(band)} fill="#fff" fillOpacity={band.alpha} />
          </svg>
        </div>
      ))}
    </div>
  );
}
