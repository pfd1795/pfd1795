import { ICONS_URL } from '../../utils/assets.js';
import { currentLanguage } from '../../lang/translations.config.js';
import translations from '../../lang/translations.json' with { type: 'json' };

export function GridWorkExperience() {
  const container = document.querySelector('.grid-works');

  if (!container) return;

  const lang = currentLanguage;

  container.innerHTML = (translations.workExperience ?? []).map((work) => `
    <article class="card-work">
      <h3 class="card-work__company">
        <a class="card-work__link" href="${work.link}" title="${work.company}" target="_blank" rel="noopener noreferrer">${work.company}</a>
      </h3>
      <p class="card-work__role">${work.role[lang]}</p>
    </article>
  `).join('');
}

export function GridEducation() {
  const container = document.querySelector('.grid-studies');

  if (!container) return;

  const lang = currentLanguage;

  container.innerHTML = (translations.educations ?? []).map((edu) => `
    <article class="card-studies">
      <h3 class="card-studies__title">${edu.title[lang]}</h3>
      <p class="card-studies__institution">
        ${edu.link
          ? `<a class="card-studies__link" href="${edu.link}" title="${edu.institution}" target="_blank" rel="noopener noreferrer">${edu.institution}</a>`
          : edu.institution}
      </p>
    </article>
  `).join('');
}

export function GridProjects() {
  const projectsGrid = document.querySelector('.grid-projects');

  if (projectsGrid) {
    const lang = currentLanguage;

    projectsGrid.innerHTML = (translations.projects ?? []).map(project => `
      <article class="project-card">
        <div class="project-image-container">
          <figure>
            <img src="${project.image}" alt="${project.title[lang]}" class="project-image" loading="lazy" width="800" height="400" />
          </figure>
          <div class="image-overlay"></div>
        </div>

        <div class="project-content">
          <h3 class="project-title">${project.title[lang]}</h3>

          <p class="project-description">${project.description[lang]}</p>

          <div class="project-technologies">
            ${(project.technologies ?? []).map(tech => `
              <span class="tech-badge">${tech}</span>
            `).join('')}
          </div>

          <a href="${project.link}" class="project-button" target="_blank" rel="noopener noreferrer" title="${project.title[lang]}">
            <span data-lang="viewProject">${translations.introSection[lang].viewProject}</span>
            <img src="${ICONS_URL}arrow_right.svg" alt="">
          </a>
        </div>
      </article>
    `).join('');
  }
}

export function reloadHomeContent() {
  GridWorkExperience();
  GridEducation();
  GridProjects();
}
