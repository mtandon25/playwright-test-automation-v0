doppler_tf_provider_token = "doppler/service_account"

################################################################################
# Doppler project
################################################################################

doppler_projects = [
  {
    create      = false
    name        = "test-automation"
    description = "Project for QA team"

    environments = [

      ############################################################################
      # QE ENVIRONMENT (PARENT)
      ############################################################################
      {
        create_environment = false
        name               = "QE"
        slug               = "qe"

        # Configs for qe_01 and qe_02 (branches)
        configs = [{
          name = "branch"

          branch = [
            {
              name = "qe_01"
              token = [{
                name                  = "test-automation-qe_01_token"
                value                 = "read"
                add_to_secretsmanager = true
                add_to_jenkins        = true
              }]
            },
            {
              name = "qe_02"
              token = [{
                name                  = "test-automation-qe_02_token"
                value                 = "read"
                add_to_secretsmanager = true
                add_to_jenkins        = true
              }]
            }
          ]
        }]
      },

      ############################################################################
      # STAGING ENVIRONMENT
      ############################################################################
      {
        create_environment = false
        name               = "STG"
        slug               = "stg"
        token = [{
          name                  = "test-automation-stg_token"
          value                 = "read"
          add_to_secretsmanager = true
          add_to_jenkins        = true
        }]
      },

      ############################################################################
      # PROD ENVIRONMENT
      ############################################################################
      {
        create_environment = false
        name               = "PROD"
        slug               = "prd"
        token = [{
          name                  = "test-automation-prod_token"
          value                 = "read"
          add_to_secretsmanager = true
          add_to_jenkins        = true
        }]
      }

    ]
  }
]
