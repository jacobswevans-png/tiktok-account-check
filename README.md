# TikTok Account Checker

A static, mobile-friendly TikTok public-profile lookup interface designed for GitHub Pages.

## Files
- `index.html` — page structure
- `assets/style.css` — responsive styling
- `assets/app.js` — username validation and public lookup attempt

## GitHub Pages
1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/(root)`, then save.
4. Wait for GitHub Pages to publish the site.

## Important limitations
TikTok does not provide a public endpoint that reliably confirms whether an account is banned or whether a particular viewer has been blocked. This site attempts to retrieve public profile details from TikTok's web endpoint, but browser cross-origin restrictions or TikTok access controls may prevent it. In that case it reports **Unable to verify**, rather than falsely claiming that the account is banned.

A profile successfully returned by TikTok is shown as **This account is not banned** because it is publicly reachable at lookup time. A missing profile is never treated as proof of a ban. The profile link is provided for manual checking.

This is an independent project and is not affiliated with, endorsed by, or sponsored by TikTok. TikTok may change or restrict its public web endpoints at any time.
