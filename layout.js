// Shared page parts: header and item detail modal. Edit them here only.
(function () {
  const header = document.getElementById('siteHeader');
  if (header) {
    // The home page opens the report form; other pages link to home.
    const reportButton = document.getElementById('reportModal')
      ? '<button class="btn btn-primary" id="openReportModalBtn">+ Report Item</button>'
      : '<a href="index.html" class="btn btn-primary">+ Report Item</a>';
    header.innerHTML = `
    <div class="container nav-inner">
      <a href="index.html" class="brand">
        <img src="assets/findit-logo.jpg" alt="FindIt logo" class="brand-logo" />
        <span class="brand-name">Find<span class="brand-accent">It</span></span>
        <span class="brand-tag">Smart Lost &amp; Found</span>
      </a>

      <nav class="nav-links" aria-label="Primary">
        <a href="index.html" class="nav-link" data-page="home">Home</a>
        <a href="items.html?type=lost" class="nav-link" data-page="lost">Lost Items</a>
        <a href="items.html?type=found" class="nav-link" data-page="found">Found Items</a>
        <a href="matches.html" class="nav-link" data-page="matches">
          Smart Matches <span class="badge-count" id="navMatchCount">0</span>
        </a>
      </nav>

      <div class="nav-actions">
        <div id="navAuthSlot" class="nav-auth-slot"></div>
        ${reportButton}
      </div>
    </div>
    `;
  }

  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-backdrop hidden" id="detailModal" role="dialog" aria-modal="true" aria-labelledby="detailTitle">
      <div class="modal-card">
        <button class="modal-close" id="closeDetailModal" aria-label="Close modal">&times;</button>
        <div id="detailModalBody"></div>
      </div>
    </div>
  `);
})();
