# Discover 7 Power integration plan

## Objective
Integrate the existing Discover 7 Power company portfolio into the existing Discover Tours & Travel website as an additional company section, without changing either project's existing structure or functionality.

## Non-negotiable safeguards
1. Keep Discover Tours & Travel as its own application and preserve its current live structure, navigation, booking journey, contact details, and working features.
2. Keep the Discover 7 Power portfolio repository and its current project/venture content unchanged. Integration is read-only: display/link to the approved portfolio content from the travel website; do not edit, remove, rename, reorder, or replace portfolio projects.
3. Do not publish confidential registration documents, private customer records, personal financial details, or credentials.
4. Do all code work on a separate review branch and use a preview deployment.
5. Do not promote changes to the live travel website until the owner has reviewed the preview and explicitly approved production release.

## Integration approach
- Add a Discover 7 Power company/about section and a navigation entry within the travel website, without replacing the existing travel brand or customer journey.
- Reuse or reference the existing Discover 7 Power portfolio content as-is; preserve all existing ventures and project descriptions.
- Keep the portfolio repository separate and unchanged.
- Keep Discover Tours & Travel as the primary travel booking experience.
- Preserve existing travel contact details and existing working pages and functions.
- Add only agreed missing travel features after the complete current source has been recovered and inspected.
- Keep internal company registration documents and confidential records offline/private.

## Pre-release checks
- Confirm the production travel URL remains unchanged during development.
- Compare preview against production on desktop and mobile.
- Verify the company section links/content without changing the portfolio source.
- Test existing booking, contact, gallery, reviews, media, and Zeddy assistant flows.
- Verify payment instructions do not expose private account-holder information.
- Verify owner-only dashboards and admin/media controls are access restricted.
- Check environment variables and ensure secrets are not committed.
- Obtain explicit owner approval before production deployment.
