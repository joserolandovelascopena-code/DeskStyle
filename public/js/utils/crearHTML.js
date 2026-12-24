import { estadoVacio } from "./utils.js";

function crearProductDestac(conten, datos, esGuardado) {
  const contenedor = document.querySelector(conten);

  if (!contenedor || !Array.isArray(datos)) return;

  contenedor.innerHTML = "";

  if (datos.length === 0) {
    const estadoVacioResultado = new estadoVacio(conten);

    estadoVacioResultado.crearElementosHtml(
      "No hay productos disponibles",
      "En este momento no tenemos productos para mostrar. Intenta nuevamente más tarde.",
      "Volver a cargar",
      "recargar",
      2,
      () => {
        location.reload();
      },
    );

    return;
  }

  const fragmento = document.createDocumentFragment();

  datos.forEach((p) => {
    const guardado = esGuardado.find(
      (product) => product === Number(p.id_producto),
    );

    const iconoGiuardado = {
      solido: "fa-solid fa-heart",
      regular: "fa-regular fa-heart",
      claseActiva: "guardado_prod",
    };

    let claseFinal = iconoGiuardado.regular;

    if (guardado) {
      claseFinal = `${iconoGiuardado.solido} ${iconoGiuardado.claseActiva}`;
    }

    const producto = document.createElement("div");
    producto.className = "CardProducto";

    const nombre = p.nombre || "Ninguno";
    const imagen = p.publicUrl || "./public/icons/Images_web/poster.jpg";
    const precio = p.precio || 0;
    const id = p.id_producto || 0;

    producto.innerHTML = `
      <div class="img_product">
        <img src="${imagen}" alt="${nombre}" />
      </div>

      <div class="infoProducto">
        <div class="btnFavorito">
          <i data-id="${id}" class="${claseFinal} iconoGuardar"></i>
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
      </div>
    `;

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

function rendirizarOpcionesCategorias(cont, datos) {
  const contenedor = document.querySelector(cont);
  if (!contenedor || !Array.isArray(datos)) return;

  const fragmento = document.createDocumentFragment();
  contenedor.innerHTML = "";
  datos.forEach((e) => {
    const opcion = document.createElement("div");
    opcion.className = `op_desgableCateg`;
    opcion.dataset.categ = e.id_categoria;
    opcion.innerHTML = `
      <span class="material-symbols-outlined">
        check_circle
      </span>
    ${e.nombre}`;

    fragmento.appendChild(opcion);
  });
  contenedor.appendChild(fragmento);
}

function renderizarProducto(cont, producto, esGuardado) {
  const contenedor = document.querySelector(cont);

  if (!cont || !producto || !contenedor) return;

  const nombre = producto.nombre || "Ninguno";
  const precio = producto.precio.toFixed(2) || 0.0;
  const imagen = producto.publicUrl || "./public/icons/Images_web/poster.jpg";
  const descripcion = producto.descripcion || "Sin descripción";
  const categoria = producto.categoria.nombre || "Sin categoría";
  const stock = producto.stock || 0;
  const id = producto.id_producto || 0;

  const detalle = producto.detalle?.[0] || {};

  const material = detalle.material || "Sin material especificado";
  const alto = detalle.alto || 0;
  const ancho = detalle.ancho || 0;
  let guardadoTexto = "Guardar producto";

  if (esGuardado.length > 0) {
    guardadoTexto = "Producto guardado";
  }

  contenedor.innerHTML = `
    <section class="VerProducto">
    <div class="vpProducto-contenedor">
            <!-- Galería de imágenes -->
            <div class="vpProducto-galeria">
              <button
                class="vpProducto-flecha vpProducto-flechaAnterior"
                aria-label="Imagen anterior"
              >
                <span class="material-symbols-outlined">chevron_left</span>
              </button>

              <div class="vpProducto-imagenPrincipal">
                <img
                  id="vpProducto-imagenActiva"
                  src="${imagen}"
                  alt="Imagen del producto"
                />
              </div>

              <button
                class="vpProducto-flecha vpProducto-flechaSiguiente"
                aria-label="Imagen siguiente"
              >
                <span class="material-symbols-outlined">chevron_right</span>
              </button>

              <div class="vpProducto-miniaturas">
                <button class="vpProducto-miniatura vpProducto-miniaturaActiva">
                  <img
                    src="./public/icons/Images_web/poster.jpg"
                    alt="Vista 1"
                  />
                </button>
                <button class="vpProducto-miniatura">
                  <img
                    src="./public/icons/Images_web/poster.jpg"
                    alt="Vista 2"
                  />
                </button>
                <button class="vpProducto-miniatura">
                  <img
                    src="./public/icons/Images_web/poster.jpg"
                    alt="Vista 3"
                  />
                </button>
              </div>
            </div>

            <!-- Información del producto -->
            <div class="vpProducto-informacion">
              <span class="vpProducto-etiqueta">Producto destacado</span>

              <h2 id="vpProducto-nombre">${nombre}</h2>

              <div class="vpProducto-calificacion">
                <span class="material-symbols-outlined">star</span>
                <span class="material-symbols-outlined">star</span>
                <span class="material-symbols-outlined">star</span>
                <span class="material-symbols-outlined">star</span>
                <span class="material-symbols-outlined">star_half</span>
                <span class="vpProducto-puntuacion">4.8</span>
                <span class="vpProducto-totalResenas">(90 reseñas)</span>
              </div>

              <div class="vpProducto-precio">
                <strong id="vpProducto-precioActual">$${precio}</strong>
                <del id="vpProducto-precioAnterior">$5.50</del>
                <span class="vpProducto-descuento">Ahorra $2.00</span>
              </div>

              <p class="vpProducto-descripcion">
                ${descripcion}
              </p>

              <div class="vpProducto-caracteristicas">
                <div class="vpProducto-caracteristica">
                  <span class="material-symbols-outlined">category</span>
                  <p><strong>Material:</strong> ${material}</p>
                </div>

                <div class="vpProducto-caracteristica">
                  <span class="material-symbols-outlined">straighten</span>
                  <p><strong>Dimensiones:</strong> ${alto} x ${ancho} cm</p>
                </div>

                <div class="vpProducto-caracteristica">
                  <span class="material-symbols-outlined">inventory_2</span>
                  <p><strong>En inventario:</strong> ${stock} unidades</p>
                </div>

                <div class="vpProducto-caracteristica">
                  <span class="material-symbols-outlined">shopping_bag</span>
                  <p><strong>Categoría:</strong> ${categoria}</p>
                </div>

                <div class="vpProducto-caracteristica">
                  <span class="material-symbols-outlined">apartment</span>
                  <p><strong>Marca:</strong> ${producto.marca}</p>
                </div>
              </div>
            </div>

            <!-- Panel de compra -->
            <aside class="vpProducto-compra">
              <div class="vpProducto-compraEncabezado">
                <strong id="vpProducto-precioCompra">$${precio}</strong>
                <span class="vpProducto-estadoStock">En stock: ${stock}</span>
              </div>

              <label class="vpProducto-labelCantidad">Cantidad:</label>

              <div class="vpProducto-controlCantidad">
               <button
                  id="disminuir-cantidad"
                  type="button"
                  aria-label="Disminuir cantidad"
                >
                  <span class="material-symbols-outlined"> remove </span>
                </button>

                <p id="vpProducto-cantidad">1</p>

                <button
                  id="aumentar-cantidad"
                  type="button"
                  aria-label="Aumentar cantidad"
                >
                  <span class="material-symbols-outlined"> add </span>
                </button>
              </div>

              <button class="vpProducto-btnPedido">
                <span class="material-symbols-outlined">shopping_cart</span>
                Hacer pedido
              </button>

              <button data-id="${id}" class="vpProducto-btnFavorito ${esGuardado}">
                <span class="material-symbols-outlined">add</span>
               ${guardadoTexto}
              </button>

              <div class="vpProducto-avisoStock">
                <span class="material-symbols-outlined"
                  >notifications_active</span
                >
                <div>
                  <strong>¡Date prisa!</strong>
                  <p>Quedan solo ${stock} unidades disponibles.</p>
                </div>
              </div>
            </aside>

            <!-- Comentarios -->
            <div class="vpProducto-comentarios">
              <h3>Comentarios</h3>

              <article class="vpProducto-resena">
                <div class="vpProducto-resenaUsuario">
                  <img
                    src="./public/icons/Images_web/sin_foto_perfil.jpg  "
                    alt="Usuario"
                  />
                  <div>
                    <strong>Carlos Alberto</strong>
                    <div class="vpProducto-resenaEstrellas">
                      ★★★★★
                      <span>12 de junio de 2026</span>
                    </div>
                  </div>
                </div>

                <p class="vpProducto-textoResena">
                  El producto tiene una excelente calidad y un acabado muy
                  bonito. Cumple perfectamente con lo esperado.
                </p>

                <div class="vpProducto-resenaUtilidad">
                  <span>¿Te resultó útil?</span>
                  <button>Sí</button>
                  <button>No</button>
                </div>
              </article>
            </div>

            <!-- Opiniones generales -->
            <aside class="vpProducto-opiniones">
              <h3>Opiniones de clientes</h3>

              <div class="vpProducto-resumenCalificacion">
                <strong>4.8</strong>
                <div class="vpProducto-estrellasGrandes">★★★★☆</div>
              </div>
              <p class="vpProducto-totalOpiniones">Basado en 0 opiniones</p>
              <button class="vpProducto-btnResena">Agrega una reseña</button>
            </aside>
          </div>
   </section>

     <section class="list_productos">
          <div class="encabezado">
         <h3>Productos que podrian interezarte</h3>

            <div class="btnVerTodos">
              Ver todos
              <span class="material-symbols-outlined"> trending_flat </span>
            </div>
          </div>
          <article class="productos">
          </article>
      </section>
          `;
}

function renderizarInicio() {
  return `
     <section class="banner_info">
          <article class="banner">
            <aside class="info_baner">
              <h1>
                Decora tu espacio, expresa tu
                <strong id="colorTex">estilo.</strong>
              </h1>
              <p>
                Encuentra todo lo que necesitas para transformar tu escritorio,
                habitación u oficina.
              </p>
              <div class="btnsOpcio_banner">
                <button class="btnBannerPage_Product">
                  Ver productos
                  <span class="material-symbols-outlined"> trending_flat </span>
                </button>
                <button class="btnBannerPage_Nov">
                  Novedades
                  <span class="material-symbols-outlined"> newsstand </span>
                </button>
              </div>
            </aside>
            <aside class="images_banner">
              <img
                src="./public/icons/Images_web/banner_1.png"
                alt="Carrusel productos"
                loading="lazy"
              />
            </aside>
          </article>
        </section>
        <main class="menu_categorias">
        </main>
        <section class="list_productos">
          <div class="encabezado">
            <h3>Productos destacados</h3>

            <div class="btnVerTodos">
              Ver todos
              <span class="material-symbols-outlined"> trending_flat </span>
            </div>
          </div>
          <article class="productos">
          </article>
        </section>
  `;
}

function crearContProductosGuardos(conten, datos) {
  const contenedor = document.querySelector(conten);
  if (!contenedor || !Array.isArray(datos)) return;
  contenedor.innerHTML = "";

  contenedor.innerHTML = `
     <section class="listCompra_guardada ">
          <div class="header_listcg">
            <span
              style="font-size: 40px"
              class="material-symbols-outlined icono_listcg"
            >
              bookmark
            </span>
            <div class="info_header_listcg">
              <h3>Tu lista de compras</h3>
              <p>
                En esta sección encontrarás los productos que guardastes para
                ver o comprar más tarde.
              </p>

              <div class="menu_lista_guardado">
                <div class="opciones_vista_guardado">
                  <span class="titulo_vista_guardado">Vista:</span>

                  <div class="botones_vista_guardado">
                    <!-- Vista de cuadrícula -->
                    <button
                      type="button"
                      class="btn_vista_guardado activo"
                      id="btnCuadriV"
                      data-vista="cuadricula"
                      title="Vista de cuadrícula"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                        <rect x="14" y="14" width="7" height="7" rx="1" />
                      </svg>

                      <span>Cuadrícula</span>
                    </button>

                    <!-- Vista de lista -->
                    <button
                      type="button"
                      class="btn_vista_guardado"
                      id="btnListaV"
                      data-vista="lista"
                      title="Vista de lista"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <line x1="9" y1="6" x2="21" y2="6" />
                        <line x1="9" y1="12" x2="21" y2="12" />
                        <line x1="9" y1="18" x2="21" y2="18" />
                        <circle cx="4" cy="6" r="1" />
                        <circle cx="4" cy="12" r="1" />
                        <circle cx="4" cy="18" r="1" />
                      </svg>

                      <span>Lista</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <h4 style="margin: 10px 0">Productos guardados</h4>
          <div class="guardos_listcg cuadricula"></div>
        </section>`;

  renderizarProductosGuardados(".guardos_listcg", datos);
}

function renderizarProductosGuardados(conten, datos) {
  const contenedor = document.querySelector(conten);

  if (!contenedor || !Array.isArray(datos)) return;

  contenedor.innerHTML = "";

  if (datos.length === 0) {
    const estado = new estadoVacio(".contenidoCentral");

    estado.crearElementosHtml(
      "No tienes productos guardados",
      "Agrega productos a tu lista para encontrarlos fácilmente.",
      "Ver productos",
      "verProductos",
      1,
      () => {
        location.reload();
      },
    );
    return;
  }

  // EXISTEN PRODUCTOS
  const fragmento = document.createDocumentFragment();

  datos.forEach((p) => {
    const producto = document.createElement("article");
    producto.className = "producto_guarado";

    const nombre = p.producto.nombre || "Sin nombre";
    const imagen =
      p.producto.publicUrl || "./public/icons/Images_web/poster.jpg";
    const id = p.id_guardado || 0;
    const id_producto = p.id_producto || 0;
    const descripcion = p.producto.descripcion || "Sin descripción";
    const fecha = formatearFecha(p.registrado) || "Sin fecha";
    const precio = p.producto.precio.toFixed(2) || 0.0;

    producto.innerHTML = `
   
              <img src="${imagen}" alt="${nombre}" />

              <div class="contenidoGuard_targeta">
                <div class="btnGuardarProd">
                  <p>Guardado: ${fecha}</p>
                  <i class="fa-solid fa-heart guardActivo"></i>
                </div>
                <div>
                  <h4 style="margin-bottom: 4px">${nombre}</h4>

                  <p class="descrip_Guardado" style="margin-bottom: 4px">
                    ${descripcion}
                  </p>

                  <div class="calificacionProduct_guardado">
                    <i class="fa-regular fa-star"></i>
                    <i class="fa-regular fa-star"></i>
                    <i class="fa-regular fa-star"></i>
                    <i class="fa-regular fa-star"></i>
                    <i class="fa-regular fa-star"></i>
                    <p>(49)</p>
                  </div>

                  <p class="precio_Guardado">$${precio}</p>
                </div>
                <div class="btnsAccionesGd">
                  <button class="btnElimGuardado" data-id="${id}">
                    <span class="material-symbols-outlined">delete</span>
                    Eliminar
                  </button>

                  <button
                    class="agregarCarritoGuardado"
                    data-id="${id_producto}"
                  >
                    <span class="material-symbols-outlined">shopping_cart</span>
                    Agregar al carrito
                  </button>
                </div>
              </div>
     
    `;

    fragmento.appendChild(producto);
  });

  contenedor.appendChild(fragmento);
}

function formatearFecha(fecha) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(fecha));
}

export {
  crearProductDestac,
  crearCategsEnlaces,
  rendirizarOpcionesCategorias,
  renderizarProducto,
  renderizarInicio,
  crearContProductosGuardos,
};
