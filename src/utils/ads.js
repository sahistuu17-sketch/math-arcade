// Rewarded-ad placeholder.
// Replace the body of showRewardedAd() with a real ad SDK call (for example
// Google AdSense for Games / AdMob in a wrapped app). It must resolve to `true`
// only when the player watched the whole ad. The rest of the app does not change.
export function showRewardedAd() {
  return new Promise((resolve) => {
    setTimeout(() => resolve(true), 3000) // demo: pretend the ad lasts 3 seconds
  })
}
