/* Simple in-page editor: HTML + CSS + JS via textarea + iframe */
(function(){
  function buildDoc(html, css, js){
    return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${css || ""}</style>
</head>
<body>
${html || ""}
<script>
try {
${js || ""}
} catch (e) {
  const pre = document.createElement('pre');
  pre.textContent = 'JS Error: ' + e.message;
  pre.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';
  pre.style.whiteSpace = 'pre-wrap';
  pre.style.padding = '12px';
  pre.style.border = '1px solid rgba(0,0,0,.12)';
  pre.style.borderRadius = '12px';
  document.body.appendChild(pre);
}
<\/script>
</body>
</html>`;
  }

  function initEditor(root, initial){
    const tabs = root.querySelectorAll(".tab");
    const ta = root.querySelector("[data-code]");
    const out = root.querySelector("[data-out]");
    const run = root.querySelector("[data-run]");

    const model = {
      html: initial.html || "",
      css: initial.css || "",
      js: initial.js || ""
    };
    let active = "html";

    function setTab(name){
      active = name;
      tabs.forEach(b=> b.classList.toggle("active", b.dataset.tab === name));
      ta.value = model[name];
    }

    tabs.forEach(b=>{
      b.addEventListener("click", ()=> setTab(b.dataset.tab));
    });

    ta.addEventListener("input", ()=>{
      model[active] = ta.value;
    });

    function runNow(){
      out.srcdoc = buildDoc(model.html, model.css, model.js);
    }
    run.addEventListener("click", runNow);

    setTab("html");
    runNow();
  }

  window.LearnWebEditor = {
    initFromLesson(lesson){
      const root = document.querySelector("[data-editor]");
      if(!root) return;

      // Heuristic: if lesson.example contains <script> and/or <style>, split; else use as HTML.
      const ex = lesson.example || "";
      let html = ex, css = "", js = "";

      // extract <style>...</style>
      const styleMatch = ex.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
      if(styleMatch){
        css = styleMatch[1].trim();
        html = html.replace(styleMatch[0], "");
      }

      // extract <script>...</script>
      const scriptMatch = html.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
      if(scriptMatch){
        js = scriptMatch[1].trim();
        html = html.replace(scriptMatch[0], "");
      }

      initEditor(root, { html: html.trim(), css, js });
    },
    initFromProject(project){
      const root = document.querySelector("[data-project-editor]");
      if(!root) return;
      initEditor(root, project.starter || {html:"",css:"",js:""});
    }
  };
})();
