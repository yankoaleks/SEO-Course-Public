/* ==========================================================================
   SEO JUNIOR COURSE - INTERACTIVE SYSTEM CORE JAVASCRIPT
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // Initial Setup
    initTheme();
    setupMobileSidebar();
    setupChecklists();
    buildTableOfContents();
    setupCollapsibleQuestions();
    setupCodeCopy();
});

// ==========================================================================
// 1. Theme Management (Dark Slate / Light Nordic Sand)
// ==========================================================================
function initTheme() {
    const savedTheme = localStorage.getItem("seo-course-theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("seo-course-theme", newTheme);
}

// ==========================================================================
// 2. Mobile Sidebar Slide Navigation
// ==========================================================================
function toggleMobileSidebar() {
    const sidebar = document.querySelector(".app-sidebar");
    sidebar.classList.toggle("open");
}

function setupMobileSidebar() {
    // Close sidebar when clicking outside on mobile
    document.addEventListener("click", (e) => {
        const sidebar = document.querySelector(".app-sidebar");
        const mobileToggle = document.getElementById("mobile-toggle");
        
        if (sidebar && sidebar.classList.contains("open")) {
            if (!sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
                sidebar.classList.remove("open");
            }
        }
    });
}

// ==========================================================================
// 3. Interactive Checklists & LocalStorage Sync
// ==========================================================================
function setupChecklists() {
    const checkboxes = document.querySelectorAll(".checklist-checkbox");
    
    // Load saved states
    checkboxes.forEach(cb => {
        const savedState = localStorage.getItem(cb.id);
        if (savedState !== null) {
            cb.checked = savedState === "true";
            // Update visual line-through
            const textSpan = cb.closest(".checklist-label").querySelector(".checklist-text");
            if (cb.checked && textSpan) {
                textSpan.style.color = "var(--text-muted)";
                textSpan.style.textDecoration = "line-through";
            }
        }
        
        // Listen for changes
        cb.addEventListener("change", (e) => {
            const checked = e.target.checked;
            localStorage.setItem(e.target.id, checked);
            
            const textSpan = e.target.closest(".checklist-label").querySelector(".checklist-text");
            if (textSpan) {
                if (checked) {
                    textSpan.style.color = "var(--text-muted)";
                    textSpan.style.textDecoration = "line-through";
                } else {
                    textSpan.style.color = "var(--text-primary)";
                    textSpan.style.textDecoration = "none";
                }
            }
            
            // Re-calculate page and total progress
            updateAllProgress();
        });
    });
    
    // Perform initial calculations
    updateAllProgress();
}

function updateAllProgress() {
    const currentModuleEl = document.querySelector(".sidebar-link.active");
    const currentModuleId = currentModuleEl ? currentModuleEl.getAttribute("data-module-id") : null;
    
    const modules = ["J-01", "J-02", "J-03", "J-04", "J-05", "J-06", "J-07", "J-08"];
    let totalCheckpoints = 0;
    let totalChecked = 0;
    
    // Calculate progress for each module
    modules.forEach(modId => {
        let modTotal = 0;
        let modChecked = 0;
        
        const pageCheckboxes = document.querySelectorAll(`.checklist-checkbox[id^="chk-${modId}-"]`);
        
        if (pageCheckboxes.length > 0) {
            modTotal = pageCheckboxes.length;
            pageCheckboxes.forEach(cb => {
                if (cb.checked) modChecked++;
            });
            
            localStorage.setItem(`schema-total-${modId}`, modTotal);
            localStorage.setItem(`schema-checked-${modId}`, modChecked);
        } else {
            modTotal = parseInt(localStorage.getItem(`schema-total-${modId}`)) || 0;
            modChecked = parseInt(localStorage.getItem(`schema-checked-${modId}`)) || 0;
            
            if (modTotal === 0) {
                let localChecked = 0;
                for (let k = 0; k < localStorage.length; k++) {
                    const key = localStorage.key(k);
                    if (key && key.startsWith(`chk-${modId}-`)) {
                        if (localStorage.getItem(key) === "true") {
                            localChecked++;
                        }
                    }
                }
                modChecked = localChecked;
            }
        }
        
        const fallbacks = {"J-01": 9, "J-02": 11, "J-03": 7, "J-04": 6, "J-05": 8, "J-06": 8, "J-07": 8, "J-08": 7};
        if (modTotal === 0) {
            modTotal = fallbacks[modId] || 8;
        }
        
        totalCheckpoints += modTotal;
        totalChecked += modChecked;
        
        const modPercent = modTotal > 0 ? Math.round((modChecked / modTotal) * 100) : 0;
        
        // Update Sidebar Progress Badges
        const badge = document.getElementById(`badge-${modId}`);
        if (badge) {
            badge.innerText = `${modPercent}%`;
            if (modPercent === 100) {
                badge.style.backgroundColor = "var(--accent-emerald)";
                badge.style.color = "var(--text-inverse)";
            } else {
                badge.style.backgroundColor = "rgba(var(--accent-emerald-rgb), 0.1)";
                badge.style.color = "var(--accent-emerald)";
            }
        }
        
        // Update Course Hub Card Progress in index.html (if on index page)
        const cardFill = document.getElementById(`card-progress-fill-${modId}`);
        const cardText = document.getElementById(`card-progress-text-${modId}`);
        if (cardFill) {
            cardFill.style.width = `${modPercent}%`;
        }
        if (cardText) {
            cardText.innerText = `${modPercent}% пройдено`;
        }
        
        // If this is the current active module page, update top bar progress
        if (modId === currentModuleId) {
            const topProgress = document.getElementById("module-top-progress");
            const topPercent = document.getElementById("module-top-percent");
            if (topProgress) topProgress.style.width = `${modPercent}%`;
            if (topPercent) topPercent.innerText = `${modPercent}%`;
        }
    });
    
    // Overall Course Progress
    const overallPercent = totalCheckpoints > 0 ? Math.round((totalChecked / totalCheckpoints) * 100) : 0;
    
    // Update Top bar overall progress (on index.html)
    const topCourseProgress = document.getElementById("course-top-progress");
    const topCoursePercent = document.getElementById("course-top-percent");
    if (topCourseProgress) topCourseProgress.style.width = `${overallPercent}%`;
    if (topCoursePercent) topCoursePercent.innerText = `${overallPercent}%`;
    
    // Update Circular Chart on index dashboard
    const chartFill = document.getElementById("overall-chart-fill");
    const chartPercent = document.getElementById("overall-chart-percent");
    if (chartFill) {
        const dashArray = `${overallPercent}, 100`;
        chartFill.setAttribute("stroke-dasharray", dashArray);
    }
    if (chartPercent) {
        chartPercent.innerText = `${overallPercent}%`;
    }
    
    // Update Stats widget (on index.html)
    const statsChecked = document.getElementById("stats-total-checked");
    if (statsChecked) {
        statsChecked.innerText = `${totalChecked} из ${totalCheckpoints} чек-поинтов`;
    }
}

// ==========================================================================
// 4. Dynamic Right-Side Table of Contents (TOC) & ScrollSpy
// ==========================================================================
function buildTableOfContents() {
    const tocList = document.getElementById("toc-list");
    if (!tocList) return;
    
    tocList.innerHTML = "";
    
    // Find all H2 headings with ids (excluding main title)
    const headings = document.querySelectorAll(".module-content h2[id]");
    
    if (headings.length === 0) {
        const tocPane = document.querySelector(".toc-pane");
        if (tocPane) tocPane.style.display = "none";
        return;
    }
    
    // Dynamically insert elements
    headings.forEach((heading, idx) => {
        const titleText = heading.innerText.replace(/^\d+\.\s*/, "").replace(/^[🎯📚✓❓🏆]\s*/, "");
        const anchorId = heading.id;
        
        const li = document.createElement("li");
        li.className = "toc-item";
        
        const a = document.createElement("a");
        a.href = `#${anchorId}`;
        a.className = "toc-link";
        a.innerText = titleText;
        if (idx === 0) a.classList.add("active");
        
        li.appendChild(a);
        tocList.appendChild(li);
    });
    
    // ScrollSpy Observer to track active section on scroll
    const observerOptions = {
        root: document.querySelector(".reading-pane"),
        rootMargin: "0px 0px -70% 0px",
        threshold: 0
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute("id");
                
                document.querySelectorAll(".toc-link").forEach(link => {
                    link.classList.remove("active");
                });
                
                const activeLink = document.querySelector(`.toc-link[href="#${id}"]`);
                if (activeLink) activeLink.classList.add("active");
            }
        });
    }, observerOptions);
    
    headings.forEach(heading => observer.observe(heading));
}

// ==========================================================================
// 5. Accordion Collapsible Questions & Student Notes
// ==========================================================================
function setupCollapsibleQuestions() {
    const questionsHeader = document.getElementById("questions");
    if (!questionsHeader) return;
    
    let sibling = questionsHeader.nextElementSibling;
    let listElement = null;
    
    while (sibling) {
        if (sibling.tagName === "H2" || sibling.className.includes("section-divider")) {
            break;
        }
        if (sibling.tagName === "OL" || sibling.tagName === "UL") {
            listElement = sibling;
            break;
        }
        sibling = sibling.nextElementSibling;
    }
    
    if (!listElement) return;
    
    const listItems = listElement.querySelectorAll("li");
    if (listItems.length === 0) return;
    
    const container = document.createElement("div");
    container.className = "questions-interactive-container";
    
    const sampleAnswersMap = {
        // Module J-01
        "Чем краулинг отличается от индексации?": "Краулинг — это процесс нахождения и сканирования страниц роботом (Googlebot загружает сырой код страницы). Индексация — это процесс обработки этого кода, рендеринга JS, анализа структуры и качества, и последующего добавления в общую базу данных Google, откуда страница затем попадает в выдачу.",
        "Почему страница может быть доступна пользователю, но недоступна Googlebot?": "1. Страница заблокирована директивой Disallow в файле robots.txt. 2. Требуется авторизация или сессионные куки (Stateless Googlebot не авторизуется). 3. Сервер блокирует IP-адреса Google по геолокации или файрволом. 4. Важный контент рендерится исключительно по действию пользователя (клик, скролл).",
        "Что делает robots.txt?": "robots.txt дает инструкции поисковым роботам о том, какие директории или страницы им разрешено СКАНИРОВАТЬ. Он экономит краулинговый бюджет сайта, но напрямую НЕ запрещает индексацию.",
        "Чем noindex отличается от Disallow в robots.txt?": "robots.txt Disallow блокирует СКАНИРОВАНИЕ (бот не заходит на страницу). noindex блокирует ИНДЕКСАЦИЮ (бот заходит, видит тег noindex и убирает/не добавляет ее в индекс). Блокировать в robots.txt страницу с noindex — грубая ошибка, так как бот просто не увидит noindex.",
        "Что такое canonical и когда его использовать?": "rel=\"canonical\" — это тег-указатель главной страницы для поисковика. Используется, когда на сайте есть несколько полных или частичных страниц-дублей (параметры сортировки, UTM-метки, разные протоколы), чтобы объединить их ссылочный вес на одной целевой URL.",
        "Почему JavaScript-сайты могут индексироваться медленнее?": "Googlebot индексирует JS в два этапа (Wave 1 и Wave 2). Сначала он читает HTML, а рендеринг JS откладывает в очередь, пока не появятся свободные мощности. Задержка между волнами может составлять до нескольких недель.",
        "Почему страница может быть в индексе, но не получать трафик?": "1. Страница ранжируется слишком низко (за пределами ТОП-10). 2. Низкий CTR сниппета в выдаче (плохой Title/Description). 3. Запрос пользователя имеет информационный интент, а страница — коммерческая (или наоборот). 4. Нет поискового спроса на тему страницы.",
        "Как проверить, есть ли URL в индексе Google?": "1. С помощью оператора поиска `site:URL` в строке Google. 2. Использовать инструмент 'URL Inspection Tool' (Проверка URL) внутри кабинета Google Search Console.",
        "Что такое Helpful Content System и как она влияет на весь домен?": "Это алгоритм, оценивающий общую полезность сайта для пользователей. Если система находит критическую долю бесполезного, неоригинального или сгенерированного ИИ контента без добавочной ценности, она накладывает понижающий сигнал на ВЕСЬ домен целиком.",
        "Какова очерёдность факторов ранжирования по уровням приоритета?": "1. Доступность (сервер 200, robots.txt, noindex). 2. Соответствие интенту и качество контента (E-E-A-T). 3. Скорость и удобство (Core Web Vitals, мобильная адаптивность). 4. Ссылочный авторитет сайта (трастовые бэклинки).",
        
        // Module J-02
        "Чем robots.txt отличается от noindex?": "Robots.txt запрещает сканирование (бот не заходит), а noindex запрещает индексацию (бот заходит, видит запрет и убирает страницу из индекса).",
        "Почему нельзя закрывать CSS и JS в robots.txt?": "Googlebot должен полностью визуализировать страницу (рендерить JS и CSS), как это делает реальный браузер. Если закрыть CSS/JS, бот не поймет верстку, адаптивность и может признать сайт неоптимизированным для мобильных.",
        "В чём разница между canonical и noindex?": "Canonical склеивает дубли, передавая их ссылочный вес на выбранный канонический URL. noindex просто удаляет страницу из выдачи без передачи веса другой странице.",
        "Почему мета-описание важно, если оно не влияет на ранжирование?": "Meta Description формирует сниппет в результатах поиска. Качественное описание напрямую увеличивает CTR (кликабельность), привлекая больше трафика при тех же позициях.",
        "Сколько H1 может быть на странице и почему?": "H1 должен быть строго один на странице. Он обозначает главную тему конкретного документа (его название) и служит вершиной иерархии структуры заголовков.",
        "Когда ссылке нужен rel=\"nofollow\"?": "Внешним ссылкам: когда вы ссылаетесь на платные/рекламные ресурсы (rel=\"sponsored\"), пользовательский контент/форумы (rel=\"ugc\") или не можете на 100% доверять качеству ссылаемого сайта.",
        "Чем 301 отличается от 302?": "301 redirect — постоянный переезд страницы (поисковики склеивают URL и передают ссылочный вес). 302 redirect — временный переезд (вес остается на старом URL).",
        "Что такое цепочка редиректов и почему она опасна?": "Это цепочка переходов вида A->B->C. Она замедляет загрузку страницы для пользователя, растрачивает краулинговый бюджет бота и приводит к частичной потере ссылочного веса.",
        "Назовите 3 самые распространённые причины дублей.": "1. Разные протоколы (http/https) или префиксы (с www / без www). 2. Параметры URL (сортировки, фильтры e-commerce, UTM-метки). 3. Наличие слеша и его отсутствие на конце URL (`/page` и `/page/`).",
        "Что такое hreflang и зачем он нужен?": "Это HTML-тег, сообщающий Google о наличии языковых версий страницы. Помогает поисковику показывать правильный язык/регион пользователю в выдаче."
    };
    
    const currentPath = window.location.pathname;
    let modId = "J-01";
    const match = currentPath.match(/J-(\d+)/);
    if (match) modId = `J-${match[1]}`;

    listItems.forEach((li, index) => {
        const qNum = index + 1;
        const questionText = li.innerText.replace(/^\d+\.\s*/, "").trim();
        const noteKey = `note-${modId}-q-${qNum}`;
        const savedNote = localStorage.getItem(noteKey) || "";
        
        const accordion = document.createElement("div");
        accordion.className = "question-accordion";
        
        const header = document.createElement("div");
        header.className = "question-header";
        header.innerHTML = `
            <div>
                <span class="question-num">Q-${qNum}</span>
                <span class="question-text-content">${questionText}</span>
            </div>
            <span class="question-arrow">▼</span>
        `;
        
        const body = document.createElement("div");
        body.className = "question-body";
        
        const sampleAnswer = sampleAnswersMap[questionText] || "Ответ на этот вопрос подробно разобран в тексте текущего теоретического модуля. Найдите соответствующий раздел для закрепления материала.";
        
        body.innerHTML = `
            <p class="question-label">Мои заметки и ответ:</p>
            <textarea class="user-notes-textarea" placeholder="Напишите здесь свои размышления или тезисный ответ для самопроверки..." data-note-key="${noteKey}">${savedNote}</textarea>
            
            <div class="question-answer-mock" style="display:none; margin-top: 16px;">
                <h5>Ориентир для самопроверки:</h5>
                <p>${sampleAnswer}</p>
            </div>
            
            <div style="margin-top: 16px; display: flex; gap: 10px;">
                <button class="btn-secondary" onclick="toggleAnswer(this)" style="font-size:0.75rem; padding: 6px 12px;">Показать эталонный ответ</button>
                <button class="btn-primary" onclick="saveNote(this)" style="font-size:0.75rem; padding: 6px 12px; background-color: var(--border-color); color: var(--text-primary); border: 1px solid var(--border-color)">Сохранить заметку</button>
            </div>
        `;
        
        accordion.appendChild(header);
        accordion.appendChild(body);
        container.appendChild(accordion);
        
        header.addEventListener("click", () => {
            const isOpen = accordion.classList.contains("open");
            document.querySelectorAll(".question-accordion").forEach(acc => {
                acc.classList.remove("open");
                acc.querySelector(".question-body").style.display = "none";
            });
            
            if (!isOpen) {
                accordion.classList.add("open");
                body.style.display = "block";
            }
        });
    });
    
    listElement.parentNode.replaceChild(container, listElement);
}

window.toggleAnswer = function(btn) {
    const parent = btn.closest(".question-body");
    const mockAns = parent.querySelector(".question-answer-mock");
    if (mockAns.style.display === "none") {
        mockAns.style.display = "block";
        btn.innerText = "Скрыть эталонный ответ";
    } else {
        mockAns.style.display = "none";
        btn.innerText = "Показать эталонный ответ";
    }
};

window.saveNote = function(btn) {
    const parent = btn.closest(".question-body");
    const textarea = parent.querySelector(".user-notes-textarea");
    const key = textarea.getAttribute("data-note-key");
    const val = textarea.value;
    
    localStorage.setItem(key, val);
    
    const originalText = btn.innerText;
    btn.innerText = "✓ Сохранено!";
    btn.style.backgroundColor = "rgba(16, 185, 129, 0.2)";
    btn.style.color = "var(--accent-emerald)";
    btn.style.borderColor = "var(--accent-emerald)";
    
    setTimeout(() => {
        btn.innerText = originalText;
        btn.style.backgroundColor = "transparent";
        btn.style.color = "var(--text-primary)";
        btn.style.borderColor = "var(--border-color)";
    }, 1500);
};

// ==========================================================================
// 6. Code Snippets Copy Mechanism
// ==========================================================================
function setupCodeCopy() {
    // Globally exposed window.copyCode handles this
}

window.copyCode = function(button) {
    const codeBlock = button.closest(".code-wrapper").querySelector("pre code");
    const textToCopy = codeBlock.innerText;
    
    navigator.clipboard.writeText(textToCopy).then(() => {
        button.innerText = "Скопировано!";
        button.style.backgroundColor = "var(--accent-emerald)";
        button.style.color = "var(--text-inverse)";
        button.style.borderColor = "var(--accent-emerald)";
        
        setTimeout(() => {
            button.innerText = "Копировать";
            button.style.backgroundColor = "transparent";
            button.style.color = "var(--text-secondary)";
            button.style.borderColor = "var(--border-color)";
        }, 2000);
    }).catch(err => {
        console.error("Failed to copy code: ", err);
    });
};


/* ==========================================================================
   SEARCH FUNCTIONALITY
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('global-search');
    const searchResults = document.getElementById('search-results');
    
    if (!searchInput || !searchResults) return;

    let searchIndex = [];
    
    // Determine path to search_index.json
    // If we are on landing page, it's assets/search_index.json
    // If in module, it's ../assets/search_index.json
    const isRoot = document.body.classList.contains('landing-page');
    const indexPath = isRoot ? 'assets/search_index.json' : '../assets/search_index.json';

    fetch(indexPath)
        .then(res => res.json())
        .then(data => {
            searchIndex = data;
        })
        .catch(err => console.error("Error loading search index:", err));

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        
        if (query.length < 2) {
            searchResults.classList.add('hidden');
            searchResults.innerHTML = '';
            return;
        }

        const results = searchIndex.filter(item => {
            return item.title.toLowerCase().includes(query) || 
                   item.content.toLowerCase().includes(query);
        }).slice(0, 8); // limit to 8 results

        searchResults.innerHTML = '';
        
        if (results.length === 0) {
            searchResults.innerHTML = '<div class="search-res-empty">Ничего не найдено</div>';
        } else {
            results.forEach(res => {
                const a = document.createElement('a');
                // Adjust URL based on current location
                a.href = isRoot ? res.url : '../' + res.url;
                a.className = 'search-result-item';
                
                // Highlight matches in snippet
                let snippet = res.content;
                const matchIdx = snippet.toLowerCase().indexOf(query);
                if (matchIdx > -1) {
                    const start = Math.max(0, matchIdx - 40);
                    const end = Math.min(snippet.length, matchIdx + query.length + 40);
                    snippet = (start > 0 ? '...' : '') + snippet.substring(start, end) + (end < snippet.length ? '...' : '');
                    
                    // Simple bolding of query
                    const reg = new RegExp(query, 'gi');
                    snippet = snippet.replace(reg, match => `<strong>${match}</strong>`);
                } else {
                    snippet = snippet.substring(0, 100) + '...';
                }

                a.innerHTML = `
                    <div class="search-res-title">${res.title}</div>
                    <div class="search-res-snippet">${snippet}</div>
                `;
                searchResults.appendChild(a);
            });
        }
        searchResults.classList.remove('hidden');
    });

    // Close search dropdown on click outside
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
            searchResults.classList.add('hidden');
        }
    });
});
