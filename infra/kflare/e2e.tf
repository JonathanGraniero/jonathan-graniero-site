# kflare's live e2e suite (the Live E2E workflow in JonathanGraniero/kflare)
# runs against this zone with the token below, stored by hand in that repo's
# CF_API_TOKEN secret. It was made in the dashboard and imported here.

import {
  to = cloudflare_account_token.ci_e2e
  id = "${local.account_id}/093cc85186fac9db7a4bc834f1f3946a"
}

resource "cloudflare_account_token" "ci_e2e" {
  account_id = local.account_id
  name       = "kflare-ci-e2e"
  expires_on = "2027-10-01T00:00:00Z"
  policies = [
    {
      effect = "allow"
      permission_groups = [
        { id = "09b2857d1c31407795e75e3fed8617a1" }, # D1 Write
        { id = "2edbf20661fd4661b0fe10e9e12f485c" }, # Account Rule Lists Write
        { id = "bf7481a1826f439697cb59a20b22293e" }, # Workers R2 Storage Write
        { id = "c07321b023e944ff818fec44d8203567" }, # Cloudflare Tunnel Write
        { id = "c1fde68c7bcc44588cbb6ddbc16d6480" }, # Account Settings Read
        { id = "e086da7e2179491d91ee5f35b3ca210a" }, # Workers Scripts Write
        { id = "f7f0eda5697f475c90846e879bab8666" }, # Workers KV Storage Write
      ]
      resources = jsonencode({ "com.cloudflare.api.account.${local.account_id}" = "*" })
    },
    {
      effect = "allow"
      permission_groups = [
        { id = "06f0526e6e464647bd61b63c54935235" }, # Config Settings Write
        { id = "0ac90a90249747bca6b047d97f0803e9" }, # Zone Transform Rules Write
        { id = "0fd9d56bc2da43ad8ea22d610dd8cab1" }, # Managed headers Write
        { id = "28f4b596e7d643029c524985477ae49a" }, # Workers Routes Write
        { id = "3030687196b94b638145a3953da2b699" }, # Zone Settings Write
        { id = "4755a26eedb94da69e1066d98aa820be" }, # DNS Write
        { id = "74e1036f577a48528b78d2413b40538d" }, # Dynamic URL Redirects Write
        { id = "9ff81cbbe65c400b97d92c3c1033cab6" }, # Cache Settings Write
        { id = "a4308c6855c84eb2873e01b6cc85cbb3" }, # Origin Write
        { id = "c03055bc037c4ea9afb9a9f104b7b721" }, # SSL and Certificates Write (CustomHostname)
        { id = "c8fed203ed3043cba015a93ad1616f1f" }, # Zone Read
        { id = "fb6778dc191143babbfaa57993f1d275" }, # Zone WAF Write
      ]
      resources = jsonencode({ "com.cloudflare.api.account.zone.${local.zone_id}" = "*" })
    },
  ]
}

# Cloudflare for SaaS, for kflare's CustomHostname spec (enabled in the
# dashboard: it needs a payment method; 100 hostnames are free). The suite
# never touches the fallback origin. Its hostnames are never validated, so no
# traffic reaches this originless record.
resource "cloudflare_dns_record" "saas_fallback" {
  zone_id = local.zone_id
  name    = "saas-fallback.${var.domain}"
  type    = "AAAA"
  content = "100::"
  proxied = true
  ttl     = 1
}

resource "cloudflare_custom_hostname_fallback_origin" "kflare" {
  zone_id = local.zone_id
  origin  = cloudflare_dns_record.saas_fallback.name
}
