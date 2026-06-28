// ==UserScript==
// @name         Reddit Search
// @namespace    http://tampermonkey.net/
// @version      1.2.2
// @description  Trigger search dialog
// @author       LeonAM
// @match        https://www.reddit.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=reddit.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    console.info(`Running UserScript "Reddit Search"`);

    /** Flag if dialog was closed by "Apply" button */
    var submitted = false;

    /** Available posts sort options */
    const SORT_OPTIONS = [
        {"label": "Mejores", "value": "best"},
        {"label": "Destacando", "value": "hot"},
        {"label": "Más Nuevos", "value": "new"},
        {"label": "En Alza", "value": "rising"},
        {"label": "Más Votados", "value": "top"},
        {"label": "Default", "value": ""}
    ];

    /** Available types of searches */
    const TYPE_OPTIONS = [
        {"label": "Publicaciones", "value": "posts"},
        {"label": "Comentarios", "value": "comments"},
        {"label": "Multimedia", "value": "media"},
    ];

    /**
     * Dialog form for building the post's title
     *
     * @type HTMLDialogElement
     */
    var dialog;
    /**
     * Control that shows the preview title
     *
     * @type HTMLTextAreaElement
     */
    var preview;

    /** Parse current's URL */
    function getURL() {
        return new URL(window.location.href);
    }

    /** 
     * Fetch subreddit suggestions from Reddit
     * @param {string} query Text to search suggestions for
     * @param {HTMLElement} container Element to display suggestions in
     */
    function getSubredditSuggestions(query, container) {
        if (!query || query.length < 2) {
            container.innerHTML = "";
            return;
        }
        
        fetch("https://www.reddit.com/svc/shreddit/search-typeahead?query=" + encodeURIComponent(query))
            .then(r => r.text())
            .then(html => {
                const doc = (new DOMParser()).parseFromString(html, "text/html");

                /** @var {string[]} List of feeds suggestions */
                const suggestions = [...doc.querySelectorAll("div > [data-type='search-dropdown-item-label-text']")]
                    .map(el => el.textContent)
                    .filter(sug => sug.startsWith("r/"))
                    .map(sug => sug.slice(2));
                
                // Display suggestions
                container.innerHTML = "";
                if (suggestions.length > 0) {
                    const ul = document.createElement("ul");
                    ul.style.border = "1px solid #FFFFFF33";
                    ul.style.borderRadius = "0.5rem";
                    ul.style.margin = "5px 0";
                    ul.style.maxHeight = "200px";
                    ul.style.overflowY = "auto";
                    ul.style.listStyle = "none";
                    ul.style.padding = "0";
                    
                    suggestions.forEach(suggestion => {
                        const li = document.createElement("li");
                        li.textContent = suggestion;
                        li.style.padding = "8px 12px";
                        li.style.cursor = "pointer";
                        li.style.borderBottom = "1px solid #FFFFFF22";
                        li.addEventListener("click", () => {
                            document.querySelector("input[name='subreddit']").value = suggestion;
                            container.innerHTML = "";
                            const values = Object.fromEntries(new FormData(document.querySelector("form")).entries());
                            updatePreview(values);
                        });
                        li.addEventListener("mouseover", () => {
                            li.style.backgroundColor = "#FFFFFF11";
                        });
                        li.addEventListener("mouseout", () => {
                            li.style.backgroundColor = "transparent";
                        });
                        ul.append(li);
                    });
                    container.append(ul);
                }
            })
            .catch(console.error);
    }

    /** Builds combobox for search's sort order */
    function buildCombo(name, text, options) {
        // Combobox for selecting the search's sort order
        let combo = document.createElement("select");
        combo.name = name;
        combo.style.border = "1px solid #FFFFFF33";
        combo.style.borderRadius = "1.25rem";
        combo.style.flex = "1";
        combo.addEventListener("input", () => {
            const values = Object.fromEntries(new FormData(combo.form).entries());
            updatePreview(values);
        });

        options.forEach(sortOption => {
            let option = document.createElement("option");
            option.value = sortOption.value;
            option.append(sortOption.label);
            combo.append(option);
        });

        let label = document.createElement("label");
        label.append(text);
        label.for = name;
        label.style.marginRight = "10px";
        label.style.width = "100px";

        let comboContainer = document.createElement("div");
        comboContainer.append(label, combo);
        comboContainer.style.display = "flex";
        comboContainer.style.marginBottom = "10px";
        return comboContainer;
    }

    /** Build final URL from parameters */
    function buildResult(values) {
        let subredditPath = values.subreddit ? "r/" + values.subreddit : "";
        // values.text determines if target page is a search or a feed
        if (values.text) {
            let queryStringParams = [
                values.text ? "q=" + values.text : "",
                values.sort ? "sort=" + values.sort : "",
                values.type ? "type=" + values.type : ""
            ]
                .filter(p => p)
                .join("&");
            return `https://www.reddit.com/${subredditPath}/search/?` + queryStringParams;
        } else {
            return `https://www.reddit.com/${subredditPath}/${values.sort ?? ""}`;
        }
    }

    /** On dialog submit  */
    function onFormSubmit(event) {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(this).entries());
        submitted = true;
        const newTab = dialog.dataset.newtab === "true";  // store whether user requested new tab in dialog.dataset.newtab (set by keydown)
        delete dialog.dataset.newtab;  // clear flag so subsequent uses default to false
        dialog.close(buildResult(values));
        dialog._openInNewTab = newTab;
    }

    /** Update preview live */
    function updatePreview(values) {
        preview.value = buildResult(values);
    }

    /**
     * Builds the form's buttons for cancel and submit
     *
     * @returns {HTMLDivElement}
     */
    function buildFormButtons() {
        let closeButton = document.createElement("button");
        closeButton.append("Cancelar");
        closeButton.classList.add("button-medium", "button-secondary");
        closeButton.style.flex = "1";
        closeButton.style.marginInline = "50px";
        closeButton.addEventListener("click", event => {
            event.preventDefault();
            dialog.requestClose();
        });

        let submitButton = document.createElement("button");
        submitButton.append("Aplicar");
        submitButton.type = "submit";
        submitButton.classList.add("button-medium", "button-primary");
        submitButton.style.flex = "1";
        submitButton.style.marginInline = "50px";

        let buttonRow = document.createElement("div");
        buttonRow.style.display = "flex";
        buttonRow.style.justifyContent = "space-around";
        buttonRow.style.marginTop = "1rem";
        buttonRow.append(closeButton, submitButton);

        return buttonRow;
    }

    /**
     * Return form for building the post's title
     *
     * @returns {HTMLFormElement}
     */
    function buildForm() {
        function buildInput(name, text) {
            let input = document.createElement("input");
            input.name = name;
            input.style.border = "1px solid #FFFFFF33";
            input.style.borderRadius = "1.25rem";
            input.style.flex = "1";
            
            // Container for suggestions
            let suggestionsContainer = document.createElement("div");
            let selectedSuggestionIndex = -1;
            
            input.addEventListener("input", () => {
                const values = Object.fromEntries(new FormData(input.form).entries());
                updatePreview(values);
                
                // Show suggestions for subreddit input
                if (name === "subreddit") {
                    selectedSuggestionIndex = -1;
                    getSubredditSuggestions(input.value, suggestionsContainer);
                }
            });

            input.addEventListener("keydown", (e) => {
                if (name !== "subreddit") return;
                
                const items = suggestionsContainer.querySelectorAll("li");
                if (items.length === 0) return;
                
                if (e.key === "ArrowDown") {
                    e.preventDefault();
                    selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, items.length - 1);
                    updateSuggestionHighlight(items);
                } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
                    updateSuggestionHighlight(items);
                } else if (e.key === "Enter" && selectedSuggestionIndex >= 0) {
                    e.preventDefault();
                    items[selectedSuggestionIndex].click();
                }
            });

            function updateSuggestionHighlight(items) {
                items.forEach((item, index) => {
                    if (index === selectedSuggestionIndex) {
                        item.style.backgroundColor = "#FFFFFF22";
                    } else {
                        item.style.backgroundColor = "transparent";
                    }
                });
            }

            let label = document.createElement("label");
            label.append(text);
            label.for = name;
            label.style.marginRight = "10px";
            label.style.width = "100px";

            let inputContainer = document.createElement("div");
            inputContainer.style.display = "flex";
            inputContainer.style.marginBottom = "10px";
            
            // Add suggestions container for subreddit input
            if (name === "subreddit") {
                let wrapper = document.createElement("div");
                wrapper.style.display = "flex";
                wrapper.style.flexDirection = "column";
                wrapper.style.flex = "1";
                wrapper.style.width = "100%";
                input.style.width = "100%";
                suggestionsContainer.style.width = "100%";
                wrapper.append(input, suggestionsContainer);
                inputContainer.append(label, wrapper);
            } else {
                inputContainer.append(label, input);
            }
            
            return inputContainer;
        }

        // Preview area
        preview = document.createElement("textarea");
        preview.disabled = true;
        preview.style.border = "1px solid #FFFFFF33";
        preview.style.borderRadius = "1.25rem";
        preview.style.margin = "5px";
        preview.style.width = "100%";

        let form = document.createElement("form");
        form.method = "dialog";
        form.append(
            buildInput("text", "Texto"),
            buildInput("subreddit", "Subreddit"),
            buildCombo("sort", "Orden", SORT_OPTIONS),
            buildCombo("type", "Tipo", TYPE_OPTIONS),
            document.createElement("hr"),
            preview,
            document.createElement("hr"),
            buildFormButtons()
        );

        form.addEventListener("submit", onFormSubmit);
        form.addEventListener("keydown", event => {
            // Trigger submit event on pressing the "Enter" key
            if (event.key === "Enter") {
                event.preventDefault();
                const wantNewTab = event.ctrlKey || event.metaKey;  // Ctrl or Meta as modifier to open in new tab
                dialog.dataset.newtab = wantNewTab ? "true" : "false";
                form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
            }
        });
        return form;
    }

    /** Get result value from dialog and edit title */
    function onDialogClose(event) {
        if (dialog.returnValue && submitted && !(window.location.href == dialog.returnValue)) {
            if (dialog._openInNewTab) {
                window.open(dialog.returnValue, "_blank");
                delete dialog._openInNewTab;
            } else {
                window.location.href = dialog.returnValue;
            }
        }
        submitted = false;
        delete dialog.dataset.newtab;  // ensure any leftover flag is cleared
    }

    /** Add dialog to DOM to make it available */
    function addDialog() {
        let header = document.createElement("h1");
        header.className = "mb-md text-24 text-neutral-content font-bold ml-md";
        header.append("Search");

        dialog = document.createElement("dialog");
        dialog.closedBy = "any";
        dialog.style.padding = "1em";
        dialog.style.width = "25%";
        dialog.append(header, buildForm());
        dialog.addEventListener("close", onDialogClose);
        document.body.append(dialog);
    }

    /**
     * Open dialog, set default values of controls via the `params` object if defined, otherwise
     * from URL
     *
     * Sets the preview element's contents
     *
     * `params.focus` forces focus on determined input after opening the dialog, if defined
     *
     * `params.title` changes the header's text if defined
     */
    function openDialog(params) {
        function getParam(name, qs = name) {
            return params[name] ?? getURL().searchParams.get(qs) ?? "";
        }
        const form = dialog.querySelector("form");
        form.type.value = getParam("type");

        let textParam = getParam("text", "q");
        if (textParam) {
            form.sort.value = getParam("sort");
            form.text.value = textParam;
        } else {
            form.sort.value = getParam("sort") ? getParam("sort") : getURL().pathname.split("/")[3];
        }

        let subredditMatch = getURL().pathname.match(/\/r\/(\w+)\//);
        if (subredditMatch) {
            form.subreddit.value = subredditMatch[1] ?? "";
        }

        preview.value = window.location.href;

        if (params.title) {
            dialog.querySelector("h1").innerText = params.title;
        }

        dialog.showModal();
        if (params.focus) {
            form[params.focus].focus();
            form[params.focus].select();
        }
    }

    addDialog();

    document.addEventListener("keyup", e => {
        // Alt + <key>
        if (e.altKey && !e.ctrlKey && !e.shiftKey) {
            switch (e.code) {
                case "KeyR":
                    openDialog({
                        "focus": "subreddit",
                        "title": "Switch Subreddit"
                    });
                    break;
                case "KeyS":
                    openDialog({
                        "sort": "new",
                        "type": "media",
                        "focus": "text",
                        "title": "Search Multimedia"
                    });
                    break;
            }
        }
    });
})();