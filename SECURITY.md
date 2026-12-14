# Security policy

## Reporting a vulnerability

Please report vulnerabilities privately, not in public issues: use **Report a vulnerability** under the repository's Security tab, or email r.fatideh@gmail.com. Include the steps to reproduce, the affected version and the impact you see.

We acknowledge a report within 3 business days and keep you informed until it is fixed.

## Fix timelines

We follow [Atlassian's Security Bug Fix Policy](https://developer.atlassian.com/platform/marketplace/security-bugfix-policy/) for Marketplace cloud apps:

| Severity | Fixed within |
| -------- | ------------ |
| Critical | 10 days      |
| High     | 4 weeks      |
| Medium   | 12 weeks     |
| Low      | 25 weeks     |

## Supported versions

Only the version currently deployed to production on the Atlassian Marketplace is supported. Forge updates installations to it automatically.

## How the app limits risk

- No Confluence API scopes, no storage and no outside traffic (see [PRIVACY.md](PRIVACY.md)).
- No page content or personal data in logs.
- Dependencies are checked with `npm audit` before every release; known critical or high findings block the release.
- The Forge runtime is kept on a supported Node.js version.

## Incident response

If a security incident affects customers, we:

1. Contain it: stop the faulty version from being deployed and roll back if needed.
2. Report it to Atlassian through the Developer and Marketplace support desk (ECOHELP), reached from [Atlassian developer support](https://developer.atlassian.com/support) within 24 hours of becoming aware of it.
3. Fix it within the timelines above and publish a new version.
4. Tell affected customers what happened, what data was involved and what they need to do, together with Atlassian.
5. Record what happened and what we changed to prevent it.
