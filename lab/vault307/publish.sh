#!/usr/bin/env bash
set -euo pipefail
p=appcodici-vault-prova
region=europe-west1
runtime=vault307-runtime@$p.iam.gserviceaccount.com
build=projects/$p/serviceAccounts/vault307-build@$p.iam.gserviceaccount.com
[[ "$GITHUB_REPOSITORY_ID" == 1127723557 && "$GITHUB_REF" == refs/heads/codex/prova-vault307 && "$GITHUB_RUN_ATTEMPT" == 2 ]]
[[ "$(gcloud projects describe "$p" --format='value(projectNumber)')" == 210443541281 ]]
mapfile -t names < functions.txt
[[ ${#names[@]} == 25 ]]
snapshot=$(mktemp)
gcloud functions list --project="$p" --format=json > "$snapshot"
python3 - "$snapshot" <<'PY'
import json,sys
funcs=json.load(open(sys.argv[1]))
if [x["name"].split("/")[-1] for x in funcs]!=["transferAccountAttachment"]:
    raise SystemExit("Inventario PROVA cambiato. Nessuna sovrascrittura.")
PY
for fn in "${names[@]}"; do
  [[ "$fn" =~ ^[a-zA-Z][a-zA-Z0-9]+$ && "$fn" != transferAccountAttachment ]]
  gcloud functions deploy "$fn" --project="$p" --region="$region" --gen2 --runtime=nodejs22 \
    --source=backend --entry-point="$fn" --trigger-http --quiet --no-allow-unauthenticated \
    --service-account="$runtime" --build-service-account="$build" --max-instances=2 --memory=512Mi --timeout=120s \
    --set-env-vars=PROVA307_APP_ID=1:210443541281:web:7e5e75dd7e260a6dd53c60 --format=none
  [[ $(gcloud functions describe "$fn" --project="$p" --region="$region" --gen2 --format='value(state)') == ACTIVE ]]
done
