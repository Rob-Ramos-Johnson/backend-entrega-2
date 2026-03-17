console.log("REALTIME.JS CARGADO");

const socket = io();
const productList = document.getElementById("productList");

// ESCUCHAR PRODUCTOS
socket.on("products", (products) => {
    productList.innerHTML = "";

    products.forEach(product => {
        const li = document.createElement("li");
        li.textContent = `${product.id} - ${product.title} - $${product.price}`;

        // BOTÓN ELIMINAR
        const btn = document.createElement("button");
        btn.textContent = "Eliminar";
        btn.addEventListener("click", () => {
            console.log(" DELETE FUNCIONANDO", product.id);
            socket.emit("deleteProduct", product.id);
        });

        li.appendChild(btn);
        productList.appendChild(li);
    });
});

// AGREGAR PRODUCTO
document.getElementById("productForm").addEventListener("submit", e => {
    e.preventDefault();

    const title = document.getElementById("title").value;
    const price = document.getElementById("price").value;

    const product = {
        id: Date.now().toString(),
        title,
        price
    };

    socket.emit("addProduct", product);

    // LIMPIAR FORM
    document.getElementById("title").value = "";
    document.getElementById("price").value = "";
});
