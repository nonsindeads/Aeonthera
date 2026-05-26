// Tiny html template helper with auto-escaping. Use h`<p>${value}</p>` to
// render escaped values, and h.raw`<div>${html}</div>` to embed pre-rendered
// HTML fragments (other h-template results).

const ESC = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' };
const esc = (s) => String(s).replace(/[&<>"']/g, c => ESC[c]);

class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }

function render(strings, values) {
  let out = '';
  strings.forEach((str, i) => {
    out += str;
    if (i < values.length) {
      const v = values[i];
      if (v == null || v === false) return;
      if (v instanceof Raw) out += v.s;
      else if (Array.isArray(v)) out += v.map(x => x instanceof Raw ? x.s : esc(x)).join('');
      else out += esc(v);
    }
  });
  return new Raw(out);
}

export function h(strings, ...values) { return render(strings, values); }
h.raw = (s) => new Raw(typeof s === 'string' ? s : String(s));
h.join = (arr, sep = '') => new Raw(arr.map(x => x instanceof Raw ? x.s : esc(x)).join(sep));
