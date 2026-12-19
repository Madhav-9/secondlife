'use client';
import { useState } from 'react';
import {Button} from '@/components/ui/button';
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import type {Workshop} from '@/lib/workshop';
import type { Order } from '@/lib/cutting';
import type { SnowflakeAnalysis } from '@/lib/snowflake';

const money = (value: number | null) => value === null ? '—' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value);
const area = (value: number) => `${value.toLocaleString('en-IN', { maximumFractionDigits: 3 })} m²`;

export function SnowflakePanel({ data, order }: { data: Workshop; order: Order }) {
	const [result, setResult] = useState<SnowflakeAnalysis | null>(null);
	const [error, setError] = useState('');
	const [busy, setBusy] = useState(false);
	const [searchQuery, setSearchQuery] = useState('');

	async function run() {
		setBusy(true);
		setError('');
		try {
			const response = await fetch('/api/snowflake', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					stocks: data.stocks.map(({ material, price, width, height, status, demo }) => ({ material, price, width, height, status, demo })),
					reservations: data.reservations.map((record) => ({
						status: record.status,
						demo: record.stock.demo,
						weightKg: record.weightKg,
						material: record.stock.material,
						thickness: record.stock.thickness,
						reusedAreaM2: record.status === 'reused'
							? record.plan.placements.filter((piece) => record.usedIds.includes(piece.id)).reduce((sum, piece) => sum + piece.w * piece.h, 0) / 1000000
							: 0,
					})),
					order: { material: order.material, parts: order.parts.map(({ width, height, quantity }) => ({ width, height, quantity })) },
					searchQuery,
				}),
			});
			const payload = await response.json() as SnowflakeAnalysis & { error?: string };
			if (!response.ok) throw new Error(payload.error ?? 'Analysis failed.');
			setResult(payload);
		} catch (reason) {
			setError(reason instanceof Error ? reason.message : 'Request failed.');
		} finally {
			setBusy(false);
		}
	}

	return <div className="workspace">
		<div className="page-heading">
			<div><p className="eyebrow">DRISHTICONN / SNOWFLAKE DATA + AI</p><h1>Material intelligence.</h1><p>Inventory, buyer demand, reuse records and optional Cortex services.</p></div>
			<Button disabled={busy} onClick={run}>{busy ? 'Analyzing…' : 'Run analysis'}</Button>
		</div>
		<section className="evidence-card">
			<p>Only material, dimensions, INR prices, status, reported weights and the active order are sent. No contacts or company identities.</p>
			<label className="search-field"><span className="sr-only">Material discovery query</span><input aria-label="Material discovery query" maxLength={120} placeholder="Search material in Cortex Search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} /></label>
			{error && <p role="alert">{error}</p>}
			{result && <>
				<p><span className="tiny-tag">{result.source === 'snowflake' ? 'Snowflake SQL result' : 'Local demo result'}</span></p>
				{result.source === 'local_demo' && <p role="status">Local demo mode: figures are calculated from this exchange snapshot. No Snowflake query or AI response was generated.</p>}
				<h2>Supply, demand &amp; price intelligence</h2>
				<div style={{ height: 280 }}><ResponsiveContainer width="100%" height="100%"><BarChart data={result.rows}><XAxis dataKey="material"/><YAxis/><Tooltip/><Bar dataKey="available" fill="#74934b"/></BarChart></ResponsiveContainer></div>
				<div className="overflow-x-auto"><table className="w-full"><thead><tr><th>Material</th><th>Available</th><th>Demand</th><th>Supply balance</th><th>Median listing</th><th>Median ₹ / m²</th></tr></thead><tbody>{result.rows.map((row) => <tr key={row.material}><td>{row.material}</td><td>{row.available}</td><td>{row.demandPieces} pieces · {area(row.demandArea)}</td><td>{area(row.surplusArea)}</td><td>{money(row.median)}</td><td>{money(row.medianPricePerM2)}</td></tr>)}</tbody></table></div>
				<h2>Reuse and material impact</h2>
				<p>{result.reused} completed reuse records · {area(result.reusedAreaM2)} completed panel area · {result.weight.toLocaleString('en-IN', { maximumFractionDigits: 2 })} kg measured and reported.</p>
				<p>Area is calculated from recorded pieces; mass is maker-reported. These figures are not verified and are not carbon or landfill-savings claims.</p>
				{result.capabilities.aiComplete && result.insight && <><h2>Cortex recommendations</h2><p style={{ whiteSpace: 'pre-wrap' }}>{result.insight}</p></>}
				{!result.capabilities.aiComplete && result.source === 'snowflake' && <p>Cortex Complete is unavailable for this account or region; SQL metrics above are live Snowflake results.</p>}
				{result.capabilities.aiClassify && <><h2>AI material classification</h2><ul>{result.classifications.map((item) => <li key={item.material}>{item.material}: {item.label}</li>)}</ul></>}
				{searchQuery && <><h2>{result.searchSource === 'snowflake' ? 'Cortex Search results' : 'Material search results'}</h2>{result.searchSource === 'local_demo' && <p>Local demo search only; Cortex Search is not configured.</p>}{result.searchResults.length ? <ul>{result.searchResults.map((item, index) => <li key={`${item.material}-${index}`}>{item.material} · {area(item.area)} · {money(item.price)}{item.suburb ? ` · ${item.suburb}` : ''}</li>)}</ul> : <p>No search results returned.</p>}</>}
			</>}
		</section>
	</div>;
}
