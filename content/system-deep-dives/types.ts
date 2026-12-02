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
  constraint: string;
  components: { name: string; responsibility: string; state: string }[];
  interfaces: { name: string; exchange: string }[];
  operation: { title: string; steps: { label: string; detail: string }[] };
  diagrams: SystemDiagrams;
  ownership: string[];
  decisions: { title: string; choice: string; tradeoff: string }[];
  scale: { implemented: string; considerations: { name: string; detail: string }[] };
  edgeCases: { title: string; response: string }[];
  validation: string;
  outcome: string;
  reach: {
    indicators: { value: string; label: string; context: string }[];
    audience: string;
    evidence: string;
  };
  lesson: string;
  discussion: { question: string; cue: string }[];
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
  known: string;
  unknown: string;
  option: { name: string; detail: string };
};

export type InfrastructureMap = {
  stages: [InfrastructureStage, InfrastructureStage, InfrastructureStage, InfrastructureStage];
  layers: [InfrastructureLayer, InfrastructureLayer, InfrastructureLayer, InfrastructureLayer];
};

export type MarkupDiagrams = SystemDiagrams & { infrastructure: InfrastructureMap };
