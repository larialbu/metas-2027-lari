export type DmTriggerType = "comment_post_reel" | "story_reply";
export type DmMatchMode = "keywords" | "any";
export type DmRuleStatus = "ao_vivo" | "pausada";

export interface DmAutomationRule {
  id: string;
  name: string;
  triggerType: DmTriggerType;
  matchMode: DmMatchMode;
  keywords: string[];
  postScope: "all" | "specific";
  postUrlOrId: string;
  postCaption?: string;
  postThumbnailUrl?: string;
  dmMessage: string;
  buttonLabel: string;
  buttonUrl: string;
  status: DmRuleStatus;
  executions: number;
  ctrPercent: number;
  createdAt: string;
  updatedAt: string;
}

export interface DmAutomationRuleInput {
  name: string;
  triggerType: DmTriggerType;
  matchMode: DmMatchMode;
  keywords: string[];
  postScope: "all" | "specific";
  postUrlOrId: string;
  postCaption?: string;
  postThumbnailUrl?: string;
  dmMessage: string;
  buttonLabel: string;
  buttonUrl: string;
  status: DmRuleStatus;
}

export interface DmLogEntry {
  id: string;
  ruleId: string;
  ruleName: string;
  username: string;
  commentText: string;
  sentMessage: string;
  buttonUrl: string;
  mode: "meta_api" | "simulacao";
  deliveryStatus: "enviado" | "erro";
  createdAt: string;
}

export interface AutomacaoDmState {
  rules: DmAutomationRule[];
  logs: DmLogEntry[];
}
