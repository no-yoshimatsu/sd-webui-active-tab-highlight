(() => {
    "use strict";

    // Forge Neo Active Tab Highlight v0.1.0-test17
    //
    // Presentation-only build.
    // - Never clicks a tab on behalf of the user.
    // - Never writes aria/data/native selected state.
    // - Never writes Search/filter values.
    // - Never observes class mutations caused by its own paint class.
    //
    // Read Forge/Gradio's live state; paint only our private data attribute.
    // The independent TEST16 folder implementation below is unchanged.

    const STYLE_ID = "fneo-ath-style";
    const ACTIVE_CLASS = "fneo-ath-active"; // legacy cleanup only
    const ACTIVE_ATTR_13 = "data-fneo-ath-active";

    let syncQueued = false;
    const folderOverlays = new Map();

    function injectStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = `
            [${ACTIVE_ATTR_13}="1"] {
                background: #ffffff !important;
                color: #111318 !important;
                border-color: #ffffff !important;
                box-shadow: none !important;
            }
            [${ACTIVE_ATTR_13}="1"] * {
                color: #111318 !important;
            }
        `;
        document.head.appendChild(style);
    }

    function isVisible(el) {
        if (!(el instanceof Element)) return false;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden";
    }

    function buttonsOwnedByNav(nav) {
        if (!(nav instanceof Element)) return [];
        return [...nav.querySelectorAll("button")].filter((button) => button.closest(".tab-nav") === nav);
    }

    function nativeSelected(button) {
        if (!(button instanceof Element)) return false;
        return (
            button.getAttribute("aria-selected") === "true" ||
            button.getAttribute("aria-pressed") === "true" ||
            button.getAttribute("data-state") === "active" ||
            button.getAttribute("data-selected") === "true" ||
            button.classList.contains("selected") ||
            button.classList.contains("active")
        );
    }

    function firstOwnedTabNav(root) {
        if (!(root instanceof Element)) return null;
        const direct = [...root.children].find((child) => child instanceof Element && child.classList.contains("tab-nav"));
        return direct || root.querySelector(".tab-nav");
    }

    function targetTabNavs() {
        const navs = new Set();

        // TEST17: Enumerate native Gradio tab rows, not tab names, positions,
        // or a list of today's pane IDs. Nested and newly inserted rows use
        // the same native state reader and remain independent of their parent.
        // Keep the Extra Networks roots as well: Drawer can reparent them
        // outside #tabs. A Set prevents double processing when still inside it.
        for (const id of ["tabs", "txt2img_extra_tabs", "img2img_extra_tabs"]) {
            const root = document.getElementById(id);
            if (!(root instanceof Element)) continue;

            const first = firstOwnedTabNav(root);
            if (first) navs.add(first);
            for (const nav of root.querySelectorAll(".tab-nav")) navs.add(nav);
        }

        // Intentionally NOT every [role=tablist] or button.selected: Gallery
        // owns its .fng-view-shell tablist, and folder/action controls are not
        // native tab rows. Preserve their existing paint and event ownership.
        return [...navs];
    }

    function syncTabNav(nav) {
        const buttons = buttonsOwnedByNav(nav);
        if (!buttons.length) return;

        // TEST13: Native state remains the only authority, but visual state is
        // stored in a private data attribute instead of class.
        const active = buttons.find(nativeSelected) || null;
        for (const button of buttons) {
            if (button.classList.contains(ACTIVE_CLASS)) {
                button.classList.remove(ACTIVE_CLASS);
            }
            // Idempotent paint avoids redundant mutation notifications to
            // other extensions on the existing 500ms native-state reread.
            if (button === active) {
                if (button.getAttribute(ACTIVE_ATTR_13) !== "1") {
                    button.setAttribute(ACTIVE_ATTR_13, "1");
                }
            } else if (button.hasAttribute(ACTIVE_ATTR_13)) {
                button.removeAttribute(ACTIVE_ATTR_13);
            }
        }
    }

    function normalize(value) {
        return (value || "").replace(/\//g, "\\").replace(/\s+/g, " ").trim();
    }

    function rememberFolderStyle(button) {
        if (!(button instanceof HTMLElement) || folderOriginalInlineStyle.has(button)) return;
        folderOriginalInlineStyle.set(button, {
            background: button.style.getPropertyValue("background"),
            backgroundPriority: button.style.getPropertyPriority("background"),
            color: button.style.getPropertyValue("color"),
            colorPriority: button.style.getPropertyPriority("color"),
            borderColor: button.style.getPropertyValue("border-color"),
            borderPriority: button.style.getPropertyPriority("border-color"),
            boxShadow: button.style.getPropertyValue("box-shadow"),
            boxPriority: button.style.getPropertyPriority("box-shadow"),
        });
    }

    function restoreFolderStyle(button) {
        if (!(button instanceof HTMLElement)) return;
        const saved = folderOriginalInlineStyle.get(button);
        if (!saved) return;
        const restore = (prop, value, priority) => {
            if (value) button.style.setProperty(prop, value, priority || "");
            else button.style.removeProperty(prop);
        };
        restore("background", saved.background, saved.backgroundPriority);
        restore("color", saved.color, saved.colorPriority);
        restore("border-color", saved.borderColor, saved.borderPriority);
        restore("box-shadow", saved.boxShadow, saved.boxPriority);
    }

    function overlayKeyForExtra(extra) {
        if (!(extra instanceof Element)) return "";
        return extra.id || "";
    }

    function ensureFolderOverlay(extra) {
        const key = overlayKeyForExtra(extra);
        if (!key) return null;

        let overlay = folderOverlays.get(key);
        if (overlay?.isConnected) return overlay;

        overlay = document.createElement("div");
        overlay.className = "fneo-ath-folder-overlay";
        overlay.dataset.owner = key;

        Object.assign(overlay.style, {
            position: "fixed",
            display: "none",
            zIndex: "2147483000",
            pointerEvents: "none",
            boxSizing: "border-box",
            background: "#ffffff",
            color: "#111318",
            border: "1px solid #ffffff",
            borderRadius: "6px",
            boxShadow: "none",
            alignItems: "center",
            justifyContent: "center",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            font: "inherit",
            lineHeight: "normal",
            padding: "0 8px"
        });

        document.body.appendChild(overlay);
        folderOverlays.set(key, overlay);
        return overlay;
    }

    function hideFolderOverlay(extra) {
        const key = overlayKeyForExtra(extra);
        const overlay = key ? folderOverlays.get(key) : null;
        if (overlay) overlay.style.display = "none";
    }

    function positionFolderOverlay(extra, button) {
        const overlay = ensureFolderOverlay(extra);
        if (!overlay || !(button instanceof Element) || !isVisible(button)) {
            hideFolderOverlay(extra);
            return;
        }

        const r = button.getBoundingClientRect();
        const cs = getComputedStyle(button);

        overlay.textContent = (button.textContent || "").trim();
        overlay.style.left = `${r.left}px`;
        overlay.style.top = `${r.top}px`;
        overlay.style.width = `${r.width}px`;
        overlay.style.height = `${r.height}px`;
        overlay.style.borderRadius = cs.borderRadius || "6px";
        overlay.style.fontFamily = cs.fontFamily;
        overlay.style.fontSize = cs.fontSize;
        overlay.style.fontWeight = cs.fontWeight;
        overlay.style.letterSpacing = cs.letterSpacing;
        overlay.style.display = "flex";
    }

    function visiblePane(extra) {
        if (!(extra instanceof Element)) return null;
        return [...extra.querySelectorAll(".extra-network-pane")].find(isVisible) || null;
    }

    function checkpointFolderButtons(pane) {
        if (!(pane instanceof Element) || !/checkpoint/i.test(pane.id || "")) return [];
        return [...pane.querySelectorAll("button.custom-button, .custom-button[role='button']")].filter((button) => {
            if (!isVisible(button)) return false;
            const label = normalize(button.textContent);
            return label.length > 0 && label.length <= 120;
        });
    }

    function currentSearchValue(extra) {
        if (!(extra instanceof Element)) return "";
        const input = [...extra.querySelectorAll("input")].find((el) => {
            if (!(el instanceof HTMLInputElement) || !isVisible(el)) return false;
            const hint = `${el.placeholder || ""} ${el.getAttribute("aria-label") || ""}`;
            return /search/i.test(hint);
        });
        return normalize(input?.value || "");
    }

    function syncCheckpointFolderPaint(extra) {
        // TEST7 diagnostic: disable ONLY the Checkpoints subfolder overlay.
        // Main WebUI and Extra Networks top-level highlighting remain enabled.
        hideFolderOverlay(extra);
        return;

        if (!(extra instanceof Element)) return;

        const pane = visiblePane(extra);
        if (!pane || !/checkpoint/i.test(pane.id || "")) {
            hideFolderOverlay(extra);
            return;
        }

        const buttons = checkpointFolderButtons(pane);
        if (!buttons.length) {
            hideFolderOverlay(extra);
            return;
        }

        // Read-only: Forge Neo's own Search field reflects the folder selection.
        // Never write to the real button or to Search.
        const searchValue = currentSearchValue(extra);
        let selected = null;

        if (searchValue) {
            selected = buttons.find(
                (button) => normalize(button.textContent) === searchValue
            ) || null;
        } else {
            // Native initial/default folder (normally "all").
            selected = buttons[0] || null;
        }

        positionFolderOverlay(extra, selected);
    }

    function syncAll() {
        syncQueued = false;
        injectStyle();

        for (const nav of targetTabNavs()) syncTabNav(nav);

        for (const id of ["txt2img_extra_tabs", "img2img_extra_tabs"]) {
            const extra = document.getElementById(id);
            if (extra) syncCheckpointFolderPaint(extra);
        }
    }

    function scheduleSync(delay = 0) {
        if (delay > 0) {
            setTimeout(scheduleSync, delay);
            return;
        }
        if (syncQueued) return;
        syncQueued = true;
        requestAnimationFrame(syncAll);
    }

    function install() {
        injectStyle();

        // Bubble-phase observer only schedules a reread after Forge/Gradio's own
        // click handlers. It never forces the clicked element to become selected.
        document.addEventListener("click", () => {
            scheduleSync();
            scheduleSync(60);
            scheduleSync(180);
        }, false);

        document.addEventListener("input", (event) => {
            const target = event.target;
            if (target instanceof HTMLInputElement) scheduleSync();
        }, false);

        // Important: do NOT observe `class`. test4 could observe its own class
        // add/remove cycle and repeatedly reschedule itself during Gradio rerenders.
        const observer = new MutationObserver(() => scheduleSync());
        observer.observe(document.documentElement, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ["aria-selected", "aria-pressed", "data-state", "data-selected"]
        });

        window.addEventListener("load", scheduleSync, { once: true });
        window.addEventListener("resize", scheduleSync, { passive: true });
        setInterval(scheduleSync, 500);
        scheduleSync();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", install, { once: true });
    } else {
        install();
    }
})();


// TEST16: future-compatible native-side Extra Networks folder detection.
// Behavior/presentation base: TEST12.
// Base: TEST11.
//
// Keep TEST11's successful isolation:
// - no class/style mutation
// - no overlay
// - no Search write
// - no click forwarding
// - no MutationObserver / polling
// - CSS hidden automatically while Drawer owns the root (.fneo-v529-open)
//
// TEST11 failed because Forge Neo's Search value does not necessarily equal the
// visible folder button label. TEST12 therefore uses the user's actual clicked
// folder button as the presentation source of truth.
// "all" is treated as an ordinary clicked folder button.
(() => {
    "use strict";

    const RUNTIME_KEY = "__FNEO_ATH_TEST16_FOLDER__";
    const STYLE_ID = "fneo-ath-test12-folder-style";
    const ATTR = "data-fneo-ath-folder";
    const SELECTED_VALUE = "1";
    if (window[RUNTIME_KEY]) return;
    window[RUNTIME_KEY] = true;

    function injectStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = `
            #txt2img_extra_tabs:not(.fneo-v529-open) [${ATTR}="${SELECTED_VALUE}"],
            #img2img_extra_tabs:not(.fneo-v529-open) [${ATTR}="${SELECTED_VALUE}"] {
                background: #ffffff !important;
                color: #111318 !important;
                border-color: #ffffff !important;
                box-shadow: none !important;
            }
            #txt2img_extra_tabs:not(.fneo-v529-open) [${ATTR}="${SELECTED_VALUE}"] *,
            #img2img_extra_tabs:not(.fneo-v529-open) [${ATTR}="${SELECTED_VALUE}"] * {
                color: #111318 !important;
            }
        `;
        document.head.appendChild(style);
    }

    function norm(value) {
        return (value || "")
            .replace(/\//g, "\\")
            .replace(/\s+/g, " ")
            .trim();
    }

    function isVisible16(element) {
        if (!(element instanceof Element)) return false;
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return rect.width > 0 && rect.height > 0 &&
            style.display !== "none" && style.visibility !== "hidden";
    }

    function folderCandidates16(root) {
        if (!(root instanceof Element)) return [];
        const selectors = [
            "button.custom-button",
            ".custom-button[role='button']",
            "button[data-folder]",
            "[role='button'][data-folder]",
            "button[data-path]",
            "[role='button'][data-path]",
            "button[data-subdir]",
            "[role='button'][data-subdir]",
            "button[data-directory]",
            "[role='button'][data-directory]"
        ];
        return [...new Set(selectors.flatMap((selector) => [...root.querySelectorAll(selector)]))];
    }

    function folderPaneFor16(button) {
        if (!(button instanceof Element)) return null;
        return button.closest(".extra-network-pane, [role='tabpanel']");
    }

    function structuralFolderButtons16(pane) {
        if (!(pane instanceof Element)) return [];
        return folderCandidates16(pane).filter((button) => {
            if (folderPaneFor16(button) !== pane) return false;
            if (button.closest(".card, .actions")) return false;
            const label = norm(button.textContent);
            return !!label && label.length <= 80;
        });
    }

    // TEST16 generic Forge Neo detector:
    // Do not enumerate Checkpoints, Lora, Anima, or any future tab/model name.
    // A pane qualifies only when it has an exact "all" folder control plus the
    // normal Forge folder-row structure: Search or explicit folder metadata.
    function isGenericFolderPane16(pane) {
        if (!(pane instanceof Element)) return false;

        const buttons = structuralFolderButtons16(pane);
        const hasAll = buttons.some((button) => /^all$/i.test(norm(button.textContent)));
        if (!hasAll) return false;

        const hasExplicitFolderMetadata = buttons.some((button) =>
            ["data-folder", "data-path", "data-subdir", "data-directory"]
                .some((name) => button.hasAttribute(name))
        );
        const hasSearch = [...pane.querySelectorAll("input")].some((input) => {
            const hint = `${input.placeholder || ""} ${input.getAttribute("aria-label") || ""}`;
            return /search/i.test(hint);
        });
        return hasExplicitFolderMetadata || hasSearch;
    }

    function isGenericFolderButton16(button) {
        if (!(button instanceof Element)) return false;
        const pane = folderPaneFor16(button);
        if (!isGenericFolderPane16(pane)) return false;
        return structuralFolderButtons16(pane).includes(button);
    }

    function rootFor(button) {
        return button?.closest?.("#txt2img_extra_tabs, #img2img_extra_tabs") || null;
    }

    function allFolderButtons16(root) {
        if (!(root instanceof Element)) return [];
        return folderCandidates16(root).filter(isGenericFolderButton16);
    }

    function folderButtonsInSamePane16(button) {
        const pane = folderPaneFor16(button);
        if (!isGenericFolderPane16(pane)) return [];
        return structuralFolderButtons16(pane);
    }

    function paintClicked(button) {
        const root = rootFor(button);
        if (!(root instanceof Element)) return;

        // While Drawer owns the shared live root, do nothing. CSS also hides our
        // attribute there even if one remains from the native-side session.
        if (root.classList.contains("fneo-v529-open")) return;

        const buttons = folderButtonsInSamePane16(button);
        if (!buttons.length) return;

        for (const item of buttons) {
            if (item === button) item.setAttribute(ATTR, SELECTED_VALUE);
            else item.removeAttribute(ATTR);
        }
    }

    function chooseInitialAll16(root) {
        if (!(root instanceof Element)) return;
        if (root.classList.contains("fneo-v529-open")) return;

        // Keep one independent presentation selection per pane. This prevents
        // the historical "all + another folder" double paint and prevents a
        // Checkpoints choice from being copied into Lora (or a future tab).
        const panes = [...new Set(
            allFolderButtons16(root).map(folderPaneFor16).filter(Boolean)
        )].filter(isVisible16);
        for (const pane of panes) {
            const buttons = structuralFolderButtons16(pane);
            if (!buttons.length) continue;

            // Only initialize this pane when it has no existing paint.
            if (buttons.some((b) => b.getAttribute(ATTR) === SELECTED_VALUE)) continue;

            const all = buttons.find((b) => /^all$/i.test(norm(b.textContent))) || null;
            if (all) all.setAttribute(ATTR, SELECTED_VALUE);
        }
    }

    injectStyle();

    // Capture phase gives immediate visual feedback on the exact button clicked.
    document.addEventListener("click", (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;
        const root = target.closest?.("#txt2img_extra_tabs, #img2img_extra_tabs");
        if (!(root instanceof Element)) return;
        const button = folderCandidates16(root).find(
            (candidate) => candidate === target || candidate.contains(target)
        ) || null;
        if (!isGenericFolderButton16(button)) return;

        const nativeRoot = rootFor(button);
        if (!(nativeRoot instanceof Element)) return;
        if (nativeRoot.classList.contains("fneo-v529-open")) return;

        paintClicked(button);
    }, true);

    // After main-tab/Drawer actions, initialize "all" independently in each
    // recognized pane only when that pane has no existing presentation paint.
    // We do not infer another folder from Search.
    document.addEventListener("click", () => {
        // TEST15 proved that speculative startup paint on a still-hidden
        // Checkpoints pane could participate in EasyForgeNeo's empty-card race.
        // Initialize only after real user activity and only in the pane that
        // Forge has actually made visible. Bounded one-shots cover its rerender.
        for (const delay of [120, 360, 800]) {
            setTimeout(() => {
                for (const id of ["txt2img_extra_tabs", "img2img_extra_tabs"]) {
                    const root = document.getElementById(id);
                    chooseInitialAll16(root);
                }
            }, delay);
        }
    }, false);
})();
