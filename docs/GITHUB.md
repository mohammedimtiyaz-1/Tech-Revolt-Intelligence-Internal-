# GitHub delivery controls

Configure the repository's `main` branch with these protection rules:

1. Require a pull request before merging and require one approval.
2. Require the `Lint, typecheck, test, and build` GitHub Actions check and the Vercel deployment check to pass.
3. Require the branch to be up to date before merging.
4. Disable direct pushes and force pushes to `main`.
5. Allow only repository administrators to bypass these rules when responding to an incident.

Use short-lived `feat/<purpose>` branches. A pull request receives a Vercel preview and isolated Neon database branch; merge only after the preview and required checks pass.
