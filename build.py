from pathlib import Path
d = Path(__file__).parent
read = lambda n: (d / n).read_text(encoding="utf-8")

def icon(p):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>'

NAV = [
 ("Réviser", [("accueil","Tableau de bord",'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
   ("recap","Récap essentiel",'<path d="M3 5c3-1.500 6-1.500 9 .5 3-2 6-2 9-.5v14c-3-1.500-6-1.500-9 .5-3-2-6-2-9-.5zM12 5.500v14"/>'),
   ("formules","Formulaire",'<path d="M18 5H6l7 7-7 7h12"/>')]),
 ("Mémoriser", [("flashcards","Flashcards",'<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>'),
   ("labo","Labo interactif",'<path d="M4 4v16h16M7 16l11-10"/><circle cx="9" cy="11" r="1.2"/><circle cx="15" cy="14" r="1.2"/>')]),
 ("S'entraîner", [("qcm","QCM par thème",'<path d="m4 6 1.500 1.500L8 5M4 12l1.500 1.500L8 11M4 18l1.500 1.500L8 17M12 6h8M12 12h8M12 18h8"/>'),
   ("calculs","Atelier calculs",'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>'),
   ("examen","Examens blancs",'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'),
   ("erreurs","Carnet d\'erreurs",'<path d="M6 3h13v18H6zM6 7H4m2 5H4m2 5H4M10 9l5 6m0-6-5 6"/>')]),
]
nav = ""
for g, items in NAV:
    nav += f'<div class="group">{g}</div>'
    for h, label, p in items:
        extra = '<span class="badge" id="errbadge" hidden></span>' if h == "erreurs" else ""
        nav += f'<a class="nav" href="#{h}">{icon(p)}{label}{extra}</a>'

GH = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.580 0 0 3.580 0 8c0 3.540 2.290 6.530 5.470 7.590.4.070.55-.17.55-.38 0-.19-.01-.82-.01-1.490-2.010.37-2.530-.49-2.690-.94-.09-.23-.48-.94-.82-1.130-.28-.15-.68-.52-.01-.53.63-.01 1.080.58 1.230.82.72 1.210 1.870.87 2.330.66.07-.52.28-.87.51-1.070-1.780-.2-3.640-.89-3.640-3.950 0-.87.31-1.590.82-2.150-.08-.2-.36-1.020.08-2.120 0 0 .67-.21 2.2.82.64-.18 1.320-.27 2-.27s1.360.09 2 .27c1.530-1.040 2.200-.82 2.200-.82.44 1.100.16 1.920.08 2.120.51.56.82 1.270.82 2.150 0 3.070-1.870 3.750-3.650 3.950.29.25.54.73.54 1.480 0 1.070-.01 1.930-.01 2.200 0 .21.15.46.55.38A8.010 8.010 0 0 0 16 8c0-4.420-3.580-8-8-8z"/></svg>'
LI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.980 3.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM3 9.500h4V21H3zM9.500 9.500h3.8v1.6h.06c.53-.95 1.83-1.950 3.760-1.950 4.020 0 4.760 2.500 4.760 5.760V21h-4v-5.400c0-1.290-.02-2.950-1.900-2.950-1.900 0-2.190 1.400-2.190 2.850V21h-4z"/></svg>'

head = f'''<title>Lumen</title>
<meta name="robots" content="noindex, nofollow">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono&family=Kalam&display=swap">
<style>
{read("style.css")}</style>
'''
body = f'''<canvas id="net" aria-hidden="true"></canvas>
<aside aria-label="Navigation">
  <div class="brand"><b>L</b><span>Lumen<small>Espace de révision</small></span></div>
  {nav}
  <div class="side-foot"><button class="btn ghost" id="theme">Thème clair / sombre</button><span class="side-sig">Samah Boudallaa</span></div>
</aside>
<div class="scrim"></div>
<main>
  <div class="topbar"><button class="btn" id="menu">☰ Menu</button><span>Lumen</span></div>
  <div id="view"><p>Chargement de ton espace…</p></div>
  <footer>
    <div class="sig">Samah Boudallaa</div>
    <p class="muted">Data Science Student · Data Engineering &amp; AI</p>
    <div class="socials"><a href="https://github.com/Samah-boudallaa" target="_blank" rel="noopener" aria-label="GitHub de Samah Boudallaa">{GH}</a><a href="https://www.linkedin.com/in/samah-boudallaa-92409a329" target="_blank" rel="noopener" aria-label="LinkedIn de Samah Boudallaa">{LI}</a></div>
    <p class="small muted">Mon espace de révision.</p>
    <div class="row" style="justify-content:center"><button class="btn" id="reset">Réinitialiser ma progression</button><button class="btn" id="top">Haut de page</button></div>
  </footer>
</main>
<script>
window.MathJax={{tex:{{inlineMath:[['\\\\(','\\\\)']],displayMath:[['\\\\[','\\\\]']]}},svg:{{fontCache:'local'}},options:{{enableMenu:false}},startup:{{typeset:false,ready(){{MathJax.startup.defaultReady();MathJax.typesetPromise([document.getElementById('view')])}}}}}};
</script>
<script async src="https://cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/es5/tex-svg.min.js"></script>
<script>
{read("content.js")}
{read("calc.js")}
{read("app.js")}</script>
'''
(d / "index.html").write_text(
    '<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
    '<style>body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>\n'
    + head + "</head>\n<body>\n" + body + "</body>\n</html>\n", encoding="utf-8")
print("index.html généré")
