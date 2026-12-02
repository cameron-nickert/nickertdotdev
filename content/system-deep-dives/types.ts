export type SystemDeepDive = {
  slug: string;
  focus: string;
  constraint: string;
  components: { name: string; responsibility: string; state: string }[];
  interfaces: { name: string; exchange: string }[];
  operation: { title: string; steps: { label: string; detail: string }[] };
  ownership: string[];
  decisions: { title: string; choice: string; tradeoff: string }[];
  edgeCases: { title: string; response: string }[];
  validation: string;
  outcome: string;
  lesson: string;
  discussion: { question: string; cue: string }[];
};
