# Security

Only the latest release gets security fixes.

**To report a problem**, use the [private report form](https://github.com/Necrosiak/bc250-toolkit-decky/security/advisories/new). Only the maintainer can read it until a fix is out.

What the Toolkit does to protect you:

- Updates only come from this repository's releases, and are checked against their published SHA-256.
- A BIOS backup is only restored if it has exactly the size and attributes of the current settings.
- Launch options can run commands. "Auto-apply" only uses those shipped with the plugin or already applied by you.
- Releases have a build attestation: `gh attestation verify BC250-Toolkit.zip --repo Necrosiak/bc250-toolkit-decky`.
