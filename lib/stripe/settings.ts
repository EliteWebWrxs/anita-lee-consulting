/** STRIPE_SUBSCRIPTION_GRACE_DAYS (0-60, default 7). [NEEDED: Anita's policy] */
export function subscriptionGraceDays(env: NodeJS.ProcessEnv = process.env): number {
  const value = Number(env.STRIPE_SUBSCRIPTION_GRACE_DAYS);
  return Number.isInteger(value) && value >= 0 && value <= 60 ? value : 7;
}

export function allowPromotionCodes(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.STRIPE_ALLOW_PROMOTION_CODES?.trim() === "true";
}
