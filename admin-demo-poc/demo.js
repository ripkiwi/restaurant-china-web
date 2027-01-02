// Online ordering proof of concept.
// Everything runs in the browser: orders are kept in localStorage, nothing is sent anywhere.
(function () {
    "use strict";

    var ORDERS_KEY = "rc-demo-orders";
    var OPEN_KEY = "rc-demo-open";
    var CURRENT_KEY = "rc-demo-current";

    // A few dishes from doc/afhaalkaart.pdf. Prices in cents.
    var CATEGORIES = [
        { id: "soup", nl: "Soepen", fr: "Soupes", en: "Soups" },
        { id: "starter", nl: "Voorgerechten", fr: "Hors-d'oeuvres", en: "Side dishes" },
        { id: "chicken", nl: "Kip", fr: "Poulet", en: "Chicken" },
        { id: "beef", nl: "Rund", fr: "Boeuf", en: "Beef" },
        { id: "pork", nl: "Varken", fr: "Porc", en: "Pork" },
        { id: "noodles", nl: "Bami & nasi", fr: "Nouilles & riz", en: "Noodles & rice" }
    ];

    var MENU = [
        { id: "1", cat: "soup", price: 450, nl: "Bamboesoep", fr: "Soupe de bambou", en: "Bamboo soup" },
        { id: "5", cat: "soup", price: 530, spicy: true, nl: "Pikantesoep", fr: "Soupe piquante", en: "Hot & sour soup" },
        { id: "7", cat: "soup", price: 670, nl: "Wan tan soep", fr: "Soupe wan tan", en: "Wan tan soup" },
        { id: "10", cat: "starter", price: 520, nl: "Loempia", fr: "Croquette chinoise", en: "Spring roll" },
        { id: "10B", cat: "starter", price: 680, nl: "Mini loempia's (4 stuks)", fr: "Mini croquettes chinoises (4 pièces)", en: "Mini spring rolls (4 pieces)" },
        { id: "13", cat: "starter", price: 700, nl: "Kippensaté", fr: "Saté de poulet", en: "Chicken satay" },
        { id: "15D", cat: "starter", price: 700, nl: "Har kou: dim sum garnalen", fr: "Dim sum crevettes", en: "Dim sum shrimp" },
        { id: "17", cat: "starter", price: 950, nl: "Varkensribbetjes", fr: "Côtes de porc", en: "Spareribs" },
        { id: "18", cat: "starter", price: 300, nl: "Kroepoek", fr: "Kroepoek", en: "Prawn crackers" },
        { id: "22", cat: "chicken", price: 1550, nl: "Kippenblokjes met ananas", fr: "Poulet avec ananas", en: "Chicken with pineapple" },
        { id: "24C", cat: "chicken", price: 1750, spicy: true, nl: "Kippenblokjes in kong pao saus", fr: "Poulet sauce kong pao", en: "Chicken in kong pao sauce" },
        { id: "25", cat: "chicken", price: 1550, nl: "Kippenblokjes in zoetzure saus", fr: "Poulet sauce aigre-douce", en: "Chicken in sweet & sour sauce" },
        { id: "27", cat: "chicken", price: 1550, nl: "Kippenblokjes in currysaus", fr: "Poulet sauce curry", en: "Chicken in curry sauce" },
        { id: "34", cat: "beef", price: 1900, nl: "Rundslapjes met groenten", fr: "Boeuf avec légumes", en: "Beef with vegetables" },
        { id: "36B", cat: "beef", price: 2150, spicy: true, nl: "Rundslapjes met zwarte bonen en look", fr: "Boeuf avec haricots noirs et ail", en: "Beef with black beans & garlic" },
        { id: "39", cat: "pork", price: 1900, nl: "Baby Pangang", fr: "Porc grillé", en: "Grilled pork" },
        { id: "42", cat: "pork", price: 1600, nl: "Varkensbeignets met zoetzure saus", fr: "Beignets de porc sauce aigre-douce", en: "Pork beignets with sweet & sour sauce" },
        { id: "50", cat: "noodles", price: 1450, nl: "Bamigoreng met kip", fr: "Nouilles sautées avec poulet", en: "Fried noodles with chicken" },
        { id: "54", cat: "noodles", price: 2050, nl: "Bamigoreng speciaal", fr: "Nouilles sautées spécial", en: "Fried noodles 'special'" },
        { id: "55", cat: "noodles", price: 1450, nl: "Nasigoreng met kip", fr: "Riz sauté avec poulet", en: "Fried rice with chicken" },
        { id: "59B", cat: "noodles", price: 1700, nl: "Nasigoreng Singapore stijl", fr: "Riz sauté style Singapour", en: "Fried rice Singapore style" }
    ];

    var T = {
        nl: {
            demoBanner: "Demo: bestellingen zijn niet echt en worden enkel in deze browser bewaard.",
            language: "Taal",
            tabCustomer: "Klant", tabCustomerHint: "Bestelling plaatsen",
            tabAdmin: "Restaurant", tabAdminHint: "Bestellingen beheren",
            orderingPaused: "Online bestellen is momenteel niet beschikbaar. Bel ons gerust.",
            orderTitle: "Online bestellen",
            orderIntro: "Kies je gerechten en een afhaaluur. Je betaalt bij het afhalen.",
            cartTitle: "Je bestelling", cartEmpty: "Nog niets gekozen.", total: "Totaal",
            pickupTime: "Afhaaluur", name: "Naam", phone: "Telefoon", remark: "Opmerking (optioneel)",
            payAtPickup: "Betalen bij afhalen (cash of bancontact).",
            placeOrder: "Bestelling plaatsen",
            thanks: "Bedankt voor je bestelling!", orderNumber: "Bestelnummer", pickupAt: "Afhalen om",
            statusNew: "Ontvangen", statusAccepted: "Bevestigd", statusReady: "Klaar om af te halen", statusDone: "Afgehaald",
            rejectedMsg: "Het restaurant kon je bestelling helaas niet aannemen. Bel ons voor meer info.",
            confHint: "Tip: open het tabblad Restaurant om de bestelling te bevestigen en zie de status hier veranderen.",
            newOrder: "Nieuwe bestelling",
            adminTitle: "Bestellingen", acceptOrders: "Online bestellingen aan",
            addSample: "+ Voorbeeldbestelling", resetDemo: "Demo wissen",
            colNew: "Nieuw", colAccepted: "In bereiding", colReady: "Klaar", colDone: "Afgehaald / geweigerd",
            statOrders: "Bestellingen", statRevenue: "Omzet", statOpen: "Nog te doen",
            accept: "Aannemen", reject: "Weigeren", markReady: "Klaar", markDone: "Afgehaald",
            rejected: "Geweigerd", empty: "Geen bestellingen",
            spicy: "pikant", add: "Toevoegen", today: "vandaag", tomorrow: "morgen",
            viewOrder: "Bekijk bestelling", toastPlaced: "Bestelling geplaatst", toastNew: "Nieuwe bestelling binnen!",
            confirmReset: "Alle demobestellingen wissen?", noSlots: "Geen afhaaluren meer beschikbaar"
        },
        fr: {
            demoBanner: "Démo : les commandes ne sont pas réelles et restent uniquement dans ce navigateur.",
            language: "Langue",
            tabCustomer: "Client", tabCustomerHint: "Passer commande",
            tabAdmin: "Restaurant", tabAdminHint: "Gérer les commandes",
            orderingPaused: "La commande en ligne est momentanément indisponible. N'hésitez pas à nous appeler.",
            orderTitle: "Commander en ligne",
            orderIntro: "Choisissez vos plats et une heure de retrait. Vous payez au retrait.",
            cartTitle: "Votre commande", cartEmpty: "Rien de choisi pour l'instant.", total: "Total",
            pickupTime: "Heure de retrait", name: "Nom", phone: "Téléphone", remark: "Remarque (facultatif)",
            payAtPickup: "Paiement au retrait (cash ou Bancontact).",
            placeOrder: "Passer la commande",
            thanks: "Merci pour votre commande !", orderNumber: "Numéro de commande", pickupAt: "Retrait à",
            statusNew: "Reçue", statusAccepted: "Confirmée", statusReady: "Prête à emporter", statusDone: "Retirée",
            rejectedMsg: "Le restaurant n'a malheureusement pas pu accepter votre commande. Appelez-nous pour plus d'infos.",
            confHint: "Astuce : ouvrez l'onglet Restaurant pour confirmer la commande et voir le statut changer ici.",
            newOrder: "Nouvelle commande",
            adminTitle: "Commandes", acceptOrders: "Commandes en ligne activées",
            addSample: "+ Commande exemple", resetDemo: "Effacer la démo",
            colNew: "Nouvelles", colAccepted: "En préparation", colReady: "Prêtes", colDone: "Retirées / refusées",
            statOrders: "Commandes", statRevenue: "Chiffre d'affaires", statOpen: "À traiter",
            accept: "Accepter", reject: "Refuser", markReady: "Prête", markDone: "Retirée",
            rejected: "Refusée", empty: "Aucune commande",
            spicy: "piquant", add: "Ajouter", today: "aujourd'hui", tomorrow: "demain",
            viewOrder: "Voir la commande", toastPlaced: "Commande passée", toastNew: "Nouvelle commande reçue !",
            confirmReset: "Effacer toutes les commandes de démo ?", noSlots: "Plus d'heures de retrait disponibles"
        },
        en: {
            demoBanner: "Demo: orders are not real and are only kept in this browser.",
            language: "Language",
            tabCustomer: "Customer", tabCustomerHint: "Place an order",
            tabAdmin: "Restaurant", tabAdminHint: "Manage orders",
            orderingPaused: "Online ordering is not available right now. Feel free to call us.",
            orderTitle: "Order online",
            orderIntro: "Choose your dishes and a pickup time. You pay when you pick up.",
            cartTitle: "Your order", cartEmpty: "Nothing chosen yet.", total: "Total",
            pickupTime: "Pickup time", name: "Name", phone: "Phone", remark: "Note (optional)",
            payAtPickup: "Pay at pickup (cash or Bancontact).",
            placeOrder: "Place order",
            thanks: "Thanks for your order!", orderNumber: "Order number", pickupAt: "Pick up at",
            statusNew: "Received", statusAccepted: "Confirmed", statusReady: "Ready for pickup", statusDone: "Picked up",
            rejectedMsg: "Sorry, the restaurant couldn't take your order. Please call us for more info.",
            confHint: "Tip: open the Restaurant tab to confirm the order and watch the status change here.",
            newOrder: "New order",
            adminTitle: "Orders", acceptOrders: "Online orders on",
            addSample: "+ Sample order", resetDemo: "Clear demo",
            colNew: "New", colAccepted: "Preparing", colReady: "Ready", colDone: "Picked up / rejected",
            statOrders: "Orders", statRevenue: "Revenue", statOpen: "To do",
            accept: "Accept", reject: "Reject", markReady: "Ready", markDone: "Picked up",
            rejected: "Rejected", empty: "No orders",
            spicy: "spicy", add: "Add", today: "today", tomorrow: "tomorrow",
            viewOrder: "View order", toastPlaced: "Order placed", toastNew: "New order in!",
            confirmReset: "Clear all demo orders?", noSlots: "No pickup times left"
        }
    };

    var lang = "nl";
    var cart = {}; // dish id -> qty
    var seenIds = null; // order ids the admin view has already shown

    function t(key) { return T[lang][key] || T.nl[key] || key; }
    function dish(id) { for (var i = 0; i < MENU.length; i++) if (MENU[i].id === id) return MENU[i]; return null; }
    function money(cents) {
        var s = (cents / 100).toFixed(2);
        return "€ " + (lang === "en" ? s : s.replace(".", ","));
    }
    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    // ---- Storage ----
    function loadOrders() {
        try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch (e) { return []; }
    }
    function saveOrders(list) {
        try { localStorage.setItem(ORDERS_KEY, JSON.stringify(list)); } catch (e) {}
    }
    function isOpen() {
        try { return localStorage.getItem(OPEN_KEY) !== "0"; } catch (e) { return true; }
    }
    function setOpen(v) {
        try { localStorage.setItem(OPEN_KEY, v ? "1" : "0"); } catch (e) {}
    }
    function updateOrder(id, changes) {
        var list = loadOrders();
        list.forEach(function (o) { if (o.id === id) Object.keys(changes).forEach(function (k) { o[k] = changes[k]; }); });
        saveOrders(list);
        renderAll();
    }

    // ---- Pickup slots: opening hours Tue–Sun 12:00–13:30 and 17:00–21:30, every 15 min, at least 30 min ahead ----
    function pickupSlots() {
        var now = new Date();
        var earliest = new Date(now.getTime() + 30 * 60000);
        for (var d = 0; d < 7; d++) {
            var day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
            if (day.getDay() === 1) continue; // Monday closed
            var slots = [];
            [[12 * 60, 13 * 60 + 30], [17 * 60, 21 * 60 + 30]].forEach(function (range) {
                for (var m = range[0]; m <= range[1]; m += 15) {
                    var s = new Date(day.getTime() + m * 60000);
                    if (s >= earliest) slots.push(s);
                }
            });
            if (slots.length) return { dayOffset: d, slots: slots };
        }
        return { dayOffset: 0, slots: [] };
    }
    function hhmm(date) {
        return String(date.getHours()).padStart(2, "0") + ":" + String(date.getMinutes()).padStart(2, "0");
    }
    function dayLabel(iso) {
        var d = new Date(iso);
        var today = new Date();
        var diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
        if (diff === 0) return t("today");
        if (diff === 1) return t("tomorrow");
        var locale = lang === "nl" ? "nl-BE" : lang === "fr" ? "fr-BE" : "en-GB";
        return d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "short" });
    }
    function pickupText(iso) { return hhmm(new Date(iso)) + " (" + dayLabel(iso) + ")"; }

    // ---- Customer view ----
    function renderMenu() {
        var chips = document.getElementById("cat-chips");
        var menu = document.getElementById("menu");
        chips.innerHTML = "";
        menu.innerHTML = "";
        CATEGORIES.forEach(function (c) {
            var a = el("a", null, c[lang]);
            a.href = "#cat-" + c.id;
            chips.appendChild(a);

            var sec = el("section", "cat");
            sec.id = "cat-" + c.id;
            sec.appendChild(el("h2", null, c[lang]));
            MENU.filter(function (m) { return m.cat === c.id; }).forEach(function (m) {
                var row = el("div", "dish" + (cart[m.id] ? " in-cart" : ""));
                row.appendChild(el("span", "dish-num", m.id));
                var info = el("div", "dish-info");
                var name = el("div", "dish-name", m[lang]);
                if (m.spicy) name.appendChild(el("span", "dish-tag", "🌶 " + t("spicy")));
                info.appendChild(name);
                row.appendChild(info);
                if (cart[m.id]) row.appendChild(el("span", "in-cart-count", cart[m.id] + "×"));
                row.appendChild(el("span", "dish-price", money(m.price)));
                var add = el("button", "qty-add", "+");
                add.type = "button";
                add.setAttribute("aria-label", t("add") + ": " + m[lang]);
                add.disabled = !isOpen();
                add.addEventListener("click", function () { changeQty(m.id, 1); });
                row.appendChild(add);
                sec.appendChild(row);
            });
            menu.appendChild(sec);
        });
    }

    function cartTotal() {
        return Object.keys(cart).reduce(function (sum, id) { return sum + dish(id).price * cart[id]; }, 0);
    }

    function changeQty(id, delta) {
        cart[id] = (cart[id] || 0) + delta;
        if (cart[id] <= 0) delete cart[id];
        renderCart();
        renderMenu();
    }

    function renderCart() {
        var lines = document.getElementById("cart-lines");
        var ids = Object.keys(cart);
        lines.innerHTML = "";
        ids.forEach(function (id) {
            var m = dish(id);
            var li = el("li");
            var step = el("div", "stepper");
            var minus = el("button", null, "−");
            minus.type = "button";
            minus.setAttribute("aria-label", "−1 " + m[lang]);
            minus.addEventListener("click", function () { changeQty(id, -1); });
            var plus = el("button", null, "+");
            plus.type = "button";
            plus.setAttribute("aria-label", "+1 " + m[lang]);
            plus.addEventListener("click", function () { changeQty(id, 1); });
            step.appendChild(minus);
            step.appendChild(el("span", null, String(cart[id])));
            step.appendChild(plus);
            li.appendChild(step);
            li.appendChild(el("span", null, m[lang]));
            li.appendChild(el("strong", null, money(m.price * cart[id])));
            lines.appendChild(li);
        });
        var has = ids.length > 0;
        document.getElementById("cart-empty").hidden = has;
        document.getElementById("cart-total-row").hidden = !has;
        document.getElementById("checkout").hidden = !has || !isOpen();
        document.getElementById("cart-total").textContent = money(cartTotal());
        var count = ids.reduce(function (n, id) { return n + cart[id]; }, 0);
        document.getElementById("mobile-cart").hidden = !has || document.getElementById("view-customer").hidden || !!currentOrder();
        document.getElementById("mobile-cart-total").textContent = count + "× · " + money(cartTotal());
    }

    function renderSlots() {
        var sel = document.getElementById("pickup");
        var prev = sel.value;
        var res = pickupSlots();
        sel.innerHTML = "";
        if (!res.slots.length) {
            var o = el("option", null, t("noSlots"));
            o.value = "";
            sel.appendChild(o);
            return;
        }
        res.slots.forEach(function (s) {
            var opt = el("option", null, pickupText(s.toISOString()));
            opt.value = s.toISOString();
            sel.appendChild(opt);
        });
        if (prev) sel.value = prev;
    }

    function placeOrder(e) {
        e.preventDefault();
        if (!isOpen()) return;
        var pickup = document.getElementById("pickup").value;
        if (!pickup) return;
        var list = loadOrders();
        var number = list.reduce(function (n, o) { return Math.max(n, o.number); }, 100) + 1;
        var order = {
            id: "o" + Date.now(),
            number: number,
            createdAt: new Date().toISOString(),
            pickup: pickup,
            name: document.getElementById("cust-name").value.trim(),
            phone: document.getElementById("cust-phone").value.trim(),
            note: document.getElementById("cust-note").value.trim(),
            lines: Object.keys(cart).map(function (id) { return { id: id, qty: cart[id] }; }),
            total: cartTotal(),
            status: "new",
            lang: lang
        };
        list.push(order);
        saveOrders(list);
        try { sessionStorage.setItem(CURRENT_KEY, order.id); } catch (err) {}
        cart = {};
        document.getElementById("checkout").reset();
        toast(t("toastPlaced") + " #" + number);
        renderAll();
        window.scrollTo(0, 0);
    }

    function currentOrder() {
        var id = null;
        try { id = sessionStorage.getItem(CURRENT_KEY); } catch (e) {}
        if (!id) return null;
        return loadOrders().filter(function (o) { return o.id === id; })[0] || null;
    }

    function renderConfirmation() {
        var o = currentOrder();
        var conf = document.getElementById("confirmation");
        var layout = document.querySelector(".order-layout");
        conf.hidden = !o;
        layout.hidden = !!o;
        if (!o) return;
        document.getElementById("conf-number").textContent = "#" + o.number;
        document.getElementById("conf-time").textContent = pickupText(o.pickup);
        var order = ["new", "accepted", "ready", "done"];
        var idx = order.indexOf(o.status);
        document.querySelectorAll("#conf-steps li").forEach(function (li, i) {
            li.className = o.status === "rejected" ? "" : i < idx || (i === idx && o.status === "done") ? "done" : i === idx ? "current done" : "";
        });
        document.getElementById("conf-rejected").hidden = o.status !== "rejected";
    }

    // ---- Admin view ----
    function renderAdmin() {
        var list = loadOrders();
        var buckets = { new: [], accepted: [], ready: [], done: [] };
        list.forEach(function (o) { buckets[o.status === "rejected" ? "done" : o.status].push(o); });
        // Open orders by pickup time, finished ones newest first.
        ["new", "accepted", "ready"].forEach(function (k) { buckets[k].sort(function (a, b) { return a.pickup < b.pickup ? -1 : 1; }); });
        buckets.done.sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });

        var firstRender = seenIds === null;
        if (firstRender) seenIds = {};

        Object.keys(buckets).forEach(function (k) {
            var col = document.querySelector('.col[data-col="' + k + '"]');
            col.querySelector(".count").textContent = "(" + buckets[k].length + ")";
            var body = col.querySelector(".col-body");
            body.innerHTML = "";
            if (!buckets[k].length) body.appendChild(el("div", "col-empty", t("empty")));
            buckets[k].forEach(function (o) { body.appendChild(ticket(o, !firstRender && !seenIds[o.id])); });
        });

        var fresh = list.filter(function (o) { return !seenIds[o.id]; });
        var adminVisible = !document.getElementById("view-admin").hidden;
        if (!firstRender && adminVisible && fresh.some(function (o) { return o.status === "new"; })) toast(t("toastNew"));
        list.forEach(function (o) { seenIds[o.id] = true; });

        var valid = list.filter(function (o) { return o.status !== "rejected"; });
        var stats = document.getElementById("stats");
        stats.innerHTML = "";
        [[t("statOrders"), String(valid.length)],
         [t("statRevenue"), money(valid.reduce(function (s, o) { return s + o.total; }, 0))],
         [t("statOpen"), String(buckets.new.length + buckets.accepted.length + buckets.ready.length)]
        ].forEach(function (s) {
            var box = el("div", "stat");
            box.appendChild(el("small", null, s[0]));
            box.appendChild(el("strong", null, s[1]));
            stats.appendChild(box);
        });

        var badge = document.getElementById("new-count");
        badge.textContent = String(buckets.new.length);
        badge.hidden = buckets.new.length === 0;
        document.getElementById("ordering-toggle").checked = isOpen();
    }

    function ticket(o, highlight) {
        var card = el("article", "ticket" + (o.status === "new" ? " is-new" : "") + (o.status === "rejected" ? " is-rejected" : ""));
        if (!highlight && o.status === "new") card.style.animation = "none";
        var head = el("div", "ticket-head");
        head.appendChild(el("span", null, "#" + o.number));
        head.appendChild(el("span", "ticket-time", pickupText(o.pickup)));
        card.appendChild(head);
        card.appendChild(el("div", "ticket-cust", o.name + " · " + o.phone));
        var ul = el("ul");
        o.lines.forEach(function (l) {
            var m = dish(l.id);
            ul.appendChild(el("li", null, l.qty + "× " + l.id + " " + (m ? m.nl : "")));
        });
        card.appendChild(ul);
        if (o.note) card.appendChild(el("div", "ticket-note", "“" + o.note + "”"));

        var foot = el("div", "ticket-foot");
        foot.appendChild(el("strong", null, money(o.total)));
        var actions = el("div", "ticket-actions");
        function action(label, cls, status) {
            var b = el("button", "btn " + cls, label);
            b.type = "button";
            b.addEventListener("click", function () { updateOrder(o.id, { status: status }); });
            actions.appendChild(b);
        }
        if (o.status === "new") { action(t("reject"), "btn-ghost", "rejected"); action(t("accept"), "btn-red", "accepted"); }
        else if (o.status === "accepted") action(t("markReady"), "btn-gold", "ready");
        else if (o.status === "ready") action(t("markDone"), "btn-red", "done");
        else if (o.status === "rejected") actions.appendChild(el("span", "note", t("rejected")));
        foot.appendChild(actions);
        card.appendChild(foot);
        return card;
    }

    function addSampleOrder() {
        var names = ["Jan Peeters", "Sofie Janssens", "Marc Dubois", "An Maes", "Luc Claes", "Emma Willems"];
        var phones = ["0470 12 34 56", "0485 98 76 54", "02 759 11 22", "0496 55 44 33"];
        var notes = ["", "", "Extra pikant graag", "Zonder ui", "Ik kom iets later"];
        var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
        var lines = {};
        var n = 1 + Math.floor(Math.random() * 3);
        for (var i = 0; i < n; i++) {
            var d = pick(MENU);
            lines[d.id] = (lines[d.id] || 0) + 1 + (Math.random() < 0.3 ? 1 : 0);
        }
        var slots = pickupSlots().slots;
        var list = loadOrders();
        var number = list.reduce(function (max, o) { return Math.max(max, o.number); }, 100) + 1;
        var lineArr = Object.keys(lines).map(function (id) { return { id: id, qty: lines[id] }; });
        list.push({
            id: "o" + Date.now(),
            number: number,
            createdAt: new Date().toISOString(),
            pickup: (slots.length ? slots[Math.floor(Math.random() * Math.min(slots.length, 8))] : new Date()).toISOString(),
            name: pick(names),
            phone: pick(phones),
            note: pick(notes),
            lines: lineArr,
            total: lineArr.reduce(function (s, l) { return s + dish(l.id).price * l.qty; }, 0),
            status: "new",
            lang: "nl"
        });
        saveOrders(list);
        renderAll();
    }

    // ---- Shared ----
    var toastTimer = null;
    function toast(msg) {
        var box = document.getElementById("toast");
        box.textContent = msg;
        box.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { box.hidden = true; }, 2600);
    }

    function renderAll() {
        document.getElementById("ordering-closed").hidden = isOpen();
        renderMenu();
        renderCart();
        renderConfirmation();
        renderAdmin();
    }

    function setLanguage(l) {
        if (!T[l]) l = "nl";
        lang = l;
        document.documentElement.lang = l;
        document.querySelectorAll("[data-i18n]").forEach(function (e) { e.textContent = t(e.getAttribute("data-i18n")); });
        document.querySelectorAll("[data-i18n-aria]").forEach(function (e) { e.setAttribute("aria-label", t(e.getAttribute("data-i18n-aria"))); });
        document.querySelectorAll("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === l ? "true" : "false"); });
        try { localStorage.setItem("lang", l); } catch (e) {}
        renderSlots();
        renderAll();
    }

    function showView(name) {
        document.querySelectorAll(".view-tab").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-view") === name ? "true" : "false"); });
        document.getElementById("view-customer").hidden = name !== "customer";
        document.getElementById("view-admin").hidden = name !== "admin";
        if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
        renderSlots();
        renderAll();
    }

    document.querySelectorAll(".view-tab").forEach(function (b) {
        b.addEventListener("click", function () { showView(b.getAttribute("data-view")); });
    });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
        b.addEventListener("click", function () { setLanguage(b.getAttribute("data-lang")); });
    });
    document.getElementById("checkout").addEventListener("submit", placeOrder);
    document.getElementById("new-order").addEventListener("click", function () {
        try { sessionStorage.removeItem(CURRENT_KEY); } catch (e) {}
        renderAll();
    });
    document.getElementById("ordering-toggle").addEventListener("change", function (e) {
        setOpen(e.target.checked);
        renderAll();
    });
    document.getElementById("add-sample").addEventListener("click", addSampleOrder);
    document.getElementById("reset-demo").addEventListener("click", function () {
        if (!window.confirm(t("confirmReset"))) return;
        saveOrders([]);
        setOpen(true);
        try { sessionStorage.removeItem(CURRENT_KEY); } catch (e) {}
        renderAll();
    });

    // Keep two open tabs (customer on a phone-sized window, restaurant on another) in sync.
    window.addEventListener("storage", function (e) {
        if (e.key === ORDERS_KEY || e.key === OPEN_KEY) renderAll();
    });
    setInterval(renderSlots, 60000);
    // On phones, hide the "View order" bar once the order itself is on screen.
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
            document.getElementById("mobile-cart").classList.toggle("cart-visible", entries[0].isIntersecting);
        }).observe(document.querySelector(".cart"));
    }

    var saved = null;
    try { saved = localStorage.getItem("lang"); } catch (e) {}
    setLanguage(new URLSearchParams(location.search).get("lang") || saved || "nl");
    showView(location.hash === "#admin" ? "admin" : "customer");
})();
