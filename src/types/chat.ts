export interface SavedToolSummary {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  result: string | null;
}

export interface SavedTurn {
  question: string;
  answer: string;
  tools: SavedToolSummary[];
  blocked?: "question" | "answer";
  stopped?: boolean;
  failed?: boolean;
}

export interface ConversationThread {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  turns: SavedTurn[];
}
