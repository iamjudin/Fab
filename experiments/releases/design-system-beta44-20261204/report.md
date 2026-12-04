# Fab beta.44 distribution — 2026-12-04

Fab 0.1.0-beta.44 is published as a GitHub prerelease and installed and enabled
in the main Codex profile. The tag resolves to `c7928ef63cea28779e29a86505bbed4e33a1d82e`.
The 107-file package fingerprint is `837ef2bab909f3a9`.

The release starts from public beta.43 and takes the approved Design System R27
scope. All payload files match the installed R27 candidate apart from the
manifest version. This includes the Figma skill, saved-file readback, populated
template slot assembly, transition labels and the 1 px single-column Stretch
guide gutter. It carries two shared guidance changes verified in the candidate.

All 205 regressions, package and scope checks, and branch and tag CI passed.
All three anonymously downloaded assets matched the published bytes. Clean and
main installs matched the tag and all 107 source files, with settings for the
other 20 plugins preserved.

Earlier candidate runs supply bounded saved-file and rendered evidence,
including 147 scoped checks in the reading-list transfer. R27's gutter change
has regression evidence; this release adds no visual or behavioral Figma run.
Full unattended authoring, visual clarity of focus in FillingError, and
interactive validation remain open. See [release notes](../../../docs/releases/0.1.0-beta.44.md).
GitHub reports a prerelease without server-enforced immutability.
Rollback is the published beta.43.

[Receipt](receipt.json) · [GitHub Release](https://github.com/iamjudin/Fab/releases/tag/v0.1.0-beta.44) ·
[Branch CI](https://github.com/iamjudin/Fab/actions/runs/47362487929) · [Tag CI](https://github.com/iamjudin/Fab/actions/runs/47362589191).
