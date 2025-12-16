    if (localStorage.getItem("loggedIn") !== "true") {
        window.location.href = "login.html";
    }


    const email = localStorage.getItem("userEmail");
    document.getElementById("userEmail").textContent = email;


    document.getElementById("logout").addEventListener("click", () => {
        localStorage.clear();
        window.location.href = "login.html";
    });