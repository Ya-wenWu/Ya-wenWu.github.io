# Security Policy

## Scope
This repository contains a public static portfolio and browser-side assets. It is not intended to host server-side APIs, authentication services, or secret storage.

## Reporting
Please do not publish exploitable details in a public issue. Use the repository Security tab and choose **Report a vulnerability** for private disclosure. Include the affected URL or file, reproduction steps, impact, and suggested mitigation.

## Security expectations
- Never commit API keys, access tokens, passwords, private certificates, or credentials.
- Never place secrets in HTML, JavaScript, CSS, browser storage, or public build artifacts.
- Third-party browser dependencies and model assets must use reviewed, version-pinned sources or be maintained in this repository.
- Changes should pass CI security checks and browser tests before deployment.
