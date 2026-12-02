import { ROUNDNESS, convertToExcalidrawElements } from "@excalidraw/excalidraw";
import type { SystemTopology } from "@/content/system-deep-dives/topology";
import type { ImplementationMap, InfrastructureMap, MarkupDiagrams, SystemDiagrams } from "@/content/system-deep-dives/types";

type Board = keyof MarkupDiagrams | "blank";
type Skeleton = NonNullable<Parameters<typeof convertToExcalidrawElements>[0]>[number];
type LinearPoints = Extract<Skeleton, { type: "arrow" | "line" }>["points"];
type Point = [x: number, y: number];

const WIDTH = 1040;
const MARGIN = 44;
const INK = "#223036";
const MUTED = "#47565b";
const LINE = "#829397";
const PAPER = "#fffaf0";
const PANEL = "#f1e6cf";
const ACCENT = "#286663";
const ACCENT_FILL = "#d9e9e1";
const CAUTION_FILL = "#f4dfcd";
const TOPOLOGY_PAPER = "#f5f0e5";
const TOPOLOGY_INK = "#17352f";
const TOPOLOGY_MUTED = "#435950";
const CALL_STROKE = "#275e57";
const ASYNC_STROKE = "#884024";

function wrap(text: string, maxCharacters: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && line.length + word.length + 1 > maxCharacters) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function rect(id: string, x: number, y: number, width: number, height: number, fill: string) {
  return {
    id: `guide-${id}`, type: "rectangle", x, y, width, height,
    strokeColor: INK, backgroundColor: fill, fillStyle: "solid", strokeWidth: 2,
    roughness: 0, locked: true
  } satisfies Skeleton;
}

function label(id: string, x: number, y: number, text: string, fontSize: number, strokeColor = INK) {
  return {
    id: `guide-${id}`, type: "text", x, y, text, fontSize,
    fontFamily: 2, strokeColor, roughness: 0, locked: true
  } satisfies Skeleton;
}

function connector(id: string, path: Point[], direction: "in" | "out" | "both" | "none", strokeColor = INK, dashed = false): Skeleton {
  const [[x, y]] = path;
  const points: Point[] = path.map(([px, py]) => [px - x, py - y]);
  return {
    id: `guide-${id}`, type: "arrow", x, y,
    points: points as LinearPoints,
    strokeColor, strokeWidth: 2, strokeStyle: dashed ? "dashed" : "solid",
    startArrowhead: direction === "in" || direction === "both" ? "triangle" : null,
    endArrowhead: direction === "out" || direction === "both" ? "triangle" : null,
    roughness: 0, locked: true
  };
}

function frame(height: number, title: string, caption: string): Skeleton[] {
  return [
    rect("paper", 0, 0, WIDTH, height, PAPER),
    label("title", MARGIN, 30, title, 30),
    connector("header-rule", [[MARGIN, 76], [WIDTH - MARGIN, 76]], "none", LINE),
    label("caption", MARGIN, height - 76, wrap(caption, 103).join("\n"), 17, MUTED)
  ];
}

function architecture({ hub, description, branches, caption }: SystemDiagrams["architecture"]): Skeleton[] {
  const nodes = frame(560, "Component map", caption);
  const cardWidth = 294;
  const cardGap = (WIDTH - MARGIN * 2 - cardWidth * 3) / 2;
  const hubX = 304;
  const hubY = 112;
  const hubWidth = 432;
  const hubHeight = 132;
  const branchY = 325;

  branches.forEach(({ node, relation, direction }, index) => {
    const x = MARGIN + index * (cardWidth + cardGap);
    const anchorX = hubX + (index + 1) * hubWidth / 4;
    const midpoint = x + cardWidth / 2;
    const start: Point = [anchorX, hubY + hubHeight + 6];
    const end: Point = [midpoint, branchY - 6];
    const path: Point[] = anchorX === midpoint ? [start, end] : [start, [anchorX, 282], [midpoint, 282], end];

    nodes.push(connector(`branch-${index}-arrow`, path, direction, ACCENT));
    nodes.push(rect(`branch-${index}-card`, x, branchY, cardWidth, 122, PANEL));
    nodes.push(label(`branch-${index}-name`, x + 18, branchY + 16, node, 23));
    nodes.push(label(`branch-${index}-relation`, x + 18, branchY + 56, wrap(relation, 30).join("\n"), 17, MUTED));
  });

  nodes.push(rect("hub-card", hubX, hubY, hubWidth, hubHeight, ACCENT_FILL));
  nodes.push(label("hub-name", hubX + 20, hubY + 17, hub, 26));
  nodes.push(label("hub-description", hubX + 20, hubY + 58, wrap(description, 44).join("\n"), 18, MUTED));
  return nodes;
}

function sequence({ actors, messages, caption }: SystemDiagrams["sequence"]): Skeleton[] {
  const actorY = 104;
  const actorWidth = 214;
  const actorHeight = 56;
  const stepHeight = 65;
  const firstArrowY = 226;
  const laneBottom = firstArrowY + messages.length * stepHeight - 32;
  const nodes = frame(laneBottom + 106, "Sequence of events", caption);
  const halfActorWidth = actorWidth / 2;
  const laneWidth = (WIDTH - MARGIN * 2 - actorWidth) / (actors.length - 1);
  const laneX = (index: number) => MARGIN + halfActorWidth + index * laneWidth;

  actors.forEach((actor, index) => {
    const centerX = laneX(index);
    const x = centerX - halfActorWidth;
    nodes.push(rect(`actor-${index}-card`, x, actorY, actorWidth, actorHeight, ACCENT_FILL));
    nodes.push(label(`actor-${index}-name`, x + 14, actorY + 15, actor, 20));
    nodes.push(connector(`actor-${index}-lifeline`, [[centerX, actorY + actorHeight + 3], [centerX, laneBottom]], "none", LINE, true));
  });

  messages.forEach((message, index) => {
    const from = actors.indexOf(message.from);
    const to = actors.indexOf(message.to);
    if (from < 0 || to < 0) return;

    const y = firstArrowY + index * stepHeight;
    const fromX = laneX(from);
    const toX = laneX(to);
    const travel = Math.sign(to - from);
    const stroke = message.kind === "event" ? ACCENT : INK;
    const loop = from === to;
    const loopOffset = from === actors.length - 1 ? -98 : 98;
    const path: Point[] = loop
      ? [[fromX, y - 10], [fromX + loopOffset, y - 10], [fromX + loopOffset, y + 8], [fromX, y + 8]]
      : [[fromX + travel * 6, y], [toX - travel * 6, y]];
    const startX = loop ? Math.min(fromX, fromX + loopOffset) + 12 : Math.min(fromX, toX) + 12;
    const lineWidth = loop ? laneWidth : Math.abs(toX - fromX);
    const lines = wrap(`${index + 1}. ${message.label}`, Math.floor((lineWidth - 26) / 9));

    nodes.push(label(`message-${index}-label`, Math.min(startX, WIDTH - MARGIN - lineWidth), y - lines.length * 23 - 5, lines.join("\n"), 16, stroke));
    nodes.push(connector(`message-${index}-arrow`, path, "out", stroke, message.kind === "response"));
  });

  return nodes;
}

function failure({ title, trigger, branches, caption }: SystemDiagrams["failure"]): Skeleton[] {
  const nodes = frame(548, title, caption);
  const triggerX = 250;
  const triggerY = 112;
  const triggerWidth = 540;
  const triggerHeight = 108;
  const cardWidth = 450;
  const branchY = 303;

  branches.forEach(({ condition, result }, index) => {
    const x = index === 0 ? MARGIN : WIDTH - MARGIN - cardWidth;
    const anchorX = triggerX + (index + 1) * triggerWidth / 3;
    const midpoint = x + cardWidth / 2;
    const path: Point[] = [[anchorX, triggerY + triggerHeight + 6], [anchorX, 262], [midpoint, 262], [midpoint, branchY - 6]];

    nodes.push(connector(`result-${index}-arrow`, path, "out", ACCENT));
    nodes.push(rect(`result-${index}-card`, x, branchY, cardWidth, 134, index === 0 ? ACCENT_FILL : CAUTION_FILL));
    nodes.push(label(`result-${index}-condition`, x + 18, branchY + 17, condition, 21));
    nodes.push(label(`result-${index}-detail`, x + 18, branchY + 57, wrap(result, 46).join("\n"), 18, MUTED));
  });

  nodes.push(rect("trigger-card", triggerX, triggerY, triggerWidth, triggerHeight, PANEL));
  nodes.push(label("trigger-title", triggerX + 20, triggerY + 15, "Trigger", 23));
  nodes.push(label("trigger-detail", triggerX + 20, triggerY + 51, wrap(trigger, 53).join("\n"), 18, MUTED));
  return nodes;
}

function infrastructureWorkflow(stages: InfrastructureMap["stages"]) {
  const cardWidth = 202;
  const gap = (WIDTH - 2 * MARGIN - 4 * cardWidth) / 3;
  const cardX = (column: number) => MARGIN + column * (cardWidth + gap);
  const centerX = (column: number) => cardX(column) + cardWidth / 2;
  const stageY = 124;
  const stageCards = stages.map(({ name, detail, technology, next }) => ({
    title: wrap(name, 20),
    detail: wrap(detail, 25),
    technology: technology ? wrap(technology, 24) : [],
    next
  }));
  const stageHeight = Math.max(...stageCards.map(({ title, detail, technology }) =>
    47 + title.length * 22 + detail.length * 19 + technology.length * 18
  ));
  const stageBottom = stageY + stageHeight;
  const nodes: Skeleton[] = [];

  stageCards.forEach(({ title, detail, technology, next }, index) => {
    const x = cardX(index);
    const detailY = stageY + 33 + title.length * 22;
    nodes.push(rect(`stage-${index}-card`, x, stageY, cardWidth, stageHeight, ACCENT_FILL));
    nodes.push(label(`stage-${index}-number`, x + 13, stageY + 9, `STEP ${index + 1}`, 13, ACCENT));
    nodes.push(label(`stage-${index}-title`, x + 13, stageY + 28, title.join("\n"), 18));
    nodes.push(label(`stage-${index}-detail`, x + 13, detailY, detail.join("\n"), 15, MUTED));
    if (technology.length) {
      nodes.push(label(`stage-${index}-tech`, x + 13, detailY + detail.length * 19 + 6, technology.join("\n"), 14, ACCENT));
    }
    if (next) {
      const arrowY = stageY + stageHeight / 2;
      nodes.push(connector(`stage-${index}-arrow`, [[x + cardWidth + 4, arrowY], [cardX(index + 1) - 5, arrowY]], "out", ACCENT));
      nodes.push(label(`stage-${index}-edge`, x + cardWidth - 20, stageBottom + 12, wrap(next, 15).join("\n"), 13, MUTED));
    }
  });

  return { nodes, cardX, centerX, cardWidth, gap, stageBottom };
}

function infrastructure({ stages, layers }: InfrastructureMap): Skeleton[] {
  const workflow = infrastructureWorkflow(stages);
  const { cardX, centerX, cardWidth, stageBottom } = workflow;
  const optionY = stageBottom + 113;
  const optionCards = [...layers].sort((a, b) => a.stage - b.stage).map(({ kind, stage, option }) => ({
    kind, stage, title: wrap(option.name, 20), detail: wrap(option.detail, 25)
  }));
  const optionHeight = Math.max(...optionCards.map(({ title, detail }) =>
    48 + title.length * 22 + detail.length * 19
  ));
  const evidenceY = optionY + optionHeight + 36;
  const evidence = layers
    .flatMap(({ kind, known }) => known ? [{ kind, lines: wrap(known, 54) }] : []);
  const notesHeight = Math.max(0, ...evidence.map(({ lines }) => lines.length)) * 19;
  const nodes = frame(
    evidenceY + notesHeight + 100,
    "Infrastructure map",
    "Dashed branches are design options. Open Architecture in this room for the documented implementation and evidence limits."
  );
  const layerNames = {
    traffic: "TRAFFIC AND SERVERS",
    cache: "CACHING",
    data: "DATA AND SHARDING",
    events: "EVENTS AND QUEUES"
  };

  nodes.push(label("legends", MARGIN, 92, "DOCUMENTED WORKFLOW   /   SOLID ARROWS       •       DESIGN OPTIONS   /   DASHED BRANCHES", 15, MUTED));

  nodes.push(...workflow.nodes);

  optionCards.forEach(({ kind, stage, title, detail }, index) => {
    const x = cardX(index);
    const stageCenter = centerX(stage);
    const optionCenter = centerX(index);
    const bendY = optionY - 65;
    nodes.push(connector(`option-${kind}-path`, [[stageCenter, stageBottom + 6], [stageCenter, bendY], [optionCenter, optionY - 6]], "out", MUTED, true));
    nodes.push(rect(`option-${kind}-card`, x, optionY, cardWidth, optionHeight, CAUTION_FILL));
    nodes.push(label(`option-${kind}-type`, x + 13, optionY + 9, layerNames[kind], 12, MUTED));
    nodes.push(label(`option-${kind}-title`, x + 13, optionY + 30, title.join("\n"), 18));
    nodes.push(label(`option-${kind}-detail`, x + 13, optionY + 37 + title.length * 22, detail.join("\n"), 15, MUTED));
  });

  evidence.forEach(({ kind, lines }, index) => {
    const x = MARGIN + index * (WIDTH / 2 - 8);
    nodes.push(label(`evidence-${kind}-label`, x, evidenceY, `DOCUMENTED  ·  ${layerNames[kind]}`, 14, ACCENT));
    nodes.push(label(`evidence-${kind}-note`, x, evidenceY + 22, lines.join("\n"), 15, MUTED));
  });
  return nodes;
}

function documentedImplementation(diagram: InfrastructureMap, implementation: ImplementationMap): Skeleton[] {
  const workflow = infrastructureWorkflow(diagram.stages);
  const { centerX, cardWidth, gap, stageBottom } = workflow;
  const boundaries = [...implementation.boundaries].sort((a, b) => a.stage - b.stage).map((boundary) => ({
    stage: boundary.stage,
    title: wrap(boundary.title, 19),
    detail: wrap(boundary.detail, 24),
    technology: boundary.technology ? wrap(boundary.technology, 23) : []
  }));
  const boundaryY = stageBottom + 98;
  const boundaryHeight = Math.max(...boundaries.map(({ title, detail, technology }) =>
    43 + title.length * 22 + detail.length * 19 + technology.length * 18
  ));
  const boundaryStart = (WIDTH - boundaries.length * cardWidth - (boundaries.length - 1) * gap) / 2;
  const decisionY = boundaryY + boundaryHeight + 66;
  const decisionGap = 22;
  const decisionWidth = (WIDTH - 2 * MARGIN - decisionGap) / 2;
  const decisions = implementation.decisions.map(({ title, detail }) => ({
    title: wrap(title, 37),
    detail: wrap(detail, 50)
  }));
  const decisionHeight = Math.max(...decisions.map(({ title, detail }) => 29 + title.length * 23 + detail.length * 20));
  const scopeY = decisionY + decisionHeight + 20;
  const scope = wrap(implementation.platformScope, 103);
  const limits = wrap(implementation.limits, 103);
  const nodes = frame(
    scopeY + scope.length * 21 + 54 + limits.length * 21,
    "Documented implementation",
    implementation.limits
  );

  nodes.push(label("legends", MARGIN, 92, "SOLID ARROWS  /  WORKFLOW      •      LINKED NOTES  /  DOCUMENTED IMPLEMENTATION", 15, MUTED));
  nodes.push(...workflow.nodes);

  boundaries.forEach(({ stage, title, detail, technology }, index) => {
    const x = boundaryStart + index * (cardWidth + gap);
    const detailY = boundaryY + 29 + title.length * 22;
    nodes.push(connector(`boundary-${index}-path`, [
      [centerX(stage), stageBottom + 6],
      [centerX(stage), boundaryY - 35],
      [x + cardWidth / 2, boundaryY - 6]
    ], "none", ACCENT));
    nodes.push(rect(`boundary-${index}-card`, x, boundaryY, cardWidth, boundaryHeight, PANEL));
    nodes.push(label(`boundary-${index}-type`, x + 13, boundaryY + 9, `STEP ${stage + 1} DETAIL`, 12, ACCENT));
    nodes.push(label(`boundary-${index}-title`, x + 13, boundaryY + 25, title.join("\n"), 18));
    nodes.push(label(`boundary-${index}-detail`, x + 13, detailY, detail.join("\n"), 15, MUTED));
    if (technology.length) {
      nodes.push(label(`boundary-${index}-tech`, x + 13, detailY + detail.length * 19 + 5, technology.join("\n"), 14, ACCENT));
    }
  });

  nodes.push(label("decisions-label", MARGIN, decisionY - 32, "IMPLEMENTATION CHOICES", 16, ACCENT));
  decisions.forEach(({ title, detail }, index) => {
    const x = MARGIN + index * (decisionWidth + decisionGap);
    nodes.push(rect(`decision-${index}-card`, x, decisionY, decisionWidth, decisionHeight, ACCENT_FILL));
    nodes.push(label(`decision-${index}-title`, x + 14, decisionY + 9, title.join("\n"), 18));
    nodes.push(label(`decision-${index}-detail`, x + 14, decisionY + 14 + title.length * 23, detail.join("\n"), 15, MUTED));
  });
  nodes.push(label("platform-scope", MARGIN, scopeY, scope.join("\n"), 15, MUTED));
  nodes.push(...runtimeNotes(implementation.runtime));
  return nodes;
}

function runtimeNotes(boundaries: ImplementationMap["runtime"]): Skeleton[] {
  const x = WIDTH + 34;
  const width = 562;
  const inset = 22;
  const statusLabels = { documented: "DOCUMENTED", platform: "PLATFORM CONTEXT", unverified: "DEPLOYMENT UNVERIFIED" };
  const cards = boundaries.map(({ title, detail, status }) => ({
    title: wrap(title, 50),
    detail: wrap(detail, 66),
    status
  }));

  let y = 73;
  const nodes: Skeleton[] = [label("runtime-heading", x + inset, 21, "Runtime and dependencies", 24)];
  cards.forEach(({ title, detail, status }, index) => {
    const cardHeight = 56 + title.length * 21 + detail.length * 18;
    nodes.push(rect(`runtime-${index}-card`, x + inset, y, width - inset * 2, cardHeight, status === "unverified" ? CAUTION_FILL : PANEL));
    nodes.push(label(`runtime-${index}-status`, x + inset + 13, y + 9, statusLabels[status], 12, ACCENT));
    nodes.push(label(`runtime-${index}-title`, x + inset + 13, y + 29, title.join("\n"), 18));
    nodes.push(label(`runtime-${index}-detail`, x + inset + 13, y + 34 + title.length * 21, detail.join("\n"), 14, MUTED));
    y += cardHeight + 12;
  });

  return [rect("runtime-paper", x, 0, width, y + 10, PAPER), ...nodes];
}

function topologyIcon(id: string, kind: SystemTopology["nodes"][number]["kind"], x: number, y: number): Skeleton[] {
  const outline = (part: string, type: "rectangle" | "ellipse", dx: number, dy: number, width: number, height: number): Skeleton => ({
    ...rect(`${id}-icon-${part}`, x + dx, y + dy, width, height, "transparent"),
    type, strokeColor: CALL_STROKE, strokeWidth: 1.6
  });
  const line = (part: string, path: Point[]): Skeleton => {
    const [[dx, dy]] = path;
    const points = path.map(([px, py]): Point => [px - dx, py - dy]);
    return {
      id: `guide-${id}-icon-${part}`, type: "line", x: x + dx, y: y + dy,
      points: points as LinearPoints, strokeColor: CALL_STROKE, strokeWidth: 1.6,
      roughness: 0, locked: true
    };
  };
  const cylinder = () => [
    outline("surface", "ellipse", 4, 3, 20, 7),
    line("body", [[4, 6.5], [4, 22], [6, 24], [14, 26], [22, 24], [24, 22], [24, 6.5]])
  ];

  switch (kind) {
    case "client":
      return [
        outline("screen", "rectangle", 2, 3, 24, 16),
        line("stand", [[14, 19], [14, 25]]),
        line("base", [[8, 25], [20, 25]])
      ];
    case "service":
      return [
        outline("upper", "rectangle", 3, 4, 22, 8),
        outline("lower", "rectangle", 3, 16, 22, 8),
        outline("light-1", "ellipse", 7, 7, 2, 2),
        outline("light-2", "ellipse", 7, 19, 2, 2),
        line("slot-1", [[14, 8], [21, 8]]),
        line("slot-2", [[14, 20], [21, 20]])
      ];
    case "worker":
      return [
        line("cog", [[11, 2], [17, 2], [17, 6], [20, 8], [23, 6], [26, 11], [23, 13],
          [23, 15], [26, 17], [23, 22], [20, 20], [17, 22], [17, 26], [11, 26],
          [11, 22], [8, 20], [5, 22], [2, 17], [5, 15], [5, 13], [2, 11],
          [5, 6], [8, 8], [11, 6], [11, 2]]),
        outline("hub", "ellipse", 10, 10, 8, 8)
      ];
    case "store":
      return [
        ...cylinder(),
        line("tier", [[4, 14], [7, 16], [14, 17.5], [21, 16], [24, 14]])
      ];
    case "cache":
      return [
        ...cylinder(),
        line("bolt", [[15, 11], [11, 17], [16, 17], [13, 23]])
      ];
    case "index":
      return [
        line("document", [[12, 25], [4, 25], [4, 3], [14, 3], [20, 9], [20, 11]]),
        line("fold", [[14, 3], [14, 9], [20, 9]]),
        outline("lens", "ellipse", 12, 12, 10, 10),
        line("handle", [[20.5, 20.5], [26, 26]])
      ];
    case "external":
      return [
        line("cloud", [[7, 23], [3, 21], [1, 17], [3, 13], [7, 11], [10, 6],
          [15, 5], [19, 7], [21, 11], [25, 13], [27, 17], [25, 21], [21, 23], [7, 23]])
      ];
    case "queue":
      return [6, 14, 22].flatMap((row, index) => [
        outline(`message-${index}`, "rectangle", 3, row - 2, 4, 4),
        line(`row-${index}`, [[11, row], [25, row]])
      ]);
  }
}

function topology({ title, caption, width, height, boundaries, nodes, edges }: SystemTopology): Skeleton[] {
  const inset = 24;
  const top = 66;
  const captionLines = wrap(caption, Math.floor(width / 8));
  const board: Skeleton[] = [
    rect("topology-paper", 0, 0, width + inset * 2, top + height + captionLines.length * 20 + 34, TOPOLOGY_PAPER),
    label("topology-title", inset, 22, title, 24, TOPOLOGY_INK),
    label("topology-caption", inset, top + height + 10, captionLines.join("\n"), 15, TOPOLOGY_MUTED)
  ];
  const hasAsync = edges.some(({ kind }) => kind === "async");
  const legendRight = width + inset;
  const directX = legendRight - (hasAsync ? 220 : 83);
  board.push(connector("topology-legend-direct", [[directX, 36], [directX + 24, 36]], "out", CALL_STROKE));
  board.push(label("topology-legend-direct-label", directX + 32, 28, "Direct", 14, TOPOLOGY_MUTED));
  if (hasAsync) {
    const asyncX = legendRight - 124;
    board.push(connector("topology-legend-async", [[asyncX, 36], [asyncX + 24, 36]], "out", ASYNC_STROKE, true));
    board.push(label("topology-legend-async-label", asyncX + 32, 28, "Asynchronous", 14, TOPOLOGY_MUTED));
  }
  const centerLabel = (id: string, x: number, y: number, text: string, size: number, color: string): Skeleton => ({
    ...label(id, x, y, text, size, color),
    textAlign: "center", verticalAlign: "middle"
  });

  boundaries.forEach(({ id, label: name, x, y, width, height }) => {
    board.push({
      ...rect(`topology-${id}-boundary`, x + inset, y + top, width, height, "transparent"),
      strokeColor: "#78897d", strokeWidth: 1, strokeStyle: "dashed"
    });
    board.push(label(`topology-${id}-boundary-title`, x + inset + 12, y + top + 9, name, 14, TOPOLOGY_MUTED));
  });

  edges.forEach(({ points, kind }, index) => {
    const dashed = kind === "async";
    const path = points.map(([x, y]): Point => [x + inset, y + top]);
    board.push(connector(`topology-edge-${index}`, path, "out", dashed ? ASYNC_STROKE : CALL_STROKE, dashed));
  });

  const edgeLabelSize = 13;
  const metrics = document.createElement("canvas").getContext("2d");
  if (metrics) metrics.font = `${edgeLabelSize}px Helvetica, sans-serif`;
  edges.forEach(({ kind, label: name, labelX, labelY }, index) => {
    const x = labelX + inset;
    const y = labelY + top;
    if (metrics) {
      const maskWidth = metrics.measureText(name).width + 6;
      board.push({
        ...rect(`topology-edge-${index}-mask`, x - maskWidth / 2, y - 8, maskWidth, 16, TOPOLOGY_PAPER),
        strokeColor: "transparent", strokeWidth: 0
      });
    }
    board.push(centerLabel(`topology-edge-${index}-label`, x, y, name, edgeLabelSize, kind === "async" ? ASYNC_STROKE : CALL_STROKE));
  });

  nodes.forEach(({ id, label: name, detail, kind, x, y, width, height }) => {
    const left = x + inset;
    const topEdge = y + top;
    const centerX = left + width / 2;
    const centerY = topEdge + height / 2;
    board.push({
      ...rect(`topology-${id}-node`, left, topEdge, width, height, PAPER),
      strokeColor: "#42645c", strokeWidth: 1.5, roundness: { type: ROUNDNESS.ADAPTIVE_RADIUS, value: 8 }
    });
    board.push(...topologyIcon(`topology-${id}`, kind, centerX - 14, centerY - 34));
    board.push(centerLabel(`topology-${id}-name`, centerX, centerY + 8, name, 16, TOPOLOGY_INK));
    board.push(centerLabel(`topology-${id}-detail`, centerX, centerY + 27, detail, 13, TOPOLOGY_MUTED));
  });
  return board;
}

function stableSeed(id: string) {
  let hash = 2166136261;
  for (const character of id) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return hash >>> 1;
}

export function buildMarkupScene(diagrams: MarkupDiagrams, board: Board): ReturnType<typeof convertToExcalidrawElements> {
  const seeds = board === "topology" ? topology(diagrams.topology)
    : board === "architecture" ? architecture(diagrams.architecture)
    : board === "implementation" ? documentedImplementation(diagrams.infrastructure, diagrams.implementation)
    : board === "infrastructure" ? infrastructure(diagrams.infrastructure)
    : board === "sequence" ? sequence(diagrams.sequence)
    : board === "failure" ? failure(diagrams.failure)
    : [];

  if (!seeds.length) return [];

  return convertToExcalidrawElements(seeds, { regenerateIds: false }).map((element) => ({
    ...element,
    locked: true,
    seed: stableSeed(element.id),
    versionNonce: 0,
    updated: 0
  }));
}
