# Branch Plan

The requested split is:

- `feature/training`: backend retrieval, ingestion, indexing, expert RAG, and optional fine-tuning experiments.
- `feature/frontend-deploy`: frontend workspace, review UI, drafting UI, and deployment files.

The current environment prevented creating `.git`, so the files are prepared in-place and can be committed once Git initialization is allowed.

Suggested commands when permissions allow:

```bash
git init
git add .
git commit -m "Initialize papers reader architecture"
git switch -c feature/training
git switch main
git switch -c feature/frontend-deploy
```
