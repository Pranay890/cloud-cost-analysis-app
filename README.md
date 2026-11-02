# Fin-Analysis — Cloud Cost Intelligence Platform

> Turn raw cloud billing exports into clear spend visibility, anomaly alerts, and practical optimization actions.

[**Explore the live demo →**](https://cloud-cost-analysis-web-app.vercel.app/)

![Fin-Analysis product overview](docs/screenshots/platform-overview.png)

## Why this project

Cloud teams often discover spend spikes only after the bill arrives. Fin-Analysis is a multi-cloud FinOps workspace that makes billing data easier to investigate: upload a CSV export, understand where costs are coming from, spot unusual changes, and turn the findings into prioritized next actions.

The project is intentionally built around a realistic analyst workflow—not a static dashboard. It accepts AWS, Google Cloud, and Azure-style cost records, calculates analytics in the application, and keeps the AI recommendation layer grounded in those computed aggregates.

## Highlights

- **Multi-cloud cost visibility** — analyze AWS, GCP, and Azure billing records in one workspace.
- **CSV-first ingestion** — upload billing data directly in the browser; invalid rows are excluded before analysis.
- **Decision-ready dashboard** — total spend, daily average, forecast, service concentration, trends, and cost variance.
- **Anomaly detection** — compares daily spend with a trailing baseline, using percentage deviation and z-score signals to grade severity.
- **Cost exploration** — filter results by date range and service to investigate a change without losing context.
- **Optimization advisor** — surfaces rules-based FinOps recommendations for compute commitment, idle-resource, and storage-lifecycle opportunities.
- **AI-assisted insights** — submits a compact, calculated cost summary to OpenAI; Gemini is supported as a fallback provider. Results are parsed as structured recommendations, with a deterministic fallback when no key is configured or a provider response is unusable.
- **Executive reporting** — produces a print-friendly report and exports it to PDF.
- **Demo-friendly persistence** — uses MongoDB when configured and an in-memory store for local/demo resilience.

## Product workflow

```text
Billing CSV
   ↓
Validation & normalization
   ↓
Analytics engine ──→ Dashboard / filters / PDF report
   ├──→ Baseline + z-score anomaly detection
   ├──→ Rules-based FinOps recommendations
   └──→ Optional OpenAI or Gemini insight generation
```

## Tech stack

| Area | Tools |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Visualization | Recharts |
| Data upload | Papa Parse |
| Persistence | MongoDB with Mongoose; in-memory fallback for demos |
| AI integration | OpenAI Chat Completions API, optional Gemini fallback |
| Reporting | jsPDF and html2canvas |
| Deployment | Vercel |

## Getting started

### Prerequisites

- Node.js 20+
- npm
- Optional: MongoDB, an OpenAI API key, and/or a Gemini API key

### Install and run

```bash
git clone https://github.com/Pranay890/cloud-cost-analysis-app.git
cd cloud-cost-analysis-app
npm install
copy .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> On macOS/Linux, use `cp .env.example .env.local` instead of `copy`.

## Configure optional services

Create `.env.local` from `.env.example` and set only the services you want to use:

```env
# Optional: enables persistent billing data
MONGODB_URI=mongodb://127.0.0.1:27017/cloud-cost-platform

# Optional: enables OpenAI-generated insights
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

# Optional fallback AI provider
GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash

NEXT_PUBLIC_APP_NAME=Cloud Cost Analysis & Optimization Platform
```

If neither AI key is supplied, the application remains fully usable and returns deterministic, data-aware fallback recommendations. If MongoDB is unavailable, uploaded data is retained only for the current server process; configure MongoDB for durable production storage.

## Use the app

1. Open **Dashboard**.
2. Either select **Reset** to load the built-in demo dataset, or upload one of the curated files in [`Datasets/`](Datasets/).
3. Review spend KPIs, forecast, service split, and highlighted anomalies.
4. Use **Cost Analysis** to filter by service or date range.
5. Open **Anomaly Detection** and **Recommendations** to investigate the highest-impact items.
6. Select **Generate AI Insights** after configuring an AI key to get structured FinOps guidance based on the calculated service totals.
7. Export an executive-friendly PDF from **Reports**.

## Curated upload datasets

[`Datasets/`](Datasets/) contains the curated, upload-ready billing datasets used to demonstrate the platform:

- [`aws_costs_large.csv`](Datasets/aws_costs_large.csv) — AWS-style billing records
- [`azure_costs_large.csv`](Datasets/azure_costs_large.csv) — Azure-style billing records
- [`gcp_costs_large.csv`](Datasets/gcp_costs_large.csv) — Google Cloud-style billing records

Upload any one file from the dashboard to explore that provider's spend profile. The three files share the supported schema, letting reviewers repeat the same workflow across providers without modifying the data.

Required columns:

| Column | Required | Description | Example |
| --- | --- | --- | --- |
| `date` | Yes | ISO-style billing date | `2026-03-09` |
| `service_name` | Yes | Cloud service label | `EC2` |
| `cost` | Yes | Numeric cost in USD | `648.00` |
| `region` | No | Provider region | `us-east-1` |

```csv
date,service_name,cost,region
2026-03-01,EC2,420.00,us-east-1
2026-03-01,S3,160.00,us-east-1
```

## How the analysis works

### Analytics and forecasting

The analytics layer groups data by day and service, calculates spend totals and averages, and derives a short-horizon forecast from the three most recent daily values. The app also computes service concentration, period-over-period change, and weekly rollups.

### Anomaly detection

For each day after sufficient history exists, the app compares observed spend with a trailing five-day baseline. An alert is created only when the observation passes both an absolute threshold and a percentage-deviation check. Alerts include expected and observed cost, deviation, z-score, severity, a likely cause, and a suggested investigation step.

### AI insight guardrails

The application sends only calculated totals and the top service costs to the configured provider—not the original CSV file. It requests JSON-only, structured output for recommendation cards. If provider output cannot be parsed or no key is available, the platform falls back to deterministic FinOps guidance so the workflow remains reliable.

## Project structure

```text
app/                 # App Router pages and API routes
components/          # Dashboard, charts, upload, and UI components
lib/                 # Analytics, AI integration, storage, sample data, utilities
models/              # Mongoose schemas
Datasets/            # Curated, upload-ready provider billing CSVs
docs/screenshots/    # README product screenshots
```

## API routes

| Route | Purpose |
| --- | --- |
| `POST /api/billing` | Store normalized uploaded billing records |
| `GET /api/analytics` | Return analytics, filters, forecast, and anomalies |
| `GET /api/recommendations` | Return deterministic optimization opportunities |
| `GET` / `POST /api/ai-insights` | Generate structured AI-assisted cost insights |
| `POST /api/reset` | Restore the built-in sample dataset |
| `POST /api/clear` | Clear the current dataset |

## Deploy on Vercel

1. Fork or push this repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com/new).
3. Add any required environment variables from `.env.example` in the Vercel project settings.
4. Deploy. Vercel detects Next.js automatically.

For persistent data in production, use a reachable MongoDB deployment and set `MONGODB_URI`. Keep AI provider keys server-side; never expose them as `NEXT_PUBLIC_*` variables.

## Live demo

Visit **[cloud-cost-analysis-web-app.vercel.app](https://cloud-cost-analysis-web-app.vercel.app/)**.

## License

This project is available under the [MIT License](LICENSE).
