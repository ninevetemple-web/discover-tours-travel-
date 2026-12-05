# Discover Tours & Travel

Source repository for the Discover Tours & Travel website, operated as part of Discover 7 Power.

## Live website
https://discover-tours-travel.vercel.app/

## Hosting connection
- Vercel project: `discover-tours-travel-source`
- GitHub repository: `ninevetemple-web/discover-tours-travel-`
- Production branch: `main`
- Automatic deployment: linked; no deployment has been triggered yet.

## Important deployment rule
The existing live website must remain unchanged during source recovery and integration work. Changes must be reviewed in a preview deployment first. Production deployment is reserved for the owner's explicit live-review approval.

## Project integration direction
Keep the travel website as its own application and source repository. Integrate the Discover 7 Power company profile and portfolio as a section within the travel website without replacing its existing navigation, booking flow, customer-facing pages, or existing live URL.

## Source recovery status
The current Vercel deployment snapshot was identified as containing `src/index.html`. This repository is connected to Vercel, but the complete source snapshot and any backend/server configuration still need to be recovered and checked before the app can be safely built from this repository. Do not treat this documentation-only commit as the complete website source.

## Security and configuration
- Never commit Supabase service-role keys, payment secrets, private customer data, or production credentials.
- Use Vercel environment variables for private configuration.
- Keep registration documents and confidential business records out of public website assets.
- Verify booking, payment, receipt, reviews, media upload, and Zeddy assistant flows in preview before any production release.
