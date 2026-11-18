# Portfolio content

The text and project details for the website live in this folder so routine updates do not require editing components or layout code.

## Update the home page

Edit `home.md` to change the introduction, social links, or the project cards shown on the home page.

## Add or update a project

Each file in `projects/` is one project. Its information at the top is the project metadata; the text below it is the longer description.

To add a project, copy [the project template](templates/project-template.md) into `projects/`, give it a descriptive filename, and update its title, year, links, technologies, and description. Set `order` to control where the project appears on the Projects page: lower numbers appear first. Set `featured: true` to show a project on the home page.

## Add a project image or links

Put project images in `public/projects/`, then add their path to the project file. For example:

```yaml
order: 1
image: /projects/pathfinders.png
imageAlt: A visual brainstorming canvas in Pathfinders
images:
  - src: /projects/pathfinders.png
    alt: A visual brainstorming canvas in Pathfinders
  - src: /projects/pathfinders-mobile.png
    alt: The mobile view of Pathfinders
links:
  demo: https://example.com
  repository: https://github.com/your-account/your-project
  article: https://example.com/write-up
```

All of these fields are optional. Use `image` for one screenshot, or `images` for a carousel of screenshots. A project automatically receives its own page at `/projects/<filename>`. For example, `projects/pathfinders.md` becomes `/projects/pathfinders`.

Use `featuredOrder` only for featured projects. Lower numbers appear first.
