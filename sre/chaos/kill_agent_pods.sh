#!/usr/bin/env bash
# Simple chaos script: kill one agent pod (requires kubectl context with cluster access)
set -eo pipefail
NAMESPACE=${1:-agent}
POD=$(kubectl get pods -n ${NAMESPACE} -l app=agent -o jsonpath='{.items[0].metadata.name}')
if [ -z "$POD" ]; then
  echo "No agent pod found in namespace ${NAMESPACE}"
  exit 1
fi
kubectl delete pod -n ${NAMESPACE} $POD
echo "Deleted pod $POD in namespace ${NAMESPACE}"
