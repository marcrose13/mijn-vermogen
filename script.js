
/*
 * ==========================================
 * DATA
 * ==========================================
 */

let rekeningen = JSON.parse(
    localStorage.getItem("mijnVermogenRekeningen")
) || [];

let historie = JSON.parse(
    localStorage.getItem("mijnVermogenHistorie")
) || [];

let huidigePeriode = "alles";
let rekeningVolgordeModus = false;

// Percentuele verschillen tonen (standaard aan).
let percentageVerschillenTonen =
    localStorage.getItem("mijnVermogenPercentageVerschillenTonen") !== "false";

// Startdag van de financiële maand (standaard de 1e van de maand).
let startFinancieleMaand = Number(
    localStorage.getItem("mijnVermogenStartFinancieleMaand")
);

if (
    !Number.isInteger(startFinancieleMaand) ||
    startFinancieleMaand < 1 ||
    startFinancieleMaand > 28
) {
    startFinancieleMaand = 1;
}

let vermogensDoel =
    Number(
        localStorage.getItem(
            "mijnVermogenDoel"
        )
    ) || 0;


// Kleurthema van de totaalkaart
const beschikbareKleurthemas = [
    { id: "navy", naam: "Navy & Ice", start: "#163251", eind: "#1D4267" },
    { id: "midnight", naam: "Midnight Blue", start: "#101A3D", eind: "#263B78" },
    { id: "forest", naam: "Forest Green", start: "#285B46", eind: "#34745A" },
    { id: "purple", naam: "Royal Purple", start: "#563D70", eind: "#70518D" },
    { id: "sand", naam: "Warm Sand", start: "#765039", eind: "#916849" },
    { id: "rose", naam: "Rose Blush", start: "#855568", eind: "#A16D83" }
];

let kleurthemaTotaalkaart =
    localStorage.getItem("mijnVermogenKleurthema") || "navy";

if (!beschikbareKleurthemas.some(t => t.id === kleurthemaTotaalkaart)) {
    kleurthemaTotaalkaart = "navy";
}

function pasKleurthemaToe() {
    const kaart = document.querySelector(".total-card");

    if (kaart) {
        kaart.setAttribute("data-kleurthema", kleurthemaTotaalkaart);
    }
}

document.addEventListener("DOMContentLoaded", pasKleurthemaToe);


/*
 * ==========================================
 * INSTELLINGEN OPENEN
 * ==========================================
 */

function instellingenOpenen() {

    const overlay =
        document.createElement("div");

    overlay.className =
        "instellingen-popup-overlay";


    const popup =
        document.createElement("div");

    popup.className =
        "instellingen-popup";


    const titel =
        document.createElement("div");

    titel.className =
        "instellingen-titel";

    titel.textContent =
        "Instellingen";
    
    const sluitenButton =
        document.createElement("button");

    sluitenButton.className =
        "primary-button";

    sluitenButton.type =
        "button";

    sluitenButton.textContent =
        "Gereed";


    sluitenButton.onclick =
        function() {

            overlay.remove();

        };


    popup.appendChild(titel);
    
    
/* KLEURTHEMA TOTAALKAART */

const themaLabel = document.createElement("div");
themaLabel.className = "instellingen-label";
themaLabel.textContent = "Kleurthema totaalkaart";

const themaKeuzes = document.createElement("div");
themaKeuzes.style.display = "grid";
themaKeuzes.style.gridTemplateColumns = "repeat(3, 1fr)";
themaKeuzes.style.gap = "10px";
themaKeuzes.style.marginBottom = "22px";

beschikbareKleurthemas.forEach(function(thema) {
    const knop = document.createElement("button");
    knop.type = "button";
    knop.style.background = `linear-gradient(135deg, ${thema.start}, ${thema.eind})`;
    knop.style.color = "#FFFFFF";
    knop.style.border = kleurthemaTotaalkaart === thema.id
        ? "3px solid var(--color-primary)"
        : "3px solid transparent";
    knop.style.borderRadius = "10px";
    knop.style.padding = "12px 5px";
    knop.style.fontSize = "11px";
    knop.style.fontWeight = "600";
    knop.style.cursor = "pointer";
    knop.style.minHeight = "48px";
    knop.textContent = thema.naam;

    knop.setAttribute("aria-pressed", String(kleurthemaTotaalkaart === thema.id));

    knop.addEventListener("click", function() {
        kleurthemaTotaalkaart = thema.id;

        localStorage.setItem(
            "mijnVermogenKleurthema",
            kleurthemaTotaalkaart
        );

        pasKleurthemaToe();
        instellingenOpenen();
        overlay.remove();
    });

    themaKeuzes.appendChild(knop);
});

popup.appendChild(themaLabel);
popup.appendChild(themaKeuzes);


/*
 * ==========================================
 * VERMOGENSDOEL
 * ==========================================
 */


const doelLabel =
    document.createElement("div");

doelLabel.className =
    "instellingen-label";

doelLabel.textContent =
    "Vermogensdoel";


const doelInput =
    document.createElement("input");

doelInput.type =
    "text";

doelInput.inputMode =
    "numeric";

doelInput.className =
    "formulier-input";

doelInput.placeholder =
    "Bijvoorbeeld € 100.000";

doelInput.style.marginBottom =
    "18px";


function toonDoelBedrag(bedrag) {
    return new Intl.NumberFormat(
        "nl-NL",
        {
            style: "currency",
            currency: "EUR",
            maximumFractionDigits: 0
        }
    ).format(bedrag);
}


doelInput.value =
    vermogensDoel > 0
        ? toonDoelBedrag(vermogensDoel)
        : "";


doelInput.addEventListener(
    "focus",
    function() {
        doelInput.value =
            vermogensDoel > 0
                ? String(vermogensDoel)
                : "";
    }
);


doelInput.addEventListener(
    "input",
    function() {
        const getal =
            doelInput.value.replace(
                /[^0-9]/g,
                ""
            );

        vermogensDoel =
            Number(getal) || 0;

        localStorage.setItem(
            "mijnVermogenDoel",
            vermogensDoel
        );

        berekenTotaal();
    }
);


doelInput.addEventListener(
    "blur",
    function() {
        doelInput.value =
            vermogensDoel > 0
                ? toonDoelBedrag(vermogensDoel)
                : "";
    }
);


popup.appendChild(doelLabel);
popup.appendChild(doelInput);


popup.appendChild(
    doelLabel
);

popup.appendChild(
    doelInput
);


/*
 * ==========================================
 * START FINANCIËLE MAAND
 * ==========================================
 */

const startMaandLabel = document.createElement("div");
startMaandLabel.className = "instellingen-label";
startMaandLabel.textContent = "Start financiële maand";

const startMaandSelect = document.createElement("select");
startMaandSelect.className = "formulier-select";
startMaandSelect.style.marginBottom = "20px";
startMaandSelect.setAttribute("aria-label", "Start financiële maand");

for (let dag = 1; dag <= 28; dag++) {
    const optie = document.createElement("option");
    optie.value = String(dag);
    optie.textContent = `Dag ${dag}`;
    startMaandSelect.appendChild(optie);
}

startMaandSelect.value = String(startFinancieleMaand);

// Korte uitleg die direct meeverandert met de gekozen startdag.
const startMaandUitleg = document.createElement("div");
startMaandUitleg.style.fontSize = "12px";
startMaandUitleg.style.lineHeight = "1.5";
startMaandUitleg.style.color = "var(--color-text-secondary)";
startMaandUitleg.style.marginTop = "-12px";
startMaandUitleg.style.marginBottom = "20px";

function updateStartMaandUitleg() {
    if (startFinancieleMaand === 1) {
        startMaandUitleg.textContent =
            "Je financiële maand loopt van de 1e tot en met de laatste dag van de kalendermaand.";
    } else {
        const vorigeDag = startFinancieleMaand - 1;
        startMaandUitleg.textContent =
            `Je financiële maand loopt van dag ${startFinancieleMaand} tot en met dag ${vorigeDag} van de volgende maand.`;
    }
}

updateStartMaandUitleg();

startMaandSelect.addEventListener("change", function() {
    startFinancieleMaand = Number(startMaandSelect.value);

    localStorage.setItem(
        "mijnVermogenStartFinancieleMaand",
        String(startFinancieleMaand)
    );

    updateStartMaandUitleg();
});

popup.appendChild(startMaandLabel);
popup.appendChild(startMaandSelect);
popup.appendChild(startMaandUitleg);

/*
 * ==========================================
 * PERCENTUELE VERSCHILLEN TONEN
 * ==========================================
 */

const percentageLabel = document.createElement("label");
percentageLabel.className = "historie-instelling";
percentageLabel.style.display = "flex";
percentageLabel.style.alignItems = "center";
percentageLabel.style.justifyContent = "space-between";
percentageLabel.style.gap = "16px";
percentageLabel.style.marginBottom = "20px";
percentageLabel.textContent = "Saldoontwikkeling tonen";

const percentageToggle = document.createElement("button");
percentageToggle.type = "button";
percentageToggle.id = "percentage-verschillen-toggle";
percentageToggle.className = "schuifje";
percentageToggle.setAttribute("role", "switch");
percentageToggle.setAttribute("aria-label", "Saldoontwikkeling tonen");
percentageToggle.setAttribute("aria-checked", String(percentageVerschillenTonen));
percentageToggle.setAttribute("data-aan", String(percentageVerschillenTonen));
percentageToggle.innerHTML = '<span class="schuifje-knop"></span>';

percentageLabel.appendChild(percentageToggle);

percentageToggle.addEventListener("click", function() {
    percentageVerschillenTonen =
        percentageToggle.getAttribute("data-aan") !== "true";

    percentageToggle.setAttribute("data-aan", String(percentageVerschillenTonen));
    percentageToggle.setAttribute("aria-checked", String(percentageVerschillenTonen));

    localStorage.setItem(
        "mijnVermogenPercentageVerschillenTonen",
        String(percentageVerschillenTonen)
    );

    toonRekeningen();
});

popup.appendChild(percentageLabel);


/*
 * ==========================================
 * GRAFIEK TONEN
 * ==========================================
 */

const grafiekLabel = document.createElement("label");

grafiekLabel.className = "historie-instelling";
grafiekLabel.style.display = "flex";
grafiekLabel.style.alignItems = "center";
grafiekLabel.style.justifyContent = "space-between";
grafiekLabel.style.gap = "16px";
grafiekLabel.style.marginBottom = "20px";

grafiekLabel.textContent = "Grafiek tonen";

const grafiekToggle = document.createElement("button");

grafiekToggle.type = "button";
grafiekToggle.id = "grafiek-toggle";
grafiekToggle.className = "schuifje";

grafiekToggle.setAttribute("role", "switch");
grafiekToggle.setAttribute("aria-label", "Grafiek tonen");

const grafiekTonen =
    localStorage.getItem("mijnVermogenGrafiekTonen") === "true";

grafiekToggle.setAttribute("aria-checked", String(grafiekTonen));
grafiekToggle.setAttribute("data-aan", String(grafiekTonen));

grafiekToggle.innerHTML =
    '<span class="schuifje-knop"></span>';

grafiekLabel.appendChild(grafiekToggle);

grafiekToggle.addEventListener("click", function() {

    const grafiekContainer =
        document.querySelector(".grafiek-card");

    const tonen =
        grafiekToggle.getAttribute("data-aan") !== "true";

    grafiekToggle.setAttribute("data-aan", String(tonen));
    grafiekToggle.setAttribute("aria-checked", String(tonen));

    if (grafiekContainer) {
    grafiekContainer.style.display = tonen ? "" : "none";

    if (tonen) {
        requestAnimationFrame(function() {
            tekenGrafiek();
        });
    }
}

localStorage.setItem("mijnVermogenGrafiekTonen", tonen);

});

/*
 * ==========================================
 * HISTORIE TONEN
 * ==========================================
 */

const historieLabel =
    document.createElement("label");

historieLabel.className =
    "historie-instelling";

historieLabel.style.display =
    "flex";

historieLabel.style.alignItems =
    "center";

historieLabel.style.justifyContent =
    "space-between";

historieLabel.style.gap =
    "16px";

historieLabel.style.marginBottom =
    "20px";

historieLabel.textContent =
    "Historie tonen";


const historieToggle =
    document.createElement("button");

historieToggle.type = "button";
historieToggle.id = "historie-toggle";
historieToggle.className = "schuifje";

historieToggle.setAttribute(
    "role",
    "switch"
);

historieToggle.setAttribute(
    "aria-label",
    "Historie tonen"
);

historieToggle.setAttribute(
    "aria-checked",
    String(
        localStorage.getItem(
            "mijnVermogenHistorieTonen"
        ) === "true"
    )
);

historieToggle.setAttribute(
    "data-aan",
    String(
        localStorage.getItem(
            "mijnVermogenHistorieTonen"
        ) === "true"
    )
);

historieToggle.innerHTML =
    '<span class="schuifje-knop"></span>';



historieLabel.appendChild(
    historieToggle
);



historieToggle.addEventListener(
    "click",
    function() {

        const historieContainer =
            document.getElementById(
                "historie-container"
            );

        const tonen =
            historieToggle.getAttribute(
                "data-aan"
            ) !== "true";

        historieToggle.setAttribute(
            "data-aan",
            String(tonen)
        );

        historieToggle.setAttribute(
            "aria-checked",
            String(tonen)
        );

        if (historieContainer) {
            historieContainer.style.display =
                tonen ? "" : "none";
        }

        localStorage.setItem(
            "mijnVermogenHistorieTonen",
            tonen
        );

    }
);


popup.appendChild(grafiekLabel);

popup.appendChild(historieLabel);

// Back-up en herstel
const backupLabel = document.createElement("div");
backupLabel.className = "instellingen-label";
backupLabel.textContent = "Back-up en herstel";
backupLabel.style.marginTop = "16px";
backupLabel.style.marginBottom = "8px";

const backupKnoppen = document.createElement("div");
backupKnoppen.style.display = "grid";
backupKnoppen.style.gridTemplateColumns = "1fr 1fr";
backupKnoppen.style.gap = "10px";
backupKnoppen.style.marginBottom = "16px";

const backupButton = document.createElement("button");
backupButton.type = "button";
backupButton.className = "secondary-button";
backupButton.textContent = "↓ Download";
backupButton.style.width = "100%";
backupButton.style.margin = "0";
backupButton.style.padding = "10px 6px";
backupButton.style.fontSize = "12px";
backupButton.onclick = backupDownloaden;

const herstelButton = document.createElement("button");
herstelButton.type = "button";
herstelButton.className = "secondary-button";
herstelButton.textContent = "↑ Herstellen";
herstelButton.style.width = "100%";
herstelButton.style.margin = "0";
herstelButton.style.padding = "10px 6px";
herstelButton.style.fontSize = "12px";
herstelButton.onclick = backupTerugzetten;

backupKnoppen.appendChild(backupButton);
backupKnoppen.appendChild(herstelButton);

popup.appendChild(backupLabel);
popup.appendChild(backupKnoppen);

popup.appendChild(sluitenButton);

    overlay.appendChild(
        popup
    );


    document.body.appendChild(
        overlay
    );


    overlay.onclick =
        function(event) {

            if (
                event.target === overlay
            ) {

                overlay.remove();

            }

        };

}


/*
 * ==========================================
 * OPSLAAN
 * ==========================================
 */


function backupDownloaden() {
    const backup = {
        app: "Saldootje",
        versie: 1,
        aangemaaktOp: new Date().toISOString(),
        gegevens: {
            mijnVermogenRekeningen:
                localStorage.getItem("mijnVermogenRekeningen") || "[]",

            mijnVermogenHistorie:
                localStorage.getItem("mijnVermogenHistorie") || "[]",

            mijnVermogenDoel:
                localStorage.getItem("mijnVermogenDoel") || "0",

            mijnVermogenHistorieTonen:
                localStorage.getItem("mijnVermogenHistorieTonen") || "false",

            mijnVermogenPercentageVerschillenTonen:
                localStorage.getItem("mijnVermogenPercentageVerschillenTonen") || "true",

            saldootjeInkomenUitgaven:
                localStorage.getItem("saldootjeInkomenUitgaven") || "null"
        }
    };

    const inhoud = JSON.stringify(backup, null, 2);
    const bestand = new Blob(
        [inhoud],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(bestand);
    const link = document.createElement("a");

    const datum = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `saldootje-backup-${datum}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}


function backupTerugzetten() {
    if (!confirm(
        "Wil je een eerdere backup selecteren?"
    )) {
        return;
    }

    const bestandInput = document.createElement("input");
    bestandInput.type = "file";
    bestandInput.accept = ".json,application/json";
    bestandInput.style.display = "none";

    document.body.appendChild(bestandInput);

    bestandInput.addEventListener("change", async function () {
        const bestand = bestandInput.files[0];

        if (!bestand) {
            bestandInput.remove();
            return;
        }

        try {
            const inhoud = await bestand.text();
            const backup = JSON.parse(inhoud);

            if (
                backup.app !== "Saldootje" ||
                backup.versie !== 1 ||
                !backup.gegevens
            ) {
                throw new Error("Ongeldig backupbestand.");
            }

            const gegevens = backup.gegevens;
            const rekeningenBackup = JSON.parse(
                gegevens.mijnVermogenRekeningen
            );
            const historieBackup = JSON.parse(
                gegevens.mijnVermogenHistorie
            );

            const doelBackup = String(
                gegevens.mijnVermogenDoel
            );
            const historieTonenBackup = String(
                gegevens.mijnVermogenHistorieTonen
            );
            const percentageVerschillenTonenBackup =
                gegevens.mijnVermogenPercentageVerschillenTonen === undefined
                    ? "true"
                    : String(gegevens.mijnVermogenPercentageVerschillenTonen);
            const inkomenUitgavenBackup = gegevens.saldootjeInkomenUitgaven === undefined
                ? null
                : JSON.parse(String(gegevens.saldootjeInkomenUitgaven));

            if (inkomenUitgavenBackup !== null && (typeof inkomenUitgavenBackup !== "object" ||
                !Array.isArray(inkomenUitgavenBackup.inkomsten) ||
                !Array.isArray(inkomenUitgavenBackup.uitgaven) ||
                !Array.isArray(inkomenUitgavenBackup.sparen))) {
                throw new Error("Ongeldige gegevens voor Inkomen & uitgaven.");
            }

            if (
                !Array.isArray(rekeningenBackup) ||
                !Array.isArray(historieBackup) ||
                doelBackup.trim() === "" ||
                !Number.isFinite(Number(doelBackup)) ||
                Number(doelBackup) < 0 ||
                !["true", "false"].includes(historieTonenBackup) ||
                !["true", "false"].includes(percentageVerschillenTonenBackup)
            ) {
                throw new Error("Ongeldige gegevens.");
            }

            if (!confirm(
                "Weet je zeker dat je deze backup wilt terugzetten?\n\n" +
                "Je huidige gegevens worden vervangen."
            )) {
                return;
            }

            localStorage.setItem(
                "mijnVermogenRekeningen",
                gegevens.mijnVermogenRekeningen
            );
            localStorage.setItem(
                "mijnVermogenHistorie",
                gegevens.mijnVermogenHistorie
            );
            localStorage.setItem(
                "mijnVermogenDoel",
                doelBackup
            );
            localStorage.setItem(
                "mijnVermogenHistorieTonen",
                historieTonenBackup
            );
            localStorage.setItem(
                "mijnVermogenPercentageVerschillenTonen",
                percentageVerschillenTonenBackup
            );
            if (inkomenUitgavenBackup === null) {
                localStorage.removeItem("saldootjeInkomenUitgaven");
            } else {
                localStorage.setItem("saldootjeInkomenUitgaven", JSON.stringify(inkomenUitgavenBackup));
            }

            alert(
                "Backup teruggezet! Saldootje wordt opnieuw geladen."
            );
            location.reload();

        } catch (fout) {
            console.error(fout);
            alert(
                "De backup kon niet worden teruggezet. " +
                "Controleer of je het juiste Saldootje-backupbestand kiest."
            );
        } finally {
            bestandInput.remove();
        }
    });

    bestandInput.click();
}

function slaRekeningenOp() {

    localStorage.setItem(
        "mijnVermogenRekeningen",
        JSON.stringify(rekeningen)
    );

}

function slaHistorieOp() {

    localStorage.setItem(
        "mijnVermogenHistorie",
        JSON.stringify(historie)
    );

}


/*
 * ==========================================
 * BEDRAG OPMAKEN
 * ==========================================
 */

function formatteerBedrag(bedrag) {

    return new Intl.NumberFormat(
        "nl-NL",
        {
            style: "currency",
            currency: "EUR"
        }
    ).format(bedrag);

}


/*
 * ==========================================
 * DATUM OPMAKEN
 * ==========================================
 */

function formatteerDatum(datum) {

    return new Date(datum).toLocaleDateString(
        "nl-NL",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    );

}


/*
 * ==========================================
 * TOTAAL BEREKENEN
 * ==========================================
 */

function berekenTotaal() {

    let totaal = 0;

    rekeningen.forEach(function(rekening) {

        totaal += Number(rekening.bedrag) || 0;

    });


    document.getElementById(
        "total-vermogen"
    ).textContent = formatteerBedrag(totaal);


/*
 * ==========================================
 * DOELBALK BIJWERKEN
 * ==========================================
 */

    const doelContainer =
        document.getElementById(
            "doel-container"
        );

    const doelPercentage =
        document.getElementById(
            "doel-percentage"
        );

    const doelBalkVulling =
        document.getElementById(
            "doel-balk-vulling"
        );

    const doelTekst =
        document.getElementById(
            "doel-tekst"
        );


    if (
        vermogensDoel <= 0
    ) {

        doelContainer.style.display =
            "none";

        return;

    }


    doelContainer.style.display =
        "block";


    let percentage =
        (totaal / vermogensDoel) * 100;


    let weergegevenPercentage =
        Math.min(
            Math.round(percentage),
            100
        );


    doelPercentage.textContent =
        weergegevenPercentage + "%";


    doelBalkVulling.style.width =
        weergegevenPercentage + "%";


    if (totaal >= vermogensDoel) {

    doelTekst.classList.add("succes");

    doelTekst.textContent =
        "Doel bereikt 🎉";

} else {

doelTekst.classList.remove("succes");

        const resterend =
            vermogensDoel - totaal;

        doelTekst.textContent =
            formatteerBedrag(resterend)
            + " te gaan";

    }

}


/*
 * ==========================================
 * REKENINGEN TONEN
 * ==========================================
 */


function initialiseerRekeningVolgordeMenu(container) {

    const section = container.closest(".section");
    const titel = section?.querySelector("h2");

    if (!section || !titel) return;

    let header = section.querySelector(".rekening-header");

    if (!header) {

        header = document.createElement("div");
        header.className = "rekening-header";

        titel.parentNode.insertBefore(header, titel);
        header.appendChild(titel);

        const menuWrapper = document.createElement("div");
        menuWrapper.className = "rekening-menu-wrapper";

        const menuKnop = document.createElement("button");
        menuKnop.type = "button";
        menuKnop.className = "rekening-menu-button";
        menuKnop.setAttribute("aria-label", "Rekeningopties");

        const menu = document.createElement("div");
        menu.className = "rekening-menu";
        menu.hidden = true;

        const volgordeKnop = document.createElement("button");
        volgordeKnop.type = "button";
        volgordeKnop.className = "rekening-menu-item";
        volgordeKnop.textContent = "Volgorde aanpassen";

        volgordeKnop.onclick = function() {

            rekeningVolgordeModus = true;
            menu.hidden = true;

            toonRekeningen();

        };

        menuKnop.onclick = function() {

            if (rekeningVolgordeModus) {

                rekeningVolgordeModus = false;

                slaRekeningenOp();
                toonRekeningen();

            } else {

                menu.hidden = !menu.hidden;

            }

        };

        menu.appendChild(volgordeKnop);
        menuWrapper.appendChild(menuKnop);
        menuWrapper.appendChild(menu);
        header.appendChild(menuWrapper);

    }

    const menuKnop = header.querySelector(".rekening-menu-button");
    const menu = header.querySelector(".rekening-menu");

    menuKnop.textContent = rekeningVolgordeModus ? "Gereed" : "⋯";

    menuKnop.setAttribute(
        "aria-label",
        rekeningVolgordeModus ? "Volgorde opslaan" : "Rekeningopties"
    );

    menu.hidden = true;

}



function rekeningVolgordeStarten(event, hendel) {

    if (!rekeningVolgordeModus || event.button !== 0) return;

    event.preventDefault();

    const item = hendel.closest(".rekening");
    const container = document.getElementById("rekeningen");

    if (!item || !container) return;

    const pointerId = event.pointerId;

    item.classList.add("rekening-wordt-versleept");

    function verplaatsen(e) {

        if (e.pointerId !== pointerId) return;

        const element = document.elementFromPoint(
            e.clientX,
            e.clientY
        );

        const doel = element?.closest(".rekening");

        if (!doel || doel === item || doel.parentElement !== container) {
            return;
        }

        const positie = doel.getBoundingClientRect();

        if (e.clientY < positie.top + positie.height / 2) {
            container.insertBefore(item, doel);
        } else {
            container.insertBefore(item, doel.nextElementSibling);
        }
    }

    function afronden(e) {

        if (e.pointerId !== pointerId) return;

        document.removeEventListener("pointermove", verplaatsen);
        document.removeEventListener("pointerup", afronden);
        document.removeEventListener("pointercancel", afronden);

        item.classList.remove("rekening-wordt-versleept");

        const ids = Array.from(
            container.querySelectorAll(".rekening")
        ).map(function(rekeningElement) {
            return rekeningElement.dataset.rekeningId;
        });

        const rekeningMap = new Map(
            rekeningen.map(function(rekening) {
                return [String(rekening.id), rekening];
            })
        );

        const nieuweVolgorde = ids.map(function(id) {
            return rekeningMap.get(id);
        }).filter(Boolean);

        if (nieuweVolgorde.length === rekeningen.length) {
            rekeningen = nieuweVolgorde;
            slaRekeningenOp();
        }

        toonRekeningen();
    }

    document.addEventListener("pointermove", verplaatsen);
    document.addEventListener("pointerup", afronden);
    document.addEventListener("pointercancel", afronden);
}


function toonRekeningen() {

    const container =
        document.getElementById("rekeningen");

    container.innerHTML = "";

initialiseerRekeningVolgordeMenu(container);

    if (rekeningen.length === 0) {

        container.innerHTML =
            '<div class="leeg">Nog geen rekeningen toegevoegd.</div>';

        return;

    }


    rekeningen.forEach(function(rekening) {

        const div =
            document.createElement("div");

        div.className = "rekening";
div.dataset.rekeningId = String(rekening.id);

        // Verschil ten opzichte van de vorige financiële maand berekenen.
        const vandaag = new Date();
        const startHuidigeFinancieleMaand = new Date(
            vandaag.getFullYear(),
            vandaag.getMonth(),
            startFinancieleMaand
        );

        if (vandaag.getDate() < startFinancieleMaand) {
            startHuidigeFinancieleMaand.setMonth(
                startHuidigeFinancieleMaand.getMonth() - 1
            );
        }

        const eindeVorigeFinancieleMaand = new Date(
            startHuidigeFinancieleMaand.getTime()
        );
        eindeVorigeFinancieleMaand.setDate(
            eindeVorigeFinancieleMaand.getDate() - 1
        );

        const startVorigeFinancieleMaand = new Date(
            startHuidigeFinancieleMaand.getFullYear(),
            startHuidigeFinancieleMaand.getMonth() - 1,
            startFinancieleMaand
        );

        const datumNaarSleutel = function(datum) {
            return datum.getFullYear() + "-" +
                String(datum.getMonth() + 1).padStart(2, "0") + "-" +
                String(datum.getDate()).padStart(2, "0");
        };

        const vorigeSaldo = Array.isArray(rekening.saldoHistorie)
            ? rekening.saldoHistorie
                .filter(function(moment) {
                    return moment.datum &&
                        moment.datum >= datumNaarSleutel(startVorigeFinancieleMaand) &&
                        moment.datum <= datumNaarSleutel(eindeVorigeFinancieleMaand);
                })
                .sort(function(a, b) {
                    return b.datum.localeCompare(a.datum);
                })[0] || null
            : null;

        let verschilHTML = "";

        if (vorigeSaldo) {
            const huidigSaldo = Number(rekening.bedrag) || 0;
            const verschil = huidigSaldo - Number(vorigeSaldo.bedrag);
            const percentage = Number(vorigeSaldo.bedrag) !== 0
                ? (verschil / Number(vorigeSaldo.bedrag)) * 100
                : null;

            const richting = verschil > 0 ? "positief" :
                verschil < 0 ? "negatief" : "gelijk";

            const teken = verschil > 0 ? "+" : verschil < 0 ? "−" : "";

            verschilHTML = percentageVerschillenTonen ? `
    <div class="rekening-verschil ${richting}">
        <span class="rekening-verschil-pijl">
            ${verschil > 0 ? "↑" : verschil < 0 ? "↓" : "–"}
        </span>

        <span>
            ${teken}${formatteerBedrag(Math.abs(verschil))}
        </span>

        ${percentage !== null
            ? `<span>(${teken}${Math.abs(percentage).toFixed(1).replace(".", ",")}%)</span>`
            : ""}

    </div>
` : "";

}

        div.innerHTML = `

            ${rekeningVolgordeModus ? `
    <button
        type="button"
        class="rekening-sleep-hendel"
        aria-label="Rekening verslepen"
        title="Versleep rekening"
    >⠿</button>
` : ""}

<div class="rekening-info">

                <div class="rekening-naam">
                    ${rekening.naam}
                </div>

                <div class="rekening-type">
                    <span class="rekening-type-icoon">
                        ${
                            rekening.type === "Sparen"
                                ? "◈"
                                : rekening.type === "Beleggen"
                                ? "↗"
                                : rekening.type === "Betaalrekening"
                                ? "≡"
                                : "•"
                        }
                    </span>
                    ${rekening.type}
                </div>

            </div>

<div class="rekening-bedrag">
    ${formatteerBedrag(rekening.bedrag)}
    ${verschilHTML}
</div>

            <div class="rekening-acties">

                <button
                    type="button"
                    class="rekening-svg-button"
                    onclick="rekeningBewerken(${rekening.id})"
                    aria-label="Rekening bewerken"
                >
                    <svg
                        class="rekening-svg-icon"
                        viewBox="0 0 24 24"
                        style="width:18px;height:18px;display:block;fill:currentColor;stroke:none;pointer-events:none;"
                        aria-hidden="true"
                    >
                        <path
                            d="M5 16.8V20h3.2L18.9 9.3l-3.2-3.2L5 16.8Zm13.8-9.1
                               1.1-1.1a1.7 1.7 0 0 0 0-2.4l-.1-.1a1.7 1.7 0 0 0-2.4 0l-1.1 1.1
                               2.5 2.5Z"
                        />
                    </svg>
                </button>

            </div>

        `;

        container.appendChild(div);
const sleepHendel = div.querySelector(".rekening-sleep-hendel");

if (sleepHendel) {

    sleepHendel.addEventListener("pointerdown", function(event) {

        rekeningVolgordeStarten(event, sleepHendel);

    });

}

    });

}


/*
 * ==========================================
 * REKENING TOEVOEGEN
 * ==========================================
 */

function rekeningToevoegen() {

    const overlay =
        document.createElement("div");

    overlay.className =
        "rekening-popup-overlay";


    const popup =
        document.createElement("div");

    popup.className =
        "rekening-popup";


    const titel =
        document.createElement("div");

    titel.className =
        "rekening-popup-titel";

    titel.textContent =
        "Rekening toevoegen";


    const subtitel =
        document.createElement("div");

    subtitel.className =
        "rekening-popup-subtitel";

    subtitel.textContent =
        "Vul de gegevens van je rekening in.";


    const naamGroep =
        document.createElement("div");

    naamGroep.className =
        "formulier-groep";


    const naamLabel =
        document.createElement("label");

    naamLabel.className =
        "formulier-label";

    naamLabel.textContent =
        "Naam rekening";


    const naamInput =
        document.createElement("input");

    naamInput.className =
        "formulier-input";

    naamInput.type =
        "text";

    naamInput.placeholder =
        "Bijvoorbeeld ING Spaarrekening";

    naamInput.autocomplete =
        "off";


    naamGroep.appendChild(naamLabel);

    naamGroep.appendChild(naamInput);


    const typeGroep =
        document.createElement("div");

    typeGroep.className =
        "formulier-groep";


    const typeLabel =
        document.createElement("label");

    typeLabel.className =
        "formulier-label";

    typeLabel.textContent =
        "Type rekening";


    const typeSelect =
        document.createElement("select");

    typeSelect.className =
        "formulier-select";


    typeSelect.innerHTML = `

        <option value="">
            Kies een type
        </option>

        <option value="Sparen">
            ◈ Sparen
        </option>

        <option value="Beleggen">
            ↗ Beleggen
        </option>

        <option value="Betaalrekening">
            ≡ Betaalrekening
        </option>

        <option value="Overig">
            • Overig
        </option>

    `;


    typeGroep.appendChild(typeLabel);

    typeGroep.appendChild(typeSelect);


    const bedragGroep =
        document.createElement("div");

    bedragGroep.className =
        "formulier-groep";


    const bedragLabel =
        document.createElement("label");

    bedragLabel.className =
        "formulier-label";

    bedragLabel.textContent =
        "Huidig bedrag";


    const bedragInput =
        document.createElement("input");

    bedragInput.className =
        "formulier-input";

    bedragInput.type =
        "text";

    bedragInput.inputMode =
        "decimal";

    bedragInput.placeholder =
        "Bijvoorbeeld 12500,50";

    bedragInput.autocomplete =
        "off";

function formatteerInvoerBedrag(bedrag) {
    return new Intl.NumberFormat("nl-NL", {
        style: "currency",
        currency: "EUR"
    }).format(bedrag);
}

bedragInput.addEventListener("focus", function() {
    bedragInput.value = bedragInput.value
        .replace(/[^\d,.-]/g, "");
});

bedragInput.addEventListener("blur", function() {
    const getal = parseFloat(
        bedragInput.value
            .replace(/\s/g, "")
            .replace(/\./g, "")
            .replace(",", ".")
    );

    if (bedragInput.value.trim() !== "" && !isNaN(getal)) {
        bedragInput.value = formatteerBedrag(rekening.bedrag);
    }
});

    bedragGroep.appendChild(bedragLabel);

    bedragGroep.appendChild(bedragInput);


    const knoppen =
        document.createElement("div");

    knoppen.className =
        "popup-knoppen";

const verwijderenButton =
    document.createElement("button");

verwijderenButton.className =
    "secondary-button";

verwijderenButton.type =
    "button";

verwijderenButton.textContent =
    "Verwijder rekening";

    const annulerenButton =
        document.createElement("button");

    annulerenButton.className =
        "secondary-button";

    annulerenButton.type =
        "button";

    annulerenButton.textContent =
        "Annuleren";


    const opslaanButton =
        document.createElement("button");

    opslaanButton.className =
        "primary-button";

    opslaanButton.type =
        "button";

    opslaanButton.textContent =
        "Opslaan";


    knoppen.appendChild(
        annulerenButton
    );

    knoppen.appendChild(
        opslaanButton
    );


    popup.appendChild(titel);

    popup.appendChild(subtitel);

    popup.appendChild(naamGroep);

    popup.appendChild(typeGroep);

    popup.appendChild(bedragGroep);

    popup.appendChild(knoppen);

    overlay.appendChild(popup);

    document.body.appendChild(overlay);


    setTimeout(function() {

        naamInput.focus();

    }, 100);


    annulerenButton.onclick = function() {

    overlay.remove();

};

verwijderenButton.onclick = function() {
    
    const bevestigen = confirm(
        "Wil je " + rekening.naam + " verwijderen?"
    );

    if (!bevestigen) {
        return;
    }

    saldiFinancieleMaandAfsluiten();

    rekeningen = rekeningen.filter(function(item) {
        return item.id !== rekening.id;
    });

    slaRekeningenOp();
    toonRekeningen();
    berekenTotaal();
    vermogensMomentAutomatischBijwerken();

    overlay.remove();
};

    opslaanButton.onclick = function() {

        const naam =
            naamInput.value.trim();

        const type =
            typeSelect.value;

        const bedragInputWaarde =
            bedragInput.value.trim();


        if (!naam) {

            alert(
                "Vul een naam voor de rekening in."
            );

            naamInput.focus();

            return;

        }


        if (!type) {

            alert(
                "Kies eerst een type rekening."
            );

            typeSelect.focus();

            return;

        }


        if (!bedragInputWaarde) {

            alert(
                "Vul een bedrag in."
            );

            bedragInput.focus();

            return;

        }


        const bedrag =
            parseFloat(
                bedragInputWaarde
                    .replace("€", "")
                    .replace(/\s/g, "")
                    .replace(/\./g, "")
                    .replace(",", ".")
            );


        if (isNaN(bedrag)) {

            alert(
                "Vul een geldig bedrag in."
            );

            bedragInput.focus();

            return;

        }


        saldiFinancieleMaandAfsluiten();

        rekeningen.push({

            id: Date.now(),

            naam: naam,

            type: type,

            bedrag: bedrag

        });


        slaRekeningenOp();

        toonRekeningen();

        berekenTotaal();


        overlay.remove();

        vermogensMomentAutomatischBijwerken();

    };


    bedragInput.addEventListener(
        "keydown",
        function(event) {

            if (event.key === "Enter") {

                opslaanButton.click();

            }

        }
    );

}


/*
 * ==========================================
 * REKENING BEWERKEN
 * ==========================================
 */

function rekeningBewerken(id) {

    const rekening =
        rekeningen.find(function(item) {

            return item.id === id;

        });


    if (!rekening) {
        return;
    }


    const oudBedrag =
        Number(rekening.bedrag);


    const overlay =
        document.createElement("div");

    overlay.className =
        "rekening-popup-overlay";


    const popup =
        document.createElement("div");

    popup.className =
        "rekening-popup";


    const titel =
        document.createElement("div");

    titel.className =
        "rekening-popup-titel";

    titel.textContent =
        "Rekening bewerken";


    const subtitel =
        document.createElement("div");

    subtitel.className =
        "rekening-popup-subtitel";

    subtitel.textContent =
        "Pas de gegevens van je rekening aan.";


    const naamGroep =
        document.createElement("div");

    naamGroep.className =
        "formulier-groep";


    const naamLabel =
        document.createElement("label");

    naamLabel.className =
        "formulier-label";

    naamLabel.textContent =
        "Naam rekening";


    const naamInput =
        document.createElement("input");

    naamInput.className =
        "formulier-input";

    naamInput.type =
        "text";

    naamInput.value =
        rekening.naam;

    naamInput.autocomplete =
        "off";


    naamGroep.appendChild(naamLabel);

    naamGroep.appendChild(naamInput);


    const typeGroep =
        document.createElement("div");

    typeGroep.className =
        "formulier-groep";


    const typeLabel =
        document.createElement("label");

    typeLabel.className =
        "formulier-label";

    typeLabel.textContent =
        "Type rekening";


    const typeSelect =
        document.createElement("select");

    typeSelect.className =
        "formulier-select";


    typeSelect.innerHTML = `

        <option value="Sparen">
            ◈ Sparen
        </option>

        <option value="Beleggen">
            ↗ Beleggen
        </option>

        <option value="Betaalrekening">
            ≡ Betaalrekening
        </option>

        <option value="Overig">
            • Overig
        </option>

    `;


    typeSelect.value =
        rekening.type;


    typeGroep.appendChild(typeLabel);

    typeGroep.appendChild(typeSelect);


    const bedragGroep =
        document.createElement("div");

    bedragGroep.className =
        "formulier-groep";


    const bedragLabel =
        document.createElement("label");

    bedragLabel.className =
        "formulier-label";

    bedragLabel.textContent =
        "Huidig bedrag";


    const bedragInput =
        document.createElement("input");

    bedragInput.className =
        "formulier-input";

    bedragInput.type =
        "text";

    bedragInput.inputMode =
        "decimal";

    bedragInput.value = formatteerBedrag(rekening.bedrag);

    bedragInput.autocomplete =
        "off";


    bedragGroep.appendChild(bedragLabel);

    bedragGroep.appendChild(bedragInput);

// ==========================================
// HISTORISCHE SALDO'S
// ==========================================

if (!Array.isArray(rekening.saldoHistorie)) {
    rekening.saldoHistorie = [];
}

const saldoHistorieGroep = document.createElement("div");
saldoHistorieGroep.className = "formulier-groep";

// Inklapbare kop Saldoverloop
const saldoHistorieKop = document.createElement("button");
saldoHistorieKop.type = "button";
saldoHistorieKop.className = "saldo-historie-kop";

const saldoHistorieKopTekst = document.createElement("span");
saldoHistorieKopTekst.textContent = "Saldoverloop";

const saldoHistoriePijl = document.createElement("span");
saldoHistoriePijl.textContent = "↓";

saldoHistorieKop.appendChild(saldoHistorieKopTekst);
saldoHistorieKop.appendChild(saldoHistoriePijl);

const saldoHistorieSamenvatting = document.createElement("div");
saldoHistorieSamenvatting.className = "saldo-historie-samenvatting";

// Alle invoervelden en standen komen in deze container
const saldoHistorieInhoud = document.createElement("div");
saldoHistorieInhoud.className = "saldo-historie-inhoud";
saldoHistorieInhoud.style.display = "none";

saldoHistorieKop.onclick = function() {
    const geopend = saldoHistorieInhoud.style.display === "none";

    saldoHistorieInhoud.style.display = geopend ? "block" : "none";
    saldoHistoriePijl.textContent = geopend ? "↑" : "↓";
};

const vandaag = new Date();
const vandaagSleutel = vandaag.getFullYear() + "-" +
    String(vandaag.getMonth() + 1).padStart(2, "0") + "-" +
    String(vandaag.getDate()).padStart(2, "0");

// Een exacte datum kiezen voor een historische stand.
const datumKeuzeGroep = document.createElement("div");
datumKeuzeGroep.className = "saldo-maand-keuze";

const datumLabel = document.createElement("label");
datumLabel.className = "formulier-label";
datumLabel.textContent = "Datum van de stand";

const datumInput = document.createElement("input");
datumInput.className = "formulier-input";
datumInput.type = "date";
datumInput.max = vandaagSleutel;

const vorigeMaandDatum = new Date(
    vandaag.getFullYear(), vandaag.getMonth() - 1, 1
);
datumInput.value = vorigeMaandDatum.getFullYear() + "-" +
    String(vorigeMaandDatum.getMonth() + 1).padStart(2, "0") + "-" +
    String(vorigeMaandDatum.getDate()).padStart(2, "0");

datumKeuzeGroep.appendChild(datumInput);

const saldoLabel = document.createElement("label");
saldoLabel.className = "formulier-label";
saldoLabel.textContent = "Saldo";

const historischSaldoInput = document.createElement("input");
historischSaldoInput.className = "formulier-input";
historischSaldoInput.type = "text";
historischSaldoInput.inputMode = "decimal";
historischSaldoInput.placeholder = "Bijvoorbeeld 12.500,00";

const saldoToevoegenButton = document.createElement("button");
saldoToevoegenButton.className = "secondary-button";
saldoToevoegenButton.type = "button";
saldoToevoegenButton.textContent = "Stand toevoegen";

const saldoHistorieLijst = document.createElement("div");
saldoHistorieLijst.className = "rekening-saldohistorie-lijst";

function datumVanStand(moment) {
    if (moment.datum) return moment.datum;
    return null;
}

function toonSaldoHistorieLijst() {
    saldoHistorieLijst.innerHTML = "";

    const standen = rekening.saldoHistorie.slice().sort(function(a, b) {
        const datumA = datumVanStand(a) || (a.maand + "-01");
        const datumB = datumVanStand(b) || (b.maand + "-01");
        return datumB.localeCompare(datumA);
    });

    if (standen.length > 0) {
        const laatsteStand = standen[0];
        const datumLabelTekst = laatsteStand.datum
            ? new Date(laatsteStand.datum + "T12:00:00").toLocaleDateString("nl-NL", {
                day: "numeric", month: "long", year: "numeric"
            })
            : new Date(laatsteStand.maand + "-01T12:00:00").toLocaleDateString("nl-NL", {
                month: "long", year: "numeric"
            }) + " (datum niet ingesteld)";

        saldoHistorieSamenvatting.textContent =
            "Laatste stand: " + datumLabelTekst + " · " +
            formatteerBedrag(laatsteStand.bedrag) + " · " + standen.length +
            (standen.length === 1 ? " stand" : " standen");
    } else {
        saldoHistorieSamenvatting.textContent = "Nog geen historische standen";
    }

    if (standen.length === 0) {
        const leeg = document.createElement("div");
        leeg.textContent = "Nog geen historische standen ingevoerd.";
        saldoHistorieLijst.appendChild(leeg);
        return;
    }

    const oudereStanden = [];

    standen.forEach(function(moment, index) {
        const regel = document.createElement("div");
        regel.className = "rekening-saldohistorie-regel";

        const omschrijving = document.createElement("div");
        omschrijving.className = "saldo-historie-info";

        const maandTekst = document.createElement("div");
        maandTekst.className = "saldo-historie-maand";
        maandTekst.textContent = moment.datum
            ? new Date(moment.datum + "T12:00:00").toLocaleDateString("nl-NL", {
                day: "numeric", month: "long", year: "numeric"
            })
            : new Date(moment.maand + "-01T12:00:00").toLocaleDateString("nl-NL", {
                month: "long", year: "numeric"
            }) + " · datum instellen";

        const bedragTekst = document.createElement("div");
        bedragTekst.className = "saldo-historie-bedrag";
        bedragTekst.textContent = formatteerBedrag(moment.bedrag);

        omschrijving.appendChild(maandTekst);
        omschrijving.appendChild(bedragTekst);

        const acties = document.createElement("div");
        acties.style.display = "flex";
        acties.style.gap = "6px";

        const bewerken = document.createElement("button");
        bewerken.type = "button";
        bewerken.className = "secondary-button";
        bewerken.textContent = "Bewerk";

        bewerken.onclick = function() {
            const bewerkRegel = document.createElement("div");
            bewerkRegel.style.display = "flex";
            bewerkRegel.style.flexDirection = "column";
            bewerkRegel.style.gap = "6px";
            bewerkRegel.style.width = "100%";

            const bewerkDatum = document.createElement("input");
            bewerkDatum.type = "date";
            bewerkDatum.className = "formulier-input";
            bewerkDatum.max = vandaagSleutel;
            bewerkDatum.value = moment.datum || "";

            const bewerkBedrag = document.createElement("input");
            bewerkBedrag.type = "text";
            bewerkBedrag.inputMode = "decimal";
            bewerkBedrag.className = "formulier-input";
            bewerkBedrag.value = String(moment.bedrag).replace(".", ",");

            const opslaan = document.createElement("button");
            opslaan.type = "button";
            opslaan.className = "secondary-button";
            opslaan.textContent = "Opslaan";

            const annuleren = document.createElement("button");
            annuleren.type = "button";
            annuleren.className = "secondary-button";
            annuleren.textContent = "Annuleren";

            opslaan.onclick = function() {
                const bedragTekst = bewerkBedrag.value.trim()
                    .replace("€", "").replace(/\s/g, "")
                    .replace(/\./g, "").replace(",", ".");
                const bedrag = parseFloat(bedragTekst);

                if (!bewerkDatum.value || bewerkDatum.value > vandaagSleutel) {
                    alert("Kies een geldige datum, vandaag of eerder.");
                    bewerkDatum.focus();
                    return;
                }
                if (!bedragTekst || !Number.isFinite(bedrag)) {
                    alert("Vul een geldig saldo in.");
                    bewerkBedrag.focus();
                    return;
                }

                const nieuweMaand = bewerkDatum.value.slice(0, 7);
                const dubbeleStand = rekening.saldoHistorie.find(function(item) {
                    return item !== moment && item.datum === bewerkDatum.value;
                });
                if (dubbeleStand) {
                    alert("Er bestaat al een stand op deze datum.");
                    return;
                }

                moment.datum = bewerkDatum.value;
                moment.maand = nieuweMaand;
                moment.bedrag = bedrag;
                slaRekeningenOp();
                toonSaldoHistorieLijst();
                toonRekeningen();
            };

            annuleren.onclick = toonSaldoHistorieLijst;
            bewerkRegel.appendChild(bewerkDatum);
            bewerkRegel.appendChild(bewerkBedrag);
            bewerkRegel.appendChild(opslaan);
            bewerkRegel.appendChild(annuleren);
            regel.innerHTML = "";
            regel.appendChild(bewerkRegel);
        };

        const verwijderen = document.createElement("button");
        verwijderen.type = "button";
        verwijderen.className = "secondary-button";
        verwijderen.textContent = "Verwijder";
        verwijderen.onclick = function() {
            rekening.saldoHistorie = rekening.saldoHistorie.filter(function(item) {
                return item !== moment;
            });
            slaRekeningenOp();
            toonSaldoHistorieLijst();
            toonRekeningen();
        };

        acties.appendChild(bewerken);
        acties.appendChild(verwijderen);
        regel.appendChild(omschrijving);
        regel.appendChild(acties);

        if (index > 0) {
            regel.style.display = "none";
            oudereStanden.push(regel);
        }
        saldoHistorieLijst.appendChild(regel);
    });

    if (oudereStanden.length > 0) {
        const knop = document.createElement("button");
        knop.type = "button";
        knop.className = "historie-meer-knop";
        knop.textContent = "Toon oudere standen ↓";
        let geopend = false;
        knop.onclick = function() {
            geopend = !geopend;
            oudereStanden.forEach(function(item) {
                item.style.display = geopend ? "flex" : "none";
            });
            knop.textContent = geopend ? "Verberg oudere standen ↑" : "Toon oudere standen ↓";
        };
        saldoHistorieLijst.appendChild(knop);
    }
}

saldoToevoegenButton.onclick = function() {
    const datum = datumInput.value;
    const bedragTekst = historischSaldoInput.value.trim()
        .replace("€", "").replace(/\s/g, "")
        .replace(/\./g, "").replace(",", ".");
    const bedrag = parseFloat(bedragTekst);

    if (!datum || datum >= vandaagSleutel) {
        alert("Kies een datum die vóór vandaag ligt.");
        datumInput.focus();
        return;
    }
    if (!bedragTekst || !Number.isFinite(bedrag)) {
        alert("Vul een geldig saldo in.");
        historischSaldoInput.focus();
        return;
    }

    const bestaandeStand = rekening.saldoHistorie.find(function(moment) {
        return moment.datum === datum;
    });
    if (bestaandeStand) {
        bestaandeStand.bedrag = bedrag;
    } else {
        rekening.saldoHistorie.push({
            maand: datum.slice(0, 7),
            datum: datum,
            bedrag: bedrag
        });
    }

    slaRekeningenOp();
    toonSaldoHistorieLijst();
    toonRekeningen();
    historischSaldoInput.value = "";
};


saldoHistorieInhoud.appendChild(datumLabel);
saldoHistorieInhoud.appendChild(datumKeuzeGroep);
saldoHistorieInhoud.appendChild(saldoLabel);
saldoHistorieInhoud.appendChild(historischSaldoInput);
saldoHistorieInhoud.appendChild(saldoToevoegenButton);
saldoHistorieInhoud.appendChild(saldoHistorieLijst);

saldoHistorieGroep.appendChild(saldoHistorieKop);
saldoHistorieGroep.appendChild(saldoHistorieSamenvatting);
saldoHistorieGroep.appendChild(saldoHistorieInhoud);

toonSaldoHistorieLijst();


    const knoppen =
        document.createElement("div");

    knoppen.className =
        "popup-knoppen";

const verwijderenButton =
    document.createElement("button");

verwijderenButton.className =
    "danger-button";

verwijderenButton.type =
    "button";

verwijderenButton.textContent =
    "Verwijder rekening";

    const annulerenButton =
        document.createElement("button");

    annulerenButton.className =
        "secondary-button";

    annulerenButton.type =
        "button";

    annulerenButton.textContent =
        "Annuleren";


    const opslaanButton =
        document.createElement("button");

    opslaanButton.className =
        "primary-button";

    opslaanButton.type =
        "button";

    opslaanButton.textContent =
        "Opslaan";


    knoppen.appendChild(
        annulerenButton
    );

    knoppen.appendChild(
        opslaanButton
    );


    popup.appendChild(titel);

    popup.appendChild(subtitel);

    popup.appendChild(naamGroep);

    popup.appendChild(typeGroep);

    popup.appendChild(bedragGroep);

popup.appendChild(saldoHistorieGroep);

popup.appendChild(knoppen);
    
    popup.appendChild(verwijderenButton);

    overlay.appendChild(popup);

    document.body.appendChild(overlay);


    setTimeout(function() {

        naamInput.focus();

        naamInput.select();

    }, 100);


    annulerenButton.onclick =
        function() {

            overlay.remove();

        };


verwijderenButton.onclick = function() {

    const bevestigen = confirm(
        "Wil je " + rekening.naam + " verwijderen?"
    );

    if (!bevestigen) {
        return;
    }

    saldiFinancieleMaandAfsluiten();

    rekeningen = rekeningen.filter(function(item) {
        return item.id !== rekening.id;
    });

    slaRekeningenOp();

    toonRekeningen();

    berekenTotaal();

    vermogensMomentAutomatischBijwerken();

    overlay.remove();

};


    opslaanButton.onclick =
        function() {

            const nieuweNaam =
                naamInput.value.trim();

            const nieuwType =
                typeSelect.value;

            const nieuwBedragInput =
                bedragInput.value.trim();


            if (!nieuweNaam) {

                alert(
                    "Vul een naam voor de rekening in."
                );

                naamInput.focus();

                return;

            }


            if (!nieuwType) {

                alert(
                    "Kies eerst een type rekening."
                );

                typeSelect.focus();

                return;

            }


            if (!nieuwBedragInput) {

                alert(
                    "Vul een bedrag in."
                );

                bedragInput.focus();

                return;

            }


            const nieuwBedrag =
                parseFloat(
                    nieuwBedragInput
                        .replace("€", "")
                        .replace(/\s/g, "")
                        .replace(/\./g, "")
                        .replace(",", ".")
                );


            if (isNaN(nieuwBedrag)) {

                alert(
                    "Vul een geldig bedrag in."
                );

                bedragInput.focus();

                return;

            }


            if (nieuwBedrag !== oudBedrag) {
                saldiFinancieleMaandAfsluiten();
            }

            rekening.naam =
                nieuweNaam;

            rekening.type =
                nieuwType;

            rekening.bedrag =
                nieuwBedrag;


            slaRekeningenOp();

            toonRekeningen();

            berekenTotaal();

            overlay.remove();


            if (nieuwBedrag !== oudBedrag) {
    vermogensMomentAutomatischBijwerken();
}

        };


    bedragInput.addEventListener(
        "keydown",
        function(event) {

            if (event.key === "Enter") {

                opslaanButton.click();

            }

        }
    );

}


/*
 * ==========================================
 * REKENING VERWIJDEREN
 * ==========================================
 */

function rekeningVerwijderen(id) {

    const rekening =
        rekeningen.find(function(item) {

            return item.id === id;

        });


    if (!rekening) {
        return;
    }


    const bevestigen = confirm(
        "Wil je " +
        rekening.naam +
        " verwijderen?"
    );


    if (!bevestigen) {
        return;
    }


   rekeningen = rekeningen.filter(function(item) {
    return item.id !== id;
});

slaRekeningenOp();
toonRekeningen();
berekenTotaal();

vermogensMomentAutomatischBijwerken();

}


/*
 * ==========================================
 * AUTOMATISCH VERMOGENSMOMENT BIJWERKEN
 * ==========================================
 */


function datumAlsSleutel(datum) {
    return datum.getFullYear() + "-" +
        String(datum.getMonth() + 1).padStart(2, "0") + "-" +
        String(datum.getDate()).padStart(2, "0");
}

function berekenFinancielePeriode(datum) {
    const start = new Date(datum.getFullYear(), datum.getMonth(), startFinancieleMaand);
    if (datum.getDate() < startFinancieleMaand) start.setMonth(start.getMonth() - 1);
    return { start: start, sleutel: datumAlsSleutel(start) };
}

/*
 * Sluit de vorige financiële maand af vóór een saldo wordt gewijzigd.
 * Als er al een automatische opname in de huidige periode staat, is de
 * oude stand niet meer betrouwbaar te reconstrueren en maken we geen
 * onjuiste afsluitingssnapshot.
 */
function saldiFinancieleMaandAfsluiten() {
    if (rekeningen.length === 0) return;

    const vandaag = new Date();
    const huidigePeriode = berekenFinancielePeriode(vandaag);
    const startHuidigeSleutel = huidigePeriode.sleutel;

    const huidigePeriodeIsAlBijgewerkt = rekeningen.some(function(rekening) {
        return Array.isArray(rekening.saldoHistorie) &&
            rekening.saldoHistorie.some(function(moment) {
                return moment.automatisch === true &&
                    moment.datum &&
                    moment.datum >= startHuidigeSleutel;
            });
    });
    if (huidigePeriodeIsAlBijgewerkt) return;

    const vorigePeriodeStart = new Date(
        huidigePeriode.start.getFullYear(),
        huidigePeriode.start.getMonth() - 1,
        startFinancieleMaand
    );
    const afsluitDatum = new Date(huidigePeriode.start);
    afsluitDatum.setDate(afsluitDatum.getDate() - 1);

    const periodeSleutel = datumAlsSleutel(vorigePeriodeStart);
    const afsluitDatumSleutel = datumAlsSleutel(afsluitDatum);

    rekeningen.forEach(function(rekening) {
        if (!Array.isArray(rekening.saldoHistorie)) rekening.saldoHistorie = [];

        const bestaatAl = rekening.saldoHistorie.some(function(moment) {
            return moment.periodeSleutel === periodeSleutel ||
                moment.datum === afsluitDatumSleutel;
        });
        if (bestaatAl) return;

        rekening.saldoHistorie.push({
            maand: periodeSleutel.slice(0, 7),
            periodeSleutel: periodeSleutel,
            datum: afsluitDatumSleutel,
            bedrag: Number(rekening.bedrag) || 0,
            automatisch: true,
            afgesloten: true
        });
    });

    slaRekeningenOp();
}


function vermogensMomentAutomatischBijwerken() {

    let totaal = 0;
    rekeningen.forEach(function(rekening) {
        totaal += Number(rekening.bedrag) || 0;
    });

    const vandaag = new Date();
    const vandaagSleutel = datumAlsSleutel(vandaag);
    const huidigePeriode = berekenFinancielePeriode(vandaag);
    const periodeSleutel = huidigePeriode.sleutel;
    const maandSleutel = periodeSleutel.slice(0, 7);

    // Eén actuele automatische opname per financiële maand.
    // Afgesloten snapshots blijven altijd behouden.
    rekeningen.forEach(function(rekening) {
        if (!Array.isArray(rekening.saldoHistorie)) rekening.saldoHistorie = [];

        const bestaandSaldo = rekening.saldoHistorie.find(function(moment) {
            if (moment.afgesloten === true) return false;
            if (moment.periodeSleutel === periodeSleutel) return true;

            // Compatibiliteit met automatische opnames uit oudere versies.
            return moment.automatisch === true &&
                moment.datum &&
                moment.datum >= periodeSleutel &&
                moment.datum <= vandaagSleutel;
        });

        if (bestaandSaldo) {
            bestaandSaldo.bedrag = Number(rekening.bedrag) || 0;
            bestaandSaldo.datum = vandaagSleutel;
            bestaandSaldo.maand = maandSleutel;
            bestaandSaldo.periodeSleutel = periodeSleutel;
            bestaandSaldo.automatisch = true;
            bestaandSaldo.afgesloten = false;
        } else {
            rekening.saldoHistorie.push({
                maand: maandSleutel,
                periodeSleutel: periodeSleutel,
                datum: vandaagSleutel,
                bedrag: Number(rekening.bedrag) || 0,
                automatisch: true,
                afgesloten: false
            });
        }
    });

    // Bestaande totale vermogenshistorie behouden.
    const bestaandMoment = historie.find(function(moment) {
        const datumMoment = new Date(moment.datum);
        return (
            datumMoment.getFullYear() === vandaag.getFullYear() &&
            datumMoment.getMonth() === vandaag.getMonth() &&
            datumMoment.getDate() === vandaag.getDate()
        );
    });

    if (bestaandMoment) {
        bestaandMoment.bedrag = totaal;
    } else {
        historie.push({ datum: vandaag.toISOString(), bedrag: totaal });
    }

    slaRekeningenOp();
    slaHistorieOp();
    toonHistorie();
    tekenGrafiek();
}

function vraagVermogensMomentOpslaan() {

    return;

}


/*
 * ==========================================
 * HISTORIE TONEN
 * ==========================================
 */

function toonHistorie() {

    const container =
        document.getElementById("historie");

    container.innerHTML = "";


    if (historie.length === 0) {

        container.innerHTML =
            '<div class="leeg">Nog geen vermogensmomenten opgeslagen.</div>';

        return;

    }


    /*
     * ==========================================
     * HISTORIE SORTEREN
     * Nieuwste bovenaan
     * ==========================================
     */

    const gesorteerdeHistorie =
        historie
            .map(function(moment, index) {

                return {
                    moment: moment,
                    origineleIndex: index
                };

            })
            .sort(function(a, b) {

                return new Date(b.moment.datum)
                    - new Date(a.moment.datum);

            });


    /*
     * ==========================================
     * HISTORIE-ITEMS TONEN
     * ==========================================
     */

    gesorteerdeHistorie.forEach(
        function(item, weergaveIndex) {

            const moment =
                item.moment;


            const origineleIndex =
                item.origineleIndex;


            const div =
                document.createElement("div");

            div.className =
                "historie-item";


            /*
             * Vanaf het 4e moment zijn de
             * historische momenten ouder.
             */

            if (weergaveIndex >= 3) {

                div.classList.add(
                    "historie-ouder"
                );

            }


            const datum =
                document.createElement("div");

            datum.className =
                "historie-datum";

            datum.textContent =
                formatteerDatum(
                    moment.datum
                );


            const bedrag =
                document.createElement("div");

            bedrag.textContent =
                formatteerBedrag(
                    moment.bedrag
                );


       const verwijderButton =
    document.createElement("button");

verwijderButton.type =
    "button";

verwijderButton.className =
    "rekening-svg-button rekening-svg-button-verwijderen";

verwijderButton.style.cssText = "";

verwijderButton.innerHTML = `
    <svg
        viewBox="0 0 24 24"
        style="width:18px;height:18px;display:block;fill:currentColor;stroke:none;pointer-events:none;"
        aria-hidden="true"
    >
        <path
            d="M7 8h10l-.7 11.2a1 1 0 0 1-1 .8H8.7a1 1 0 0 1-1-.8L7 8Zm2-4h6l1 2H8l1-2Zm-3 2h12v2H6V6Z"
        />
    </svg>
`;

verwijderButton.title =
    "Dit vermogensmoment verwijderen";

verwijderButton.setAttribute(
    "aria-label",
    "Vermogensmoment van " +
    formatteerDatum(moment.datum) +
    " verwijderen"
);

            /*
             * Belangrijk:
             * gebruik de originele index uit
             * de historie-array.
             */

            verwijderButton.onclick =
                function() {

                    historischMomentVerwijderen(
                        origineleIndex
                    );

                };


            div.appendChild(
                datum
            );

            div.appendChild(
                bedrag
            );

            div.appendChild(
                verwijderButton
            );


            container.appendChild(
                div
            );

        }
    );


    /*
     * ==========================================
     * OUDERE MOMENTEN INKLAPPEN
     * ==========================================
     */

    if (
        gesorteerdeHistorie.length > 3
    ) {

        const oudereMomenten =
            Array.from(
                container.querySelectorAll(
                    ".historie-ouder"
                )
            );


        /*
         * Oudere momenten standaard verbergen.
         */

        oudereMomenten.forEach(
            function(item) {

                item.style.display =
                    "none";

            }
        );


        /*
         * Knop maken.
         */

        const knop =
            document.createElement("button");

        knop.type =
            "button";

        knop.className =
            "historie-meer-knop";

        knop.textContent =
            "Toon oudere momenten ↓";


        let geopend = false;


        /*
         * Openen / sluiten.
         */

        knop.onclick =
            function() {

                geopend =
                    !geopend;


                oudereMomenten.forEach(
                    function(item) {

                        item.style.display =
                            geopend
                                ? "flex"
                                : "none";

                    }
                );


                knop.textContent =
                    geopend
                        ? "Verberg oudere momenten ↑"
                        : "Toon oudere momenten ↓";

            };


        container.appendChild(
            knop
        );

    }

}


/*
 * ==========================================
 * HISTORISCH VERMOGENSMOMENT TOEVOEGEN
 * ==========================================
 */

function historischMomentToevoegen() {

    const overlay =
        document.createElement("div");

    overlay.className =
        "rekening-popup-overlay";


    const popup =
        document.createElement("div");

    popup.className =
        "rekening-popup";


    const titel =
        document.createElement("div");

    titel.className =
        "rekening-popup-titel";

    titel.textContent =
        "Historisch vermogensmoment";


    const subtitel =
        document.createElement("div");

    subtitel.className =
        "rekening-popup-subtitel";

    subtitel.textContent =
        "Leg je vermogen op een eerdere datum vast.";


    const datumGroep =
        document.createElement("div");

    datumGroep.className =
        "formulier-groep";


    const datumLabel =
        document.createElement("label");

    datumLabel.className =
        "formulier-label";

    datumLabel.textContent =
        "Datum";


    const datumInput =
        document.createElement("input");

    datumInput.className =
        "formulier-input";

    datumInput.type =
        "date";

    datumInput.max =
        new Date().toISOString().split("T")[0];


    datumGroep.appendChild(
        datumLabel
    );

    datumGroep.appendChild(
        datumInput
    );


    const bedragGroep =
        document.createElement("div");

    bedragGroep.className =
        "formulier-groep";


    const bedragLabel =
        document.createElement("label");

    bedragLabel.className =
        "formulier-label";

    bedragLabel.textContent =
        "Totaal vermogen";


    const bedragInput =
        document.createElement("input");

    bedragInput.className =
        "formulier-input";

    bedragInput.type =
        "text";

    bedragInput.inputMode =
        "decimal";

    bedragInput.placeholder =
        "Bijvoorbeeld 12500,50";

    bedragInput.autocomplete =
        "off";


    bedragGroep.appendChild(
        bedragLabel
    );

    bedragGroep.appendChild(
        bedragInput
    );

    const knoppen =
        document.createElement("div");

    knoppen.className =
        "popup-knoppen";

const verwijderenButton =
    document.createElement("button");

verwijderenButton.className =
    "danger-button";

verwijderenButton.type =
    "button";

verwijderenButton.textContent =
    "Verwijder rekening";

    const annulerenButton =
        document.createElement("button");

    annulerenButton.className =
        "secondary-button";

    annulerenButton.type =
        "button";

    annulerenButton.textContent =
        "Annuleren";


    const opslaanButton =
        document.createElement("button");

    opslaanButton.className =
        "primary-button";

    opslaanButton.type =
        "button";

    opslaanButton.textContent =
        "Opslaan";


    knoppen.appendChild(
        annulerenButton
    );

    knoppen.appendChild(
        opslaanButton
    );


    popup.appendChild(titel);

    popup.appendChild(subtitel);

    popup.appendChild(datumGroep);

    popup.appendChild(bedragGroep);

    popup.appendChild(knoppen);

    overlay.appendChild(popup);

    document.body.appendChild(overlay);


    setTimeout(function() {

        datumInput.focus();

    }, 100);


    annulerenButton.onclick =
        function() {

            overlay.remove();

        };


    opslaanButton.onclick =
        function() {

            const datumWaarde =
                datumInput.value;

            const bedragInputWaarde =
                bedragInput.value.trim();


            if (!datumWaarde) {

                alert(
                    "Kies een datum."
                );

                datumInput.focus();

                return;

            }


            if (!bedragInputWaarde) {

                alert(
                    "Vul het totale vermogen in."
                );

                bedragInput.focus();

                return;

            }


            const bedrag =
                parseFloat(
                    bedragInputWaarde
                        .replace("€", "")
                        .replace(/\s/g, "")
                        .replace(/\./g, "")
                        .replace(",", ".")
                );


            if (isNaN(bedrag)) {

                alert(
                    "Vul een geldig bedrag in."
                );

                bedragInput.focus();

                return;

            }


            const datum =
                new Date(
                    datumWaarde +
                    "T12:00:00"
                );


            const vandaag =
                new Date();

            vandaag.setHours(
                23,
                59,
                59,
                999
            );


            if (datum > vandaag) {

                alert(
                    "Oeps, deze datum ligt in de toekomst!"
                );

                datumInput.focus();

                return;

            }


            historie.push({

                datum:
                    datum.toISOString(),

                bedrag:
                    bedrag

            });


            historie.sort(
                function(a, b) {

                    return (
                        new Date(a.datum) -
                        new Date(b.datum)
                    );

                }
            );


            slaHistorieOp();

            toonHistorie();

            tekenGrafiek();

            overlay.remove();

        };


    bedragInput.addEventListener(
        "keydown",
        function(event) {

            if (event.key === "Enter") {

                opslaanButton.click();

            }

        }
    );

}


/*
 * ==========================================
 * ÉÉN HISTORISCH VERMOGENSMOMENT VERWIJDEREN
 * ==========================================
 */

function historischMomentVerwijderen(index) {

    const moment =
        historie[index];


    if (!moment) {
        return;
    }


    const bevestigen =
        confirm(
            "Wil je het vermogensmoment van " +
            formatteerDatum(moment.datum) +
            " (" +
            formatteerBedrag(moment.bedrag) +
            ") verwijderen?"
        );


    if (!bevestigen) {
        return;
    }


    historie.splice(
        index,
        1
    );


    slaHistorieOp();

    toonHistorie();

    tekenGrafiek();

}


/*
 * ==========================================
 * HISTORIE WISSEN
 * ==========================================
 */

function historieWissen() {

    if (historie.length === 0) {
        return;
    }


    const bevestigen =
        confirm(
            "Weet je zeker dat je alle historie wilt wissen?"
        );


    if (!bevestigen) {
        return;
    }


    historie = [];


    slaHistorieOp();

    toonHistorie();

    tekenGrafiek();

    updateGroeiInfo([]);

}


/*
 * ==========================================
 * PERIODE INSTELLEN
 * ==========================================
 */

function zetPeriode(periode) {

    huidigePeriode =
        periode;


    document
        .getElementById("btn-3m")
        .classList.remove("active");


    document
        .getElementById("btn-1j")
        .classList.remove("active");


    document
        .getElementById("btn-alles")
        .classList.remove("active");


    if (periode === "3m") {

        document
            .getElementById("btn-3m")
            .classList.add("active");

    }


    if (periode === "1j") {

        document
            .getElementById("btn-1j")
            .classList.add("active");

    }


    if (periode === "alles") {

        document
            .getElementById("btn-alles")
            .classList.add("active");

    }


    tekenGrafiek();

}


/*
 * ==========================================
 * GROEI INFORMATIE
 * ==========================================
 */

function updateGroeiInfo(gegevens) {

    const element =
        document.getElementById(
            "groeiInfo"
        );


    if (
        !gegevens ||
        gegevens.length < 2
    ) {

        element.textContent =
            "Nog onvoldoende gegevens voor groei.";

        return;

    }


    const eerste =
        Number(
            gegevens[0].bedrag
        );


    const laatste =
        Number(
            gegevens[
                gegevens.length - 1
            ].bedrag
        );


    const verschil =
        laatste - eerste;


    const percentage =
        eerste !== 0
            ? (verschil / eerste) * 100
            : 0;


    const teken =
        verschil >= 0
            ? "+"
            : "";


    element.textContent =
        "Groei: " +
        teken +
        formatteerBedrag(verschil) +
        " (" +
        teken +
        percentage.toFixed(1) +
        "%)";

}


/*
 * ==========================================
 * GRAFIEK TOOLTIP
 * ==========================================
 */

function verbergGrafiekTooltip() {

    const tooltip =
        document.getElementById(
            "grafiekTooltip"
        );


    if (!tooltip) {
        return;
    }


    tooltip.classList.remove(
        "visible"
    );

    tooltip.classList.remove(
        "onder"
    );

    tooltip.setAttribute(
        "aria-hidden",
        "true"
    );

}


function toonGrafiekTooltip(punt) {

    const tooltip =
        document.getElementById(
            "grafiekTooltip"
        );


    const wrapper =
        document.getElementById(
            "grafiekWrapper"
        );


    if (
        !tooltip ||
        !wrapper ||
        !punt
    ) {

        return;

    }


    const vorigePunt =
        punt.index > 0
            ? grafiekPunten[
                punt.index - 1
            ]
            : null;


    let verschil =
        null;


    if (vorigePunt) {

        verschil =
            Number(punt.item.bedrag) -
            Number(
                vorigePunt.item.bedrag
            );

    }


    const teken =
        verschil !== null &&
        verschil >= 0
            ? "+"
            : "";


    tooltip.innerHTML = `

        <div class="grafiek-tooltip-datum">
            ${formatteerDatum(punt.item.datum)}
        </div>

        <div class="grafiek-tooltip-bedrag">
            ${formatteerBedrag(punt.item.bedrag)}
        </div>

        ${
            verschil !== null
                ? `
                    <div class="grafiek-tooltip-verschil">
                        ${teken}${formatteerBedrag(verschil)}
                        t.o.v. vorig meetpunt
                    </div>
                  `
                : ""
        }

    `;


    /*
     * Tooltip niet buiten de grafiek laten vallen.
     */

    const tooltipBreedte =
        tooltip.offsetWidth || 180;


    const helft =
        tooltipBreedte / 2;


    const breedte =
        wrapper.clientWidth;


    let tooltipX =
        punt.x;


    tooltipX =
        Math.max(
            helft + 4,
            Math.min(
                breedte - helft - 4,
                tooltipX
            )
        );


    tooltip.style.left =
        tooltipX + "px";


    tooltip.style.top =
        punt.y + "px";


    tooltip.classList.remove(
        "onder"
    );


    if (punt.y < 80) {

        tooltip.classList.add(
            "onder"
        );

    }


    tooltip.classList.add(
        "visible"
    );


    tooltip.setAttribute(
        "aria-hidden",
        "false"
    );

}


/*
 * ==========================================
 * DICHTSTBIJZIJNDE GRAFIEKPUNT VINDEN
 * ==========================================
 */

function vindDichtstbijzijndePunt(event) {

    const canvas =
        document.getElementById(
            "vermogenGrafiek"
        );


    if (
        !canvas ||
        grafiekPunten.length === 0
    ) {

        return null;

    }


    const rect =
        canvas.getBoundingClientRect();


    const x =
        event.clientX -
        rect.left;


    const y =
        event.clientY -
        rect.top;


    let bestePunt =
        null;


    let besteAfstand =
        Infinity;


    grafiekPunten.forEach(
        function(punt) {

            const dx =
                punt.x - x;


            const dy =
                punt.y - y;


            const afstand =
                Math.sqrt(
                    dx * dx +
                    dy * dy
                );


            if (
                afstand <
                besteAfstand
            ) {

                besteAfstand =
                    afstand;

                bestePunt =
                    punt;

            }

        }
    );


    /*
     * Alleen reageren als je redelijk
     * dicht bij een meetpunt zit.
     */

    if (
        besteAfstand <= 45
    ) {

        return bestePunt;

    }


    return null;

}


/*
 * ==========================================
 * TIJDAS LABELS
 * ==========================================
 */


function maakTijdAsLabels(
    ctx,
    minDatum,
    maxDatum,
    xStart,
    xEinde,
    y
) {
    const verschilMs = maxDatum - minDatum;

    if (verschilMs <= 0) {
        return;
    }

    const dagen = verschilMs / (1000 * 60 * 60 * 24);
    const aantalLabels = 4;
    const datums = [];

    for (let i = 0; i < aantalLabels; i++) {
        const verhouding = i / (aantalLabels - 1);

        datums.push(
            new Date(
                minDatum.getTime() + verschilMs * verhouding
            )
        );
    }

    ctx.save();

    ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue("--color-text-secondary")
        .trim();

    ctx.strokeStyle = getComputedStyle(document.documentElement)
        .getPropertyValue("--color-border")
        .trim();

    ctx.lineWidth = 1;
    ctx.font =
        "11px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.textBaseline = "top";

    datums.forEach(function(datum, index) {
        const verhouding = index / (datums.length - 1);
        const x = xStart + verhouding * (xEinde - xStart);

        ctx.beginPath();
        ctx.moveTo(x, y - 5);
        ctx.lineTo(x, y + 1);
        ctx.stroke();

        const label = dagen > 365
            ? datum.toLocaleDateString("nl-NL", {
                day: "numeric",
                month: "short",
                year: "2-digit"
            })
            : datum.toLocaleDateString("nl-NL", {
                day: "numeric",
                month: "short"
            });

        ctx.textAlign = index === datums.length - 1
            ? "right"
            : index === 0
                ? "left"
                : "center";

        ctx.fillText(label, x, y + 5);
    });

    ctx.restore();
}


/*
 * ==========================================
 * GRAFIEK TEKENEN
 * ==========================================
 */

function tekenGrafiek() {

    const canvas =
        document.getElementById(
            "vermogenGrafiek"
        );


    if (!canvas) {
        return;
    }


    const wrapper =
        document.getElementById(
            "grafiekWrapper"
        );


    const ctx =
        canvas.getContext("2d");


    const breedte =
        canvas.clientWidth;


    const hoogte =
    canvas.clientHeight;


    if (
        breedte <= 0
    ) {

        return;

    }


    const dpr =
        window.devicePixelRatio || 1;


    canvas.width =
        breedte * dpr;


    canvas.height =
        hoogte * dpr;


    ctx.scale(
        dpr,
        dpr
    );


    ctx.clearRect(
        0,
        0,
        breedte,
        hoogte
    );


    grafiekPunten = [];


    verbergGrafiekTooltip();


    let gegevens =
        [...historie];


    /*
     * Altijd chronologisch sorteren.
     */

    gegevens.sort(
        function(a, b) {

            return (
                new Date(a.datum) -
                new Date(b.datum)
            );

        }
    );


    /*
     * Periode filteren.
     */

    if (
        huidigePeriode === "3m"
    ) {

        const grens =
            new Date();


        grens.setMonth(
            grens.getMonth() - 3
        );


        gegevens =
            gegevens.filter(
                function(item) {

                    return (
                        new Date(item.datum) >=
                        grens
                    );

                }
            );

    }


    if (
        huidigePeriode === "1j"
    ) {

        const grens =
            new Date();


        grens.setFullYear(
            grens.getFullYear() - 1
        );


        gegevens =
            gegevens.filter(
                function(item) {

                    return (
                        new Date(item.datum) >=
                        grens
                    );

                }
            );

    }


/*
 * Financiële maanden opbouwen.
 * Een financiële maand loopt vanaf de ingestelde startdag
 * tot en met de dag vóór de startdag van de volgende maand.
 * De oorspronkelijke historie blijft ongewijzigd.
 */

const laatsteMomentPerFinancieleMaand = new Map();

const volledigeHistorie = [...historie].sort(function(a, b) {
    return new Date(a.datum) - new Date(b.datum);
});

// Koppel ieder historisch moment aan de financiële maand waarin
// het valt. Het laatste moment binnen die periode is leidend.
volledigeHistorie.forEach(function(item) {
    const datum = new Date(item.datum);

    let periodeStart;
    if (datum.getDate() < startFinancieleMaand) {
        periodeStart = new Date(
            datum.getFullYear(),
            datum.getMonth() - 1,
            startFinancieleMaand,
            12
        );
    } else {
        periodeStart = new Date(
            datum.getFullYear(),
            datum.getMonth(),
            startFinancieleMaand,
            12
        );
    }

    const sleutel =
        periodeStart.getFullYear() + "-" +
        String(periodeStart.getMonth() + 1).padStart(2, "0");

    laatsteMomentPerFinancieleMaand.set(sleutel, {
        datum: periodeStart.toISOString(),
        bedrag: Number(item.bedrag) || 0
    });
});

const maandPunten = [];

if (laatsteMomentPerFinancieleMaand.size > 0) {
    const sleutels = [...laatsteMomentPerFinancieleMaand.keys()].sort();
    const eersteSleutel = sleutels[0].split("-").map(Number);

    const vandaag = new Date();
    let huidigePeriodeStart;

    if (vandaag.getDate() < startFinancieleMaand) {
        huidigePeriodeStart = new Date(
            vandaag.getFullYear(),
            vandaag.getMonth() - 1,
            startFinancieleMaand,
            12
        );
    } else {
        huidigePeriodeStart = new Date(
            vandaag.getFullYear(),
            vandaag.getMonth(),
            startFinancieleMaand,
            12
        );
    }

    let periodeStart = new Date(
        eersteSleutel[0],
        eersteSleutel[1] - 1,
        startFinancieleMaand,
        12
    );

    let laatstBekendBedrag = null;

    while (periodeStart <= huidigePeriodeStart) {
        const sleutel =
            periodeStart.getFullYear() + "-" +
            String(periodeStart.getMonth() + 1).padStart(2, "0");

        const bestaandMoment =
            laatsteMomentPerFinancieleMaand.get(sleutel);

        if (bestaandMoment) {
            laatstBekendBedrag = bestaandMoment.bedrag;
        }

        if (laatstBekendBedrag !== null) {
            maandPunten.push({
                datum: periodeStart.toISOString(),
                bedrag: laatstBekendBedrag
            });
        }

        periodeStart = new Date(
            periodeStart.getFullYear(),
            periodeStart.getMonth() + 1,
            startFinancieleMaand,
            12
        );
    }
}

gegevens = maandPunten;

// Periodefilter toepassen op de maandpunten.
gegevens = maandPunten;

if (huidigePeriode === "3m") {
    const grens = new Date();
    grens.setMonth(grens.getMonth() - 3);

    gegevens = gegevens.filter(function(item) {
        return new Date(item.datum) >= grens;
    });
}

if (huidigePeriode === "1j") {
    const grens = new Date();
    grens.setFullYear(grens.getFullYear() - 1);

    gegevens = gegevens.filter(function(item) {
        return new Date(item.datum) >= grens;
    });
}


    if (
        gegevens.length === 0
    ) {

ctx.fillStyle = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-text-secondary")
    .trim();


        ctx.font =
            "14px sans-serif";


        ctx.textAlign =
            "center";


        ctx.textBaseline =
            "middle";


        ctx.fillText(
            "Nog geen gegevens",
            breedte / 2,
            120
        );


        return;

    }


    /*
     * ==========================================
     * GRAFIEK BEREKENEN
     * ==========================================
     */

    const waarden =
        gegevens.map(
            function(item) {

                return Number(
                    item.bedrag
                );

            }
        );


    const minimum =
        Math.min(
            ...waarden
        );


    const maximum =
        Math.max(
            ...waarden
        );


    const marge =
        maximum === minimum
            ? Math.max(
                100,
                Math.abs(maximum) * 0.05
            )
            : (
                maximum - minimum
            ) * 0.15;


    const minWaarde =
        minimum - marge;


    const maxWaarde =
        maximum + marge;


    /*
     * Extra ruimte links/rechts zodat
     * de eerste en laatste punten niet
     * tegen de rand staan.
     */

    const paddingLinks =
        12;


    const paddingRechts =
        12;


    const paddingBoven =
        20;


    const paddingOnder =
        20;


    const grafiekBreedte =
        breedte -
        paddingLinks -
        paddingRechts;


    const grafiekHoogte =
        hoogte -
        paddingBoven -
        paddingOnder;


    /*
     * ==========================================
     * ECHTE TIJDSCHAAL
     * ==========================================
     */

    let minDatum =
        new Date(
            gegevens[0].datum
        );


    let maxDatum =
        new Date(
            gegevens[
                gegevens.length - 1
            ].datum
        );


    /*
     * Als er maar één meetpunt is,
     * maken we een kleine tijdspanne.
     */

    if (
        minDatum.getTime() ===
        maxDatum.getTime()
    ) {

        minDatum =
            new Date(
                minDatum.getTime() -
                7 *
                24 *
                60 *
                60 *
                1000
            );


        maxDatum =
            new Date(
                maxDatum.getTime() +
                7 *
                24 *
                60 *
                60 *
                1000
            );

    }


    const tijdsduur =
        maxDatum -
        minDatum;


    /*
     * ==========================================
     * HULPLIJNEN
     * ==========================================
     */

    ctx.save();


    ctx.strokeStyle = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-muted")
    .trim();


    ctx.lineWidth =
        1;


    /*
     * Een paar horizontale hulplijnen.
     */

    const aantalHorizontaleLijnen =
        4;


    for (
        let i = 0;
        i <= aantalHorizontaleLijnen;
        i++
    ) {

        const y =
            paddingBoven +
            (
                i /
                aantalHorizontaleLijnen
            ) *
            grafiekHoogte;


        ctx.beginPath();


        ctx.moveTo(
            paddingLinks,
            y
        );


        ctx.lineTo(
            breedte -
            paddingRechts,
            y
        );


        ctx.stroke();

    }


    ctx.restore();


    /*
     * ==========================================
     * LIJN TEKENEN
     * ==========================================
     */

    ctx.beginPath();


    gegevens.forEach(
        function(item, index) {

            const datum =
                new Date(
                    item.datum
                );


            const x =
    paddingLinks +
    (
        index /
        Math.max(1, gegevens.length - 1)
    ) *
    grafiekBreedte;


            const waarde =
                Number(
                    item.bedrag
                );


            const waardeVerhouding =
                (
                    waarde -
                    minWaarde
                ) /
                (
                    maxWaarde -
                    minWaarde
                );


            const y =
                paddingBoven +
                (
                    1 -
                    waardeVerhouding
                ) *
                grafiekHoogte;


            grafiekPunten.push({

                x: x,

                y: y,

                item: item,

                index: index

            });


            if (
                index === 0
            ) {

                ctx.moveTo(
                    x,
                    y
                );

            } else {

                ctx.lineTo(
                    x,
                    y
                );

            }

        }
    );

    /*
     * ==========================================
     * VULLING ONDER DE GRAFIEKLIJN
     * ==========================================
     */

    if (
        grafiekPunten.length > 0
    ) {

        const accentKleur =
            getComputedStyle(
                document.documentElement
            )
            .getPropertyValue(
                "--color-accent"
            )
            .trim();

        ctx.save();

const grafiekGradient =
    ctx.createLinearGradient(
        0,
        paddingBoven,
        0,
        paddingBoven + grafiekHoogte
    );

grafiekGradient.addColorStop(
    0,
    "rgba(59, 130, 246, 0.18)"
);

grafiekGradient.addColorStop(
    1,
    "rgba(59, 130, 246, 0)"
);

ctx.fillStyle =
    grafiekGradient;

        ctx.beginPath();

        ctx.moveTo(
            grafiekPunten[0].x,
            paddingBoven + grafiekHoogte
        );

        
        ctx.lineTo(
            grafiekPunten[0].x,
            grafiekPunten[0].y
        );

        for (
            let i = 0;
            i < grafiekPunten.length - 1;
            i++
        ) {

            const vorig =
                grafiekPunten[Math.max(0, i - 1)];

            const huidig =
                grafiekPunten[i];

            const volgend =
                grafiekPunten[i + 1];

            const volgendVolgend =
                grafiekPunten[
                    Math.min(
                        grafiekPunten.length - 1,
                        i + 2
                    )
                ];

            const controle1X =
                huidig.x +
                (volgend.x - vorig.x) / 6;

            const controle1Y =
                huidig.y +
                (volgend.y - vorig.y) / 8;

            const controle2X =
                volgend.x -
                (volgendVolgend.x - huidig.x) / 6;

            const controle2Y =
                volgend.y -
                (volgendVolgend.y - huidig.y) / 8;

            ctx.bezierCurveTo(
                controle1X,
                controle1Y,
                controle2X,
                controle2Y,
                volgend.x,
                volgend.y
            );

        }


        ctx.lineTo(
            grafiekPunten[
                grafiekPunten.length - 1
            ].x,
            paddingBoven + grafiekHoogte
        );

        ctx.closePath();

        ctx.fill();

        ctx.restore();

    }


    /*
     * ==========================================
     * LIJN VAN DE GRAFIEK
     * ==========================================
     */

    
    
    ctx.beginPath();

    if (grafiekPunten.length > 0) {

        ctx.moveTo(
            grafiekPunten[0].x,
            grafiekPunten[0].y
        );

        for (
            let i = 0;
            i < grafiekPunten.length - 1;
            i++
        ) {

            const vorig =
                grafiekPunten[Math.max(0, i - 1)];

            const huidig =
                grafiekPunten[i];

            const volgend =
                grafiekPunten[i + 1];

            const volgendVolgend =
                grafiekPunten[
                    Math.min(
                        grafiekPunten.length - 1,
                        i + 2
                    )
                ];

            const controle1X =
                huidig.x +
                (volgend.x - vorig.x) / 6;

            
            const controle1Y =
                huidig.y +
                (volgend.y - vorig.y) / 8;

            const controle2X =
                volgend.x -
                (volgendVolgend.x - huidig.x) / 6;

            const controle2Y =
                volgend.y -
                (volgendVolgend.y - huidig.y) / 8;

            ctx.bezierCurveTo(
                controle1X,
                controle1Y,
                controle2X,
                controle2Y,
                volgend.x,
                volgend.y
            );

        }

    }

    ctx.strokeStyle = "#6595D8";

    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.stroke();


       
    /*
     * ==========================================
     * MEETPUNTEN
     * ==========================================
     */

    grafiekPunten.forEach(
        function(punt) {

            ctx.beginPath();


            ctx.arc(
                punt.x,
                punt.y,
                2.5,
                0,
                Math.PI * 2
            );


            ctx.fillStyle = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-accent")
    .trim();


            ctx.fill();

        }
    );


    /*
     * ==========================================
     * TIJDAS
     * ==========================================
     */

    maakTijdAsLabels(
        ctx,
        minDatum,
        maxDatum,
        paddingLinks,
        breedte - paddingRechts,
        paddingBoven +
        grafiekHoogte
    );

}


/*
 * ==========================================
 * GRAFIEK INTERACTIE
 * ==========================================
 */

const grafiekCanvas =
    document.getElementById(
        "vermogenGrafiek"
    );


if (grafiekCanvas) {

    /*
     * Desktop: hover.
     */

    grafiekCanvas.addEventListener(
        "mousemove",
        function(event) {

            const punt =
                vindDichtstbijzijndePunt(
                    event
                );


            if (punt) {

                toonGrafiekTooltip(
                    punt
                );

            } else {

                verbergGrafiekTooltip();

            }

        }
    );


    grafiekCanvas.addEventListener(
        "mouseleave",
        function() {

            verbergGrafiekTooltip();

        }
    );


    /*
     * Mobiel: tik op een meetpunt.
     */

    grafiekCanvas.addEventListener(
        "click",
        function(event) {

            const punt =
                vindDichtstbijzijndePunt(
                    event
                );


            if (punt) {

                toonGrafiekTooltip(
                    punt
                );

            } else {

                verbergGrafiekTooltip();

            }

        }
    );

}


/*
 * ==========================================
 * APP STARTEN
 * ==========================================
 */


toonRekeningen();

berekenTotaal();

toonHistorie();

// Opgeslagen voorkeur voor de historie toepassen
const historieContainer =
    document.getElementById("historie-container");

const historieTonen =
    localStorage.getItem(
        "mijnVermogenHistorieTonen"
    ) === "true";

if (historieContainer) {
    historieContainer.style.display =
        historieTonen ? "" : "none";
}

// Opgeslagen voorkeur voor de grafiek toepassen
const grafiekContainer =
    document.querySelector(".grafiek-card");

const grafiekTonen =
    localStorage.getItem(
        "mijnVermogenGrafiekTonen"
    ) === "true";

if (grafiekContainer) {
    grafiekContainer.style.display =
        grafiekTonen ? "" : "none";
}

zetPeriode("alles");



window.addEventListener(
    "resize",
    tekenGrafiek
);


/*
 * ==========================================
 * INKOMEN & UITGAVEN — EENMALIG MAANDOVERZICHT
 * Volledig zelfstandig naast de vermogensadministratie.
 * Geen maandhistorie, geen startdag, geen koppeling met rekeningen.
 * ==========================================
 */
const IU_STORAGE_KEY = "saldootjeInkomenUitgaven";
const IU_STANDAARD = {
    inkomsten: [{ naam: "Salaris", bedrag: 0 }, { naam: "Overige inkomsten", bedrag: 0 }],
    uitgaven: [
        { naam: "Wonen", bedrag: 0 }, { naam: "Energie & water", bedrag: 0 },
        { naam: "Boodschappen", bedrag: 0 }, { naam: "Auto & vervoer", bedrag: 0 },
        { naam: "Verzekeringen", bedrag: 0 }, { naam: "Gezin", bedrag: 0 },
        { naam: "Abonnementen", bedrag: 0 }, { naam: "Vrije tijd", bedrag: 0 },
        { naam: "Overig", bedrag: 0 }
    ],
    sparen: [{ naam: "Sparen", bedrag: 0 }]
};
let iuGegevens = iuLaad();

function iuLaad() {
    try {
        const data = JSON.parse(localStorage.getItem(IU_STORAGE_KEY));
        if (data && Array.isArray(data.inkomsten) && Array.isArray(data.uitgaven) && Array.isArray(data.sparen)) {
            return data;
        }
    } catch (e) { console.warn("Inkomen & uitgaven kon niet worden geladen.", e); }
    return JSON.parse(JSON.stringify(IU_STANDAARD));
}
function iuBewaar() {
    localStorage.setItem(IU_STORAGE_KEY, JSON.stringify(iuGegevens));
}
function iuEuro(bedrag) {
    return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(Number(bedrag) || 0);
}
function iuSom(type) {
    return iuGegevens[type].reduce((t, item) => t + (Number(item.bedrag) || 0), 0);
}
function iuRender() {
    ["inkomsten", "uitgaven", "sparen"].forEach(type => {
        const lijst = document.getElementById(`iu-lijst-${type}`);
        if (!lijst) return;
        lijst.replaceChildren();

        // Toon iedere lijst van hoog naar laag op basis van het maandbedrag.
        // De oorspronkelijke index blijft behouden voor bewerken en verwijderen.
        iuGegevens[type]
            .map((item, index) => ({ item, index }))
            .sort((a, b) => (Number(b.item.bedrag) || 0) - (Number(a.item.bedrag) || 0))
            .forEach(({ item, index }) => {
            const rij = document.createElement("div");
            rij.className = "iu-rij";

            const naam = document.createElement("span");
            naam.className = "iu-naam";
            naam.textContent = item.naam;

            const bedrag = document.createElement("strong");
            bedrag.className = "iu-bedrag";
            bedrag.textContent = iuEuro(item.bedrag);

            // Eén potloodknop; bewerken opent dezelfde soort popup als bij een rekening.
            const wrapper = document.createElement("div");
            wrapper.className = "iu-menu-wrapper";

            const bewerkKnop = document.createElement("button");
            bewerkKnop.type = "button";
            bewerkKnop.className = "iu-menu-button";
            bewerkKnop.setAttribute("aria-label", `Bewerk ${item.naam}`);
            bewerkKnop.title = "Bewerken";
            bewerkKnop.innerHTML = `
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 16.8V20h3.2L18.9 9.3l-3.2-3.2L5 16.8Zm13.8-9.1 1.1-1.1a1.7 1.7 0 0 0 0-2.4l-.1-.1a1.7 1.7 0 0 0-2.4 0l-1.1 1.1 2.5 2.5Z"/>
                </svg>`;
            bewerkKnop.addEventListener("click", () => iuWijzig(type, index));

            wrapper.appendChild(bewerkKnop);
            rij.append(naam, bedrag, wrapper);
            lijst.appendChild(rij);
        });

        document.getElementById(`iu-subtotaal-${type}`).textContent = iuEuro(iuSom(type));
    });



    const inkomsten = iuSom("inkomsten"), uitgaven = iuSom("uitgaven"), sparen = iuSom("sparen");
    document.getElementById("iu-totaal-inkomsten").textContent = iuEuro(inkomsten);
    document.getElementById("iu-totaal-uitgaven").textContent = iuEuro(uitgaven);
    document.getElementById("iu-totaal-sparen").textContent = iuEuro(sparen);
    const vrij = inkomsten - uitgaven - sparen;
    const vrijEl = document.getElementById("iu-vrij-besteedbaar");
    vrijEl.textContent = iuEuro(vrij);
    vrijEl.classList.toggle("negatief", vrij < 0);
}
function iuVoegToe(type) {
    iuOpenPostPopup(type, null);
}
function iuWijzig(type, index) {
    iuOpenPostPopup(type, index);
}
function iuOpenPostPopup(type, index) {
    const isNieuw = index === null;
    const item = isNieuw ? { naam: "", bedrag: 0 } : iuGegevens[type][index];
    if (!item) return;

    const overlay = document.createElement("div");
    overlay.className = "rekening-popup-overlay iu-popup-overlay";

    const popup = document.createElement("div");
    popup.className = "rekening-popup iu-popup";
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    popup.setAttribute("aria-labelledby", "iu-popup-titel");

    const titel = document.createElement("div");
    titel.className = "rekening-popup-titel";
    titel.id = "iu-popup-titel";
    const typeNaam = type === "inkomsten" ? "inkomst" : type === "uitgaven" ? "uitgave" : "spaarpost";
    titel.textContent = isNieuw ? "Nieuwe post toevoegen" : "Post bewerken";

    const subtitel = document.createElement("div");
    subtitel.className = "rekening-popup-subtitel";
    subtitel.textContent = isNieuw
        ? `Voeg een nieuwe ${typeNaam} toe.`
        : "Pas de gegevens van deze post aan.";

    const naamGroep = document.createElement("div");
    naamGroep.className = "formulier-groep";
    const naamLabel = document.createElement("label");
    naamLabel.className = "formulier-label";
    naamLabel.textContent = "Naam";
    const naamInput = document.createElement("input");
    naamInput.className = "formulier-input";
    naamInput.type = "text";
    naamInput.value = item.naam;
    naamInput.autocomplete = "off";
    naamGroep.append(naamLabel, naamInput);

    const bedragGroep = document.createElement("div");
    bedragGroep.className = "formulier-groep";
    const bedragLabel = document.createElement("label");
    bedragLabel.className = "formulier-label";
    bedragLabel.textContent = "Maandelijks bedrag";
    const bedragInput = document.createElement("input");
    bedragInput.className = "formulier-input";
    bedragInput.type = "text";
    bedragInput.inputMode = "decimal";
    bedragInput.value = new Intl.NumberFormat("nl-NL", {
        minimumFractionDigits: 2, maximumFractionDigits: 2
    }).format(Number(item.bedrag) || 0);
    bedragInput.autocomplete = "off";
    bedragGroep.append(bedragLabel, bedragInput);

    const knoppen = document.createElement("div");
    knoppen.className = "popup-knoppen";

    const annuleren = document.createElement("button");
    annuleren.type = "button";
    annuleren.className = "secondary-button";
    annuleren.textContent = "Annuleren";

    const opslaan = document.createElement("button");
    opslaan.type = "button";
    opslaan.className = "primary-button";
    opslaan.textContent = "Opslaan";
    knoppen.append(annuleren, opslaan);

    let verwijderen = null;
    if (!isNieuw) {
        verwijderen = document.createElement("button");
        verwijderen.type = "button";
        verwijderen.className = "danger-button";
        verwijderen.textContent = `Verwijder ${type === "inkomsten" ? "inkomen" : type === "uitgaven" ? "uitgave" : "spaarpost"}`;
    }

    popup.append(titel, subtitel, naamGroep, bedragGroep, knoppen);
    if (verwijderen) popup.appendChild(verwijderen);
    overlay.appendChild(popup);
    document.body.appendChild(overlay);

    function sluiten() {
        overlay.remove();
        document.removeEventListener("keydown", escapeSluiten);
    }
    function escapeSluiten(event) {
        if (event.key === "Escape") sluiten();
    }

    annuleren.addEventListener("click", sluiten);
    overlay.addEventListener("click", event => {
        if (event.target === overlay) sluiten();
    });
    document.addEventListener("keydown", escapeSluiten);

    opslaan.addEventListener("click", () => {
        const naam = naamInput.value.trim();
        const bedrag = iuParseBedrag(bedragInput.value);
        if (!naam) {
            alert("Vul een naam in.");
            naamInput.focus();
            return;
        }
        if (bedrag === null) {
            alert("Vul een geldig bedrag in.");
            bedragInput.focus();
            return;
        }
        if (isNieuw) {
            iuGegevens[type].push({ naam, bedrag });
        } else {
            iuGegevens[type][index] = { ...item, naam, bedrag };
        }
        iuBewaar();
        sluiten();
        iuRender();
    });

    if (verwijderen) {
        verwijderen.addEventListener("click", () => {
            if (!confirm(`Wil je '${item.naam}' verwijderen?`)) return;
            iuGegevens[type].splice(index, 1);
            iuBewaar();
            sluiten();
            iuRender();
        });
    }

    setTimeout(() => {
        naamInput.focus();
        if (!isNieuw) naamInput.select();
    }, 50);
}

function iuParseBedrag(waarde) {
    let tekst = String(waarde).trim().replace(/\s/g, "").replace(/€/g, "");
    if (!tekst) return null;
    if (tekst.includes(",")) {
        tekst = tekst.replace(/\./g, "").replace(",", ".");
    } else if (/^\d{1,3}(\.\d{3})+$/.test(tekst)) {
        tekst = tekst.replace(/\./g, "");
    }
    const getal = Number(tekst);
    return Number.isFinite(getal) && getal >= 0 ? Math.round(getal * 100) / 100 : null;
}
function wisselAppPagina(pagina) {
    const inkomen = pagina === "inkomen";
    document.getElementById("pagina-vermogen").hidden = inkomen;
    document.getElementById("pagina-inkomen").hidden = !inkomen;
    document.getElementById("tab-vermogen").classList.toggle("active", !inkomen);
    document.getElementById("tab-inkomen").classList.toggle("active", inkomen);
    if (inkomen) iuRender();
}
