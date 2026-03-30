provider "doppler" {
  doppler_token = jsondecode(data.aws_secretsmanager_secret_version.service_account_token.secret_string)["DOPPLER_TOKEN"]
}

provider "aws" {
  region  = var.aws_region
  profile = var.aws_profile
}