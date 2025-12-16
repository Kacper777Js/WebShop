// ==== Canvas particles ====
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const particles = [];
for (let i = 0; i < 80; i++) {
    particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 3 + 1,
        dx: (Math.random() - 0.5) * 1.5,
        dy: (Math.random() - 0.5) * 1.5
    });
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.x += p.dx;
        p.y += p.dy;
        if (p.x - p.r < 0 || p.x + p.r > canvas.width) p.dx *= -1;
        if (p.y - p.r < 0 || p.y + p.r > canvas.height) p.dy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = "white";
        ctx.fill();
    });
    requestAnimationFrame(animate);
}
animate();

// ==== Konto ====
const accountLink = document.getElementById("accountLink");
if (localStorage.getItem("loggedIn") !== "true") {
    accountLink.href = "/views/login.html";
} else {
    accountLink.href = "/views/account.html";
}

// ==== Dodaj do koszyka ====
const addButtons = document.querySelectorAll(".add-to-cart");
addButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        let cart = JSON.parse(localStorage.getItem("cart")) || [];
        const productDiv = btn.parentElement;
        const id = productDiv.dataset.id;
        const name = productDiv.querySelectorAll("p")[0].innerText;
        const price = parseFloat(productDiv.querySelectorAll("p")[1].innerText.replace(/[^\d.]/g, ''));

        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({id, name, price, quantity: 1});
        }

        localStorage.setItem("cart", JSON.stringify(cart));
        alert(`Dodano ${name} do koszyka!`);
    });
});
