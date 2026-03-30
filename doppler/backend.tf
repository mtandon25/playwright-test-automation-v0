terraform {
  backend "s3" {
    profile = "test"
    # Replace this with your bucket name!
    bucket = "192474420356-test-terraform-states"
    key    = "test-automation/doppler/terraform.tfstate"
    region = "us-east-1"

    use_lockfile = true
    encrypt      = true
  }
}