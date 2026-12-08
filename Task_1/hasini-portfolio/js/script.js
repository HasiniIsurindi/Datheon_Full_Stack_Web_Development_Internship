
/* =========================================
   1. SELECT HTML ELEMENTS
========================================= */

const themeToggle = document.getElementById("theme-toggle");

const menuToggle = document.getElementById("menu-toggle");

const navMenu = document.getElementById("nav-menu");

const navLinks = document.querySelectorAll(".nav-link");

const currentYear = document.getElementById("current-year");


/* =========================================
   2. DARK / LIGHT THEME
========================================= */

// Get previously saved theme
const savedTheme = localStorage.getItem("portfolio-theme");

// Detect user's operating system preference
const systemPrefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)"
).matches;

// Set initial theme
const initialTheme = savedTheme ||
    (systemPrefersDark ? "dark" : "light");

// Apply theme
function applyTheme(theme) {

    document.documentElement.setAttribute("data-theme", theme);

    localStorage.setItem("portfolio-theme", theme);

    // Update theme button icon
    if (themeToggle) {

        themeToggle.textContent =
            theme === "dark" ? "☀" : "☾";

        themeToggle.setAttribute(
            "aria-label",
            theme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
        );
    }
}

// Initialize theme
applyTheme(initialTheme);

// Toggle theme when button is clicked
if (themeToggle) {

    themeToggle.addEventListener("click", () => {

        const currentTheme =
            document.documentElement.getAttribute("data-theme");

        const newTheme =
            currentTheme === "dark" ? "light" : "dark";

        applyTheme(newTheme);

    });

}


/* =========================================
   3. MOBILE NAVIGATION
========================================= */

// Open and close mobile menu
if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navMenu.classList.toggle("active");

        menuToggle.setAttribute(
            "aria-expanded",
            isOpen.toString()
        );

        menuToggle.textContent = isOpen ? "✕" : "☰";

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" :
                "Open navigation menu"
        );

    });

}

// Close menu when a navigation link is clicked
navLinks.forEach(link => {

    link.addEventListener("click", () => {

        navMenu.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.textContent = "☰";

        menuToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    });

});

// Close menu using Escape key
document.addEventListener("keydown", event => {

    if (event.key === "Escape" && navMenu) {

        navMenu.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.textContent = "☰";

    }

});


/* =========================================
   4. AUTOMATIC COPYRIGHT YEAR
========================================= */

if (currentYear) {

    currentYear.textContent = new Date().getFullYear();

}


/* =========================================
   5. SCROLL REVEAL ANIMATIONS
========================================= */

// Select elements that should animate
const revealElements = document.querySelectorAll(
    ".section-heading, " +
    ".about-text, " +
    ".highlight-card, " +
    ".skill-card, " +
    ".project-card, " +
    ".timeline-item, " +
    ".experience-card, " +
    ".achievement-card, " +
    ".contact-content"
);

// Respect reduced-motion preferences
const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.12
        }
    );

    revealElements.forEach(element => {

        element.classList.add("reveal");

        revealObserver.observe(element);

    });

} else {

    revealElements.forEach(element => {
        element.classList.add("visible");
    });

}


/* =========================================
   6. NAVIGATION ACTIVE STATE
========================================= */

const sections = document.querySelectorAll("main section[id]");

if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    navLinks.forEach(link => {

                        link.classList.toggle(
                            "active-link",
                            link.getAttribute("href") ===
                            `#${entry.target.id}`
                        );

                    });

                }

            });

        },
        {
            rootMargin: "-30% 0px -60% 0px"
        }
    );

    sections.forEach(section => {
        sectionObserver.observe(section);
    });

}

