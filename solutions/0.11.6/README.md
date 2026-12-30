# Crossing tests with puzzle inputs

These runs start at the launcher with no saved state. Use the commands below from the repository root. Keep logs, intermediate gauges and solution frames here.

```sh
ROUTE_INDEX=0 node solutions/fresh.cjs
ROUTE_INDEX=1 node solutions/fresh.cjs
ROUTE_INDEX=2 REVERSE=1 node solutions/fresh.cjs
REFIT=020 node solutions/fresh.cjs
REFIT=111 REVERSE=1 KEYSHOTS=1 PICS=/tmp/repaired node solutions/fresh.cjs
```

The last two deliberately get the crossing wrong, repair what happened and return to the workshop. They finish with the same engine as route index 1. Compare the measured loads, the later drive values and the remote readings in the run records. The player revisits a drifting machine under load. The heat run also tries an incompatible part, an empty gate, a signal fault and premature final interaction.

For checkpoint testing, the connected runs begin at a prepared unwitnessed crossing. They also exercise the two alternative components, reloading during a release, interrupting the last journey and using Skip.

```sh
APK=1 node rift/connected.cjs
APK=1 ALT=1 node rift/connected.cjs 1024 768
node solutions/flood-gate.cjs
node solutions/calibration-save.cjs
```
