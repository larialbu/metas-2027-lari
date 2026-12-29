export interface BbtsProjectStep {
  id: string;
  text: string;
  done: boolean;
}

export interface BbtsProject {
  id: string;
  name: string;
  notes: string;
  nextSteps: BbtsProjectStep[];
  isCustom: boolean;
}

export type StudyTrackKey = "ia" | "fullstack";

export interface StudyTrackTopic {
  id: string;
  text: string;
  done: boolean;
}

export interface StudyTrackPhase {
  id: string;
  track: StudyTrackKey;
  phase: string;
  title: string;
  description: string;
  topics: StudyTrackTopic[];
  stack: string[];
  notes: string;
}

export type StudyProjectStatus = "ideia" | "fazendo" | "pausado" | "pronto";

export interface StudyProjectItem {
  id: string;
  title: string;
  description: string;
  stack: string;
  status: StudyProjectStatus;
  notes: string;
}
