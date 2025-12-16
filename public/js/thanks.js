async function loadOrder(){
const params=new URLSearchParams(window.location.search);
const orderId=params.get("orderId");
if(!orderId){document.getElementById("orderDetails").innerHTML="<p>Nie znaleziono ID zamówienia.</p>";return;}

try{
const res=await fetch(`/api/order/${orderId}`);
const data=await res.json();
if(!data.success){document.getElementById("orderDetails").innerHTML="<p>Błąd pobierania zamówienia.</p>";return;}
const order=data.order;
const html=`
<p>ID zamówienia: ${order.id}</p>
<p>Dane do wysyłki:<br>
${order.customer_name}<br>
${order.customer_street}<br>
${order.customer_city}, ${order.customer_postcode}<br>
Telefon: ${order.customer_phone}</p>
<p>Produkty:</p>
<ul>
${order.cart.map(i=>`<li>${i.name} x ${i.quantity} = ${i.price*i.quantity} PLN</li>`).join("")}
</ul>
<p>Łączna kwota: ${order.total} PLN</p>
`;
document.getElementById("orderDetails").innerHTML=html;
}catch(err){console.error(err);document.getElementById("orderDetails").innerHTML="<p>Błąd pobierania zamówienia.</p>";}
}

loadOrder();