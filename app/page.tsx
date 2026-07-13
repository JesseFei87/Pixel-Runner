"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

const worlds = [
  ["01", "GREEN PLAINS", "夕照草原 · 节奏入门", "/gameplay-green-plains.png"],
  ["02", "MUSHROOM HILLS", "蘑菇山谷 · 连续跳台", "/gameplay-mushroom-hills.png"],
  ["03", "SKY BRIDGES", "高空断桥 · 精准落点", "/gameplay-sky-bridges.png"],
  ["04", "CAVE DEPTHS", "幽暗洞窟 · 极限穿越", "/gameplay-cave-depths.png"],
  ["05", "BOSS RUN", "熔火前线 · 敌潮压境", "/gameplay-boss-run.png"],
  ["06", "FINAL BOSS", "终局竞技场 · 三段决战", "/gameplay-final-boss.png"],
];

type GameWindow = Window & { startLevel?: (level: number) => void };

export default function Home() {
  const frame = useRef<HTMLIFrameElement>(null);
  const activeKeys = useRef(new Set<string>());
  const [loaded, setLoaded] = useState(false);

  const play = () => {
    document.querySelector("#play")?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => frame.current?.contentWindow?.focus(), 650);
  };

  const press = (key: string, type: "keydown" | "keyup") => {
    frame.current?.contentWindow?.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));
  };

  const release = (key: string) => {
    press(key, "keyup");
    activeKeys.current.delete(key);
  };

  const hold = (event: React.PointerEvent<HTMLButtonElement>, key: string) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    activeKeys.current.add(key);
    press(key, "keydown");
  };

  const chooseLevel = (level: number) => {
    const game = frame.current?.contentWindow as GameWindow | undefined;
    game?.startLevel?.(level);
    play();
  };

  useEffect(() => {
    const reveal = new IntersectionObserver(
      (items) => items.forEach((item) => item.isIntersecting && item.target.classList.add("is-visible")),
      { threshold: 0.12 },
    );
    document.querySelectorAll("[data-reveal]").forEach((element) => reveal.observe(element));
    const releaseHeldKeys = () => {
      activeKeys.current.forEach((key) => frame.current?.contentWindow?.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true })));
      activeKeys.current.clear();
    };
    const releaseHiddenControls = () => document.hidden && releaseHeldKeys();
    window.addEventListener("blur", releaseHeldKeys);
    document.addEventListener("visibilitychange", releaseHiddenControls);
    return () => {
      releaseHeldKeys();
      reveal.disconnect();
      window.removeEventListener("blur", releaseHeldKeys);
      document.removeEventListener("visibilitychange", releaseHiddenControls);
    };
  }, []);

  return (
    <main>
      <nav className="nav" aria-label="主导航">
        <a className="brand" href="#top" aria-label="Pixel Runner 首页"><span>PR</span> PIXEL RUNNER</a>
        <div className="navLinks">
          <a href="#worlds">关卡</a><a href="#boss">Boss</a><a href="#about">档案</a>
        </div>
        <button className="navPlay" onClick={play}>PLAY NOW <span>↗</span></button>
      </nav>

      <section className="hero" id="top">
        <div className="heroGrid" aria-hidden="true" />
        <div className="heroGlow" aria-hidden="true" />
        <div className="heroCopy">
          <p className="eyebrow"><span /> NO CHECKPOINTS. PURE SKILL.</p>
          <h1><span>PIXEL</span><br />RUNNER</h1>
          <p className="heroLead">穿越六个手工打造的像素世界。闪避、腾跃、收集，在熔火竞技场直面终极 Boss。</p>
          <div className="heroActions">
            <button className="primary" onClick={play}><i>▶</i> 立即开跑</button>
            <a className="secondary" href="#worlds">探索世界 <span>↓</span></a>
          </div>
        </div>
        <div className="heroArt" aria-hidden="true">
          <div className="sun" />
          <div className="mountains m1" /><div className="mountains m2" />
          <div className="pixelRunner"><span className="head"/><span className="body"/><span className="leg one"/><span className="leg two"/></div>
          <div className="ground"><i/><i/><i/><i/><i/><i/></div>
          <div className="speed s1"/><div className="speed s2"/><div className="speed s3"/>
        </div>
        <div className="heroStats">
          <div><strong>06</strong><span>世界关卡</span></div>
          <div><strong>01</strong><span>终极 Boss</span></div>
          <div><strong>∞</strong><span>再次挑战</span></div>
        </div>
      </section>

      <section className="playSection" id="play" data-reveal>
        <div className="sectionHead">
          <div><p className="eyebrow"><span /> PLAY IN BROWSER</p><h2>无需下载，<em>现在就玩。</em></h2></div>
          <p>键盘与触控均可操作。选择关卡，戴上耳机，然后让节奏接管。</p>
        </div>
        <div className="consoleShell">
          <div className="consoleBar"><span><i className="red"/><i className="amber"/><i className="green"/></span><b>PIXEL_RUNNER.EXE</b><span className="audio">AUDIO READY</span></div>
          <div className={`gameFrame ${loaded ? "loaded" : ""}`}>
            <div className="loading">LOADING WORLD...</div>
            <iframe ref={frame} src="/pixel-runner.html" title="Pixel Runner 可玩游戏" onLoad={() => setLoaded(true)} allow="autoplay; fullscreen"/>
          </div>
          <div className="touchControls" aria-label="触控游戏操作">
            <div><button onPointerDown={(event) => hold(event, "ArrowLeft")} onPointerUp={() => release("ArrowLeft")} onPointerCancel={() => release("ArrowLeft")} aria-label="向左">←</button><button onPointerDown={(event) => hold(event, "ArrowRight")} onPointerUp={() => release("ArrowRight")} onPointerCancel={() => release("ArrowRight")} aria-label="向右">→</button></div>
            <button className="jump" onPointerDown={(event) => hold(event, " ")} onPointerUp={() => release(" ")} onPointerCancel={() => release(" ")}>JUMP</button>
          </div>
        </div>
        <div className="controlLegend"><span><kbd>←</kbd><kbd>→</kbd> 移动</span><span><kbd>SPACE</kbd> 跳跃</span><span><kbd>R</kbd> 重开</span></div>
      </section>

      <section className="worldSection" id="worlds">
        <div className="sectionHead" data-reveal>
          <div><p className="eyebrow"><span /> SIX WORLDS</p><h2>每一关，<em>都在升级。</em></h2></div>
          <p>从金色平原到熔岩要塞，每个世界都有独立色彩、节奏与生存法则。</p>
        </div>
        <div className="worldGrid">
          {worlds.map(([number, name, desc, image], index) => (
            <button className={`worldCard world${index + 1}`} key={number} onClick={() => chooseLevel(index)} data-reveal>
              <span className="worldNo">WORLD {number}</span><span className="worldScene"><Image src={image} alt={`${name} 实机游戏截图`} fill sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw" /></span>
              <span className="worldMeta"><b>{name}</b><small>{desc}</small><i>↗</i></span>
            </button>
          ))}
        </div>
      </section>

      <section className="bossSection" id="boss">
        <div className="bossNoise" aria-hidden="true" />
        <div className="bossCopy" data-reveal>
          <p className="eyebrow"><span /> FINAL ENCOUNTER</p>
          <h2>它在<br /><em>等你。</em></h2>
          <p>三格生命。冲锋、震地、狂暴。读懂节奏，从头顶发起致命一击。</p>
          <ul><li><b>PHASE 01</b><span>预测冲锋轨迹</span></li><li><b>PHASE 02</b><span>抓住无敌间隙</span></li><li><b>PHASE 03</b><span>完成最后踩踏</span></li></ul>
          <button className="danger" onClick={() => chooseLevel(5)}>进入 Boss 战 <span>→</span></button>
        </div>
        <div className="bossArt" data-reveal><Image src="/gameplay-final-boss.png" alt="Pixel Runner 终极 Boss 战实机截图" fill sizes="(max-width: 900px) 100vw, 60vw" /></div>
      </section>

      <section className="aboutSection" id="about" data-reveal>
        <p className="eyebrow"><span /> THE RUN NEVER ENDS</p><h2>一秒上手。<br/><em>一生精通。</em></h2>
        <p>Pixel Runner 把经典平台跳跃的纯粹手感，压缩进一场高密度像素冒险。没有冗余系统，只有移动、判断与下一次更完美的落地。</p>
        <button className="primary" onClick={play}><i>▶</i> 开始你的挑战</button>
      </section>

      <footer><a className="brand" href="#top"><span>PR</span> PIXEL RUNNER</a><p>RUN FAST. JUMP HIGHER. TRY AGAIN.</p><button onClick={() => window.scrollTo({top: 0, behavior: "smooth"})}>BACK TO TOP ↑</button></footer>
    </main>
  );
}
