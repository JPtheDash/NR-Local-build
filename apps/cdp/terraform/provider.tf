terraform {
  required_version = ">= 1.10.0"

  required_providers {
    rudderstack = {
      source  = "rudderlabs/rudderstack"
      version = "~> 4.5"
    }
  }

  # Remote state in S3 (created by aws-infrastructure/bootstrap). Holds plaintext
  # secrets, so the bucket is private + encrypted + versioned. Locking uses the
  # S3-native lockfile (no DynamoDB). Workspaces: prod -> "default" (this key),
  # dev -> "env:/dev/<key>".
  backend "s3" {
    bucket       = "nri-terraform-state-495599779092"
    key          = "cdp-config/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

provider "rudderstack" {
  # Authentication is read from the RUDDERSTACK_ACCESS_TOKEN environment variable.
  # Create a personal access token in the RudderStack dashboard:
  #   Settings -> Personal access tokens
  # then export it before running terraform:
  #   export RUDDERSTACK_ACCESS_TOKEN=<your-token>
  #
  # Control-plane API URL. Defaults to https://api.rudderstack.com/v2 .
  # This workspace is in the US region, so the default is correct.
}
