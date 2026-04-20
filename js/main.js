const layout = document.querySelector('.layout');
const toggleButtons = document.querySelectorAll('[data-menu-toggle]');
const closeButtons = document.querySelectorAll('[data-menu-close]');
const mobileMenu = document.querySelector('[data-mobile-menu]');
const anchorLinks = document.querySelectorAll('a[href^="#"]');
const yearNodes = document.querySelectorAll('[data-current-year]');
const trackedSections = document.querySelectorAll('main section[id]');
const trackedNavLinks = document.querySelectorAll('.top-nav__link[href^="#"], .mobile-menu__item[href^="#"]');
const contactForms = document.querySelectorAll('[data-contact-form]');

document.body.classList.remove('is-scrolled');

const isMenuOpen = () => {
  return Boolean(layout && layout.classList.contains('layout--menu-open'));
};

const toggleMenu = (open) => {
  if (!layout) return;

  layout.classList.toggle('layout--menu-open', open);
  document.body.classList.toggle('is-locked', open);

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

document.addEventListener('click', (event) => {
  if (!isMenuOpen() || !layout) return;

  const clickedInsideHeader = event.target.closest('.site-header');
  const clickedInsideMenu = event.target.closest('[data-mobile-menu]');

  if (!clickedInsideHeader && !clickedInsideMenu) {
    toggleMenu(false);
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    toggleMenu(false);
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 980 && isMenuOpen()) {
    toggleMenu(false);
  }
});

const updateTrackedLinks = () => {
  if (!trackedSections.length || !trackedNavLinks.length) return;

  const offset = window.innerWidth <= 980 ? 140 : 180;
  let currentId = trackedSections[0].id;

  trackedSections.forEach((section) => {
    if (window.scrollY + offset >= section.offsetTop) {
      currentId = section.id;
    }
  });

  trackedNavLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${currentId}`;
    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
};

window.addEventListener('scroll', updateTrackedLinks, { passive: true });
updateTrackedLinks();

const setFieldErrorState = (field, invalid) => {
  field.classList.toggle('is-invalid', invalid);
  field.setAttribute('aria-invalid', String(invalid));
};

contactForms.forEach((form) => {
  const statusNode = form.querySelector('[data-form-status]');
  const serviceField = form.querySelector('select');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const fields = Array.from(form.querySelectorAll('input[required], textarea[required], select[required]'));
    const invalidFields = fields.filter((field) => !field.value.trim());

    fields.forEach((field) => setFieldErrorState(field, invalidFields.includes(field)));

    if (statusNode) {
      statusNode.classList.remove('is-success', 'is-error');
    }

    if (invalidFields.length) {
      if (statusNode) {
        statusNode.textContent = 'Complete the required fields before submitting the enquiry.';
        statusNode.classList.add('is-error');
      }

      invalidFields[0].focus();
      return;
    }

    if (serviceField) {
      setFieldErrorState(serviceField, false);
    }

    form.reset();

    if (statusNode) {
      statusNode.textContent = 'Enquiry captured. Use live contact details before publishing this site in production.';
      statusNode.classList.add('is-success');
    }
  });

  form.addEventListener('input', (event) => {
    const field = event.target;

    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) {
      return;
    }

    if (field.hasAttribute('required')) {
      setFieldErrorState(field, !field.value.trim());
    }
  });
});

yearNodes.forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});
