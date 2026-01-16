resource "aws_globalaccelerator_accelerator" "voice_backbone" {
  name            = "dukat-voice-anycast"
  ip_address_type = "IPV4"
  enabled         = true
}

resource "aws_globalaccelerator_listener" "sip_webrtc" {
  accelerator_arn = aws_globalaccelerator_accelerator.voice_backbone.id
  client_affinity = "SOURCE_IP" # Essential for SIP session stickiness
  protocol        = "TCP"

  port_range {
    from_port = 443
    to_port   = 443
  }
}

resource "aws_globalaccelerator_endpoint_group" "us_east_1" {
  listener_arn = aws_globalaccelerator_listener.sip_webrtc.id
  endpoint_group_region = "us-east-1"

  endpoint_configuration {
    endpoint_id = var.nlb_us_east_1_arn
    weight      = 100
  }
}
