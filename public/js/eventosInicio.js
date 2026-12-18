import { store } from "./index.js";
import { mostrarToast } from "../../admin/js/utils/toast.js";
import { renderizarProducto, renderizarInicio } from "./utils/crearHTML.js";
import { loader_tienda, volverAlInicio } from "./utils/utils.js";
import { supabase } from "../../db/supabase.js";

let id_producto = null;
let id_categoria = null;
let enInventarioProducto = null;
let precioCarrito = null;

let productosEmemoria = [];
const loaderTienda = new loader_tienda(".loaderGoogle");
const loaderPantalla = new loader_tienda(".loaderLayout");

export function obtenerProductosEnMemoria(productos) {
  productosEmemoria = productos;
  console.log("Productos en memoria:", productosEmemoria);
}

const contenidoCentral = document.querySelector(".contenidoCentral");

const btnVolver_vp = document.getElementById("btnVolver_vp");

btnVolver_vp.addEventListener("click", () => {
  const estrunctura = renderizarInicio();
  contenidoCentral.innerHTML = estrunctura;
  store.storeInit();
  btnVolver_vp.classList.remove("mostrar");
});

contenidoCentral.addEventListener("click", (event) => {
  const btnAgregarCarrito = event.target.closest(".btnCarrito");

  if (!btnAgregarCarrito) return;

  loaderTienda.mostrarLoader();
  loaderPantalla.mostrarLoader();

  const idProducto = btnAgregarCarrito.dataset.id;

  id_producto = idProducto;

  abrirProducto(id_producto);

  btnVolver_vp.classList.add("mostrar");
  document.getElementById("btn_categorias")?.classList.add("ocultar");
});

export function abrirProducto(id_producto) {
  const productos = productosEmemoria;

  if (!id_producto) {
    mostrarToast(
      "Error:",
      "No se proporcionó un ID de producto válido.",
      "error",
    );
    return;
  }

  const productoSeleccionado = productos.find(
    (p) => p.id_producto === parseInt(id_producto),
  );

  // Validar antes de acceder a sus propiedades
  if (!productoSeleccionado) {
    mostrarToast("Error:", "No se encontró el producto solicitado.", "error");
    return;
  }

  console.log("Producto seleccionado:", productoSeleccionado);

  // Construir el nuevo HTML
  renderizarProducto(".contenidoCentral", productoSeleccionado);

  // Crear una nueva instancia para el producto seleccionado
  precioCarrito = new CalcularPrecioCarrito(
    "aumentar-cantidad",
    "disminuir-cantidad",
    "vpProducto-cantidad",
    "vpProducto-precioCompra",
    productoSeleccionado.precio,
    productoSeleccionado.stock,
  );

  store.cargarProductosRecomendados(productoSeleccionado.categoria.nombre);

  volverAlInicio();
}

class CalcularPrecioCarrito {
  constructor(btnMas, btnMenos, textoCant_P, total_dinero, precio, inventario) {
    this.precio = Number(precio) || 0;
    this.inventario = Number(inventario) || 0;

    this.cantProduct = this.inventario > 0 ? 1 : 0;

    this.btnMas = document.getElementById(btnMas);
    this.btnMenos = document.getElementById(btnMenos);
    this.textoCant_P = document.getElementById(textoCant_P);
    this.total_dinero = document.getElementById(total_dinero);

    this.inicializar();
  }

  inicializar() {
    if (
      !this.btnMas ||
      !this.btnMenos ||
      !this.textoCant_P ||
      !this.total_dinero
    ) {
      console.error("No se encontraron los elementos del carrito.");
      return;
    }

    this.btnMas.addEventListener("click", () => {
      this.agregarProductos();
    });

    this.btnMenos.addEventListener("click", () => {
      this.quitarProductos();
    });

    this.actualizarInterfaz();
  }

  calcularTotal() {
    return this.precio * this.cantProduct;
  }

  agregarProductos() {
    if (this.cantProduct >= this.inventario) {
      mostrarToast(
        "Inventario:",
        "No hay más unidades disponibles.",
        "warning",
      );
      return;
    }

    this.cantProduct++;
    this.actualizarInterfaz();
  }

  quitarProductos() {
    if (this.cantProduct <= 1) return;

    this.cantProduct--;
    this.actualizarInterfaz();
  }

  actualizarInterfaz() {
    this.textoCant_P.textContent = this.cantProduct;

    this.total_dinero.textContent = `$${this.calcularTotal().toFixed(2)}`;

    this.btnMas.disabled = this.cantProduct >= this.inventario;

    this.btnMenos.disabled = this.cantProduct <= 1;
  }
}

const venCuenta = document.querySelector(".ventanaCuenta_Menu");
const nombreUsuario = document.querySelectorAll(".nombre_usuario");
const correoUsuario = document.querySelectorAll(".correo_usuario");
const abrirVentaCuenta = document.getElementById("cuenta_usuario");
const cerrarVentanaCuenta = document.getElementById("cerrar_ventanaCuenta");
const avatarUsuario = document.getElementById("avatar_usuario");

async function configurarFotoPerfil(datosUsuario) {
  const rutaGuardada = String(datosUsuario?.url_img || "").trim();

  let urlFoto = "";

  if (rutaGuardada) {
    if (/^https?:\/\//i.test(rutaGuardada)) {
      urlFoto = rutaGuardada;
    } else {
      urlFoto = supabase.storage.from("usuarios").getPublicUrl(rutaGuardada)
        .data.publicUrl;
    }
  }

  if (!urlFoto) {
    const { data } = await supabase.auth.getSession();

    const metadata = data?.session?.user?.user_metadata || {};

    urlFoto = metadata.avatar_url || metadata.picture || "";
  }

  if (avatarUsuario) {
    if (urlFoto) {
      avatarUsuario.src = urlFoto;
      avatarUsuario.alt = "Foto de perfil";
    } else {
      avatarUsuario.src = "./public/icons/Images_web/sin_foto_perfil.jpg";
    }
  }
}

function enMemoriaDatosUsuario(datos) {
  if (!datos) {
    document.getElementById("btnIniciarSesion").style.display = "flex";
    document.getElementById("btnRegistrarme").style.display = "flex";
    abrirVentaCuenta.style.display = "none";

    return;
  } else {
    abrirVentaCuenta.style.display = "flex";
    document.getElementById("btnIniciarSesion").style.display = "none";
    document.getElementById("btnRegistrarme").style.display = "none";
  }

  abrirVentaCuenta.style.display = "flex";
  document.getElementById("btnRegistrarme").style.display = "none";

  configurarFotoPerfil(datos);

  nombreUsuario.forEach((elemento) => {
    elemento.textContent = datos.nombre || "Nombre no disponible";
  });

  correoUsuario.forEach((elemento) => {
    elemento.textContent = datos.correo || "Correo no disponible";
  });
}

venCuenta.addEventListener("click", (event) => {
  if (event.target === venCuenta) {
    venCuenta.classList.remove("mostrar");
  }
});

abrirVentaCuenta.addEventListener("click", () => {
  venCuenta.classList.add("mostrar");
});

cerrarVentanaCuenta.addEventListener("click", () => {
  venCuenta.classList.remove("mostrar");
});

const headerFlotante = document.querySelector(".menu_flotante");
let timer;
window.addEventListener("scroll", () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (window.scrollY > 100) {
      headerFlotante.classList.add("show");
    } else if (window.scrollY <= 100) {
      headerFlotante.classList.remove("show");
    }
  });
});

enMemoriaDatosUsuario();

export { enMemoriaDatosUsuario };
