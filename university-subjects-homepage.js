
/* =========================================================
   MEDSTUDY HUB — UNIVERSITY SUBJECTS HOMEPAGE INTEGRATION
   VERSION 2
   =========================================================

   BUILT-IN SUBJECTS:
   - Physiology
   - Anatomy
   - Embryology
   - Histology

   New subjects:
   - Automatically receive their own homepage card and page.

   IMPORTANT:
   - Existing tests are never deleted or replaced.
   - Existing subject pages are reused.
   - Duplicate uploaded tests are prevented.
   ========================================================= */

(async function () {
    "use strict";

    const CATALOGUE_URL =
        "./UniversitySubjects/subjects.json";

    const HOME_GRID =
        document.querySelector("#home .subjects");

    const MAIN =
        document.querySelector("main");

    /*
       These IDs must match the existing page IDs
       in your original index.html.
    */

    const BUILT_IN_SUBJECTS = {
        physiology: "physiology",
        anatomy: "anatomy",
        embryology: "embryology",
        histology: "histology"
    };


    /* =====================================================
       SAFE FILE PATH CHECK
    ===================================================== */

    function safePath(path) {

        return (
            typeof path === "string" &&
            /^UniversitySubjects\/[a-z0-9-]+\/[a-zA-Z0-9._-]+\.(html|htm|pdf)$/i.test(path) &&
            !path.includes("..")
        );
    }


    /* =====================================================
       NORMALISE FILE LINKS TO PREVENT DUPLICATES
    ===================================================== */

    function normalisePath(path) {

        return String(path || "")
            .replace(/^\.\/+/, "")
            .split(/[?#]/)[0]
            .toLowerCase();
    }


    /* =====================================================
       CREATE ELEMENTS SAFELY
    ===================================================== */

    function makeElement(tag, className, content) {

        const element =
            document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (content !== undefined) {
            element.textContent = content;
        }

        return element;
    }


    /* =====================================================
       GET EXISTING TEST LINKS
    ===================================================== */

    function getExistingLinks(grid) {

        return new Set(
            Array.from(
                grid.querySelectorAll(".test-card a[href]")
            ).map(function (link) {

                return normalisePath(
                    link.getAttribute("href")
                );

            })
        );
    }


    /* =====================================================
       CREATE A TEST CARD
    ===================================================== */

    function createTestCard(test) {

        const card =
            makeElement("div", "test-card");

        const details =
            makeElement("div");

        const extension =
            String(test.file || "")
                .split(".")
                .pop()
                .toLowerCase();

        const isPDF =
            test.type === "pdf" ||
            extension === "pdf";

        const label =
            makeElement(
                "span",
                "test-label",
                isPDF ? "PDF PAPER" : "HTML TEST"
            );

        const heading =
            makeElement(
                "h3",
                "",
                test.title || "Untitled test"
            );

        const description =
            makeElement(
                "p",
                "",
                test.description ||
                "University learning resource"
            );

        details.append(
            label,
            heading,
            description
        );

        const link =
            makeElement(
                "a",
                "start-btn",
                isPDF
                    ? "Open Paper →"
                    : "Start Test →"
            );

        link.href = "./" + test.file;

        if (isPDF) {
            link.target = "_blank";
            link.rel = "noopener noreferrer";
        }

        card.append(details, link);

        return card;
    }


    /* =====================================================
       ADD TESTS TO AN EXISTING SUBJECT PAGE
    ===================================================== */

    function addTestsToBuiltInSubject(subject) {

        const pageId =
            BUILT_IN_SUBJECTS[subject.id];

        if (!pageId) {
            return;
        }

        const existingPage =
            document.getElementById(pageId);

        if (!existingPage) {

            console.error(
                "Existing subject page not found:",
                pageId
            );

            return;
        }

        const grid =
            existingPage.querySelector(".test-grid");

        if (!grid) {

            console.error(
                "Existing test grid not found:",
                pageId
            );

            return;
        }

        const existingLinks =
            getExistingLinks(grid);

        let addedCount = 0;

        subject.tests.forEach(function (test) {

            if (
                !test ||
                test.enabled !== true ||
                !safePath(test.file)
            ) {
                return;
            }

            const fileKey =
                normalisePath(test.file);

            /*
               Do not add a test if the same file
               already exists on this subject page.
            */

            if (existingLinks.has(fileKey)) {
                return;
            }

            const card =
                createTestCard(test);

            card.dataset.catalogueTestId =
                String(test.id || fileKey);

            grid.appendChild(card);

            existingLinks.add(fileKey);

            addedCount++;
        });

        console.log(
            subject.name +
            ": " +
            addedCount +
            " new test(s) added."
        );
    }


    /* =====================================================
       CREATE A NEW SUBJECT HOMEPAGE CARD
    ===================================================== */

    function createNewSubjectCard(subject, pageId) {

        if (!HOME_GRID) {
            console.error("Homepage subject grid not found.");
            return;
        }

        /*
           Prevent duplicate homepage cards.
        */

        if (
            document.querySelector(
                '[data-dynamic-subject="' + pageId + '"]'
            )
        ) {
            return;
        }

        const card =
            makeElement("div", "subject-card");

        card.dataset.dynamicSubject = pageId;

        const info =
            makeElement("div");

        const icon =
            makeElement(
                "div",
                "subject-icon",
                subject.icon || "📚"
            );

        const heading =
            makeElement(
                "h2",
                "",
                subject.name || "University Subject"
            );

        const description =
            makeElement(
                "p",
                "",
                subject.description ||
                "University tests and revision papers."
            );

        info.append(
            icon,
            heading,
            description
        );

        const openButton =
            makeElement(
                "button",
                "view-btn",
                "View Tests →"
            );

        openButton.type = "button";

        openButton.addEventListener(
            "click",
            function () {

                if (typeof window.showPage === "function") {
                    window.showPage(pageId);
                } else {
                    console.error("showPage() is unavailable.");
                }

            }
        );

        card.append(info, openButton);

        HOME_GRID.appendChild(card);
    }


    /* =====================================================
       CREATE A NEW SUBJECT PAGE
    ===================================================== */

    function createNewSubjectPage(subject, pageId) {

        /*
           If the page already exists, do not recreate it.
        */

        if (document.getElementById(pageId)) {
            return document.getElementById(pageId);
        }

        const section =
            makeElement("section", "page");

        section.id = pageId;

        const backButton =
            makeElement(
                "button",
                "back-btn",
                "← Back to Home"
            );

        backButton.type = "button";

        backButton.addEventListener(
            "click",
            function () {

                if (typeof window.showPage === "function") {
                    window.showPage("home");
                }

            }
        );


        /* SUBJECT HEADER */

        const header =
            makeElement("div", "subject-header");

        const headerIcon =
            makeElement(
                "div",
                "subject-header-icon",
                subject.icon || "📚"
            );

        const headingWrap =
            makeElement("div");

        const title =
            makeElement(
                "h1",
                "",
                (subject.name || "Subject") + " Tests"
            );

        const intro =
            makeElement(
                "p",
                "",
                subject.description ||
                "University tests and revision papers."
            );

        headingWrap.append(title, intro);

        header.append(
            headerIcon,
            headingWrap
        );


        /* TEST GRID */

        const grid =
            makeElement("div", "test-grid");

        section.append(
            backButton,
            header,
            grid
        );

        MAIN.appendChild(section);

        return section;
    }


    /* =====================================================
       ADD TESTS TO A NEW SUBJECT PAGE
    ===================================================== */

    function addTestsToNewSubject(subject, pageId) {

        const section =
            document.getElementById(pageId);

        if (!section) {
            return;
        }

        const grid =
            section.querySelector(".test-grid");

        if (!grid) {
            return;
        }

        const existingLinks =
            getExistingLinks(grid);

        subject.tests.forEach(function (test) {

            if (
                !test ||
                test.enabled !== true ||
                !safePath(test.file)
            ) {
                return;
            }

            const fileKey =
                normalisePath(test.file);

            if (existingLinks.has(fileKey)) {
                return;
            }

            const card =
                createTestCard(test);

            card.dataset.catalogueTestId =
                String(test.id || fileKey);

            grid.appendChild(card);

            existingLinks.add(fileKey);
        });

        if (!grid.children.length) {

            grid.appendChild(
                document.createTextNode(
                    "No published tests yet."
                )
            );
        }
    }


    /* =====================================================
       MAIN CATALOGUE LOADER
    ===================================================== */

    async function loadUniversitySubjects() {

        if (!MAIN) {
            console.error("Main page container not found.");
            return;
        }

        try {

            const response =
                await fetch(
                    CATALOGUE_URL + "?t=" + Date.now(),
                    { cache: "no-store" }
                );

            if (response.status === 404) {
                console.log("No university subject catalogue yet.");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    "Could not load university subjects catalogue."
                );
            }

            const data =
                await response.json();

            if (
                data.workspace !== "university" ||
                !Array.isArray(data.subjects)
            ) {
                throw new Error(
                    "Invalid university subject catalogue."
                );
            }


            /* =============================================
               PROCESS EACH SUBJECT
            ============================================= */

            data.subjects.forEach(function (subject) {

                if (
                    !subject ||
                    !subject.id ||
                    subject.enabled !== true ||
                    !Array.isArray(subject.tests)
                ) {
                    return;
                }

                /*
                   BUILT-IN SUBJECTS

                   These are added to their existing pages.
                   They do NOT receive new homepage cards.
                */

                if (
                    Object.prototype.hasOwnProperty.call(
                        BUILT_IN_SUBJECTS,
                        subject.id
                    )
                ) {

                    addTestsToBuiltInSubject(subject);

                    return;
                }


                /*
                   NEW SUBJECTS

                   These receive their own homepage card
                   and their own test page.
                */

                const pageId =
                    "university-subject-" +
                    String(subject.id)
                        .toLowerCase()
                        .replace(/[^a-z0-9-]/g, "");

                if (!pageId || pageId === "university-subject-") {
                    return;
                }

                createNewSubjectCard(
                    subject,
                    pageId
                );

                createNewSubjectPage(
                    subject,
                    pageId
                );

                addTestsToNewSubject(
                    subject,
                    pageId
                );

            });

            console.log(
                "MedStudy Hub university subjects loaded successfully."
            );

        } catch (error) {

            console.error(
                "University subject integration error:",
                error
            );

        }
    }


    /* =====================================================
       START
    ===================================================== */

    await loadUniversitySubjects();

})();
