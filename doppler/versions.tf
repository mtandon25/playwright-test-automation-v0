terraform {
  required_providers {
    aws = {
      source  = "HashiCorp/aws"
      version = "~> 5.100"
    }
    doppler = {
      source  = "DopplerHQ/doppler"
      version = ">= 1.11.0"
    }
  }
  required_version = "~> v1.12.0"
}