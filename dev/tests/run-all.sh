#!/usr/bin/env bash
# Runs every Star Colony test suite against the game folder (two levels up) and prints one line per suite.
# Needs: Node 20+, Google Chrome at C:/Program Files/Google/Chrome/Application/chrome.exe, and once:
#   cd dev/tests && npm install
# Usage (Git Bash, from anywhere):  bash dev/tests/run-all.sh          # all suites (about 25-30 minutes)
#                                   bash dev/tests/run-all.sh s13met    # just one suite
# Screenshots go to dev/tests/out/<suite>/ (git-ignored). Set DEVS=phone,pc to limit screen sizes.
cd "$(dirname "$0")"; G="$(cd ../.. && pwd)"; OUT="$(pwd)/out"; mkdir -p "$OUT"
SUITES=(shots-gate s24wrap s23beam s22rare s21explore s20map s19off s18mega s17gate s16chap s15grid s14rain s13met s12land s11vis s10dist s9links s8worlds s7dev s6diff s5dz s4craft s3cel s3hub s3card s3req s2c s2b s2a)
OTHER=(rclick s2func s2ui polish zoomtest taps-click guard build preview2)
run(){ local t=$1; mkdir -p "$OUT/$t"; local r; r=$(node "$t.mjs" "$G" "$OUT/$t" 2>&1); echo "$r" > "$OUT/$t.log"
  if echo "$r" | grep -qE "FAIL|Error"; then echo "FAIL  $t  (see out/$t.log)"; echo "$r" | grep -E "FAIL|Error" | head -5 | sed 's/^/      /'; else echo "ok    $t  $(echo "$r" | grep -cE ' ok ') checks"; fi; }
if [ -n "$1" ]; then run "$1"; exit; fi
for t in "${SUITES[@]}" "${OTHER[@]}"; do run "$t"; done
