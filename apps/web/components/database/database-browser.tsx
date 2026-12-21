"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Table2 } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { useT } from "@/lib/i18n/language-context";
import {
  fetchDatabaseTables,
  fetchTableRows,
  type DatabaseTable,
  type TableRowsResponse,
} from "@/lib/database";
import { cn } from "cn";

const PAGE_SIZE = 50;

function errorMessage(error: unknown, t: ReturnType<typeof useT>): string {
  if (error instanceof ApiError && error.status === 403) {
    return t("database.sessionMismatch");
  }
  if (error instanceof ApiError) return error.message;
  return t("database.unexpectedError");
}

function formatCell(value: unknown): { text: string; muted: boolean } {
  if (value === null || value === undefined) return { text: "NULL", muted: true };
  if (typeof value === "object") return { text: JSON.stringify(value), muted: false };
  return { text: String(value), muted: false };
}

export function DatabaseBrowser() {
  const t = useT();
  const [tables, setTables] = useState<DatabaseTable[] | null>(null);
  const [tablesError, setTablesError] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [rowsData, setRowsData] = useState<TableRowsResponse | null>(null);
  const [rowsLoading, setRowsLoading] = useState(false);
  const [rowsError, setRowsError] = useState(false);
  const [offset, setOffset] = useState(0);

  // Promise-chain agar setState hanya di callback (memenuhi
  // react-hooks/set-state-in-effect saat dipanggil dari effect).
  const loadTables = useCallback(() => {
    return fetchDatabaseTables()
      .then((list) => {
        setTables(list);
        const firstTable = list[0]?.name ?? null;
        setSelected((current) => current ?? firstTable);
        // Tandai loading baris sebelum effect fetch berjalan (dipanggil di
        // callback async, bukan sinkron di body effect).
        if (firstTable) {
          setRowsLoading(true);
          setRowsError(false);
        }
      })
      .catch((error) => {
        setTablesError(true);
        toast.error(errorMessage(error, t));
      });
  }, [t]);

  useEffect(() => {
    void loadTables();
  }, [loadTables]);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;

    fetchTableRows(selected, PAGE_SIZE, offset)
      .then((data) => {
        if (!cancelled) setRowsData(data);
      })
      .catch((error) => {
        if (cancelled) return;
        setRowsError(true);
        toast.error(errorMessage(error, t));
      })
      .finally(() => {
        if (!cancelled) setRowsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selected, offset, t]);

  function selectTable(name: string) {
    if (name === selected) return;
    setRowsLoading(true);
    setRowsError(false);
    setSelected(name);
    setOffset(0);
    setRowsData(null);
  }

  // Ganti offset baris dengan menyalakan loading di handler (bukan di effect).
  function changeOffset(next: number) {
    if (next === offset) return;
    setRowsLoading(true);
    setRowsError(false);
    setOffset(next);
  }

  const total = rowsData?.total ?? 0;
  const canPrevious = offset > 0;
  const canNext = offset + PAGE_SIZE < total;

  return (
    <>
      <PageHeader
        title="Database"
        description={t("database.description")}
      />

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <nav
          aria-label={t("database.tableListAria")}
          className="h-fit rounded-2xl bg-card p-2 ring-1 ring-foreground/10"
        >
          <p className="px-3 py-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {t("database.tables")}
          </p>

          {tables === null ? (
            <ul className="space-y-1 px-2 pb-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <li key={index}>
                  <Skeleton className="h-9 w-full" />
                </li>
              ))}
            </ul>
          ) : tablesError ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">
              {t("database.loadTablesFailed")}
            </p>
          ) : tables.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">
              {t("database.noTables")}
            </p>
          ) : (
            <ul className="space-y-0.5">
              {tables.map((table) => (
                <li key={table.name}>
                  <button
                    type="button"
                    onClick={() => selectTable(table.name)}
                    aria-current={selected === table.name ? "true" : undefined}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                      selected === table.name
                        ? "bg-surface-hover text-primary"
                        : "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
                    )}
                  >
                    <span className="truncate font-mono">{table.name}</span>
                    <Badge variant="secondary">{table.row_count}</Badge>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </nav>

        <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
          {selected === null ? (
            <div className="p-6">
              <EmptyState
                icon={<Table2 aria-hidden className="h-10 w-10" />}
                title={t("database.selectTableTitle")}
                description={t("database.selectTableDesc")}
              />
            </div>
          ) : (
            <>
              <div className="border-b border-border px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-mono text-section font-semibold">{selected}</h2>
                  {rowsData && (
                    <Badge variant="outline">{t("database.rowCount", { count: rowsData.total })}</Badge>
                  )}
                </div>

                {rowsData && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {rowsData.columns.map((column) => (
                      <Badge
                        key={column.name}
                        variant="secondary"
                        className="font-mono font-normal"
                      >
                        {column.name}
                        <span className="text-muted-foreground">· {column.data_type}</span>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="min-h-0 flex-1 overflow-auto">
                {rowsLoading && !rowsData ? (
                  <div className="space-y-2 p-5">
                    {Array.from({ length: 8 }).map((_, index) => (
                      <Skeleton key={index} className="h-8 w-full" />
                    ))}
                  </div>
                ) : rowsError ? (
                  <p className="p-5 text-sm text-muted-foreground">
                    {t("database.loadRowsFailed")}
                  </p>
                ) : !rowsData || rowsData.rows.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      icon={<Table2 aria-hidden className="h-10 w-10" />}
                      title={t("database.emptyTitle")}
                      description={t("database.emptyDesc")}
                    />
                  </div>
                ) : (
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 z-10 bg-card">
                      <tr className="border-b border-border">
                        {rowsData.columns.map((column) => (
                          <th
                            key={column.name}
                            scope="col"
                            className="px-4 py-2.5 text-left font-medium whitespace-nowrap text-muted-foreground"
                          >
                            {column.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rowsData.rows.map((row, rowIndex) => (
                        <tr
                          key={rowIndex}
                          className="border-b border-border/50 last:border-b-0"
                        >
                          {rowsData.columns.map((column) => {
                            const cell = formatCell(row[column.name]);
                            return (
                              <td key={column.name} className="px-4 py-2 align-top">
                                <span
                                  title={cell.text}
                                  className={cn(
                                    "block max-w-[240px] truncate font-mono",
                                    cell.muted && "text-muted-foreground/60 italic",
                                  )}
                                >
                                  {cell.text}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-3 text-xs text-muted-foreground">
                <span>
                  {total === 0
                    ? t("database.rowCount", { count: 0 })
                    : t("database.rangeOf", {
                        from: offset + 1,
                        to: Math.min(offset + PAGE_SIZE, total),
                        total,
                      })}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={!canPrevious || rowsLoading}
                    onClick={() => changeOffset(Math.max(0, offset - PAGE_SIZE))}
                  >
                    {t("database.prev")}
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={!canNext || rowsLoading}
                    onClick={() => changeOffset(offset + PAGE_SIZE)}
                  >
                    {t("database.next")}
                  </Button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}
