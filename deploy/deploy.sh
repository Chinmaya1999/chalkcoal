#!/usr/bin/env bash
# Runs on the server. Usage: deploy.sh <image:tag>
# Health-checks a candidate container first, then swaps; puts the previous release back on failure.
# Touches only containers named "chalkcoal*": the server also hosts other apps.
# nginx (/etc/nginx/conf.d/chalkcoal.conf) serves chalkcoal.com and api.chalkcoal.com from 127.0.0.1:5050.
set -Eeuo pipefail
IMAGE=${1:?usage: deploy.sh image:tag}
APP=chalkcoal
DIR="$HOME/chalkcoal"
PORT=5050
CAND_PORT=15050

log() { printf '[deploy] %s\n' "$*"; }
exists() { docker container inspect "$1" >/dev/null 2>&1; }
exec 9>"$DIR/deploy.lock"; flock -n 9 || { log "another deployment is running"; exit 1; }
[ -f "$DIR/app.env" ] || { log "missing $DIR/app.env"; exit 1; }
mkdir -p "$DIR/uploads"

run() { # name, host port
  docker run -d --name "$1" -p "127.0.0.1:$2:5050" --env-file "$DIR/app.env" \
    -v "$DIR/uploads:/app/server/uploads" --memory 300m --cap-drop ALL \
    --security-opt no-new-privileges:true --read-only --tmpfs /tmp \
    --log-opt max-size=10m --log-opt max-file=3 "$IMAGE" >/dev/null
}
healthy() {
  for _ in $(seq 1 40); do
    [ "$(docker inspect -f '{{.State.Running}}' "$1")" = true ] || return 1
    docker exec "$1" node -e "fetch('http://127.0.0.1:5050/api/health',{signal:AbortSignal.timeout(4000)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" 2>/dev/null && return 0
    sleep 2
  done
  return 1
}
restore() {
  trap - ERR INT TERM
  docker rm -f "$APP-candidate" >/dev/null 2>&1 || true
  if exists "$APP-previous"; then
    log "restoring previous release"
    docker rm -f "$APP" >/dev/null 2>&1 || true
    docker rename "$APP-previous" "$APP"; docker start "$APP" >/dev/null
  fi
}
trap 'restore; exit 1' ERR INT TERM

log "pulling $IMAGE"; docker pull -q "$IMAGE"
docker rm -f "$APP-candidate" >/dev/null 2>&1 || true
run "$APP-candidate" "$CAND_PORT"
if ! healthy "$APP-candidate"; then
  docker logs --tail 40 "$APP-candidate" || true
  docker rm -f "$APP-candidate" >/dev/null
  log "candidate failed its health check; the running release is unchanged"; exit 1
fi
docker rm -f "$APP-candidate" >/dev/null

log "switching"
if exists "$APP"; then
  docker rm -f "$APP-previous" >/dev/null 2>&1 || true
  docker stop -t 15 "$APP" >/dev/null; docker rename "$APP" "$APP-previous"
fi
run "$APP" "$PORT"
docker update --restart unless-stopped "$APP" >/dev/null
if ! healthy "$APP"; then
  docker logs --tail 40 "$APP" || true
  exists "$APP-previous" || docker rm -f "$APP" >/dev/null
  restore; exit 1
fi
trap - ERR INT TERM
docker rm -f "$APP-previous" >/dev/null 2>&1 || true
# Keep the three newest releases of this image; leave other apps' images alone
docker images "${IMAGE%:*}" --format '{{.Repository}}:{{.Tag}}' | grep -v ':latest$' | tail -n +4 | xargs -r docker rmi >/dev/null 2>&1 || true
log "live: $IMAGE"
