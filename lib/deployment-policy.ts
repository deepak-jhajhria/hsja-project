/** Deployment checks are offline: never connect to a provider or return secret values. */
export type DeploymentEnv = Record<string, string | undefined>;
export type Finding = { code: string; level: 'error' | 'warning'; message: string };

export function httpsOrigin(value: string | undefined): string | null {
  if (!value || value !== value.trim()) return null;
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || u.pathname !== '/' || u.search || u.hash || u.port || !u.hostname.includes('.') || u.hostname.endsWith('.localhost') || /^(?:\d+\.){3}\d+$/.test(u.hostname)) return null;
    return u.origin;
  } catch { return null; }
}
export function indexingEnabled(env: DeploymentEnv): boolean {
  return env.HSJA_PUBLIC_INDEXING_ENABLED === 'true' && httpsOrigin(env.NEXT_PUBLIC_SITE_URL) === "https://hsjahisar.org.in";
}
export const privateRouteRoots = ['admin','student','teacher','staff','branch','api','auth','identity-check','career/resume','unauthorized','verify','application-status'] as const;
export const sideEffectFlags = ['HSJA_DIRECT_UPI_ENABLED','HSJA_ACCOUNT_INVITES_ENABLED','HSJA_MANUAL_EMAIL_ENABLED','HSJA_AUTOMATION_ENABLED','HSJA_AUTOMATION_EMAIL_ENABLED','HSJA_SCHEDULER_ENABLED','HSJA_ZOHO_SANDBOX_ENABLED','HSJA_ZOHO_SANDBOX_WEB_ENABLED','HSJA_ZOHO_SANDBOX_REFUNDS_ENABLED','HSJA_ZOHO_SANDBOX_WEBHOOK_ENABLED','HSJA_ONLINE_APPLICATIONS_ENABLED','HSJA_JOB_APPLICATIONS_ENABLED','HSJA_RESUME_UPLOADS_ENABLED','HSJA_VOLUNTEER_APPLICATIONS_ENABLED','HSJA_CERTIFICATES_ENABLED'] as const;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function deploymentFindings(env: DeploymentEnv, target: 'staging' | 'public'): Finding[] {
  const findings: Finding[] = [];
  const add = (code: string, message: string, level: Finding['level'] = 'error') => findings.push({code,level,message});
  const required = (key: string) => { if (!env[key]?.trim()) add(key, `${key} must be configured.`); };
  for (const key of ['DATABASE_URL','DIRECT_URL','NEON_AUTH_BASE_URL','NEON_AUTH_COOKIE_SECRET','NEXT_PUBLIC_SITE_URL','HSJA_PUBLIC_ORGANIZATION_ID']) required(key);
  for (const key of ['DATABASE_URL','DIRECT_URL']) {
    if (!env[key]) continue;
    try {
      const u = new URL(env[key]!);
      if (!['postgres:','postgresql:'].includes(u.protocol) || !u.hostname || !u.username || !u.password || u.pathname.length < 2 || u.searchParams.getAll('sslmode').length !== 1 || u.searchParams.get('sslmode') !== 'verify-full') add(`${key}_FORMAT`, `${key} needs PostgreSQL credentials and exactly one sslmode=verify-full.`);
      if (key === 'DIRECT_URL' && u.hostname.includes('-pooler')) add('DIRECT_URL_POOLER','DIRECT_URL should use the unpooled migration endpoint.');
    } catch { add(`${key}_FORMAT`, `${key} is not a valid PostgreSQL URL.`); }
  }
  if (env.NEON_AUTH_BASE_URL) {
    try { const u = new URL(env.NEON_AUTH_BASE_URL); if (u.protocol !== 'https:' || !u.hostname.includes('.') || u.username || u.password || u.search || u.hash) add('AUTH_URL','NEON_AUTH_BASE_URL must be a credential-free HTTPS service URL.'); }
    catch { add('AUTH_URL','NEON_AUTH_BASE_URL is invalid.'); }
  }
  if (env.NEON_AUTH_COOKIE_SECRET && env.NEON_AUTH_COOKIE_SECRET.length < 32) add('COOKIE_SECRET','NEON_AUTH_COOKIE_SECRET must be at least 32 characters.');
  if (env.NEXT_PUBLIC_SITE_URL && !httpsOrigin(env.NEXT_PUBLIC_SITE_URL)) add('SITE_ORIGIN','NEXT_PUBLIC_SITE_URL must be a canonical HTTPS origin, without a path, port, credentials or query.');
  if (env.HSJA_PUBLIC_ORGANIZATION_ID && !uuid.test(env.HSJA_PUBLIC_ORGANIZATION_ID)) add('ORG_ID','HSJA_PUBLIC_ORGANIZATION_ID must be a UUID.');
  for (const key of [...sideEffectFlags,'HSJA_PUBLIC_INDEXING_ENABLED','HSJA_RECRUITMENT_PUBLIC_APPROVED']) {
    if (env[key] !== undefined && !['true','false',''].includes(env[key]!)) add(`${key}_FORMAT`,`${key} must be true or false.`);
  }
  if (env.HSJA_JOB_APPLICATIONS_ENABLED === 'true') {
    required('HSJA_RECRUITMENT_DEDUP_SECRET');
    if (env.HSJA_RECRUITMENT_DEDUP_SECRET && env.HSJA_RECRUITMENT_DEDUP_SECRET.length < 32) add('RECRUITMENT_DEDUP_SECRET','HSJA_RECRUITMENT_DEDUP_SECRET must be at least 32 characters.');
  }
  if (target === 'staging' && env.HSJA_PUBLIC_INDEXING_ENABLED === 'true') add('STAGING_INDEXING','Keep public indexing disabled in staging.');
  if (target === 'public') {
    if (httpsOrigin(env.NEXT_PUBLIC_SITE_URL) && httpsOrigin(env.NEXT_PUBLIC_SITE_URL) !== 'https://hsjahisar.org.in') add('BRAND_ORIGIN','Public launch must use https://hsjahisar.org.in.');
    const recruitmentApproved = env.HSJA_JOB_APPLICATIONS_ENABLED === 'true' && env.HSJA_RECRUITMENT_PUBLIC_APPROVED === 'true';
    if (env.HSJA_JOB_APPLICATIONS_ENABLED === 'true' && !recruitmentApproved) add('RECRUITMENT_PUBLIC_APPROVAL','Set HSJA_RECRUITMENT_PUBLIC_APPROVED=true only after management approves the public recruitment notice, Aadhaar handling, privacy notice and operational readiness.');
    for (const key of sideEffectFlags) if (env[key] === 'true' && !(key === 'HSJA_JOB_APPLICATIONS_ENABLED' && recruitmentApproved)) add(`${key}_REVIEW`,`${key} must be disabled for the initial restricted public launch; enable only after separate approval and testing.`);
    if (!indexingEnabled(env)) add('INDEXING_OFF','Search indexing is disabled; this is valid for a restricted initial launch.','warning');
  } else {
    for (const key of sideEffectFlags) if (env[key] === 'true') add(`${key}_REVIEW`,`${key} is enabled; confirm isolated test data and provider configuration.`,`warning`);
  }
  const emailEnabled = ['HSJA_ACCOUNT_INVITES_ENABLED','HSJA_MANUAL_EMAIL_ENABLED','HSJA_AUTOMATION_EMAIL_ENABLED'].some(k=>env[k]==='true');
  if (emailEnabled) for (const key of ['RESEND_API_KEY','EMAIL_FROM']) required(key);
  if (env.RESEND_API_KEY || env.EMAIL_FROM || env.EMAIL_OTP_SECRET) {
    for (const key of ['RESEND_API_KEY','EMAIL_FROM','EMAIL_OTP_SECRET']) required(key);
    if (env.EMAIL_OTP_SECRET && env.EMAIL_OTP_SECRET.length < 32) add('OTP_SECRET','EMAIL_OTP_SECRET must be at least 32 characters.');
  } else add('EMAIL_OFF','Email-change and Resend workflows need separate configuration and testing.','warning');
  if (env.HSJA_SCHEDULER_ENABLED === 'true') {
    if (!uuid.test(env.HSJA_SCHEDULER_ORGANIZATION_ID ?? '')) add('SCHEDULER_ORG','Scheduler organisation UUID is required.');
    const s=env.HSJA_SCHEDULER_SECRET ?? '';
    if(s.length<32||s.length>512) add('SCHEDULER_SECRET','Scheduler secret must be 32–512 characters.');
  }
  if (env.HSJA_AUTOMATION_ENABLED === 'true') {
    if (!uuid.test(env.HSJA_AUTOMATION_ORGANIZATION_ID ?? '')) add('AUTOMATION_ORG','Automation organisation UUID is required.');
    if (env.HSJA_SCHEDULER_ENABLED === 'true' && env.HSJA_AUTOMATION_ORGANIZATION_ID !== env.HSJA_SCHEDULER_ORGANIZATION_ID) add('AUTOMATION_SCOPE','Automation and scheduler organisation IDs must match.');
  }
  if (env.HSJA_ZOHO_SANDBOX_WEB_ENABLED === 'true' || env.HSJA_ZOHO_SANDBOX_REFUNDS_ENABLED === 'true' || env.HSJA_ZOHO_SANDBOX_WEBHOOK_ENABLED === 'true') {
    if (env.HSJA_ZOHO_SANDBOX_ENABLED !== 'true' || env.HSJA_ZOHO_SANDBOX_WEB_ENABLED !== 'true') add('SANDBOX_GATE','Browser sandbox and master sandbox flags must both be enabled.');
    for (const suffix of ['ACCOUNT_ID','ORGANIZATION_ID','CLIENT_ID','CLIENT_SECRET','REFRESH_TOKEN','API_KEY']) required(`HSJA_ZOHO_SANDBOX_${suffix}`);
    if (env.HSJA_ZOHO_SANDBOX_WEBHOOK_ENABLED === 'true') required('HSJA_ZOHO_SANDBOX_WEBHOOK_SIGNING_KEY');
  }
  for (const key of Object.keys(env)) if (key.startsWith('NEXT_PUBLIC_') && /(?:SECRET|TOKEN|PASSWORD|DATABASE|API_KEY|PRIVATE_KEY|SIGNING_KEY)/i.test(key)) add('PUBLIC_SECRET_NAME','A NEXT_PUBLIC_ variable has a secret-like name; remove it from client configuration.');
  return findings;
}
