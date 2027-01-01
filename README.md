# [BroadFire AI Lab](https://broadfire.onrender.com/)

BroadFire Lab is an independent research initiative founded by [Divyansh Goyal](https://divingdiv.github.io/). We draw on neuroscience to study how agents learn from experience. Can an agent learn a detour without forgetting a shortcut? What can it learn before it has a goal? How does feedback help a neural network correct a mistake?

[Try the interactive maze](https://broadfire.onrender.com/#experiments) · [Read the research proposals](https://broadfire.onrender.com/research/) · [Explore world models](https://broadfire.onrender.com/world-models/) · [About the lab](https://broadfire.onrender.com/about/)

## Running the site

Use `npm ci` and `npm run dev` for development. Use `npm run build` followed by `npm run preview` to check the static site in `dist` before publishing. The build checks that the published pages, canonical URLs, structured data and discovery links agree.

## Updating research

Edit `lab/studies.json` to update both the interactive maze and the readable research page. Each HTML entry contains its own title, description and content. Vite adds shared navigation and structured data using `lab/pages.ts`. When adding a page, register its path there and update the [sitemap](https://broadfire.onrender.com/sitemap.xml) and [guide for readers and agents](https://broadfire.onrender.com/llms.txt) in `public`.

The root verification text file in `public` supports IndexNow submissions. Keep it in place when deploying.

The [previous site documentation](docs/previous-site.md) describes the older React implementation.
