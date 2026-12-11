"use client";

import { useEffect, useRef, useState } from "react";
import { asset, brandMark, flavors } from "./flavors";

// The three zero-size marks describe the cup's transformed local axes.
function lensPosition(probe, x, y) {
  const [origin, right, bottom] = Array.from(probe.children, (mark) => mark.getBoundingClientRect());
  const ax = right.x - origin.x;
  const ay = right.y - origin.y;
  const bx = bottom.x - origin.x;
  const by = bottom.y - origin.y;
  const det = ax * by - ay * bx;
  const dx = x - origin.x;
  const dy = y - origin.y;
  return [(dx * by - dy * bx) / det, (ax * dy - ay * dx) / det];
}

export default function SmoothieHero({ index, onFlavorChange }) {
  const [pinned, setPinned] = useState(false);
  const [hovering, setHovering] = useState(false);
  const stage = useRef(null);
  const cup = useRef(null);
  const pointer = useRef(null);
  const frame = useRef(0);
  const flavor = flavors[index];
  const number = (value) => String(value).padStart(2, "0");

  useEffect(() => {
    clearPointer();
    setPinned(false);
    return () => cancelAnimationFrame(frame.current);
  }, [index]);

  function clearPointer() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    pointer.current = null;
    stage.current.style.removeProperty("--pointer-x");
    stage.current.style.removeProperty("--pointer-y");
    stage.current.style.removeProperty("--lens-x");
    stage.current.style.removeProperty("--lens-y");
    setHovering(false);
  }

  function chooseFlavor(next) {
    if (next === index) return;
    onFlavorChange(next);
  }

  function updatePointer() {
    frame.current = 0;
    const point = pointer.current;
    if (!point) return;
    const bounds = stage.current.getBoundingClientRect();
    const x = (point.x - bounds.left) / bounds.width - 0.5;
    const y = (point.y - bounds.top) / bounds.height - 0.5;
    const lens = point.inside && cup.current ? lensPosition(cup.current, point.x, point.y) : null;
    const style = stage.current.style;
    style.setProperty("--pointer-x", `${x * 38}px`);
    style.setProperty("--pointer-y", `${y * 30}px`);
    if (lens?.every(Number.isFinite)) {
      style.setProperty("--lens-x", `${100 * lens[0]}%`);
      style.setProperty("--lens-y", `${100 * lens[1]}%`);
      frame.current = requestAnimationFrame(updatePointer);
    }
  }

  function movePointer(event, inside = pointer.current?.inside ?? false) {
    if (event.pointerType === "touch") return;
    pointer.current = { x: event.clientX, y: event.clientY, inside };
    if (!frame.current) frame.current = requestAnimationFrame(updatePointer);
  }

  return (
    <div className="tasting" id="smoothie-hero" tabIndex={-1} aria-label="Smoothie showcase">
      <div className="backdrops" aria-hidden="true">
        {flavors.map(({ id }, i) => <div key={id} className={`backdrop smoothie-theme${i === index ? " is-active" : ""}`} data-flavor={id} />)}
      </div>
      <header className="masthead">
        <a className="brand" href="/" aria-label="Necta home">
          <img src={asset + brandMark} width="38" height="38" alt="" />
          <span>necta.</span>
        </a>
        <a className="menu-link" href="#flavors">
          Flavor menu<span className="menu-link-mark" aria-hidden="true" />
        </a>
      </header>
      <section className="showcase" aria-label="The smoothie collection">
        <div className="watermarks" aria-hidden="true">
          {flavors.map(({ id, fruit }, i) => <span key={id} className={`watermark${i === index ? " is-active" : ""}`}>{fruit}</span>)}
        </div>
        <div className="flavor-copy">
          <p className="collection-label">The smoothie collection</p>
          <div className="flavor-details" id="flavor-details" aria-live="polite" aria-atomic="true">
            <div className="flavor-detail-motion" key={flavor.id}>
              <h1>{flavor.fruit} <span>&amp; {flavor.pairing}</span></h1>
              <p>{flavor.description}</p>
            </div>
          </div>
          <button className="next-flavor" type="button" aria-controls="flavor-details" onClick={() => chooseFlavor((index + 1) % flavors.length)}>
            Next flavor<span className="chevron" aria-hidden="true" />
          </button>
        </div>
        <div className="visual">
          <div className={`stage${hovering ? " is-scanning" : ""}${pinned ? " is-pinned" : ""}`} id="smoothie-stage" ref={stage} aria-hidden="true" onPointerMove={movePointer} onPointerLeave={clearPointer}>
            <div className="stage-orbit" />
            {flavors.map((item, i) => (
              <div key={item.id} className={`scene${i === index ? " is-active" : ""}`}>
                {item.ingredients.map((path, position) => (
                  <div className={`ingredient ingredient-${position + 1}`} key={path}>
                    <div className="ingredient-drift"><img src={asset + path} width="440" height="440" alt="" /></div>
                  </div>
                ))}
                <div className="cup">
                  <div className="cup-drift">
                    <img className="cup-photo" src={asset + item.hero} width="600" height="960" alt="" fetchPriority={i === 0 ? "high" : "auto"} />
                    <div className="cup-probe" ref={i === index ? cup : null}><i /><i /><i /></div>
                    <div className="xray-mask" style={{ "--cup-mask": `url('${asset + item.hero}')` }}>
                      <div className="xray-lens">
                        <img src={`${asset}${item.id}/xray.webp`} width="600" height="900" alt="" />
                      </div>
                    </div>
                    <div className="cup-sensor" onPointerEnter={(event) => {
                      if (event.pointerType === "touch") return;
                      movePointer(event, true);
                      setHovering(true);
                    }} onPointerLeave={(event) => {
                      movePointer(event, false);
                      setHovering(false);
                    }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="xray-toggle" type="button" aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
            <span className="xray-symbol" aria-hidden="true" />
            See inside
          </button>
        </div>
        <fieldset className="flavor-picker">
          <legend>Pick a flavor</legend>
          <p className="flavor-count" aria-hidden="true">{number(index + 1)} / {number(flavors.length)}</p>
          <div className="flavor-options">
            {flavors.map((item, i) => (
              <label className="flavor-option" key={item.id}>
                <input type="radio" name="flavor" value={item.id} aria-label={item.name} aria-controls="flavor-details" checked={i === index} onChange={() => chooseFlavor(i)} />
                <span className="flavor-card"><img src={asset + item.thumbnail} width="144" height="192" alt="" /></span>
                <span className="flavor-name" aria-hidden="true">{item.fruit}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>
    </div>
  );
}
