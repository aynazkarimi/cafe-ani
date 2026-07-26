// آرایه نگهدارنده اقلام سبد خرید
let cart = [];

document.addEventListener("DOMContentLoaded", () => {
    // 1. مدیریت منوی همبرگری موبایل
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const navMenu = document.getElementById("navMenu");

    mobileMenuBtn.addEventListener("click", () => {
        navMenu.classList.toggle("active");
    });

    // 2. مدیریت باز و بسته‌شدن سبد خرید
    const cartIcon = document.getElementById("cartIcon");
    const cartModal = document.getElementById("cartModal");
    const closeCart = document.getElementById("closeCart");

    cartIcon.addEventListener("click", () => {
        cartModal.style.display = "block";
        renderCart();
    });

    closeCart.addEventListener("click", () => {
        cartModal.style.display = "none";
    });

    // 3. افزوده شدن محصول با زدن دکمه Add to Order
    const orderButtons = document.querySelectorAll(".order-btn");
    orderButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            const name = e.target.getAttribute("data-name");
            const price = parseInt(e.target.getAttribute("data-price"));

            addToCart(name, price);
        });
    });

    // 4. ارسال سفارش به سرور / ربات تلگرام
    document.getElementById("checkoutBtn").addEventListener("click", handleCheckout);

    // 5. ارسال فرم رزرو
    document.getElementById("reservationForm").addEventListener("submit", handleReservation);
});

// افزودن به سبد خرید
function addToCart(name, price) {
    const existingIndex = cart.findIndex(item => item.name === name);
    if (existingIndex > -1) {
        cart[existingIndex].count += 1;
    } else {
        cart.push({ name, price, count: 1 });
    }
    updateCartBadge();
    alert(`${name} به سبد خرید اضافه شد.`);
}

// بروزرسانی تعداد نشانگر سبد خرید
function updateCartBadge() {
    const totalCount = cart.reduce((sum, item) => sum + item.count, 0);
    document.getElementById("cartCount").textContent = totalCount;
}

// رندر کردن اقلام درون سبد خرید
function renderCart() {
    const cartItemsContainer = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = "<p>سبد خرید شما خالی است.</p>";
        cartTotal.textContent = "0";
        return;
    }

    let total = 0;
    cart.forEach((item, index) => {
        total += item.price * item.count;
        const itemElement = document.createElement("div");
        itemElement.className = "cart-item";
        itemElement.innerHTML = `
            <div>
                <strong>${item.name}</strong><br>
                ${item.price.toLocaleString()} تومان × ${item.count}
            </div>
            <div>
                <button onclick="changeCount(${index}, 1)">+</button>
                <button onclick="changeCount(${index}, -1)">-</button>
            </div>
        `;
        cartItemsContainer.appendChild(itemElement);
    });

    cartTotal.textContent = total.toLocaleString();
}

// تغییر تعداد محصول
function changeCount(index, change) {
    cart[index].count += change;
    if (cart[index].count <= 0) {
        cart.splice(index, 1);
    }
    updateCartBadge();
    renderCart();
}

// ثبت سفارش و انتقال به درگاه پرداخت یا ارسال به ربات تلگرام
async function handleCheckout() {
    const name = document.getElementById("custName").value;
    const phone = document.getElementById("custPhone").value;
    const table = document.getElementById("custTable").value;

    if (!name || !phone) {
        alert("لطفا نام و شماره تماس خود را وارد کنید.");
        return;
    }

    if (cart.length === 0) {
        alert("سبد خرید شما خالی است.");
        return;
    }

    const payload = {
        type: "ORDER",
        customer: { name, phone, table },
        items: cart,
        totalPrice: cart.reduce((sum, i) => sum + (i.price * i.count), 0)
    };

    // ارسال به آدرس سرور واسط شما
    try {
        const response = await fetch("/api/process-order.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        if(data.paymentUrl) {
            // هدایت به درگاه پرداخت
            window.location.href = data.paymentUrl;
        } else {
            alert("سفارش با موفقیت ثبت شد!");
            cart = [];
            updateCartBadge();
            document.getElementById("cartModal").style.display = "none";
        }
    } catch (e) {
        alert("خطا در برقراری ارتباط با سرور پرداخت.");
    }
}

// ثبت رزرو میز
async function handleReservation(e) {
    e.preventDefault();

    const payload = {
        type: "RESERVATION",
        name: document.getElementById("resName").value,
        phone: document.getElementById("resPhone").value,
        date: document.getElementById("resDate").value,
        time: document.getElementById("resTime").value,
        guests: document.getElementById("resGuests").value,
        occasion: document.getElementById("resOccasion").value
    };

    try {
        await fetch("/api/process-reservation.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        alert("رزرو شما ثبت شد و به باریستا اطلاع داده شد.");
        document.getElementById("reservationForm").reset();
    } catch (e) {
        alert("خطا در ثبت رزرو.");
    }
}

// ثبت نظر مشتریان
function addReview(){

    const nameInput = document.getElementById("reviewName");
    const textInput = document.getElementById("reviewText");
    const rateInput = document.getElementById("reviewRate");
    const reviewContainer = document.getElementById("reviewsContainer");


    const name = nameInput.value.trim();
    const text = textInput.value.trim();
    const rate = Number(rateInput.value);


    if(name === "" || text === ""){
        alert("لطفا نام و نظر خود را وارد کنید.");
        return;
    }


    const reviewCard = document.createElement("div");

    reviewCard.classList.add("review-card");


    reviewCard.innerHTML = `
        <h3>${name}</h3>
        <div class="stars">
            ${"⭐".repeat(rate)}
        </div>
        <p>${text}</p>
    `;


    reviewContainer.prepend(reviewCard);


    // پاک کردن فرم بعد از ثبت
    nameInput.value = "";
    textInput.value = "";
    rateInput.value = "5";


    alert("نظر شما با موفقیت ثبت شد ☕");
}