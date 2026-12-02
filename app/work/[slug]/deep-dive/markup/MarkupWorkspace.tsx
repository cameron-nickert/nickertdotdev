"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { MarkupDiagrams } from "@/content/system-deep-dives/types";
import { getMarkupGuest, type MarkupGuest } from "@/lib/markup/guest";
import styles from "./markup.module.css";

const diagramsByName = {
  architecture: "Component map",
  infrastructure: "Infrastructure",
  sequence: "Sequence",
  failure: "Failure modes",
  blank: "Blank board"
} satisfies Record<Board, string>;

type Board = keyof MarkupDiagrams | "blank";
type Session = { room: string; board: Board; guest: MarkupGuest };

const Whiteboard = dynamic(() => import("../MarkupWhiteboard"), {
  ssr: false,
  loading: () => <p className={styles.loading} role="status">Loading the drawing tools…</p>
});

function urlFor(room: string, board: Board) {
  const url = new URL(window.location.href);
  url.hash = new URLSearchParams({ room, board }).toString();
  return url.href;
}

function newRoom() {
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export default function MarkupWorkspace({ project, diagrams }: { project: string; diagrams: MarkupDiagrams }) {
  const [session, setSession] = useState<Session>();
  const [copyStatus, setCopyStatus] = useState("");
  const [showLink, setShowLink] = useState(false);

  useEffect(() => {
    const guest = getMarkupGuest();
    function readRoom() {
      const params = new URLSearchParams(window.location.hash.slice(1));
      const requested = params.get("room") ?? "";
      const room = /^[a-f0-9]{32}$/.test(requested) ? requested : newRoom();
      const choice = params.get("board");
      const board = choice && Object.hasOwn(diagramsByName, choice) ? choice as Board : "architecture";
      const share = urlFor(room, board);
      if (share !== window.location.href) window.history.replaceState(window.history.state, "", share);
      setSession({ room, board, guest });
    }
    readRoom();
    window.addEventListener("hashchange", readRoom);
    return () => window.removeEventListener("hashchange", readRoom);
  }, []);

  function selectBoard(board: Board) {
    if (!session || session.board === board) return;
    window.history.replaceState(window.history.state, "", urlFor(session.room, board));
    setSession({ ...session, board });
    setCopyStatus("");
  }

  async function copyInvite() {
    if (!session) return;
    try {
      await navigator.clipboard.writeText(urlFor(session.room, session.board));
      setCopyStatus("Invite link copied");
    } catch {
      setShowLink(true);
      setCopyStatus("Select and copy the invite link");
    }
  }

  if (!session) return <p className={styles.loading} role="status">Preparing your board…</p>;

  return (
    <>
      <div className={styles.controls}>
        <div className={styles.boardChooser} role="group" aria-label="Choose a drawing board">
          {Object.entries(diagramsByName).map(([key, label]) => (
            <button type="button" key={key} aria-pressed={session.board === key} onClick={() => selectBoard(key as Board)}>{label}</button>
          ))}
        </div>
        <div className={styles.invite}>
          <span className={styles.guestChip} aria-label={`Your name is ${session.guest.name}`}><span aria-hidden="true">{session.guest.icon}</span> {session.guest.name}</span>
          <button type="button" className={styles.share} onClick={copyInvite}>Copy invite link</button>
        </div>
      </div>
      {showLink ? <input className={styles.shareInput} aria-label="Invite link" onFocus={(event) => event.target.select()} value={urlFor(session.room, session.board)} readOnly /> : null}
      <p className={styles.hint}>
        Anyone with the invite link can draw on this board. Pan or zoom to reach different parts of the diagram. Export drawings you want to keep.
        <span className={styles.copyStatus} role="status">{copyStatus}</span>
      </p>
      <Whiteboard key={`${session.room}:${session.board}`} project={project} room={session.room} board={session.board} guest={session.guest} diagrams={diagrams} />
    </>
  );
}
