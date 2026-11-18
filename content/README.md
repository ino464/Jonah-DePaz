# Portfolio content

The text and project details for the website live in this folder so routine updates do not require editing components or layout code.

## Update the home page

Edit `home.md` to change the introduction, contact details, or the project cards shown on the home page.

## Add or update a project

Each file in `projects/` is one project. Its information at the top is the project metadata; the text below it is the longer description.

To add a project, copy an existing project file, give it a descriptive filename, and update its title, year, links, technologies, and description. Projects will be ordered newest-first by `year`. Set `featured: true` to show a project on the home page.

## Add a project image or links

Put project images in `public/projects/`, then add their path to the project file. For example:

```yaml
image: /projects/pathfinders.png
imageAlt: A visual brainstorming canvas in Pathfinders
links:
  demo: https://example.com
  repository: https://github.com/your-account/your-project
  article: https://example.com/write-up
```

All of these fields are optional. A project automatically receives its own page at `/projects/<filename>`. For example, `projects/pathfinders.md` becomes `/projects/pathfinders`.

Use `featuredOrder` only for featured projects. Lower numbers appear first.
