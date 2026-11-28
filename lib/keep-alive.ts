// The keep-alive check. Once a day, Vercel's scheduled job calls
// /api/keep-alive with the header "Authorization: Bearer <CRON_SECRET>".
// Anyone else is turned away. With no secret set, nobody gets in, so the
// address can't be used until the secret is added in Vercel.
export function isScheduledCall(authorization: string | null, secret: string | undefined): boolean {
  if (!secret) return false;
  return authorization === `Bearer ${secret}`;
}
