#!/usr/bin/env bash
set -euo pipefail

# Keep the code index and Graphify installation local to this checkout.
token_saver_setup() {
    local root venv
    root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
    venv="$root/.venv"
    if [[ ! -x "$venv/bin/python" ]]; then
        python3 -m venv "$venv"
    fi
    if ! "$venv/bin/python" -c 'from importlib.metadata import version; assert version("graphifyy") == "0.9.129"' 2>/dev/null; then
        "$venv/bin/python" -m pip install 'graphifyy==0.9.129'
    fi
    export PATH="$venv/bin:$PATH"
    "$venv/bin/python" "$root/.agents/skills/token-saver/scripts/project_graph.py" "$root" --ensure-code
}
token_saver_setup
unset -f token_saver_setup
