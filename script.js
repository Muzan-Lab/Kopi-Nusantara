/* ============================================
   KOPI NUSANTARA — Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // ── Cache DOM Elements ──
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const menuGrid = document.getElementById('menuGrid');
    const contactForm = document.getElementById('contactForm');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const menuCards = document.querySelectorAll('.menu-card');
    const navAnchors = document.querySelectorAll('.nav-links a');

    // ═══════════════════════════════════════
    // NAVBAR — Scroll effect
    // ═══════════════════════════════════════
    let lastScrollY = 0;
    let ticking = false;

    function updateNavbar() {
        const scrollY = window.scrollY;

        if (scrollY > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScrollY = scrollY;
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateNavbar);
            ticking = true;
        }
    });

    // ═══════════════════════════════════════
    // HAMBURGER — Mobile menu toggle
    // ═══════════════════════════════════════
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
        document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });

    // Close mobile menu when clicking a nav link
    navAnchors.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (navLinks.classList.contains('open') &&
            !navLinks.contains(e.target) &&
            !hamburger.contains(e.target)) {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
            document.body.style.overflow = '';
        }
    });

    // ═══════════════════════════════════════
    // ACTIVE NAV LINK — Highlight on scroll
    // ═══════════════════════════════════════
    const sections = document.querySelectorAll('section[id]');

    function updateActiveNav() {
        const scrollY = window.scrollY + 120;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                navAnchors.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav);
    updateActiveNav();

    // ═══════════════════════════════════════
    // MENU TABS — Category filtering
    // ═══════════════════════════════════════
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active tab
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const selectedCategory = btn.dataset.tab;

            // Filter menu cards with animation
            menuCards.forEach((card, index) => {
                const cardCategory = card.dataset.category;

                if (cardCategory === selectedCategory) {
                    card.style.display = '';
                    card.classList.remove('fade-in');
                    // Trigger reflow to restart animation
                    void card.offsetWidth;
                    card.classList.add('fade-in');
                    // Stagger the animation
                    card.style.animationDelay = `${index * 0.08}s`;
                } else {
                    card.style.display = 'none';
                    card.classList.remove('fade-in');
                }
            });
        });
    });

    // ═══════════════════════════════════════
    // SCROLL REVEAL — Intersection Observer
    // ═══════════════════════════════════════
    const revealElements = document.querySelectorAll(
        '.about-grid, .feature-card, .menu-card, .bento-item, ' +
        '.testimonial-card, .cta-content, .contact-item, .contact-form, ' +
        '.section-label, .section-title, .about-stats'
    );

    // Add reveal class to elements
    revealElements.forEach(el => {
        el.classList.add('reveal');
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add small stagger delay based on element position among siblings
                const siblings = entry.target.parentElement.children;
                const siblingIndex = Array.from(siblings).indexOf(entry.target);
                const delay = Math.min(siblingIndex * 80, 300);

                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);

                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ═══════════════════════════════════════
    // COUNTER ANIMATION — Stats numbers
    // ═══════════════════════════════════════
    const statNumbers = document.querySelectorAll('.stat-number');

    function animateCounter(el) {
        const text = el.textContent;
        const match = text.match(/^(\d+)/);
        if (!match) return;

        const target = parseInt(match[1]);
        const suffix = text.replace(match[1], '');
        const duration = 1500;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);

            el.textContent = current + suffix;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = text; // Restore original (with + signs etc.)
            }
        }

        requestAnimationFrame(update);
    }

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(el => counterObserver.observe(el));

    // Also animate the badge number
    const badgeNumber = document.querySelector('.badge-number');
    if (badgeNumber) {
        counterObserver.observe(badgeNumber);
    }

    // ═══════════════════════════════════════
    // CONTACT FORM — Submission handler
    // ═══════════════════════════════════════
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Get form data
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData.entries());

        // Simple validation
        if (!data.name || !data.email || !data.subject || !data.message) {
            showToast('⚠️ Mohon lengkapi semua field!', 'error');
            return;
        }

        // Simulate form submission
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Mengirim...';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';

        setTimeout(() => {
            showToast('✅ Pesan berhasil dikirim! Terima kasih.');
            contactForm.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            submitBtn.style.opacity = '1';
        }, 1200);
    });

    // ═══════════════════════════════════════
    // TOAST NOTIFICATION
    // ═══════════════════════════════════════
    function showToast(message) {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        // Trigger show animation
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        // Auto-hide
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3500);
    }

    // ═══════════════════════════════════════
    // SMOOTH SCROLL — For anchor links
    // ═══════════════════════════════════════
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            e.preventDefault();
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                const navHeight = navbar.offsetHeight;
                const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ═══════════════════════════════════════
    // PARALLAX — Subtle hero background shift
    // ═══════════════════════════════════════
    const hero = document.querySelector('.hero');

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const scrollY = window.scrollY;
                if (scrollY < window.innerHeight) {
                    const shift = scrollY * 0.3;
                    hero.style.backgroundPositionY = `${shift}px`;
                }
            });
        }
    });

    // ═══════════════════════════════════════
    // GALLERY — Hover tilt effect
    // ═══════════════════════════════════════
    const galleryItems = document.querySelectorAll('.bento-item');

    galleryItems.forEach(item => {
        item.addEventListener('mousemove', (e) => {
            const rect = item.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;

            item.style.transform = `translateY(-4px) scale(1.015) perspective(600px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
        });

        item.addEventListener('mouseleave', () => {
            item.style.transform = '';
        });
    });

    // ═══════════════════════════════════════
    // KEYBOARD — Escape to close mobile menu
    // ═══════════════════════════════════════
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('open')) {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
            document.body.style.overflow = '';
        }
    });
});
