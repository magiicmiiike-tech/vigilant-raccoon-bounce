resource "aws_route53_record" "api_global" {
  zone_id = var.hosted_zone_id
  name    = "api.dukat-voice.com"
  type    = "A"

  set_identifier = "us-east-1-endpoint"
  latency_routing_policy {
    region = "us-east-1"
  }

  alias {
    name                   = var.nlb_dns_name
    zone_id                = var.nlb_zone_id
    evaluate_target_health = true
  }
}
