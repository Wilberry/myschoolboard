#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
suite="${1:-learning}"
case "$suite" in
  learning|academic|family|attendance-corrections|teacher-assignment) ;;
  *)
    echo 'STOP: suite must be learning, academic, family, attendance-corrections, or teacher-assignment'
    exit 2
    ;;
esac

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

for dep in docker openssl node npm curl setsid; do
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
export MSB_DOCKER_ENDPOINT="$docker_endpoint"
for port in 5434 3001; do
  if (echo >/dev/tcp/127.0.0.1/"$port") 2>/dev/null; then
    echo "STOP: port $port is already in use; no container was created"
    exit 2
  fi
done
available_kb="$(df -Pk "$root" | awk 'END {print $4}')"
[[ "$available_kb" =~ ^[0-9]+$ ]] && [ "$available_kb" -ge 5000000 ] || {
  echo 'STOP: authenticated Phase 10 browser acceptance requires at least 5 GB free storage'
  exit 2
}
docker image inspect postgres:17-alpine >/dev/null 2>&1 || {
  echo 'STOP: postgres:17-alpine is not available locally'
  exit 2
}

if [ "$suite" = attendance-corrections ]; then
  reports="$(mktemp -d /tmp/msb-phase10-attendance-browser-XXXXXX)"
  fixture="/tmp/phase10-attendance-$(openssl rand -hex 12).json"
elif [ "$suite" = teacher-assignment ]; then
  reports="$(mktemp -d /tmp/msb-phase10-assignment-browser-XXXXXX)"
  fixture="/tmp/phase10-assignment-$(openssl rand -hex 12).json"
else
  reports="$(mktemp -d /tmp/msb-phase10-learning-browser-XXXXXX)"
  fixture="/tmp/phase10-learning-$(openssl rand -hex 12).json"
fi
chmod 700 "$reports"
report_fixture="/tmp/phase8-$(openssl rand -hex 12).json"
financial_fixture="/tmp/phase9-$(openssl rand -hex 12).json"
nonce="$(openssl rand -hex 24)"
assignment_integration_fixture=''
password="$(openssl rand -hex 24)"
container_task=phase10-learning-browser-disposable
if [ "$suite" = attendance-corrections ]; then
  container_task=phase10-attendance-correction-browser-disposable
elif [ "$suite" = teacher-assignment ]; then
  container_task=phase10-assignment-notification-browser-disposable
fi
container_name="msb-p10-${suite}-$(openssl rand -hex 8)"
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
    if [ "$ownership" = "$container_task" ]; then
      docker rm -f "$container_id" >/dev/null 2>&1 || exit_code=1
    else
      echo 'FAIL: disposable container ownership label changed; container retained'
      exit_code=1
    fi
  fi
  rm -f -- "$fixture" "$report_fixture" "$financial_fixture" "$reports/postgres.env"
  if [ -n "$assignment_integration_fixture" ]; then
    rm -f -- "$assignment_integration_fixture"
  fi
  rm -rf -- "$reports/assets" "$reports/evidence"
  for port in 5434 3001; do
    if (echo >/dev/tcp/127.0.0.1/"$port") 2>/dev/null; then
      echo "FAIL: port $port remains in use after cleanup"
      exit_code=1
    fi
  done
  echo "Private run reports: $reports"
  exit "$exit_code"
}
trap cleanup EXIT

printf 'POSTGRES_PASSWORD=%s\nPOSTGRES_USER=myschoolboard\nPOSTGRES_DB=myschoolboard_test\n' \
  "$password" > "$reports/postgres.env"
container_id="$(docker run -d --name "$container_name" \
  --label "msb.task=$container_task" \
  --tmpfs /var/lib/postgresql/data:rw,noexec,nosuid,size=512m \
  --publish 127.0.0.1:5434:5432 \
  --env-file "$reports/postgres.env" \
  postgres:17-alpine)"
export MSB_VERIFY_CONTAINER="$container_id"
export MSB_VERIFY_CONTAINER_TASK="$container_task"
node --input-type=module <<'NODE'
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const id = process.env.MSB_VERIFY_CONTAINER;
const container = JSON.parse(execFileSync("docker", ["inspect", id], { encoding: "utf8" }))[0];
assert.equal(container.Config.Labels["msb.task"], process.env.MSB_VERIFY_CONTAINER_TASK);
assert.equal(container.Config.Image, "postgres:17-alpine");
assert.equal(container.State.Running, true);
assert.ok(Object.hasOwn(container.HostConfig.Tmpfs, "/var/lib/postgresql/data"));
assert.deepEqual(container.Mounts, []);
assert.deepEqual(container.HostConfig.PortBindings["5432/tcp"], [{ HostIp: "127.0.0.1", HostPort: "5434" }]);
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
mkdir -m 700 "$reports/evidence" "$reports/assets"
export PHASE10_LEARNING_BROWSER_FIXTURE_FILE="$fixture"
export PHASE10_BROWSER_FIXTURE_FILE="$fixture"
export PHASE10_BROWSER_RESULTS_FILE="$reports/browser-results.json"
export PHASE10_BROWSER_SOURCE_SHA="$source_sha"
if [ "$suite" = attendance-corrections ]; then
  export PHASE10_ATTENDANCE_BROWSER_LOCAL_ATTESTED=1
  export PHASE10_ATTENDANCE_BROWSER_FIXTURE_FILE="$fixture"
  export PHASE10_ATTENDANCE_BROWSER_RESULT_FILE="$reports/browser-results.json"
elif [ "$suite" = teacher-assignment ]; then
  export PHASE10_ASSIGNMENT_BROWSER_LOCAL_ATTESTED=1
  export PHASE10_ASSIGNMENT_BROWSER_FIXTURE_FILE="$fixture"
  export PHASE10_ASSIGNMENT_BROWSER_RESULT_FILE="$reports/browser-results.json"
  export PHASE10_ASSIGNMENT_BROWSER_SOURCE_SHA="$source_sha"
fi
export PHASE10_DISPOSABLE_IDENTITY_FILE="$reports/identity.json"
export PLAYWRIGHT_MODULE="$playwright"
export CHROME_EXECUTABLE="$chrome"
export AXE_MODULE="$axe"
export AXE_SCRIPT="$axe"
node --input-type=module <<'NODE'
import { writeFile } from "node:fs/promises";
await writeFile(
  process.env.PHASE10_DISPOSABLE_IDENTITY_FILE,
  JSON.stringify({
    phase: "phase10",
    root: process.cwd(),
    port: 3001,
    id: process.env.MSB_VERIFY_CONTAINER,
  }),
  { encoding: "utf8", mode: 0o600, flag: "wx" },
);
NODE
while IFS='=' read -r key _; do
  if [[ "$key" =~ ^PHASE(9|10|11)_[A-Z0-9_]*_ENABLED$ ]]; then
    unset "$key"
  fi
done < <(env)
unset PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD PGSERVICE PGOPTIONS PGSSLMODE

printf '\n=== Read-only local verification target preflight ===\n'
node scripts/verify-local.mjs --preflight
printf '\n=== Generate Prisma client and apply fresh migrations ===\n'
npm run db:generate > "$reports/generate.log" 2>&1 || {
  echo "FAIL: Prisma Client generation (private log: $reports/generate.log)"
  exit 1
}
npm run db:deploy > "$reports/migrations.log" 2>&1 || {
  echo "FAIL: migration bootstrap (private log: $reports/migrations.log)"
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

if [ "$suite" = family ]; then
  printf '\n=== Verify payment-decision notification recipient integration ===\n'
  unset PHASE9_BROWSER_FIXTURE_FILE
  npx vitest run src/modules/fees/financial-accounts.integration.test.ts \
    -t 'delivers payment decisions only to the exact active submitter and suppresses pending evidence after review' \
    --reporter=verbose \
    > "$reports/payment-decision-integration.log" 2>&1 || {
      echo "FAIL: payment-decision notification recipient integration (private log: $reports/payment-decision-integration.log)"
      exit 1
    }
  node --input-type=module - "$reports/payment-decision-integration.log" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const output = readFileSync(process.argv[2], "utf8");
assert.match(output, /Tests\s+1 passed/);
assert.match(output, /delivers payment decisions only to the exact active submitter/);
console.log("PASS: PaymentVerificationDecision recipient/suppression integration 1/1");
NODE
  printf '\n=== Stage synthetic report and finance browser actors ===\n'
  [ ! -e "$report_fixture" ] && [ ! -e "$financial_fixture" ] || {
    echo 'STOP: unexpected pre-existing family fixture path'
    exit 1
  }
  export PHASE8_BROWSER_FIXTURE_FILE="$report_fixture"
  # The browser fixture test consumes report evidence frozen by earlier tests
  # in this file, so run that ordered prerequisite chain on the fresh DB.
  npx vitest run src/modules/assessments/questions.integration.test.ts \
    -t 'prepares and delivers DB-frozen result-sheet review notifications with current audience suppression|adopts versioned school report grade scales without touching old report sources|adopts immutable school calculation policies without rewriting frozen pupils|freezes private official composition with DB-recomputed pinned grade evidence, never releases|publishes only approved versions and gates verified recipients, acknowledgment, withdrawal and revocation' \
    > "$reports/report-fixture.log" 2>&1 || {
      echo "FAIL: synthetic report fixture staging (private log: $reports/report-fixture.log)"
      exit 1
    }
  [ -s "$report_fixture" ] && [ "$(stat -c %a "$report_fixture")" = 600 ] || {
    echo 'FAIL: private report browser fixture missing or has unsafe permissions'
    exit 1
  }
  export PHASE9_BROWSER_FIXTURE_FILE="$financial_fixture"
  npx vitest run src/modules/fees/financial-accounts.integration.test.ts \
    -t 'scopes the staff workflow and stages a fresh enrolled browser pupil without restoring revoked identities' \
    > "$reports/finance-fixture.log" 2>&1 || {
      echo "FAIL: synthetic finance fixture staging (private log: $reports/finance-fixture.log)"
      exit 1
    }
  [ -s "$financial_fixture" ] && [ "$(stat -c %a "$financial_fixture")" = 600 ] || {
    echo 'FAIL: private finance browser fixture missing or has unsafe permissions'
    exit 1
  }
  export PHASE10_REPORT_FIXTURE_FILE="$report_fixture"
  export PHASE10_FINANCIAL_FIXTURE_FILE="$financial_fixture"
  node --input-type=module <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const report = JSON.parse(readFileSync(process.env.PHASE10_REPORT_FIXTURE_FILE, "utf8"));
const fee = JSON.parse(readFileSync(process.env.PHASE10_FINANCIAL_FIXTURE_FILE, "utf8"));
assert.match(report.schoolA, /^asm-school-a-/);
assert.ok(report.pendingCompositionId && report.users && report.password);
assert.match(fee.schoolA, /^p9-account-a-/);
assert.ok(fee.browserPupilId && fee.browserEnrollmentId && fee.password);
console.log("PASS: synthetic parent/student report and fee actors staged privately");
NODE
elif [ "$suite" = attendance-corrections ]; then
  printf '\n=== Stage synthetic attendance correction browser actors ===\n'
  [ ! -e "$fixture" ] || {
    echo 'STOP: unexpected pre-existing attendance fixture path'
    exit 1
  }
  npx vitest run src/modules/attendance/corrections.integration.test.ts \
    > "$reports/attendance-fixture.log" 2>&1 || {
      echo "FAIL: synthetic attendance correction fixture (private log: $reports/attendance-fixture.log)"
      exit 1
    }
  [ -s "$fixture" ] && [ "$(stat -c %a "$fixture")" = 600 ] || {
    echo 'FAIL: private attendance correction fixture missing or has unsafe permissions'
    exit 1
  }
  node --input-type=module - "$fixture" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const fixture = JSON.parse(readFileSync(process.argv[2], "utf8"));
assert.match(fixture.school, /^correction-school-a-/);
assert.match(fixture.foreign, /^correction-school-b-/);
assert.ok(fixture.registerA && fixture.registerB && fixture.browserRegister);
assert.ok(fixture.browserCorrectionId);
assert.ok(fixture.reviewerNotificationId && fixture.requesterNotificationId);
assert.equal(fixture.browserRecipient, "browserform");
console.log("PASS: synthetic correction and exact reviewer/requester identities staged privately");
NODE
elif [ "$suite" = teacher-assignment ]; then
printf '\n=== Verify current assignment notification source integration ===\n'
assignment_integration_fixture="/tmp/phase10-learning-$(openssl rand -hex 12).json"
[ ! -e "$assignment_integration_fixture" ] || {
  echo 'STOP: unexpected pre-existing assignment integration fixture path'
  exit 1
}
PHASE10_BROWSER_FIXTURE_FILE="$assignment_integration_fixture" \
  PHASE10_LEARNING_BROWSER_FIXTURE_FILE="$assignment_integration_fixture" \
  npx vitest run src/modules/learning-assignments/assignments.integration.test.ts \
  -t 'delivers actual assignment-permission changes only to the affected teacher and current school owner' \
  > "$reports/assignment-notification-integration.log" 2>&1 || {
    echo "FAIL: assignment notification source integration (private log: $reports/assignment-notification-integration.log)"
    exit 1
  }
node --input-type=module - "$reports/assignment-notification-integration.log" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const output = readFileSync(process.argv[2], "utf8");
assert.match(output, /Tests\s+1 passed/);
console.log("PASS: assignment notification source integration 1/1");
NODE
printf '\n=== Stage synthetic teacher-assignment notification actors ===\n'
[ ! -e "$fixture" ] || {
  echo 'STOP: unexpected pre-existing assignment fixture path'
  exit 1
}
npx vitest run src/modules/teacher-assignments/notification-browser.integration.test.ts \
  > "$reports/assignment-fixture.log" 2>&1 || {
    echo "FAIL: synthetic teacher-assignment fixture (private log: $reports/assignment-fixture.log)"
    exit 1
  }
[ -s "$fixture" ] && [ "$(stat -c %a "$fixture")" = 600 ] || {
  echo 'FAIL: private teacher-assignment fixture missing or has unsafe permissions'
  exit 1
}
node --input-type=module - "$fixture" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const fixture = JSON.parse(readFileSync(process.argv[2], "utf8"));
assert.match(fixture.school, /^assignment-browser-school-/);
assert.match(fixture.foreign, /^assignment-browser-foreign-/);
assert.ok(fixture.classId && fixture.subjectId && fixture.membershipIds.owner);
assert.ok(fixture.membershipIds.target && fixture.membershipIds.replacement);
assert.ok(fixture.emails.owner && fixture.emails.platformSupport && fixture.password);
console.log("PASS: synthetic assignment actors and exact target identities staged privately");
NODE
else
  printf '\n=== Stage synthetic learning assignment and browser identity ===\n'
  [ ! -e "$fixture" ] || {
    echo 'STOP: unexpected pre-existing fixture path'
    exit 1
  }
  npx vitest run src/modules/learning-assignments/assignments.integration.test.ts \
    -t 'intersects approved image rights with each pupil instead of widening the task audience|delivers submission-review notifications only to the exact linked pupil|delivers pending submission revisions to task author' \
    > "$reports/fixture.log" 2>&1 || {
      echo "FAIL: synthetic learning integration fixture (private log: $reports/fixture.log)"
      exit 1
    }
  node --input-type=module - "$reports/fixture.log" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const log = readFileSync(process.argv[2], "utf8");
assert.match(log, /Tests\s+3 passed/);
console.log("PASS: learning fixture and recipient integration tests 3/3");
NODE
  [ -s "$fixture" ] && [ "$(stat -c %a "$fixture")" = 600 ] || {
    echo 'FAIL: private learning browser fixture missing or has unsafe permissions'
    exit 1
  }
  node --input-type=module <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const fixture = JSON.parse(readFileSync(process.env.PHASE10_BROWSER_FIXTURE_FILE, "utf8"));
assert.match(fixture.school, /^p10-tasks-/);
assert.match(fixture.foreign, /^p10-tasks-.*-foreign$/);
assert.ok(fixture.studentAccountLinkId && fixture.pupil && fixture.emails.student);
assert.ok(fixture.assetRights?.assignmentReleaseId && fixture.assetRights.assetReleaseId);
assert.ok(fixture.assetRights.studentId && fixture.assetRights.enrollmentId && fixture.assetRights.studentEmail);
assert.ok(fixture.assetRights.otherStudentId && fixture.assetRights.otherEnrollmentId && fixture.assetRights.otherEmail);
assert.ok(fixture.password);
console.log("PASS: synthetic learning task and independently attested student identity staged privately");
NODE
fi

printf '\n=== Build local production app ===\n'
if [ -n "${PHASE10_BROWSER_BUILD_MODE:-}" ] || [ -n "${PHASE10_BROWSER_BUILD_MANIFEST:-}" ]; then
  node scripts/phase10-browser-build.mjs "$source_sha" "$reports/build-identity.json"
else
  npm run build > "$reports/build.log" 2>&1 || {
    echo "FAIL: production build (private log: $reports/build.log)"
    exit 1
  }
fi

printf '\n=== Start headed production app ===\n'
if [ "$suite" = academic ]; then
  PHASE10_LEARNING_ASSIGNMENTS_ENABLED=true \
    PHASE10_LIBRARY_STORAGE_DIR="$PHASE10_LIBRARY_STORAGE_DIR" \
    PHASE10_LIBRARY_ENABLED=true \
    PHASE10_ASSETS_ENABLED=true \
    PHASE10_INAPP_ENABLED=true \
    PHASE10_MODULE_INAPP_ENABLED=true \
    PHASE10_ACADEMIC_NOTIFICATIONS_ENABLED=true \
    setsid npm run start -- --hostname 127.0.0.1 --port 3001 \
    > "$reports/app.log" 2>&1 &
elif [ "$suite" = family ]; then
  PHASE9_FEE_WRITE_ENABLED=true \
    PHASE9_PAYMENT_EVIDENCE_ENABLED=true \
    PHASE9_PAYMENT_REVIEW_ENABLED=true \
    PHASE9_MANUAL_ALLOCATION_ENABLED=true \
    PHASE9_FINANCIAL_READ_ENABLED=true \
    PHASE9_ACCOUNT_RELEASE_ENABLED=true \
    PHASE9_RECEIPT_ENABLED=true \
    PHASE10_INAPP_ENABLED=true \
    PHASE10_MODULE_INAPP_ENABLED=true \
    PHASE10_REPORT_NOTIFICATIONS_ENABLED=true \
    PHASE10_FINANCIAL_NOTIFICATIONS_ENABLED=true \
    setsid npm run start -- --hostname 127.0.0.1 --port 3001 \
    > "$reports/app.log" 2>&1 &
elif [ "$suite" = attendance-corrections ]; then
  PHASE10_INAPP_ENABLED=true \
    PHASE10_MODULE_INAPP_ENABLED=true \
    PHASE10_ACADEMIC_NOTIFICATIONS_ENABLED=true \
    setsid npm run start -- --hostname 127.0.0.1 --port 3001 \
    > "$reports/app.log" 2>&1 &
elif [ "$suite" = teacher-assignment ]; then
  PHASE10_INAPP_ENABLED=true \
    PHASE10_MODULE_INAPP_ENABLED=true \
    PHASE10_PERMISSION_NOTIFICATIONS_ENABLED=true \
    PHASE10_AUDIT_ENABLED=true \
    setsid npm run start -- --hostname 127.0.0.1 --port 3001 \
    > "$reports/app.log" 2>&1 &
else
  PHASE10_INAPP_ENABLED=true \
    PHASE10_MODULE_INAPP_ENABLED=true \
    PHASE10_LEARNING_ASSIGNMENTS_ENABLED=true \
    PHASE10_LEARNING_REVIEW_BROWSER_ENABLED=true \
    PHASE10_LIBRARY_ENABLED=true \
    PHASE10_ASSETS_ENABLED=true \
    PHASE10_LIBRARY_STORAGE_DIR="$PHASE10_LIBRARY_STORAGE_DIR" \
    setsid npm run start -- --hostname 127.0.0.1 --port 3001 \
    > "$reports/app.log" 2>&1 &
fi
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

if [ "$suite" = academic ]; then
  printf '\n=== Run authenticated academic lesson browser acceptance ===\n'
  PHASE10_BROWSER_RESULTS_FILE="$reports/academic-browser-results.json" \
    node scripts/verify-phase10-academic-browser.mjs \
    > "$reports/academic-browser.log" 2>&1 || {
      echo "FAIL: authenticated academic browser acceptance (private log: $reports/academic-browser.log)"
      exit 1
    }
  node --input-type=module - "$reports/academic-browser-results.json" "$source_sha" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const [file, sha] = process.argv.slice(2);
const report = JSON.parse(readFileSync(file, "utf8"));
assert.equal(report.outcome, "PASS");
assert.equal(report.sourceSha, sha);
assert.equal(report.checks.length, 3);
assert.ok(report.checks.every((check) => check.outcome === "PASS"));
for (const check of report.checks) console.log(`${check.name}: ${check.outcome}`);
console.log(`PASS: authenticated academic browser 3/3 at ${sha}`);
NODE
elif [ "$suite" = family ]; then
printf '\n=== Run authenticated report and finance browser acceptance ===\n'
node scripts/verify-phase10-family-browser.mjs \
  > "$reports/family-browser.log" 2>&1 || {
    echo "FAIL: authenticated family browser acceptance (private log: $reports/family-browser.log)"
    exit 1
  }
node --input-type=module - "$reports/browser-results.json" "$source_sha" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const [file, sha] = process.argv.slice(2);
const report = JSON.parse(readFileSync(file, "utf8"));
assert.equal(report.outcome, "PASS");
assert.equal(report.sourceSha, sha);
assert.equal(report.checks.length, 4);
assert.ok(report.checks.every((check) => check.outcome === "PASS"));
for (const check of report.checks) console.log(`${check.name}: ${check.outcome}`);
assert.ok(report.checks.some((check) => check.name.includes("exact payment-decision submitter") && check.outcome === "PASS"));
console.log(`PASS: authenticated family browser 4/4 at ${sha}`);
NODE
elif [ "$suite" = attendance-corrections ]; then
  printf '\n=== Run authenticated attendance-correction browser acceptance ===\n'
  node scripts/verify-phase10-attendance-browser.mjs \
    > "$reports/attendance-browser.log" 2>&1 || {
      echo "FAIL: authenticated attendance-correction browser acceptance (private log: $reports/attendance-browser.log)"
      exit 1
    }
  node --input-type=module - "$reports/browser-results.json" "$source_sha" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const [file, sha] = process.argv.slice(2);
const report = JSON.parse(readFileSync(file, "utf8"));
assert.equal(report.outcome, "PASS");
assert.equal(report.sourceCommit, sha);
assert.equal(report.checks.length, 5);
assert.ok(report.checks.every((check) => check.outcome === "PASS"));
for (const check of report.checks) console.log(`${check.name}: ${check.outcome}`);
console.log(`PASS: authenticated attendance-correction browser 5/5 at ${sha}`);
NODE
elif [ "$suite" = teacher-assignment ]; then
printf '\n=== Run authenticated teacher-assignment notification browser acceptance ===\n'
node scripts/verify-phase10-teacher-assignment-browser.mjs \
  > "$reports/assignment-browser.log" 2>&1 || {
    echo "FAIL: authenticated teacher-assignment browser acceptance (private log: $reports/assignment-browser.log)"
    exit 1
  }
node --input-type=module - "$reports/browser-results.json" "$source_sha" <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const [file, sha] = process.argv.slice(2);
const report = JSON.parse(readFileSync(file, "utf8"));
assert.equal(report.outcome, "PASS");
assert.equal(report.sourceCommit, sha);
assert.equal(report.checks.length, 6);
assert.ok(report.checks.every((check) => check.outcome === "PASS"));
console.log(`Chrome ${report.browserVersion}`);
for (const check of report.checks) console.log(`${check.name}: ${check.outcome}`);
console.log(`PASS: authenticated teacher-assignment browser 6/6 at ${sha}`);
NODE
else
  printf '\n=== Run authenticated learning browser acceptance ===\n'
  PHASE10_MODULE_BROWSER_ENABLED=false \
    PHASE10_AUDIT_BROWSER_ENABLED=false \
    PHASE10_LEARNING_REVIEW_BROWSER_ENABLED=true \
    node scripts/verify-phase10-learning-browser.mjs \
    > "$reports/browser.log" 2>&1 || {
      echo "FAIL: authenticated learning browser acceptance (private log: $reports/browser.log)"
      if [ -s "$reports/browser-results.json" ]; then
        node --input-type=module -e '
          import {readFileSync} from "node:fs";
          const report=JSON.parse(readFileSync(process.env.PHASE10_BROWSER_RESULTS_FILE,"utf8"));
          for(const check of report.checks) console.log(`${check.name}: ${check.outcome}`);
        '
      fi
      exit 1
    }
  node --input-type=module <<'NODE'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const report = JSON.parse(readFileSync(process.env.PHASE10_BROWSER_RESULTS_FILE, "utf8"));
assert.equal(report.outcome, "PASS");
assert.equal(report.sourceSha, process.env.PHASE10_BROWSER_SOURCE_SHA);
assert.equal(report.checks.length, 10);
assert.ok(report.checks.every((check) => check.outcome === "PASS"));
assert.ok(report.checks.some((check) => check.name.includes("terminal student identity revocation") && check.outcome === "PASS"));
assert.ok(report.checks.some((check) => check.name.includes("approved asset rights intersection") && check.outcome === "PASS"));
assert.ok(report.checks.some((check) => check.name.includes("enrollment revocation") && check.outcome === "PASS"));
assert.ok(report.checks.some((check) => check.name.includes("LearningSubmissionReview notification") && check.outcome === "PASS"));
assert.ok(report.checks.some((check) => check.name.includes("LearningSubmissionRevision exact teacher notification") && check.outcome === "PASS"));
for (const check of report.checks) console.log(`${check.name}: ${check.outcome}`);
console.log(`PASS: authenticated learning browser 10/10 on source ${report.sourceSha}`);
NODE

  echo 'PASS: focused learning browser acceptance; this is not whole-phase acceptance'
fi
