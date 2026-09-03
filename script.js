/**
 * script.js — Piyush Gupta Portfolio
 *
 * Handles:
 *  - Scroll progress bar
 *  - Sticky navbar scroll shadow
 *  - Active nav link highlighting (IntersectionObserver)
 *  - Mobile hamburger menu
 *  - Smooth scroll for nav links & CTAs
 *  - Project card inline expand/collapse (accordion)
 *  - Section reveal on scroll (IntersectionObserver)
 *  - Back to Top button
 */

(function () {
  'use strict';

  /* ── Utilities ── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ── Reduced Motion ── */
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ──────────────────────────────────────────
     1. Scroll Progress Bar
  ────────────────────────────────────────── */
  const progressBar = $('#scrollProgress');

  function updateScrollProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct.toFixed(1) + '%';
    progressBar.setAttribute('aria-valuenow', Math.round(pct));
  }

  /* ──────────────────────────────────────────
     2. Navbar — scroll shadow
  ────────────────────────────────────────── */
  const navbar = $('#navbar');

  function updateNavbarShadow() {
    if (!navbar) return;
    if (window.scrollY > 20) {
      navbar.style.boxShadow = '0 1px 24px rgba(0,0,0,0.35)';
    } else {
      navbar.style.boxShadow = 'none';
    }
  }

  /* ──────────────────────────────────────────
     3. Active Nav Link (IntersectionObserver)
  ────────────────────────────────────────── */
  const navLinks = $$('.nav-link');
  const sections = $$('section[id], div[id="home"]');

  // Build a map: sectionId → nav link element
  const linkMap = {};
  navLinks.forEach(link => {
    const section = link.getAttribute('data-section');
    if (section) linkMap[section] = link;
  });

  function setActiveLink(id) {
    navLinks.forEach(l => l.classList.remove('active'));
    if (linkMap[id]) linkMap[id].classList.add('active');
  }

  // Use the hero section (#home) as the reference for "home"
  const allSections = $$('section[id]');

  const sectionObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    {
      rootMargin: `-${getNavHeight()}px 0px -55% 0px`,
      threshold: 0,
    }
  );

  allSections.forEach(sec => sectionObserver.observe(sec));

  function getNavHeight() {
    return navbar ? navbar.offsetHeight : 60;
  }

  /* ──────────────────────────────────────────
     4. Mobile Hamburger Menu
  ────────────────────────────────────────── */
  const hamburger = $('#hamburger');
  const mobileNav = $('#navLinks');

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', isOpen.toString());
    });

    // Close menu on nav link click
    mobileNav.addEventListener('click', e => {
      if (e.target.closest('.nav-link')) {
        mobileNav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });

    // Close menu on outside click
    document.addEventListener('click', e => {
      if (
        !hamburger.contains(e.target) &&
        !mobileNav.contains(e.target) &&
        mobileNav.classList.contains('open')
      ) {
        mobileNav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });

    // Close menu on Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        mobileNav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.focus();
      }
    });
  }

  /* ──────────────────────────────────────────
     5. Smooth Scroll for all anchor links
  ────────────────────────────────────────── */
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute('href').slice(1);
    if (!targetId) return;

    const target = document.getElementById(targetId);
    if (!target) return;

    e.preventDefault();

    const navH = getNavHeight();
    const top = target.getBoundingClientRect().top + window.scrollY - navH - 8;

    if (prefersReducedMotion()) {
      window.scrollTo({ top, behavior: 'auto' });
    } else {
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });

  /* ──────────────────────────────────────────
     6. Project Card Accordion (inline expand)
     Only ONE card open at a time.
  ────────────────────────────────────────── */
  const projectCards = $$('.project-card');

  function collapseCard(card) {
    const details = card.querySelector('.project-details');
    const btn = card.querySelector('.expand-btn');
    if (!details) return;

    card.setAttribute('aria-expanded', 'false');
    details.hidden = true;
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      const label = card.querySelector('.project-name');
      btn.setAttribute(
        'aria-label',
        `Expand ${label ? label.textContent.trim() : 'project'} details`
      );
    }
  }

  function expandCard(card) {
    const details = card.querySelector('.project-details');
    const btn = card.querySelector('.expand-btn');
    if (!details) return;

    card.setAttribute('aria-expanded', 'true');
    details.hidden = false;
    if (btn) {
      btn.setAttribute('aria-expanded', 'true');
      const label = card.querySelector('.project-name');
      btn.setAttribute(
        'aria-label',
        `Collapse ${label ? label.textContent.trim() : 'project'} details`
      );
    }
  }

  projectCards.forEach(card => {
    const header = card.querySelector('.project-card-header');
    const btn = card.querySelector('.expand-btn');

    function toggle(e) {
      // Prevent triggering on link clicks inside the header
      if (e.target.closest('a')) return;

      const isExpanded = card.getAttribute('aria-expanded') === 'true';

      // Collapse all cards first
      projectCards.forEach(c => collapseCard(c));

      // If was collapsed, expand this one
      if (!isExpanded) {
        expandCard(card);

        // Scroll card into comfortable view after expansion
        if (!prefersReducedMotion()) {
          setTimeout(() => {
            const navH = getNavHeight();
            const top =
              card.getBoundingClientRect().top + window.scrollY - navH - 16;
            // Only scroll if card is partly out of view
            if (card.getBoundingClientRect().top < navH + 10) {
              window.scrollTo({ top, behavior: 'smooth' });
            }
          }, 50);
        }
      }
    }

    if (header) header.addEventListener('click', toggle);
    if (btn) {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        toggle(e);
      });
      // Keyboard: Enter/Space on button
      btn.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle(e);
        }
      });
    }
  });

  /* ──────────────────────────────────────────
     7. Section Reveal on Scroll
  ────────────────────────────────────────── */
  if (!prefersReducedMotion()) {
    // Add reveal class to section children
    $$('.section .container > *').forEach(el => {
      el.classList.add('reveal');
    });

    const revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    $$('.reveal').forEach(el => revealObserver.observe(el));
  }

  /* ──────────────────────────────────────────
     8. Back to Top Button
  ────────────────────────────────────────── */
  const backToTop = $('#backToTop');

  if (backToTop) {
    function updateBackToTop() {
      if (window.scrollY > 400) {
        backToTop.hidden = false;
        // Small rAF delay so the element is in DOM before animating
        requestAnimationFrame(() => backToTop.classList.add('visible'));
      } else {
        backToTop.classList.remove('visible');
        // Re-hide after transition ends
        backToTop.addEventListener(
          'transitionend',
          () => {
            if (!backToTop.classList.contains('visible')) {
              backToTop.hidden = true;
            }
          },
          { once: true }
        );
      }
    }

    backToTop.addEventListener('click', () => {
      if (prefersReducedMotion()) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    window.addEventListener('scroll', updateBackToTop, { passive: true });
  }

  /* ──────────────────────────────────────────
     Consolidated scroll listener
  ────────────────────────────────────────── */
  function onScroll() {
    updateScrollProgress();
    updateNavbarShadow();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Initial call
  onScroll();

})();
