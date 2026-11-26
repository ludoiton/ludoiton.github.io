const portfolioHeader = document.querySelector('.portfolio-header');

portfolioHeader.innerHTML = `<a class="brand" href="./#about" aria-label="Ludoi Ton’s portfolio">
<span class="search-icon" aria-hidden="true">
</span>
<span aria-hidden="true">
<span>Ludoi Ton</span>
<span>’s portfolio</span>
</span>
</a>
<nav aria-label="Main">
<a href="research.html">Research</a>
<a href="dyslexia-reading-aid.html">Project</a>
<a class="nav-creatives" href="creatives.html">Creatives</a>
<a href="https://docs.google.com/document/d/1kTQqXwIXLdDctsQaB4E61MPbDLo-ohuHObT93mxGrC4/edit?usp=sharing" target="_blank" rel="noopener">CV</a>
</nav>`;

const currentPage = portfolioHeader.dataset.page;
if (currentPage === 'home') {
  portfolioHeader.querySelector('.brand span[aria-hidden] span').classList.add('typed');
} else {
  portfolioHeader.querySelector(`nav a[href="${currentPage}.html"]`).setAttribute('aria-current', 'page');
}
