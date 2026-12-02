import type { SystemTopology } from "./topology";

type DiagramConnection = { node: string; relation: string; direction: "in" | "out" | "both" };
type DiagramBranch = { condition: string; result: string };

export type SystemDiagrams = {
  architecture: {
    hub: string;
    description: string;
    branches: [DiagramConnection, DiagramConnection, DiagramConnection];
    caption: string;
  };
  sequence: {
    actors: [string, string, string, string];
    messages: { from: string; to: string; label: string; kind: "request" | "response" | "event"; narration: string }[];
    caption: string;
  };
  failure: {
    title: string;
    trigger: string;
    branches: [DiagramBranch, DiagramBranch];
    caption: string;
  };
};

export type SystemDeepDive = {
  slug: string;
  focus: string;
  contribution: string;
  outcome: { headline: string; detail: string };
  operation: string;
  diagrams: SystemDiagrams;
  decision: { title: string; detail: string; tradeoff: string };
  exception: { step: number; title: string; detail: string };
};

type InfrastructureStage = {
  name: string;
  detail: string;
  technology?: string;
  next?: string;
};

type InfrastructureLayer = {
  kind: "traffic" | "cache" | "data" | "events";
  stage: 0 | 1 | 2 | 3;
  known?: string;
  option: { name: string; detail: string };
};

export type InfrastructureMap = {
  stages: [InfrastructureStage, InfrastructureStage, InfrastructureStage, InfrastructureStage];
  layers: [InfrastructureLayer, InfrastructureLayer, InfrastructureLayer, InfrastructureLayer];
};

export type RuntimeBoundary = {
  title: string;
  detail: string;
  status: "documented" | "platform" | "unverified";
};

export type ImplementationMap = {
  runtime: RuntimeBoundary[];
  boundaries: { stage: 0 | 1 | 2 | 3; title: string; detail: string; technology?: string }[];
  decisions: { title: string; detail: string }[];
  platformScope: string;
  limits: string;
};

export type MarkupDiagrams = SystemDiagrams & {
  topology: SystemTopology;
  infrastructure: InfrastructureMap;
  implementation: ImplementationMap;
};
