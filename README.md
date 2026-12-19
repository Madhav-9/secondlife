# SecondLife — DrishtiConn

SecondLife is the DrishtiConn project by Madhav Gupta and Dhruv Jain
for the MLH hackathon at MITS-DU, Gwalior, India. It helps small makers match
existing rectangular offcuts to new orders through material discovery, a cutting
plan, buyer approval, and a record of completed reuse.

**Public repository:** https://github.com/Madhav-9/secondlife

## Project lineage

This repository adapts [CircularCut by the Climate Hack-tion Team](https://github.com/climate-hacktion-2026/circularcut).
The original MIT license and copyright notice are retained. The DrishtiConn work
adds the Gwalior/India project identity and fictional local demo fixtures, INR
interface values, and a server-side Snowflake Data + AI integration. Existing
cut-planning, exchange, and marketplace foundations remain credited to the
original project.

## Team

| Name | Project |
|---|---|
| Madhav Gupta | DrishtiConn, MITS-DU Gwalior |
| Dhruv Jain | DrishtiConn, MITS-DU Gwalior |

## Run locally

See [SECONDLife-SETUP.md](SECONDLife-SETUP.md) for Windows setup, local demo mode,
Snowflake configuration, and verification commands. Do not publish `.dev.vars`
or any Snowflake credentials.

## Original source materials

The files under `submission/` are retained materials from the original project;
they are not presented as DrishtiConn recordings or deliverables. See the
[original source repository](https://github.com/climate-hacktion-2026/circularcut)
and the retained [`LICENSE`](LICENSE) for attribution and license terms.

## The problem

A small furniture or joinery workshop may have a new order while clean, usable
plywood sits in another workshop. The practical barrier is whether that offcut can
meet the order's material, thickness, dimensions, and cutting requirements.

Finding surplus stock is only the first step. A few millimetres lost to the saw
blade can make a promising piece unsuitable. Without a clear fit check and
collection details, a maker may choose new material instead.

## Our solution

The seller lists dimensions, material, thickness, condition and defect notes,
pickup details, and what would otherwise happen to the offcut. The buyer enters
required pieces, quantities, and minimum acceptable dimensions.

SecondLife then:

- checks available stock against the order;
- accounts for blade width, edge trim, and permitted rotation;
- searches for a feasible layout, including small size adjustments within the
  buyer's stated limits;
- shows final dimensions, cutting steps, utilisation, and remaining material;
- requires the buyer to approve final dimensions before reservation; and
- tracks reservation, collection, and completed reuse as separate milestones.

Our creative approach is to connect a maker's acceptable design flexibility with
the material already available. A small approved change can make an offcut usable
for an order.

## The demonstration

The sample order requests two 400 × 400 mm panels from an 800 × 450 mm offcut,
with a 3 mm blade allowance. The side-by-side arrangement needs
400 + 3 + 400 = 803 mm, exceeding the offcut's width.

The buyer allows widths down to 390 mm. SecondLife finds a layout with two
398 × 400 mm panels: 398 + 3 + 398 = 799 mm. The buyer reviews and approves the
dimensions before reserving.

In the sample completion flow, recording only one finished panel adds 0.159 m² of
reused material. Reserving or collecting the offcut alone adds no completed reuse.
All sample stock and outcomes are clearly labelled demonstration data.

## How we built and validated it

We built an interactive web prototype with an editable order workbench, offcut
library, visual cutting plans, reservation and pickup workflow, reuse ledger,
pilot feedback log, and impact/evidence view.

The cutting engine uses deterministic geometry calculations. It searches practical
rectangular layouts and checks boundaries, blade clearance, permitted dimensions,
material compatibility, and area accounting. It returns validated layouts when
found; it does not guarantee the globally optimal solution.

Software tests cover exact-fit failure, permitted adjustments, blade and edge
allowances, rotation, incompatible stock, and material accounting. Workflow checks
cover approval, reservation, collection, and partial completion.

The prototype includes seller-reported alternative destinations and feedback
records with source labels. A physical maker trial has not yet been completed.
Makers must inspect dimensions, condition, grain, and machine setup before using a
plan.

### Tech stack

Next.js and React with inline SVG cut diagrams, shadcn/ui and Radix UI primitives,
Drizzle ORM over Cloudflare D1, and a custom Timber Yard / Organic design system in
`app/globals.css`. See [`docs/DISCLOSURES.md`](docs/DISCLOSURES.md) for the full
dependency list.

## Impact and route to adoption

SecondLife supports circular production by making existing material easier to use
in a real order, potentially reducing new-material purchases and waste. Its scope
is clean rectangular offcuts for non-structural panel uses.

Our proposed pilot will involve five local workshops and twenty real orders. We
will catalogue measured offcuts, record their alternative destinations, compare
matching time with usual procurement, and have makers review cutting plans. We
will track approvals, successful collections, completed pieces, reused area,
weighed mass where available, and whether a planned new-material purchase was
replaced. Failed matches and pickup difficulties will guide improvements.

Reuse outcomes and disposal baselines are self-reported. Landfill diversion,
carbon savings, and methane reductions would require further evidence; we do not
claim those as measured results.

**Our vision:** one workshop's leftover becomes another workshop's next useful
product.

## AI declaration

ChatGPT/OpenAI assisted prototype development and submission preparation. Claude
assisted an alternative team prototype and design work. Gemini generated
illustrative animation. The video narration was recorded by a team member.

## Repo conventions

- See [CONTRIBUTING.md](CONTRIBUTING.md) for workflow/branching.
- See [docs/DISCLOSURES.md](docs/DISCLOSURES.md) — log every outside tool, library,
  dataset, API, and AI tool used, as required by the submission rules.
- See [docs/SUBMISSION_CHECKLIST.md](docs/SUBMISSION_CHECKLIST.md) for what the final
  Junction submission needs.

## License

MIT — see [LICENSE](LICENSE).
