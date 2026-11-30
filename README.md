# jillur-rahman-jihad.github.io

Personal site of Jillur Rahman Jihad. Plain HTML, CSS and JavaScript: no build step, no dependencies.

## Deploy on GitHub Pages

1. On GitHub, create a new **public** repository named exactly `jillur-rahman-jihad.github.io`.
2. Upload every file in this folder to it (drag them onto "Add file → Upload files"), including the hidden `.nojekyll` file. Or from a terminal:

   ```bash
   cd portfolio
   git init
   git add .
   git commit -m "First version of my site"
   git branch -M main
   git remote add origin https://github.com/jillur-rahman-jihad/jillur-rahman-jihad.github.io.git
   git push -u origin main
   ```

3. In the repository, open **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. After a minute or two the site is live at **https://jillur-rahman-jihad.github.io**.

If you'd rather use a different repository name (say `portfolio`), the same steps work and the address becomes `https://jillur-rahman-jihad.github.io/portfolio/`.

## Editing

- Text lives in `index.html`. Each section is marked with an `id` (`research`, `work`, `projects`, `education`, `skills`, `contact`).
- The petri dish in the hero is drawn by `script.js`. To add or rename a project disc, edit the `discs` list at the top of that file and add a matching `<li id="...">` in the Projects list in `index.html`. The `href` of a disc must match the `id` of its project row.
- Colours and type sizes are variables at the top of `styles.css`.
- To offer your CV for download, put a file named `cv.pdf` in this folder and add `<a href="cv.pdf">CV (PDF)</a>` next to the Email and GitHub links in the hero.

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.
