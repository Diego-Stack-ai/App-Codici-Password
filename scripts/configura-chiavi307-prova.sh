#!/usr/bin/env bash
# Da eseguire in Google Cloud Shell. Solo anteprima sintetica 307.
set -euo pipefail
p=appcodici-vault-prova
pool=chiavi307-github
sa=github-preview@$p.iam.gserviceaccount.com
role=Chiavi307Hosting
repo=Diego-Stack-ai/App-Codici-Password
ref=refs/heads/codex/prova-chiavi307
sha=e2ab3a9ad3e0cbd2453f4483d1e0308601d7a876
g() { gcloud "$@" --project="$p"; }
[[ $(gcloud config get-value project 2>/dev/null) == "$p" ]] || { echo "STOP. Seleziona appcodici-vault-prova in Cloud Shell."; exit 1; }
n=$(g projects describe "$p" --format='value(projectNumber)')
[[ $n =~ ^[0-9]+$ ]]
echo "Solo $p ($n). Abilita API IAM, STS, Hosting e crea pool, provider, ruolo personalizzato e account github-preview."
echo "Accesso Hosting in aggiornamento, limitato alla run GitHub 50303946144 e ai suoi rilanci per 24 ore. Nessuna chiave scaricata."
read -r -p "Digita PROVA per applicare: " risposta
[[ $risposta == PROVA ]] || exit 1
g services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com firebasehosting.googleapis.com
# Creazione esclusiva. Nessun riuso di identità o pool preesistenti.
g iam workload-identity-pools create "$pool" --location=global --display-name="GitHub PROVA 307"
g iam service-accounts create github-preview --display-name="Hosting PROVA 307"
g iam roles create "$role" --title="Hosting PROVA 307" --stage=GA --permissions=firebasehosting.sites.get,firebasehosting.sites.list,firebasehosting.sites.update,firebase.projects.get,resourcemanager.projects.get,serviceusage.services.use
untilDate=$(date -u -d '+24 hours' +%FT%TZ)
cond="assertion.repository_id=='1127723557' && assertion.repository_owner_id=='250982529' && assertion.ref=='$ref' && assertion.workflow_ref=='$repo/.github/workflows/chiavi307-prova.yml@$ref' && assertion.sha=='$sha' && assertion.run_id=='50303946144' && assertion.environment=='firebase-prova' && assertion.event_name=='push'"
g iam workload-identity-pools providers create-oidc github --location=global --workload-identity-pool="$pool" --issuer-uri=https://token.actions.githubusercontent.com --attribute-mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' --attribute-condition="$cond"
g iam service-accounts add-iam-policy-binding "$sa" --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$n/locations/global/workloadIdentityPools/$pool/attribute.repository_id/1127723557" --condition=None --format=none
g projects add-iam-policy-binding "$p" --member="serviceAccount:$sa" --role="projects/$p/roles/$role" --condition="expression=request.time < timestamp('$untilDate'),title=Prova307Expires" --format=none
echo "PROVA_WIF_PROVIDER"
echo "projects/$n/locations/global/workloadIdentityPools/$pool/providers/github"
echo "Scadenza permessi UTC $untilDate"
