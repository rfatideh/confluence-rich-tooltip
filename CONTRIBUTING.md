# Contributing

Thanks for helping. Issues and pull requests are welcome.

## Before you start

- For anything bigger than a small fix, open an issue first so we can agree on the approach.
- Report security problems privately, as described in [SECURITY.md](SECURITY.md).
- Be kind and constructive; see the [code of conduct](CODE_OF_CONDUCT.md).

## Setting up

You need Node.js 26 (`nvm use`), an Atlassian account and a free [Confluence Cloud developer site](https://go.atlassian.com/cloud-dev) to test on.

```sh
npm install
npm run forge -- login
npm run forge -- register     # your own copy: replaces the app id in manifest.yml
npm run forge -- deploy
npm run forge -- install --site <your-site>.atlassian.net --product confluence
```

Don't commit the app id that `register` writes into `manifest.yml`.

## Making a change

- Keep the app free of permission scopes, storage and outside traffic; that is what lets it run on Atlassian with nothing to declare. A change that needs one must be discussed first.
- Never log page content or personal data.
- Run `npm run check` (Biome: formatting and lint; `npm run fix` applies safe fixes) and `npm test`.
- Check `npm audit --omit=dev` reports no known vulnerabilities.
- Put new user-facing text in `locales/en-US.json`.
- Run `npm run forge -- lint`, and test on your developer site: in text, in a table cell and inside an expand, in view and edit mode, and a PDF export.
- Describe what you changed and how you tested it in the pull request, with a screenshot for anything visible.

## License

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).
