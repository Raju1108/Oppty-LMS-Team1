/* LearnWeb - tutorials style site (static) */
const state = {
  content: null,
  quizzes: null,
  projects: null
};

const qs = (sel, root=document) => root.querySelector(sel);
const qsa = (sel, root=document) => Array.from(root.querySelectorAll(sel));

function params(){
  const p = new URLSearchParams(location.search);
  return Object.fromEntries(p.entries());
}

function escapeHtml(s){
  return String(s)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

async function loadData(){
  const [content, quizzes, projects] = await Promise.all([
    fetch("data/content.json").then(r=>r.json()),
    fetch("data/quizzes.json").then(r=>r.json()),
    fetch("data/projects.json").then(r=>r.json())
  ]);
  state.content = content;
  state.quizzes = quizzes;
  state.projects = projects;
}

function renderTopbar(){
  const top = qs("#topbar");
  if(!top) return;
  const name = state.content?.site?.name || "Oppty";
  top.innerHTML = `
  <div class="topbar">
    <div class="container row">
      <a class="brand" href="index.html" aria-label="${escapeHtml(name)} Home">
        <img src="https://oppty.in/wp-content/uploads/2025/07/oppty.png" alt="${escapeHtml(name)} logo" style="height:34px;width:auto;border-radius:10px" />
      </a>

      <div class="search">
        <input id="globalSearch" type="search" placeholder="Search lessons (e.g., flexbox, forms, fetch)..." />
      </div>

      <div class="actions">
        <a class="btn" href="index.html">Home</a>
        <a class="btn" href="projects.html">Projects</a>
        <a class="btn" href="quiz.html">Quizzes</a>
      </div>
    </div>
  </div>`;
}

function buildSidebar(activeCourseId, activeLessonId){
  const holder = qs("#sidebar");
  if(!holder) return;

  const groups = state.content.lessonGroups.filter(g => !activeCourseId || g.courseId === activeCourseId);

  holder.innerHTML = `
    <div class="sidebar">
      <div class="side-head">
        <div>
          <div class="title">Tutorials</div>
          <div class="hint"></div>
        </div>
      </div>

      <div class="nav">
        ${groups.map(g => {
          const open = g.lessons.includes(activeLessonId);
          const courseName = state.content.courses.find(c=>c.id===g.courseId)?.name || g.courseId.toUpperCase();
          return `
            <div class="group ${open?'open':''}">
              <button class="group-btn" type="button" aria-expanded="${open?'true':'false'}">
                <span>${escapeHtml(courseName)} • ${escapeHtml(g.title)}</span>
                <span class="chev">›</span>
              </button>
              <div class="items">
                ${g.lessons.map(id=>{
                  const l = state.content.lessons.find(x=>x.id===id);
                  const title = l?.title || id;
                  const active = id === activeLessonId ? "active" : "";
                  return `<a class="${active}" href="lesson.html?course=${encodeURIComponent(g.courseId)}&id=${encodeURIComponent(id)}">${escapeHtml(title)}</a>`;
                }).join("")}
              </div>
            </div>`;
        }).join("")}
      </div>
    </div>
  `;

  // accordion
  qsa(".group-btn", holder).forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const group = btn.closest(".group");
      const isOpen = group.classList.toggle("open");
      btn.setAttribute("aria-expanded", isOpen ? "true":"false");
    });
  });
}

function wireGlobalSearch(){
  const input = qs("#globalSearch");
  if(!input) return;

  input.addEventListener("keydown", (e)=>{
    if(e.key === "Enter"){
      const q = input.value.trim();
      if(!q) return;
      location.href = `search.html?q=${encodeURIComponent(q)}`;
    }
  });
}

function setMain(html){
  const main = qs("#main");
  if(main) main.innerHTML = html;
}

function courseCards(){
  return state.content.courses.map(c => {
    const lessonCount = state.content.lessons.filter(l=>l.courseId===c.id).length;
    const groupCount = state.content.lessonGroups.filter(g=>g.courseId===c.id).length;
    return `
    <div class="card">
      <div class="meta">
        <span class="badge">${escapeHtml(c.id.toUpperCase())}</span>
        <span class="pill">${escapeHtml(c.level)}</span>
        <span class="pill">${lessonCount} lessons</span>
        <span class="pill">${groupCount} sections</span>
      </div>
      <h3>${escapeHtml(c.name)}</h3>
      <p>${escapeHtml(c.short)}</p>
      <div class="meta">
        <a class="btn primary" href="course.html?course=${encodeURIComponent(c.id)}"><strong>Open tutorial</strong></a>
        <a class="btn" href="quiz.html?course=${encodeURIComponent(c.id)}">Quiz</a>
      </div>
    </div>`;
  }).join("");
}

function renderHome(){
  buildSidebar(null, null);

  const tagline = state.content.site.tagline;

  // quick lesson links per course (first 10 lessons per course)
  const perCourse = state.content.courses.map(c=>{
    const lessons = state.content.lessonGroups
      .filter(g=>g.courseId===c.id)
      .flatMap(g=>g.lessons)
      .map(id=>state.content.lessons.find(x=>x.id===id))
      .filter(Boolean)
      .slice(0, 10);

    return { course:c, lessons };
  });

  const popularIds = ["html-headings","html-forms","css-flexbox","css-grid","js-dom-intro","js-fetch","js-async-await","css-box-model"];
  const popular = popularIds.map(id=>state.content.lessons.find(x=>x.id===id)).filter(Boolean);

  setMain(`
    <div class="hero">
      <h1>${escapeHtml(state.content.site.name)} Tutorials</h1>
      <p>${escapeHtml(tagline)}</p>
      <div class="meta" style="margin-top:10px">
        <a class="btn primary" href="course.html?course=html"><strong>Start HTML</strong></a>
        <a class="btn primary" href="course.html?course=css"><strong>Start CSS</strong></a>
        <a class="btn primary" href="course.html?course=js"><strong>Start JavaScript</strong></a>
      </div>
    </div>

    <div class="grid">
      ${courseCards()}
    </div>

    <div class="content">
      <div class="kv">
        <div class="row">
          <div>
            <h3>Popular lessons</h3>
            <p class="note">Pick a topic and practice using the built‑in editor.</p>
            <div class="meta">
              ${popular.map(l=>`
                <a class="btn" href="lesson.html?course=${encodeURIComponent(l.courseId)}&id=${encodeURIComponent(l.id)}">${escapeHtml(l.title)}</a>
              `).join("")}
            </div>
          </div>
          <div>
            <h3>Practice</h3>
            <p class="note">Take quizzes and build projects to become job‑ready.</p>
            <div class="meta">
              <a class="btn primary" href="quiz.html"><strong>Take a Quiz</strong></a>
              <a class="btn primary" href="projects.html"><strong>Build Projects</strong></a>
            </div>
          </div>
        </div>
      </div>

      <h2 style="margin-top:16px">Course topics</h2>
      <div class="kv">
        ${perCourse.map(x=>`
          <div style="margin-bottom:12px">
            <div class="meta" style="margin-bottom:6px">
              <span class="badge">${escapeHtml(x.course.id.toUpperCase())}</span>
              <a class="btn primary" href="course.html?course=${encodeURIComponent(x.course.id)}"><strong>${escapeHtml(x.course.name)}</strong></a>
            </div>
            <div class="meta">
              ${x.lessons.map(l=>`
                <a class="btn" href="lesson.html?course=${encodeURIComponent(l.courseId)}&id=${encodeURIComponent(l.id)}">${escapeHtml(l.title)}</a>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="footer">
      © ${new Date().getFullYear()} ${escapeHtml(" Developed by Oppty")} • HTML • CSS • JavaScript
    </div>
  `);
}

function renderCourse(){
  const { course } = params();
  const c = state.content.courses.find(x=>x.id===course) || state.content.courses[0];
  buildSidebar(c.id, null);

  const groups = state.content.lessonGroups.filter(g=>g.courseId===c.id);

  setMain(`
    <div class="hero">
      <h1>${escapeHtml(c.name)}</h1>
      <p>${escapeHtml(c.short)} • Choose a topic from the left dropdowns.</p>
    </div>
    <div class="content">
      ${groups.map(g=>{
        return `<h2>${escapeHtml(g.title)}</h2>
          <div class="kv">
            <div class="row">
              <div>
                <small>${escapeHtml(c.id.toUpperCase())} • Section</small>
                <p>${escapeHtml(g.title)} topics:</p>
              </div>
              <div>
                ${g.lessons.map(id=>{
                  const l = state.content.lessons.find(x=>x.id===id);
                  return `<div><a class="btn" href="lesson.html?course=${encodeURIComponent(c.id)}&id=${encodeURIComponent(id)}">${escapeHtml(l?.title||id)}</a></div>`;
                }).join("")}
              </div>
            </div>
          </div>`;
      }).join("")}
    </div>
    <div class="footer">© ${new Date().getFullYear()} Oppty</div>
  `);
}

function renderLesson(){
  const { course, id } = params();
  const l = state.content.lessons.find(x=>x.id===id) || state.content.lessons[0];
  buildSidebar(course || l.courseId, l.id);

  setMain(`
    <div class="hero">
      <h1>${escapeHtml(l.title)}</h1>
      <p>${escapeHtml(course?.toUpperCase() || l.courseId.toUpperCase())} • Lesson</p>
    </div>

    <div class="content">
      <h2>Concept</h2>
      <p>${escapeHtml(l.concept)}</p>

      ${l.diagram ? `<h2>Visual diagram</h2><div class="kv">${l.diagram}</div>` : ""}

      <h2>Explanation</h2>
      <p>${escapeHtml(l.explanation)}</p>

      <h2>Syntax</h2>
      <pre class="code">${escapeHtml(l.syntax)}</pre>

      <h2>Example + Output review</h2>
      <p>Try the example below in the built‑in editor.</p>

      <div class="editor" data-editor>
        <div class="tabs">
          <button class="tab active" data-tab="html" type="button">HTML</button>
          <button class="tab" data-tab="css" type="button">CSS</button>
          <button class="tab" data-tab="js" type="button">JS</button>
          <span class="spacer"></span>
          <button class="btn run primary" data-run type="button"><strong>Run</strong> ▶</button>
        </div>
        <div class="body">
          <textarea spellcheck="false" data-code></textarea>
          <iframe title="Output preview" data-out></iframe>
        </div>
      </div>

      ${l.output ? `<p class="note"><b>Output review:</b> ${escapeHtml(l.output)}</p>` : `<p class="note"><b>Output review:</b> After running, check the preview on the right. If nothing shows, open the browser console (F12) for errors.</p>`}

      ${Array.isArray(l.tips) && l.tips.length ? `
        <h2>Quick tips</h2>
        <div class="kv">
          <ul>${l.tips.map(t=>`<li>${escapeHtml(t)}</li>`).join("")}</ul>
        </div>` : ""}
      <div class="kv">
        <div class="row">
          <div>
            <h3>Next steps</h3>
            <p>Take a quiz or build a project to practice.</p>
            <div class="meta">
              <a class="btn primary" href="quiz.html?course=${encodeURIComponent(l.courseId)}"><strong>Quiz</strong></a>
              <a class="btn primary" href="projects.html"><strong>Projects</strong></a>
            </div>
          </div>
          <div>
            <h3>Keep practicing</h3>
            <p class="note">Edit the example in the editor, run it, then try changing values to learn faster.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="footer">© ${new Date().getFullYear()} Oppty</div>
  `);

  // initialize editor with lesson example
  if(window.LearnWebEditor){
    window.LearnWebEditor.initFromLesson(l);
  }
}

function renderSearch(){
  const { q } = params();
  buildSidebar(null, null);
  const query = (q||"").trim().toLowerCase();
  const results = !query ? [] : state.content.lessons.filter(l=>{
    const hay = `${l.title} ${l.concept} ${l.explanation}`.toLowerCase();
    return hay.includes(query);
  }).slice(0, 50);

  setMain(`
    <div class="hero">
      <h1>Search</h1>
      <p>Results for: <span class="badge">${escapeHtml(q||"")}</span></p>
    </div>
    <div class="content">
      ${!query ? `<p class="note">Type a search term in the top bar and press Enter.</p>` : ""}
      ${results.length ? `
        <div class="kv">
          <p><b>${results.length}</b> matching lessons:</p>
          ${results.map(l=>`
            <div style="margin:10px 0">
              <a class="btn primary" href="lesson.html?course=${encodeURIComponent(l.courseId)}&id=${encodeURIComponent(l.id)}"><strong>${escapeHtml(l.title)}</strong></a>
              <div><small>${escapeHtml(l.courseId.toUpperCase())}</small></div>
            </div>
          `).join("")}
        </div>` : (query ? `<p class="note">No results. Try: forms, flexbox, fetch, dom, grid.</p>` : "")}
    </div>
    <div class="footer">© ${new Date().getFullYear()} Oppty</div>
  `);
}

function renderQuiz(){
  const { course } = params();
  buildSidebar(course || null, null);

  const quizzes = state.quizzes.quizzes.filter(q => !course || q.courseId === course);
  const qz = quizzes[0] || state.quizzes.quizzes[0];

  setMain(`
    <div class="hero">
      <h1>${escapeHtml(qz.title)}</h1>
      <p>Answer the questions and check your score.</p>
    </div>
    <div class="content">
      <div id="quizRoot"></div>
    </div>
    <div class="footer">© ${new Date().getFullYear()} Oppty</div>
  `);

  const root = qs("#quizRoot");
  let score = 0;
  let done = 0;

  root.innerHTML = qz.questions.map((x, idx)=>`
    <div class="quiz" data-q="${idx}">
      <div class="q">Q${idx+1}. ${escapeHtml(x.q)}</div>
      ${x.options.map((opt, oi)=>`
        <label class="opt">
          <input type="radio" name="q${idx}" value="${oi}">
          <span>${escapeHtml(opt)}</span>
        </label>
      `).join("")}
      <div class="result" aria-live="polite"></div>
    </div>
  `).join("") + `
    <div class="kv">
      <div class="row">
        <div>
          <h3>Your score</h3>
          <p class="note" id="scoreBox">Select answers to see your score.</p>
        </div>
        <div>
          <a class="btn primary" href="projects.html"><strong>Practice with Projects</strong></a>
        </div>
      </div>
    </div>
  `;

  qsa(".quiz", root).forEach(box=>{
    box.addEventListener("change", ()=>{
      const idx = Number(box.dataset.q);
      const picked = Number(qs(`input[name="q${idx}"]:checked`, box)?.value);
      const correct = qz.questions[idx].answer;

      const res = qs(".result", box);
      if(Number.isNaN(picked)) return;

      // lock question after answer
      qsa(`input[name="q${idx}"]`, box).forEach(i=> i.disabled = true);

      done++;
      if(picked === correct){
        score++;
        res.innerHTML = `<p class="note"><b>Correct!</b> ${escapeHtml(qz.questions[idx].why)}</p>`;
      }else{
        res.innerHTML = `<p class="note"><b>Not correct.</b> ${escapeHtml(qz.questions[idx].why)}</p>`;
      }

      qs("#scoreBox").innerHTML = `<b>${score}</b> / <b>${qz.questions.length}</b> correct (${done} answered).`;
    }, { once:false });
  });
}

function renderProjects(){
  buildSidebar(null, null);
  const list = state.projects.projects;

  setMain(`
    <div class="hero">
      <h1>Projects</h1>
      <p>Build complete projects: HTML, CSS, JavaScript, and a full website project.</p>
    </div>
    <div class="content">
      ${list.map(p=>`
        <div class="kv" style="margin:12px 0">
          <div class="row">
            <div>
              <h2 style="margin-top:0">${escapeHtml(p.title)}</h2>
              <p><span class="badge">${escapeHtml(p.level)}</span></p>
              <p>${escapeHtml(p.goal)}</p>
              <h3>Steps</h3>
              <ol>${p.steps.map(s=>`<li>${escapeHtml(s)}</li>`).join("")}</ol>
              <a class="btn primary" href="project.html?id=${encodeURIComponent(p.id)}"><strong>Open project</strong></a>
            </div>
            <div>
              <h3>What you'll practice</h3>
              <p class="note">Plan → Build → Test → Improve. Start with the starter code and make it your own.</p>
            </div>
          </div>
        </div>
      `).join("")}
    </div>
    <div class="footer">© ${new Date().getFullYear()} Oppty</div>
  `);
}

function renderProject(){
  const { id } = params();
  buildSidebar(null, null);
  const p = state.projects.projects.find(x=>x.id===id) || state.projects.projects[0];

  setMain(`
    <div class="hero">
      <h1>${escapeHtml(p.title)}</h1>
      <p>${escapeHtml(p.goal)} • <span class="badge">${escapeHtml(p.level)}</span></p>
    </div>
    <div class="content">
      <h2>Steps</h2>
      <div class="kv"><ol>${p.steps.map(s=>`<li>${escapeHtml(s)}</li>`).join("")}</ol></div>

      <h2>Starter code (editable)</h2>
      <p>Use the editor below to experiment, then copy the final code into your project folder.</p>

      <div class="editor" data-project-editor>
        <div class="tabs">
          <button class="tab active" data-tab="html" type="button">HTML</button>
          <button class="tab" data-tab="css" type="button">CSS</button>
          <button class="tab" data-tab="js" type="button">JS</button>
          <span class="spacer"></span>
          <button class="btn run primary" data-run type="button"><strong>Run</strong> ▶</button>
        </div>
        <div class="body">
          <textarea spellcheck="false" data-code></textarea>
          <iframe title="Output preview" data-out></iframe>
        </div>
      </div>
    </div>
    <div class="footer"><a href="projects.html">← Back to Projects</a></div>
  `);

  if(window.LearnWebEditor){
    window.LearnWebEditor.initFromProject(p);
  }
}

function router(){
  const page = document.body.dataset.page;
  renderTopbar();
  wireGlobalSearch();

  if(page === "home") renderHome();
  else if(page === "course") renderCourse();
  else if(page === "lesson") renderLesson();
  else if(page === "search") renderSearch();
  else if(page === "quiz") renderQuiz();
  else if(page === "projects") renderProjects();
  else if(page === "project") renderProject();
  else renderHome();
}

window.addEventListener("DOMContentLoaded", async ()=>{
  await loadData();
  router();
});
