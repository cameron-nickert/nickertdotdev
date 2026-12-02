"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { SystemDiagrams } from "@/content/system-deep-dives/types";
import styles from "./flow-presentation.module.css";

const slideDuration = 5600;
const messageKinds = { request: "Request", response: "Response", event: "Event or handoff" };

type Props = {
  title: string;
  operation: string;
  opening: string;
  outcome: string;
  sequence: SystemDiagrams["sequence"];
};

export default function FlowPresentation({ title, operation, opening, outcome, sequence }: Props) {
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);

  const end = sequence.messages.length + 1;
  const total = end + 1;
  const message = sequence.messages[slide - 1];
  const startLane = message ? sequence.actors.indexOf(message.from) : 0;
  const endLane = message ? sequence.actors.indexOf(message.to) : 0;
  const wirePosition = {
    "--track-start": `${((Math.min(startLane, endLane) + .5) / sequence.actors.length) * 100}%`,
    "--track-width": `${(Math.abs(endLane - startLane) / sequence.actors.length) * 100}%`
  } as CSSProperties;

  useEffect(() => {
    if (!playing) return;
    const timeout = window.setTimeout(() => {
      const next = slide + 1;
      setSlide(next);
      if (next === end) setPlaying(false);
    }, slideDuration);
    const pauseWhenHidden = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, [playing, slide, end]);

  useEffect(() => {
    if (expanded) closeButton.current?.focus();
  }, [expanded]);

  function goTo(next: number) {
    setPlaying(false);
    setSlide(Math.max(0, Math.min(end, next)));
  }

  function togglePlayback() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (slide === 0 || slide === end) setSlide(1);
    setPlaying(true);
  }

  function handleKeys(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const targets: Record<string, number> = { ArrowLeft: slide - 1, ArrowRight: slide + 1, Home: 0, End: end };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    goTo(targets[event.key]);
  }

  function openPresentation() {
    if (!dialog.current || dialog.current.open) return;
    setPlaying(false);
    dialog.current.showModal();
    setExpanded(true);
  }

  function onClose() {
    setExpanded(false);
    setPlaying(false);
    expandButton.current?.focus();
  }

  function renderDeck(inDialog: boolean) {
    return (
      <div className={styles.deck} onKeyDown={handleKeys}>
        <div className={styles.toolbar}>
          <span className={styles.projectTitle}>{title}</span>
          {inDialog ? (
            <button ref={closeButton} className={styles.toolButton} type="button" onClick={() => dialog.current?.close()}>
              Exit presentation <span aria-hidden="true">×</span>
            </button>
          ) : (
            <button ref={expandButton} className={styles.toolButton} type="button" onClick={openPresentation}>
              Present full screen <span aria-hidden="true">↗</span>
            </button>
          )}
        </div>

        <div className={styles.card}>
          <div className={styles.caption} aria-live="polite" aria-atomic="true">
            <p className={styles.kicker}>{message ? messageKinds[message.kind] : slide === 0 ? "Workflow overview" : "Outcome"}</p>
            <h3>{message?.label ?? (slide === 0 ? operation : "What changed")}</h3>
            {message ? <p className={styles.route}>{message.from} <span aria-hidden="true">→</span><span className={styles.srOnly}> to </span> {message.to}</p> : null}
            <p className={styles.narration}>{message?.narration ?? (slide === 0 ? opening : outcome)}</p>
          </div>

          <div className={styles.board} aria-hidden="true">
            <ol className={styles.actors}>
              {sequence.actors.map((actor) => {
                const part = actor === message?.from ? "sender" : actor === message?.to ? "receiver" : undefined;
                return (
                  <li key={actor} data-part={part}>
                    <span className={styles.actorName}>{actor}</span>
                    {part ? <span className={styles.actorRole}>{part === "sender" ? "From" : "To"}</span> : null}
                  </li>
                );
              })}
            </ol>
            <div className={styles.track}>
              {message ? (
                <div key={slide} className={styles.wire} data-kind={message.kind} data-direction={startLane < endLane ? "right" : "left"} style={wirePosition}>
                  <span className={styles.signal} />
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <div className={styles.progress}>
            <span className={styles.count}>Slide {slide + 1} of {total}</span>
            <div className={styles.segments} aria-hidden="true">
              {Array.from({ length: total }, (_, index) => <span key={index} data-reached={index <= slide} data-current={index === slide} />)}
            </div>
          </div>
          <div className={styles.controls} aria-label="Presentation controls" role="group">
            <button type="button" onClick={() => goTo(slide - 1)} disabled={slide === 0}>Back</button>
            <button type="button" className={styles.play} onClick={togglePlayback}>
              {playing ? "Pause" : slide === end ? "Replay" : "Play"}
            </button>
            <button type="button" onClick={() => goTo(slide + 1)} disabled={slide === end}>Next</button>
          </div>
          <p className={styles.keys}>Use the left and right arrow keys to change slides.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {renderDeck(false)}
      <dialog ref={dialog} className={styles.dialog} aria-label={`${title} presentation`} onClose={onClose}>
        {expanded ? renderDeck(true) : null}
      </dialog>
    </>
  );
}
