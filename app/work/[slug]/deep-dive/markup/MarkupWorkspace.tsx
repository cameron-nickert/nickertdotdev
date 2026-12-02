"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { MarkupDiagrams } from "@/content/system-deep-dives/types";
import { getMarkupGuest, type MarkupGuest } from "@/lib/markup/guest";
import styles from "./markup.module.css";

type Board = keyof MarkupDiagrams | "blank";
type Session = {
  room: string;
  board: Board;
  start: Board;
  guest: MarkupGuest;
};

const primaryBoards = [
  { id: "sequence", label: "Sequence" },
  { id: "topology", label: "Architecture" }
] as const;
const secondaryBoards = [
  { id: "infrastructure", label: "Scale options" },
  { id: "implementation", label: "Implementation notes" },
  { id: "architecture", label: "Component map" },
  { id: "failure", label: "Failure modes" },
  { id: "blank", label: "Blank board" }
] as const;
const boardIds = new Set<string>([...primaryBoards, ...secondaryBoards].map(({ id }) => id));
const roomPattern = /^[a-f0-9]{32}$/;

const Whiteboard = dynamic(() => import("../MarkupWhiteboard"), {
  ssr: false,
  loading: () => <p className={styles.loading} role="status">Loading the drawing tools…</p>
});

function parseBoard(value: string | null): Board | undefined {
  return value && boardIds.has(value) ? value as Board : undefined;
}

function newRoom() {
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function urlFor({ room, board, start }: Session, invite = false) {
  const url = new URL(window.location.href);
  const params = new URLSearchParams({ room, board: invite ? start : board });
  if (!invite && start !== board) params.set("start", start);
  url.hash = params.toString();
  return url.href;
}

export default function MarkupWorkspace({ project, href, title, diagrams }: {
  project: string;
  href: string;
  title: string;
  diagrams: MarkupDiagrams;
}) {
  const [session, setSession] = useState<Session>();
  const [copyStatus, setCopyStatus] = useState("");
  const [showLink, setShowLink] = useState(false);

  useEffect(() => {
    const guest = getMarkupGuest();
    const storageKey = `nickert-markup-room:${project}`;

    function readRoom() {
      const params = new URLSearchParams(window.location.hash.slice(1));
      const explicitRoom = params.get("room") ?? "";
      const hasInvite = roomPattern.test(explicitRoom);
      let saved = new URLSearchParams();
      try {
        saved = new URLSearchParams(window.sessionStorage.getItem(storageKey) ?? "");
      } catch {
        // The room still works for the lifetime of the current URL.
      }

      const savedRoom = saved.get("room") ?? "";
      const hasSavedRoom = !params.has("room") && roomPattern.test(savedRoom);
      const room = hasInvite ? explicitRoom : hasSavedRoom ? savedRoom : newRoom();
      const requestedBoard = parseBoard(params.get("board"));
      const board = requestedBoard ?? (hasInvite ? "architecture" : "sequence");
      const savedStart = hasSavedRoom && !requestedBoard ? parseBoard(saved.get("start")) : undefined;
      const start = parseBoard(params.get("start")) ?? savedStart ?? board;
      const next = { room, board, start, guest };
      const location = urlFor(next);
      if (location !== window.location.href) window.history.replaceState(window.history.state, "", location);
      try {
        window.sessionStorage.setItem(storageKey, new URLSearchParams({ room, start }).toString());
      } catch {
        // Direct invites and board switching remain available.
      }
      setSession(next);
      setCopyStatus("");
    }

    readRoom();
    window.addEventListener("hashchange", readRoom);
    return () => window.removeEventListener("hashchange", readRoom);
  }, [project]);

  function selectBoard(board: Board) {
    if (!session || session.board === board) return;
    const next = { ...session, board };
    window.history.replaceState(window.history.state, "", urlFor(next));
    setSession(next);
  }

  async function copyInvite() {
    if (!session) return;
    try {
      await navigator.clipboard.writeText(urlFor(session, true));
      setCopyStatus("Invite link copied");
    } catch {
      setShowLink(true);
      setCopyStatus("Select and copy the invite link");
    }
  }

  let back = "#presentation";
  if (session?.board === "topology" || session?.board === "implementation" || session?.board === "architecture") back = "#architecture";
  if (session?.board === "infrastructure") back = "#scale";
  if (session?.board === "failure") back = "#failure-modes";

  return (
    <>
      <header className={styles.heading}>
        <div>
          <p className="eyebrow">Shared whiteboard</p>
          <h1>{title}</h1>
        </div>
        <Link className="text-link" href={`${href}${back}`}>Back to system</Link>
      </header>
      {session ? (
        <>
          <div className={styles.controls}>
            <div className={styles.boardChooser} role="group" aria-label="Choose a drawing board">
              {primaryBoards.map(({ id, label }) => (
                <button type="button" key={id} aria-pressed={session.board === id} onClick={() => selectBoard(id)}>{label}</button>
              ))}
              <select
                aria-label="More boards"
                value={primaryBoards.some(({ id }) => session.board === id) ? "" : session.board}
                onChange={(event) => {
                  const board = parseBoard(event.target.value);
                  if (board) selectBoard(board);
                }}
              >
                <option value="" disabled>More boards</option>
                {secondaryBoards.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </div>
            <div className={styles.invite}><button type="button" className={styles.share} onClick={copyInvite}>Copy invite link</button></div>
          </div>
          {showLink ? <input className={styles.shareInput} aria-label="Invite link" onFocus={(event) => event.target.select()} value={urlFor(session, true)} readOnly /> : null}
          <p className={styles.hint}>
            Anyone with the invite link can draw. Export drawings you want to keep.
            <span className={styles.copyStatus} role="status">{copyStatus}</span>
          </p>
          <Whiteboard key={`${session.room}:${session.board}`} project={project} room={session.room} board={session.board} guest={session.guest} diagrams={diagrams} />
        </>
      ) : <p className={styles.loading} role="status">Preparing your board…</p>}
    </>
  );
}
