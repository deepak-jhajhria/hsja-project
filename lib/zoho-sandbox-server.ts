import { asObject, providerId } from "@/lib/zoho-sandbox-policy";
const env = (key: string) => process.env[`HSJA_ZOHO_SANDBOX_${key}`]?.trim() || "";
export function sandboxConfig(organizationId: string) {
  if (env("ENABLED") !== "true" || env("WEB_ENABLED") !== "true" || env("ORGANIZATION_ID") !== organizationId) return null;
  const account = env("ACCOUNT_ID"), apiKey = env("API_KEY"), client = env("CLIENT_ID"), secret = env("CLIENT_SECRET"), refresh = env("REFRESH_TOKEN");
  if (!providerId(account) || !apiKey || !client || !secret || !refresh) return null;
  return { account, apiKey, client, secret, refresh };
}
export function webhookConfig() {
  const organizationId = env("ORGANIZATION_ID"), key = env("WEBHOOK_SIGNING_KEY");
  const config = sandboxConfig(organizationId);
  if (!config || !organizationId || !key || env("WEBHOOK_ENABLED") !== "true") return null;
  return { organizationId, account: config.account, key };
}
type Config = NonNullable<ReturnType<typeof sandboxConfig>>;
let cache: { identity: string; token: string; expires: number } | null = null;
let pending: { identity: string; promise: Promise<string> } | null = null;
async function token(config: Config) {
  const identity = `${config.account}:${config.client}:${config.refresh}:${config.secret}`;
  if (cache?.identity === identity && cache.expires > Date.now()) return cache.token;
  if (pending?.identity === identity) return pending.promise;
  const promise = (async () => {
    const response = await fetch("https://accounts.zoho.in/oauth/v2/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: config.client, client_secret: config.secret, refresh_token: config.refresh, grant_type: "refresh_token" }),
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000),
    });
    const data = asObject(await response.json());
    if (!response.ok || typeof data?.access_token !== "string" || !/^[A-Za-z0-9._-]+$/.test(data.access_token)) throw new Error("OAUTH");
    const seconds = Number(data.expires_in);
    if (!Number.isFinite(seconds) || seconds <= 60) throw new Error("OAUTH_EXPIRY");
    cache = { identity, token: data.access_token, expires: Date.now() + (Math.min(seconds, 3600) - 60) * 1000 };
    return cache.token;
  })();
  pending = { identity, promise };
  try { return await promise; } finally { if (pending?.promise === promise) pending = null; }
}
export async function sandboxRequest(config: Config, resource: "paymentsessions" | "payments", id?: string, body?: Record<string, unknown>) {
  if ((id !== undefined && !providerId(id)) || (body && (resource !== "paymentsessions" || id))) throw new Error("INVALID_REQUEST");
  const url = new URL(`/api/v1/${resource}${id ? `/${id}` : ""}`, "https://paymentssandbox.zoho.in");
  url.searchParams.set("account_id", config.account);
  const access = await token(config);
  const response = await fetch(url, { method: body ? "POST" : "GET", headers: { Authorization: `Zoho-oauthtoken ${access}`, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}), cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20000) });
  if (response.status === 401) cache = null; // Never automatically retry a creation request.
  const data = asObject(await response.json());
  if (!response.ok || data?.code !== 0) throw new Error("PROVIDER_REQUEST");
  const result = asObject(data[resource === "paymentsessions" ? "payments_session" : "payment"]);
  if (!result) throw new Error("PROVIDER_RESPONSE");
  return result;
}

// Only sandbox, full fixed INR 100 refund. No caller-controlled URL or arbitrary request body.
export async function sandboxRefundRequest(config:Config,action:"create"|"read",id:string,reference?:string){
 if(!providerId(id)|| (action==="create"&&(!reference||!/^HSJA-TEST-REFUND-[a-f0-9-]{36}$/i.test(reference))))throw new Error("INVALID_REFUND");
 const path=action==="create"?`/api/v1/payments/${id}/refunds`:`/api/v1/refunds/${id}`;
 const url=new URL(path,"https://paymentssandbox.zoho.in");url.searchParams.set("account_id",config.account);
 const access=await token(config);
 const response=await fetch(url,{method:action==="create"?"POST":"GET",headers:{Authorization:`Zoho-oauthtoken ${access}`,"Content-Type":"application/json"},...(action==="create"?{body:JSON.stringify({amount:100,reason:"requested_by_customer",type:"initiated_by_merchant",description:reference})}:{}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(20000)});
 if(response.status===401)cache=null;
 const data=asObject(await response.json());const refund=asObject(data?.refund);
 if(!response.ok||data?.code!==0||!refund)throw new Error("REFUND_REQUEST");return refund;
}
