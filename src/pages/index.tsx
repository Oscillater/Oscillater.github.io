import clsx from "clsx";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Layout from "@theme/Layout";
import HomepageFeatures from "@site/src/components/HomepageFeatures";
import HeroWaves from "@site/src/components/HeroWaves";
import Heading from "@theme/Heading";
import { motion } from "framer-motion";
import styles from "./index.module.css";
import { useState } from "react";
import React, { useEffect, useRef } from "react";
import useIntersectionObserver from "@site/src/components/HomepageFeatures/useIntersectionObserver";

function HomepageHeader({
  scrollY,
}: {
  scrollY: number;
}) {
  const { siteConfig } = useDocusaurusContext();
  const constraintsRef = useRef(null);
  const opacity = Math.max(1 - scrollY / 200, 0);
  return (
    <header className={clsx("hero hero--primary", styles.heroBanner)}>
      <motion.div className="container" ref={constraintsRef}>
        <motion.div
          drag={true}
          dragSnapToOrigin={true}
          className="container"
          dragConstraints={constraintsRef}
          animate={{ y: scrollY, opacity: opacity }}
        >
          <Heading as="h1" className={styles.hero__title}>
            {siteConfig.title}
          </Heading>
          <p className={styles.hero__subtitle}>{siteConfig.tagline}</p>
        </motion.div>
      </motion.div>
      {/* banner 下沿的三道液动波：装饰，不上交互 */}
      <HeroWaves />
    </header>
  );
}

export default function Home(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const [scrollY, setScrollY] = useState(0);
  // threshold 是「整个 main 同时可见的比例」:窄屏(426-900px)下板块竖向堆叠,
  // main 高度可达视口的数倍,0.2 所需的绝对像素比整个视口还大 → 永远不触发、
  // 内容全隐藏。取小值,main 露出一小截就整体淡入。
  const { ref: mainRef, isVisible: mainVisible } = useIntersectionObserver({ threshold: 0.05, rootMargin: '-50px' });

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  return (
    <Layout
      title={`${siteConfig.tagline}`}
      description="Description will go into a meta tag in <head />"
    >
      <HomepageHeader scrollY={scrollY} />
      <main ref={mainRef}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={mainVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
        >
          <HomepageFeatures />
        </motion.div>
      </main>
    </Layout>
  );
}
