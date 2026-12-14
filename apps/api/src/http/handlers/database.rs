use laravel::auth::Authenticated;
use laravel::db::{self, AssertSqlSafe};
use laravel::prelude::*;
use serde::Serialize;
use serde_json::Value;

use crate::models::User;

#[laravel::query]
pub struct RowsQuery {
    #[default = 50]
    #[validate(min_value(1))]
    pub limit: u32,
    #[default = 0]
    pub offset: u32,
}

#[derive(Serialize)]
pub struct TableEntry {
    pub name: String,
    pub row_count: i64,
}

#[derive(Serialize)]
pub struct TablesResponse {
    pub tables: Vec<TableEntry>,
}

#[derive(Serialize)]
pub struct ColumnEntry {
    pub name: String,
    pub data_type: String,
    pub is_nullable: bool,
}

#[derive(Serialize)]
pub struct RowsResponse {
    pub table: String,
    pub columns: Vec<ColumnEntry>,
    pub total: i64,
    pub limit: u32,
    pub offset: u32,
    pub rows: Vec<Value>,
}

fn escape_ident(name: &str) -> String {
    name.replace('"', "\"\"")
}

async fn canonical_table(table: &str) -> laravel::Result<Option<String>> {
    let row = db::query!(
        "SELECT table_name FROM information_schema.tables \
         WHERE table_schema = 'public' AND table_name = {table} AND table_type = 'BASE TABLE'"
    )
    .select_one()
    .await?;

    let Some(row) = row else {
        return Ok(None);
    };

    let name: String = row.try_get("table_name")?;
    Ok(Some(name))
}

async fn count_rows(table: &str) -> laravel::Result<i64> {
    let connection = db::default_connection()?;
    let row = connection
        .query(AssertSqlSafe(format!(
            "SELECT COUNT(*) AS n FROM \"{}\"",
            escape_ident(table)
        )))
        .select_one()
        .await?;

    let Some(row) = row else {
        return Ok(0);
    };

    let count: i64 = row.try_get("n")?;
    Ok(count)
}

pub async fn tables(
    Authenticated(_user): Authenticated<User>,
) -> laravel::Result<Json<TablesResponse>> {
    let rows = db::query!(
        "SELECT table_name FROM information_schema.tables \
         WHERE table_schema = 'public' AND table_type = 'BASE TABLE' \
         ORDER BY table_name"
    )
    .select()
    .await?;

    let mut tables = Vec::with_capacity(rows.len());
    for row in rows {
        let name: String = row.try_get("table_name")?;
        let row_count = count_rows(&name).await?;
        tables.push(TableEntry { name, row_count });
    }

    Ok(Json(TablesResponse { tables }))
}

pub async fn rows(
    Authenticated(_user): Authenticated<User>,
    Params(table): Params<String>,
    Query(params): Query<RowsQuery>,
) -> laravel::Result<Json<RowsResponse>> {
    let canonical = canonical_table(&table)
        .await?
        .ok_or_else(|| laravel::abort(404))?;

    let limit = params.limit.min(100);
    let offset = params.offset;

    let column_rows = db::query!(
        "SELECT column_name, data_type, is_nullable FROM information_schema.columns \
         WHERE table_schema = 'public' AND table_name = {canonical} \
         ORDER BY ordinal_position"
    )
    .select()
    .await?;

    let mut columns = Vec::with_capacity(column_rows.len());
    for row in column_rows {
        let name: String = row.try_get("column_name")?;
        let data_type: String = row.try_get("data_type")?;
        let nullable: String = row.try_get("is_nullable")?;
        columns.push(ColumnEntry {
            name,
            data_type,
            is_nullable: nullable == "YES",
        });
    }

    let total = count_rows(&canonical).await?;

    let connection = db::default_connection()?;
    let data_rows = connection
        .query(AssertSqlSafe(format!(
            "SELECT row_to_json(t)::jsonb AS data FROM \"{}\" t \
             ORDER BY 1 LIMIT {limit} OFFSET {offset}",
            escape_ident(&canonical)
        )))
        .select()
        .await?;

    let mut rows_out = Vec::with_capacity(data_rows.len());
    for row in data_rows {
        let mut value: Value = row.try_get("data")?;
        if let Value::Object(map) = &mut value {
            for (key, cell) in map.iter_mut() {
                if key.eq_ignore_ascii_case("password") {
                    *cell = Value::String("•••".to_string());
                }
            }
        }
        rows_out.push(value);
    }

    Ok(Json(RowsResponse {
        table: canonical,
        columns,
        total,
        limit,
        offset,
        rows: rows_out,
    }))
}
