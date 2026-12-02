"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CaptureUpdateAction, Excalidraw, serializeAsJSON } from "@excalidraw/excalidraw";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { AppState, ExcalidrawImperativeAPI, ExcalidrawProps } from "@excalidraw/excalidraw/types";
import "@excalidraw/excalidraw/index.css";
import type { SystemDiagrams } from "@/content/system-deep-dives/types";
import { buildMarkupScene } from "@/lib/markup/seed";
import styles from "./markup-whiteboard.module.css";

type Board = "architecture" | "sequence" | "failure" | "blank";
type Guest = { name: string; icon: string; color: string };
type Person = Guest & { id: string; board: Board };
type Status = "connecting" | "online" | "reconnecting" | "offline";
type SessionMessage =
  | { type: "snapshot" | "patch"; elements: ExcalidrawElement[] }
  | { type: "people"; people: Person[] }
  | { type: "error"; message: string };

type Props = {
  project: string;
  room: string;
  board: Board;
  guest: Guest;
  diagrams: SystemDiagrams;
};

const supportedTypes = new Set([
  "rectangle", "diamond", "ellipse", "line", "arrow", "freedraw", "text", "frame",
]);
const patchInterval = 250;
const patchBytes = 230 * 1024;
const elementBytes = 32 * 1024;
const maxPoints = 2_048;
const maxText = 4_000;

const statusLabels: Record<Status, string> = {
  connecting: "Joining room",
  online: "Live",
  reconnecting: "Reconnecting",
  offline: "Offline",
};

const canvasOptions: ExcalidrawProps["UIOptions"] = {
  canvasActions: {
    clearCanvas: false,
    export: false,
    loadScene: false,
    saveToActiveFile: false,
    saveAsImage: false,
    toggleTheme: false,
  },
  tools: { image: false },
};

function isGuide(element: ExcalidrawElement) {
  return element.id.startsWith("guide-");
}

function canShare(element: ExcalidrawElement) {
  return !isGuide(element) && supportedTypes.has(element.type);
}

function hasActiveEdit(state: AppState) {
  return state.isLoading || state.cursorButton === "down" || state.selectedElementsAreBeingDragged ||
    state.isResizing || state.isRotating || Boolean(
      state.newElement || state.multiElement || state.resizingElement || state.editingTextElement || state.editingFrame,
    );
}

function compareRevision(a: ExcalidrawElement, b: ExcalidrawElement) {
  return a.version - b.version || b.versionNonce - a.versionNonce;
}

function orderElements(a: ExcalidrawElement, b: ExcalidrawElement) {
  const aIndex = a.index ?? "";
  const bIndex = b.index ?? "";
  if (aIndex !== bIndex) return aIndex < bIndex ? -1 : 1;
  return a.id.localeCompare(b.id);
}

function disconnectLink(_element: unknown, event: CustomEvent) {
  event.preventDefault();
}

export default function MarkupWhiteboard(props: Props) {
  const { project, room, board } = props;

  return <WhiteboardSession key={JSON.stringify([project, room, board])} {...props} />;
}

function WhiteboardSession({ project, room, board, guest, diagrams }: Props) {
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [status, setStatus] = useState<Status>("connecting");
  const [error, setError] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const { name, icon, color } = guest;
  const guide = useMemo(() => buildMarkupScene(diagrams, board), [diagrams, board]);
  const initialData = useMemo(() => ({ elements: structuredClone(guide) }), [guide]);

  // Keep unacknowledged edits around until an equivalent or newer revision arrives.
  const confirmed = useRef(new Map<string, ExcalidrawElement>());
  const pending = useRef(new Map<string, ExcalidrawElement>());
  const visible = useRef(new Map<string, ExcalidrawElement>());
  const dirty = useRef(new Set<string>());
  const requestFlush = useRef<(() => void) | null>(null);
  const requestSceneUpdate = useRef<(() => void) | null>(null);
  const sceneUpdateDeferred = useRef(false);
  const hasCentered = useRef(false);
  const skippedSize = useRef(false);
  const repairQueued = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setTheme(root.dataset.theme === "light" ? "light" : "dark");
    const observer = new MutationObserver(update);
    update();
    observer.observe(root, { attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const handleChange = useCallback((elements: readonly ExcalidrawElement[], appState: AppState) => {
    if (hasActiveEdit(appState)) return;

    let lockedGuideCount = 0;
    let unsupported = false;

    for (const element of elements) {
      if (isGuide(element)) {
        if (element.locked && !element.isDeleted) lockedGuideCount++;
        continue;
      }

      if (!canShare(element)) {
        unsupported = true;
        continue;
      }

      const previous = visible.current.get(element.id);
      if (
        previous?.version === element.version &&
        previous.versionNonce === element.versionNonce
      ) continue;

      // Excalidraw mutates scene elements in place. Keep committed revisions detached from the editor.
      const shared = structuredClone({ ...element, link: null, customData: undefined });
      visible.current.set(element.id, shared);
      pending.current.set(element.id, shared);
      dirty.current.add(element.id);
    }

    if (dirty.current.size) requestFlush.current?.();
    if (sceneUpdateDeferred.current) requestSceneUpdate.current?.();

    if (api && !hasCentered.current && guide.length > 0 && lockedGuideCount === guide.length) {
      hasCentered.current = true;
      requestAnimationFrame(() => api.scrollToContent(guide, { fitToViewport: true, viewportZoomFactor: 0.85 }));
    }

    // The editor's bulk unlock actions and alternate paste paths can bypass toolbar controls.
    if (api && !repairQueued.current && (unsupported || lockedGuideCount !== guide.length)) {
      repairQueued.current = true;
      queueMicrotask(() => {
        repairQueued.current = false;
        if (hasActiveEdit(api.getAppState())) return;
        api.updateScene({
          elements: [...structuredClone(guide), ...api.getSceneElementsIncludingDeleted().filter(canShare)],
          captureUpdate: CaptureUpdateAction.NEVER,
        });
      });
    }
  }, [api, guide]);

  useEffect(() => {
    if (!api) return;

    let disposed = false;
    let socket: WebSocket | undefined;
    let joined = false;
    let reconnects = 0;
    let flushTimer: number | undefined;
    let reconnectTimer: number | undefined;
    let joinTimer: number | undefined;
    let sceneUpdateQueued = false;
    const encoder = new TextEncoder();

    function updateScene() {
      if (!api || disposed) return;
      if (hasActiveEdit(api.getAppState())) {
        sceneUpdateDeferred.current = true;
        return;
      }
      sceneUpdateDeferred.current = false;

      const next = new Map(confirmed.current);
      for (const [id, local] of pending.current) {
        const remote = next.get(id);
        if (remote && compareRevision(remote, local) >= 0) {
          pending.current.delete(id);
          dirty.current.delete(id);
        } else {
          next.set(id, local);
        }
      }

      const previous = visible.current;
      const changed = [...next].some(([id, element]) => {
        const current = previous.get(id);
        return !current || compareRevision(element, current) !== 0;
      });

      visible.current = next;

      if (changed || previous.size !== next.size) {
        api.updateScene({
          elements: structuredClone([...guide, ...Array.from(next.values()).sort(orderElements)]),
          captureUpdate: CaptureUpdateAction.NEVER,
        });
      }

      if (!hasCentered.current && guide.length === 0 && next.size > 0) {
        hasCentered.current = true;
        api.scrollToContent(undefined, { fitToViewport: true, viewportZoomFactor: 0.85 });
      }
    }

    function scheduleSceneUpdate() {
      if (sceneUpdateQueued) return;
      sceneUpdateQueued = true;
      queueMicrotask(() => {
        sceneUpdateQueued = false;
        updateScene();
      });
    }

    function accept(elements: ExcalidrawElement[], snapshot: boolean) {
      if (snapshot) confirmed.current.clear();

      for (const element of elements) {
        if (!canShare(element)) continue;
        const current = confirmed.current.get(element.id);
        if (current && compareRevision(element, current) < 0) continue;

        confirmed.current.set(element.id, element);

        const local = pending.current.get(element.id);
        if (local && compareRevision(element, local) >= 0) {
          pending.current.delete(element.id);
          dirty.current.delete(element.id);
        }
      }

      if (snapshot) {
        // The connection may have dropped between sending a patch and its acknowledgment.
        for (const id of pending.current.keys()) dirty.current.add(id);
      }

      scheduleSceneUpdate();
    }

    function flush() {
      if (!joined || socket?.readyState !== WebSocket.OPEN) return;
      if (socket.bufferedAmount > patchBytes) return;

      const ids: string[] = [];
      const elements: ExcalidrawElement[] = [];
      let bytes = 64;

      for (const id of dirty.current) {
        const element = pending.current.get(id);
        if (!element) {
          dirty.current.delete(id);
          continue;
        }

        const size = encoder.encode(JSON.stringify(element)).length + 1;
        if (
          size > elementBytes ||
          ("points" in element && element.points.length > maxPoints) ||
          (element.type === "text" && element.text.length > maxText)
        ) {
          dirty.current.delete(id);
          skippedSize.current = true;
          if (!disposed) setError("A drawing is too large to share. You can keep it in your export.");
          continue;
        }

        if (bytes + size > patchBytes || elements.length === 16) break;
        bytes += size;
        ids.push(id);
        elements.push(element);
      }

      if (!elements.length) return;

      try {
        socket.send(JSON.stringify({ type: "patch", elements }));
        for (const id of ids) dirty.current.delete(id);
      } catch {
        socket.close();
      }
    }

    function scheduleFlush() {
      if (!joined || flushTimer !== undefined) return;
      flushTimer = window.setTimeout(() => {
        flushTimer = undefined;
        flush();
        if (dirty.current.size) scheduleFlush();
      }, patchInterval);
    }

    function reconnect() {
      if (disposed || reconnectTimer !== undefined) return;
      const online = navigator.onLine;
      setStatus(online ? "reconnecting" : "offline");
      if (!online) return;

      const delay = Math.min(750 * 2 ** reconnects, 10_000);
      reconnects++;
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = undefined;
        connect();
      }, delay);
    }

    function connect() {
      if (disposed) return;
      if (socket && socket.readyState < WebSocket.CLOSING) return;
      if (!navigator.onLine) {
        setStatus("offline");
        return;
      }

      const url = new URL("/live-markup", window.location.href);
      url.protocol = url.protocol === "https:" ? "wss:" : "ws:";

      let connection: WebSocket;
      try {
        connection = new WebSocket(url);
      } catch {
        reconnect();
        return;
      }

      socket = connection;
      joinTimer = window.setTimeout(() => connection.close(), 10_000);

      connection.onopen = () => {
        if (disposed || connection !== socket) return;
        try {
          connection.send(JSON.stringify({ type: "join", project, room, board, guest: { name, icon, color } }));
        } catch {
          connection.close();
        }
      };

      connection.onmessage = (event) => {
        if (disposed || connection !== socket || typeof event.data !== "string") return;
        let message: SessionMessage;
        try {
          message = JSON.parse(event.data);
        } catch {
          return;
        }
        if (!message || typeof message !== "object") return;

        switch (message.type) {
          case "snapshot":
            if (!Array.isArray(message.elements)) return;
            joined = true;
            reconnects = 0;
            window.clearTimeout(joinTimer);
            setStatus("online");
            if (!skippedSize.current) setError("");
            accept(message.elements, true);
            scheduleFlush();
            break;

          case "patch":
            if (joined && Array.isArray(message.elements)) accept(message.elements, false);
            break;

          case "people":
            if (Array.isArray(message.people)) setPeople(message.people);
            break;

          case "error":
            if (typeof message.message === "string") setError(message.message);
            break;
        }
      };

      connection.onclose = () => {
        if (disposed || connection !== socket) return;
        joined = false;
        window.clearTimeout(joinTimer);
        window.clearTimeout(flushTimer);
        flushTimer = undefined;
        setPeople([]);
        reconnect();
      };
    }

    function handleOnline() {
      window.clearTimeout(reconnectTimer);
      reconnectTimer = undefined;
      setStatus("reconnecting");
      connect();
    }

    function handleOffline() {
      window.clearTimeout(reconnectTimer);
      reconnectTimer = undefined;
      socket?.close();
      setStatus("offline");
    }

    requestFlush.current = scheduleFlush;
    requestSceneUpdate.current = scheduleSceneUpdate;
    connect();
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      disposed = true;
      flush();
      requestFlush.current = null;
      requestSceneUpdate.current = null;
      window.clearTimeout(joinTimer);
      window.clearTimeout(flushTimer);
      window.clearTimeout(reconnectTimer);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      socket?.close();
    };
  }, [api, board, color, guide, icon, name, project, room]);

  function exportBoard() {
    if (!api) return;
    const elements = api.getSceneElements().filter((element) => isGuide(element) || canShare(element));
    const documentData = serializeAsJSON(elements, api.getAppState(), {}, "local");
    const url = URL.createObjectURL(new Blob([documentData], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = [project, board, "markup.excalidraw"].join("-");
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  }

  function centerBoard() {
    api?.scrollToContent(guide.length > 0 ? guide : undefined, {
      fitToViewport: true,
      viewportZoomFactor: 0.85,
    });
  }

  const allowPaste: NonNullable<ExcalidrawProps["onPaste"]> = (data) =>
    (!data.files || Object.keys(data.files).length === 0) &&
    !data.elements?.some((element) => !supportedTypes.has(element.type));

  return (
    <section className={styles.whiteboard} aria-label="Collaborative whiteboard">
      <div className={styles.ribbon}>
        <div className={styles.session}>
          <span className={styles.status} data-status={status} role="status">
            <i aria-hidden="true" />
            {statusLabels[status]}
          </span>
          <ul className={styles.people} aria-label="People in the room">
            {(people.length ? people : [{ id: "local", board, name, icon, color }]).map((person) => (
              <li key={person.id} className={styles.person}>
                <span
                  aria-hidden="true"
                  className={styles.personIcon}
                  style={{ backgroundColor: /^#[0-9a-f]{6}$/i.test(person.color) ? person.color : undefined }}
                >
                  {person.icon}
                </span>
                {person.name}
                {person.id === "local" && " (you)"}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.actions}>
          <button className={styles.button} type="button" onClick={centerBoard} disabled={!api}>
            Center board
          </button>
          <button className={styles.button} type="button" onClick={exportBoard} disabled={!api}>
            Export drawing
          </button>
        </div>
      </div>
      {(error || status === "offline" || status === "reconnecting") && (
        <p className={styles.note} role="status">
          {error || "You can keep drawing while this tab reconnects."}
        </p>
      )}
      <div
        className={styles.canvas}
        onDragOverCapture={(event) => event.preventDefault()}
        onDropCapture={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <Excalidraw
          name={project}
          theme={theme}
          initialData={initialData}
          excalidrawAPI={setApi}
          onChange={handleChange}
          onPaste={allowPaste}
          onLinkOpen={disconnectLink}
          UIOptions={canvasOptions}
          handleKeyboardGlobally={false}
          validateEmbeddable={false}
        />
      </div>
      <p className={styles.hint}>
        {guide.length > 0 ? "The diagram is locked. Draw or type on top to add shared notes." : "Draw or type to add shared notes."}
      </p>
    </section>
  );
}
