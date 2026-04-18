output "static_web_app_url" {
  description = "Your portfolio URL"
  value       = "https://${azurerm_static_web_app.main.default_host_name}"
}

output "deployment_token" {
  description = "Add this as AZURE_STATIC_WEB_APPS_API_TOKEN in GitHub repository secrets"
  value       = azurerm_static_web_app.main.api_key
  sensitive   = true
}

output "storage_connection_string" {
  description = "Storage account connection string (already wired into app_settings)"
  value       = azurerm_storage_account.main.primary_connection_string
  sensitive   = true
}
