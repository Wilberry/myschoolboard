#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

branch="$(git branch --show-current)"
[ "$branch" = 'integration/phase10-11-d064' ] || {
  echo 'STOP: unexpected Git branch'
  exit 2
}
[ -z "$(git status --porcelain)" ] || {
  echo 'STOP: worktree must be clean before the guarded browser run'
  exit 2
}
source_sha="$(git rev-parse HEAD)"

for dep in docker openssl node npm npx psql curl setsid; do
  command -v "$dep" >/dev/null 2>&1 || {
    echo "STOP: missing local tool: $dep"
    exit 2
  }
done
[ -n "${DISPLAY:-}" ] || {
  echo 'STOP: a graphical display is required for headed privacy checks'
  exit 2
}
chrome="$(command -v google-chrome || true)"
[ -n "$chrome" ] || {
  echo 'STOP: installed Google Chrome is required'
  exit 2
}
playwright="$HOME/.cache/myschoolboard-browser-tools/node_modules/playwright-core"
[ -f "$playwright/package.json" ] || {
  echo 'STOP: isolated playwright-core installation is unavailable'
  exit 2
}
axe="$(node -p 'require.resolve("axe-core/axe.min.js")')"
[ -f "$axe" ] || {
  echo 'STOP: local axe-core is unavailable'
  exit 2
}
node -e 'require(process.argv[1]).chromium || process.exit(1)' "$playwright" || {
  echo 'STOP: isolated Playwright module is unavailable'
  exit 2
}

docker_endpoint="${DOCKER_HOST:-$(docker context inspect "$(docker context show)" --format '{{ (index .Endpoints "docker").Host }}')}"
case "$docker_endpoint" in
  unix:///*) ;;
  *)
    echo 'STOP: Docker endpoint is not a local Unix socket'
    exit 2
    ;;
esac
for port in 5434 3001; do
  if (echo >/dev/tcp/127.0.0.1/"$port") 2>/dev/null; then
    echo "STOP: port $port is already in use; no container was created"
    exit 2
  fi
done
docker image inspect postgres:17-alpine >/dev/null 2>&1 || {
  echo 'STOP: postgres:17-alpine is not available locally'
  exit 2
}

reports="$(mktemp -d /tmp/msb-phase10-class-library-XXXXXX)"
chmod 700 "$reports"
tag="$(openssl rand -hex 16)"
password="$(openssl rand -hex 24)"
nonce="$(openssl rand -hex 24)"
class_fixture="/tmp/phase10-class-${tag}.json"
library_fixture="/tmp/phase10-library-${tag}.json"
container_name="msb-p10-class-library-$(openssl rand -hex 8)"
container_id=''
server_pid=''

cleanup() {
  local exit_code=$?
  trap - EXIT
  set +e
  if [ -n "$server_pid" ]; then
    if [ "$(ps -o pgid= -p "$server_pid" 2>/dev/null | tr -d ' ')" = "$server_pid" ]; then
      kill -TERM -- "-$server_pid" >/dev/null 2>&1 || true
    else
      kill -TERM "$server_pid" >/dev/null 2>&1 || true
    fi
    wait "$server_pid" 2>/dev/null || true
  fi
  if [ -n "$container_id" ]; then
    local ownership
    ownership="$(docker inspect "$container_id" --format '{{index .Config.Labels "msb.task"}}' 2>/dev/null)"
    if [ "$ownership" = phase10-class-library-browser-disposable ]; then
      docker rm -f "$container_id" >/dev/null 2>&1 || exit_code=1
    else
      echo 'FAIL: disposable container ownership label changed; container retained'
      exit_code=1
    fi
  fi
  rm -f -- "$class_fixture" "$library_fixture"
  for port in 5434 3001; do
    if (echo >/dev/tcp/127.0.0.1/"$port") 2>/dev/null; then
      echo "FAIL: port $port remains in use after cleanup"
      exit_code=1
    fi
  done
  if [ "$exit_code" -eq 0 ]; then
    rm -rf -- "$reports"
  else
    echo "Private failure reports retained at $reports"
  fi
  exit "$exit_code"
}
trap cleanup EXIT

printf 'POSTGRES_PASSWORD=%s\nPOSTGRES_USER=myschoolboard\nPOSTGRES_DB=myschoolboard_test\n' \
  "$password" > "$reports/postgres.env"
container_id="$(docker run -d --name "$container_name" \
  --label msb.task=phase10-class-library-browser-disposable \
  --tmpfs /var/lib/postgresql/data:rw,noexec,nosuid,size=512m \
  --publish 127.0.0.1:5434:5432 \
  --env-file "$reports/postgres.env" \
  postgres:17-alpine)"
export MSB_VERIFY_CONTAINER="$container_id"
node --input-type=module <<'NODE'
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const c = JSON.parse(execFileSync("docker", ["inspect", process.env.MSB_VERIFY_CONTAINER], { encoding: "utf8" }))[0];
assert.equal(c.Config.Labels["msb.task"], "phase10-class-library-browser-disposable");
assert.equal(c.Config.Image, "postgres:17-alpine");
assert.equal(c.State.Running, true);
assert.ok(Object.hasOwn(c.HostConfig.Tmpfs, "/var/lib/postgresql/data"));
assert.deepEqual(c.Mounts, []);
assert.deepEqual(c.HostConfig.PortBindings["5432/tcp"], [{ HostIp: "127.0.0.1", HostPort: "5434" }]);
console.log("PASS: fresh PostgreSQL 17, mountless tmpfs, loopback-only disposable database");
NODE

ready=0
for _ in $(seq 1 120); do
  if docker exec "$container_id" pg_isready -U myschoolboard -d myschoolboard_test >/dev/null 2>&1; then
    ready=1
    break
  fi
  sleep 1
done
[ "$ready" = 1 ] || {
  echo 'FAIL: disposable PostgreSQL did not become ready'
  exit 1
}

export NODE_ENV=test TEST_DATABASE_DISPOSABLE=1 ALLOW_DEMO_SEED=1
export DATABASE_URL="postgresql://myschoolboard:${password}@127.0.0.1:5434/myschoolboard_test?schema=public"
export TEST_DATABASE_URL="$DATABASE_URL"
export BETTER_AUTH_SECRET="$(openssl rand -hex 32)"
export BETTER_AUTH_URL=http://localhost:3001
export DEV_ADMIN_EMAIL=browser-admin@myschoolboard.test
export DEV_ADMIN_PASSWORD="$(openssl rand -hex 24)"
export PHASE9_TEST_DATABASE_NONCE="$nonce"
export PHASE9_EVIDENCE_STORAGE_DIR="$reports/evidence"
export PHASE10_LIBRARY_STORAGE_DIR="$reports/assets"
export PHASE10_CLASS_BROWSER_FIXTURE_FILE="$class_fixture"
export PHASE10_LIBRARY_BROWSER_FIXTURE_FILE="$library_fixture"
export PHASE10_BROWSER_LOCAL_ATTESTED=1
export PHASE10_BROWSER_FIXTURE_FILE="$class_fixture"
export PHASE10_BROWSER_RESULT_FILE="$reports/class-results.json"
export PLAYWRIGHT_MODULE="$playwright"
export CHROME_EXECUTABLE="$chrome"
export AXE_SCRIPT="$axe"
export AXE_MODULE="$axe"
mkdir -m 700 "$reports/evidence" "$reports/assets"
while IFS='=' read -r key _; do
  if [[ "$key" =~ ^PHASE(9|10|11)_[A-Z0-9_]*_ENABLED$ ]]; then
    unset "$key"
  fi
done < <(env)
unset PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD PGSERVICE PGOPTIONS PGSSLMODE
unset PHASE10_DISPOSABLE_IDENTITY_FILE

printf '\n=== Read-only disposable database preflight ===\n'
node scripts/verify-local.mjs --preflight
node --test scripts/phase10-browser-database-identity.test.mjs
printf '\n=== Generate client, migrate fresh DB, attest nonce and exact checksums ===\n'
npm run db:generate > "$reports/generate.log" 2>&1 || {
  echo "FAIL: Prisma Client generation (private log: $reports/generate.log)"
  exit 1
}
npm run db:deploy > "$reports/migrations.log" 2>&1 || {
  echo "FAIL: fresh migration bootstrap (private log: $reports/migrations.log)"
  exit 1
}
printf '%s\n' \
  "CREATE TABLE public.myschoolboard_disposable_verification_marker(id text PRIMARY KEY,nonce text NOT NULL CHECK (nonce ~ '^[a-f0-9]{32,128}$')); INSERT INTO public.myschoolboard_disposable_verification_marker VALUES ('phase9-local','$nonce');" |
  docker exec -i "$container_id" psql -X -q -v ON_ERROR_STOP=1 -U myschoolboard -d myschoolboard_test
node scripts/verify-phase9-disposable.mjs --preflight
npm run verify:migration-checksums > "$reports/checksums.log" 2>&1 || {
  echo "FAIL: exact migration checksum verification (private log: $reports/checksums.log)"
  exit 1
}
echo 'PASS: fresh migrations and exact repository checksums'

printf '\n=== Stage synthetic class announcement fixture ===\n'
[ ! -e "$class_fixture" ] || {
  echo 'STOP: unexpected class fixture path'
  exit 1
}
npx vitest run src/modules/communications/class-announcements.integration.test.ts \
  -t 'stages only explicitly requested private synthetic browser fixtures' \
  > "$reports/class-fixture.log" 2>&1 || {
    echo "FAIL: class fixture staging (private log: $reports/class-fixture.log)"
    exit 1
  }
[ -s "$class_fixture" ] && [ "$(stat -c %a "$class_fixture")" = 600 ] || {
  echo 'FAIL: class fixture missing or has unsafe permissions'
  exit 1
}

printf '\n=== Stage synthetic library curation fixture ===\n'
[ ! -e "$library_fixture" ] || {
  echo 'STOP: unexpected library fixture path'
  exit 1
}
npx vitest run src/modules/learning-resources/catalog.integration.test.ts \
  -t 'stages fresh private browser curation authority without reactivating or clearing fixtures' \
  > "$reports/library-fixture.log" 2>&1 || {
    echo "FAIL: library fixture staging (private log: $reports/library-fixture.log)"
    exit 1
  }
[ -s "$library_fixture" ] && [ "$(stat -c %a "$library_fixture")" = 600 ] || {
  echo 'FAIL: library fixture missing or has unsafe permissions'
  exit 1
}

printf '\n=== Build local production app ===\n'
if [ -n "${PHASE10_BROWSER_BUILD_MODE:-}" ] || [ -n "${PHASE10_BROWSER_BUILD_MANIFEST:-}" ]; then
  node scripts/phase10-browser-build.mjs "$source_sha" "$reports/build-identity.json"
else
  npm run build > "$reports/build.log" 2>&1 || {
    echo "FAIL: production build (private log: $reports/build.log)"
    exit 1
  }
fi

printf '\n=== Start loopback-only production app ===\n'
PHASE10_CLASS_ANNOUNCEMENTS_ENABLED=true \
PHASE10_INAPP_ENABLED=true \
PHASE10_LIBRARY_ENABLED=true \
PHASE10_MODULE_INAPP_ENABLED=true \
PHASE10_ASSETS_ENABLED=true \
PHASE10_RASTER_INSPECTION_ENABLED=true \
PHASE10_LIBRARY_STORAGE_DIR="$PHASE10_LIBRARY_STORAGE_DIR" \
  setsid npm run start -- --hostname 127.0.0.1 --port 3001 \
  > "$reports/app.log" 2>&1 &
server_pid=$!
app_ready=0
for _ in $(seq 1 90); do
  if curl -fsS --max-time 3 http://127.0.0.1:3001/api/health/live >/dev/null 2>&1; then
    app_ready=1
    break
  fi
  if ! kill -0 "$server_pid" 2>/dev/null; then
    break
  fi
  sleep 1
done
[ "$app_ready" = 1 ] || {
  echo "FAIL: production app did not become ready (private log: $reports/app.log)"
  exit 1
}

printf '\n=== Run authenticated class announcement browser acceptance ===\n'
node scripts/verify-phase10-class-browser.mjs > "$reports/class-browser.log" 2>&1 || {
  echo "FAIL: class browser acceptance (private log: $reports/class-browser.log)"
  exit 1
}
node --input-type=module - "$reports/class-results.json" "$source_sha" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const [file, sha] = process.argv.slice(2);
const report = JSON.parse(readFileSync(file, "utf8"));
assert.equal(report.outcome, "PASS");
assert.equal(report.sourceCommit, sha);
assert.equal(report.sourceWorkingTreeDirty, false);
assert.equal(report.checks.length, 6);
for (const check of report.checks) {
  assert.equal(check.outcome, "PASS");
  console.log(`${check.name}: ${check.outcome}`);
}
console.log(`PASS: class browser 6/6 at ${sha}`);
NODE

printf '\n=== Run authenticated library browser acceptance ===\n'
export PHASE10_BROWSER_FIXTURE_FILE="$library_fixture"
export PHASE10_BROWSER_RESULT_FILE="$reports/library-results.json"
node scripts/verify-phase10-library-browser.mjs > "$reports/library-browser.log" 2>&1 || {
  echo "FAIL: library browser acceptance (private log: $reports/library-browser.log)"
  exit 1
}
node --input-type=module - "$reports/library-results.json" "$source_sha" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const [file, sha] = process.argv.slice(2);
const report = JSON.parse(readFileSync(file, "utf8"));
assert.equal(report.outcome, "PASS");
assert.equal(report.sourceCommit, sha);
assert.equal(report.sourceWorkingTreeDirty, false);
assert.equal(report.checks.length, 7);
for (const check of report.checks) {
  assert.equal(check.outcome, "PASS");
  console.log(`${check.name}: ${check.outcome}`);
}
console.log(`PASS: library browser 7/7 at ${sha}`);
NODE

echo 'PASS: focused class/library browser acceptance; whole Phase 10 remains separately gated'
