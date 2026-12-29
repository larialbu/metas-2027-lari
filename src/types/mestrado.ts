export interface MestradoTask {
  id: string;
  text: string;
  done: boolean;
}

export interface MestradoLink {
  id: string;
  title: string;
  url: string;
}

export interface MestradoDocSnapshot {
  title: string;
  content: string;
  wordCount: number;
  estimatedPages: number;
  sections: string[];
  syncedAt: string;
}

export interface MestradoState {
  notes: string;
  advisorNotes: string;
  tasks: MestradoTask[];
  links: MestradoLink[];
  docSnapshot: MestradoDocSnapshot | null;
}
