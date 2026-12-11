"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { asset, brandMark, flavors } from "./flavors";
import { filmMotion } from "./fruit-film-motion";
import "./fruit-film.css";

function useFilm(frame, flavorId) {
  const animations = useRef([]);
  const run = useRef(0);
  const [status, setStatus] = useState("ready");

  useLayoutEffect(() => {
    const motion = filmMotion(flavorId);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sequence = Array.from(frame.current.querySelectorAll("[data-film-layer]"), (element) => {
      const poses = motion[element.dataset.filmLayer];
      const frames = poses.map((pose) => ({
        ...pose,
        ...(reduced && pose.transform ? { transform: poses.at(-1).transform } : {}),
        easing: "cubic-bezier(.42, 0, .35, 1)",
      }));
      const animation = element.animate(frames, { duration: motion.duration, fill: "both" });
      animation.pause();
      animation.currentTime = 0;
      return animation;
    });
    animations.current = sequence;
    setStatus("ready");
    return () => {
      run.current += 1;
      for (const animation of sequence) animation.cancel();
    };
  }, [frame, flavorId]);

  function reset() {
    run.current += 1;
    for (const animation of animations.current) {
      animation.pause();
      animation.currentTime = 0;
    }
    setStatus("ready");
  }

  const play = useCallback(({ resume = false, auto = false } = {}) => {
    const sequence = animations.current;
    const playback = ++run.current;
    if (auto && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const animation of sequence) animation.finish();
      setStatus("ended");
      return;
    }
    for (const animation of sequence) {
      if (!resume) animation.currentTime = 0;
      animation.play();
    }
    setStatus("playing");
    Promise.all(sequence.map((animation) => animation.finished)).then(() => {
      if (run.current === playback) setStatus("ended");
    }).catch(() => {
      // Changing clips or closing the dialog cancels the previous sequence.
    });
  }, []);

  function pause() {
    run.current += 1;
    for (const animation of animations.current) animation.pause();
    setStatus("paused");
  }

  return { status, play, pause, reset };
}

function FruitFrame({ frameRef, flavor }) {
  const { order } = filmMotion(flavor.id);
  const layers = ["primary", "secondary", "accent"];

  return (
    <div className="fruit-frame" data-flavor={flavor.id} ref={frameRef} aria-hidden="true">
      <div className="fruit-frame-glow" data-film-layer="glow" />
      <div className="fruit-frame-orbit" />
      <div className="fruit-film-brand"><img src={asset + brandMark} width="44" height="44" alt="" />necta.</div>
      <span className="fruit-frame-title fruit-frame-first" data-film-layer="firstTitle">{flavor.fruit}</span>
      <span className="fruit-frame-title fruit-frame-second" data-film-layer="secondTitle">{flavor.pairing}</span>
      <span className="fruit-frame-title fruit-frame-final" data-film-layer="finalTitle">{flavor.fruit} <em>&amp; {flavor.pairing}</em></span>
      {layers.map((layer, i) => (
        <img key={layer} className={`fruit-film-fruit fruit-film-${layer}`} data-film-layer={layer} src={asset + flavor.ingredients[order[i]]} width="440" height="440" alt="" />
      ))}
      <img className="fruit-film-cup" data-film-layer="cup" src={asset + flavor.hero} width="600" height="960" alt="" />
    </div>
  );
}

export default function FruitFilm() {
  const scene = useRef(null);
  const dialog = useRef(null);
  const recordingScene = useRef(null);
  const playbackPanel = useRef(null);
  const playButton = useRef(null);
  const [index, setIndex] = useState(0);
  const [recordingIndex, setRecordingIndex] = useState(0);
  const [aspect, setAspect] = useState("portrait");
  const [cleanFrame, setCleanFrame] = useState(false);
  const [entered, setEntered] = useState(false);
  const flavor = flavors[index];
  const recordedFlavor = flavors[recordingIndex];
  const preview = useFilm(scene, flavor.id);
  const recording = useFilm(recordingScene, recordedFlavor.id);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { threshold: .42 });
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (entered && preview.status === "ready") preview.play({ auto: true });
  }, [entered, preview.status, preview.play]);

  useEffect(() => {
    if (!cleanFrame || recording.status !== "ended") return;
    const timeout = setTimeout(() => {
      setCleanFrame(false);
      requestAnimationFrame(() => { if (dialog.current?.open) playButton.current?.focus(); });
    }, 1200);
    return () => clearTimeout(timeout);
  }, [cleanFrame, recording.status]);

  function openRecording() {
    if (preview.status === "playing") preview.pause();
    setRecordingIndex(index);
    recording.reset();
    dialog.current.showModal();
  }

  function closeRecording() {
    recording.reset();
    setCleanFrame(false);
  }

  function startRecordingPlayback() {
    playbackPanel.current.focus();
    setCleanFrame(true);
    recording.play();
  }

  const previewAction = preview.status === "playing" ? "Pause" : preview.status === "paused" ? "Resume" : preview.status === "ended" ? "Replay" : "Play";

  return (
    <section className="fruit-story" id="from-fruit-to-glass" aria-labelledby="fruit-story-title">
      <div className="fruit-story-header">
        <div>
          <h2 id="fruit-story-title">From fruit to glass</h2>
          <p>Four short films follow the ingredients into each blend.</p>
        </div>
        <button className="fruit-record-button" type="button" onClick={openRecording}>Recording mode</button>
      </div>
      <div className="fruit-story-body">
        <div className="fruit-film-controls">
          <fieldset className="fruit-film-picker">
            <legend>Choose a film</legend>
            {flavors.map((item, position) => (
              <label key={item.id}>
                <input type="radio" name="fruit-film" checked={index === position} onChange={() => setIndex(position)} aria-label={item.name} />
                <span>{item.fruit}</span>
              </label>
            ))}
          </fieldset>
          <button className="fruit-preview-button" type="button" onClick={() => {
            if (preview.status === "playing") preview.pause();
            else preview.play({ resume: preview.status === "paused" });
          }}>{previewAction}</button>
        </div>
        <FruitFrame frameRef={scene} flavor={flavor} />
        <p className="fruit-film-caption"><strong>{flavor.name}</strong> <span>{flavor.description}</span></p>
      </div>
      <dialog className="fruit-dialog" aria-label="Smoothie film recording mode" ref={dialog} onClose={closeRecording}>
        <div className="fruit-playback" data-playing={cleanFrame} data-aspect={aspect} tabIndex={-1} ref={playbackPanel} aria-label={`${recordedFlavor.name} playback`}>
          <div className="fruit-playback-controls" inert={cleanFrame}>
            <label>Flavor
              <select value={recordingIndex} onChange={(event) => setRecordingIndex(Number(event.target.value))}>
                {flavors.map((item, position) => <option key={item.id} value={position}>{item.name}</option>)}
              </select>
            </label>
            <label>Frame format
              <select value={aspect} onChange={(event) => setAspect(event.target.value)}>
                <option value="portrait">9:16 vertical</option>
                <option value="landscape">16:9 horizontal</option>
              </select>
            </label>
            <button type="button" className="fruit-play-button" ref={playButton} onClick={startRecordingPlayback}>Play from start</button>
            <button type="button" className="fruit-close-button" onClick={() => dialog.current.close()}>Close</button>
          </div>
          <FruitFrame frameRef={recordingScene} flavor={recordedFlavor} />
        </div>
      </dialog>
    </section>
  );
}
