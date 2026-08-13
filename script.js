document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // --- 1. THEME MANAGEMENT ---
    const themeToggle = document.getElementById('theme-toggle');
    const sunIcon = document.getElementById('theme-icon-light');
    const moonIcon = document.getElementById('theme-icon-dark');
    const htmlElement = document.documentElement;

    // Load theme from LocalStorage or default to system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const initialTheme = savedTheme ? savedTheme : (systemPrefersDark ? 'dark' : 'light');
    setTheme(initialTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    });

    function setTheme(theme) {
        htmlElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        
        if (theme === 'dark') {
            sunIcon.style.display = 'none';
            moonIcon.style.display = 'block';
        } else {
            sunIcon.style.display = 'block';
            moonIcon.style.display = 'none';
        }
    }

    // --- 2. MOBILE NAVIGATION ---
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const menuIcon = document.getElementById('menu-icon');
    const navLinks = document.querySelectorAll('.nav-link');

    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        const isOpen = navMenu.classList.contains('active');
        menuIcon.setAttribute('data-lucide', isOpen ? 'x' : 'menu');
        lucide.createIcons();
    });

    // Close menu when clicking nav link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                menuIcon.setAttribute('data-lucide', 'menu');
                lucide.createIcons();
            }
        });
    });

    // Close menu when clicking outside of nav
    document.addEventListener('click', (e) => {
        if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
            if (navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                menuIcon.setAttribute('data-lucide', 'menu');
                lucide.createIcons();
            }
        }
    });

    // --- 3. SCROLL-TO-TOP BUTTON ---
    const scrollTopBtn = document.getElementById('scroll-top');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            scrollTopBtn.classList.add('show');
        } else {
            scrollTopBtn.classList.remove('show');
        }
    });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // --- 4. SCROLL REVEAL ANIMATIONS (Intersection Observer) ---
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Trigger specific element animations once visible
                if (entry.target.classList.contains('skills-category')) {
                    animateSkills(entry.target);
                }
                if (entry.target.id === 'about') {
                    animateCounters();
                }
                if (entry.target.id === 'achievements') {
                    animateCounters();
                }
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // --- 5. SKILL PROGRESS BAR ANIMATION ---
    function animateSkills(categoryElement) {
        const progressBars = categoryElement.querySelectorAll('.skill-progress');
        progressBars.forEach(bar => {
            const percent = bar.getAttribute('data-percent');
            bar.style.width = percent + '%';
        });
    }

    // --- 6. ACHIEVEMENTS & STATS COUNTERS ---
    let countersAnimated = false;
    function animateCounters() {
        const counters = document.querySelectorAll('.count-up, .stat-box .stat-num');
        
        counters.forEach(counter => {
            const targetVal = parseFloat(counter.getAttribute('data-target') || counter.getAttribute('data-val'));
            
            // Check if counter has already been animated or if it's GPA (decimal)
            if (counter.classList.contains('counted')) return;
            
            const isGpa = targetVal === 871; // Specific condition for 8.71 CGPA
            const limit = isGpa ? 8.71 : targetVal;
            const duration = 2000; // Animation duration in ms
            const stepTime = Math.max(Math.floor(duration / (isGpa ? 87.1 : limit)), 15);
            let start = 0;
            
            counter.classList.add('counted');
            
            if (isGpa) {
                // Decimal animation logic for GPA
                const timer = setInterval(() => {
                    start += 0.11;
                    if (start >= limit) {
                        counter.innerText = '8.71';
                        clearInterval(timer);
                    } else {
                        counter.innerText = start.toFixed(2);
                    }
                }, 25);
            } else {
                // Integer animation logic
                const increment = Math.ceil(limit / (duration / stepTime));
                const timer = setInterval(() => {
                    start += increment;
                    if (start >= limit) {
                        counter.innerText = limit + (limit === 250 || limit === 60 || limit === 900 || limit === 50 ? '+' : '');
                        clearInterval(timer);
                    } else {
                        counter.innerText = start;
                    }
                }, stepTime);
            }
        });
    }

    // --- 7. NAVBAR LINK HIGHLIGHTING ON SCROLL ---
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 120; // offset navbar

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < (sectionTop + sectionHeight)) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    // --- 8. CONTACT FORM SUBMISSION & TOAST ---
    const contactForm = document.getElementById('portfolio-contact-form');
    const toast = document.getElementById('submit-toast');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('btn-submit-contact');
            const originalBtnText = submitBtn.innerHTML;
            
            // Show loading state on button
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Sending... <i data-lucide="loader" class="spin"></i>';
            lucide.createIcons();
            
            // Mock API delay (1.5 seconds)
            setTimeout(() => {
                // Clear fields
                contactForm.reset();
                
                // Show Success Toast
                toast.classList.add('show');
                
                // Restore button state
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
                lucide.createIcons();
                
                // Hide Toast after 3.5 seconds
                setTimeout(() => {
                    toast.classList.remove('show');
                }, 3500);
                
            }, 1500);
        });
    }
});
