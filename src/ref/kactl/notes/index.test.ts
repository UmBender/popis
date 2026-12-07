import { describe, expect, it } from "vitest";
import { KACTL_DATA } from "../index";
import {
  KACTL_ENTRY_NOTES,
  KACTL_TOPIC_NOTES,
  kactlEntryNote,
  kactlTopicNote,
  type KactlEntryNote,
  type KactlTopicNote,
} from "./index";

// T101 AC-2: optional Portuguese KACTL notes lookup lives outside data.json and is empty by default.

describe("kactl notes hook", () => {
  it("kactlTopicNote and kactlEntryNote return undefined by default", () => {
    expect(KACTL_TOPIC_NOTES).toEqual({});
    expect(KACTL_ENTRY_NOTES).toEqual({});
    expect(kactlTopicNote("graph")).toBeUndefined();
    expect(kactlTopicNote("toString")).toBeUndefined();
    expect(kactlEntryNote("graph", "dinic")).toBeUndefined();
    expect(kactlEntryNote("constructor", "valueOf")).toBeUndefined();

    for (const topic of KACTL_DATA.topics) {
      expect(kactlTopicNote(topic.id), topic.id).toBeUndefined();
      for (const section of topic.sections) {
        for (const entry of section.entries) {
          expect(kactlEntryNote(topic.id, entry.id), entry.path).toBeUndefined();
        }
      }
    }

    // Type-level smoke check for T106 note shapes.
    const topicNote: KactlTopicNote = {
      summary: "Fluxos, caminhos mínimos e árvores.",
      intro: "Introdução ao tópico.",
      comparison: { head: ["Algoritmo", "Complexidade"], rows: [["Dinic", "O(V^2 E)"]] },
    };
    const entryNote: KactlEntryNote = {
      when: "Quando precisar de fluxo máximo.",
      explain: "Usa grafo de nível e DFS bloqueante.",
      pitfalls: ["Capacidades negativas não são suportadas."],
      visuals: [
        {
          kind: "diagram",
          title: "Grafo residual",
          diagram: {
            type: "tree",
            nodes: [
              { id: "s", label: "S", tone: "accent" },
              { id: "t", label: "T", parent: "s", tone: "correct" },
            ],
            edges: [{ from: "s", to: "t", label: "cap 4" }],
          },
        },
      ],
    };
    expect(topicNote.summary).toBeDefined();
    expect(entryNote.when).toBeDefined();
  });
});
