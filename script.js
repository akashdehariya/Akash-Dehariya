// Mobile navigation toggle
const menuBtn = document.getElementById('menu');
const menuIcon = menuBtn.querySelector('i');
const navbar = document.getElementById('navbar');
const navLinks = Array.from(document.querySelectorAll('#navbar a'));
const header = document.getElementById('header');
const scrollProgress = document.getElementById('scrollProgress');
const sections = Array.from(document.querySelectorAll('section[id]'));

function closeMenu() {
    navbar.classList.remove('active');
    menuIcon.classList.remove('bx-x');
    menuIcon.classList.add('bx-menu');
    menuBtn.setAttribute('aria-expanded', 'false');
}

menuBtn.addEventListener('click', () => {
    const isOpen = navbar.classList.toggle('active');
    menuIcon.classList.toggle('bx-x', isOpen);
    menuIcon.classList.toggle('bx-menu', !isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
});

navLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
});

// Smooth rAF-throttled scroll progress + sticky header
let ticking = false;
function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
        const y = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? Math.min(100, (y / maxScroll) * 100) : 0;
        scrollProgress.style.width = `${pct}%`;
        header.classList.toggle('sticky', y > 40);
        ticking = false;
    });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// IntersectionObserver for silky-smooth scroll reveals & skill bar animation
const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                entry.target.querySelectorAll('.bar[data-width]').forEach((bar) => {
                    bar.style.width = bar.dataset.width;
                });
                revealObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// IntersectionObserver for active navbar link tracking
const navObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach((a) => {
                    a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
                });
            }
        });
    },
    { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
);
sections.forEach((sec) => navObserver.observe(sec));

// Lightweight typing rotation in Hero
const roles = [
    'Student & Web Developer',
    'Android App Builder',
    'Video Editor & Creator',
    'YouTuber (10K+ Subs)'
];
const typedEl = document.getElementById('typedRole');
let roleIdx = 0;
let charIdx = roles[0].length;
let deleting = true;

function tickType() {
    if (!typedEl) return;
    const current = roles[roleIdx];
    if (deleting) {
        charIdx--;
        typedEl.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
            deleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
            setTimeout(tickType, 320);
            return;
        }
        setTimeout(tickType, 38);
    } else {
        charIdx++;
        typedEl.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
            deleting = true;
            setTimeout(tickType, 1800);
            return;
        }
        setTimeout(tickType, 68);
    }
}
setTimeout(tickType, 1600);

// Smooth AJAX Contact Form submission (no harsh page reload)
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        formStatus.className = 'form-status';
        formStatus.textContent = 'Sending message...';

        try {
            const res = await fetch(contactForm.action, {
                method: 'POST',
                body: new FormData(contactForm),
                headers: { Accept: 'application/json' }
            });
            const data = await res.json();
            if (res.ok && data.success) {
                formStatus.textContent = 'Message sent successfully! I will reply soon ❤️';
                contactForm.reset();
            } else {
                formStatus.className = 'form-status error';
                formStatus.textContent = data.message || 'Could not send message. Please message me on Telegram.';
            }
        } catch {
            formStatus.className = 'form-status error';
            formStatus.textContent = 'Network error — please try again or contact on Telegram.';
        } finally {
            submitBtn.disabled = false;
        }
    });
}

// Hidden background audio: try autoplay immediately, fallback silently to first user interaction
const bgMusic = document.getElementById('bgMusic');
if (bgMusic) {
    bgMusic.volume = 0.65;
    const unlockEvents = ['pointerdown', 'touchstart', 'click', 'keydown'];

    const removeUnlockListeners = () => {
        unlockEvents.forEach((ev) => window.removeEventListener(ev, tryPlayAudio));
    };

    const tryPlayAudio = () => {
        const playPromise = bgMusic.play();
        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    removeUnlockListeners();
                })
                .catch(() => {
                    // Browser blocked autoplay until user interacts — keep listeners active
                });
        }
    };

    tryPlayAudio();
    unlockEvents.forEach((ev) => window.addEventListener(ev, tryPlayAudio, { passive: true }));
}
