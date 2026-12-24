(() => {
  const data = window.SUKYN_DATA;
  const root = document.querySelector('#project-detail');
  if (!root) return;

  const escapeHTML = (value) => String(value).replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;"
  })[character]);

  const id = new URLSearchParams(window.location.search).get('id');
  const collections = [data.projects, data.courses, data.resources];
  const collection = collections.find((items) => items.some((item) => item.id === id));
  const item = collection?.find((entry) => entry.id === id);

  if (!item) {
    document.title = 'Project not found — Sukyn_3D';
    root.innerHTML = `<section class="not-found"><h1>Nothing here.</h1><p>The requested project could not be found.</p><a href="works.html">Return to selected works ↗</a></section>`;
    return;
  }

  const index = collection.indexOf(item);
  const next = collection[(index + 1) % collection.length];
  const backURL = collection === data.courses ? 'courses.html' : collection === data.resources ? 'resources.html' : 'works.html';
  const backLabel = collection === data.courses ? 'Back to courses' : collection === data.resources ? 'Back to resources' : 'Back to selected works';
  const nextLabel = collection === data.projects ? 'NEXT PROJECT' : collection === data.courses ? 'NEXT MODULE' : 'NEXT RESOURCE';

  document.title = `${item.title} — Sukyn_3D`;
  root.innerHTML = `
    <article>
      <section class="project-media" data-ratio="${escapeHTML(item.ratio)}" aria-labelledby="project-title">
        <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}">
        <div class="project-media-header">
          <div><p>${escapeHTML(item.year)} / ${escapeHTML(item.category)}</p><h1 id="project-title">${escapeHTML(item.title)}</h1></div>
          <a class="project-back" href="${backURL}" aria-label="${backLabel}">×</a>
        </div>
      </section>

      <section class="project-info" aria-label="Project information">
        <p class="section-label">${escapeHTML(item.format)}</p>
        <p class="project-description">${escapeHTML(item.description)}</p>
        <dl class="project-facts">
          <div><dt>PRACTICE</dt><dd>${escapeHTML(item.role)}</dd></div>
          <div><dt>FORMAT</dt><dd>${escapeHTML(item.format)}</dd></div>
          <div><dt>RELEASE</dt><dd>${escapeHTML(item.year)}</dd></div>
        </dl>
      </section>

      <a class="next-project" href="project.html?id=${encodeURIComponent(next.id)}">
        <div><small>${nextLabel}</small><strong>${escapeHTML(next.shortTitle)}</strong></div>
        <span aria-hidden="true">↗</span>
      </a>
    </article>`;
})();
