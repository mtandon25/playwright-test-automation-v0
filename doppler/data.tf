data "aws_secretsmanager_secret_version" "service_account_token" {
  secret_id = var.doppler_tf_provider_token
}