/**
 * Mayur Oza — Personal Portfolio & Technical Architecture
 * Zero-dependency modern Vanilla ES6+ JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // 1. Current Page Active Link Detection
    initNavigationHighlight();

    // 2. Mobile Drawer Navigation Controller
    initMobileNavigation();

    // 3. Sticky Header Scroll Effect
    initStickyHeader();

    // 4. Project Category Filtering (projects.html)
    initProjectFilter();

    // 5. Accessible Screenshot Lightbox
    initScreenshotLightbox();

    // 6. Contact Form Processing
    initContactForms();

    // 7. Scroll Reveal Animation
    initScrollReveal();
});

/**
 * Highlights the current active navigation link in desktop & mobile menus
 */
function initNavigationHighlight() {
    let currentPath = window.location.pathname.split('/').pop();
    if (!currentPath || currentPath === '' || currentPath === '/') {
        currentPath = 'index.html';
    }

    const navLinks = document.querySelectorAll('.nav-link-item');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath || (currentPath === 'index.html' && (href === '/' || href === 'index.html'))) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        } else {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
        }
    });
}

/**
 * Mobile Navigation Drawer Toggle, Keyboard & Scroll Lock
 */
function initMobileNavigation() {
    const toggleBtn = document.querySelector('.mobile-toggle-btn');
    const drawer = document.querySelector('.mobile-drawer');
    if (!toggleBtn || !drawer) return;

    function openDrawer() {
        toggleBtn.classList.add('is-active');
        toggleBtn.setAttribute('aria-expanded', 'true');
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        toggleBtn.classList.remove('is-active');
        toggleBtn.setAttribute('aria-expanded', 'false');
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = drawer.classList.contains('is-open');
        if (isOpen) {
            closeDrawer();
        } else {
            openDrawer();
        }
    });

    // Close when clicking outside content area
    drawer.addEventListener('click', (e) => {
        if (e.target === drawer) {
            closeDrawer();
        }
    });

    // Close when clicking any nav link in drawer
    const drawerLinks = drawer.querySelectorAll('.nav-link-item, .btn-primary-custom, .btn-secondary-custom');
    drawerLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeDrawer();
        });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
            closeDrawer();
            toggleBtn.focus();
        }
    });
}

/**
 * Header scroll shadow elevation
 */
function initStickyHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    let ticking = false;
    const updateHeader = () => {
        const isScrolled = window.scrollY > 20;
        if (isScrolled !== header.classList.contains('scrolled')) {
            header.classList.toggle('scrolled', isScrolled);
        }
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateHeader);
            ticking = true;
        }
    }, { passive: true });

    // Schedule initial check with requestAnimationFrame to avoid synchronous forced reflow
    window.requestAnimationFrame(updateHeader);
}

/**
 * Project category filtering for projects.html
 */
function initProjectFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const filterableItems = document.querySelectorAll('[data-category]');
    if (!filterButtons.length || !filterableItems.length) return;

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const selectedCategory = btn.getAttribute('data-filter');

            // Update button active states
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Filter items with subtle transition
            filterableItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category') || '';
                const categories = itemCategory.split(' ');

                if (selectedCategory === 'all' || categories.includes(selectedCategory)) {
                    item.style.display = '';
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.98)';
                    setTimeout(() => {
                        item.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 20);
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}

/**
 * Accessible Screenshot Lightbox Modal (WCAG 2.2 AA compliant)
 */
function initScreenshotLightbox() {
    const lightbox = document.getElementById('screenshotLightbox');
    if (!lightbox) return;

    const lightboxImg = lightbox.querySelector('#lightboxImage');
    const lightboxCaption = lightbox.querySelector('#lightboxCaption');
    const closeBtn = lightbox.querySelector('.lightbox-btn-close');
    const prevBtn = lightbox.querySelector('.lightbox-nav-prev');
    const nextBtn = lightbox.querySelector('.lightbox-nav-next');

    let currentImages = [];
    let currentIndex = 0;
    let lastFocusedElement = null;

    // Attach click handler to all screenshot thumbnails and semantic thumbnail buttons
    document.querySelectorAll('.screenshot-thumb, .screenshot-thumb-btn').forEach(thumb => {
        thumb.addEventListener('click', (e) => {
            e.preventDefault();
            lastFocusedElement = thumb;

            const parentCard = thumb.closest('.case-study-card, .featured-case-study, .delivery-card, .card-editorial');
            const thumbsInCard = parentCard 
                ? Array.from(parentCard.querySelectorAll('.screenshot-thumb img, .screenshot-thumb-btn img'))
                : [thumb.querySelector('img')];

            currentImages = thumbsInCard.map(img => ({
                src: img.getAttribute('src') || img.src,
                alt: img.getAttribute('alt') || 'Project Screenshot Preview'
            }));

            const clickedImg = thumb.querySelector('img');
            currentIndex = thumbsInCard.indexOf(clickedImg);
            if (currentIndex === -1) currentIndex = 0;

            openLightbox();
        });
    });

    function openLightbox() {
        updateLightboxContent();
        lightbox.classList.add('is-visible');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
        lightbox.classList.remove('is-visible');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
        }
    }

    function updateLightboxContent() {
        if (!currentImages.length) return;
        const current = currentImages[currentIndex];
        if (lightboxImg) {
            lightboxImg.src = current.src;
            lightboxImg.alt = current.alt;
        }
        if (lightboxCaption) {
            lightboxCaption.textContent = current.alt + (currentImages.length > 1 ? ` (${currentIndex + 1} of ${currentImages.length})` : '');
        }

        // Hide/show navigation buttons if single image
        if (prevBtn && nextBtn) {
            const hasMultiple = currentImages.length > 1;
            prevBtn.style.display = hasMultiple ? 'flex' : 'none';
            nextBtn.style.display = hasMultiple ? 'flex' : 'none';
        }
    }

    function showNext() {
        if (currentImages.length <= 1) return;
        currentIndex = (currentIndex + 1) % currentImages.length;
        updateLightboxContent();
    }

    function showPrev() {
        if (currentImages.length <= 1) return;
        currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
        updateLightboxContent();
    }

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); showNext(); });
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); showPrev(); });

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target.classList.contains('lightbox-container') || e.target.classList.contains('lightbox-image-wrapper')) {
            closeLightbox();
        }
    });

    // Touch swipe support for mobile lightbox
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diffX = touchEndX - touchStartX;
        if (Math.abs(diffX) > 45) {
            if (diffX < 0) {
                showNext();
            } else {
                showPrev();
            }
        }
    }, { passive: true });

    // Keyboard navigation & Focus Trapping
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('is-visible')) return;

        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowRight') {
            showNext();
        } else if (e.key === 'ArrowLeft') {
            showPrev();
        } else if (e.key === 'Tab') {
            const focusables = Array.from(lightbox.querySelectorAll('button:not([style*="display: none"]), [tabindex]:not([tabindex="-1"])'));
            if (!focusables.length) return;

            const firstEl = focusables[0];
            const lastEl = focusables[focusables.length - 1];

            if (e.shiftKey && document.activeElement === firstEl) {
                e.preventDefault();
                lastEl.focus();
            } else if (!e.shiftKey && document.activeElement === lastEl) {
                e.preventDefault();
                firstEl.focus();
            }
        }
    });
}

/**
 * Contact Form validation and dynamic submission
 */
function initContactForms() {
    const contactForms = document.querySelectorAll('.consultation-form');
    contactForms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const nameInput = form.querySelector('[name="name"]') || form.querySelector('#name');
            const emailInput = form.querySelector('[name="email"]') || form.querySelector('#email');
            const phoneInput = form.querySelector('[name="phone"]') || form.querySelector('#mobile');
            const purposeInput = form.querySelector('[name="purpose"]') || form.querySelector('#purpose');
            const messageInput = form.querySelector('[name="message"]') || form.querySelector('#message');

            const name = nameInput ? nameInput.value.trim() : '';
            const email = emailInput ? emailInput.value.trim() : '';
            const phone = phoneInput ? phoneInput.value.trim() : '';
            const purpose = purposeInput ? purposeInput.value : 'General Technical Inquiry';
            const message = messageInput ? messageInput.value.trim() : '';

            if (!name || !email || !message) {
                alert('Please complete all required fields (Name, Email, and Message).');
                return;
            }

            const targetEmail = 'mayuroza3@gmail.com';
            const subject = encodeURIComponent(`[Consultation Request] ${purpose} - ${name}`);
            const body = encodeURIComponent(
                `Hello Mayur,\n\n` +
                `I would like to discuss a project / technical opportunity with you:\n\n` +
                `Name: ${name}\n` +
                `Email: ${email}\n` +
                `Phone / WhatsApp: ${phone || 'Not provided'}\n` +
                `Inquiry Scope: ${purpose}\n\n` +
                `Message / Project Details:\n` +
                `${message}\n\n` +
                `Sent from mayuroza.com`
            );

            // Open user's default email client
            window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;

            // Provide visual feedback
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<i class="fas fa-check me-2"></i> Opening Email Client...';
                submitBtn.disabled = true;
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }, 4000);
            }
        });
    });
}

/**
 * Scroll reveal with IntersectionObserver
 */
function initScrollReveal() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.reveal-on-scroll').forEach(el => {
            el.classList.add('is-revealed');
        });
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                obs.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
        observer.observe(el);
    });
}

/**
 * 8. Suppress legacy external phone number injection from old GTM container tags
 */
(function cleanupLegacyInjections() {
    function purge() {
        const legacyLinks = document.querySelectorAll('a[href*="96242"], a[href*="65729"]');
        legacyLinks.forEach(el => el.remove());
    }
    purge();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', purge);
    }
    window.addEventListener('load', purge);
    if (typeof MutationObserver !== 'undefined') {
        const observer = new MutationObserver(() => {
            const el = document.querySelector('a[href*="96242"], a[href*="65729"]');
            if (el) el.remove();
        });
        const target = document.body || document.documentElement;
        if (target) {
            observer.observe(target, { childList: true, subtree: true });
            // Disconnect after 4 seconds to free main-thread resources
            setTimeout(() => observer.disconnect(), 4000);
        }
    }
})();
