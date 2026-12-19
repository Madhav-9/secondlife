import { env } from 'cloudflare:workers';
import { analyzeSnapshot } from '@/lib/snowflake';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
	const origin = req.headers.get('origin');
	if (origin && origin !== new URL(req.url).origin) return Response.json({ error: 'Invalid origin.' }, { status: 403 });
	try {
		const raw = await req.text();
		if (raw.length > 100000) return Response.json({ error: 'Snapshot too large.' }, { status: 413 });
		const snapshot: unknown = JSON.parse(raw);
		const config = env as unknown as Record<string, string | undefined>;
		return Response.json(await analyzeSnapshot(snapshot, config), { headers: { 'Cache-Control': 'no-store' } });
	} catch (error) {
		if (error instanceof SyntaxError || (error instanceof Error && error.message.startsWith('Invalid'))) {
			return Response.json({ error: error instanceof Error ? error.message : 'Invalid snapshot.' }, { status: 400 });
		}
		console.error('Snowflake analysis failed', error);
		return Response.json({ error: 'Snowflake analysis failed. Check account, warehouse, network policy and privileges.' }, { status: 502 });
	}
}
