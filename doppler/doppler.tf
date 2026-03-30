module "doppler_project" {
  source = "git@github.com:Nofraud/devops-doppler-tf-mod.git?ref=3799e67" #v3.3.0

  # count = local.create ? 1 : 0
  doppler_projects = var.doppler_projects
}