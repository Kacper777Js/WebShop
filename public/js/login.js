const form = document.getElementById("loginForm");
const errorDiv = document.getElementById("error");

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value;

    if(!email || !password){
        errorDiv.innerText = "Wypełnij wszystkie pola!";
        return;
    }

    try {
        const res = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if(data.success){
            window.location.href = "/views/shop1.html";
        } else {
            errorDiv.innerText = data.message;
        }
    } catch(err){
        console.error(err);
        errorDiv.innerText = "Błąd serwera, spróbuj później";
    }
});
