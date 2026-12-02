import { randomUUID } from "node:crypto";
import { Firestore } from "@google-cloud/firestore";
import { WebSocket, WebSocketServer } from "ws";

const PROJECTS = new Set([
  "mb-way-bizum",
  "hold-for-review",
  "payment-methods-rollout-refund-api-ppp",
  "shopify-payments-card-present-gateway"
]);
const BOARDS = new Set(["topology", "architecture", "implementation", "infrastructure", "sequence", "failure", "blank"]);
const ELEMENT_TYPES = new Set(["rectangle", "diamond", "ellipse", "text", "line", "arrow", "freedraw", "frame"]);
const ELEMENT_FIELDS = [
  "id", "type", "version", "versionNonce", "isDeleted", "x", "y", "width", "height", "angle", "seed",
  "strokeColor", "backgroundColor", "fillStyle", "strokeWidth", "strokeStyle", "roundness", "roughness",
  "opacity", "index", "groupIds", "frameId", "boundElements", "updated", "locked", "text", "originalText",
  "fontSize", "fontFamily", "textAlign", "verticalAlign", "containerId", "autoResize", "lineHeight", "points",
  "lastCommittedPoint", "startBinding", "endBinding", "startArrowhead", "endArrowhead", "elbowed", "fixedSegments",
  "startIsSpecial", "endIsSpecial", "pressures", "simulatePressure", "name"
];
const ELEMENT_ID = /^[A-Za-z0-9_-]{1,80}$/;
const MAX_PATCH_BYTES = 256 * 1024;
const MAX_ELEMENT_BYTES = 32 * 1024;
const MAX_PATCH_ELEMENTS = 64;
const MAX_BOARD_ELEMENTS = 300;
const MAX_CLIENTS = 128;
const MAX_ROOM_CLIENTS = 16;
const MAX_MEMORY_BOARDS = 128;
const ELEMENT_TTL = 24 * 60 * 60 * 1000;
const PRESENCE_TTL = 2 * 60 * 1000;
const HEARTBEAT_INTERVAL = 15_000;
const PRESENCE_REFRESH_INTERVAL = 45_000;

class MarkupError extends Error {}

function parseJoin(message) {
  const { project, room, board, guest } = message;
  if (!PROJECTS.has(project) || typeof room !== "string" || !/^[0-9a-f]{32}$/.test(room) || !BOARDS.has(board)) {
    throw new MarkupError("This markup room or board is invalid.");
  }
  const name = typeof guest?.name === "string" && guest.name.trim();
  if (!name || name.length > 40 || /[\p{Cc}\p{Bidi_Control}]/u.test(name) ||
      typeof guest.icon !== "string" || !guest.icon.trim() || guest.icon.length > 16 || /[\p{Cc}\p{Bidi_Control}]/u.test(guest.icon) ||
      typeof guest.color !== "string" || !/^#[0-9a-f]{6}$/i.test(guest.color)) {
    throw new MarkupError("Choose a name, an icon, and a guest color.");
  }
  return { project, room, board, person: { id: randomUUID(), name, icon: guest.icon, color: guest.color, board } };
}

function validCoordinate(value) {
  return Number.isFinite(value) && Math.abs(value) <= 1_000_000;
}

function validPoint(point) {
  return Array.isArray(point) && point.length === 2 && point.every(validCoordinate);
}

function validId(id) {
  return typeof id === "string" && ELEMENT_ID.test(id);
}

function validColor(color) {
  return typeof color === "string" && /^[\w#(),.%\s-]{1,40}$/.test(color);
}

function validBinding(binding) {
  return binding == null || (validId(binding.elementId) && validCoordinate(binding.focus) && validCoordinate(binding.gap) &&
    (binding.fixedPoint == null || validPoint(binding.fixedPoint)));
}

function sanitizeElement(value) {
  if (!value || typeof value !== "object" || !validId(value.id) ||
      value.id.startsWith("guide-") || !ELEMENT_TYPES.has(value.type)) {
    throw new MarkupError("Only drawings and text can be shared.");
  }
  if (!Number.isSafeInteger(value.version) || value.version < 1 || !Number.isSafeInteger(value.versionNonce) ||
      typeof value.isDeleted !== "boolean" || ![value.x, value.y, value.width, value.height, value.angle].every(validCoordinate) ||
      Math.abs(value.width) > 32_768 || Math.abs(value.height) > 32_768 ||
      !Array.isArray(value.groupIds) || value.groupIds.length > 32 ||
      !value.groupIds.every(validId) ||
      (value.index != null && (typeof value.index !== "string" || !/^[0-9A-Za-z]{1,80}$/.test(value.index)))) {
    throw new MarkupError("An element has invalid geometry or revision information.");
  }
  if ((value.strokeColor != null && !validColor(value.strokeColor)) ||
      (value.backgroundColor != null && !validColor(value.backgroundColor)) ||
      (value.strokeWidth != null && (!Number.isFinite(value.strokeWidth) || value.strokeWidth < 0 || value.strokeWidth > 64)) ||
      (value.opacity != null && (!Number.isFinite(value.opacity) || value.opacity < 0 || value.opacity > 100)) ||
      (value.boundElements != null && (!Array.isArray(value.boundElements) || value.boundElements.length > 64 ||
        !value.boundElements.every(bound => validId(bound?.id) && ["arrow", "text"].includes(bound.type))))) {
    throw new MarkupError("An element has invalid drawing styles or bindings.");
  }
  if (["line", "arrow", "freedraw"].includes(value.type) &&
      (!Array.isArray(value.points) || value.points.length > 2048 || !value.points.every(validPoint) ||
        (value.lastCommittedPoint != null && !validPoint(value.lastCommittedPoint)) ||
        !validBinding(value.startBinding) || !validBinding(value.endBinding))) {
    throw new MarkupError("This stroke is too large or has invalid coordinates.");
  }
  if (value.type === "text" && (typeof value.text !== "string" || value.text.length > 4000 ||
      !Number.isFinite(value.fontSize) || value.fontSize < 1 || value.fontSize > 512)) {
    throw new MarkupError("This text element is too large or has invalid styling.");
  }
  const element = { link: null };
  for (const field of ELEMENT_FIELDS) {
    if (Object.hasOwn(value, field)) element[field] = value[field];
  }
  const json = JSON.stringify(element);
  if (Buffer.byteLength(json) > MAX_ELEMENT_BYTES) {
    throw new MarkupError("A drawing element exceeds the size limit.");
  }
  return { element, json };
}

function isNewer(incoming, current) {
  return !current || incoming.version > current.version ||
    (incoming.version === current.version && incoming.versionNonce < current.versionNonce);
}

function parsePatch(message) {
  if (!Array.isArray(message.elements) || message.elements.length > MAX_PATCH_ELEMENTS) {
    throw new MarkupError("Send up to 64 elements per update.");
  }
  const updates = new Map();
  for (const value of message.elements) {
    const update = sanitizeElement(value);
    const { id } = update.element;
    if (isNewer(update.element, updates.get(id)?.element)) updates.set(id, update);
  }
  return [...updates.values()];
}

function planPatch(current, updates) {
  const writes = [];
  const unchanged = [];
  for (const update of updates) {
    const existing = current.get(update.element.id)?.element;
    if (isNewer(update.element, existing)) writes.push(update);
    else unchanged.push(existing);
  }
  return { writes, unchanged };
}

function makeMemoryStore() {
  const boards = new Map();
  const presence = new Map();

  function prune() {
    const now = Date.now();
    for (const [key, entry] of boards) {
      for (const [id, row] of entry.rows) if (row.expiresAt <= now) entry.rows.delete(id);
      if (!entry.listener && !entry.rows.size) boards.delete(key);
    }
  }

  return {
    prune,
    watchBoard(scope, onUpdate) {
      prune();
      const key = `${scope.roomKey}/${scope.board}`;
      let entry = boards.get(key);
      if (!entry) {
        if (boards.size >= MAX_MEMORY_BOARDS) throw new MarkupError("The markup server is at capacity.");
        entry = { rows: new Map(), listener: null };
        boards.set(key, entry);
      }
      entry.listener = onUpdate;
      onUpdate([...entry.rows.values()], [], true);
      return () => { entry.listener = null; };
    },
    watchPeople({ roomKey }, onUpdate) {
      presence.set(roomKey, { rows: new Map(), onUpdate });
      onUpdate([]);
      return () => { presence.delete(roomKey); };
    },
    async setPerson({ roomKey }, person) {
      const entry = presence.get(roomKey);
      if (!entry) return;
      entry.rows.set(person.id, { person, expiresAt: Date.now() + PRESENCE_TTL });
      entry.onUpdate([...entry.rows.values()]);
    },
    async removePerson({ roomKey }, id) {
      const entry = presence.get(roomKey);
      if (!entry) return;
      entry.rows.delete(id);
      entry.onUpdate([...entry.rows.values()]);
    },
    async patch(scope, updates) {
      prune();
      const entry = boards.get(`${scope.roomKey}/${scope.board}`);
      if (!entry) throw new MarkupError("Rejoin the board before updating it.");
      const { writes, unchanged } = planPatch(entry.rows, updates);
      if (entry.rows.size + writes.filter(row => !entry.rows.has(row.element.id)).length > MAX_BOARD_ELEMENTS) {
        throw new MarkupError("This board has reached its drawing limit.");
      }
      const rows = writes.map(({ element }) => ({ element, expiresAt: Date.now() + ELEMENT_TTL }));
      for (const row of rows) entry.rows.set(row.element.id, row);
      if (rows.length) entry.listener?.(rows, [], false);
      return unchanged;
    }
  };
}

function makeFirestoreStore() {
  const db = new Firestore();
  const room = ({ roomKey }) => db.collection("portfolioMarkupRooms").doc(roomKey);
  const board = scope => room(scope).collection("portfolioMarkupBoards").doc(scope.board);
  const elements = scope => board(scope).collection("portfolioMarkupElements");
  const people = scope => room(scope).collection("portfolioMarkupGuests");

  function readElement(snapshot) {
    const data = snapshot.data();
    return { element: JSON.parse(data.json), expiresAt: data.expiresAt.toMillis() };
  }

  return {
    watchBoard(scope, onUpdate, onError) {
      let initial = true;
      return elements(scope).limit(MAX_BOARD_ELEMENTS).onSnapshot(snapshot => {
        const changes = snapshot.docChanges();
        const rows = changes.filter(change => change.type !== "removed").map(change => readElement(change.doc));
        const removed = changes.filter(change => change.type === "removed").map(change => change.doc.id);
        onUpdate(rows, removed, initial);
        initial = false;
      }, onError);
    },
    watchPeople(scope, onUpdate, onError) {
      return people(scope).where("expiresAt", ">", new Date()).limit(64).onSnapshot(snapshot => {
        onUpdate(snapshot.docs.map(doc => {
          const { expiresAt, ...person } = doc.data();
          return { person, expiresAt: expiresAt.toMillis() };
        }));
      }, onError);
    },
    setPerson(scope, person) {
      return people(scope).doc(person.id).set({ ...person, expiresAt: new Date(Date.now() + PRESENCE_TTL) });
    },
    removePerson(scope, id) {
      return people(scope).doc(id).delete();
    },
    async patch(scope, updates) {
      if (!updates.length) return [];
      const collection = elements(scope);
      return db.runTransaction(async transaction => {
        const refs = updates.map(({ element }) => collection.doc(element.id));
        const documents = await transaction.getAll(...refs);
        const current = new Map(documents.filter(doc => doc.exists).map(doc => [doc.id, readElement(doc)]));
        const { writes, unchanged } = planPatch(current, updates);
        const added = writes.filter(({ element }) => !current.has(element.id));
        if (added.length) {
          const existing = await transaction.get(collection.select().limit(MAX_BOARD_ELEMENTS));
          if (existing.size + added.length > MAX_BOARD_ELEMENTS) {
            throw new MarkupError("This board has reached its drawing limit.");
          }
        }
        const expiresAt = new Date(Date.now() + ELEMENT_TTL);
        for (const { element, json } of writes) transaction.set(collection.doc(element.id), { json, expiresAt });
        return unchanged;
      });
    }
  };
}

function isSameOrigin(request) {
  const forwarded = request.headers["x-forwarded-proto"]?.split(",")[0].trim();
  const scheme = process.env.K_SERVICE || request.socket.encrypted || forwarded === "https" ? "https" : "http";
  try {
    return Boolean(request.headers.host) && request.headers.origin === new URL(`${scheme}://${request.headers.host}`).origin;
  } catch {
    return false;
  }
}

function send(socket, message) {
  if (socket.readyState !== WebSocket.OPEN) return;
  if (socket.bufferedAmount > 8 * 1024 * 1024) socket.terminate();
  else socket.send(JSON.stringify(message));
}

function broadcast(clients, message) {
  for (const client of clients) send(client.socket, message);
}

function disconnect(client, message, code = 1008) {
  send(client.socket, { type: "error", message });
  client.socket.close(code);
}

export function attachMarkupServer(server) {
  const store = process.env.K_SERVICE ? makeFirestoreStore() : makeMemoryStore();
  const websocket = new WebSocketServer({ noServer: true, maxPayload: MAX_PATCH_BYTES, perMessageDeflate: false });
  const clients = new Set();
  const rooms = new Map();

  function publishPeople(room) {
    const people = room.presence.filter(row => row.expiresAt > Date.now()).map(row => row.person);
    const latest = JSON.stringify(people);
    if (latest === room.peopleJson) return;
    room.peopleJson = latest;
    broadcast(room.clients, { type: "people", people });
  }

  function refreshPerson(client) {
    const now = Date.now();
    if (client.presenceWrite || (client.lastPresenceRefresh && now - client.lastPresenceRefresh < PRESENCE_REFRESH_INTERVAL)) return;
    client.lastPresenceRefresh = now;
    client.presenceWrite = store.setPerson(client.scope, client.person)
      .catch(() => disconnect(client, "The markup room is temporarily unavailable.", 1011))
      .finally(() => { client.presenceWrite = null; });
  }

  function join(client, { project, room, board, person }) {
    const scope = { roomKey: `${project}_${room}`, board };
    let activeRoom = rooms.get(scope.roomKey);
    if (!activeRoom) {
      activeRoom = { boards: new Map(), clients: new Set(), presence: [], peopleJson: "[]" };
      rooms.set(scope.roomKey, activeRoom);
      activeRoom.stop = store.watchPeople(scope, rows => {
        activeRoom.presence = rows;
        publishPeople(activeRoom);
      }, () => {
        for (const member of activeRoom.clients) disconnect(member, "The markup room is temporarily unavailable.", 1011);
      });
    }
    if (activeRoom.clients.size >= MAX_ROOM_CLIENTS) throw new MarkupError("This markup room is full.");
    let activeBoard = activeRoom.boards.get(board);
    if (!activeBoard) {
      activeBoard = { rows: new Map(), clients: new Set(), ready: false };
      activeRoom.boards.set(board, activeBoard);
    }
    Object.assign(client, { scope, person, room: activeRoom, board: activeBoard });
    activeRoom.clients.add(client);
    activeBoard.clients.add(client);
    if (!activeBoard.stop) {
      activeBoard.stop = store.watchBoard(scope, (rows, removed, initial) => {
        for (const id of removed) activeBoard.rows.delete(id);
        const elements = [];
        for (const row of rows) {
          activeBoard.rows.set(row.element.id, row);
          if (row.expiresAt > Date.now()) elements.push(row.element);
        }
        activeBoard.ready = true;
        if (initial || elements.length) broadcast(activeBoard.clients, { type: initial ? "snapshot" : "patch", elements });
      }, () => {
        for (const member of activeBoard.clients) disconnect(member, "The markup board is temporarily unavailable.", 1011);
      });
    } else if (activeBoard.ready) {
      const elements = [...activeBoard.rows.values()].filter(row => row.expiresAt > Date.now()).map(row => row.element);
      send(client.socket, { type: "snapshot", elements });
    }
    send(client.socket, { type: "people", people: JSON.parse(activeRoom.peopleJson) });
    refreshPerson(client);
  }

  function leave(client) {
    clearTimeout(client.joinTimeout);
    clients.delete(client);
    if (!client.room) return;
    const { room, board, scope, person, presenceWrite } = client;
    board.clients.delete(client);
    room.clients.delete(client);
    if (!board.clients.size) {
      board.stop?.();
      room.boards.delete(scope.board);
    }
    if (!room.clients.size) {
      room.stop?.();
      rooms.delete(scope.roomKey);
    }
    void Promise.resolve(presenceWrite).then(() => store.removePerson(scope, person.id)).catch(() => {});
  }

  async function processMessage(client, data, binary) {
    if (client.socket.readyState !== WebSocket.OPEN) return;
    let message;
    try {
      if (binary) throw new Error();
      message = JSON.parse(data.toString());
    } catch {
      throw new MarkupError("Send markup as JSON.");
    }
    if (!client.room && message?.type === "join") {
      join(client, parseJoin(message));
      clearTimeout(client.joinTimeout);
    } else if (client.board?.ready && message?.type === "patch") {
      const unchanged = await store.patch(client.scope, parsePatch(message));
      if (unchanged.length) send(client.socket, { type: "patch", elements: unchanged });
    } else {
      throw new MarkupError("Join a markup board before sending updates.");
    }
  }

  websocket.on("connection", socket => {
    const client = { socket, alive: true, queue: Promise.resolve(), pending: 0, tokens: 20, lastMessage: Date.now() };
    clients.add(client);
    client.joinTimeout = setTimeout(() => disconnect(client, "Join a markup board to get started."), 8000);
    socket.on("pong", () => { client.alive = true; });
    socket.on("error", () => socket.terminate());
    socket.on("close", () => leave(client));
    socket.on("message", (data, binary) => {
      const now = Date.now();
      client.tokens = Math.min(20, client.tokens + (now - client.lastMessage) * 0.012);
      client.lastMessage = now;
      if (client.tokens < 1 || client.pending >= 16) {
        disconnect(client, "Markup updates are arriving too quickly.");
        return;
      }
      client.tokens--;
      client.pending++;
      client.queue = client.queue.then(() => processMessage(client, data, binary)).catch(error => {
        if (error instanceof MarkupError) {
          if (client.board?.ready) send(socket, { type: "error", message: error.message });
          else disconnect(client, error.message);
        } else {
          disconnect(client, "The markup server is temporarily unavailable.", 1011);
        }
      }).finally(() => { client.pending--; });
    });
  });

  const heartbeat = setInterval(() => {
    store.prune?.();
    for (const room of rooms.values()) publishPeople(room);
    for (const client of clients) {
      if (!client.alive) client.socket.terminate();
      else if (client.socket.readyState === WebSocket.OPEN) {
        client.alive = false;
        client.socket.ping();
        if (client.scope) refreshPerson(client);
      }
    }
  }, HEARTBEAT_INTERVAL);
  heartbeat.unref();

  function upgrade(request, socket, head) {
    if (request.url !== "/live-markup") return;
    if (!isSameOrigin(request)) {
      socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
      return;
    }
    if (clients.size >= MAX_CLIENTS) {
      socket.end("HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n");
      return;
    }
    websocket.handleUpgrade(request, socket, head, connection => websocket.emit("connection", connection));
  }
  server.on("upgrade", upgrade);

  return () => {
    clearInterval(heartbeat);
    server.off("upgrade", upgrade);
    for (const client of clients) client.socket.terminate();
    websocket.close();
  };
}
