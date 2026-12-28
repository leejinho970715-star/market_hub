const out=document.getElementById('out');fetch('app.js?v=debug3').then(r=>r.text()).then(t=>{const lines=t.split('\n');out.textContent=lines[128]+'\n---codes---\n'+[...lines[128]].map(c=>c.codePointAt(0)).join(',');});

