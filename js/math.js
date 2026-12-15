/* ছোট্ট গণিত ও লেখার রেন্ডারার */
(function () {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const UP = /^(sin|cos|tan|mol|cal|kWh|mm|atm|Pa|VC|LC|He|Ni|MLT|LT|ML|J|K|HP)$/, OPS = '=+−×÷∝→≈<>·⇒≠';
  function math(s) {
    let i = 0, prev = 'op';
    const braces = () => { let d = 1, j = ++i; while (i < s.length && d) { if (s[i] === '\\') { i += 2; continue; } if (s[i] === '{') d++; if (s[i] === '}') d--; i++; } return s.slice(j, i - 1); };
    const arg = () => s[i] === '{' ? braces() : s[i++];
    let o = '';
    while (i < s.length) {
      const c = s[i];
      if (c === '\\') {
        const k = s[++i]; i++;
        if (k === 'f') { const a = braces(), b = braces(); o += `<span class="fr"><span>${math(a)}</span><span>${math(b)}</span></span>`; }
        else if (k === 'r') o += `<span class="rt"><span>${math(braces())}</span></span>`;
        else if (k === 'v') o += `<span class="vec">${math(braces())}</span>`;
        else if (k === 'p') o += `<span class="bp">${math(braces())}</span>`;
        else o += esc(k);
        prev = 'x';
      } else if (c === '^' || c === '_') {
        const r = {}; while (s[i] === '^' || s[i] === '_') { const k = s[i++]; if (r[k]) break; r[k] = math(arg()); }
        o += r['^'] && r._ ? `<span class="ss"><span>${r['^']}</span><span>${r._}</span></span>` : r['^'] ? `<sup>${r['^']}</sup>` : `<sub>${r._}</sub>`; prev = 'x';
      } else if (OPS.includes(c)) { o += c === '−' && prev === 'op' ? '−' : `<span class="op">${esc(c)}</span>`; prev = 'op'; i++; }
      else if (/[A-Za-z]/.test(c)) { const w = s.slice(i).match(/^[A-Za-z]+/)[0]; o += UP.test(w) ? `<span class="up">${w}</span>` : `<i>${w}</i>`; i += w.length; prev = 'x'; }
      else if (/[ঀ-৿]/.test(c)) { const w = s.slice(i).match(/^[ঀ-৿‌‍]+( [ঀ-৿‌‍]+)*/)[0]; o += `<span class="bn">${w}</span>`; i += w.length; prev = 'x'; }
      else { o += esc(c); if (c !== ' ') prev = '([,'.includes(c) ? 'op' : 'x'; i++; }
    }
    return o;
  }
  const inl = s => s.split(/(\$[^$]+\$)/).map(p => p[0] === '$' && p.length > 2 ? `<span class="m">${math(p.slice(1, -1))}</span>` : esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')).join('');
  function body(src) {
    const L = src.split('\n').filter(x => x.trim()), out = []; let i = 0;
    const run = p => { const a = []; while (i < L.length && L[i].startsWith(p)) a.push(L[i++].slice(p.length).trim()); return a; };
    while (i < L.length) {
      const l = L[i];
      if (l.startsWith('# ')) { out.push(`<h3 class="blk">${inl(l.slice(2))}</h3>`); i++; }
      else if (l.startsWith('- ')) out.push(`<ul class="blk">${run('- ').map(x => `<li>${inl(x)}</li>`).join('')}</ul>`);
      else if (l.startsWith('= ')) out.push(`<div class="blk fx" data-mood="think">${run('= ').map(x => `<div class="m eq">${math(x)}</div>`).join('')}</div>`);
      else if (l.startsWith('~ ')) out.push(`<dl class="blk">${run('~ ').map(x => { const k = x.indexOf(':'); return `<div><dt>${esc(x.slice(0, k))}</dt><dd>${inl(x.slice(k + 1).trim())}</dd></div>`; }).join('')}</dl>`);
      else if (l.startsWith('> ')) out.push(`<aside class="blk side ex" data-mood="proud"><span class="pic g1" aria-hidden="true"></span><div><strong>উদাহরণ</strong>${run('> ').map(x => `<p>${inl(x)}</p>`).join('')}</div></aside>`);
      else if (l.startsWith('! ')) out.push(`<aside class="blk side nb" data-mood="wow"><span class="pic g2" aria-hidden="true"></span><div><strong>ঠিক করে নাও</strong>${run('! ').map(x => `<p>${inl(x)}</p>`).join('')}</div></aside>`);
      else if (l.startsWith('|')) { const r = run('|').map(x => x.replace(/\|\s*$/, '').split('|').map(y => inl(y.trim()))); out.push(`<div class="blk tb${r[0].length > 3 ? ' wide' : ''}"><table><thead><tr>${r[0].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.slice(1).map(q => `<tr>${q.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); }
      else { out.push(`<p class="blk">${inl(l)}</p>`); i++; }
    }
    return out.join('');
  }
  window.TeX = { math, inl, body };
})();
