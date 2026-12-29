export interface InglesMonthModule {
  id: string;
  title: string;
  focus: string;
  topics: string[];
  practice: string;
}

export interface InglesDocSnapshot {
  title: string;
  months: InglesMonthModule[];
  rawContent: string;
  syncedAt: string;
}

export interface InglesState {
  completedTopics: Record<string, boolean>;
  notes: string;
  vocabularyNotes: string;
  courseAccessNotes: string;
  courseLogin: string;
  coursePassword: string;
  docSnapshot: InglesDocSnapshot | null;
}
