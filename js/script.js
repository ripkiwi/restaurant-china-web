document.getElementById("year").textContent = new Date().getFullYear();

// Translations. Dutch is the default and is also what the HTML contains.
var translations = {
    nl: {
        title: "Restaurant China · Kortenberg",
        metaDescription: "Restaurant China in Kortenberg. Bekijk onze afhaalkaart, openingsuren en contactgegevens.",
        language: "Taal",
        menu: "Menu",
        viewMenu: "Bekijk menu",
        address: "Adres",
        directions: "Route plannen",
        phone: "Telefoon",
        mobile: "Mobiel",
        hours: "Openingsuren",
        tueSun: "Di – Zo",
        monday: "Maandag",
        closed: "Gesloten",
        holidays: "Ook open op feestdagen, inclusief maandagen.",
        mapTitle: "Kaart: Leuvensesteenweg 151, Kortenberg",
        quickActions: "Snelle acties",
        call: "Bel ons"
    },
    fr: {
        title: "Restaurant China · Kortenberg",
        metaDescription: "Restaurant China à Kortenberg. Consultez notre carte à emporter, nos heures d'ouverture et nos coordonnées.",
        language: "Langue",
        menu: "Menu",
        viewMenu: "Voir le menu",
        address: "Adresse",
        directions: "Itinéraire",
        phone: "Téléphone",
        mobile: "GSM",
        hours: "Heures d'ouverture",
        tueSun: "Mar – Dim",
        monday: "Lundi",
        closed: "Fermé",
        holidays: "Également ouvert les jours fériés, y compris le lundi.",
        mapTitle: "Carte : Leuvensesteenweg 151, Kortenberg",
        quickActions: "Actions rapides",
        call: "Appelez-nous"
    },
    en: {
        title: "Restaurant China · Kortenberg",
        metaDescription: "Restaurant China in Kortenberg. See our takeaway menu, opening hours and contact details.",
        language: "Language",
        menu: "Menu",
        viewMenu: "View menu",
        address: "Address",
        directions: "Get directions",
        phone: "Phone",
        mobile: "Mobile",
        hours: "Opening hours",
        tueSun: "Tue – Sun",
        monday: "Monday",
        closed: "Closed",
        holidays: "Also open on public holidays, including Mondays.",
        mapTitle: "Map: Leuvensesteenweg 151, Kortenberg",
        quickActions: "Quick actions",
        call: "Call us"
    }
};

function setLanguage(lang) {
    if (!translations[lang]) lang = "nl";
    var t = translations[lang];

    document.documentElement.lang = lang;
    document.title = t.title;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
        el.textContent = t[el.getAttribute("data-i18n")];
    });
    document.querySelectorAll("[data-i18n-content]").forEach(function (el) {
        el.setAttribute("content", t[el.getAttribute("data-i18n-content")]);
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
        el.setAttribute("title", t[el.getAttribute("data-i18n-title")]);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
        el.setAttribute("aria-label", t[el.getAttribute("data-i18n-aria")]);
    });
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });

    try { localStorage.setItem("lang", lang); } catch (e) {}
}

document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
        setLanguage(btn.getAttribute("data-lang"));
    });
});

// A ?lang=fr or ?lang=en link wins, then the visitor's last choice. Otherwise Dutch.
var saved = null;
try { saved = localStorage.getItem("lang"); } catch (e) {}
var fromUrl = new URLSearchParams(window.location.search).get("lang");
setLanguage(fromUrl || saved || "nl");
