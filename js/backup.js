/* backup.js: ekspor dan impor semua data sebagai satu file JSON. Data aslinya hanya ada di browser ini, jadi ini satu-satunya cadangan. */
(function (RU) {
  'use strict';
  const { html, today, normalize } = RU;
  const { useApp } = RU;
  const { useRef } = React;

  function Backup() {
    const { S, dispatch, notify } = useApp();
    const pick = useRef(null);

    const save = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
      a.download = 'rank-up-diary-' + today() + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };

    const load = async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        if (f.size > 20e6) throw new Error('size');
        const d = JSON.parse(await f.text());
        const ok = d && typeof d.stats === 'object' && Array.isArray(d.tasks) && (d.tx || []).every((t) => t && typeof t.date === 'string');
        if (!ok) throw new Error('shape');
        if (!window.confirm('Ganti semua data sekarang dengan isi file cadangan ini?')) return;
        dispatch({ type: 'LOAD', data: normalize(d) });
        notify('Cadangan dipulihkan');
      } catch (err) { notify('File ini bukan cadangan Rank Up Diary'); }
    };

    return html`<span className="backup">
      <button type="button" className="btn sm ghost" onClick=${save}>Ekspor cadangan</button>
      <button type="button" className="btn sm ghost" onClick=${() => pick.current && pick.current.click()}>Impor cadangan</button>
      <input ref=${pick} className="sr" type="file" accept="application/json,.json" tabIndex="-1" aria-hidden="true" onChange=${load} />
    </span>`;
  }
  RU.Backup = Backup;
})(window.RU = window.RU || {});
