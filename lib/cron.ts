/**
 * Vercel Cron sends this bearer token when CRON_SECRET is configured for the
 * project. Keeping the comparison isolated makes the route easy to test.
 */
export function isAuthorizedCronRequest(
  authorization: string | null,
  cronSecret = process.env.CRON_SECRET
): boolean {
  return Boolean(cronSecret) && authorization === `Bearer ${cronSecret}`;
}
