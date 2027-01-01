#!/usr/bin/env bash
# Deploy the dev preview without breaking browsers that still hold a cached HTML
# document: keep recent content-fingerprinted CSS/JS files in the build output so
# a stale page can still load the exact assets it references.
set -euo pipefail
cd "$(dirname "$0")"

LEGACY=".legacy-assets"
KEEP=12
mkdir -p "$LEGACY/css" "$LEGACY/js"

# 1. Stash the fingerprinted assets of the build that is about to be replaced.
if [ -d public/css ]; then cp -f public/css/styles.*.css "$LEGACY/css/" 2>/dev/null || true; fi
if [ -d public/js ]; then cp -f public/js/*.js "$LEGACY/js/" 2>/dev/null || true; fi

# 2. Rebuild the site (cleanDestinationDir wipes public/).
hugo --quiet --cleanDestinationDir

# 3. Put recent historical assets back alongside the new ones.
cp -n "$LEGACY/css/"*.css public/css/ 2>/dev/null || true
cp -n "$LEGACY/js/"*.js public/js/ 2>/dev/null || true

# 4. Keep the stash small: newest KEEP files per folder.
ls -t "$LEGACY/css/"*.css 2>/dev/null | tail -n +$((KEEP + 1)) | while IFS= read -r f; do rm -f "$f"; done
ls -t "$LEGACY/js/"*.js 2>/dev/null | tail -n +$((KEEP + 1)) | while IFS= read -r f; do rm -f "$f"; done

# 5. Deploy.
wrangler deploy -c wrangler.dev.jsonc
