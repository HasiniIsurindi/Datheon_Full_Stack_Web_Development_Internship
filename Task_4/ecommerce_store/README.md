# ShopEase – E-Commerce Store

A responsive e-commerce web application built using HTML, CSS, and JavaScript. ShopEase allows users to browse products, search and filter by category, manage a shopping cart, and complete a simulated checkout process.

## Features

### Product Catalog
- Fetches product data dynamically from the [FakeStoreAPI](https://fakestoreapi.com/).
- Displays product images, names, prices, ratings, and categories.
- Responsive product grid layout.

### Search and Filtering
- Search products by name, category, or description.
- Filter products by category.
- Dynamically updates the displayed product list.

### Shopping Cart
- Add products to the shopping cart.
- Increase or decrease product quantities.
- Remove products from the cart.
- Automatically calculate subtotal, tax, shipping, and total.
- Save cart data using LocalStorage.

### Checkout
- Customer information form with input validation.
- Cash on Delivery and Demo Card payment options.
- Automatic order total calculation.
- Order confirmation with a generated order number.
- Save order records in LocalStorage.

### Responsive Design
- Responsive layout for desktop, tablet, and mobile devices.
- Product cards arranged using CSS Grid.
- Flexible layouts using CSS Flexbox.

## Technologies Used

- **HTML5** – Application structure.
- **CSS3** – Styling, responsive design, Grid, and Flexbox.
- **JavaScript (ES6)** – Application logic, DOM manipulation, event handling, and state management.
- **FakeStoreAPI** – Product data.
- **LocalStorage** – Persistent shopping cart and order data.

## Project Structure

```text
ecommerce_store/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/HasiniIsurindi/Datheon_Full_Stack_Web_Development_Internship.git
```

### 2. Navigate to the Project Folder

```bash
cd Datheon_Full_Stack_Web_Development_Internship/Task_4/ecommerce_store
```

### 3. Run the Application

Open `index.html` in your browser or use the **Live Server** extension in Visual Studio Code.

An internet connection is required to retrieve product data from FakeStoreAPI.

## Shopping and Checkout Calculations

- **Tax:** 10% of the subtotal.
- **Shipping:** $5 for orders below $100.
- **Free Shipping:** Orders of $100 or more.

## Important Note

This project demonstrates a front-end e-commerce workflow. Checkout and payment processing are simulated. No real payments are processed, and order information is stored locally in the browser using LocalStorage.

## Author

**Hasini Isurindi**

- GitHub: [HasiniIsurindi](https://github.com/HasiniIsurindi)

## Acknowledgements

- [FakeStoreAPI](https://fakestoreapi.com/) for providing sample product data.
