# SecondLife / DrishtiConn

SecondLife is the DrishtiConn project by Madhav Gupta and Dhruv Jain for the MLH hackathon at MITS-DU, Gwalior, India. It is adapted from [CircularCut by the Climate Hack-tion Team](https://github.com/climate-hacktion-2026/circularcut). The original MIT license and copyright notice are retained. This project adds the DrishtiConn identity, Gwalior-based fictional demo listings, INR-only illustrative prices, and a server-side Snowflake Data + AI integration while preserving the original cutting-planner and exchange foundation.

## Windows quick start

Requirements: Node.js 22.13 or newer and npm.

```powershell
npm ci
if (!(Test-Path .dev.vars)) { Copy-Item .env.example .dev.vars }
notepad .dev.vars
npm run dev
```

Fill `.dev.vars` only with your own Snowflake values when you want live analytics. Keep the PAT private; `.dev.vars` is gitignored. Leave those fields blank to use clearly labelled local demo analytics. The app's Cloudflare D1 configuration and migrations provide transactional workshop storage.

## Snowflake behavior

Run [`snowflake/setup.sql`](snowflake/setup.sql) with a role that can create the demo database, table, and optional Cortex Search service. Local Worker credentials use `SNOWFLAKE_ACCOUNT`, `SNOWFLAKE_PAT`, and `SNOWFLAKE_WAREHOUSE` in `.dev.vars`; the default warehouse is `COMPUTE_WH`. The PAT role needs warehouse usage and the relevant SQL/Cortex privileges. Cortex Search is optional and depends on account/region support.

The Snowflake tab submits a limited exchange snapshot for live SQL analysis; it does not persist workshop data into Snowflake. Cortex recommendations/classification are shown only when Snowflake returns them. Without credentials, local calculations are labelled as demo results. Reuse area comes from recorded piece dimensions, reported weight is maker-entered, and neither is a verified environmental or carbon claim.

Demo workshops and locations are fictional Gwalior fixtures. INR prices are synthetic values for interface/testing only, not converted foreign prices or verified local market quotes. Validate actual material prices locally before using them for purchasing decisions.

## Checks

```powershell
node --experimental-strip-types --test tests/cutting.test.mjs
node tests/workflow-smoke.mjs
npm run build
```
