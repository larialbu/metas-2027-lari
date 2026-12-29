export type WorkSaleStatus = "orcamento" | "em_andamento" | "concluido";

export interface WorkSaleItem {
  id: string;
  title: string;
  client: string;
  date: string; // YYYY-MM-DD
  value: number;
  status: WorkSaleStatus;
  notes: string;
  updatedAt: string;
}

export type WorkSaleInput = Omit<WorkSaleItem, "id" | "updatedAt">;
