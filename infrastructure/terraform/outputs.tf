output "vpc_id" {
  value = module.networking.vpc_id
}

output "eks_cluster_name" {
  value = module.kubernetes.cluster_name
}

output "eks_cluster_endpoint" {
  value = module.kubernetes.cluster_endpoint
}

output "qdrant_service_endpoint" {
  value = module.database.qdrant_endpoint
}

output "prometheus_endpoint" {
  value = module.monitoring.prometheus_url
}
