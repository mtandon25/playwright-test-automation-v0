output "project_name" {
  description = "The name of the Doppler project"
  value       = module.doppler_project.project_name
}

output "project_environments" {
  description = "The Doppler project environments"
  value       = module.doppler_project.project_environments
}

output "project_slug" {
  description = "The slug of the Doppler project"
  value       = module.doppler_project.project_slug
}