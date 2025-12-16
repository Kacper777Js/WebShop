    const addButtons = document.querySelectorAll(".add");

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