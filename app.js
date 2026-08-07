/* ==========================================================================
   ALL CARE - MAIN LOGIC
   Search Filters, Live Simulator, Dark Mode, Forms & Interactions
   ========================================================================== */

// --- Mock Caregivers Database ---
const CAREGIVERS_DB = [
    {
        name: "Sofía Ramos",
        rating: 4.9,
        specialtyKey: "demencia",
        specialties: ["Alzheimer", "Demencia", "Estimulación Cognitiva"],
        bio: "Enfermera auxiliar con 5 años de experiencia especializada en el cuidado cognitivo y estimulación diaria de adultos mayores con Alzheimer.",
        rate: 120,
        initials: "SR"
    },
    {
        name: "Carlos Mendoza",
        rating: 4.8,
        specialtyKey: "terapia",
        specialties: ["Terapia Física", "Rehabilitación", "Post-Operados"],
        bio: "Fisioterapeuta dedicado a la recuperación física, ejercicios de movilidad y asistencia en post-operatorios de adultos mayores a domicilio.",
        rate: 150,
        initials: "CM"
    },
    {
        name: "Lucía Gómez",
        rating: 4.7,
        specialtyKey: "compania",
        specialties: ["Acompañamiento", "Preparación de Alimentos", "Pasatiempos"],
        bio: "Asistente del hogar enfocada en brindar compañía de calidad, paseos al aire libre, juegos de mesa y apoyo en las actividades diarias.",
        rate: 90,
        initials: "LG"
    },
    {
        name: "Elena Torres",
        rating: 5.0,
        specialtyKey: "enfermeria",
        specialties: ["Enfermería Clínica", "Inyectables", "Cuidados Paliativos"],
        bio: "Licenciada en Enfermería con más de 10 años de experiencia en cuidados médicos avanzados, administración de medicamentos y soporte continuo.",
        rate: 180,
        initials: "ET"
    },
    {
        name: "Antony Castillo",
        rating: 4.9,
        specialtyKey: "terapia",
        specialties: ["Rehabilitación Motriz", "Masoterapia", "Movilidad Reducida"],
        bio: "Especialista en movilidad reducida y rehabilitación motriz. Apasionado por devolver la independencia física a las personas de la edad de oro.",
        rate: 140,
        initials: "AC"
    },
    {
        name: "Valeria Tejeda",
        rating: 4.8,
        specialtyKey: "demencia",
        specialties: ["Alzheimer Inicial", "Demencia Senil", "Apoyo Emocional"],
        bio: "Psicóloga social enfocada en el acompañamiento gerontológico y apoyo emocional de pacientes con demencia senil en etapas iniciales.",
        rate: 130,
        initials: "VT"
    }
];

// --- Mock Live Simulator State ---
const DEFAULT_TASKS = [
    { id: "task-hygiene", name: "Higiene matutina", time: "08:30 AM", checked: true },
    { id: "task-breakfast", name: "Desayuno saludable", time: "09:15 AM", checked: true },
    { id: "task-meds", name: "Medicación recetada", time: "Pendiente (13:00)", checked: false },
    { id: "task-food", name: "Almuerzo balanceado", time: "Pendiente (13:30)", checked: false },
    { id: "task-walk", name: "Paseo de estimulación", time: "Pendiente (16:00)", checked: false }
];

const DEFAULT_FEED = [
    { time: "09:15 AM", icon: "🍳", label: "Desayuno", text: "Finalizó todo el desayuno. Buen apetito." },
    { time: "08:30 AM", icon: "🛁", label: "Higiene", text: "Baño y aseo matutino completado con éxito." }
];

let currentTasks = JSON.parse(JSON.stringify(DEFAULT_TASKS));
let currentFeed = JSON.parse(JSON.stringify(DEFAULT_FEED));

// --- DOM Loaded Initializations ---
document.addEventListener("DOMContentLoaded", () => {
    // 1. Render Caregivers Directory
    renderCaregivers(CAREGIVERS_DB);
    initDirectoryFilters();

    // 2. Initialize Live Monitor Simulator
    initLiveSimulator();

    // 3. Initialize Theme Management
    initThemeManager();

    // 4. Initialize Mobile Menu
    initMobileMenu();

    // 5. Initialize Forms
    initForms();
});

// ==========================================================================
// 1. CAREGIVERS DIRECTORY WIDGET
// ==========================================================================
function renderCaregivers(list) {
    const container = document.getElementById("caregivers-results-container");
    if (!container) return;

    if (list.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 48px; color: var(--text-secondary);">
                <p style="font-size: 1.2rem; margin-bottom: 8px;">No se encontraron cuidadores.</p>
                <p style="font-size: 0.9rem; color: var(--text-muted);">Prueba con otros criterios de búsqueda o filtros.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = list.map(c => `
        <article class="caregiver-card">
            <div class="card-top">
                <div class="avatar-fallback">
                    ${c.initials}
                    <span class="verified-badge" title="Cuidador Verificado">✓</span>
                </div>
                <div class="card-top-info">
                    <h4>${c.name}</h4>
                    <div class="caregiver-rating">
                        <svg class="star-icon" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        <span>${c.rating.toFixed(1)}</span>
                    </div>
                </div>
            </div>
            <div class="card-body">
                <p class="caregiver-bio">${c.bio}</p>
                <div class="caregiver-specialties">
                    ${c.specialties.map(spec => `<span class="specialty-tag">${spec}</span>`).join('')}
                </div>
            </div>
            <div class="card-bottom">
                <div class="caregiver-rate">
                    <span class="rate-label">Tarifa por hora</span>
                    <span class="rate-value">L ${c.rate}.00</span>
                </div>
                <a href="#registro" class="btn secondary-btn select-btn">Contratar</a>
            </div>
        </article>
    `).join('');
}

function initDirectoryFilters() {
    const searchInput = document.getElementById("caregiver-search");
    const filterButtons = document.querySelectorAll("#specialty-filters .filter-btn");

    let activeFilter = "todos";
    let activeSearch = "";

    function applyFilters() {
        let filtered = CAREGIVERS_DB;

        // Apply search query
        if (activeSearch.trim() !== "") {
            const query = activeSearch.toLowerCase();
            filtered = filtered.filter(c => 
                c.name.toLowerCase().includes(query) || 
                c.specialties.some(s => s.toLowerCase().includes(query)) ||
                c.bio.toLowerCase().includes(query)
            );
        }

        // Apply category filter
        if (activeFilter !== "todos") {
            filtered = filtered.filter(c => c.specialtyKey === activeFilter);
        }

        renderCaregivers(filtered);
    }

    // Search bar event listener
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            activeSearch = e.target.value;
            applyFilters();
        });
    }

    // Category button filters
    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeFilter = btn.getAttribute("data-specialty");
            applyFilters();
        });
    });
}

// ==========================================================================
// 2. LIVE DASHBOARD MONITOR SIMULATOR
// ==========================================================================
function initLiveSimulator() {
    const simMedsBtn = document.getElementById("sim-btn-med");
    const simFoodBtn = document.getElementById("sim-btn-food");
    const simWalkBtn = document.getElementById("sim-btn-walk");
    const simSleepBtn = document.getElementById("sim-btn-sleep");
    const simResetBtn = document.getElementById("sim-reset-btn");

    if (simMedsBtn) {
        simMedsBtn.addEventListener("click", () => triggerAction("med"));
    }
    if (simFoodBtn) {
        simFoodBtn.addEventListener("click", () => triggerAction("food"));
    }
    if (simWalkBtn) {
        simWalkBtn.addEventListener("click", () => triggerAction("walk"));
    }
    if (simSleepBtn) {
        simSleepBtn.addEventListener("click", () => triggerAction("sleep"));
    }
    if (simResetBtn) {
        simResetBtn.addEventListener("click", resetSimulation);
    }

    // Initial draw
    updateMockUI();
}

function triggerAction(action) {
    const now = new Date();
    // Format current time like HH:MM AM/PM
    let hours = now.getHours();
    let minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? '0'+minutes : minutes;
    const timeStr = `${hours}:${minutes} ${ampm}`;

    let eventText = "";
    let taskId = "";
    let logTime = timeStr;

    switch(action) {
        case "med":
            taskId = "task-meds";
            eventText = "💊 <strong>Medicación:</strong> Don Ernesto tomó su pastilla de la presión (Losartán 50mg) según el horario.";
            break;
        case "food":
            taskId = "task-food";
            eventText = "🍽️ <strong>Almuerzo:</strong> Almuerzo balanceado completado. Sopa de verduras y pollo, té natural. Apetito excelente.";
            break;
        case "walk":
            taskId = "task-walk";
            eventText = "🌳 <strong>Paseo:</strong> Paseo de estimulación por el jardín. Caminata lenta de 15 min y ejercicios de articulaciones.";
            break;
        case "sleep":
            // Sleep is a custom log event, it doesn't affect standard tasks checklist
            eventText = "🛏️ <strong>Descanso:</strong> Don Ernesto inició su siesta de la tarde. Ritmo de sueño regular.";
            break;
    }

    // Update tasks checklist status
    if (taskId) {
        const task = currentTasks.find(t => t.id === taskId);
        if (task && !task.checked) {
            task.checked = true;
            task.time = logTime;
            
            // Add feed event
            currentFeed.unshift({
                time: logTime,
                icon: action === "med" ? "💊" : action === "food" ? "🍽=" : "🌳",
                text: eventText
            });

            // Highlight button as clicked / active
            const btn = document.getElementById(`sim-btn-${action}`);
            if (btn) {
                btn.classList.add("active-action");
                btn.setAttribute("disabled", "true");
            }
        }
    } else if (action === "sleep") {
        // Just append sleep event
        currentFeed.unshift({
            time: logTime,
            icon: "🛏️",
            text: eventText
        });
        const btn = document.getElementById("sim-btn-sleep");
        if (btn) {
            btn.classList.add("active-action");
            btn.setAttribute("disabled", "true");
        }
    }

    updateMockUI();
}

function updateMockUI() {
    const checklistContainer = document.getElementById("mock-tasks-checklist");
    const feedContainer = document.getElementById("mock-activity-feed");

    if (checklistContainer) {
        checklistContainer.innerHTML = currentTasks.map(t => `
            <li class="mock-task-item ${t.checked ? 'checked' : ''}" id="${t.id}">
                <span class="check-box">${t.checked ? '✓' : ''}</span>
                <span class="task-name">${t.name}</span>
                <span class="task-time">${t.time}</span>
            </li>
        `).join('');
    }

    if (feedContainer) {
        feedContainer.innerHTML = currentFeed.map(evt => `
            <div class="feed-event">
                <span class="feed-time">${evt.time}</span>
                <div class="feed-content">
                    <p class="feed-text">${evt.text}</p>
                </div>
            </div>
        `).join('');
    }
}

function resetSimulation() {
    currentTasks = JSON.parse(JSON.stringify(DEFAULT_TASKS));
    currentFeed = JSON.parse(JSON.stringify(DEFAULT_FEED));

    // Reset control buttons UI
    ["med", "food", "walk", "sleep"].forEach(act => {
        const btn = document.getElementById(`sim-btn-${act}`);
        if (btn) {
            btn.classList.remove("active-action");
            btn.removeAttribute("disabled");
        }
    });

    updateMockUI();
}

// ==========================================================================
// 3. THEME MANAGEMENT (LIGHT / DARK)
// ==========================================================================
function initThemeManager() {
    const themeBtn = document.getElementById("theme-btn");
    if (!themeBtn) return;

    // Check saved theme in localStorage or browser settings
    const savedTheme = localStorage.getItem("allcare-theme");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    if (savedTheme === "dark" || (!savedTheme && systemPrefersDark)) {
        setTheme("dark");
    } else {
        setTheme("light");
    }

    themeBtn.addEventListener("click", () => {
        if (document.body.classList.contains("dark-theme")) {
            setTheme("light");
        } else {
            setTheme("dark");
        }
    });
}

function setTheme(theme) {
    if (theme === "dark") {
        document.body.classList.remove("light-theme");
        document.body.classList.add("dark-theme");
        localStorage.setItem("allcare-theme", "dark");
    } else {
        document.body.classList.remove("dark-theme");
        document.body.classList.add("light-theme");
        localStorage.setItem("allcare-theme", "light");
    }
}

// ==========================================================================
// 4. MOBILE NAVIGATION MENU DRAWER
// ==========================================================================
function initMobileMenu() {
    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const closeBtn = document.getElementById("drawer-close-btn");
    const drawer = document.getElementById("mobile-navigation-drawer");
    const drawerLinks = document.querySelectorAll(".drawer-item");

    if (!toggleBtn || !drawer) return;

    toggleBtn.addEventListener("click", () => {
        drawer.classList.add("open");
    });

    if (closeBtn) {
        closeBtn.addEventListener("click", () => {
            drawer.classList.remove("open");
        });
    }

    // Close drawer when link clicked
    drawerLinks.forEach(link => {
        link.addEventListener("click", () => {
            drawer.classList.remove("open");
        });
    });

    // Close when clicking outside of drawer content
    document.addEventListener("click", (e) => {
        if (drawer.classList.contains("open") && 
            !drawer.contains(e.target) && 
            !toggleBtn.contains(e.target)) {
            drawer.classList.remove("open");
        }
    });
}

// ==========================================================================
// 5. REGISTRATION FORMS INTERACTION
// ==========================================================================
function initForms() {
    const familyForm = document.getElementById("family-reg-form");
    const caregiverForm = document.getElementById("caregiver-reg-form");
    
    const familySuccess = document.getElementById("family-success-msg");
    const caregiverSuccess = document.getElementById("caregiver-success-msg");

    if (familyForm && familySuccess) {
        familyForm.addEventListener("submit", (e) => {
            e.preventDefault();
            // Perform simulated network delay
            const submitBtn = document.getElementById("btn-submit-family");
            if (submitBtn) {
                submitBtn.innerText = "Enviando...";
                submitBtn.setAttribute("disabled", "true");
            }
            
            setTimeout(() => {
                familySuccess.classList.add("visible");
                familyForm.reset();
            }, 1000);
        });
    }

    if (caregiverForm && caregiverSuccess) {
        caregiverForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById("btn-submit-caregiver");
            if (submitBtn) {
                submitBtn.innerText = "Registrando...";
                submitBtn.setAttribute("disabled", "true");
            }
            
            setTimeout(() => {
                caregiverSuccess.classList.add("visible");
                caregiverForm.reset();
            }, 1000);
        });
    }

    // Check query parameters to highlight/scroll to the caregiver form
    const urlParams = new URLSearchParams(window.location.search);
    const rol = urlParams.get('rol');
    if (rol === 'cuidador') {
        const caregiverFormCard = document.getElementById("registro-cuidador");
        if (caregiverFormCard) {
            setTimeout(() => {
                caregiverFormCard.style.outline = "2px solid var(--color-secondary)";
                caregiverFormCard.style.boxShadow = "0 0 20px var(--color-secondary-glow)";
                caregiverFormCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 200);
        }
    }
}

// ==========================================================================
// 6. BUSINESS CANVAS / INVESTMENT TAB INTERACTIVITY
// ==========================================================================
const tabButtons = document.querySelectorAll("#business-tabs .tab-btn");
const tabPanes = document.querySelectorAll(".tab-pane");

tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        // Deactivate all buttons & panes
        tabButtons.forEach(b => b.classList.remove("active"));
        tabPanes.forEach(p => p.classList.remove("active"));

        // Activate selected button & pane
        btn.classList.add("active");
        const paneId = btn.getAttribute("data-tab");
        const targetPane = document.getElementById(paneId);
        if (targetPane) {
            targetPane.classList.add("active");
        }
    });
});

// ==========================================================================
// 7. ACTIVE NAVIGATION LINK INDICATOR ON SCROLL
// ==========================================================================
function initScrollHighlight() {
    const sections = document.querySelectorAll("section");
    const navItems = document.querySelectorAll(".nav-menu .nav-item");

    window.addEventListener("scroll", () => {
        let currentSectionId = "inicio";
        const scrollPosition = window.scrollY + 100; // offset for navbar height

        sections.forEach(sec => {
            const secTop = sec.offsetTop;
            const secHeight = sec.offsetHeight;
            if (scrollPosition >= secTop && scrollPosition < secTop + secHeight) {
                currentSectionId = sec.getAttribute("id");
            }
        });

        navItems.forEach(item => {
            item.classList.remove("active");
            const href = item.getAttribute("href");
            if (href === `#${currentSectionId}`) {
                item.classList.add("active");
            }
        });
    });
}
