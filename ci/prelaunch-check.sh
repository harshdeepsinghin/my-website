#!/usr/bin/env bash
# ci/prelaunch-check.sh BASE_URL MODE   (MODE: prod | dev)   Read-only: GET/HEAD only.
# Example: ./prelaunch-check.sh https://dev.harshdeepsingh.in dev
#          ./prelaunch-check.sh https://harshdeepsingh.in prod
# Pages you left out on purpose:  SKIP="/posts/dark_web_research/" ./prelaunch-check.sh ...
BASE="${1:?base url}"; MODE="${2:-prod}"; PROD="https://harshdeepsingh.in"
SKIP=" ${SKIP:-} "
pass=0; fail=0; warn=0
ok(){ echo "PASS  $*"; pass=$((pass+1)); }
bad(){ echo "FAIL  $*"; fail=$((fail+1)); }
wr(){ echo "WARN  $*"; warn=$((warn+1)); }
code(){ curl -s -o /dev/null -m 20 -w '%{http_code}' "$BASE$1"; }
loc(){ curl -s -o /dev/null -m 20 -w '%{redirect_url}' "$BASE$1"; }
hdr(){ curl -sI -m 20 "$BASE$1" | tr -d '\r'; }
body(){ curl -s -m 20 "$BASE$1"; }
expect(){ local c; case "$SKIP" in *" $1 "*) wr "$1 skipped on purpose"; return;; esac; c=$(code "$1"); [ "$c" = "$2" ] && ok "$1 is $2" || bad "$1 is $c, want $2"; }
redir(){ # path target
  local c l; c=$(code "$1"); l=$(loc "$1")
  if [ "$c" = 301 ] && { [ "$l" = "$BASE$2" ] || [ "$l" = "$PROD$2" ]; }; then ok "$1 -> 301 $2"; else bad "$1 is $c ${l:-(no Location)}, want 301 $2"; fi; }

echo "== Key pages (200)"
for p in / /about/ /resume/ /projects/ /socials/ /posts/ /search/ /posts/dark_web_research/ \
  /posts/learn-docker-the-right-way/ /posts/my-cryptography-learning-journey/ /posts/note-taking-guide/ \
  /privacy/ /prompts/ /sitemap.xml /robots.txt /index.xml /posts/index.json; do expect "$p" 200; done

echo "== Redirects must be real 301s"
for a in who info; do redir /$a/ /about/; done
for a in cv profile experience; do redir /$a/ /resume/; done
for a in social link links connect connects; do redir /$a/ /socials/; done
for a in post blog blogs article articles; do redir /$a/ /posts/; done
redir /work/ /projects/
redir /visa/ /resume/
redir /posts/ai-prompts/ /prompts/
for t in ai chatgpt prompts; do redir /tags/$t/ /prompts/; done
redir /who /about/
redir /posts/page/1/ /posts/

echo "== Not-found behaviour"
expect /does-not-exist/ 404
expect /.well-known/does-not-exist 404

echo "== Every sitemap address returns 200 and is on the production host"
SM=$(body /sitemap.xml | grep -o '<loc>[^<]*' | sed 's/<loc>//')
if [ -n "$SM" ]; then ok "sitemap has $(echo "$SM" | wc -l | tr -d ' ') addresses"; else bad "sitemap empty"; fi
if echo "$SM" | grep -v "^$PROD/" | grep -q .; then bad "sitemap has non-production host"; else ok "sitemap host is $PROD"; fi
for u in $SM; do p="${u#$PROD}"; c=$(code "$p"); [ "$c" = 200 ] || bad "sitemap $p is $c"; done

echo "== Indexing controls ($MODE)"
HH=$(hdr /); RM=$(body / | grep -io '<meta name="robots"[^>]*>' | head -1)
if [ "$MODE" = dev ]; then
  if echo "$HH" | grep -qi '^x-robots-tag:.*noindex'; then ok "dev sends X-Robots-Tag noindex"; else bad "dev has no X-Robots-Tag noindex"; fi
else
  if echo "$HH" | grep -qi '^x-robots-tag:.*noindex'; then bad "PRODUCTION SENDS noindex header"; else ok "no noindex header"; fi
  if echo "$RM" | grep -qi noindex; then bad "PRODUCTION HTML has noindex meta on /"; else ok "no noindex meta on /"; fi
  for p in /about/ /resume/ /projects/ /posts/; do body $p | grep -io '<meta name="robots"[^>]*>' | grep -qi noindex && bad "$p has noindex"; done
fi
CAN=$(body / | grep -io '<link rel="canonical" href="[^"]*"' | sed 's/.*href="//;s/"//')
if [ "$CAN" = "$PROD/" ]; then ok "canonical of / is $PROD/"; else bad "canonical of / is '$CAN'"; fi
if curl -s -m 20 "$BASE/robots.txt" | grep -qiE '^Disallow: */ *$'; then bad "robots.txt disallows everything"; else ok "robots.txt does not Disallow /"; fi
if curl -s -m 20 "$BASE/robots.txt" | grep -qi '^Sitemap:'; then ok "robots.txt names the sitemap"; else wr "robots.txt has no Sitemap: line"; fi
if body / | grep -q 'dev\.harshdeepsingh\.in'; then
  if [ "$MODE" = prod ]; then bad "HTML mentions dev host"; else wr "HTML mentions dev host"; fi
else ok "no dev host in HTML of /"; fi
if body / | grep -q 'workers\.dev'; then bad "HTML mentions workers.dev"; else ok "no workers.dev in HTML"; fi

echo "== Privacy"
c=$(code /visa/HarshdeepSingh.pdf)
if [ "$c" = 403 ] || [ "$c" = 404 ] || [ "$c" = 410 ]; then ok "visa PDF is $c"; else bad "visa PDF is $c (privacy: should be gone)"; fi
for h in fonts.googleapis.com fonts.gstatic.com cdn.jsdelivr.net www.youtube.com/embed; do
  hit=0; for p in / /search/ /posts/my-cryptography-learning-journey/ /posts/learn-docker-the-right-way/; do body $p | grep -q "$h" && hit=1; done
  [ $hit = 0 ] && ok "no $h in the pages" || bad "$h is still in a page"; done
PDF=$(body /resume/ | grep -o '/files/[^"]*\.pdf' | head -1)
if [ -z "$PDF" ]; then wr "no résumé PDF is linked (fine if you launch without it)"; elif [ "$PDF" = /files/Harshdeep_Singh_Resume.pdf ] && [ "$(code $PDF)" = 200 ]; then ok "résumé PDF opens"; else bad "résumé links $PDF ($(code $PDF))"; fi

echo "== Headers (only checks that they are there)"
for h in strict-transport-security x-content-type-options content-security-policy referrer-policy; do
  if echo "$HH" | grep -qi "^$h:"; then ok "$h present"; else wr "$h missing"; fi; done
CSS=$(body / | grep -o '/css/styles\.[0-9a-f]*\.css' | head -1)
if [ -n "$CSS" ]; then
  if hdr "$CSS" | grep -i '^cache-control' | grep -q immutable; then ok "fingerprinted CSS is immutable"; else wr "fingerprinted CSS: $(hdr "$CSS" | grep -i '^cache-control')"; fi
fi

echo "== Redirect hygiene"
c=$(curl -s -o /dev/null -m 20 -w '%{http_code} %{redirect_url}' "http://${BASE#https://}/")
if echo "$c" | grep -q '^301 https://'; then ok "http -> https 301"; else wr "http gives: $c"; fi
if [ "$MODE" = prod ]; then
  c=$(curl -s -o /dev/null -m 15 -w '%{http_code}' https://www.harshdeepsingh.in/)
  if [ "$c" = 301 ]; then ok "www redirects"; else wr "www gives $c (000 = does not resolve)"; fi
fi
echo "-- $pass pass, $fail fail, $warn warn"; [ "$fail" = 0 ]
