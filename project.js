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
    document.title = '未找到项目 — Sukyn_3D';
    root.innerHTML = `<section class="not-found"><h1>这里什么都没有。</h1><p>无法找到所请求的项目。</p><a href="works.html">返回精选作品 ↗</a></section>`;
    return;
  }

  const categoryLabel = {
    '3D': '3D',
    'UI': '界面',
    'Motion': '动态',
    'AI': 'AI',
    'KV': '主视觉',
    'Course': '课程',
    'Resource': '资源'
  }[item.category] || item.category;

  const index = collection.indexOf(item);
  const next = collection[(index + 1) % collection.length];
  const backURL = collection === data.courses ? 'courses.html' : collection === data.resources ? 'resources.html' : 'works.html';
  const backLabel = collection === data.courses ? '返回课程' : collection === data.resources ? '返回资源' : '返回精选作品';
  const nextLabel = collection === data.projects ? '下一个项目' : collection === data.courses ? '下一个模块' : '下一份资源';

  document.title = `${item.title} — Sukyn_3D`;
  root.innerHTML = `
    <article>
      <section class="project-media" data-ratio="${escapeHTML(item.ratio)}" aria-labelledby="project-title">
        <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}">
        <div class="project-media-header">
          <div><p>${escapeHTML(item.year)} / ${escapeHTML(categoryLabel)}</p><h1 id="project-title">${escapeHTML(item.title)}</h1></div>
          <a class="project-back" href="${backURL}" aria-label="${backLabel}">×</a>
        </div>
      </section>

      <section class="project-info" aria-label="项目信息">
        <p class="section-label">${escapeHTML(item.format)}</p>
        <p class="project-description">${escapeHTML(item.description)}</p>
        <dl class="project-facts">
          <div><dt>实践</dt><dd>${escapeHTML(item.role)}</dd></div>
          <div><dt>形式</dt><dd>${escapeHTML(item.format)}</dd></div>
          <div><dt>发布</dt><dd>${escapeHTML(item.year)}</dd></div>
        </dl>
      </section>

      <a class="next-project" href="project.html?id=${encodeURIComponent(next.id)}">
        <div><small>${nextLabel}</small><strong>${escapeHTML(next.shortTitle)}</strong></div>
        <span aria-hidden="true">↗</span>
      </a>
    </article>`;
})();
