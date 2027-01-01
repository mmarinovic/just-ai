# Security

## Report a vulnerability

Please do not open a public issue. Use [Report a vulnerability](https://github.com/mmarinovic/just-ai/security/advisories/new) in the Security tab, which is private.

Fixes are made to the latest version only.

## What counts

- An API key sent anywhere other than the provider or URL it was configured for.
- Data sent to the model that the documentation says is left out, such as request headers on an error.
- Anything in the package that runs text from a model as code.

## What does not

- Prompt injection that changes a function's answer. Arguments are part of a prompt, so this is expected. Never use an answer to decide who gets access to something.
- Wrong answers, including from `sha256`.
