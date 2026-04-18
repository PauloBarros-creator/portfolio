variable "resource_group_name" {
  type    = string
  default = "rg-portfolio"
}

variable "location" {
  type    = string
  default = "East US 2"
  # Static Web Apps only available in: Central US, East US 2, East Asia, West Europe, West US 2
}

variable "storage_account_name" {
  type        = string
  description = "Globally unique, 3-24 chars, lowercase letters and numbers only."
}

variable "static_web_app_name" {
  type    = string
  default = "portfolio"
}

variable "admin_key" {
  type        = string
  description = "Secret key required to create/delete short URLs via the admin panel."
  sensitive   = true
}
