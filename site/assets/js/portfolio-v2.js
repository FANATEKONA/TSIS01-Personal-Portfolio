import { mountProjectExplorer } from './project-explorer.js?v=skills-10-4';

for (const catalog of document.querySelectorAll('[data-project-explorer]')) mountProjectExplorer(catalog);
