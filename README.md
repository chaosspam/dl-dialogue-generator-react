# dl-dialogue-generator-react

![screenshot](public/og-thumbnail.png)

A dialogue generator for making custom dialogue screens in the style of the game
_Dragalia Lost_.

Try it here: [https://dldialogue.xyz/](https://dldialogue.xyz/)

This is a rewrite of
[DLDialogueScreenGenerator](https://github.com/chaosspam/DLDialogueScreenGenerator)
using React.

## Developing

### Prerequisites

Install [Node.js](https://nodejs.org/en) (20.19+) on your system.

Then, run

```sh
git clone https://github.com/chaosspam/dl-dialogue-generator-react.git
cd dl-dialogue-generator-react
npm install
npm run start
```

This starts the app in development mode, open
[http://localhost:5173](http://localhost:5173) to view it in the browser.

To build the app for production to the `dist/` folder, run

```sh
npm run build
```

## Deploy

To deploy, run

```sh
# Use minor/major instead of patch as needed.
npm version patch && git push --follow-tags
```

This creates a version tag. Pushing the tag triggers the Deploy workflow, which
will lint, typecheck, build the app, and deploy it to GitHub Pages.

## Scripts

Other useful scripts

- `npm run format`: Formats all the source files.
- `npm run lint`: Lints all the source files.
- `npm run preview`: Serves the production build from `dist/` locally.

## Localization

Localization data is stored in one file per language in [src/i18n/](src/i18n/).
If something looks wrong, let me know with a report in issues. PRs are welcome
if you are able to contribute 🙏.

## Reporting Issues

If you think there's a bug when using the dialogue generator, please submit a
report by
[opening an issue here](https://github.com/chaosspam/dl-dialogue-generator-react/issues).

## Special Thanks

Huge thanks to these amazing people!

- [DLPortraits](https://github.com/sh0wer1ee/DLPortraits): The portrait picker
  fetches data from [sh0wer1ee](https://github.com/sh0wer1ee)'s absolutely
  amazing portrait viewer! 立繪部分的資料靠的是
  [sh0wer1ee](https://github.com/sh0wer1ee) 提供的資料，感恩大神，讚嘆大神
- [Dragalia Lost Wiki](https://dragalialost.wiki/w/Dragalia_Lost_Wiki): The
  background picker uses images provided by the wiki, support them
  [here](https://dragalialost.wiki/w/Dragalia_Lost_Wiki:Donate).

Made in memory of _Dragalia Lost_. Thanks to everyone who kept the game alive in
the wiki and in fan works.

## License

The source code is licensed under [MIT](LICENSE). Game assets are **not**
covered by this license.

_Dragalia Lost_ and all related characters and images are the property of
Cygames, Inc. and Nintendo Co., Ltd. This is an unofficial fan project and is
not affiliated with, sponsored by, or endorsed by Cygames or Nintendo.
