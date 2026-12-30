(function () {
  "use strict";

  // Keep page behavior and helper names private to this file.
  // Return one matching element, or every match when `all` is true.
  const select = (el, all = false) => {
    el = el.trim()
    if (all) {
      return [...document.querySelectorAll(el)]
    } else {
      return document.querySelector(el)
    }
  }

  // Attach an event to one element or to every element matching the selector.
  const on = (type, el, listener, all = false) => {
    let selectEl = select(el, all)

    if (selectEl) {
      if (all) {
        selectEl.forEach(e => e.addEventListener(type, listener))
      } else {
        selectEl.addEventListener(type, listener)
      }
    }
  }

  const header = select('#header')
  const footer = document.querySelector('footer')

  // Sections replace one another in place, so bring each selection to the top.
  const scrollToTop = () => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth'
    window.scrollTo({
      top: 0,
      behavior
    })
  }

  let sectionTransitionTimeout

  // Keep active styling in sync with whichever section is in the URL.
  const setActiveNav = (sectionId) => {
    select('#navbar .nav-link', true).forEach((item) => {
      item.classList.toggle('active', item.getAttribute('href') === `#${sectionId}`)
    })
  }

  // Close the mobile menu and restore its icon and accessible label.
  const closeMobileNav = () => {
    const navbar = select('#navbar')
    if (navbar.classList.contains('navbar-mobile')) {
      navbar.classList.remove('navbar-mobile')
      const toggle = select('.mobile-nav-toggle')
      toggle.setAttribute('aria-expanded', 'false')
      toggle.setAttribute('aria-label', 'Open navigation')
      const icon = toggle.querySelector('i')
      icon.classList.add('bi-list')
      icon.classList.remove('bi-x')
    }
  }

  // Restore the landing view and remove any section-specific URL hash.
  const showHome = () => {
    window.clearTimeout(sectionTransitionTimeout)
    header.classList.remove('header-top')
    select('section', true).forEach((item) => item.classList.remove('section-show'))
    history.replaceState(null, '', window.location.pathname + window.location.search)
    setActiveNav('header')
    footer.style.opacity = '1'
    footer.style.visibility = 'visible'
    scrollToTop()
  }

  // Reveal one section, allowing the compact header to finish transitioning first.
  const showSection = (section) => {
    window.clearTimeout(sectionTransitionTimeout)
    const needsHeaderTransition = !header.classList.contains('header-top')
    header.classList.add('header-top')
    footer.style.opacity = '0'
    footer.style.visibility = 'hidden'

    const revealSection = () => {
      select('section', true).forEach((item) => item.classList.remove('section-show'))
      section.classList.add('section-show')
    }

    const sectionDelay = Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--motion-section')
    ) || 0

    if (needsHeaderTransition && sectionDelay > 0) {
      sectionTransitionTimeout = window.setTimeout(revealSection, sectionDelay)
    } else {
      revealSection()
    }
    scrollToTop()
  }

  // Restore the view when loading a deep link or navigating browser history.
  const syncPageWithLocation = () => {
    const sectionId = window.location.hash.slice(1)
    const section = sectionId ? document.getElementById(sectionId) : null

    if (!section || sectionId === 'header' || section.tagName !== 'SECTION') {
      showHome()
      return
    }

    setActiveNav(sectionId)
    showSection(section)
  }

  // Keep the mobile menu icon and its accessible state in sync with the menu.
  on('click', '.mobile-nav-toggle', function () {
    const navbar = select('#navbar')
    const icon = this.querySelector('i')
    const isOpen = navbar.classList.toggle('navbar-mobile')
    this.setAttribute('aria-expanded', String(isOpen))
    this.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation')
    icon.classList.toggle('bi-list', !isOpen)
    icon.classList.toggle('bi-x', isOpen)
  })

  // Let keyboard users close the mobile menu and return focus to its toggle.
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      const toggle = select('.mobile-nav-toggle')
      if (select('#navbar').classList.contains('navbar-mobile')) {
        closeMobileNav()
        toggle.focus()
      }
    }
  })

  // Switch the visible panel when a navigation link is selected.
  on('click', '#navbar .nav-link', function (e) {
    const section = document.getElementById(this.hash.slice(1))
    if (section) {
      e.preventDefault()
      closeMobileNav()

      // Add a history entry only when the destination actually changes.
      const destination = section.id === 'header'
        ? window.location.pathname + window.location.search
        : window.location.pathname + window.location.search + `#${section.id}`
      const currentLocation = window.location.pathname + window.location.search + window.location.hash
      if (currentLocation !== destination) {
        history.pushState(null, '', destination)
      }

      if (section.id === 'header') {
        showHome()
      } else {
        setActiveNav(section.id)
        showSection(section)
      }
    }
  }, true)

  window.addEventListener('load', syncPageWithLocation)
  window.addEventListener('popstate', syncPageWithLocation)

  // Animate language progress bars as their section enters the viewport.
  let skilsContent = select('.languages-content');
  if (skilsContent) {
    new Waypoint({
      element: skilsContent,
      offset: '80%',
      handler: function (direction) {
        let progress = select('.progress .progress-bar', true);
        progress.forEach((el) => {
          el.style.width = el.getAttribute('aria-valuenow') + '%'
        });
      }
    })
  }

  const backToTopButton = select('.back-to-top-button')
  if (backToTopButton) {
    // Show the shared control after the visitor scrolls down the page.
    window.addEventListener('scroll', toggleBackToTopButton)
    backToTopButton.addEventListener('click', backToTop)
  }

  function toggleBackToTopButton() {
    const threshold = Math.max(120, window.innerHeight * 0.25)
    backToTopButton.classList.toggle('show', window.scrollY > threshold)
  }

  // Return to the start of the page when the shared control is activated.
  function backToTop() {
    scrollToTop()
  }

  // Keep the footer's copyright year current without editing the page each year.
  const copyrightYear = document.querySelector('#copyright-year')
  if (copyrightYear) {
    copyrightYear.textContent = String(new Date().getFullYear())
  }

})()