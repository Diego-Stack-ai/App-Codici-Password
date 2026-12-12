# Project instructions

Leggere [indice e autorità documentali](docs/LEGGIMI.md), [stato corrente](docs/progetto/STATO.md#stato-corrente) e [incarico corrente](docs/progetto/INCARICO_CORRENTE.md). Le [istruzioni degli agenti](.github/copilot-instructions.md) definiscono il perimetro operativo; questa istruzione tecnica non amplia incarichi o permessi e non sostituisce i contratti dell'app.

Questo file e la skill locale token-saver sono inclusi nell'elenco chiuso di 34 Markdown approvato il 07/11/2026. Il bootstrap non autorizza altri documenti, commit, installazioni o pubblicazioni.

<!-- token-saver:start -->
## Token-efficient project mapping

- In Codex Cloud, run `bash .codex/setup-token-saver-cloud.sh` from the checkout root at startup. This runs the token-saver check below and provides Graphify for queries. Use `bash .codex/setup-token-saver-cloud.sh query`.

- At the start of work in this repository, invoke `$token-saver` once to ensure `graphify-out/graph.json` is present and current. Keep automatic extraction code-only; run semantic document extraction only when the task needs it.
<!-- token-saver:end -->
