document.addEventListener('DOMContentLoaded', () => {
    const isNested = window.location.pathname.includes('/case-studies/');
    const prefix = isNested ? '../' : '';

    initSmoothScroll();
    initCopyButtons();
    initFilterToolbar();
    initStudyTabs();
    initLightbox();
    initCommandPalette(prefix);
    initMailtoForm();
    initSessionChart();
});

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (!targetId || targetId.length <= 1) return;
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                e.preventDefault();
                targetEl.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const text = btn.getAttribute('data-copy');
            if (!text) return;
            const original = btn.textContent;
            try {
                await navigator.clipboard.writeText(text);
                btn.textContent = 'Copied';
                setTimeout(() => { btn.textContent = original; }, 1600);
            } catch {
                btn.textContent = text;
            }
        });
    });
}

function initFilterToolbar() {
    const filterButtons = document.querySelectorAll('.seg-btn[data-filter]');
    const searchInput = document.getElementById('caseStudySearch') || document.getElementById('projectSearch');
    const items = document.querySelectorAll('[data-filter-item]');
    if (!items.length) return;

    let activeTag = 'all';
    let query = '';

    const applyFilter = () => {
        items.forEach(item => {
            const tags = (item.getAttribute('data-tags') || '').split(/\s+/);
            const haystack = (item.getAttribute('data-search') || item.textContent || '').toLowerCase();
            const matchesTag = activeTag === 'all' || tags.includes(activeTag);
            const matchesQuery = !query || haystack.includes(query);
            item.style.display = (matchesTag && matchesQuery) ? '' : 'none';
        });
    };

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeTag = btn.getAttribute('data-filter') || 'all';
            applyFilter();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            query = searchInput.value.trim().toLowerCase();
            applyFilter();
        });
    }
}

function initStudyTabs() {
    const tabs = document.querySelectorAll('[data-study-tab]');
    const sections = document.querySelectorAll('[data-study-section]');
    if (!tabs.length || !sections.length) return;

    const activateTab = (target) => {
        tabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-study-tab') === target));
        sections.forEach(sec => {
            const name = sec.getAttribute('data-study-section');
            sec.classList.toggle('is-hidden', target !== 'all' && name !== target);
        });
    };

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-study-tab') || 'all';
            activateTab(target);
            if (target !== 'all') {
                const sec = document.querySelector(`[data-study-section="${target}"]`);
                if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

function initLightbox() {
    const modal = document.getElementById('lightboxModal');
    const triggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
    if (!modal || !triggers.length) return;

    const imgEl = document.getElementById('lightboxImg');
    const captionEl = document.getElementById('lightboxCaption');
    const counterEl = document.getElementById('lightboxCounter');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');
    const closeBtn = document.getElementById('lightboxClose');

    let index = 0;

    const render = () => {
        const current = triggers[index];
        imgEl.src = current.getAttribute('data-lightbox-src');
        captionEl.textContent = current.getAttribute('data-lightbox-caption') || 'Slide Preview';
        counterEl.textContent = `${index + 1} / ${triggers.length}`;
    };

    const open = (idx) => {
        index = idx;
        render();
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
    };

    const close = () => {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
    };

    triggers.forEach((btn, idx) => {
        btn.addEventListener('click', () => open(idx));
    });

    if (prevBtn) prevBtn.addEventListener('click', () => {
        index = (index - 1 + triggers.length) % triggers.length;
        render();
    });

    if (nextBtn) nextBtn.addEventListener('click', () => {
        index = (index + 1) % triggers.length;
        render();
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) close();
    });

    document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('open')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') {
            index = (index - 1 + triggers.length) % triggers.length;
            render();
        }
        if (e.key === 'ArrowRight') {
            index = (index + 1) % triggers.length;
            render();
        }
    });
}

function initCommandPalette(prefix) {
    const modal = document.getElementById('cmdModal');
    const input = document.getElementById('cmdInput');
    const list = document.getElementById('cmdList');
    if (!modal || !input || !list) return;

    const entries = [
        { label: 'Home', cat: 'Page', url: `${prefix}index.html` },
        { label: 'Case Studies Hub', cat: 'Page', url: `${prefix}case-studies.html` },
        { label: 'Teach IT Fall 2026 Case Study', cat: 'Case Study', url: `${prefix}case-studies/teachit-fall-2026.html` },
        { label: 'Teach IT: Final Reflection', cat: 'Section', url: `${prefix}case-studies/teachit-fall-2026.html#reflection` },
        { label: 'Teach IT: Lesson 8 Slides & Plan', cat: 'Artifacts', url: `${prefix}case-studies/teachit-fall-2026.html#deliverables` },
        { label: 'RFID Relay & Proximity Security Survey (CSCI-B 430)', cat: 'Case Study', url: `${prefix}case-studies/rfid-relay-defenses-2026.html` },
        { label: 'RFID Survey: L1RP, EMPAS & UWB Defenses', cat: 'Section', url: `${prefix}case-studies/rfid-relay-defenses-2026.html#defenses` },
        { label: 'RFID Survey: Future Work & References', cat: 'Section', url: `${prefix}case-studies/rfid-relay-defenses-2026.html#future` },
        { label: 'Download RFID Survey Paper PDF', cat: 'Action', url: `${prefix}assets/Securing_Physical_Proximity_RFID_Survey.pdf` },
        { label: 'Projects & Engineering', cat: 'Page', url: `${prefix}projects.html` },
        { label: 'Honeypot RGB Threat Board (LightUpHoneyPot)', cat: 'Project', url: `${prefix}projects.html#lightup-honeypot` },
        { label: 'About Me & Target Roles', cat: 'Page', url: `${prefix}about.html` },
        { label: 'Resume & SHA-256 Verification', cat: 'Page', url: `${prefix}resume.html` },
        { label: 'Contact (Jdkakare@iu.edu)', cat: 'Page', url: `${prefix}contact.html` },
        { label: 'Download Resume PDF', cat: 'Action', url: `${prefix}assets/Kakareka_John_Resume.pdf` },
    ];

    let filtered = entries;
    let selectedIdx = 0;

    const renderList = () => {
        list.innerHTML = '';
        filtered.forEach((entry, idx) => {
            const a = document.createElement('a');
            a.href = entry.url;
            a.className = `cmd-item${idx === selectedIdx ? ' selected' : ''}`;
            a.innerHTML = `<span>${entry.label}</span><span class="cat">${entry.cat}</span>`;
            a.addEventListener('click', () => close());
            list.appendChild(a);
        });
    };

    const open = () => {
        input.value = '';
        filtered = entries;
        selectedIdx = 0;
        renderList();
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        setTimeout(() => input.focus(), 20);
    };

    const close = () => {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
    };

    document.querySelectorAll('[data-open-cmd]').forEach(btn => {
        btn.addEventListener('click', open);
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) close();
    });

    input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        filtered = entries.filter(e => e.label.toLowerCase().includes(q) || e.cat.toLowerCase().includes(q));
        selectedIdx = 0;
        renderList();
    });

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            modal.classList.contains('open') ? close() : open();
            return;
        }
        if (!modal.classList.contains('open')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowDown' && filtered.length) {
            e.preventDefault();
            selectedIdx = (selectedIdx + 1) % filtered.length;
            renderList();
        }
        if (e.key === 'ArrowUp' && filtered.length) {
            e.preventDefault();
            selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
            renderList();
        }
        if (e.key === 'Enter' && filtered[selectedIdx]) {
            e.preventDefault();
            window.location.href = filtered[selectedIdx].url;
        }
    });
}

function initMailtoForm() {
    const form = document.getElementById('mailtoForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = (document.getElementById('contactName')?.value || '').trim();
        const subject = (document.getElementById('contactSubject')?.value || '').trim();
        const body = (document.getElementById('contactBody')?.value || '').trim();
        const fullBody = `From: ${name}\n\n${body}`;
        const href = `mailto:Jdkakare@iu.edu?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;
        window.location.href = href;
    });
}

function initSessionChart() {
    const mount = document.getElementById('sessionTimeChart');
    if (!mount || typeof window.frappe === 'undefined' || !window.frappe.Chart) return;

    new window.frappe.Chart('#sessionTimeChart', {
        data: {
            labels: ['Intro', 'Review', 'Demo', 'Warm-Up', 'Battle', 'Debrief', 'Buffer'],
            datasets: [
                {
                    name: 'Minutes',
                    values: [5, 5, 15, 10, 15, 5, 5]
                }
            ]
        },
        type: 'bar',
        height: 220,
        colors: ['#2D4A3E'],
        barOptions: {
            spaceRatio: 0.42
        },
        tooltipOptions: {
            formatTooltipY: d => `${d} min`
        }
    });
}
