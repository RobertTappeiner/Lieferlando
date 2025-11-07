async function includeHTML() {
    let includeElements = document.querySelectorAll('[w3-include-html]');
    for (let i = 0; i < includeElements.length; i++) {
        const element = includeElements[i];
        file = element.getAttribute("w3-include-html"); // "includes/header.html"
        let resp = await fetch(file);
        if (resp.ok) {
            element.innerHTML = await resp.text();
        } else {
            element.innerHTML = 'Page not found';
        }
    }
}

let dishes = [
    {
    "title": "Pizza Diavola",
    "description": "Mit Oliven, Peperoni",
    "price": "6,50",
    }, 
    {
    "title": "Pizza Napolitana",
    "description": "Mit Sardellen, Oliven",
    "price": "6,00",
    },
    {
    "title": "Pizza Bufala",
    "description": "Mit Basilikum, Büffelmozzarella",
    "price": "8,00",
    },
    {
    "title": "Pizza Haus",
    "description": "Mit Spiegelei, Zwiebel",
    "price": "11,80",
    },
];

let titleSelected = [];
let priceSelected = [];
let count = [];
let newPrice = [];

load();

function render() { 
    loadMenu();
    loadCart();
    loadCosts();
}


function loadMenu() {    
    for (let i = 0; i < dishes.length; i++) {
        document.getElementById('menu').innerHTML += templateDish(i);
    }
    includeHTML();
}


function templateDish(i) {
    return /* html */ `
    <div class="dish" onclick="addDish(${i})">
        <div class="dish-left">
            <div class="dish-left-top">
                <h3 id="dishName(${i})">${dishes[i]['title']}</h3>
                <p>${dishes[i]['description']}</p>
            </div>
            <p id="dishPrice(${i})"><b>${dishes[i]['price']}€</b></p>
        </div>
        <div class="dish-right">
            <button>+</button>
        </div>
    </div> 
    `;
}


function addDish(i) {
    let dishName = dishes[i]['title'];
    let dishPrice = dishes[i]['price'];
    let indexSelectedTitle = titleSelected.indexOf(dishName);

    if (indexSelectedTitle == -1) {
        pushInfo(dishName, dishPrice);
    } else {
        count[indexSelectedTitle]++;
        let result = Number.parseFloat(newPrice[indexSelectedTitle].replace(',', '.')) + Number.parseFloat(dishPrice.replace(',', '.'));
        newPrice[indexSelectedTitle] = result.toFixed(2).replace('.', ',');
    }
    loadCart();
    showCart();
    save();
}


function pushInfo(dishName, dishPrice) {
    titleSelected.push(dishName);
    priceSelected.push(dishPrice);
    count.push(1);
    newPrice.push(dishPrice);
}


function loadCart() {    
    document.getElementById('food-selection').innerHTML = '';

    for (let j = 0; j < titleSelected.length; j++) {
        document.getElementById('food-selection').innerHTML += templateSelectedDish(j);
    }
    loadCosts();
}


function templateSelectedDish(j) {
    return /*html*/ `
    <div class="dish-selected">
        <h3>${titleSelected[j]}</h3>
        <div class="dish-selected-bottom">
            <div class="dish-counter">
                <button onclick="removeOneDish(${j})">-</button>
                <p>${count[j]}</p>
                <button onclick="addOneDish(${j})">+</button>
            </div>
            <p>${newPrice[j]}€</p>
        </div>
    </div>
    `;
}


function addOneDish(j) {
    count[j]++;
    adjustPrice(j);
    save();
    loadCart();
}


function showCart() {
    document.getElementById('order-costs').classList.remove('hide');
    document.getElementById('emptyCart').classList.add('hide');
    document.getElementById('order-button').classList.remove('hide');
}


function hideCart() {
    let food = document.getElementById('food-selection').innerHTML;

    if (food == '') {
        document.getElementById('order-costs').classList.add('hide');
        document.getElementById('emptyCart').classList.remove('hide');
        document.getElementById('order-button').classList.add('hide');
    }
}


function removeOneDish(j) {
    let result = count[j]--;
    if (result < 2) {
        titleSelected.splice(j, 1);
        priceSelected.splice(j, 1);
        count.splice(j, 1);
        newPrice.splice(j, 1);
    } else {
        result;
        adjustPrice(j);
    }
    loadCart();
    hideCart();
    save();
}


function adjustPrice(j) {
    let dishPrice = parseFloat(priceSelected[j].replace(',', '.'));
    let result = dishPrice * count[j];

    if (count[j] == 0) {
        newPrice[j] = priceSelected[j];
    } else {
        newPrice[j] = result.toFixed(2).replace('.', ',');
    }
}


function loadCosts() {
    let sum = 0;
    for (let i = 0; i < newPrice.length; i++) {
        sum += parseFloat(newPrice[i].replace(',', '.'));
    }
    document.getElementById('subtotal').innerHTML = `${sum.toFixed(2).replace('.', ',')}€`;

    let total = sum + 0.99;
    document.getElementById('total').innerHTML = `${total.toFixed(2).replace('.', ',')}€`;
    document.getElementById('total2').innerHTML = `${sum.toFixed(2).replace('.', ',')}€`;
}


function pay() {
    let sum = document.getElementById('subtotal').innerHTML;
    let subtotal = parseFloat(sum.replace(',', '.'));
    if (subtotal > 0) {
        openThanks();
    }
}


function openThanks() {
    document.getElementById('thankYou').classList.remove('hide');
}


function closeThanks() {
    document.getElementById('thankYou').classList.add('hide');
    titleSelected.splice(0, titleSelected.length);
    priceSelected.splice(0, priceSelected.length);
    count.splice(0, count.length);
    newPrice.splice(0, newPrice.length);
    
    loadCart();
    hideCart();
    save();
}


function openCart() {          
    document.getElementById('restaurant-Cart').classList.remove('hide-cart');
    document.getElementById('order-button-responsive').classList.add('hide');      
}


function closeCart() {
    document.getElementById('restaurant-Cart').classList.add('hide-cart');
    document.getElementById('order-button-responsive').classList.remove('hide');
}


function save() {
    let titleAsText = JSON.stringify(titleSelected);
    localStorage.setItem('titleSelected', titleAsText);
    let priceAsText = JSON.stringify(priceSelected);
    localStorage.setItem('priceSelected', priceAsText);
    let countAsText = JSON.stringify(count);
    localStorage.setItem('count', countAsText);
    let newPriceAsText = JSON.stringify(newPrice);
    localStorage.setItem('newPrice', newPriceAsText);
}


function load() {
    let titleAsText = localStorage.getItem('titleSelected');
    let priceAsText = localStorage.getItem('priceSelected');
    let countAsText = localStorage.getItem('count');
    let newPriceAsText = localStorage.getItem('newPrice');    
    if (titleAsText) {
        titleSelected = JSON.parse(titleAsText);
    }
    if (priceAsText) {
        priceSelected = JSON.parse(priceAsText);
    }
    if (countAsText) {
        count = JSON.parse(countAsText);
    }
    if (newPriceAsText) {
        newPrice = JSON.parse(newPriceAsText);
    };
}

