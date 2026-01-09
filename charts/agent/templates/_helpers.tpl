{{- define "agent.name" -}}{{- "agent" -}}{{- end }}
{{- define "agent.fullname" -}}{{- printf "%s-%s" .Release.Name "agent" -}}{{- end }}
