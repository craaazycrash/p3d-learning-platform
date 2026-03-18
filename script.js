/*P3D Tech — MAIN JAVASCRIPT
   Handles: Navbar scroll, Hero carousel, Counter animation,
            Testimonial slider, Back-to-top, AOS init, GSAP hero */

document.addEventListener('DOMContentLoaded', () => {

  /*1. AOS INIT*/
  AOS.init({
    duration: 800,
    easing: 'ease-out-cubic',
    once: true,
    offset: 60,
  });

  /* 2. GSAP HERO ENTRANCE ANIMATION*/
  if (typeof gsap !== 'undefined') {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.to('#heroBadge',    { opacity: 1, y: 0, duration: 0.7, delay: 0.4 })
      .to('#heroTitle',    { opacity: 1, y: 0, duration: 0.8 }, '-=0.3')
      .to('#heroSubtitle', { opacity: 1, y: 0, duration: 0.7 }, '-=0.4')
      .to('#heroButtons',  { opacity: 1, y: 0, duration: 0.7 }, '-=0.4')
      .to('#heroStats',    { opacity: 1, y: 0, duration: 0.7 }, '-=0.3');

    // Set initial positions
    gsap.set(['#heroBadge', '#heroTitle', '#heroSubtitle', '#heroButtons', '#heroStats'], {
      opacity: 0,
      y: 30,
    });
  }

  /*3. NAVBAR SCROLL BEHAVIOUR*/
  const mainNav = document.getElementById('mainNav');

  const handleNavScroll = () => {
    if (window.scrollY > 50) {
      mainNav.classList.add('scrolled');
    } else {
      mainNav.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll(); // Run on load

  /* Active nav link on scroll */
  const navLinks  = document.querySelectorAll('.navbar-nav .nav-link');
  const sections  = document.querySelectorAll('section[id]');

  const activateLink = () => {
    let currentSection = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) {
        currentSection = sec.getAttribute('id');
      }
    });
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', activateLink, { passive: true });

  /* Close mobile navbar on link click */
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const collapseEl = document.getElementById('navbarNav');
      const bsCollapse = window.bootstrap?.Collapse.getInstance(collapseEl);
      if (bsCollapse) bsCollapse.hide();
    });
  });

  /* 4. HERO INFINITE CAROUSEL*/
  const heroSlides   = document.querySelectorAll('.hero-slide');
  const carouselCtrl = document.querySelectorAll('.carousel-ctrl');
  let currentSlide   = 0;
  let carouselTimer  = null;

  const goToSlide = (index) => {
    heroSlides[currentSlide].classList.remove('active');
    currentSlide = (index + heroSlides.length) % heroSlides.length;

    heroSlides[currentSlide].classList.add('active');
    carouselCtrl[currentSlide].classList.add('active');
  };

  const startCarousel = () => {
    carouselTimer = setInterval(() => {
      goToSlide(currentSlide + 1);
    }, 5000);
  };

  const resetCarousel = () => {
    clearInterval(carouselTimer);
    startCarousel();
  };

  // Dot controls
  carouselCtrl.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      goToSlide(i);
      resetCarousel();
    });
  });

  startCarousel();

  /*5. COUNTER ANIMATION (stats in hero)*/
  const counters = document.querySelectorAll('.stat-number');
  let countersStarted = false;

  const animateCounters = () => {
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-count'), 10);
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;

      const updateCounter = () => {
        current += step;
        if (current < target) {
          counter.textContent = Math.floor(current);
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target;
        }
      };
      requestAnimationFrame(updateCounter);
    });
    countersStarted = true;
  };

  // Trigger counters when hero stats are visible (after GSAP animates them in)
  setTimeout(animateCounters, 2500);

  /* 6. TESTIMONIAL CAROUSEL*/
  const testimonialTrack = document.getElementById('testimonialTrack');
  const testimonialDots  = document.querySelectorAll('.t-dot');
  let currentTestimonial = 0;
  let testimonialTimer   = null;

  const goToTestimonial = (index) => {
    const totalSlides = testimonialDots.length;
    currentTestimonial = (index + totalSlides) % totalSlides;
    testimonialTrack.style.transform = `translateX(-${currentTestimonial * 100}%)`;
    testimonialDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentTestimonial);
    });
  };

  const startTestimonialTimer = () => {
    testimonialTimer = setInterval(() => {
      goToTestimonial(currentTestimonial + 1);
    }, 5500);
  };

  testimonialDots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      clearInterval(testimonialTimer);
      goToTestimonial(i);
      startTestimonialTimer();
    });
  });

  startTestimonialTimer();

  /* Touch/swipe support for testimonials */
  let touchStartX = 0;
  testimonialTrack.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  testimonialTrack.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      clearInterval(testimonialTimer);
      goToTestimonial(currentTestimonial + (diff > 0 ? 1 : -1));
      startTestimonialTimer();
    }
  }, { passive: true });

  /*7. BACK TO TOP BUTTON*/
  const backToTopBtn = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  }, { passive: true });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /*8. SMOOTH SCROLL FOR ALL ANCHOR LINKS*/
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const navHeight = mainNav.offsetHeight;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top: targetPos, behavior: 'smooth' });
      }
    });
  });

  /*9. CONTACT FORM SUBMISSION (MOCK)*/
  const contactBtn = document.querySelector('.contact-form-card .btn-primary-brand');
  if (contactBtn) {
    contactBtn.addEventListener('click', () => {
      const inputs = document.querySelectorAll('.contact-input');
      let filled = true;
      inputs.forEach(input => {
        if (!input.value.trim()) {
          filled = false;
          input.style.borderColor = 'rgba(232,24,92,0.7)';
          setTimeout(() => {
            input.style.borderColor = '';
          }, 2000);
        }
      });
      if (filled) {
        contactBtn.textContent = '✓ Message Sent!';
        contactBtn.style.background = 'linear-gradient(135deg, #00c46a, #009e56)';
        contactBtn.disabled = true;
        inputs.forEach(input => { input.value = ''; });
        setTimeout(() => {
          contactBtn.innerHTML = 'Send Message <i class="fa fa-paper-plane ms-2"></i>';
          contactBtn.style.background = '';
          contactBtn.disabled = false;
        }, 3500);
      }
    });
  }

  /*10. NEWSLETTER FORM (MOCK)*/
  const newsletterBtn = document.querySelector('.footer-newsletter button');
  const newsletterInput = document.querySelector('.footer-newsletter input');
  if (newsletterBtn && newsletterInput) {
    newsletterBtn.addEventListener('click', () => {
      const val = newsletterInput.value.trim();
      if (val && val.includes('@')) {
        newsletterBtn.innerHTML = '<i class="fa fa-check"></i>';
        newsletterBtn.style.background = '#00c46a';
        newsletterInput.value = '';
        setTimeout(() => {
          newsletterBtn.innerHTML = '<i class="fa fa-paper-plane"></i>';
          newsletterBtn.style.background = '';
        }, 3000);
      } else {
        newsletterInput.style.outline = '1px solid rgba(232,24,92,0.7)';
        setTimeout(() => { newsletterInput.style.outline = ''; }, 2000);
      }
    });
  }

  /*11. SCROLL-TRIGGERED SECTION GLOW*/
  const serviceCards = document.querySelectorAll('.service-card');
  const observerOpts = { threshold: 0.15 };

  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOpts);

  serviceCards.forEach(card => {
    cardObserver.observe(card);
  });

  /*12. GSAP SUBTLE PARALLAX ON HERO*/
  if (typeof gsap !== 'undefined') {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      const heroContent = document.querySelector('.hero-content');
      if (heroContent && scrolled < window.innerHeight) {
        gsap.set(heroContent, {
          y: scrolled * 0.25,
          opacity: 1 - scrolled / (window.innerHeight * 0.8),
        });
      }
    }, { passive: true });
  }

});