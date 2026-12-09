# Environment & Deployment Authority

`/etc/sdkwork.deployment.config.json` is the canonical deployment source authority from which public `.env.<deploymentProfile>.<environment>` files and browser runtime templates under `config/browser/` are derived.
Never commit secrets, tokens, private keys, or database credentials here.
