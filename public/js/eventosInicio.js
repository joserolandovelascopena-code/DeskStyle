import { mostrarToast } from "../../admin/js/utils/toast.js";

let id_producto = null;
let id_categoria = null;

let productosEmemoria = [];

export function obtenerProductosEnMemoria(productos) {
  productosEmemoria = productos;
  console.log("Productos en memoria:", productosEmemoria);
}

const contenidoCentral = document.querySelector(".contenidoCentral");
const cuerpoProductos = document.querySelector(".productos");

cuerpoProductos.addEventListener("click", (event) => {
  const btnAgregarCarrito = event.target.closest(".btnCarrito");

  if (btnAgregarCarrito) {
    const idProducto = btnAgregarCarrito.dataset.id;
    console.log("Producto agregado al carrito:", idProducto);
    id_producto = idProducto;

    verProducto(id_producto);
    return;
  }
});

export function verProducto(id_producto) {
  const productos = productosEmemoria;
  const productoSeleccionado = productos.find(
    (p) => p.id_producto === parseInt(id_producto),
  );
  if (!id_producto) {
    mostrarToast(
      "Error:",
      "No se proporcionó un ID de producto válido.",
      "error",
    );
    return;
  }
  if (!productoSeleccionado) {
    mostrarToast(
      "Error:",
      "No se encontró el producto con el ID proporcionado.",
      "error",
    );
    return;
  }

  mostrarToast(
    "Producto seleccionado:",
    `Has seleccionado el producto: ${productoSeleccionado.nombre}`,
    "success",
  );
}

const venCuenta = document.querySelector(".ventanaCuenta_Menu");
const nombreUsuario = document.querySelectorAll(".nombre_usuario");
const correoUsuario = document.querySelectorAll(".correo_usuario");
const abrirVentaCuenta = document.getElementById("cuenta_usuario");
const cerrarVentanaCuenta = document.getElementById("cerrar_ventanaCuenta");

function enMemoriaDatosUsuario(datos) {
  if (!datos) {
    document.getElementById("btnRegistrarme").style.display = "flex";
    abrirVentaCuenta.style.display = "none";

    return;
  } else {
    abrirVentaCuenta.style.display = "flex";
    document.getElementById("btnRegistrarme").style.display = "none";
  }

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
