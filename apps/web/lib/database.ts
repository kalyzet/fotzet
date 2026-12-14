import { apiFetch } from "./api";

export interface DatabaseTable {
  name: string;
  row_count: number;
}

export interface DatabaseColumn {
  name: string;
  data_type: string;
  is_nullable: boolean;
}

export interface TableRowsResponse {
  table: string;
  columns: DatabaseColumn[];
  total: number;
  limit: number;
  offset: number;
  rows: Record<string, unknown>[];
}

export async function fetchDatabaseTables(): Promise<DatabaseTable[]> {
  const data = await apiFetch<{ tables: DatabaseTable[] }>("/api/v1/database/tables");
  return data.tables;
}

export async function fetchTableRows(
  table: string,
  limit = 50,
  offset = 0,
): Promise<TableRowsResponse> {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  return apiFetch<TableRowsResponse>(
    `/api/v1/database/tables/${encodeURIComponent(table)}/rows?${params}`,
  );
}
