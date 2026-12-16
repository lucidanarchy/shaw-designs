
 
/* =========================================================
   journal model box
   ========================================================= */
 
/* =========================================================
   SHAW DESIGNS - JOURNAL ARTICLE MODAL READER
   Bootstrap 5
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =========================================================
       01. JOURNAL ARTICLE CONTENT
       ========================================================= */

    const journalEntries = [

        /* ARTICLE 01 */
        {
            meta: "vol. 01 / projects",
            author: "Cape Town Architecture Desk",
            readTime: "4 Min Read",
            img: "jnl1.jpg",

            title: "Introducing SHAW Magazine: The Launch of a New Design Publication",

            paragraphs: [
                "The inaugural edition of SHAW Magazine marks the beginning of a new editorial platform dedicated to architecture, design culture, visual storytelling, and the ideas shaping the contemporary built environment."
            ],

            link: "journal.html#vol-1"
        },


        /* ARTICLE 02 */
        {
            meta: "vol. 02 / studio",
            author: "SHAW Interiors Practice",
            readTime: "5 Min Read",
            img: "art2.jpg",

            title: "SHAPING TIMELESS SPACES ACROSS SOUTHERN AFRICA AND BEYOND",

            paragraphs: [
                "Operating between our studios in Cape Town and Johannesburg, SHAW Interiors approaches each commission as a dialogue between structural discipline and sensory warmth. Our multidisciplinary team bridges interior architecture, bespoke furniture fabrication, and spatial curation.",

                "We believe enduring design resists seasonal ornament. By grounding every project in honest materials—hand-trowelled lime plasters, wire-brushed oaks, and patinated metals—we craft environments designed to gather character over decades of daily living.",

                "From private coastal estates to flagship commercial spaces, our studio oversees every stage from initial spatial proportioning to final artisan installation."
            ]
        },


        /* ARTICLE 03 */
        {
            meta: "vol. 03 / insights",
            author: "Material & Fabrication Lab",
            readTime: "3 Min Read",
            img: "jnl4.png",

            title: "TACTILE HONESTY AND HAND-TROWWELLED FINISHES IN MODERN INTERIORS",

            paragraphs: [
                "In an era dominated by synthetic uniformity, the human eye instinctively seeks subtle imperfection. When a wall is finished with mineral lime plaster applied by hand, light breaks softly across micro-variations in texture rather than reflecting off a flat painted plane.",

                "Our design process relies heavily on direct collaboration with local stone masons, joiners, and metalworkers. Sampling raw finishes on-site under natural morning and late-afternoon light allows us to refine tonal warmth before a single permanent element is installed.",

                "Where two materials meet—stone against timber, or brass recessed into plaster—we eliminate decorative trim in favour of crisp shadow gaps that celebrate structural honesty."
            ]
        },


        /* ARTICLE 04 */
        {
            meta: "vol. 04 / insights",
            author: "International Commissions",
            readTime: "6 Min Read",
            img: "jnl2.jpg",

            title: "BEYOND BORDERS: CURATING TURNKEY PRIVATE COMMISSIONS GLOBALLY",

            paragraphs: [
                "Translating a distinctly Southern African architectural sensibility into international contexts requires deep sensitivity to local climate, light quality, and regional craft traditions.",

                "When delivering turnkey residences abroad, our studio pairs custom-fabricated signature pieces from our Cape Town workshops with locally quarried stone and regional timber species. This dual approach anchors each residence in its immediate geography while preserving the calm, grounded proportion our studio is known for.",

                "Through detailed digital coordination and hands-on site supervision, we ensure seamless execution from architectural shell to bespoke soft furnishings anywhere in the world."
            ]
        }

    ];


    /* =========================================================
       02. MODAL ELEMENTS
       ========================================================= */

    let currentArticleIndex = 0;

    const modalMeta = document.getElementById("journalModalMeta");
    const modalImg = document.getElementById("journalModalImg");
    const modalAuthor = document.getElementById("journalModalAuthor");
    const modalReadTime = document.getElementById("journalModalReadTime");
    const modalTitle = document.getElementById("journalModalTitle");
    const modalBody = document.getElementById("journalModalBody");

    const prevBtn = document.getElementById("journalPrevBtn");
    const nextBtn = document.getElementById("journalNextBtn");


    /* =========================================================
       03. LOAD JOURNAL ARTICLE
       ========================================================= */

    function loadJournalArticle(index) {

        currentArticleIndex =
            (index + journalEntries.length) % journalEntries.length;

        const entry = journalEntries[currentArticleIndex];

        if (modalMeta) {
            modalMeta.textContent = entry.meta;
        }

        if (modalImg) {
            modalImg.src = entry.img;
            modalImg.alt = entry.title;
        }

        if (modalAuthor) {
            modalAuthor.textContent = entry.author;
        }

        if (modalReadTime) {
            modalReadTime.textContent = entry.readTime;
        }

        if (modalTitle) {
            modalTitle.textContent = entry.title;
        }


        /* =====================================================
           ARTICLE PARAGRAPHS + OPTIONAL FULL ARTICLE LINK
           ===================================================== */

        if (modalBody) {

            modalBody.replaceChildren();

            // Add article paragraphs
            entry.paragraphs.forEach(paragraph => {

                const p = document.createElement("p");

                p.className = "mb-3";
                p.textContent = paragraph;

                modalBody.appendChild(p);

            });


            // Add Read Full Article link when available
            if (entry.link) {

                const link = document.createElement("a");

                link.href = entry.link;
                link.className = "journal-link ";

                link.textContent = "[ Read Full Article ]";

                modalBody.appendChild(link);

            }

        }


        /* =====================================================
           RESET MODAL SCROLL POSITION
           ===================================================== */

        const bodyContainer = modalBody
            ? modalBody.closest(".modal-body")
            : null;

        if (bodyContainer) {
            bodyContainer.scrollTop = 0;
        }

    }


    /* =========================================================
       04. OPEN SELECTED JOURNAL ARTICLE
       ========================================================= */

    document.querySelectorAll(".journal-open-btn").forEach(btn => {

        btn.addEventListener("click", () => {

            const idx = parseInt(
                btn.getAttribute("data-journal-id"),
                10
            );

            if (
                Number.isInteger(idx) &&
                idx >= 0 &&
                idx < journalEntries.length
            ) {
                loadJournalArticle(idx);
            }

        });

    });


    /* =========================================================
       05. PREVIOUS ARTICLE
       ========================================================= */

    if (prevBtn) {

        prevBtn.addEventListener("click", () => {

            loadJournalArticle(currentArticleIndex - 1);

        });

    }


    /* =========================================================
       06. NEXT ARTICLE
       ========================================================= */

    if (nextBtn) {

        nextBtn.addEventListener("click", () => {

            loadJournalArticle(currentArticleIndex + 1);

        });

    }

});