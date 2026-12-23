/// A read-only Google Drive token without any stored key.
///
/// Vercel gives each production function an OIDC token. Google's Workload
/// Identity Federation trusts it (pool and provider set up in the club's
/// Google project) and lets it act as the photo-sync service account, which
/// has read access to the shared photo folder. This follows
/// https://vercel.com/docs/oidc/gcp with the pool's "allowed audiences", so no
/// custom audience is passed. It works only on Vercel, not on a laptop.

import { getVercelOidcToken } from "@vercel/oidc";
import { ExternalAccountClient } from "google-auth-library";
import { SyncAborted } from "./errors.ts";

const DRIVE_READONLY = "https://www.googleapis.com/auth/drive.readonly";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`Photo sync: ${name} is not set`);
    throw new SyncAborted("config-missing");
  }
  return value;
}

export function createGoogleTokenSource(): () => Promise<string> {
  const projectNumber = requireEnv("GCP_PROJECT_NUMBER");
  const poolId = requireEnv("GCP_WORKLOAD_IDENTITY_POOL_ID");
  const providerId = requireEnv("GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID");
  const serviceAccount = requireEnv("GCP_SERVICE_ACCOUNT_EMAIL");

  const client = ExternalAccountClient.fromJSON({
    type: "external_account",
    audience: `//iam.googleapis.com/projects/${projectNumber}/locations/global/workloadIdentityPools/${poolId}/providers/${providerId}`,
    subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
    token_url: "https://sts.googleapis.com/v1/token",
    service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${serviceAccount}:generateAccessToken`,
    subject_token_supplier: {
      // Read fresh each time: Vercel rotates it, and the client caches the
      // Google token it is exchanged for.
      getSubjectToken: () => getVercelOidcToken(),
    },
    scopes: [DRIVE_READONLY],
  });
  if (!client) throw new SyncAborted("config-missing");

  return async () => {
    const { token } = await client.getAccessToken();
    if (!token) throw new Error("Google returned no access token");
    return token;
  };
}
