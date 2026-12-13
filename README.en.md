# Own Your World

[中文](README.md) · [Download the project](https://github.com/leoxin99/own-your-world/archive/refs/heads/main.zip) · [Visual styles](docs/styles.jpg) · [MIT](LICENSE)

Build a personal site for an application, a job search or a creative practice. Pick a visual direction, collect your work and turn milestones into places visitors can explore. The studio and your finished website each run from a single HTML file.

![Xia Lin's bilingual portfolio, with her work, journey, skills and introduction mapped to objects in a seaside studio.](docs/preview.jpg)

<details>
<summary>Watch a 12-second silent tour</summary>

![An accelerated capture of the studio, the orbital journal and the tape deck.](docs/tour.webp)

</details>

## Start with one message

> Use https://github.com/leoxin99/own-your-world and its START_HERE.md to make my portfolio. Ask up to three questions together, use only information I approve for public display and show me an offline preview before publishing anything.

If your assistant cannot open GitHub, attach the project ZIP. With a chat-only assistant, use the prompt inside the studio. The prompt includes your style preferences and an empty content structure. Review what you share with any AI service.

## One profile, four ways to explore

| [Studio](docs/inside.jpg) | [Orbit](docs/orbit.jpg) |
| --- | --- |
| ![Looking out from inside the room.](docs/inside.jpg) | ![A planet with a timeline of milestones.](docs/orbit.jpg) |
| Visit the desk for projects, the wall for milestones, the shelf for skills and the cat for a personal introduction. Append `#inside` to a Studio URL to enter the room directly. | Pick a year to change the planet, read a turning point and open work from that year. |
| **[Tape](docs/tape.jpg)** | **[Islands](docs/island.jpg)** |
| ![Portable cassette player with project tracks.](docs/tape.jpg) | ![A lighthouse island with a balloon.](docs/island.jpg) |
| Browse projects as tracks. Press play to hear a locally synthesized loop. Music starts only on request. | Visit a model town, camp, garden, observatory or lighthouse. Expand the model to play the journey. |

[Phone layouts](docs/phone.jpg) · [Night view](docs/night.jpg) · [Personalized wall and lamp](docs/custom.jpg) · [Design notes and references in Chinese](docs/WORLDS.md)

## Make it yourself

1. Download and unzip the project. Open the top-level `index.html` in a desktop browser. Choose **EN** in the header, then **Make yours**.
2. Choose a style and cover. In **Content**, start with your public name. Add work and milestones if you like. For AI assistance choose **Chat only → Copy prompt**, answer the questions in your preferred assistant and paste its response into the studio.
3. Return to **Style → Compare 4** to see the same draft in all four layouts. Choose **Use** to keep the cover or **Cancel** to return unchanged. **Preview** shows the individual site. Under **Export**, save your website and a separate project file. **The studio keeps edits in memory. Save your project before you close or refresh the page.**

| File | Purpose |
| --- | --- |
| Exported `index.html` | Open your website or upload just this file to a static host |
| `my-site.zip` | Upload to hosts that accept a ZIP. It contains only your published HTML |
| `my-world.json` | Keep this private. Reopen the original studio and import it for future updates |

Xia Lin and all sample work are fictional. Your draft starts blank. Optional contact links become public when you publish. The site asks search engines to skip it by default. Anyone with its public address can still see it.

To pass the tool on to a friend, go to the bottom of **Style** and choose **Download original studio**. The resulting `Own-Your-World.html` includes the fictional example and editor, with your edits left out.

## Explore

- Drag a scene, use arrow keys or press Home to reset. Still images keep the experience usable without WebGL 2. Each site also includes direct access to your writing and CV.
- Upload an image for a project. The first project with an uploaded cover gets wall space in the studio. Select the picture to open that project. Choosing an accent also tints parts of the live 3D models. Stills use the original colours.
- Try [ten visual directions](docs/styles.jpg), a photo cover or a text-first introduction. Use original cover art or your own images. Add your role and a specific decision to each project. Your CV can be printed or saved as a PDF.
- Set Chinese, English or both. Missing translations fall back to the other language. Add `?lang=en` to a bilingual website URL to show English first.

## Share when ready

Static hosting handles animation and interactive 3D. A backend becomes useful for accounts, form submissions, shared data or protecting secrets. For a public review, upload a folder containing only the exported HTML to [Netlify Drop](https://app.netlify.com/drop). For a longer-lived address, [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) accepts the site ZIP. A custom domain is optional.

For mainland China, check local domain and filing requirements before paying for resources. Standard Cloudflare services do not guarantee mainland connectivity. Test from your readers’ networks. See the detailed guides in Chinese on [hosting, domains and mainland filing](docs/DEPLOY.md), [privacy](docs/PRIVACY.md) and [development](docs/DEVELOPMENT.md).

## Local build

With Node.js 20+ and a saved profile, run the following from the repository root. A normal build has no package installation step.

```sh
node scripts/build.mjs my-world.json
node scripts/serve.mjs --site
```

Open [127.0.0.1:3000](http://127.0.0.1:3000/). The personal site is `dist/index.html`. Keep the project file, source folder and studio out of your public hosting directory.

Original code, illustrations, models and synthesized music are released under the [MIT license](LICENSE). See [third-party notices](vendor/NOTICE.txt) for Three.js and fonts. You choose the terms for your own content.
