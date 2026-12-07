# Faculty Curriculum Management System

A static personal course-resource portal for a VJCET faculty member. Built with HTML5, CSS3, vanilla JavaScript and local JSON files. No build step, no installs, no external services.

## 1. Run it locally
Browsers block JSON loading from `file://`, so serve the folder over HTTP.
- **VS Code:** install the Live Server extension, right-click `index.html`, choose *Open with Live Server*.
- **Python:** run `python -m http.server 8000` in this folder, then open http://localhost:8000.

## 2. Folder structure
```
index.html  subjects.html  subject.html  archive.html  profile.html
css/style.css        js/config.js (your details)   js/app.js (logic, do not edit)
assets/faculty-photo.jpg   assets/college-logo.png
materials/academic-index.json
materials/<year>/<branch>/<semester>/<subject-folder>/
    subject.json  materials.json  syllabus/  modules/module-01..N/
    assignments/  lab-materials/  sample-programs/
    question-papers/internal-examinations/  question-papers/previous-university-papers/
    references/  additional-resources/
```

## 3. Personalise
Edit `js/config.js`. Fill in `biography`, `expertise`, `researchInterests`, `publications`, `achievements`, `links`, `websiteTitle`, `welcomeMessage` and `theme`. Anything left empty is hidden.
`currentAcademicYear` decides which years count as "archived" (any earlier year). It is set to 2026-2027 because that is the year of your Subject 1; confirm it. Update it when a new year starts.

## 4. Replace photo and logo
Replace `assets/faculty-photo.jpg` and `assets/college-logo.png` with your own files (same names), or change the paths in `config.js`. The current files are plain placeholders; use the authentic VJCET logo.

## 5. Add a subject (also covers a new year, branch or semester)
Years, branches and semesters are just folders plus entries in the index, so all four tasks are the same steps.
1. Create the folder, e.g. `materials/2026-2027/CSE/S5/computer-networks/` (lowercase, hyphens, no spaces). A new year, branch or semester is simply a new parent folder name.
2. Copy `subject.json` and `materials.json` from an existing subject and edit them.
3. Create the module folders `modules/module-01`, `module-02`, ... and the category folders.
4. Register it in `materials/academic-index.json`. Every `id` must be unique:
```json
{ "id": "2026-2027-cse-s5-cn", "academicYear": "2026-2027", "branch": "CSE", "semester": "S5",
  "subjectName": "Computer Networks", "subjectCode": "XYZ", "path": "materials/2026-2027/CSE/S5/computer-networks/" }
```
Filters on the Subjects and Archive pages are built from this file automatically. Keep commas correct between entries.

## 6. subject.json
Fields: `subjectName`, `subjectCode`, `academicYear`, `branch`, `semester`, `scheme`, `description`, `modules`. Each module is `{ "id": "module-01", "name": "..." }`. Leave `scheme` or `description` empty to hide them. If you do not know module names, use "Module 1", "Module 2".
**Add a module:** create `modules/module-06/`, add `{ "id": "module-06", "name": "..." }` to `modules`.

## 7. Add materials
1. Put the file in the right folder, e.g. `modules/module-02/syntax-notes.pdf`.
2. Add an entry to that subject's `materials.json`. The `file` path is relative to the subject folder:
```json
{ "title": "Module 2 Notes", "category": "modules", "module": "module-02", "type": "Lecture Notes",
  "file": "modules/module-02/syntax-notes.pdf", "description": "Parsing techniques." }
```
Items with a `module` appear under that module. Others are grouped by `category` (e.g. `syllabus`, `assignments`, `lab-materials`, `sample-programs`, `question-papers`, `references`, `additional-resources`). New category names work without any code change.
3. Refresh the page.

Supported: PDF, DOC/DOCX, PPT/PPTX, TXT, MD, JPG/PNG/WebP, PY, C, C++, Java, JS, SQL, CSV, XLS/XLSX, ZIP. Preview works for PDF, images, text, Markdown (shown as plain text) and code. Code is displayed, never run.

## 8. Remove or rename
Delete or rename the file, then remove or edit its entry in `materials.json`. Always update both.

## 9. Troubleshooting
- **"Loading…" or an error message:** you opened the file directly; use a local server.
- **Subject missing:** check its entry in `academic-index.json` (commas, unique `id`, `path` starting with `materials/` and ending with `/`).
- **Material missing or link broken:** `file` path does not match the real file name, including capitals.
- **Changes not visible:** hard refresh (Ctrl+Shift+R).
- **A JSON error:** paste the file into a JSON validator.

## 10. Privacy
Publish only material you may share. No student data, confidential answer keys or credentials. The demo files in Compiler Design are labelled demonstration material; delete them when you add your own.
