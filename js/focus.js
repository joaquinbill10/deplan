/* focus.js: timer fokus di Beranda. Waktu selesai disimpan di localStorage supaya tahan pindah tab dan muat ulang. */
(function (RU) {
  'use strict';
  const { html, p2 } = RU;
  const { useApp, Panel, Field, Options, statItems } = RU;
  const { useState, useEffect } = React;

  const FKEY = 'rankup-focus';
  const read = () => { try { const f = JSON.parse(localStorage.getItem(FKEY)); return f && f.end ? f : null; } catch (e) { return null; } };
  const write = (f) => { try { if (f) localStorage.setItem(FKEY, JSON.stringify(f)); else localStorage.removeItem(FKEY); } catch (e) {} };
  const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return p2(Math.floor(s / 60)) + ':' + p2(s % 60); };

  function Focus() {
    const { dispatch } = useApp();
    const [run, setRun] = useState(read), [stat, setStat] = useState('knowledge'), [len, setLen] = useState('25'), [, tick] = useState(0);

    useEffect(() => {
      if (!run) return;
      const id = setInterval(() => {
        if (Date.now() < run.end) return tick((n) => n + 1);
        write(null); setRun(null);
        dispatch({ type: 'FOCUS_DONE', stat: run.stat, min: run.min });
      }, 1000);
      return () => clearInterval(id);
    }, [run]);

    const start = (e) => {
      e.preventDefault();
      const f = { end: Date.now() + +len * 60000, stat, min: +len };
      write(f); setRun(f);
    };
    const cancel = () => { write(null); setRun(null); };

    return html`<${Panel} title="Fokus">
      ${run
        ? html`<div className="kpis"><div className="kpi"><b>${clock(run.end - Date.now())}</b><span>${'Melatih ' + RU.statOf(run.stat).n}</span></div></div>
            <button type="button" className="btn sm ghost" onClick=${cancel}>Batalkan</button>
            <p className="hint">Kalau aplikasi ditutup, poinnya masuk saat dibuka lagi setelah waktu habis.</p>`
        : html`<form className="form" onSubmit=${start}>
            <${Field} label="Melatih stat"><select value=${stat} onChange=${(e) => setStat(e.target.value)}><${Options} items=${statItems} /></select><//>
            <${Field} label="Durasi"><select value=${len} onChange=${(e) => setLen(e.target.value)}>${[15, 25, 45].map((n) => html`<option key=${n} value=${n}>${n + ' menit'}</option>`)}</select><//>
            <div className="wide"><button className="btn sm" type="submit">Mulai fokus</button></div>
          </form>
          <p className="hint">Sesi yang selesai penuh memberi +1 poin stat. Dibatalkan di tengah jalan tidak dapat poin.</p>`}
    <//>`;
  }
  RU.Focus = Focus;
})(window.RU = window.RU || {});
