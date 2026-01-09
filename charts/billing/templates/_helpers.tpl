{{- define "billing.name" -}}{{- "billing" -}}{{- end }}
{{- define "billing.fullname" -}}{{- printf "%s-%s" .Release.Name "billing" -}}{{- end }}
