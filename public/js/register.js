const form = document.getElementById("registerForm");
const errorDiv = document.getElementById("error");

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value;
    const confirm = form.confirm.value;

    if(!email || !password || !confirm){
        errorDiv.innerText = "Wypełnij wszystkie pola!";
        return;
    }
    if(password !== confirm){
        errorDiv.innerText = "Hasła nie są takie same!";
        return;
    }

    try {
        const res = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if(data.success){
            alert("Konto utworzone! Możesz się zalogować.");
            window.location.href = "/views/login.html";
        } else {
            errorDiv.innerText = data.message;
        }
    } catch(err){
        console.error(err);
        errorDiv.innerText = "Błąd serwera, spróbuj później";
    }
});
