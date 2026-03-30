variable "aws_region" {
  description = "The AWS region to deploy resources"
  type        = string
  default     = "us-east-1"
}

variable "aws_profile" {
  description = "The AWS profile to use"
  type        = string
  default     = "test"
}

variable "doppler_tf_provider_token" {
  description = "A service account token for the Doppler Terraform provider stored in AWS Secrets Manager"
  type        = string
  default     = null
}

################################################################################
# Doppler project
################################################################################

variable "doppler_projects" {
  description = "A list of Doppler projects to create"
  type = list(object({
    create      = bool
    name        = string
    description = optional(string)
    environments = optional(list(object({
      create_environment = bool
      name               = string
      slug               = optional(string)
      token = optional(list(object({
        name                  = string
        value                 = string
        add_to_secretsmanager = optional(bool, false)
        add_to_jenkins        = optional(bool, true)
      })), [])
      configs = optional(list(object({
        name = string
        branch = optional(list(object({
          name = string
          token = optional(list(object({
            name                  = string
            value                 = string
            add_to_secretsmanager = optional(bool, false)
            add_to_jenkins        = optional(bool, true)
          })), [])
        })), [])
        secrets = optional(list(object({
          name  = string
          value = string
        })), [])
      })), [])
    })), [])
  }))
  default = null
}