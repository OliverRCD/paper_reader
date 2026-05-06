# Academic Literature Agent Architecture

## 1. Goal

Build an AI workflow that supports:

1. User proposes a research question.
2. AI expands the query and searches multiple academic sources.
3. AI collects metadata, deduplicates records, and downloads available PDFs.
4. Human reviews and filters the literature set.
5. AI reads the curated corpus and builds a domain expert system.
6. User uses the system to draft literature reviews, compare viewpoints, and trace citations.

This is feasible with LangChain, but "training an expert model" should be interpreted carefully.

## 2. Recommendation: do not start with full model training

For this product, I recommend a staged path:

- Stage A: retrieval + parsing + citation graph + RAG
- Stage B: domain memory + paper-level summaries + topic maps
- Stage C: optional preference tuning / specialized model routing

Why:

- Full fine-tuning on papers is expensive and hard to evaluate.
- Copyright and licensing constraints may limit training on downloaded PDFs.
- A strong RAG pipeline over a curated corpus often outperforms a weakly trained custom model for literature review tasks.
- Researchers need traceable answers with citations, not just fluent outputs.

So the "expert model" should initially be:

- a curated knowledge store
- structured paper summaries
- extracted claims / methods / datasets / findings
- a citation-grounded answer agent

Only later should you consider:

- supervised fine-tuning on your own synthesis data
- preference optimization for writing style
- small domain adapters on open-weight models

## 3. Proposed system modules

### 3.1 Planner Agent

Input:

- research question
- optional constraints: year range, language, venue, field, must-include papers

Output:

- expanded keywords
- boolean queries
- source-specific search plans
- inclusion / exclusion criteria

LangChain role:

- query planning chain
- structured output parser

### 3.2 Retrieval Agent

Recommended sources:

- OpenAlex
- Crossref
- Semantic Scholar
- arXiv
- PubMed / Europe PMC if biomedical
- CORE / Unpaywall for open access links

Responsibilities:

- run source-specific queries
- normalize metadata to one schema
- merge duplicates by DOI / title / arXiv id
- rank by relevance and citation indicators

### 3.3 Acquisition Agent

Responsibilities:

- resolve PDF / OA links
- download full text where license permits
- store metadata, source, checksum, and local file path
- track failures and retry strategies

Important:

- avoid bypassing paywalls
- prefer official open-access endpoints
- keep license fields

### 3.4 Human Review Workspace

This step is essential.

Human should be able to:

- remove irrelevant papers
- tag papers by theme
- mark high-value seed papers
- approve corpus version for knowledge ingestion

### 3.5 Reader / Extraction Pipeline

Responsibilities:

- parse PDFs
- chunk sections
- extract title / abstract / method / results / limitations
- build structured summaries
- extract citation relationships, entities, and claims

Suggested stack:

- PDF parser: PyMuPDF or GROBID
- table extraction when needed
- LangChain document loaders + text splitters
- embedding + vector store

### 3.6 Expert Layer

Initial implementation should be expert-by-retrieval, not expert-by-weight-update.

Components:

- vector index for chunks
- metadata store for papers
- graph or relational store for citations / authors / topics
- synthesis cache for paper summaries and thematic reviews
- writing assistant with grounded citations

Capabilities:

- "What are the mainstream methods?"
- "Compare paper A and B"
- "Summarize trends from 2022 to 2025"
- "Draft related work with citations"

### 3.7 Writing Agent

Output modes:

- literature review outline
- theme-based synthesis
- related work section
- gap analysis
- annotated bibliography

Guardrails:

- every claim should cite source papers
- generated draft should distinguish evidence from inference

## 4. Recommended technical architecture

## Backend

- `FastAPI` for APIs
- `LangChain` or `LangGraph` for agent orchestration
- `Postgres` for metadata
- `pgvector` or `Qdrant` for embeddings
- `Redis` for task queue cache if needed
- `Celery` or `RQ` for ingestion jobs
- `MinIO` or local object storage for PDFs

## Frontend

- `Next.js`
- `TypeScript`
- `Tailwind`
- paper review dashboard
- corpus management
- chat and drafting workspace

## Model strategy

- high-quality general model for planning and synthesis
- cheaper model for metadata extraction
- embedding model for retrieval
- optional local open-weight model later for private deployment

## 5. LangChain suitability

Yes, LangChain can implement this well, especially for:

- tool calling
- source routing
- retrieval chains
- document ingestion
- structured extraction

But for multi-step stateful workflows, I recommend `LangGraph` over plain agent executors.

Use LangChain for:

- loaders
- splitters
- retrievers
- output parsers
- prompt templates

Use LangGraph for:

- planner -> search -> dedupe -> download -> review-ready state machine
- human-in-the-loop checkpoints
- resumable runs

## 6. About "training"

There are three meanings of training here:

### Option A: RAG expert system

Best first version.

- no weight updates
- grounded answers
- easiest to iterate

### Option B: distillation / supervised fine-tuning

Later stage.

Train on:

- your curated summaries
- Q&A pairs
- theme comparisons
- review outlines

Useful for:

- style consistency
- shorter latency
- domain terminology adaptation

### Option C: continual pretraining

Usually not the right first move.

- costly
- licensing sensitive
- hard infra burden

My advice: build A first, optionally add B later.

## 7. Key risks and design opinions

### Data quality

Search quality determines everything downstream. Query expansion and dedupe quality matter a lot.

### Copyright / compliance

Do not assume every searchable paper can be downloaded or used for training.

### Hallucinated synthesis

Literature review assistance must remain citation-grounded.

### Evaluation

Define metrics early:

- retrieval precision@k
- duplicate merge accuracy
- PDF acquisition success rate
- extraction accuracy
- citation-grounded answer rate
- human usefulness score

## 8. Delivery plan

### Branch 1: training

Focus:

- source connectors
- metadata normalization
- download pipeline
- PDF parsing
- corpus indexing
- RAG expert backend

### Branch 2: frontend

Focus:

- research question input
- paper review queue
- corpus browsing
- synthesis chat
- literature review drafting UI
- deployment setup

## 9. Minimal viable version

I recommend this MVP:

1. User enters question.
2. System searches OpenAlex + Semantic Scholar + arXiv.
3. System deduplicates and downloads OA PDFs.
4. User reviews and selects corpus.
5. System extracts summaries and builds vector index.
6. User chats with cited answers and generates review drafts.

This is already highly valuable and much safer than starting with model fine-tuning.

## 10. Suggested repository layout

```text
backend/
  app/
    api/
    agents/
    pipelines/
    connectors/
    models/
    services/
    storage/
frontend/
  app/
  components/
  lib/
infra/
  docker/
  compose/
docs/
```
