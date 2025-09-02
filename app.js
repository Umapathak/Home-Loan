class PresentationApp {
  constructor() {
    this.currentSlide = 1;
    this.totalSlides = 14;
    this.slides = document.querySelectorAll('.slide');
    this.prevBtn = document.getElementById('prevBtn');
    this.nextBtn = document.getElementById('nextBtn');
    this.currentSlideDisplay = document.getElementById('currentSlide');
    this.totalSlidesDisplay = document.getElementById('totalSlides');
    this.progressBar = document.getElementById('progressBar');
    
    this.init();
  }

  init() {
    this.updateDisplay();
    this.bindEvents();
    this.handleKeyboardNavigation();
  }

  bindEvents() {
    this.prevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.previousSlide();
    });
    
    this.nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.nextSlide();
    });
  }

  handleKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      switch(e.key) {
        case 'ArrowRight':
        case ' ':
          e.preventDefault();
          this.nextSlide();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          this.previousSlide();
          break;
        case 'Home':
          e.preventDefault();
          this.goToSlide(1);
          break;
        case 'End':
          e.preventDefault();
          this.goToSlide(this.totalSlides);
          break;
      }
    });
  }

  nextSlide() {
    if (this.currentSlide < this.totalSlides) {
      this.currentSlide++;
      this.updateDisplay();
      this.trackEvent('slide_next', this.currentSlide);
    }
  }

  previousSlide() {
    if (this.currentSlide > 1) {
      this.currentSlide--;
      this.updateDisplay();
      this.trackEvent('slide_previous', this.currentSlide);
    }
  }

  goToSlide(slideNumber) {
    if (slideNumber >= 1 && slideNumber <= this.totalSlides) {
      this.currentSlide = slideNumber;
      this.updateDisplay();
      this.trackEvent('slide_goto', this.currentSlide);
    }
  }

  updateDisplay() {
    // Hide all slides first
    this.slides.forEach(slide => {
      slide.classList.remove('active');
    });

    // Show current slide
    const targetSlide = document.querySelector(`[data-slide="${this.currentSlide}"]`);
    if (targetSlide) {
      targetSlide.classList.add('active');
    } else {
      console.error(`Slide ${this.currentSlide} not found`);
      return;
    }

    // Update slide counter display
    if (this.currentSlideDisplay) {
      this.currentSlideDisplay.textContent = this.currentSlide;
    }
    if (this.totalSlidesDisplay) {
      this.totalSlidesDisplay.textContent = this.totalSlides;
    }

    // Update progress bar
    if (this.progressBar) {
      const progressPercentage = (this.currentSlide / this.totalSlides) * 100;
      this.progressBar.style.width = `${progressPercentage}%`;
    }

    // Update navigation buttons state
    if (this.prevBtn) {
      this.prevBtn.disabled = this.currentSlide === 1;
    }
    if (this.nextBtn) {
      this.nextBtn.disabled = this.currentSlide === this.totalSlides;
      
      // Update button text for last slide
      if (this.currentSlide === this.totalSlides) {
        this.nextBtn.textContent = 'Finish';
      } else {
        this.nextBtn.textContent = 'Next →';
      }
    }

    // Scroll to top of slide
    window.scrollTo(0, 0);

    // Animate slide content with a small delay to ensure proper rendering
    setTimeout(() => {
      this.animateSlideContent();
    }, 50);
  }

  animateSlideContent() {
    const activeSlide = document.querySelector('.slide.active');
    if (activeSlide) {
      // Reset any existing animations
      const animatedElements = activeSlide.querySelectorAll('h2, h3, li, td, tr, .takeaway-item, .loan-category, .range-category, .profile-category, .property-category, .program-category');
      
      animatedElements.forEach((element, index) => {
        // Reset styles
        element.style.opacity = '';
        element.style.transform = '';
        element.style.transition = '';
        
        // Apply animation with staggered delay
        element.style.opacity = '0';
        element.style.transform = 'translateY(15px)';
        
        setTimeout(() => {
          element.style.transition = 'all 0.4s ease-out';
          element.style.opacity = '1';
          element.style.transform = 'translateY(0)';
        }, Math.min(index * 40, 800)); // Cap the maximum delay
      });
    }
  }

  trackEvent(eventName, slideNumber) {
    // Track user interactions for analytics
    console.log(`Event: ${eventName}, Slide: ${slideNumber}`);
    
    // You can integrate with analytics services here
    if (window.gtag) {
      window.gtag('event', eventName, {
        'slide_number': slideNumber,
        'presentation': 'housing_finance_policies'
      });
    }
  }

  // Method to get presentation statistics
  getPresentationStats() {
    return {
      currentSlide: this.currentSlide,
      totalSlides: this.totalSlides,
      progressPercentage: Math.round((this.currentSlide / this.totalSlides) * 100),
      isFirstSlide: this.currentSlide === 1,
      isLastSlide: this.currentSlide === this.totalSlides
    };
  }

  // Method to export presentation data
  exportSlideData() {
    const slideData = [];
    this.slides.forEach((slide, index) => {
      const slideNumber = index + 1;
      const title = slide.querySelector('h2, h1')?.textContent || `Slide ${slideNumber}`;
      const content = slide.querySelector('.slide-content')?.textContent || '';
      
      slideData.push({
        slideNumber,
        title: title.trim(),
        contentLength: content.length,
        hasTable: slide.querySelector('table') !== null,
        hasGrid: slide.querySelector('[class*="grid"]') !== null
      });
    });
    
    return slideData;
  }

  // Debug method to check slide elements
  debugSlides() {
    console.log('Total slides found:', this.slides.length);
    this.slides.forEach((slide, index) => {
      const slideNum = slide.getAttribute('data-slide');
      console.log(`Slide ${index + 1}: data-slide="${slideNum}", classes="${slide.className}"`);
    });
  }
}

// Utility functions for presentation enhancement
class PresentationUtils {
  static formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  static formatPercentage(rate) {
    return `${rate}%`;
  }

  static highlightSearchTerm(text, searchTerm) {
    if (!searchTerm) return text;
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  static copySlideContent(slideNumber) {
    const slide = document.querySelector(`[data-slide="${slideNumber}"]`);
    if (slide) {
      const content = slide.querySelector('.slide-content').textContent;
      navigator.clipboard.writeText(content).then(() => {
        console.log('Slide content copied to clipboard');
      });
    }
  }

  static printSlide(slideNumber) {
    const slide = document.querySelector(`[data-slide="${slideNumber}"]`);
    if (slide) {
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Housing Finance Policies - Slide ${slideNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h2 { color: #2196F3; border-bottom: 2px solid #2196F3; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #f2f2f2; }
            ul { padding-left: 20px; }
            .grid > div { margin-bottom: 20px; padding: 15px; border: 1px solid #eee; }
          </style>
        </head>
        <body>
          ${slide.innerHTML}
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  }
}

// Theme management
class ThemeManager {
  constructor() {
    this.currentTheme = this.getStoredTheme() || 'auto';
    this.applyTheme();
  }

  getStoredTheme() {
    try {
      return localStorage.getItem('presentation-theme');
    } catch (e) {
      return null;
    }
  }

  setStoredTheme(theme) {
    try {
      localStorage.setItem('presentation-theme', theme);
    } catch (e) {
      console.warn('Unable to store theme preference');
    }
  }

  applyTheme() {
    if (this.currentTheme === 'dark') {
      document.documentElement.setAttribute('data-color-scheme', 'dark');
    } else if (this.currentTheme === 'light') {
      document.documentElement.setAttribute('data-color-scheme', 'light');
    } else {
      document.documentElement.removeAttribute('data-color-scheme');
    }
  }

  toggleTheme() {
    const themes = ['auto', 'light', 'dark'];
    const currentIndex = themes.indexOf(this.currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    
    this.currentTheme = themes[nextIndex];
    this.setStoredTheme(this.currentTheme);
    this.applyTheme();
    
    return this.currentTheme;
  }
}

// Touch/Swipe support for mobile devices
class TouchHandler {
  constructor(presentationApp) {
    this.app = presentationApp;
    this.touchStartX = 0;
    this.touchEndX = 0;
    this.minSwipeDistance = 50;
    
    this.bindTouchEvents();
  }

  bindTouchEvents() {
    const slidesContainer = document.querySelector('.slides-wrapper');
    if (!slidesContainer) return;
    
    slidesContainer.addEventListener('touchstart', (e) => {
      this.touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    slidesContainer.addEventListener('touchend', (e) => {
      this.touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe();
    }, { passive: true });
  }

  handleSwipe() {
    const swipeDistance = this.touchStartX - this.touchEndX;
    
    if (Math.abs(swipeDistance) > this.minSwipeDistance) {
      if (swipeDistance > 0) {
        // Swipe left - next slide
        this.app.nextSlide();
      } else {
        // Swipe right - previous slide
        this.app.previousSlide();
      }
    }
  }
}

// Accessibility enhancements
class AccessibilityManager {
  constructor() {
    this.setupAccessibility();
  }

  setupAccessibility() {
    // Add ARIA labels
    this.addAriaLabels();
    
    // Setup focus management
    this.setupFocusManagement();
    
    // Add screen reader announcements
    this.setupScreenReaderAnnouncements();
  }

  addAriaLabels() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (prevBtn) prevBtn.setAttribute('aria-label', 'Go to previous slide');
    if (nextBtn) nextBtn.setAttribute('aria-label', 'Go to next slide');
    
    // Add role and aria-live to slide container
    const slidesWrapper = document.querySelector('.slides-wrapper');
    if (slidesWrapper) {
      slidesWrapper.setAttribute('role', 'main');
      slidesWrapper.setAttribute('aria-live', 'polite');
    }
  }

  setupFocusManagement() {
    // Ensure proper focus order
    const slides = document.querySelectorAll('.slide');
    slides.forEach((slide, index) => {
      slide.setAttribute('tabindex', '-1');
      slide.setAttribute('aria-label', `Slide ${index + 1}`);
    });
  }

  setupScreenReaderAnnouncements() {
    // Create hidden announcement region
    const announcementRegion = document.createElement('div');
    announcementRegion.setAttribute('aria-live', 'assertive');
    announcementRegion.setAttribute('aria-atomic', 'true');
    announcementRegion.className = 'sr-only';
    announcementRegion.id = 'slide-announcements';
    document.body.appendChild(announcementRegion);
  }

  announceSlideChange(slideNumber, totalSlides) {
    const announcement = document.getElementById('slide-announcements');
    if (announcement) {
      const activeSlide = document.querySelector('.slide.active');
      const slideTitle = activeSlide?.querySelector('h2, h1')?.textContent || `Slide ${slideNumber}`;
      announcement.textContent = `${slideTitle}. Slide ${slideNumber} of ${totalSlides}`;
    }
  }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
  // Initialize main presentation app
  const presentationApp = new PresentationApp();
  
  // Initialize theme manager
  const themeManager = new ThemeManager();
  
  // Initialize touch support
  const touchHandler = new TouchHandler(presentationApp);
  
  // Initialize accessibility manager
  const accessibilityManager = new AccessibilityManager();
  
  // Override slide change to include accessibility announcements
  const originalUpdateDisplay = presentationApp.updateDisplay.bind(presentationApp);
  presentationApp.updateDisplay = function() {
    originalUpdateDisplay();
    accessibilityManager.announceSlideChange(this.currentSlide, this.totalSlides);
  };
  
  // Add theme toggle (optional - can be activated via console)
  window.toggleTheme = () => {
    const newTheme = themeManager.toggleTheme();
    console.log(`Theme changed to: ${newTheme}`);
    return newTheme;
  };
  
  // Expose utility functions globally for debugging
  window.PresentationUtils = PresentationUtils;
  window.presentationApp = presentationApp;
  
  // Debug function for troubleshooting
  window.debugSlides = () => presentationApp.debugSlides();
  
  // Add presentation metadata
  window.presentationMeta = {
    title: 'Housing Finance Companies - Loan Policies Overview',
    version: '1.0.1',
    created: '2025-09-02',
    totalSlides: 14,
    topics: [
      'Companies Overview',
      'Loan Types',
      'Interest Rates',
      'Eligibility Criteria',
      'Documentation Requirements',
      'Special Programs'
    ]
  };
  
  console.log('Housing Finance Policies Presentation loaded successfully!');
  console.log('Use arrow keys, swipe, or navigation buttons to navigate between slides');
  console.log('Press Home/End to go to first/last slide');
  console.log('Type toggleTheme() in console to change theme');
  console.log('Type debugSlides() in console for troubleshooting');
});