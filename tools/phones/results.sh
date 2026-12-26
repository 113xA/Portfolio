#!/bin/bash
# puts phones-out/ on a branch of its own, so that the results can be fetched with git
set -e
name="$1"; cd phones-out; git init -q; git checkout -q -b r; git add -A
git -c user.name=phones -c user.email=phones@localhost commit -qm "$name"
git push -qf "https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git" "r:refs/heads/phone-results/$name"
