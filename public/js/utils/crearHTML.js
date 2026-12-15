function crearProductDestac(conten, datos) {
  const contenedor = document.querySelector(conten);

  if (!contenedor || !Array.isArray(datos)) return;

  contenedor.innerHTML = "";
  const fragmento = document.createDocumentFragment();

  datos.forEach((p) => {
    const producto = document.createElement("div");
    producto.className = "CardProducto";

    const nombre = p.nombre || "Ninguno";
    const imagen = p.publicUrl || "./public/icons/Images_web/poster.jpg";
    const precio = p.precio || 0;
    const id = p.id_producto || 0;

    producto.innerHTML = `
     <div class="img_product">
        <img src="${imagen}" alt="Producto" />
     </div>
            <div class="infoProducto">
              <div class="btnFavorito">
                <i class="fa-regular fa-heart"></i>
              </div>
              <h4>${nombre}</h4>
              <div class="calificacionProduct">
                <i class="fa-regular fa-star"></i>
                <i class="fa-regular fa-star"></i>
                <i class="fa-regular fa-star"></i>
                <i class="fa-regular fa-star"></i>
                <i class="fa-regular fa-star"></i>
                <p>(49)</p>
              </div>

              <div class="precio">
                <span class="precio">$${precio.toFixed(2)}</span>
              </div>

              <div class="btnAgregarCarrito">
                <button class="btnCarrito" data-id="${id}">
                  <span class="material-symbols-outlined">
                    add_shopping_cart
                  </span>
                </button>
              </div>
            </div>`;

    fragmento.appendChild(producto);
  });

  contenedor.appendChild(fragmento);
}

function crearCategsEnlaces(conten, datos) {
  const contenedor = document.querySelector(conten);

  if (!contenedor || !Array.isArray(datos)) return;

  contenedor.innerHTML = "";
  const fragmento = document.createDocumentFragment();

  datos.forEach((c) => {
    const categoria = document.createElement("section");

    const nombre = c.nombre || "Sin nombre";
    const imagen = c.publicUrl || "./public/icons/Images_web/poster.jpg";
    const id = c.id_categoria || 0;

    categoria.innerHTML = `
      <article class="categoria" data-id="${id}">
        <img
         src="${imagen}"
              alt="Imagen de categoría.."
        />
        <h4 class="title_categoria">${nombre}</h4>
      </article>
    `;

    fragmento.appendChild(categoria);
  });

  contenedor.appendChild(fragmento);
}

export { crearProductDestac, crearCategsEnlaces };
