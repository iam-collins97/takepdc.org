const themeButton = document.getElementById("theme-toggle");
const html = document.documentElement;

localStorage.removeItem("theme");

function updateIcon() {
    if (!themeButton) {
        return;
    }
    const icon = themeButton.querySelector("i");
    if (html.getAttribute("data-theme") === "dark") {
        icon.className = "fa-solid fa-sun";
    } else {
        icon.className = "fa-solid fa-moon";
    }
}

if (sessionStorage.getItem("theme") === "dark") {
    html.setAttribute("data-theme", "dark");
}

updateIcon();

if (themeButton) {
    themeButton.addEventListener("click", function () {
        if (html.getAttribute("data-theme") === "dark") {
            html.removeAttribute("data-theme");
            sessionStorage.setItem("theme", "light");
        } else {
            html.setAttribute("data-theme", "dark");
            sessionStorage.setItem("theme", "dark");
        }
        updateIcon();
    });
}

const menuButton = document.getElementById("menu-toggle");
const nav = document.querySelector("nav");

function updateMenuIcon() {
    if (!menuButton || !nav) {
        return;
    }
    const icon = menuButton.querySelector("i");
    if (nav.classList.contains("open")) {
        icon.className = "fa-solid fa-xmark";
    } else {
        icon.className = "fa-solid fa-bars";
    }
}

if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
        nav.classList.toggle("open");
        updateMenuIcon();
    });

    nav.addEventListener("click", function (event) {
        if (event.target === nav) {
            nav.classList.remove("open");
            updateMenuIcon();
        }
    });

    nav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            nav.classList.remove("open");
            updateMenuIcon();
        });
    });
}

const waCard = document.getElementById("wa-card");
const waClose = document.getElementById("wa-close");

if (waCard && sessionStorage.getItem("waClosed") === "yes") {
    waCard.classList.add("hidden");
}

if (waCard && waClose) {
    waClose.addEventListener("click", function () {
        waCard.classList.add("hidden");
        sessionStorage.setItem("waClosed", "yes");
    });
}

const typewriters = document.querySelectorAll(".typewriter");

typewriters.forEach(function (el) {
    const fullText = el.textContent.trim();
    el.setAttribute("aria-label", fullText);
    el.textContent = "";

    const words = fullText.split(" ");

    words.forEach(function (word, w) {
        const wordSpan = document.createElement("span");
        wordSpan.className = "tw-word";

        for (const ch of word) {
            const letter = document.createElement("span");
            letter.className = "tw-letter";
            letter.textContent = ch;
            wordSpan.appendChild(letter);
        }

        el.appendChild(wordSpan);

        if (w < words.length - 1) {
            el.appendChild(document.createTextNode(" "));
        }
    });

    const letters = el.querySelectorAll(".tw-letter");
    let timer = null;
    let endTimer = null;

    function resetTyping() {
        clearInterval(timer);
        clearTimeout(endTimer);
        letters.forEach(function (letter) {
            letter.classList.remove("show");
            letter.classList.remove("current");
        });
    }

    function startTyping() {
        resetTyping();
        let i = 0;
        timer = setInterval(function () {
            if (i > 0) {
                letters[i - 1].classList.remove("current");
            }
            if (i < letters.length) {
                letters[i].classList.add("show");
                letters[i].classList.add("current");
                i++;
            } else {
                clearInterval(timer);
                endTimer = setTimeout(function () {
                    letters[letters.length - 1].classList.remove("current");
                }, 2000);
            }
        }, 90);
    }

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    startTyping();
                } else {
                    resetTyping();
                }
            });
        }, { threshold: 0.6 });
        observer.observe(el);
    } else {
        startTyping();
    }
});

/* ===== Home page slideshow ===== */
(function () {
    const hero = document.getElementById("hero");
    const dotsBox = document.getElementById("hero-dots");
    const slidesBox = document.getElementById("hero-slides");
    if (!hero || !dotsBox || !slidesBox) {
        return;
    }

    const DELAY = 5000;
    let slides = [];
    let current = 0;
    let timer = null;

    const pending = Array.from(slidesBox.querySelectorAll(".hero-slide[data-src]"));
    let remaining = pending.length;

    function done() {
        remaining--;
        if (remaining <= 0) {
            start();
        }
    }

    if (remaining === 0) {
        start();
    }

    pending.forEach(function (slide) {
        const src = slide.getAttribute("data-src");
        const img = new Image();
        img.onload = function () {
            slide.style.backgroundImage = "url('" + src + "')";
            done();
        };
        img.onerror = function () {
            slide.remove();
            done();
        };
        img.src = src;
    });

    function show(n) {
        slides[current].classList.remove("active");
        dotsBox.children[current].classList.remove("active");
        current = (n + slides.length) % slides.length;
        slides[current].classList.add("active");
        dotsBox.children[current].classList.add("active");
    }

    function play() {
        stop();
        if (slides.length > 1) {
            timer = setInterval(function () {
                show(current + 1);
            }, DELAY);
        }
    }

    function stop() {
        clearInterval(timer);
        timer = null;
    }

    function start() {
        slides = Array.from(slidesBox.querySelectorAll(".hero-slide"));
        if (slides.length < 2) {
            dotsBox.style.display = "none";
            return;
        }

        slides.forEach(function (slide, i) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "hero-dot" + (i === 0 ? " active" : "");
            dot.setAttribute("aria-label", "Show slide " + (i + 1));
            dot.addEventListener("click", function () {
                show(i);
                play();
            });
            dotsBox.appendChild(dot);
        });

        hero.addEventListener("mouseenter", stop);
        hero.addEventListener("mouseleave", play);

        play();
    }
})();

/* ===== Our Projects page: day buttons, page numbers and photo viewer ===== */
(function () {
    const tabsBox = document.getElementById("day-tabs");
    const grid = document.getElementById("photo-grid");
    const pager = document.getElementById("pager");
    const box = document.getElementById("lightbox");
    const boxImg = document.getElementById("lb-img");
    if (!tabsBox || !grid || !pager) {
        return;
    }

    const PER_PAGE = 12;       // photos on each page
    const counts = {};         // remembers how many photos each day has
    let folder = "";
    let total = 0;
    let page = 1;
    let current = 1;           // photo open in the viewer
    let token = 0;             // stops old loads from overwriting a newer day

    function exists(url) {
        return fetch(url, { method: "HEAD" })
            .then(function (r) { return r.ok; })
            .catch(function () { return false; });
    }

    // Counts 1.jpg, 2.jpg, 3.jpg ... until one is missing
    async function countPhotos(f) {
        if (counts[f] !== undefined) {
            return counts[f];
        }
        let n = 0;
        const BATCH = 20;
        while (true) {
            const checks = [];
            for (let i = 1; i <= BATCH; i++) {
                checks.push(exists(f + "/" + (n + i) + ".jpg"));
            }
            const results = await Promise.all(checks);
            let found = 0;
            while (found < BATCH && results[found]) {
                found++;
            }
            n += found;
            if (found < BATCH) {
                break;
            }
        }
        counts[f] = n;
        return n;
    }

    function pageList(pages, cur) {
        if (pages <= 7) {
            return Array.from({ length: pages }, function (_, i) { return i + 1; });
        }
        const keep = [1, pages, cur - 1, cur, cur + 1].filter(function (p) {
            return p >= 1 && p <= pages;
        });
        const sorted = Array.from(new Set(keep)).sort(function (a, b) { return a - b; });
        const out = [];
        sorted.forEach(function (p, i) {
            if (i > 0 && p - sorted[i - 1] > 1) {
                out.push("...");
            }
            out.push(p);
        });
        return out;
    }

    function makeButton(label, onClick, extraClass, disabled) {
        const b = document.createElement("button");
        b.type = "button";
        b.innerHTML = label;
        if (extraClass) {
            b.className = extraClass;
        }
        b.disabled = !!disabled;
        b.addEventListener("click", onClick);
        return b;
    }

    function renderPager(pages) {
        pager.innerHTML = "";
        if (pages <= 1) {
            return;
        }
        pager.appendChild(makeButton('<i class="fa-solid fa-chevron-left"></i>', function () { goTo(page - 1); }, "", page === 1));
        pageList(pages, page).forEach(function (p) {
            if (p === "...") {
                const s = document.createElement("span");
                s.className = "dots";
                s.textContent = "...";
                pager.appendChild(s);
            } else {
                pager.appendChild(makeButton(p, function () { goTo(p); }, p === page ? "active" : ""));
            }
        });
        pager.appendChild(makeButton('<i class="fa-solid fa-chevron-right"></i>', function () { goTo(page + 1); }, "", page === pages));
    }

    function render() {
        grid.innerHTML = "";
        if (total === 0) {
            grid.innerHTML = '<p class="photo-empty">Photos for this day are coming soon.</p>';
            pager.innerHTML = "";
            return;
        }
        const pages = Math.ceil(total / PER_PAGE);
        const start = (page - 1) * PER_PAGE + 1;
        const end = Math.min(total, page * PER_PAGE);

        for (let n = start; n <= end; n++) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "photo-item";
            b.setAttribute("aria-label", "Open photo " + n);
            const img = document.createElement("img");
            img.src = folder + "/" + n + ".jpg";
            img.alt = "East Africa Peace Debate Championship 2026, photo " + n;
            img.loading = "lazy";
            b.appendChild(img);
            b.addEventListener("click", function () { openBox(n); });
            grid.appendChild(b);
        }
        renderPager(pages);
    }

    function goTo(p) {
        page = p;
        render();
        document.getElementById("photos").scrollIntoView({ behavior: "smooth" });
    }

    async function selectDay(tab) {
        tabsBox.querySelectorAll(".day-tab").forEach(function (t) {
            t.classList.remove("active");
        });
        tab.classList.add("active");

        folder = tab.getAttribute("data-folder");
        page = 1;
        const myToken = ++token;
        grid.innerHTML = '<p class="photo-empty">Loading photos...</p>';
        pager.innerHTML = "";

        const n = await countPhotos(folder);
        if (myToken !== token) {
            return;
        }
        total = n;
        render();
    }

    tabsBox.querySelectorAll(".day-tab").forEach(function (tab) {
        tab.addEventListener("click", function () { selectDay(tab); });
    });

    // Full-size viewer
    function openBox(n) {
        current = ((n - 1 + total) % total) + 1;
        boxImg.src = folder + "/" + current + ".jpg";
        box.classList.add("open");
    }

    function closeBox() {
        box.classList.remove("open");
    }

    if (box) {
        box.querySelector(".lb-close").addEventListener("click", closeBox);
        box.querySelector(".lb-prev").addEventListener("click", function () { openBox(current - 1); });
        box.querySelector(".lb-next").addEventListener("click", function () { openBox(current + 1); });
        box.addEventListener("click", function (e) {
            if (e.target === box) {
                closeBox();
            }
        });
        document.addEventListener("keydown", function (e) {
            if (!box.classList.contains("open")) {
                return;
            }
            if (e.key === "Escape") { closeBox(); }
            if (e.key === "ArrowLeft") { openBox(current - 1); }
            if (e.key === "ArrowRight") { openBox(current + 1); }
        });
    }

    // Start with Day 1
    selectDay(tabsBox.querySelector(".day-tab.active") || tabsBox.querySelector(".day-tab"));
})();