let lenis;

document.addEventListener("DOMContentLoaded", () => {
    // Prevent scroll jump on reload
    if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    const hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";

    // Initialize Lenis smooth scroll
    if (typeof Lenis !== "undefined") {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            touchMultiplier: 1.8,
            infinite: false
        });

        lenis.on("scroll", () => {
            if (hasGsap) ScrollTrigger.update();
        });

        if (hasGsap) {
            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0);
        }
    }

    // Initialize Components
    renderReviews();
    renderDistricts(hasGsap);
    initCommunityCarousel(hasGsap);
    initChats(hasGsap);
    initMapTilt();
    initSosButton();

    // Active navigation highlight on scroll
    initNavHighlight(hasGsap);
    initAnchorScroll(hasGsap);

    // Mascot GSAP Zoom Scroll-driven animation
    if (hasGsap) {
        gsap.registerPlugin(ScrollTrigger);
        // Pinned Zoom Scroll animation for Hero mascot
        gsap.timeline({
            scrollTrigger: {
                trigger: "#hero",
                start: "top top",
                end: "+=100%",
                pin: true,
                scrub: 1,
                invalidateOnRefresh: true
            }
        })
            .to(".hero-mascot", {
                scale: 2,
                rotation: 360,
                ease: "none"
            })
            .to("#hero h1", {
                scale: 0.9,
                opacity: 0,
                ease: "power1.in"
            }, 0);
    }
});

/* --------------------------------------------------------------------------
   REVIEWS (With duplicated column contents for seamless vertical marquee)
   -------------------------------------------------------------------------- */
function renderReviews() {
    const container = document.getElementById("reviews-grid");
    if (!container) return;

    const columnsData = [
        [
            ["Марина ", "Получила расширенные функции и дополнительную поддержку в сложной ситуации.", "IMAGE/review1.jpg"],
            ["Анна", "Перед вечерней прогулкой быстро проверяю маршрут и районы рядом.", "IMAGE/review2.jpg"],
            ["Екатерина", "Очень нравится, что карта не перегружена лишними деталями.", "IMAGE/review3.jpg"]
        ],
        [
            ["Алина", "Локальный чат помог найти попутчицу до метро.", "IMAGE/review4.jpg"],
            ["Вика", "Кнопка SOS всегда на виду, от этого реально спокойнее.", "IMAGE/review5.jpg"],
            ["Ольга", "Удобно видеть безопасные точки и рейтинг районов.", "IMAGE/review6.jpg"]
        ],
        [
            ["Дарья", "Сообщество быстро отвечает, когда нужен совет.", "IMAGE/review7.jpg"],
            ["Мария", "Я нашла самого лучшего психолога.", "IMAGE/review8.jpg"],
            ["Наталья", "Хорошо, что можно смотреть район до выхода из дома.", "IMAGE/review9.jpg"]
        ]
    ];

    // Build grid with duplicated content inside columns to allow infinite marquee scrolling
    container.innerHTML = columnsData.map((column, colIndex) => {
        // Duplicate cards for marquee loop
        const doubleColumn = [...column, ...column];
        return `
            <div class="reviews-column reviews-column-${colIndex + 1}">
                ${doubleColumn.map(([name, text, photo]) => `
                    <article class="review-card">
                        <div class="review-photo">
                            <img src="${photo}" alt="${name}">
                        </div>
                        <h3>${name}</h3>
                        <p>${text}</p>
                    </article>
                `).join("")}
            </div>
        `;
    }).join("");
}

/* --------------------------------------------------------------------------
   SAFETY MAP & DISTRICTS (With slide-down entrance animations)
   -------------------------------------------------------------------------- */
function renderDistricts(hasGsap) {
    const list = document.getElementById("districts-list");
    if (!list) return;

    const districts = [
        "Адмиралтейский",
        "Василеостровский",
        "Выборгский",
        "Калининский",
        "Кировский",
        "Колпинский",
        "Красногвардейский",
        "Красносельский",
        "Кронштадтский",
        "Курортный",
        "Московский",
        "Невский",
        "Петроградский",
        "Петродворцовый",
        "Приморский",
        "Пушкинский",
        "Фрунзенский",
        "Центральный"
    ];

    list.innerHTML = districts.map((name, index) => {
        const rating = (4.98 - index * 0.015).toFixed(2);
        return `
            <article class="district-item${index === 0 ? " active" : ""}">
                <div class="district-main">
                    <span class="district-name">${name} район</span>
                    <span class="district-rating">★ ${rating}</span>
                </div>
                <div class="district-details">
                    Уровень безопасности: Вполне безопасно. Много охраны, мало плохоосвещенных мест. Проводите время спокойно!
                </div>
            </article>
        `;
    }).join("");

    // Accordion toggle logic
    const districtCoords = [
        { x: 50, y: 46 }, // Адмиралтейский
        { x: 41, y: 42 }, // Василеостровский
        { x: 50, y: 26 }, // Выборгский
        { x: 57, y: 28 }, // Калининский
        { x: 41, y: 55 }, // Кировский
        { x: 74, y: 72 }, // Колпинский
        { x: 67, y: 40 }, // Красногвардейский
        { x: 33, y: 68 }, // Красносельский
        { x: 15, y: 36 }, // Кронштадтский
        { x: 22, y: 20 }, // Курортный
        { x: 51, y: 62 }, // Московский
        { x: 68, y: 56 }, // Невский
        { x: 47, y: 35 }, // Петроградский
        { x: 20, y: 52 }, // Петродворцовый
        { x: 38, y: 27 }, // Приморский
        { x: 55, y: 80 }, // Пушкинский
        { x: 56, y: 56 }, // Фрунзенский
        { x: 55, y: 43 }  // Центральный
    ];

    list.querySelectorAll(".district-item").forEach((item, index) => {
        item.addEventListener("click", () => {
            list.querySelectorAll(".district-item").forEach((el) => el.classList.remove("active"));
            item.classList.add("active");

            const marker = document.getElementById("map-marker");
            if (marker && districtCoords[index]) {
                const { x, y } = districtCoords[index];
                marker.style.left = `${x}%`;
                marker.style.top = `${y}%`;
            }
        });
    });

    // District list item entrance slide-down scroll animation
    if (hasGsap) {
        gsap.from(".district-item", {
            y: -30,
            opacity: 1,
            stagger: 0.04,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
                trigger: ".safety-map",
                start: "top 75%",
                once: true
            }
        });
    }
}

/* --------------------------------------------------------------------------
   INTERACTIVE MAP 3D TILT EFFECT
   -------------------------------------------------------------------------- */
function initMapTilt() {
    const mapLayout = document.querySelector(".map-layout");
    const mapFrame = document.querySelector(".map-frame");
    if (!mapLayout || !mapFrame) return;

    mapLayout.addEventListener("mousemove", (e) => {
        const rect = mapLayout.getBoundingClientRect();
        // Distance of cursor from map center
        const xVal = e.clientX - rect.left - rect.width / 2;
        const yVal = e.clientY - rect.top - rect.height / 2;

        // Calculate tilt degrees (max 10 degrees)
        const tiltX = -(yVal / rect.height) * 10;
        const tiltY = (xVal / rect.width) * 10;

        gsap.to(mapFrame, {
            transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.01, 1.01, 1.01)`,
            duration: 0.4,
            ease: "power2.out",
            overwrite: "auto"
        });
    });

    mapLayout.addEventListener("mouseleave", () => {
        gsap.to(mapFrame, {
            transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
            duration: 0.5,
            ease: "power2.out",
            overwrite: "auto"
        });
    });
}

/* --------------------------------------------------------------------------
   COMMUNITY CAROUSEL (Horizontal Scroll Pinned & Touch Swipe)
   -------------------------------------------------------------------------- */
function initCommunityCarousel(hasGsap) {
    const viewport = document.getElementById("community-carousel");
    const track = document.getElementById("community-track");
    const prevButton = document.querySelector(".carousel-btn.prev");
    const nextButton = document.querySelector(".carousel-btn.next");
    if (!viewport || !track) return;

    const posts = [
        "Современный ритм жизни часто сопровождается большим количеством задач и обязательств. Учеба, работа, домашние дела и общение требуют времени и энергии. В результате многие сталкиваются со стрессом, который может негативно влиять на самочувствие и настроение.",
        "Новые знакомства могут приносить положительные эмоции и интересный опыт. Однако важно обращать внимание на поведение человека и вовремя замечать тревожные сигналы, которые могут указывать на возможные проблемы в будущем. Одним из таких признаков является неуважение к личным границам.",
        "Даже в привычной городской среде важно сохранять внимательность к окружающей обстановке. Перед выходом из дома полезно проверить заряд телефона, включить геолокацию и сообщить близким о своих планах, если предстоит поздняя поездка или прогулка в незнаком месте.",
        "Используйте надёжные пароли, не публикуйте в открытом доступе информацию о своём точном местоположении и будьте осторожны при общении с незнакомыми людьми в интернете. Современные технологии помогают оставаться на связи, но требуют внимательного отношения к личным данным.",
        "Сон играет важную роль в поддержании физического и эмоционального здоровья. Во время отдыха организм восстанавливает силы, а мозг обрабатывает информацию, полученную за день. Недостаток сна может приводить к усталости, снижению концентрации и ухудшению настроения. Одной из распространенных причин проблем.",
        "Даже в привычной городской среде важно сохранять внимательность к окружающей обстановке. Перед выходом из дома полезно проверить заряд телефона, включить геолокацию и сообщить близким о своих планах. Такие простые действия занимают всего несколько минут, но могут помочь быстрее получить помощь в непредвиденной ситуации."
    ];

    const postImages = [
        "IMAGE/post1.jpg",
        "IMAGE/post2.jpg",
        "IMAGE/post3.jpg",
        "IMAGE/post4.jpg",
        "IMAGE/post5.jpg",
        "IMAGE/post6.jpg"
    ];

    track.innerHTML = posts.map((text, index) => `
        <article class="community-card">

            <div class="post-author">
                <img class="author-photo" src="IMAGE/avt.jpg" alt="Автор">

                <div>
                    <b>Статья ${index + 1}</b>
                    <small>12.06.2026</small>
                </div>
            </div>

            <p>${text}</p>

            <div class="post-photo">
                <img src="${postImages[index]}" alt="Фото статьи">
            </div>

        </article>
    `).join("");

    let index = 0;
    let startX = 0;
    let currentX = 0;
    let isDragging = false;

    const getStep = () => {
        const card = track.querySelector(".community-card");
        if (!card) return viewport.clientWidth;
        const gap = parseFloat(getComputedStyle(track).gap) || 0;
        return card.getBoundingClientRect().width + gap;
    };

    const visibleCount = () => {
        if (window.matchMedia("(max-width: 834px)").matches) return 1;
        if (window.matchMedia("(max-width: 1194px)").matches) return 2;
        return 3;
    };

    const apply = () => {
        const maxIndex = posts.length - visibleCount();
        if (index < 0) index = maxIndex;
        if (index > maxIndex) index = 0;
        track.style.transform = `translateX(${-index * getStep()}px)`;
    };

    const next = () => {
        index += 1;
        apply();
    };

    const prev = () => {
        index -= 1;
        apply();
    };

    // Autoplay logic
    let autoplayInterval = null;
    const startAutoplay = () => {
        if (!autoplayInterval) {
            autoplayInterval = setInterval(next, 4000);
        }
    };
    const stopAutoplay = () => {
        if (autoplayInterval) {
            clearInterval(autoplayInterval);
            autoplayInterval = null;
        }
    };

    const handleNextClick = () => {
        stopAutoplay();
        next();
        startAutoplay();
    };

    const handlePrevClick = () => {
        stopAutoplay();
        prev();
        startAutoplay();
    };

    if (prevButton && nextButton) {
        prevButton.addEventListener("click", handlePrevClick);
        nextButton.addEventListener("click", handleNextClick);
    }

    window.addEventListener("resize", apply);

    // Pause autoplay on hover
    viewport.addEventListener("mouseenter", stopAutoplay);
    viewport.addEventListener("mouseleave", startAutoplay);

    // Touch and Drag swipe listeners
    viewport.addEventListener("pointerdown", (event) => {
        stopAutoplay();
        isDragging = true;
        startX = event.clientX;
        currentX = startX;
        viewport.classList.add("dragging");
        viewport.setPointerCapture(event.pointerId);
    });

    viewport.addEventListener("pointermove", (event) => {
        if (!isDragging) return;
        currentX = event.clientX;
    });

    viewport.addEventListener("pointerup", () => {
        if (!isDragging) return;
        const delta = currentX - startX;
        if (Math.abs(delta) > 50) {
            delta < 0 ? next() : prev();
        }
        isDragging = false;
        viewport.classList.remove("dragging");
        startAutoplay();
    });

    viewport.addEventListener("pointercancel", () => {
        isDragging = false;
        viewport.classList.remove("dragging");
        startAutoplay();
    });

    startAutoplay();



    apply();
}

/* --------------------------------------------------------------------------
   OPEN CHATS (Typewriter effect + Simulated dialogue)
   -------------------------------------------------------------------------- */
function initChats(hasGsap) {
    const target = document.getElementById("typing-text");
    const text = "ВЫ НЕ ОДНИ! ВОКРУГ МНОГО ЛЮДЕЙ ГОТОВЫХ ПОДДЕРЖАТЬ, ПОМОЧЬ СОВЕТОМ ИЛИ ПРОСТО БЫТЬ РЯДОМ КОГДА ЭТО ДЕЙСТВИТЕЛЬНО ВАЖНО";
    let started = false;

    const start = () => {
        if (started || !target) return;
        started = true;

        // Hide messages at start to simulate live typing chat
        const messages = document.querySelectorAll("#chat-body .message");
        messages.forEach((msg, idx) => {
            if (idx > 0) msg.classList.add("hidden-message");
        });

        // Start typewriter
        typeText(text, target);
            // After typewriter finishes, start simulating live messages
            simulateLiveChat();
    };

    if (hasGsap) {
        ScrollTrigger.create({
            trigger: "#open-chats",
            start: "top 70%",
            onEnter: start
        });
    } else {
        start();
    }
}

function typeText(text, element, index = 0) {

    if (index < text.length) {

        element.innerHTML =
            `${text.slice(0, index + 1)}<span class="chat-cursor">|</span>`;

        setTimeout(() => {
            typeText(text, element, index + 1);
        }, 80); // скорость печати
    }

    else {

        setTimeout(() => {

            element.innerHTML = "";

            typeText(text, element, 0);

        }, 3000); // сколько ждать после полной печати

    }

}

function simulateLiveChat() {
    const chatBody = document.getElementById("chat-body");
    const chatInput = document.querySelector(".chat-footer input");
    const sendButton = document.querySelector(".chat-footer button");
    const hiddenMessages = Array.from(document.querySelectorAll("#chat-body .hidden-message"));

    if (!chatBody || hiddenMessages.length < 2) return;

    // Outgoing message to simulate typing in input
    const outgoingMsgEl = hiddenMessages[0];
    const outgoingText = outgoingMsgEl.querySelector("span").textContent;

    // Incoming message (Alina)
    const incomingMsgEl = hiddenMessages[1];

    // Create typing indicator structure dynamically
    const typingIndicator = document.createElement("div");
    typingIndicator.className = "message typing-indicator";
    typingIndicator.innerHTML = `
        <span>
            <span class="typing-dots"></span>
            <span class="typing-dots"></span>
            <span class="typing-dots"></span>
        </span>
    `;

    // Simulate typing the outgoing message in input
    const typeInInput = (text, index, callback) => {
        if (index < text.length) {
            if (chatInput) {
                chatInput.value = text.slice(0, index + 1);
            }
            window.setTimeout(() => typeInInput(text, index + 1, callback), 60);
            return;
        }

        // Highlight send button briefly
        if (sendButton) {
            sendButton.style.transform = "scale(1.15)";
            sendButton.style.background = "var(--primary-hover)";
        }

        window.setTimeout(() => {
            if (sendButton) {
                sendButton.style.transform = "";
                sendButton.style.background = "";
            }
            if (chatInput) {
                chatInput.value = "";
            }
            callback();
        }, 400);
    };

    // Trigger typing simulation
    window.setTimeout(() => {
        if (chatInput) {
            chatInput.disabled = false;
            //chatInput.focus();
        }
        typeInInput(outgoingText, 0, () => {
            if (chatInput) {
                chatInput.disabled = true;
                chatInput.blur();
            }

            // Show the outgoing message
            outgoingMsgEl.classList.remove("hidden-message");
            chatBody.scrollTop = chatBody.scrollHeight;

            // After a delay, show incoming user typing
            window.setTimeout(() => {
                chatBody.appendChild(typingIndicator);
                typingIndicator.style.display = "flex";
                chatBody.scrollTop = chatBody.scrollHeight;

                // Hide typing indicator and show incoming message
                window.setTimeout(() => {
                    typingIndicator.remove();
                    incomingMsgEl.classList.remove("hidden-message");
                    setTimeout(() => {

                        const messages = document.querySelectorAll("#chat-body .message");

                        messages.forEach((msg, idx) => {
                            if (idx > 0) {
                                msg.classList.add("hidden-message");
                            }
                        });

                        chatBody.scrollTop = 0;

                        simulateLiveChat();

                    }, 5000);
                    chatBody.scrollTop = chatBody.scrollHeight;
                }, 2000);

            }, 1200);
        });
    }, 1500);
}

/* --------------------------------------------------------------------------
   SOS BUTTON PRESS AND HOLD INTERACTION (3 seconds)
   -------------------------------------------------------------------------- */
function initSosButton() {
    const btn = document.querySelector(".sos-btn");
    const progressBar = document.querySelector(".sos-progress-bar");
    const successAlert = document.getElementById("sos-success-alert");
    if (!btn || !progressBar || !successAlert) return;

    // Circular perimeter = 2 * PI * r = 2 * 3.14159 * 45 = 282.74
    const perimeter = 282.74;
    progressBar.style.strokeDashoffset = perimeter;

    let holdTimer = null;
    let startTime = 0;
    const holdDuration = 3000; // 3 seconds in ms
    let isHolding = false;

    const startHold = (e) => {
        if (e.button && e.button !== 0) return; // Only trigger for left click
        isHolding = true;
        btn.classList.add("holding");
        startTime = Date.now();

        // Circular progress render loop
        const tick = () => {
            if (!isHolding) return;
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / holdDuration, 1);

            // Update circular path offset
            progressBar.style.strokeDashoffset = perimeter - (progress * perimeter);

            if (progress < 1) {
                holdTimer = requestAnimationFrame(tick);
            } else {
                triggerSos();
            }
        };
        holdTimer = requestAnimationFrame(tick);
    };

    const cancelHold = () => {
        if (!isHolding) return;
        isHolding = false;
        btn.classList.remove("holding");
        cancelAnimationFrame(holdTimer);

        // Animate offset smoothly back to full (empty bar)
        let returnStart = Date.now();
        const startOffset = parseFloat(progressBar.style.strokeDashoffset);

        const returnTick = () => {
            if (isHolding) return; // Interrupted by a new hold
            const elapsed = Date.now() - returnStart;
            const factor = Math.min(elapsed / 300, 1); // return in 300ms

            progressBar.style.strokeDashoffset = startOffset + factor * (perimeter - startOffset);

            if (factor < 1) {
                requestAnimationFrame(returnTick);
            }
        };
        requestAnimationFrame(returnTick);
    };

    const triggerSos = () => {
        isHolding = false;
        cancelAnimationFrame(holdTimer);
        progressBar.style.strokeDashoffset = 0;

        // Show fullscreen SOS alarm message
        successAlert.style.display = "flex";

        // Play subtle browser pulse vibration if supported
        if ("vibrate" in navigator) {
            navigator.vibrate([300, 100, 300, 100, 300]);
        }
    };

    // Close SOS popup on click
    successAlert.addEventListener("click", () => {
        successAlert.style.display = "none";
        progressBar.style.strokeDashoffset = perimeter;
    });

    // Press listeners
    btn.addEventListener("mousedown", startHold);
    btn.addEventListener("touchstart", startHold, { passive: true });

    // Release/leave listeners
    btn.addEventListener("mouseup", cancelHold);
    btn.addEventListener("mouseleave", cancelHold);
    btn.addEventListener("touchend", cancelHold);
    btn.addEventListener("touchcancel", cancelHold);
}

/* --------------------------------------------------------------------------
   NAVBAR HIGHLIGHT SYNC ON SCROLL
   -------------------------------------------------------------------------- */
function initNavHighlight(hasGsap) {
    const navLinks = document.querySelectorAll(".header-nav a");
    const sections = document.querySelectorAll("section");

    if (hasGsap) {
        sections.forEach((section) => {
            const id = section.getAttribute("id");
            const navLink = document.querySelector(`.header-nav a[href="#${id}"]`);
            if (!navLink) return;

            ScrollTrigger.create({
                trigger: section,
                start: "top 120px",
                end: "bottom 120px",
                onToggle: (self) => {
                    if (self.isActive) {
                        navLinks.forEach((l) => l.classList.remove("active"));
                        navLink.classList.add("active");
                    }
                }
            });
        });
    } else {
        // Fallback standard event scroll handler
        window.addEventListener("scroll", () => {
            let current = "";
            sections.forEach((section) => {
                const sectionTop = section.offsetTop - 120;
                if (window.scrollY >= sectionTop) {
                    current = section.getAttribute("id");
                }
            });

            navLinks.forEach((link) => {
                link.classList.remove("active");
                if (link.getAttribute("href") === `#${current}`) {
                    link.classList.add("active");
                }
            });
        });
    }
}

/* --------------------------------------------------------------------------
   SMOOTH ANCHOR SCROLLING WITH SCROLLTRIGGER SUPPORT
   -------------------------------------------------------------------------- */
function initAnchorScroll(hasGsap) {
    const links = document.querySelectorAll('.header-nav a, .header-actions a, .header-logo');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    if (lenis) {
                        lenis.scrollTo(target, {
                            offset: -80,
                            duration: 1.4,
                            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
                        });
                    } else {
                        let scrollY = 0;
                        if (hasGsap) {
                            const trigger = ScrollTrigger.create({
                                trigger: target,
                                start: "top 80px"
                            });
                            scrollY = trigger.start;
                            trigger.kill();
                        } else {
                            scrollY = target.offsetTop - 80;
                        }

                        window.scrollTo({
                            top: scrollY,
                            behavior: 'smooth'
                        });
                    }

                    // Update URL hash without causing viewport jump
                    history.replaceState(null, null, window.location.pathname);
                }
            }
        });
    });
}

function initFloatingMascots() {

    const container = document.getElementById("floating-mascots");

    if (!container) return;

    const mascots = [
        "IMAGE/mascot1.png",
        "IMAGE/mascot2.png",
        "IMAGE/mascot3.png",
        "IMAGE/mascot4.png"
    ];

    const pageHeight = document.body.scrollHeight;

    const createMascot = (index) => {

        const img = document.createElement("img");

        img.className = "floating-mascot";

        img.src = mascots[Math.floor(Math.random() * mascots.length)];

        const size = 50 + Math.random() * 60;

        img.style.width = `${size}px`;

        const startY =
            (pageHeight / 16) * index +
            (Math.random() * 300 - 150);

        img.style.top = `${startY}px`;

        const fromLeft = Math.random() > 0.5;

        const moveDistance = 300 + Math.random() * 100;

        container.appendChild(img);

        if (fromLeft) {

            img.style.left = `${-size * 0.4}px`;

            gsap.to(img, {
                x: fromLeft ? moveDistance : -moveDistance,
                y: -150 + Math.random() * 360,
                rotation: -60 + Math.random() * 120,
                duration: 5 + Math.random() * 2,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut"
            });

        } else {

            img.style.left = `${window.innerWidth - size * 0.6}px`;

            gsap.to(img, {
                x: -moveDistance,
                y: -40 + Math.random() * 80,
                rotation: -20 + Math.random() * 40,
                duration: 4 + Math.random() * 4,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut"
            });

        }

        gsap.to(img, {
            scale: 0.9 + Math.random() * 0.3,
            duration: 2 + Math.random() * 2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });

    };

    for (let i = 0; i < 16; i++) {
        createMascot(i);
    }

}

window.addEventListener("load", initFloatingMascots);