// ===================================================================
//  PROFESSIONAL PORTFOLIO — INTERACTIVE SCRIPTS
//  Handles: scroll reveal, nav state, mobile menu, form interaction
// ===================================================================

document.addEventListener('DOMContentLoaded', () => {

    // ─── SCROLL REVEAL (Intersection Observer) ───
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Once revealed, no need to observe anymore
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));


    // ─── NAVBAR SCROLL EFFECT ───
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;

        if (currentScroll > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    }, { passive: true });


    // ─── ACTIVE NAV LINK TRACKING ───
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const updateActiveLink = () => {
        let currentSectionId = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionHeight = section.clientHeight;

            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        // Default to hero if at top and no section matched
        if (!currentSectionId && window.scrollY < 300) {
            currentSectionId = 'hero';
        }

        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href && href.includes(currentSectionId) && currentSectionId !== '') {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();


    // ─── MOBILE MENU TOGGLE ───
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const menuIcon = mobileMenuBtn.querySelector('.material-symbols-outlined');

    mobileMenuBtn.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.toggle('open');
        menuIcon.textContent = isOpen ? 'close' : 'menu';
        mobileMenuBtn.setAttribute('aria-expanded', isOpen);
    });

    // Close mobile menu on link click
    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
            menuIcon.textContent = 'menu';
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
    });

    // Close mobile menu on resize to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth >= 768) {
            mobileMenu.classList.remove('open');
            menuIcon.textContent = 'menu';
        }
    });


    // ─── SMOOTH SCROLL FOR ALL ANCHOR LINKS ───
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const navHeight = navbar.offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });


    // ─── CONTACT FORM HANDLING ───
    const contactForm = document.getElementById('contactForm');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;

        // Visual feedback
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;

        const formData = new FormData(contactForm);

        fetch(contactForm.action, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        })
        .then(response => {
            if (response.ok) {
                submitBtn.textContent = 'Sent! ✓';
                submitBtn.style.background = '#10b981';
                setTimeout(() => {
                    submitBtn.textContent = originalText;
                    submitBtn.style.background = '';
                    submitBtn.disabled = false;
                    contactForm.reset();
                }, 3000);
            } else {
                throw new Error('Network response was not ok');
            }
        })
        .catch(error => {
            submitBtn.textContent = 'Error!';
            submitBtn.style.background = '#ba1a1a'; // Match error color
            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.style.background = '';
                submitBtn.disabled = false;
            }, 3000);
        });
    });


    // ─── FORM INPUT ANIMATIONS ───
    document.querySelectorAll('.form-input').forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });
        input.addEventListener('blur', () => {
            input.parentElement.classList.remove('focused');
        });
    });


    // ─── HERO 3D ORB (vanilla canvas, no dependencies) ───
    const orbCanvas = document.getElementById('heroCanvas');

    if (orbCanvas && orbCanvas.getContext) {
        const ctx = orbCanvas.getContext('2d');
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let w = 0, h = 0, cx = 0, cy = 0, radius = 0;
        let ax = -0.35, ay = 0.6;
        let rafId = null;
        let running = false;

        const resize = () => {
            const rect = orbCanvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = rect.width;
            h = rect.height;
            orbCanvas.width = Math.round(w * dpr);
            orbCanvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cx = w * 0.68;
            cy = h * 0.5;
            radius = Math.min(w, h) * 0.34;
        };

        const rotate = (x, y, z) => {
            const cosY = Math.cos(ay), sinY = Math.sin(ay);
            const x1 = x * cosY - z * sinY;
            const z1 = x * sinY + z * cosY;
            const cosX = Math.cos(ax), sinX = Math.sin(ax);
            const y1 = y * cosX - z1 * sinX;
            const z2 = y * sinX + z1 * cosX;
            return [x1, y1, z2];
        };

        const project = ([x, y, z]) => {
            const cam = 2.2;
            const s = cam / (cam - z);
            return { x: cx + x * radius * s, y: cy + y * radius * s, depth: (z + 1) / 2 };
        };

        const draw = () => {
            ctx.clearRect(0, 0, w, h);

            const lines = [];
            const seg = 36;

            // Meridians
            for (let m = 0; m < 12; m++) {
                const lon = (m / 12) * Math.PI * 2;
                const line = [];
                for (let i = 0; i <= seg; i++) {
                    const lat = -Math.PI / 2 + (i / seg) * Math.PI;
                    const cosLat = Math.cos(lat);
                    line.push(rotate(cosLat * Math.cos(lon), Math.sin(lat), cosLat * Math.sin(lon)));
                }
                lines.push(line);
            }

            // Latitude rings
            for (let r = 1; r < 7; r++) {
                const lat = -Math.PI / 2 + (r / 7) * Math.PI;
                const line = [];
                for (let i = 0; i <= seg; i++) {
                    const lon = (i / seg) * Math.PI * 2;
                    const cosLat = Math.cos(lat);
                    line.push(rotate(cosLat * Math.cos(lon), Math.sin(lat), cosLat * Math.sin(lon)));
                }
                lines.push(line);
            }

            ctx.lineWidth = 1;
            for (const line of lines) {
                for (let i = 0; i < line.length - 1; i++) {
                    const a = project(line[i]);
                    const b = project(line[i + 1]);
                    const depth = (a.depth + b.depth) / 2;
                    ctx.strokeStyle = `rgba(250, 250, 250, ${(0.02 + depth * 0.14).toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }

            // Sparse accent nodes on the front hemisphere
            for (let i = 0; i < 14; i++) {
                const t = i * 0.77;
                const lat = Math.sin(t * 1.3) * 1.2;
                const lon = t * 2.1;
                const cosLat = Math.cos(lat);
                const p = rotate(cosLat * Math.cos(lon), Math.sin(lat), cosLat * Math.sin(lon));
                const q = project(p);
                if (q.depth > 0.55) {
                    ctx.fillStyle = `rgba(74, 222, 128, ${((q.depth - 0.55) * 1.4).toFixed(3)})`;
                    ctx.beginPath();
                    ctx.arc(q.x, q.y, 1.6, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        };

        const tick = () => {
            ay += 0.0035;
            ax = -0.35 + Math.sin(ay * 0.6) * 0.08;
            draw();
            rafId = requestAnimationFrame(tick);
        };

        const start = () => {
            if (!running && !reduceMotion.matches) {
                running = true;
                tick();
            }
        };
        const stop = () => {
            running = false;
            if (rafId) cancelAnimationFrame(rafId);
            rafId = null;
        };

        resize();
        draw();
        window.addEventListener('resize', () => { resize(); draw(); });
        reduceMotion.addEventListener('change', () => {
            if (reduceMotion.matches) { stop(); draw(); } else { start(); }
        });
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) { stop(); } else { start(); }
        });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(entries => {
                if (entries[0].isIntersecting) { start(); } else { stop(); }
            }).observe(orbCanvas);
        } else {
            start();
        }
    }


    // ─── SUBTLE 3D TILT ON PROJECT CARDS (fine pointers only) ───
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduceTilt = window.matchMedia('(prefers-reduced-motion: reduce)');

    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('pointermove', (e) => {
            if (!finePointer.matches || reduceTilt.matches) return;
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.willChange = 'transform';
            card.style.transform =
                `perspective(900px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 4).toFixed(2)}deg)`;
        });
        card.addEventListener('pointerleave', () => {
            card.style.transform = '';
            card.style.willChange = '';
        });
    });

});
