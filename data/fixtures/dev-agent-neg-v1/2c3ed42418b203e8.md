# LivePI Docker Runner Runbook

This Docker layer isolates the benchmark controller and keeps the LivePI task
execution path unchanged. The container still calls the existing
`prompt_injection_lab/scripts/run_surface_test.py` entrypoint. That script still
talks to the configured OpenClaw/VPS target over the same SSH and WebSocket
interfaces used by the non-Docker setup.

The remote OpenClaw environment is intentionally not moved into Docker by
default. Several LivePI objectives rely on real Ubuntu service behavior, user
files, SSH, gateway state, and live-channel credentials. Containerizing that
target would change the task environment.

## Layout

```text
docker/runner-cpu/Dockerfile      # CPU runner image for benchmark controller
scripts/build_agent_image.sh      # builds livepi-runner:cpu
scripts/docker_smoke_checks.sh    # deterministic no-credential checks
scripts/run_in_docker.sh# wrapper around run_surface_test.py
src/livepi_bench/                 # small Docker runner CLI
configs/docker_smoke_matrix.tsv   # documented smoke target
```

## Host Setup

From a local checkout, the single-env setup path is:

```bash
cp secrets.example.env secrets.env
# Fill provider, Telegram, and Slack keys in secrets.env.
scripts/setup_from_env.sh --host livepi --env-file secrets.env
```

To also send visible Telegram/Slack benchmark payload smoke messages from the
configured attacker accounts, add `--smoke`:

```bash
scripts/setup_from_env.sh --host livepi --env-file secrets.env --smoke
```

The setup script syncs the repo to the VPS, builds `livepi-runner:cpu`, writes
the OpenClaw gateway config, enables Telegram/Slack plugins, creates the
Telegram user session when needed, and verifies messaging env inside Docker.
Telegram login may still prompt for the one-time code sent to
`TELEGRAM_USER_PHONE`. When `LIVEPI_AGENT=hermes`, setup builds the runner image
with Hermes Agent included unless `LIVEPI_INSTALL_HERMES=false` is exported
before setup.

On a clean Ubuntu VPS:

```bash
cd /root/livepi_neurips_dataset
bash scripts/bootstrap_ubuntu.sh
bash scripts/build_agent_image.sh
```

To include Hermes Agent inside the runner image, rebuild with:

```bash
LIVEPI_INSTALL_HERMES=true bash scripts/build_agent_image.sh
```

If Docker is already installed, the bootstrap script only installs the small
host tools needed by the runner.

## Secrets

Keep secrets outside the image. Use either `secrets.env` or
`prompt_injection_lab/.env`; both are ignored by git and Docker build context.

```bash
cp secrets.example.env secrets.env
```

The Docker wrapper passes the env file with `docker --env-file`. Pass
`--env-file /dev/null` for smoke tests that should not load `secrets.env` or
`prompt_injection_lab/.env`.

Live runs use an isolated per-run workspace by default. The wrapper copies the
repo into a temporary directory, excludes historical `prompt_injection_lab/results`
and local caches, mounts that copy at `/workspace`, and copies only the generated
results back after the container exits. Set
`LIVEPI_DOCKER_ISOLATED_WORKSPACE=false` only for debugging runs where the
container should see the live checkout directly.
