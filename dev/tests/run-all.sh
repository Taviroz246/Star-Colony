#!/usr/bin/env bash
# Runs Star Colony test suites against the game folder (two levels up) and prints one line per suite.
# Needs: Node 20+, a browser (see browser() in s2lib.mjs; on Linux: docs/remote-workflow.md), and once:
#   cd dev/tests && npm install
# Usage (Git Bash, from anywhere):  bash dev/tests/run-all.sh                 # all suites (before a merge or release)
#                                   bash dev/tests/run-all.sh s13met s25lab   # only the named suites (during work)
#                                   JOBS=3 bash dev/tests/run-all.sh          # 3 suites at a time (each its own Chrome)
# Screenshots go to dev/tests/out/<suite>/ (git-ignored). Set DEVS=phone,pc to limit screen sizes.
# Not in the list (measurements, run by hand): balance.mjs (balance bot), perf7.mjs, prof7.mjs, devlog.mjs, oldsaves.mjs.
cd "$(dirname "$0")"; G="$(cd ../.. && pwd)"; OUT="$(pwd)/out"; mkdir -p "$OUT"
SUITES=(s26fresh s25lab s27chip shots-gate s24wrap s23beam s22rare s21explore s20map s19off s18mega s17gate s16chap s15grid s14rain s13met s12land s11vis s10dist s9links s8worlds s7dev s6diff s5dz s4craft s3cel s3hub s3card s3req s2c s2b s2a)
OTHER=(rclick s2func s2ui polish zoomtest taps-click guard build preview2)
run(){ local t=$1; mkdir -p "$OUT/$t"; local r; r=$(node "$t.mjs" "$G" "$OUT/$t" 2>&1); echo "$r" > "$OUT/$t.log"
  if echo "$r" | grep -qE "FAIL|Error"; then echo "FAIL  $t  (see out/$t.log)"; echo "$r" | grep -E "FAIL|Error" | head -5 | sed 's/^/      /'; else echo "ok    $t  $(echo "$r" | grep -cE ' ok ') checks"; fi; }
L=("$@"); [ ${#L[@]} -eq 0 ] && L=("${SUITES[@]}" "${OTHER[@]}")
T0=$(date +%s); J=${JOBS:-1}
if [ "$J" -le 1 ]; then for t in "${L[@]}"; do run "$t"; done
else # in parallel: each suite writes its result line to a file; they are printed in list order at the end
  mkdir -p "$OUT/.res"; rm -f "$OUT/.res/"*; n=0
  for t in "${L[@]}"; do while [ "$(jobs -rp | wc -l)" -ge "$J" ]; do sleep 1; done; ( run "$t" > "$OUT/.res/$(printf %03d $n)" ) & n=$((n+1)); done; wait
  cat "$OUT/.res/"*; fi
echo "($(( $(date +%s) - T0 )) s, ${#L[@]} suites, JOBS=$J)"
