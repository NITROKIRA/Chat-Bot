const chatBody = document.getElementById("chat-body");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const quickSuggestions = document.getElementById("quick-suggestions");
const cartItemsEl = document.getElementById("cart-items");
const itemCountEl = document.getElementById("item-count");
const subtotalEl = document.getElementById("subtotal");
const grandTotalEl = document.getElementById("grand-total");
const checkoutBtn = document.getElementById("checkout-btn");
const tableSummary = document.getElementById("table-summary");
const tableDetails = document.getElementById("table-details");
const checkoutModal = document.getElementById("checkout-modal");
const modalClose = document.getElementById("modal-close");
const newOrderBtn = document.getElementById("new-order-btn");
const confirmationDetails = document.getElementById("confirmation-details");

const API_BASE = location.protocol === "file:" ? "http://localhost:8080" : "";

const PIZZA_MENU = [
    { id: "margherita", name: "Margherita", sizes: { Small: 299, Medium: 449, Large: 599 } },
    { id: "pepperoni", name: "Pepperoni", sizes: { Small: 349, Medium: 499, Large: 649 } },
    { id: "bbqchicken", name: "BBQ Chicken", sizes: { Small: 379, Medium: 549, Large: 699 } },
    { id: "veggiesupreme", name: "Veggie Supreme", sizes: { Small: 329, Medium: 479, Large: 629 } },
    { id: "farmhouse", name: "Farmhouse", sizes: { Small: 349, Medium: 499, Large: 649 } }
];

const SIDES = [
    { id: "garlicbread", name: "Garlic Bread", price: 149 },
    { id: "cheesegarlic", name: "Cheese Garlic Bread", price: 199 },
    { id: "fries", name: "Peri-Peri Fries", price: 129 },
    { id: "potatowedges", name: "Potato Wedges", price: 139 }
];

const DRINKS = [
    { id: "coke", name: "Coca-Cola", price: 69 },
    { id: "sprite", name: "Sprite", price: 69 },
    { id: "fanta", name: "Fanta", price: 69 },
    { id: "thumbsup", name: "Thumbs Up", price: 69 },
    { id: "mango", name: "Mango Mocktail", price: 99 }
];

let cart = [];
let tableBooking = null;
let flow = null;

function getTime() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function addBotMessage(text, suggestions = []) {
    const wrapper = document.createElement("div");
    wrapper.className = "message bot-message";
    const content = document.createElement("div");
    content.className = "message-content";
    const lines = Array.isArray(text) ? text : [text];
    lines.forEach(line => {
        const p = document.createElement("p");
        p.innerHTML = line;
        content.appendChild(p);
    });
    wrapper.appendChild(content);
    const time = document.createElement("span");
    time.className = "message-time";
    time.textContent = getTime();
    wrapper.appendChild(time);
    chatBody.appendChild(wrapper);
    chatBody.scrollTop = chatBody.scrollHeight;
    renderSuggestions(suggestions);
}

function addUserMessage(text) {
    const wrapper = document.createElement("div");
    wrapper.className = "message user-message";
    const content = document.createElement("div");
    content.className = "message-content";
    const p = document.createElement("p");
    p.textContent = text;
    content.appendChild(p);
    wrapper.appendChild(content);
    const time = document.createElement("span");
    time.className = "message-time";
    time.textContent = getTime();
    wrapper.appendChild(time);
    chatBody.appendChild(wrapper);
    chatBody.scrollTop = chatBody.scrollHeight;
    quickSuggestions.innerHTML = "";
}

function renderSuggestions(suggestions) {
    quickSuggestions.innerHTML = "";
    suggestions.forEach(suggestion => {
        const btn = document.createElement("button");
        btn.className = "suggestion-btn";
        btn.innerHTML = suggestion.icon ? `${suggestion.icon} ${suggestion.label}` : suggestion.label;
        btn.addEventListener("click", () => {
            handleUserInput(suggestion.value || suggestion.label);
        });
        quickSuggestions.appendChild(btn);
    });
}

function renderCart() {
    cartItemsEl.innerHTML = "";
    if (cart.length === 0 && !tableBooking) {
        const empty = document.createElement("div");
        empty.className = "empty-cart";
        empty.innerHTML = '<i class="bi bi-cart3"></i><p>Your cart is empty</p><p>Add pizzas, sides or drinks to see them here</p>';
        cartItemsEl.appendChild(empty);
    }

    cart.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "cart-item";
        const info = document.createElement("div");
        info.className = "item-info";
        const name = document.createElement("span");
        name.className = "item-name";
        name.textContent = item.type === "pizza" ? `${item.name} (${item.size})` : item.name;
        const meta = document.createElement("span");
        meta.className = "item-meta";
        meta.textContent = item.type === "pizza" ? "Pizza" : item.type === "side" ? "Side" : "Cool Drink";
        info.appendChild(name);
        info.appendChild(meta);
        const price = document.createElement("span");
        price.className = "item-price";
        price.textContent = `₹${item.price.toFixed(2)}`;
        card.appendChild(info);
        card.appendChild(price);
        cartItemsEl.appendChild(card);
    });

    renderTable();
    updateTotals();
}

function renderTable() {
    if (!tableBooking) {
        tableSummary.hidden = true;
        tableDetails.innerHTML = "";
        return;
    }
    tableSummary.hidden = false;
    tableDetails.innerHTML = "";
    const rows = [
        { label: "Name", value: tableBooking.name },
        { label: "Guests", value: `${tableBooking.guests} people` },
        { label: "Date", value: tableBooking.date },
        { label: "Time", value: tableBooking.time },
        { label: "Contact", value: tableBooking.phone }
    ];
    rows.forEach(row => {
        const line = document.createElement("span");
        line.textContent = `${row.label}: ${row.value}`;
        tableDetails.appendChild(line);
    });
}

function updateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const count = cart.length;
    itemCountEl.textContent = count === 1 ? "1 Item" : `${count} Items`;
    subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
    grandTotalEl.textContent = `₹${subtotal.toFixed(2)}`;
    checkoutBtn.disabled = cart.length === 0 && !tableBooking;
}

function startPizzaFlow() {
    flow = { type: "pizza", step: "choose_pizza" };
    const options = PIZZA_MENU.map(pizza => ({
        label: `${pizza.name} • From ₹${pizza.sizes.Small}`,
        value: `PIZZA:${pizza.id}`
    }));
    addBotMessage([
        "Great choice! Pick a pizza from our menu:",
        "You can also say <strong>Suggest sides & drinks</strong> after choosing size."
    ], [
        ...options,
        { label: "View Sides", value: "SHOW_SIDES" },
        { label: "View Drinks", value: "SHOW_DRINKS" },
        { label: "Book Table", value: "BOOK_TABLE" },
        { label: "Show Cart", value: "SHOW_CART" }
    ]);
}

function handlePizzaChoice(pizzaId) {
    const pizza = PIZZA_MENU.find(p => p.id === pizzaId);
    if (!pizza) return;
    flow = { type: "pizza", step: "choose_size", pizza };
    const sizeOpts = Object.entries(pizza.sizes).map(([size, price]) => ({
        label: `${size} - ₹${price}`,
        value: `SIZE:${pizza.id}:${size}:${price}`
    }));
    addBotMessage([
        `Nice! You selected <strong>${pizza.name}</strong>.`,
        "Choose your preferred size:"
    ], sizeOpts);
}

function addPizzaToCart(pizzaId, size, price) {
    const pizza = PIZZA_MENU.find(p => p.id === pizzaId);
    const numeric = Number(price);
    cart.push({ type: "pizza", id: pizzaId, name: pizza.name, size, price: numeric });
    renderCart();
    flow = null;
    addBotMessage([
        `Added <strong>${pizza.name} (${size})</strong> to your cart for ₹${numeric}.`,
        "What next? Add another pizza, <strong>suggest sides & cool drinks</strong>, <strong>book a table</strong>, or <strong>place order</strong>."
    ], [
        { label: "Order Another Pizza", value: "ORDER_PIZZA" },
        { label: "Suggest Sides", value: "SHOW_SIDES" },
        { label: "Suggest Cool Drinks", value: "SHOW_DRINKS" },
        { label: "Book Table", value: "BOOK_TABLE" },
        { label: "Show Cart", value: "SHOW_CART" },
        { label: "Checkout", value: "CHECKOUT" }
    ]);
}

function showSides() {
    const opts = SIDES.map(side => ({
        label: `${side.name} - ₹${side.price}`,
        value: `SIDE:${side.id}:${side.price}`
    }));
    addBotMessage([
        "Here are some tasty sides to go with your pizza:",
        "Click any to add it to cart."
    ], [
        ...opts,
        { label: "Show Drinks", value: "SHOW_DRINKS" },
        { label: "Order Pizza", value: "ORDER_PIZZA" },
        { label: "Show Cart", value: "SHOW_CART" },
        { label: "Checkout", value: "CHECKOUT" }
    ]);
}

function addSide(sideId, price) {
    const side = SIDES.find(s => s.id === sideId);
    const numeric = Number(price);
    cart.push({ type: "side", id: sideId, name: side.name, price: numeric });
    renderCart();
    addBotMessage([
        `Added <strong>${side.name}</strong> for ₹${numeric}.`,
        "Want to add another side, pick a cool drink, order pizza, or checkout?"
    ], [
        { label: "More Sides", value: "SHOW_SIDES" },
        { label: "Cool Drinks", value: "SHOW_DRINKS" },
        { label: "Order Pizza", value: "ORDER_PIZZA" },
        { label: "Show Cart", value: "SHOW_CART" },
        { label: "Checkout", value: "CHECKOUT" }
    ]);
}

function showDrinks() {
    const opts = DRINKS.map(drink => ({
        label: `${drink.name} - ₹${drink.price}`,
        value: `DRINK:${drink.id}:${drink.price}`
    }));
    addBotMessage([
        "Cool down with these refreshing drinks:",
        "Tap to add to your order."
    ], [
        ...opts,
        { label: "Show Sides", value: "SHOW_SIDES" },
        { label: "Order Pizza", value: "ORDER_PIZZA" },
        { label: "Show Cart", value: "SHOW_CART" },
        { label: "Checkout", value: "CHECKOUT" }
    ]);
}

function addDrink(drinkId, price) {
    const drink = DRINKS.find(d => d.id === drinkId);
    const numeric = Number(price);
    cart.push({ type: "drink", id: drinkId, name: drink.name, price: numeric });
    renderCart();
    addBotMessage([
        `Added <strong>${drink.name}</strong> for ₹${numeric}.`,
        "Add another drink, grab sides, order pizza, or proceed to checkout?"
    ], [
        { label: "More Drinks", value: "SHOW_DRINKS" },
        { label: "Show Sides", value: "SHOW_SIDES" },
        { label: "Order Pizza", value: "ORDER_PIZZA" },
        { label: "Show Cart", value: "SHOW_CART" },
        { label: "Checkout", value: "CHECKOUT" }
    ]);
}

function startTableFlow() {
    flow = { type: "table", step: "name" };
    addBotMessage([
        "Sure, I'll help you book a table.",
        "First, what's your full name?"
    ], []);
}

function handleTableFlow(input) {
    if (flow.step === "name") {
        flow.name = input.trim();
        flow.step = "guests";
        addBotMessage("How many guests will be joining you?", []);
        return;
    }
    if (flow.step === "guests") {
        const guests = parseInt(input.trim());
        if (isNaN(guests) || guests < 1) {
            addBotMessage("Please enter a valid number of guests (minimum 1).", []);
            return;
        }
        flow.guests = guests;
        flow.step = "date";
        addBotMessage("Which date do you prefer? (e.g. 20-10-2026 or tomorrow works too, just type a date)", []);
        return;
    }
    if (flow.step === "date") {
        flow.date = input.trim();
        flow.step = "time";
        addBotMessage("What time should we reserve? (e.g. 7 PM, 8:30 PM)", []);
        return;
    }
    if (flow.step === "time") {
        flow.time = input.trim();
        flow.step = "phone";
        addBotMessage("Lastly, share a contact number for confirmation.", []);
        return;
    }
    if (flow.step === "phone") {
        flow.phone = input.trim();
        tableBooking = {
            name: flow.name,
            guests: flow.guests,
            date: flow.date,
            time: flow.time,
            phone: flow.phone
        };
        flow = null;
        renderCart();
        saveBooking(tableBooking);
        addBotMessage([
            "Table booked successfully!",
            `Reserved for <strong>${tableBooking.name}</strong> • ${tableBooking.guests} guests • ${tableBooking.date} at ${tableBooking.time}.`,
            "You can now add food or go ahead and place your order."
        ], [
            { label: "Order Pizza", value: "ORDER_PIZZA" },
            { label: "Show Sides", value: "SHOW_SIDES" },
            { label: "Show Drinks", value: "SHOW_DRINKS" },
            { label: "Show Cart", value: "SHOW_CART" },
            { label: "Checkout", value: "CHECKOUT" }
        ]);
    }
}

function saveBooking(booking) {
    fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: booking.name,
            guests: booking.guests,
            date: booking.date,
            time: booking.time,
            phone: booking.phone
        })
    }).then(res => {
        if (res.ok) return res.json();
        throw new Error("Booking save failed");
    }).then(saved => {
        tableBooking.id = saved.id;
        renderCart();
    }).catch(() => {
        addBotMessage("Note: I couldn't save the booking to the database (is the server running?). Your reservation is still set locally.", []);
    });
}

function showCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    if (cart.length === 0 && !tableBooking) {
        addBotMessage("Your cart is currently empty. Start by ordering a pizza.", [
            { label: "Order Pizza", value: "ORDER_PIZZA" },
            { label: "Book Table", value: "BOOK_TABLE" }
        ]);
        return;
    }
    const lines = ["Here's your cart summary:"];
    cart.forEach(item => {
        if (item.type === "pizza") lines.push(`• ${item.name} (${item.size}) - ₹${item.price}`);
        else lines.push(`• ${item.name} - ₹${item.price}`);
    });
    if (tableBooking) {
        lines.push("Table: " + `${tableBooking.name}, ${tableBooking.guests} guests, ${tableBooking.date} ${tableBooking.time}`);
    }
    lines.push(`Subtotal: ₹${subtotal.toFixed(2)}`);
    lines.push("Ready to place the order?");
    addBotMessage(lines, [
        { label: "Add More", value: "ORDER_PIZZA" },
        { label: "Checkout", value: "CHECKOUT" }
    ]);
}

function doCheckout() {
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    if (cart.length === 0 && !tableBooking) {
        addBotMessage("Nothing to checkout yet. Add some items or book a table first.", [
            { label: "Order Pizza", value: "ORDER_PIZZA" }
        ]);
        return;
    }
    if (tableBooking) {
        submitOrder(tableBooking.name, tableBooking.phone);
        return;
    }
    flow = { type: "order", step: "name" };
    addBotMessage([
        "Almost there! Let me take a few details to confirm your order.",
        "What's your name?"
    ], []);
}

function handleOrderFlow(input) {
    if (flow.step === "name") {
        flow.name = input.trim();
        flow.step = "phone";
        addBotMessage("Thanks! What's your contact number?", []);
        return;
    }
    if (flow.step === "phone") {
        const name = flow.name;
        const phone = input.trim();
        flow = null;
        submitOrder(name, phone);
    }
}

function submitOrder(name, phone) {
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const details = [];
    cart.forEach(item => {
        if (item.type === "pizza") details.push(`${item.name} (${item.size}) - ₹${item.price}`);
        else details.push(`${item.name} - ₹${item.price}`);
    });
    if (tableBooking) {
        details.push(`Table Booking - ${tableBooking.guests} guests on ${tableBooking.date} at ${tableBooking.time}`);
    }

    const payload = {
        customerName: name || "Guest",
        customerPhone: phone || "",
        items: cart.map(item => ({
            type: item.type,
            name: item.name,
            size: item.size || null,
            price: item.price
        }))
    };

    fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    }).then(res => {
        if (!res.ok) throw new Error("Order save failed");
        return res.json();
    }).then(saved => {
        details.push(`Order #${saved.id} saved`);
        details.push(`Total Paid: ₹${subtotal.toFixed(2)}`);
        confirmationDetails.innerHTML = details.map(d => `<p>${d}</p>`).join("");
        checkoutModal.hidden = false;
        addBotMessage([
            `Order #${saved.id} placed successfully and saved to our system!`,
            "You can start a new order if you'd like."
        ], [
            { label: "New Order", value: "NEW_ORDER" }
        ]);
    }).catch(() => {
        details.push(`Total Paid: ₹${subtotal.toFixed(2)}`);
        confirmationDetails.innerHTML = details.map(d => `<p>${d}</p>`).join("");
        checkoutModal.hidden = false;
        addBotMessage([
            "Order placed, but I couldn't save it to the database.",
            "Make sure the backend server and PostgreSQL are running, then try again."
        ], [
            { label: "Retry Checkout", value: "CHECKOUT" },
            { label: "New Order", value: "NEW_ORDER" }
        ]);
    });
}

function resetAll() {
    cart = [];
    tableBooking = null;
    flow = null;
    renderCart();
    chatBody.innerHTML = "";
    addBotMessage([
        "Fresh start here! What would you like to do?",
        "<strong>Order Pizza</strong> • <strong>Book Table</strong> • <strong>Suggest Sides & Drinks</strong>"
    ], [
        { label: "Order Pizza", value: "ORDER_PIZZA" },
        { label: "Book Table", value: "BOOK_TABLE" },
        { label: "Show Sides", value: "SHOW_SIDES" },
        { label: "Show Drinks", value: "SHOW_DRINKS" }
    ]);
}

function getAnswer(q) {
    const x = q.toLowerCase();
    if (x.includes("menu")) return "Our menu: Margherita, Pepperoni, BBQ Chicken, Veggie Supreme, Farmhouse. Sides: Garlic Bread, Cheese Garlic Bread, Peri-Peri Fries, Potato Wedges. Drinks: Coke, Sprite, Fanta, Thumbs Up, Mango Mocktail.";
    if (x.includes("price") || x.includes("cost") || x.includes("how much")) return "Prices vary by size. See cart for totals; Margherita from ₹299.";
    if (x.includes("open") || x.includes("timing") || x.includes("hours")) return "We open 11 AM - 11 PM daily.";
    if (x.includes("location") || x.includes("address")) return "Find us at Main Street, Food Plaza.";
    if (x.includes("veg") && !x.includes("non")) return "Veg options: Margherita, Veggie Supreme, all sides (veg), most drinks.";
    if (x.includes("non veg") || x.includes("chicken") || x.includes("pepperoni")) return "Non-veg: Pepperoni, BBQ Chicken.";
    if (x.includes("booking") || x.includes("table")) return "You can book a table via chat (name, guests, date, time, contact).";
    if (x.includes("delivery") || x.includes("takeaway") || x.includes("take away")) return "We offer dine-in, takeaway & delivery.";
    if (x.includes("contact") || x.includes("phone") || x.includes("call")) return "Call us at +91-9876543210.";
    if (x.includes("thank")) return "You're welcome! Enjoy your meal.";
    if (x.includes("bye") || x.includes("goodbye")) return "Goodbye! Visit us again.";
    return null;
}

function handleUserInput(raw) {
    const input = raw.trim();
    if (!input) return;
    addUserMessage(input);
    if (flow && flow.type === "table") {
        handleTableFlow(input);
        userInput.value = "";
        return;
    }
    if (flow && flow.type === "order") {
        handleOrderFlow(input);
        userInput.value = "";
        return;
    }
    const lower = input.toLowerCase();
    if (input.startsWith("PIZZA:")) { const [, id] = input.split(":"); handlePizzaChoice(id); userInput.value=""; return; }
    if (input.startsWith("SIZE:")) { const [, id, size, price] = input.split(":"); addPizzaToCart(id, size, price); userInput.value=""; return; }
    if (input.startsWith("SIDE:")) { const [, id, price] = input.split(":"); addSide(id, price); userInput.value=""; return; }
    if (input.startsWith("DRINK:")) { const [, id, price] = input.split(":"); addDrink(id, price); userInput.value=""; return; }
    if (lower === "order pizza" || input === "ORDER_PIZZA") { startPizzaFlow(); userInput.value=""; return; }
    if (lower === "book table" || lower === "book a table" || input === "BOOK_TABLE") { startTableFlow(); userInput.value=""; return; }
    if (lower === "show sides" || lower === "suggest sides" || lower === "sides" || input === "SHOW_SIDES") { showSides(); userInput.value=""; return; }
    if (lower === "show drinks" || lower === "cool drinks" || lower === "drinks" || lower === "suggest cool drinks" || input === "SHOW_DRINKS") { showDrinks(); userInput.value=""; return; }
    if (lower === "show cart" || lower === "view cart" || lower === "cart" || input === "SHOW_CART") { showCartSummary(); userInput.value=""; return; }
    if (lower === "checkout" || lower === "place order" || input === "CHECKOUT") { doCheckout(); userInput.value=""; return; }
    if (lower === "new order" || input === "NEW_ORDER") { resetAll(); userInput.value=""; return; }
    if (lower.includes("hi") || lower.includes("hello") || lower.includes("hey")) { addBotMessage(["Hi there! What can I help you with today?", "You can <strong>order pizza</strong>, <strong>book a table</strong>, or see <strong>sides & cool drinks</strong>."], [{label:"Order Pizza",value:"ORDER_PIZZA"},{label:"Book Table",value:"BOOK_TABLE"},{label:"Show Sides",value:"SHOW_SIDES"},{label:"Show Drinks",value:"SHOW_DRINKS"}]); userInput.value=""; return; }
    if (lower.includes("menu")) { startPizzaFlow(); userInput.value=""; return; }
    const ans = getAnswer(input);
    if (ans) { addBotMessage(ans, [{label:"Order Pizza",value:"ORDER_PIZZA"},{label:"Show Cart",value:"SHOW_CART"}]); userInput.value=""; return; }
    addBotMessage(["I didn't quite get that. Pick one of these to continue:","Type in your own answer if you'd like too."], [{label:"Order Pizza",value:"ORDER_PIZZA"},{label:"Book Table",value:"BOOK_TABLE"},{label:"Suggest Sides",value:"SHOW_SIDES"},{label:"Suggest Cool Drinks",value:"SHOW_DRINKS"},{label:"Show Cart",value:"SHOW_CART"}]); userInput.value="";
}

chatForm.addEventListener("submit", e => { e.preventDefault(); handleUserInput(userInput.value); });
modalClose.addEventListener("click", () => { checkoutModal.hidden = true; });
newOrderBtn.addEventListener("click", () => { checkoutModal.hidden = true; resetAll(); });
checkoutBtn.addEventListener("click", doCheckout);
renderCart();