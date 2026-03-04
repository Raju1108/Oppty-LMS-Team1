# LearnWeb Tutorials (Static Website)

A -style tutorials website (layout + dropdown sidebar) for:
- HTML Tutorial
- CSS Tutorial
- JavaScript Tutorial

Includes:
- Lesson pages with **Concept**, **Diagram (SVG where needed)**, **Explanation**, **Syntax**, **Example + Output review**
- Built-in **Editor** (HTML/CSS/JS) with live output preview
- **Quizzes** per course
- **Projects** (HTML project, CSS project, JS project, Full website project)

## Run locally
Because this site loads JSON files with `fetch()`, open it using a local server:

### Option 1: VS Code Live Server
- Install "Live Server"
- Right click `index.html` → "Open with Live Server"

### Option 2: Python server
In this folder, run:
- Windows: `py -m http.server 5500`
- Mac/Linux: `python3 -m http.server 5500`

Then open:
- http://localhost:5500

## Edit content (Add every concept)
All tutorial content is in:
- `data/content.json`

Add new lessons inside `lessons[]` and add the lesson id to the correct `lessonGroups[].lessons` list.

Quizzes are in:
- `data/quizzes.json`

Projects are in:
- `data/projects.json`

## Color rule
Only two main theme colors are used:
- Blue: `--blue`
- Soft warm light: `--soft`

You can change them in `css/style.css`.
