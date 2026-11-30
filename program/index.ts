import * as pulumi from "@pulumi/pulumi";

const cfg = new pulumi.Config();
export const accountId = cfg.require("accountId");

// Perdido Peas lives on perdido-peas.parra.io, a subdomain of the parra.io zone
// owned by the parra repo's Pulumi program. Nothing zone-scoped is declared
// here, deliberately (same reasoning as founder-cards/program/index.ts):
//  - no ManagedZone (the zone would be in two stacks);
//  - no WafScannerBlock / ZoneSecurity / WebAnalytics: the parra.io
//    ZoneBaseline already covers every subdomain, and a second entrypoint
//    ruleset for the same phase would fight it;
//  - no DNS record: perdido-peas.parra.io is a Worker Custom Domain
//    (web/wrangler.jsonc), which owns its record and certificate.
// The Worker has no bindings, so there is nothing else to own yet. Add buckets,
// databases or an Access-gated storybook host here when the site needs them.
export const hostname = "perdido-peas.parra.io";
