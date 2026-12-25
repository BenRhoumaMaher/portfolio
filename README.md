# Portfolio v2

Static site: open `index.html`, or upload the whole folder to any static host. No build step.

Set `about.available` to `true` in `js/data.js` to show the "available for opportunities" badge.

- `js/data.js` all the content (EN and FR). Add a project or a job here.
- `js/portrait.js` the points of the particle portrait, generated from `profile.png`.
- `js/particles.js` the portrait animation, its logo lens and the logo shapes.
- `js/logos.js` the logos shown in the portrait (Simple Icons paths). Add or remove one here.
- `js/app.js` rendering, project rail, gallery, filters.
- `js/glitch.js` the glitch transition of the gallery.
- `js/experience.js` the experience duration line and the git graph, from `from`, `to` and `type` in the data.
- `js/study.js` the case study dialog and the request journey (`study` of each project).
- `js/story.js` the "journey" scroll story (one stop per job, internship and diploma) and the chapter rail. Chapter names are `ui.chapters` in the data; a job's `project` links its stop to that project's case study.
- `js/palette.js` the Ctrl+K command palette.
- `js/github.js` the latest repositories, read from the GitHub API in the visitor's browser.
- `css/style.css` the design.
