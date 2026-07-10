/**
 * Chiguru Dental Clinic – Main JavaScript
 * Handles: Navigation, Scroll Animations, Counter, Carousel, Form
 */

document.addEventListener('DOMContentLoaded', () => {
    initSplashScreen();
    initNavbar();
    initScrollAnimations();
    initCounters();
    initCarousel();
    initAppointmentForm();
    initSmoothScroll();
    initDateRestrictions();
    initScrollIndicator();
});

/* ===================== SPLASH SCREEN ===================== */
function initSplashScreen() {
    const splash = document.getElementById('splash-screen');
    if (!splash) return;

    // Minimum time to show splash screen (e.g. 2.2 seconds to allow animation to play)
    const minSplashTime = 2200;
    const startTime = Date.now();

    const hideSplash = () => {
        const elapsedTime = Date.now() - startTime;
        const remainingTime = Math.max(0, minSplashTime - elapsedTime);

        setTimeout(() => {
            splash.classList.add('hide');
            document.body.classList.add('loaded');
            
            // Re-trigger scroll animations check after splash fades out
            setTimeout(() => {
                window.dispatchEvent(new Event('scroll'));
            }, 600);
        }, remainingTime);
    };

    if (document.readyState === 'complete') {
        hideSplash();
    } else {
        window.addEventListener('load', hideSplash);
        // Fallback in case load event takes too long
        setTimeout(hideSplash, 4000);
    }
}

/* ===================== SCROLL INDICATOR ===================== */
function initScrollIndicator() {
    const indicator = document.querySelector('.hero-scroll-indicator');
    if (!indicator) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 80) {
            indicator.classList.add('hidden');
        } else {
            indicator.classList.remove('hidden');
        }
    }, { passive: true });
}


/* ===================== NAVBAR ===================== */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');

    // Scroll effect
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        if (currentScroll > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        lastScroll = currentScroll;
    }, { passive: true });

    // Hamburger toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu on link click
    navLinks.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Active link highlighting on scroll
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset + 120;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            const link = navLinks.querySelector(`a[href="#${id}"]`);
            if (link) {
                if (scrollY >= top && scrollY < top + height) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            }
        });
    }, { passive: true });
}

/* ===================== SCROLL ANIMATIONS ===================== */
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add staggered delay based on sibling index
                const siblings = entry.target.parentElement.querySelectorAll('.animate-on-scroll');
                let delay = 0;
                siblings.forEach((sibling, i) => {
                    if (sibling === entry.target) {
                        delay = i * 100;
                    }
                });
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });
}

/* ===================== COUNTER ANIMATION ===================== */
function initCounters() {
    const counters = document.querySelectorAll('.trust-stat-number[data-target]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000;
    const startTime = performance.now();

    function easeOutQuad(t) {
        return t * (2 - t);
    }

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutQuad(progress);
        const current = Math.floor(easedProgress * target);
        element.textContent = current.toLocaleString();

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = target.toLocaleString();
        }
    }

    requestAnimationFrame(update);
}

/* ===================== TESTIMONIAL CAROUSEL ===================== */
function initCarousel() {
    const track = document.getElementById('testimonial-track');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const dotsContainer = document.getElementById('carousel-dots');
    const cards = track.querySelectorAll('.testimonial-card');

    if (cards.length === 0) return;

    let currentIndex = 0;
    let autoPlayInterval;
    let cardWidth;
    let visibleCards;

    function calculateDimensions() {
        const containerWidth = track.parentElement.offsetWidth;
        if (window.innerWidth >= 1024) {
            visibleCards = 3;
        } else if (window.innerWidth >= 768) {
            visibleCards = 2;
        } else {
            visibleCards = 1;
        }
        cardWidth = containerWidth / visibleCards;

        cards.forEach(card => {
            card.style.minWidth = `${cardWidth}px`;
            card.style.maxWidth = `${cardWidth}px`;
        });
    }

    function getMaxIndex() {
        return Math.max(0, cards.length - visibleCards);
    }

    function updateCarousel(smooth = true) {
        const offset = -currentIndex * cardWidth;
        track.style.transition = smooth ? 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)' : 'none';
        track.style.transform = `translateX(${offset}px)`;
        updateDots();
        updateArrows();
    }

    function createDots() {
        dotsContainer.innerHTML = '';
        const maxIndex = getMaxIndex();
        for (let i = 0; i <= maxIndex; i++) {
            const dot = document.createElement('button');
            dot.classList.add('carousel-dot');
            dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
            if (i === currentIndex) dot.classList.add('active');
            dot.addEventListener('click', () => {
                currentIndex = i;
                updateCarousel();
                resetAutoPlay();
            });
            dotsContainer.appendChild(dot);
        }
    }

    function updateDots() {
        const dots = dotsContainer.querySelectorAll('.carousel-dot');
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });
    }

    function updateArrows() {
        prevBtn.disabled = currentIndex === 0;
        nextBtn.disabled = currentIndex >= getMaxIndex();
        prevBtn.style.opacity = currentIndex === 0 ? '0.4' : '1';
        nextBtn.style.opacity = currentIndex >= getMaxIndex() ? '0.4' : '1';
    }

    function goNext() {
        if (currentIndex < getMaxIndex()) {
            currentIndex++;
        } else {
            currentIndex = 0;
        }
        updateCarousel();
    }

    function goPrev() {
        if (currentIndex > 0) {
            currentIndex--;
        } else {
            currentIndex = getMaxIndex();
        }
        updateCarousel();
    }

    function startAutoPlay() {
        autoPlayInterval = setInterval(goNext, 5000);
    }

    function resetAutoPlay() {
        clearInterval(autoPlayInterval);
        startAutoPlay();
    }

    // Event listeners
    nextBtn.addEventListener('click', () => {
        goNext();
        resetAutoPlay();
    });

    prevBtn.addEventListener('click', () => {
        goPrev();
        resetAutoPlay();
    });

    // Pause on hover
    track.parentElement.addEventListener('mouseenter', () => clearInterval(autoPlayInterval));
    track.parentElement.addEventListener('mouseleave', startAutoPlay);

    // Touch support
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        clearInterval(autoPlayInterval);
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) goNext();
            else goPrev();
        }
        startAutoPlay();
    }, { passive: true });

    // Resize handler
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            calculateDimensions();
            currentIndex = Math.min(currentIndex, getMaxIndex());
            createDots();
            updateCarousel(false);
        }, 250);
    });

    // Init
    calculateDimensions();
    createDots();
    updateCarousel(false);
    startAutoPlay();
}

/* ===================== APPOINTMENT FORM ===================== */
function initAppointmentForm() {
    const form = document.getElementById('appointment-form');
    const submitBtn = document.getElementById('submit-appointment');
    const successMessage = document.getElementById('form-success');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Simple validation
        const requiredFields = form.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            removeError(field);
            if (!field.value.trim()) {
                showError(field, 'This field is required');
                isValid = false;
            }
        });

        // Phone validation
        const phone = form.querySelector('#phone');
        if (phone.value && !/^[\+]?[\d\s\-]{10,15}$/.test(phone.value.replace(/\s/g, ''))) {
            showError(phone, 'Please enter a valid phone number');
            isValid = false;
        }

        // Email validation (optional but if filled, must be valid)
        const email = form.querySelector('#email');
        if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
            showError(email, 'Please enter a valid email address');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading state
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoading = submitBtn.querySelector('.btn-loading');
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline-flex';
        submitBtn.disabled = true;

        // Simulate submission (replace with actual API call)
        setTimeout(() => {
            form.style.display = 'none';
            successMessage.style.display = 'flex';
            successMessage.classList.add('show');
        }, 1500);
    });

    // Live validation feedback
    form.querySelectorAll('input, select').forEach(field => {
        field.addEventListener('focus', () => {
            field.parentElement.classList.add('focused');
        });
        field.addEventListener('blur', () => {
            field.parentElement.classList.remove('focused');
            if (field.hasAttribute('required') && !field.value.trim()) {
                showError(field, 'This field is required');
            } else {
                removeError(field);
            }
        });
        field.addEventListener('input', () => {
            removeError(field);
        });
    });
}

function showError(field, message) {
    removeError(field);
    field.classList.add('error');
    const errorEl = document.createElement('span');
    errorEl.className = 'field-error';
    errorEl.textContent = message;
    field.parentElement.appendChild(errorEl);
}

function removeError(field) {
    field.classList.remove('error');
    const existing = field.parentElement.querySelector('.field-error');
    if (existing) existing.remove();
}

/* ===================== SMOOTH SCROLL ===================== */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                const navHeight = document.getElementById('navbar').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/* ===================== DATE RESTRICTIONS ===================== */
function initDateRestrictions() {
    const dateInput = document.getElementById('appt-date');
    if (dateInput) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        dateInput.setAttribute('min', `${yyyy}-${mm}-${dd}`);

        // Set max date to 3 months from now
        const maxDate = new Date(today);
        maxDate.setMonth(maxDate.getMonth() + 3);
        const maxYyyy = maxDate.getFullYear();
        const maxMm = String(maxDate.getMonth() + 1).padStart(2, '0');
        const maxDd = String(maxDate.getDate()).padStart(2, '0');
        dateInput.setAttribute('max', `${maxYyyy}-${maxMm}-${maxDd}`);
    }
}
