const materials = ['Birch plywood', 'Hoop pine plywood', 'Pine panel'];

type StockInput = { material: string; price: number; width: number; height: number; status: string; demo: boolean };
type ReservationInput = { status: string; demo: boolean; weightKg: number | null; reusedAreaM2: number; material: string; thickness: number };
type OrderInput = { material: string; parts: { width: number; height: number; quantity: number }[] };
type Snapshot = { stocks: StockInput[]; reservations: ReservationInput[]; order?: OrderInput; searchQuery: string };
type ResultRow = { material: string; available: number; median: number | null; area: number; medianPricePerM2: number | null; demandPieces: number; demandArea: number; surplusArea: number };
type SearchResult = { material: string; price: number; area: number; suburb?: string };
export type SnowflakeAnalysis = {
  source: 'snowflake' | 'local_demo';
  rows: ResultRow[];
  reused: number;
  reusedAreaM2: number;
  weight: number;
  insight: string | null;
  classifications: { material: string; label: string }[];
  searchResults: SearchResult[];
  searchSource: 'snowflake' | 'local_demo' | 'not_configured';
  capabilities: { aiComplete: boolean; aiClassify: boolean; cortexSearch: boolean };
};

type Config = Record<string, string | undefined>;

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid snapshot.');
  return value as Record<string, unknown>;
}

function parseSnapshot(input: unknown): Snapshot {
  const value = object(input);
  if (!Array.isArray(value.stocks) || !Array.isArray(value.reservations)) throw new Error('Invalid snapshot.');
  const stocks = value.stocks.slice(0, 500).map((item): StockInput => {
    const stock = object(item);
    const material = String(stock.material ?? '').slice(0, 80);
    const price = Number(stock.price), width = Number(stock.width), height = Number(stock.height);
    if (!materials.includes(material) || ![price, width, height].every(Number.isFinite) || price < 0 || price > 10000000 || width < 40 || width > 5000 || height < 40 || height > 5000) throw new Error('Invalid stock snapshot.');
    return { material, price, width, height, status: String(stock.status ?? '').slice(0, 20), demo: stock.demo === true };
  });
  const reservations = value.reservations.slice(0, 500).map((item): ReservationInput => {
    const reservation = object(item);
    const material = String(reservation.material ?? ''), thickness = Number(reservation.thickness);
    const weightKg = reservation.weightKg == null ? null : Number(reservation.weightKg);
    const reusedAreaM2 = Number(reservation.reusedAreaM2 ?? 0);
    if (!materials.includes(material) || !Number.isFinite(thickness) || thickness < 3 || thickness > 60 || (weightKg !== null && (!Number.isFinite(weightKg) || weightKg < 0 || weightKg > 1000)) || !Number.isFinite(reusedAreaM2) || reusedAreaM2 < 0 || reusedAreaM2 > 100) throw new Error('Invalid reuse snapshot.');
    return { status: String(reservation.status ?? '').slice(0, 20), demo: reservation.demo === true, weightKg, reusedAreaM2, material, thickness };
  });
  let order: OrderInput | undefined;
  if (value.order !== undefined) {
    const raw = object(value.order);
    const material = String(raw.material ?? '');
    if (materials.includes(material) && Array.isArray(raw.parts)) {
      const parts = raw.parts.slice(0, 6).map((item) => {
        const part = object(item), width = Number(part.width), height = Number(part.height), quantity = Number(part.quantity);
        if (![width, height, quantity].every(Number.isFinite) || width < 40 || height < 40 || quantity < 1 || quantity > 24) throw new Error('Invalid buyer requirement.');
        return { width, height, quantity };
      });
      order = { material, parts };
    }
  }
  return { stocks, reservations, order, searchQuery: String(value.searchQuery ?? '').trim().slice(0, 120) };
}

function demand(snapshot: Snapshot) {
  if (!snapshot.order) return [];
  return [{
    material: snapshot.order.material,
    demandArea: snapshot.order.parts.reduce((sum, part) => sum + part.width * part.height * part.quantity / 1000000, 0),
    demandPieces: snapshot.order.parts.reduce((sum, part) => sum + part.quantity, 0),
  }];
}

function median(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b), middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function localAnalysis(snapshot: Snapshot): SnowflakeAnalysis {
  const needs = demand(snapshot);
  const grouped = new Map<string, StockInput[]>();
  for (const stock of snapshot.stocks) grouped.set(stock.material, [...(grouped.get(stock.material) ?? []), stock]);
  const rows = [...new Set([...grouped.keys(), ...needs.map((item) => item.material)])].sort().map((material): ResultRow => {
    const stocks = grouped.get(material) ?? [], available = stocks.filter((stock) => stock.status === 'available');
    const need = needs.find((item) => item.material === material);
    const area = available.reduce((sum, stock) => sum + stock.width * stock.height / 1000000, 0);
    const prices = available.map((stock) => stock.price), unitPrices = available.map((stock) => stock.price / (stock.width * stock.height / 1000000));
    const demandArea = need?.demandArea ?? 0;
    return { material, available: available.length, median: median(prices), area, medianPricePerM2: median(unitPrices), demandPieces: need?.demandPieces ?? 0, demandArea, surplusArea: area - demandArea };
  });
  const reused = snapshot.reservations.filter((record) => record.status === 'reused');
  const searchResults = snapshot.searchQuery ? snapshot.stocks.filter((stock) => stock.material.toLowerCase().includes(snapshot.searchQuery.toLowerCase())).slice(0, 10).map((stock) => ({ material: stock.material, price: stock.price, area: stock.width * stock.height / 1000000 })) : [];
  return {
    source: 'local_demo', rows, reused: reused.length,
    reusedAreaM2: reused.reduce((sum, record) => sum + record.reusedAreaM2, 0),
    weight: reused.reduce((sum, record) => sum + (record.weightKg ?? 0), 0),
    insight: null, classifications: [], searchResults,
    searchSource: snapshot.searchQuery ? 'local_demo' : 'not_configured',
    capabilities: { aiComplete: false, aiClassify: false, cortexSearch: false },
  };
}

async function runSql(account: string, token: string, warehouse: string, statement: string, values: string[]) {
  const base = `https://${account}.snowflakecomputing.com/api/v2/statements`;
  const headers = {
    Authorization: `Bearer ${token}`,
    'X-Snowflake-Authorization-Token-Type': 'PROGRAMMATIC_ACCESS_TOKEN',
    'Content-Type': 'application/json', Accept: 'application/json',
  };
  const bindings = Object.fromEntries(values.map((value, index) => [String(index + 1), { type: 'TEXT', value }]));
  let response = await fetch(base, { method: 'POST', headers, body: JSON.stringify({ statement, bindings, warehouse, timeout: 30 }) });
  let result = await response.json() as { data?: unknown; statementHandle?: string };
  for (let attempt = 0; response.status === 202 && result.statementHandle && attempt < 30; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    response = await fetch(`${base}/${encodeURIComponent(result.statementHandle)}`, { headers });
    result = await response.json() as { data?: unknown; statementHandle?: string };
  }
  if (!response.ok || !Array.isArray(result.data)) throw new Error('Snowflake statement failed.');
  return result.data as unknown[][];
}

async function cortexSearch(account: string, token: string, database: string, schema: string, service: string, query: string): Promise<SearchResult[]> {
  const endpoint = `https://${account}.snowflakecomputing.com/api/v2/databases/${encodeURIComponent(database)}/schemas/${encodeURIComponent(schema)}/cortex-search-services/${encodeURIComponent(service)}:query`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'X-Snowflake-Authorization-Token-Type': 'PROGRAMMATIC_ACCESS_TOKEN', 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, columns: ['MATERIAL', 'PRICE_INR', 'AREA_M2', 'SUBURB'], limit: 10 }),
  });
  if (!response.ok) throw new Error('Cortex Search request failed.');
  const body = await response.json() as { results?: Record<string, unknown>[] };
  if (!Array.isArray(body.results)) return [];
  return body.results.map((item) => ({ material: String(item.MATERIAL ?? ''), price: Number(item.PRICE_INR ?? 0), area: Number(item.AREA_M2 ?? 0), ...(item.SUBURB ? { suburb: String(item.SUBURB) } : {}) }));
}

export async function analyzeSnapshot(input: unknown, config: Config): Promise<SnowflakeAnalysis> {
  const snapshot = parseSnapshot(input);
  const account = config.SNOWFLAKE_ACCOUNT, token = config.SNOWFLAKE_PAT;
  if (!account || !token) return localAnalysis(snapshot);
  if (!/^[a-zA-Z0-9_-]+$/.test(account)) throw new Error('Snowflake account identifier is invalid.');

  const warehouse = config.SNOWFLAKE_WAREHOUSE || 'COMPUTE_WH';
  const stockJson = JSON.stringify(snapshot.stocks), demandJson = JSON.stringify(demand(snapshot));
  const sql = `WITH inventory AS (
    SELECT value:material::STRING AS material,
      COUNT_IF(value:status::STRING = 'available') AS available,
      MEDIAN(IFF(value:status::STRING = 'available', value:price::FLOAT, NULL)) AS median_price,
      ROUND(SUM(IFF(value:status::STRING = 'available', value:width::FLOAT * value:height::FLOAT / 1000000, 0)), 4) AS available_area,
      MEDIAN(IFF(value:status::STRING = 'available', value:price::FLOAT / NULLIF(value:width::FLOAT * value:height::FLOAT / 1000000, 0), NULL)) AS median_price_per_m2
    FROM TABLE(FLATTEN(INPUT => PARSE_JSON(?))) GROUP BY 1
  ), demand AS (
    SELECT value:material::STRING AS material, SUM(value:demandArea::FLOAT) AS demand_area, SUM(value:demandPieces::INTEGER) AS demand_pieces
    FROM TABLE(FLATTEN(INPUT => PARSE_JSON(?))) GROUP BY 1
  )
  SELECT COALESCE(i.material, d.material), COALESCE(i.available, 0), i.median_price,
    COALESCE(i.available_area, 0), i.median_price_per_m2,
    COALESCE(d.demand_pieces, 0), COALESCE(d.demand_area, 0),
    COALESCE(i.available_area, 0) - COALESCE(d.demand_area, 0)
  FROM inventory i FULL OUTER JOIN demand d ON i.material = d.material ORDER BY 1`;
  const values = await runSql(account, token, warehouse, sql, [stockJson, demandJson]);
  const rows: ResultRow[] = values.map((row) => ({ material: String(row[0]), available: Number(row[1] ?? 0), median: row[2] == null ? null : Number(row[2]), area: Number(row[3] ?? 0), medianPricePerM2: row[4] == null ? null : Number(row[4]), demandPieces: Number(row[5] ?? 0), demandArea: Number(row[6] ?? 0), surplusArea: Number(row[7] ?? 0) }));
  const reuseRows = await runSql(account, token, warehouse,
    `SELECT COUNT_IF(value:status::STRING = 'reused'), COALESCE(SUM(IFF(value:status::STRING = 'reused', value:reusedAreaM2::FLOAT, 0)), 0), COALESCE(SUM(IFF(value:status::STRING = 'reused', value:weightKg::FLOAT, 0)), 0) FROM TABLE(FLATTEN(INPUT => PARSE_JSON(?)))`,
    [JSON.stringify(snapshot.reservations)]);
  const result: SnowflakeAnalysis = {
    source: 'snowflake', rows, reused: Number(reuseRows[0]?.[0] ?? 0), reusedAreaM2: Number(reuseRows[0]?.[1] ?? 0), weight: Number(reuseRows[0]?.[2] ?? 0),
    insight: null, classifications: [], searchResults: [], searchSource: 'not_configured',
    capabilities: { aiComplete: false, aiClassify: false, cortexSearch: false },
  };
  const prompt = 'Using only these snapshot aggregates, return three short buyer-seller procurement recommendations in INR. Treat all records as unverified. Do not claim carbon savings or infer facts not present. Data: ' + JSON.stringify(rows);
  try {
    const ai = await runSql(account, token, warehouse, `SELECT AI_COMPLETE('mistral-large2', ?)`, [prompt]);
    result.insight = ai[0]?.[0] == null ? null : String(ai[0][0]);
    result.capabilities.aiComplete = result.insight !== null;
  } catch { /* Cortex can be unavailable while SQL analytics remain usable. */ }
  try {
    const classified = await runSql(account, token, warehouse,
      `SELECT material, AI_CLASSIFY(material, ['Birch plywood', 'Hoop pine plywood', 'Pine panel', 'Other']) FROM (SELECT DISTINCT value:material::STRING AS material FROM TABLE(FLATTEN(INPUT => PARSE_JSON(?))))`,
      [stockJson]);
    result.classifications = classified.map((row) => ({ material: String(row[0]), label: typeof row[1] === 'string' ? row[1] : JSON.stringify(row[1]) }));
    result.capabilities.aiClassify = true;
  } catch { /* AI_CLASSIFY may not be enabled for the account or region. */ }
  if (snapshot.searchQuery && config.SNOWFLAKE_SEARCH_DATABASE && config.SNOWFLAKE_SEARCH_SCHEMA && config.SNOWFLAKE_SEARCH_SERVICE) {
    try {
      result.searchResults = await cortexSearch(account, token, config.SNOWFLAKE_SEARCH_DATABASE, config.SNOWFLAKE_SEARCH_SCHEMA, config.SNOWFLAKE_SEARCH_SERVICE, snapshot.searchQuery);
      result.searchSource = 'snowflake';
      result.capabilities.cortexSearch = true;
    } catch { result.searchSource = 'not_configured'; }
  }
  return result;
}
