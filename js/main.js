const layout = document.querySelector('.layout');
const toggleButtons = document.querySelectorAll('[data-menu-toggle]');
const closeButtons = document.querySelectorAll('[data-menu-close]');
const mobileMenu = document.querySelector('[data-mobile-menu]');
const anchorLinks = document.querySelectorAll('a[href^="#"]');
const yearNodes = document.querySelectorAll('[data-current-year]');

const isMenuOpen = () => {
  return Boolean(layout && layout.classList.contains('layout--menu-open'));
};

const toggleMenu = (open) => {
  if (!layout) return;
  layout.classList.toggle('layout--menu-open', open);

  toggleButtons.forEach((button) => {
    button.setAttribute('aria-expanded', String(open));
  });

  if (mobileMenu) {
    mobileMenu.setAttribute('aria-hidden', String(!open));
  }
};

toggleButtons.forEach((button) => {
  button.addEventListener('click', () => toggleMenu(!isMenuOpen()));
});

closeButtons.forEach((button) => {
  button.addEventListener('click', () => toggleMenu(false));
});

anchorLinks.forEach((link) => {
  link.addEventListener('click', () => toggleMenu(false));
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    toggleMenu(false);
  }
});

const handleScrollState = () => {
  document.body.classList.toggle('is-scrolled', window.scrollY > 0);
};

window.addEventListener('scroll', handleScrollState, { passive: true });
handleScrollState();

yearNodes.forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});

const initSteppers = () => {
  const steppers = document.querySelectorAll('[data-scenario-stepper]');
  if (!steppers.length) return;

  steppers.forEach((stepper) => {
    const screens = [...stepper.querySelectorAll('[data-step-screen]')];
    const progressNode = stepper.querySelector('[data-stepper-progress]');
    const fillNode = stepper.querySelector('[data-stepper-fill]');
    const hintNode = stepper.querySelector('[data-stepper-hint]');
    const prevBtn = stepper.querySelector('[data-stepper-prev]');
    const nextBtn = stepper.querySelector('[data-stepper-next]');
    const resultBlock = stepper.querySelector('[data-stepper-result]');
    const scoreNode = stepper.querySelector('[data-stepper-score]');
    const linksNode = stepper.querySelector('[data-stepper-links]');
    const restartBtn = stepper.querySelector('[data-stepper-restart]');

    if (!screens.length || !progressNode || !fillNode || !hintNode || !prevBtn || !nextBtn || !resultBlock || !scoreNode || !linksNode || !restartBtn) {
      return;
    }

    const total = screens.length;
    let current = 0;

    const updateView = () => {
      screens.forEach((screen, index) => {
        screen.hidden = index !== current;
      });

      progressNode.textContent = `Paso ${current + 1} de ${total}`;
      fillNode.style.width = `${Math.round(((current + 1) / total) * 100)}%`;
      prevBtn.hidden = current === 0;
      nextBtn.textContent = current === total - 1 ? 'Finalizar' : 'Siguiente';
      hintNode.textContent = '';
    };

    const renderResult = () => {
      let correctCount = 0;
      const followUp = [];

      screens.forEach((screen, index) => {
        const selected = screen.querySelector('input[type="radio"]:checked');
        const correct = screen.getAttribute('data-correct');

        if (selected && selected.value === correct) {
          correctCount += 1;
          return;
        }

        followUp.push({
          step: index + 1,
          label: screen.getAttribute('data-help-label') || 'Revisar criterio relacionado',
          link: screen.getAttribute('data-help-link') || '',
        });
      });

      const percent = Math.round((correctCount / total) * 100);
      let level = 'Requiere revisión';
      let state = 'low';

      if (percent >= 80) {
        level = 'Sólido';
        state = 'strong';
      } else if (percent >= 60) {
        level = 'Intermedio';
        state = 'medium';
      }

      resultBlock.classList.remove('is-strong', 'is-medium', 'is-low');
      resultBlock.classList.add(`is-${state}`);

      scoreNode.innerHTML = `
        <span class="stepper__score-top">
          <span class="stepper__percent">${percent}%</span>
          <span class="stepper__chip">${level}</span>
        </span>
        <span class="stepper__score-sub">${correctCount}/${total} respuestas alineadas con el criterio de la página</span>
        <span class="stepper__bar" aria-hidden="true">
          <span style="width:${percent}%"></span>
        </span>
      `;

      linksNode.textContent = '';

      if (followUp.length) {
        const title = document.createElement('p');
        title.textContent = 'Puntos que conviene revisar:';
        linksNode.appendChild(title);

        const list = document.createElement('ul');
        followUp.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = `Paso ${item.step}: `;

          if (item.link) {
            const anchor = document.createElement('a');
            anchor.href = item.link;
            anchor.textContent = item.label;
            li.appendChild(anchor);
          } else {
            li.appendChild(document.createTextNode(item.label));
          }

          list.appendChild(li);
        });

        linksNode.appendChild(list);
      } else {
        const ok = document.createElement('p');
        ok.textContent = 'La secuencia propuesta es consistente con el enfoque descrito. Puede continuar con la consulta o con la documentación interna.';
        linksNode.appendChild(ok);
      }
    };

    prevBtn.addEventListener('click', () => {
      if (current === 0) return;
      current -= 1;
      updateView();
    });

    nextBtn.addEventListener('click', () => {
      const activeScreen = screens[current];
      const selected = activeScreen.querySelector('input[type="radio"]:checked');

      if (!selected) {
        hintNode.textContent = 'Seleccione una opción para continuar.';
        return;
      }

      if (current === total - 1) {
        screens.forEach((screen) => {
          screen.hidden = true;
        });
        progressNode.hidden = true;
        fillNode.parentElement.hidden = true;
        hintNode.hidden = true;
        prevBtn.hidden = true;
        nextBtn.hidden = true;
        renderResult();
        resultBlock.hidden = false;
        return;
      }

      current += 1;
      updateView();
    });

    restartBtn.addEventListener('click', () => {
      screens.forEach((screen) => {
        screen.querySelectorAll('input[type="radio"]').forEach((input) => {
          input.checked = false;
        });
      });

      current = 0;
      resultBlock.hidden = true;
      resultBlock.classList.remove('is-strong', 'is-medium', 'is-low');
      progressNode.hidden = false;
      fillNode.parentElement.hidden = false;
      hintNode.hidden = false;
      prevBtn.hidden = false;
      nextBtn.hidden = false;
      updateView();
    });

    updateView();
  });
};

initSteppers();
