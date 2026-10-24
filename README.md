# PizzaPal - AI Pizza Shop Chatbot

A beginner-friendly pizza shop chatbot with a clean frontend. It helps customers order pizzas, get side & cool drink suggestions, book tables, and review their cart before placing an order.

## Features

- **Conversational UI** – Chat-like interface with bot/user messages
- **Pizza Ordering** – Choose pizza + size and add to cart instantly
- **Smart Suggestions** – Quick buttons for Sides, Cool Drinks, Table Booking & Checkout
- **Sides & Cool Drinks** – Garlic Bread, Fries, Wedges, Coke, Sprite, Fanta & more
- **Table Booking** – Collects name, guests, date, time & contact number
- **Live Cart Panel** – Shows items, booking info, count & total in real-time
- **Order Confirmation Modal** – Clean summary after placing order
- **Rule-Based (No API)** – Runs fully in browser, zero setup

## Tech Stack

- HTML5
- CSS3 (Flexbox + Grid, custom variables)
- Vanilla JavaScript (ES6)

## How to Run

1. Download or extract the `pizza-shop-chatbot` folder
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox)
3. Start chatting with PizzaPal

## Folder Structure

```
pizza-shop-chatbot/
├── index.html
├── css/style.css
├── js/script.js
└── README.md
```

## Quick Test Flow

1. Type `Hi` or click `Order Pizza`
2. Pick a pizza (e.g. Margherita) → choose size (Small/Medium/Large)
3. Click `Suggest Sides` → add Garlic Bread
4. Click `Suggest Cool Drinks` → add Coca-Cola
5. Click `Book Table` → fill name, guests, date, time, contact
6. Click `Show Cart` to review
7. Click `Checkout` → see confirmation → `Start New Order`

## Notes

- All data is stored in-memory (clears on refresh/new order)
- Prices are in Indian Rupees (₹) by default – easy to tweak in `js/script.js`
- Can be extended later with localStorage, Node.js + Express, or OpenAI/Gemini

## License

Free to use for learning & practice.