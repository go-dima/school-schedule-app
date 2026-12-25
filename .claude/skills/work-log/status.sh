#!/usr/bin/env bash
# Set an issue's Status on the "School Schedule" project board.
#
#   .claude/skills/work-log/status.sh <issue#> <backlog|ready|in-progress|in-review|done|rejected>
#
# Adds the issue to the board first if it is not there. Needs a gh token with
# the `project` scope (`gh auth refresh -s project`).
set -euo pipefail

REPO="go-dima/school-schedule-app"
PROJECT="PVT_kwHOAFyoVs4Bi_wy"
FIELD="PVTSSF_lAHOAFyoVs4Bi_wyzhh1wn8"

issue="${1:?issue number}"
case "${2:?status}" in
  backlog) option=f75ad846 ;;
  ready) option=08afe404 ;;
  in-progress) option=47fc9ee4 ;;
  in-review) option=4cc61d42 ;;
  done) option=98236657 ;;
  rejected) option=5de5fe56 ;;
  *) echo "unknown status: $2" >&2; exit 2 ;;
esac

item=$(gh api graphql -f query="query{repository(owner:\"${REPO%/*}\",name:\"${REPO#*/}\"){issue(number:$issue){projectItems(first:10){nodes{id project{id}}}}}}" \
  --jq ".data.repository.issue.projectItems.nodes[] | select(.project.id==\"$PROJECT\") | .id")

if [ -z "$item" ]; then
  node=$(gh api "repos/$REPO/issues/$issue" --jq .node_id)
  item=$(gh api graphql -f query="mutation{addProjectV2ItemById(input:{projectId:\"$PROJECT\",contentId:\"$node\"}){item{id}}}" \
    --jq .data.addProjectV2ItemById.item.id)
fi

gh api graphql -f query="mutation{updateProjectV2ItemFieldValue(input:{projectId:\"$PROJECT\",itemId:\"$item\",fieldId:\"$FIELD\",value:{singleSelectOptionId:\"$option\"}}){projectV2Item{id}}}" >/dev/null
echo "#$issue -> $2"
