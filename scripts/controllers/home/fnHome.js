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

export function reloadHomeContent() {
  GridWorkExperience();
  GridEducation();
}
