'use strict';

/* ============================================================
   SANKET PORTFOLIO — script.js
   Clean, bug-free, fully commented
   ============================================================ */


/* ============================================================
   UTILITIES
   ============================================================ */

/** Throttle: prevents a function from firing more than once per `limit` ms */
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}

/** Debounce: delays calling a function until after `wait` ms of inactivity */
function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

/** Safe querySelector — returns null instead of throwing */
function qs(selector, parent = document) {
    return parent.querySelector(selector);
}

/** Safe querySelectorAll — always returns an array */
function qsa(selector, parent = document) {
    return [...parent.querySelectorAll(selector)];
}


/* ============================================================
   1. ANIMATED LIGHT-THEME WELCOME ENTRY GATE
   ============================================================ */
const welcomeGate        = document.getElementById('welcomeGate');
const wgShell            = qs('.wg-shell');
const welcomeGateForm    = document.getElementById('welcomeGateForm');
const visitorNameInput   = document.getElementById('visitorNameInput');
const wgErrorMsg         = document.getElementById('wgErrorMsg');
const enterPortfolioBtn  = document.getElementById('enterPortfolioBtn');
const skipGateBtn        = document.getElementById('skipGateBtn');
const wgLiveVisitorName  = document.getElementById('wgLiveVisitorName');
const wgLiveVisitorRole  = document.getElementById('wgLiveVisitorRole');
const wgDotMatrix        = document.getElementById('wgDotMatrix');
const heroHandwritten    = qs('.hero-handwritten');

let selectedVisitorRole = 'Recruiter';

// Populate 36-cell animated QA Activity Dot Matrix with staggered wave delay
if (wgDotMatrix) {
    const levels = [0, 1, 2, 1, 3, 2, 4, 2, 1, 3, 4, 2,
                    1, 2, 4, 3, 2, 1, 3, 4, 2, 2, 3, 4,
                    2, 3, 1, 4, 3, 2, 4, 3, 4, 1, 2, 4];
    wgDotMatrix.innerHTML = levels
        .map((lvl, idx) => `<span class="wg-dot-cell ${lvl > 0 ? 'lvl-' + lvl : ''}" style="animation-delay:${((idx % 12) * 0.12).toFixed(2)}s"></span>`)
        .join('');
}

// Subtle 3D tilt on welcome gate right-panel cards
const wgCardsStack = qs('.wg-cards-stack');
if (wgCardsStack && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const wgRight = document.getElementById('wgRightPanel');
    if (wgRight) {
        wgRight.addEventListener('mousemove', (e) => {
            const rect = wgRight.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            wgCardsStack.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
        });
        wgRight.addEventListener('mouseleave', () => {
            wgCardsStack.style.transform = '';
        });
    }
}

function personalizePortfolio(name, role) {
    const cleanName = (name || '').trim();
    if (heroHandwritten) {
        heroHandwritten.textContent = cleanName
            ? `Hi ${cleanName}, I'm`
            : `Hi there, I'm`;
    }
    const termBody = document.getElementById('terminalBody');
    if (termBody && cleanName && !termBody.dataset.personalized) {
        termBody.dataset.personalized = '1';
        const p = document.createElement('p');
        p.className = 't-out t-info';
        p.textContent = `✓ Welcome ${cleanName}${role ? ' (' + role + ')' : ''}!`;
        termBody.appendChild(p);
    }
}

function openWelcomeGate() {
    if (!welcomeGate) return;
    document.body.style.overflow = 'hidden';
    welcomeGate.classList.remove('gate-hidden');
    if (wgShell) {
        wgShell.classList.remove('split-open');
        setTimeout(() => wgShell.classList.add('split-open'), 750);
    }
    if (visitorNameInput) {
        setTimeout(() => visitorNameInput.focus(), 400);
    }
}

function closeWelcomeGate(name, role) {
    if (!welcomeGate) return;
    const finalName = (name || '').trim();
    sessionStorage.setItem('sanket_visitor_name', finalName || 'Guest');
    sessionStorage.setItem('sanket_visitor_role', role || 'Guest');
    personalizePortfolio(finalName, role);

    welcomeGate.classList.add('gate-hidden');
    document.body.style.overflow = '';

    // Trigger cinematic Hero landing animation + re-run hero counters
    document.body.classList.remove('portfolio-entering');
    void document.body.offsetWidth;
    document.body.classList.add('portfolio-entering');
    qsa('#home [data-count]').forEach(el => {
        const target = parseInt(el.getAttribute('data-count'), 10);
        if (!isNaN(target) && typeof animateCounter === 'function') {
            animateCounter(el, target, 1400);
        }
    });

    setTimeout(() => {
        if (typeof showToast === 'function') {
            showToast(
                finalName ? `Welcome, ${finalName}! Enjoy exploring.` : 'Welcome! Exploring as Guest.',
                'fa-sparkles'
            );
        }
    }, 350);
}

if (welcomeGate) {
    const storedName = sessionStorage.getItem('sanket_visitor_name');
    const storedRole = sessionStorage.getItem('sanket_visitor_role');

    if (storedName) {
        welcomeGate.classList.add('gate-hidden');
        document.body.style.overflow = '';
        personalizePortfolio(storedName === 'Guest' ? '' : storedName, storedRole);
    } else {
        openWelcomeGate();
    }

    // Role chip selection
    qsa('.wg-role-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            qsa('.wg-role-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            selectedVisitorRole = chip.getAttribute('data-role') || 'Guest';
            if (wgLiveVisitorRole) wgLiveVisitorRole.textContent = selectedVisitorRole;
            if (wgShell) wgShell.classList.add('split-open');
        });
    });

    // Live preview typing
    if (visitorNameInput) {
        visitorNameInput.addEventListener('focus', () => {
            if (wgShell) wgShell.classList.add('split-open');
        });
        visitorNameInput.addEventListener('input', (e) => {
            const val = e.target.value.trim();
            if (wgLiveVisitorName) {
                wgLiveVisitorName.textContent = val ? `${val} ✨` : 'You ✨';
            }
            if (wgErrorMsg) wgErrorMsg.textContent = '';
            const wrap = visitorNameInput.closest('.wg-input-wrap');
            if (wrap) wrap.classList.remove('shake');
        });
    }

    // Form submit
    if (welcomeGateForm) {
        welcomeGateForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = visitorNameInput ? visitorNameInput.value.trim() : '';

            if (!val) {
                const wrap = visitorNameInput ? visitorNameInput.closest('.wg-input-wrap') : null;
                if (wrap) {
                    wrap.classList.remove('shake');
                    void wrap.offsetWidth;
                    wrap.classList.add('shake');
                }
                if (wgErrorMsg) wgErrorMsg.textContent = 'Please enter your name to continue (or click Continue as Guest).';
                if (visitorNameInput) visitorNameInput.focus();
                return;
            }

            if (enterPortfolioBtn) {
                enterPortfolioBtn.classList.add('success');
                enterPortfolioBtn.innerHTML = `<i class="fa-solid fa-check"></i> <span>Welcome, ${val.replace(/</g, '&lt;')}!</span>`;
            }

            setTimeout(() => {
                closeWelcomeGate(val, selectedVisitorRole);
                setTimeout(() => {
                    if (enterPortfolioBtn) {
                        enterPortfolioBtn.classList.remove('success');
                        enterPortfolioBtn.innerHTML = `<span>Enter Portfolio</span> <i class="fa-solid fa-arrow-right"></i>`;
                    }
                }, 600);
            }, 420);
        });
    }

    // Skip as Guest
    if (skipGateBtn) {
        skipGateBtn.addEventListener('click', () => {
            closeWelcomeGate('', 'Guest');
        });
    }
}


/* ============================================================
   2. SCROLL PROGRESS BAR
   ============================================================ */
const scrollProgressBar = document.getElementById('scrollProgressBar');

if (scrollProgressBar) {
    window.addEventListener('scroll', throttle(() => {
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0;
        scrollProgressBar.style.width = Math.min(scrolled, 100) + '%';
    }, 10), { passive: true });
}


/* ============================================================
   3. NAVBAR — scroll shadow
   ============================================================ */
const navbar = document.getElementById('navbar');

if (navbar) {
    window.addEventListener('scroll', throttle(() => {
        navbar.classList.toggle('scrolled', window.scrollY > 30);
    }, 100), { passive: true });
}


/* ============================================================
   4. HAMBURGER MENU
   ============================================================ */
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navMenu');

if (hamburger && navMenu) {

    // Toggle menu open/close
    hamburger.addEventListener('click', (e) => {
        e.stopPropagation(); // ✅ FIXED: prevent click-outside firing
        const isOpen = navMenu.classList.toggle('active');
        hamburger.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close when a nav link is clicked
    qsa('.nav-link', navMenu).forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        });
    });

    // Close when clicking outside the navbar
    document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target) && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        }
    });
}


/* ============================================================
   4.1 — Close mobile menu on window resize (to desktop)
   ============================================================ */
window.addEventListener('resize', debounce(() => {
    if (window.innerWidth > 1024 && navMenu && hamburger) {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
    }
}, 150));


/* ============================================================
   5. SMOOTH SCROLL (for all anchor links)
   ============================================================ */
qsa('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#' || targetId.length <= 1) return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();

        // Offset based on screen size (smaller navbar on mobile)
        const navHeight = navbar ? navbar.offsetHeight : 100;
        const offset = window.innerWidth <= 768 ? 20 : 30;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight - offset;

        window.scrollTo({ top, behavior: 'smooth' });
    });
});


/* ============================================================
   6. SCROLL SPY — highlights active nav link
   ============================================================ */
const spySections = qsa('section[id]');
const navLinks    = qsa('.nav-link');
let   spyTicking  = false;

function updateScrollSpy() {
    const navHeight = navbar ? navbar.offsetHeight : 100;
    const scrollPos = window.scrollY + navHeight + 60;
    let current = '';

    spySections.forEach(section => {
        if (scrollPos >= section.offsetTop) {
            current = section.getAttribute('id');
        }
    });

    // Default to home if at top
    if (!current && window.scrollY < 100) {
        current = 'home';
    }

    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
}

window.addEventListener('scroll', () => {
    if (!spyTicking) {
        requestAnimationFrame(() => {
            updateScrollSpy();
            spyTicking = false;
        });
        spyTicking = true;
    }
}, { passive: true });

// Run once on page load
updateScrollSpy();


/* ============================================================
   7. ANIMATED COUNTERS
   ============================================================ */
function animateCounter(el, target, duration = 2000) {
    const startTime = performance.now();

    function update(now) {
        const elapsed  = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.floor(eased * target);

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            el.textContent = target;
        }
    }
    requestAnimationFrame(update);
}

const counters = qsa('[data-count]');
const countersAnimated = new WeakSet(); // ✅ FIXED: track per-counter

if (counters.length > 0) {
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersAnimated.has(entry.target)) {
                countersAnimated.add(entry.target);
                const target = parseInt(entry.target.getAttribute('data-count'), 10);
                if (!isNaN(target)) {
                    animateCounter(entry.target, target);
                }
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    counters.forEach(counter => counterObserver.observe(counter));
}


/* ============================================================
   8. LIVE TIME (IST)
   ============================================================ */
function updateLiveTime() {
    const el = document.getElementById('liveTime');
    if (!el) return;

    // Convert to IST (UTC+5:30)
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utc + istOffset);

    const h = String(ist.getHours()).padStart(2, '0');
    const m = String(ist.getMinutes()).padStart(2, '0');
    el.textContent = `${h}:${m} IST`;
}

updateLiveTime();
setInterval(updateLiveTime, 30000); // update every 30s


/* ============================================================
   9. FADE-IN ON SCROLL (Intersection Observer)
   ============================================================ */
const fadeSelectors = [
    '.hex-card', '.skill-cat-pill',
    '.exp-flip-card', '.proj-creative',
    '.cm-card', '.fact-pill', '.roadmap-node',
    '.node-card', '.skill-level-card', '.tool-master',
    '.impact-card', '.reach-tile', '.ptag', '.mj-step',
    '.ln-item', '.achievement-item'
];

const fadeElements = qsa(fadeSelectors.join(', '));

if (fadeElements.length > 0) {
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('visible'), i * 60);
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    fadeElements.forEach(el => {
        el.classList.add('fade-up');
        fadeObserver.observe(el);
    });
}


/* ============================================================
   10. SCROLL-TO-TOP BUTTON
   ============================================================ */
const scrollTopBtn = document.getElementById('scrollTop');

if (scrollTopBtn) {
    window.addEventListener('scroll', throttle(() => {
        scrollTopBtn.classList.toggle('show', window.scrollY > 400);
    }, 200), { passive: true });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}


/* ============================================================
   11. CONTACT FORM SUBMIT (Web3Forms)
   ============================================================ */
const contactForm = document.getElementById('contactForm');
const formResult  = document.getElementById('formResult');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Sync "What do you need?" checkboxes outside the form into hidden input
        const inquiryInput = document.getElementById('inquiryTypeInput');
        if (inquiryInput) {
            const checkedNeeds = qsa('input[name="need"]:checked').map(cb => cb.value);
            inquiryInput.value = checkedNeeds.length > 0 ? checkedNeeds.join(', ') : 'General Inquiry';
        }

        const btn      = contactForm.querySelector('[type="submit"]');
        const origHTML = btn ? btn.innerHTML : '';
        const formData = new FormData(contactForm);
        const json     = JSON.stringify(Object.fromEntries(formData));

        // Show loading state
        if (btn) {
            btn.innerHTML = '<i class="fa-solid fa-spinner"></i> <span>Sending...</span>';
            btn.disabled  = true;
        }

        if (formResult) {
            formResult.className   = 'form-result show loading';
            formResult.textContent = '⏳ Sending your message...';
        }

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: json
            });

            const result = await response.json();

            if (response.status === 200) {
                // ✅ SUCCESS
                if (formResult) {
                    formResult.className = 'form-result show success';
                    formResult.innerHTML = '✅ Message sent successfully! I\'ll get back to you within 24 hours.';
                }
                if (btn) {
                    btn.innerHTML = '<i class="fa-solid fa-check"></i> <span>Sent!</span>';
                }
                contactForm.reset();
            } else {
                // ❌ SERVER ERROR
                console.log('Web3Forms Error:', result);
                if (formResult) {
                    formResult.className = 'form-result show error';
                    formResult.innerHTML = '❌ ' + (result.message || 'Something went wrong. Please try again.');
                }
                if (btn) btn.innerHTML = origHTML;
            }
        } catch (error) {
            // ❌ NETWORK ERROR
            console.error('Form submission failed:', error);
            if (formResult) {
                formResult.className = 'form-result show error';
                formResult.innerHTML = '❌ Network error. Please check your internet connection.';
            }
            if (btn) btn.innerHTML = origHTML;
        } finally {
            // Reset button after 3 seconds
            setTimeout(() => {
                if (btn) {
                    btn.innerHTML = origHTML;
                    btn.disabled  = false;
                }
            }, 3000);

            // Hide result message after 6 seconds
            setTimeout(() => {
                if (formResult) {
                    formResult.classList.remove('show');
                }
            }, 6000);
        }
    });
}


/* ============================================================
   12. FOOTER — CURRENT YEAR
   ============================================================ */
const yearEl = document.getElementById('currentYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();


/* ============================================================
   13. CUSTOM CURSOR (desktop only)
   ============================================================ */
const cursorDot  = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');

if (cursorDot && cursorRing && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let mouseX = 0, mouseY = 0;
    let ringX  = 0, ringY  = 0;
    let rafId  = null;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });

    function animateRing() {
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;
        cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
        rafId = requestAnimationFrame(animateRing);
    }
    animateRing();

    // Enlarge ring on interactive elements
    qsa('a, button, .hex-card, .roadmap-node, .reach-tile, .pft-btn, .tool-icon, .tool-master, .ptag, .fact-pill').forEach(el => {
        el.addEventListener('mouseenter', () => cursorRing.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover'));
    });

    // Pause ring animation when window loses focus (performance)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            cancelAnimationFrame(rafId);
        } else {
            animateRing();
        }
    });
}


/* ============================================================
   14. EDUCATION TRACKER BAR ANIMATION
   ============================================================ */
const trackerFill = qs('.tracker-fill');

if (trackerFill) {
    const trackerObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = trackerFill.getAttribute('data-fill') || '0';
                trackerFill.style.width = target + '%';
                trackerObserver.disconnect();
            }
        });
    }, { threshold: 0.3 });

    trackerObserver.observe(trackerFill);
}


/* ============================================================
   15. SKILL LEVEL BARS ANIMATION
   ============================================================ */
const slcFills = qsa('.slc-fill');
let   slcStarted = false;

if (slcFills.length > 0) {
    const slcObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !slcStarted) {
                slcStarted = true;
                slcFills.forEach((fill, i) => {
                    setTimeout(() => {
                        const target = fill.getAttribute('data-fill') || '0';
                        fill.style.width = target + '%';
                    }, i * 150);
                });
                slcObserver.disconnect();
            }
        });
    }, { threshold: 0.3 });

    slcObserver.observe(slcFills[0]);
}


/* ============================================================
   16. LEARNING NOW BARS (ln-fill)
   ============================================================ */
const lnFills   = qsa('.ln-fill');
let   lnStarted = false;

if (lnFills.length > 0) {
    const lnObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !lnStarted) {
                lnStarted = true;
                lnFills.forEach((fill, i) => {
                    // Capture original width from inline style
                    const originalWidth = fill.style.width || '0%';
                    fill.style.width = '0%';
                    setTimeout(() => { 
                        fill.style.width = originalWidth; 
                    }, i * 200 + 300);
                });
                lnObserver.disconnect();
            }
        });
    }, { threshold: 0.3 });

    lnObserver.observe(lnFills[0]);
}


/* ============================================================
   17. FAQ ACCORDION (one open at a time)
   ============================================================ */
qsa('.faq-item').forEach(item => {
    item.addEventListener('toggle', () => {
        if (item.open) {
            qsa('.faq-item').forEach(other => {
                if (other !== item && other.open) other.open = false;
            });
        }
    });
});


/* ============================================================
   18. PROJECT FILTER TABS
   ============================================================ */
const pftBtns   = qsa('.pft-btn');
const projCards = qsa('.proj-creative');

if (pftBtns.length > 0 && projCards.length > 0) {
    pftBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            pftBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter') || 'all';

            projCards.forEach(card => {
                const category = card.getAttribute('data-category') || '';
                const show = filter === 'all' || category.includes(filter);

                if (show) {
                    card.classList.remove('hidden');
                    requestAnimationFrame(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    });
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.92)';
                    setTimeout(() => card.classList.add('hidden'), 300);
                }
            });
        });
    });
}


/* ============================================================
   19. TOAST NOTIFICATIONS
   ============================================================ */
function showToast(message, icon = 'fa-circle-check') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        toast.style.transition = 'all 0.25s ease';
        setTimeout(() => toast.remove(), 260);
    }, 2800);
}


/* ============================================================
   20. COMMAND PALETTE / QUICK SEARCH (Ctrl+K / Search Button)
   ============================================================ */
const searchBtn  = document.getElementById('searchBtn');
const cmdModal   = document.getElementById('cmdModal');
const cmdInput   = document.getElementById('cmdInput');
const cmdResults = document.getElementById('cmdResults');

const commandItems = [
    { title: 'Home', sub: 'Hero, live QA terminal & stats', badge: 'Section', icon: 'fa-house', action: () => scrollToSection('home') },
    { title: 'About Me', sub: 'Background, ID card & quick facts', badge: 'Section', icon: 'fa-user', action: () => scrollToSection('about') },
    { title: 'Skills & Toolkit', sub: 'Manual, API, Mobile, Jira, Postman, MySQL', badge: 'Section', icon: 'fa-bolt', action: () => scrollToSection('skills') },
    { title: 'Work Experience', sub: 'PhiBonacci Solutions & QA journey', badge: 'Section', icon: 'fa-briefcase', action: () => scrollToSection('experience') },
    { title: 'Education & Growth', sub: 'Academic roadmap & learning tracker', badge: 'Section', icon: 'fa-graduation-cap', action: () => scrollToSection('education') },
    { title: 'Projects Tested', sub: 'Forex, E-Learning & Telecom QA case studies', badge: 'Section', icon: 'fa-folder-open', action: () => scrollToSection('projects') },
    { title: 'Contact Sanket', sub: 'Send a message, WhatsApp or email', badge: 'Section', icon: 'fa-paper-plane', action: () => scrollToSection('contact') },
    { title: 'Download Resume (PDF)', sub: 'Sanket_Brahmbhatt_Resume.pdf', badge: 'Action', icon: 'fa-file-arrow-down', action: () => {
        const a = document.createElement('a');
        a.href = 'assets/resume/Sanket_Resume.pdf';
        a.download = 'Sanket_Brahmbhatt_Resume.pdf';
        a.click();
        showToast('Downloading Resume PDF...', 'fa-download');
    }},
    { title: 'Copy Email Address', sub: 'sanketbarot3901@gmail.com', badge: 'Action', icon: 'fa-copy', action: () => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText('sanketbarot3901@gmail.com');
            showToast('Email copied to clipboard!', 'fa-copy');
        }
    }},
    { title: 'Replay Welcome Gate', sub: 'Open animated visitor name entry screen', badge: 'Action', icon: 'fa-wand-magic-sparkles', action: () => {
        sessionStorage.removeItem('sanket_visitor_name');
        openWelcomeGate();
    }}
];

function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const navHeight = navbar ? navbar.offsetHeight : 100;
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;
    window.scrollTo({ top, behavior: 'smooth' });
}

let cmdSelectedIndex = 0;
let filteredCmds = [...commandItems];

function renderCmdResults(query = '') {
    if (!cmdResults) return;
    const q = query.trim().toLowerCase();
    filteredCmds = q
        ? commandItems.filter(item =>
            item.title.toLowerCase().includes(q) ||
            item.sub.toLowerCase().includes(q) ||
            item.badge.toLowerCase().includes(q))
        : [...commandItems];

    cmdSelectedIndex = 0;

    if (filteredCmds.length === 0) {
        cmdResults.innerHTML = '<div class="cmd-empty">No matching sections or actions found.</div>';
        return;
    }

    cmdResults.innerHTML = filteredCmds.map((item, idx) => `
        <button type="button" class="cmd-item ${idx === 0 ? 'selected' : ''}" data-cmd-idx="${idx}">
            <div class="cmd-item-left">
                <span class="cmd-item-icon"><i class="fa-solid ${item.icon}"></i></span>
                <div>
                    <span class="cmd-item-title">${item.title}</span>
                    <span class="cmd-item-sub">${item.sub}</span>
                </div>
            </div>
            <span class="cmd-item-badge">${item.badge}</span>
        </button>
    `).join('');

    qsa('.cmd-item', cmdResults).forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-cmd-idx'), 10);
            executeCmd(idx);
        });
    });
}

function executeCmd(idx) {
    const item = filteredCmds[idx];
    if (!item) return;
    closeCmdModal();
    item.action();
}

function openCmdModal() {
    if (!cmdModal) return;
    cmdModal.classList.add('open');
    cmdModal.setAttribute('aria-hidden', 'false');
    renderCmdResults('');
    if (cmdInput) {
        cmdInput.value = '';
        setTimeout(() => cmdInput.focus(), 40);
    }
}

function closeCmdModal() {
    if (!cmdModal) return;
    cmdModal.classList.remove('open');
    cmdModal.setAttribute('aria-hidden', 'true');
}

if (searchBtn) {
    searchBtn.addEventListener('click', openCmdModal);
}

if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
        if (e.target === cmdModal) closeCmdModal();
    });
}

if (cmdInput) {
    cmdInput.addEventListener('input', (e) => renderCmdResults(e.target.value));
    cmdInput.addEventListener('keydown', (e) => {
        if (filteredCmds.length === 0) return;
        const items = qsa('.cmd-item', cmdResults);
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            cmdSelectedIndex = (cmdSelectedIndex + 1) % filteredCmds.length;
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            cmdSelectedIndex = (cmdSelectedIndex - 1 + filteredCmds.length) % filteredCmds.length;
        } else if (e.key === 'Enter') {
            e.preventDefault();
            executeCmd(cmdSelectedIndex);
            return;
        }
        items.forEach((el, i) => el.classList.toggle('selected', i === cmdSelectedIndex));
        if (items[cmdSelectedIndex]) {
            items[cmdSelectedIndex].scrollIntoView({ block: 'nearest' });
        }
    });
}

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdModal && cmdModal.classList.contains('open')) {
            closeCmdModal();
        } else {
            openCmdModal();
        }
    } else if (e.key === 'Escape') {
        closeCmdModal();
        closeCaseModal();
    }
});


/* ============================================================
   22. INTERACTIVE QA TERMINAL
   ============================================================ */
const terminalForm  = document.getElementById('terminalForm');
const terminalInput = document.getElementById('terminalInput');
const terminalBody  = document.getElementById('terminalBody');

function appendTerminalLine(text, cls = 't-out') {
    if (!terminalBody) return;
    const p = document.createElement('p');
    p.className = cls;
    p.textContent = text;
    terminalBody.appendChild(p);
    terminalBody.scrollTop = terminalBody.scrollHeight;
}

function runTerminalCommand(rawCmd) {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd || !terminalBody) return;

    const cmdLine = document.createElement('p');
    cmdLine.className = 't-line';
    cmdLine.innerHTML = `<span class="t-prompt">$</span> ${cmd.replace(/</g, '&lt;')}`;
    terminalBody.appendChild(cmdLine);

    switch (cmd) {
        case 'help':
            appendTerminalLine('Commands: whoami, skills, projects, run-tests, contact, clear', 't-info');
            break;
        case 'whoami':
            appendTerminalLine('Sanket Brahmbhatt — QA Manual Tester (3+ yrs, Ahmedabad, IN)', 't-out');
            break;
        case 'skills':
            appendTerminalLine('Manual QA • API (Postman/Swagger) • Mobile (iOS/Android) • Jira • MySQL', 't-purple');
            break;
        case 'projects':
            appendTerminalLine('1. Forex Trading App (150+ bugs) | 2. E-Learning (200+ bugs) | 3. Telecom (100+ bugs)', 't-orange');
            break;
        case 'contact':
            appendTerminalLine('Email: sanketbarot3901@gmail.com | Phone: +91 7487980840', 't-green');
            break;
        case 'run-tests':
            appendTerminalLine('▶ Running QA Smoke & Regression Suite...', 't-info');
            setTimeout(() => appendTerminalLine('  ✓ [API] Postman Auth & Payment endpoints — 24/24 passed', 't-green'), 280);
            setTimeout(() => appendTerminalLine('  ✓ [WEB] Cross-browser responsive checks — 18/18 passed', 't-green'), 560);
            setTimeout(() => appendTerminalLine('  ✓ [MOBILE] Android & iOS UAT flows — 15/15 passed (0 blockers)', 't-green'), 840);
            break;
        case 'clear':
            terminalBody.innerHTML = '';
            break;
        default:
            appendTerminalLine(`Command not found: "${cmd}". Type "help" for commands.`, 't-orange');
    }
    terminalBody.scrollTop = terminalBody.scrollHeight;
}

if (terminalForm && terminalInput) {
    terminalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        runTerminalCommand(terminalInput.value);
        terminalInput.value = '';
    });
}

qsa('.t-chip').forEach(chip => {
    chip.addEventListener('click', () => {
        const cmd = chip.getAttribute('data-cmd');
        if (cmd) runTerminalCommand(cmd);
    });
});


/* ============================================================
   23. QA CASE STUDY MODAL
   ============================================================ */
const caseModal        = document.getElementById('caseModal');
const caseModalContent = document.getElementById('caseModalContent');
const caseCloseBtn     = document.getElementById('caseCloseBtn');

const caseStudies = {
    forex: {
        badge: 'FINTECH • WEB, MOBILE & API',
        title: 'Forex Trading Application',
        subtitle: 'End-to-end manual, API, and cross-platform QA for real-time trading & payment workflows.',
        metrics: [
            { val: '150+', label: 'Bugs Caught' },
            { val: '300+', label: 'Test Cases' },
            { val: '6', label: 'Clean Releases' }
        ],
        severity: { crit: 22, maj: 48, min: 30 },
        findings: [
            'Validated real-time WebSocket rate updates & order execution edge cases under network throttling.',
            'Tested REST APIs in Postman & Swagger for deposit, withdrawal, and KYC verification flows.',
            'Verified cross-device UI parity across Android, iOS, and desktop Chrome/Safari.'
        ]
    },
    elearning: {
        badge: 'EDTECH • WEB & UAT',
        title: 'E-Learning Platform',
        subtitle: 'Comprehensive functional, payment gateway, and multimedia regression testing.',
        metrics: [
            { val: '200+', label: 'Bugs Caught' },
            { val: '400+', label: 'Test Cases' },
            { val: '99.2%', label: 'UAT Pass Rate' }
        ],
        severity: { crit: 18, maj: 52, min: 30 },
        findings: [
            'Executed end-to-end checkout & payment gateway failure/retry scenarios to prevent duplicate charges.',
            'Tested adaptive video playback, quiz timers, and progress persistence across browser sessions.',
            'Managed sprint bug lifecycles and UAT sign-offs in Jira & ClickUp.'
        ]
    },
    telecom: {
        badge: 'TELECOM • WEB, ANDROID & DATA',
        title: 'Telecom Service App',
        subtitle: 'Recharge, billing accuracy, and MySQL database validation across high-volume plans.',
        metrics: [
            { val: '100+', label: 'Bugs Caught' },
            { val: '250+', label: 'Test Cases' },
            { val: '100%', label: 'Billing Accuracy' }
        ],
        severity: { crit: 25, maj: 45, min: 30 },
        findings: [
            'Wrote MySQL queries to verify recharge deductions, plan validity dates, and invoice totals.',
            'Tested promo-code stacking, plan upgrade/downgrade edge cases, and API error handling.',
            'Performed regression suites prior to major Android & Web production releases.'
        ]
    }
};

function openCaseModal(key) {
    const data = caseStudies[key];
    if (!data || !caseModal || !caseModalContent) return;

    caseModalContent.innerHTML = `
        <span class="case-badge">${data.badge}</span>
        <h3 id="caseModalTitle">${data.title}</h3>
        <p class="case-subtitle">${data.subtitle}</p>
        <div class="case-metrics-grid">
            ${data.metrics.map(m => `
                <div class="case-metric-box">
                    <strong>${m.val}</strong>
                    <span>${m.label}</span>
                </div>
            `).join('')}
        </div>
        <div class="case-section-title">Bug Severity Distribution</div>
        <div class="severity-bar" role="img" aria-label="Critical ${data.severity.crit}%, Major ${data.severity.maj}%, Minor ${data.severity.min}%">
            <div class="sev-crit" style="width:${data.severity.crit}%"></div>
            <div class="sev-maj" style="width:${data.severity.maj}%"></div>
            <div class="sev-min" style="width:${data.severity.min}%"></div>
        </div>
        <div class="severity-legend">
            <span class="sev-dot-crit">Critical (${data.severity.crit}%)</span>
            <span class="sev-dot-maj">Major (${data.severity.maj}%)</span>
            <span class="sev-dot-min">Minor (${data.severity.min}%)</span>
        </div>
        <div class="case-section-title">Key QA Highlights</div>
        <ul class="case-findings">
            ${data.findings.map(f => `<li>${f}</li>`).join('')}
        </ul>
    `;

    caseModal.classList.add('open');
    caseModal.setAttribute('aria-hidden', 'false');
}

function closeCaseModal() {
    if (!caseModal) return;
    caseModal.classList.remove('open');
    caseModal.setAttribute('aria-hidden', 'true');
}

qsa('.proj-case-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        openCaseModal(btn.getAttribute('data-project'));
    });
});

if (caseCloseBtn) {
    caseCloseBtn.addEventListener('click', closeCaseModal);
}

if (caseModal) {
    caseModal.addEventListener('click', (e) => {
        if (e.target === caseModal) closeCaseModal();
    });
}


/* ============================================================
   20. NEWSLETTER FORM (Web3Forms)
   ============================================================ */
const newsletterForm = document.getElementById('newsletterForm');

if (newsletterForm) {
    newsletterForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btn      = newsletterForm.querySelector('button[type="submit"]');
        const origHTML = btn ? btn.innerHTML : '';
        const formData = new FormData(newsletterForm);
        const json     = JSON.stringify(Object.fromEntries(formData));

        if (btn) {
            btn.innerHTML = '<i class="fa-solid fa-spinner"></i> Sending...';
            btn.disabled  = true;
        }

        try {
            const res = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json', 
                    'Accept': 'application/json' 
                },
                body: json
            });

            const result = await res.json();

            if (res.status === 200) {
                if (btn) btn.innerHTML = '<i class="fa-solid fa-check"></i> Subscribed!';
                newsletterForm.reset();
            } else {
                console.log('Newsletter Error:', result);
                if (btn) btn.innerHTML = '<i class="fa-solid fa-xmark"></i> Failed';
            }
        } catch (err) {
            console.error('Newsletter Error:', err);
            if (btn) btn.innerHTML = '<i class="fa-solid fa-xmark"></i> Error';
        } finally {
            setTimeout(() => {
                if (btn) {
                    btn.innerHTML = origHTML;
                    btn.disabled  = false;
                }
            }, 3000);
        }
    });
}


/* ============================================================
   DONE
   ============================================================ */
console.log('✅ Sanket Portfolio — All scripts loaded cleanly!');


/* ============================================================
   23. SUBTLE 3D TILT & QUICK COPY ENHANCEMENTS
   ============================================================ */
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    qsa('.mockup-window, .impact-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(700px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}
