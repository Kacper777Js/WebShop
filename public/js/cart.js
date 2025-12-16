const accountLink = document.getElementById("accountLink");
if(localStorage.getItem("loggedIn")==="true") accountLink.href="account.html";
else accountLink.href="login.html";

let cart = JSON.parse(localStorage.getItem("cart"))||[];

function renderCart(){
const tbody=document.getElementById("cartItems");
tbody.innerHTML="";
let total=0;
cart.forEach((item,index)=>{
let itemTotal=(item.price*item.quantity).toFixed(2);
total+=parseFloat(itemTotal);
const row=document.createElement("tr");
row.innerHTML=`
<td>${item.name}</td>
<td>${item.price.toFixed(2)} PLN</td>
<td><button class="decrease" data-index="${index}">-</button>${item.quantity}<button class="increase" data-index="${index}">+</button></td>
<td>${itemTotal} PLN</td>
<td><button class="remove" data-index="${index}">Usuń</button></td>
`;
tbody.appendChild(row);
});
document.getElementById("total").textContent=total.toFixed(2);

document.querySelectorAll(".increase").forEach(btn=>btn.addEventListener("click",()=>{cart[btn.dataset.index].quantity++;saveAndRender();}));
document.querySelectorAll(".decrease").forEach(btn=>btn.addEventListener("click",()=>{let i=btn.dataset.index;if(cart[i].quantity>1)cart[i].quantity--;else cart.splice(i,1);saveAndRender();}));
document.querySelectorAll(".remove").forEach(btn=>btn.addEventListener("click",()=>{cart.splice(btn.dataset.index,1);saveAndRender();}));
}

function saveAndRender(){localStorage.setItem("cart",JSON.stringify(cart));renderCart();}
renderCart();

const orderBtn=document.querySelector(".order");
const modal=document.getElementById("orderModal");
const closeBtn=modal.querySelector(".close");
const orderForm=document.getElementById("orderForm");

orderBtn.addEventListener("click",()=>modal.style.display="block");
closeBtn.addEventListener("click",()=>modal.style.display="none");
window.addEventListener("click",(e)=>{if(e.target===modal)modal.style.display="none";});

orderForm.addEventListener("submit",async e=>{
e.preventDefault();
const formData=new FormData(orderForm);
const customer=Object.fromEntries(formData.entries());
if(cart.length===0){alert("Koszyk jest pusty!");return;}
const order={customer,cart,total:document.getElementById("total").textContent};
try{
const res=await fetch("/api/order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(order)});
const data=await res.json();
if(data.success){
alert("Zamówienie zapisane! ID: "+data.orderId);
localStorage.removeItem("cart");
modal.style.display="none";
window.location.href=`/views/thanks.html?orderId=${data.orderId}`;
}else alert("Błąd: "+data.message);
}catch(err){console.error(err);alert("Błąd serwera");}
});