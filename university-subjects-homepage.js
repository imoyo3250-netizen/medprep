
/* ==========================================
   MEDSTUDY HUB — DYNAMIC UNIVERSITY SUBJECTS
   ========================================== */

(async function () {
    "use strict";

    const HOME_GRID = document.querySelector("#home .subjects");
    const MAIN = document.querySelector("main");

    if (!HOME_GRID || !MAIN) return;

    try {
        const response = await fetch(
            "./UniversitySubjects/subjects.json?t=" + Date.now(),
            { cache: "no-store" }
        );

        if (response.status === 404) return;

        if (!response.ok) {
            throw new Error("Subject catalogue unavailable.");
        }

        const data = await response.json();

        if (
            data.workspace !== "university" ||
            !Array.isArray(data.subjects)
        ) {
            throw new Error("Invalid subject catalogue.");
        }

        function safePath(path) {
            return typeof path === "string" &&
                /^UniversitySubjects\/[a-z0-9-]+\/[a-zA-Z0-9._-]+\.(html|htm|pdf)$/i.test(path) &&
                !path.includes("..");
        }

        data.subjects.forEach(function (subject) {

            if (
                !subject ||
                subject.enabled !== true ||
                !Array.isArray(subject.tests)
            ) return;

            const pageId =
                "university-subject-" +
                String(subject.id || "").replace(/[^a-z0-9-]/g, "");

            if (!subject.id || document.getElementById(pageId)) return;

            /* CREATE HOMEPAGE SUBJECT CARD */

            const card = document.createElement("div");
            card.className = "subject-card";

            const info = document.createElement("div");

            const icon = document.createElement("div");
            icon.className = "subject-icon";
            icon.textContent = subject.icon || "📚";

            const heading = document.createElement("h2");
            heading.textContent = subject.name || "University Subject";

            const description = document.createElement("p");
            description.textContent =
                subject.description ||
                "University tests and revision papers.";

            info.append(icon, heading, description);

            const open = document.createElement("button");
            open.className = "view-btn";
            open.textContent = "View Tests →";

            open.addEventListener("click", function () {
                showPage(pageId);
            });

            card.append(info, open);
            HOME_GRID.appendChild(card);

            /* CREATE SUBJECT TEST PAGE */

            const section = document.createElement("section");
            section.className = "page";
            section.id = pageId;

            const back = document.createElement("button");
            back.className = "back-btn";
            back.textContent = "← Back to Home";

            back.addEventListener("click", function () {
                showPage("home");
            });

            const header = document.createElement("div");
            header.className = "subject-header";

            const headerIcon = document.createElement("div");
            headerIcon.className = "subject-header-icon";
            headerIcon.textContent = subject.icon || "📚";

            const headingWrap = document.createElement("div");

            const title = document.createElement("h1");
            title.textContent =
                (subject.name || "Subject") + " Tests";

            const intro = document.createElement("p");
            intro.textContent =
                subject.description ||
                "University tests and revision papers.";

            headingWrap.append(title, intro);
            header.append(headerIcon, headingWrap);

            /* CREATE TEST GRID */

            const grid = document.createElement("div");
            grid.className = "test-grid";

            let count = 0;

            subject.tests.forEach(function (test) {

                if (
                    !test ||
                    test.enabled !== true ||
                    !safePath(test.file)
                ) return;

                count++;

                const tile = document.createElement("div");
                tile.className = "test-card";

                const body = document.createElement("div");

                const label = document.createElement("span");
                label.className = "test-label";
                label.textContent =
                    test.type === "pdf" ? "PDF PAPER" : "HTML TEST";

                const name = document.createElement("h3");
                name.textContent = test.title || "Untitled test";

                const detail = document.createElement("p");
                detail.textContent =
                    test.description || "University learning resource";

                body.append(label, name, detail);

                const link = document.createElement("a");
                link.className = "start-btn";
                link.href = "./" + test.file;

                link.textContent =
                    test.type === "pdf"
                        ? "Open Paper →"
                        : "Start Test →";

                tile.append(body, link);
                grid.appendChild(tile);
            });

            if (count === 0) {
                grid.append(
                    document.createTextNode("No published tests yet.")
                );
            }

            section.append(back, header, grid);
            MAIN.appendChild(section);

        });

    } catch (error) {
        console.error("University subjects:", error);
    }

})();
