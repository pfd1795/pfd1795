import { ModalDialog } from '../../utils/dialog.js';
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

function ModalEducation(idEducation = 0) {
  const selectedEducation = (translations.educations ?? []).find(edu => edu.id === idEducation);

  if (selectedEducation) {
    const skillsList = (selectedEducation.skills ?? []).map(skill => `<li>${skill}</li>`).join("");
    const lang = currentLanguage;
    const homeTexts = translations.home[lang];

    const institutionHtml = selectedEducation.link
      ? `<a href="${selectedEducation.link}" title="${selectedEducation.title[lang]}" target="_blank" rel="noopener noreferrer">
            ${selectedEducation.institution}
          </a>`
      : `${selectedEducation.institution}`;

    const content = document.createElement('section');

    content.innerHTML = `
      <header class="modal-header">
        <h2 id="modal-title">${selectedEducation.title[lang]}</h2>
        <h3>${institutionHtml}</h3>
      </header>

      <hr class="divider">

      <section>
        <div>      
          <h4>${homeTexts.descriptionLabel}</h4>
          <p>${selectedEducation.description[lang]}</p>
        </div>

        <div>
          <h4>${homeTexts.skillsLabel}</h4>
          <ul>${skillsList}</ul>
        </div>
      </section>
    `;

    ModalDialog(content);
  }
}

export function GridEducation() {
  const container = document.getElementById('educationContainer');

  if (container) {
    container.innerHTML = '';

    const lang = currentLanguage;

    (translations.educations ?? []).forEach((edu) => {
      const article = document.createElement('button');
      article.className = 'card-studies';
      article.type = 'button';
      article.setAttribute('aria-haspopup', 'dialog');

      article.innerHTML = `
        <span class="card-studies__title">${edu.title[lang]}</span>
        <span class="card-studies__institution">${edu.institution}</span>
      `;

      article.addEventListener('click', () => ModalEducation(edu.id));

      container.appendChild(article);
    });
  }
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
