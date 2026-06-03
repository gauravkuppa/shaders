#!/bin/bash
set -euo pipefail

# Usage: ./new-day.sh 001
[ -z "${1:-}" ] && { echo "Usage: $0 <day-number e.g. 001>"; exit 1; }
DAY=$1

mkdir -p "day-$DAY"
cp template/index.html "day-$DAY/"
# Substitute __DAY__ placeholder in the copied index.html (URLs, og:title, twitter:player)
sed -i '' "s/__DAY__/$DAY/g" "day-$DAY/index.html"
# viewer.js is NOT copied — index.html loads it from ../../template/viewer.js (shared)
echo '{"controls":[]}' > "day-$DAY/uniforms.json"
printf "# Day %s\n\n## Techniques\n\n## What I learned\n\n## Variations\n" "$DAY" > "day-$DAY/notes.md"
touch "day-$DAY/shader.frag"
echo "Created day-$DAY/ — add shader.frag and fill uniforms.json"
echo "Serve with: python3 -m http.server 8080 (then open http://localhost:8080/day-$DAY/)"
