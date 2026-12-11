"use strict";

/* ========================================
   1. DATOS DE LOS ESTABLECIMIENTOS
======================================== */

const places = [
  {
    id: "feria-1",
    name: "Feria de ejemplo",
    type: "feria",
    products: ["frutas", "verduras"],
    x: 524,
    y: 140,
    route: "M500 480 L576 462 L551 285 L524 140",
    image: null,
  },
  {
    id: "negocio-1",
    name: "Granjas Ramirez",
    type: "negocio",
    products: ["frutas", "otros"],
    x: 425,
    y: 488,
    route: "M500 480 L425 488",
    image: "imagenes/granjas-ramirez.jpg",
    imageAlt: "Imagen representativa de productos agrícolas de Granjas Ramirez",
  },
  {
    id: "feria-2",
    name: "Feria de verduras",
    type: "feria",
    products: ["verduras"],
    x: 790,
    y: 680,
    route: "M500 480 L576 462 L600 621 L755 594 L790 680",
    image: null,
  },
  {
    id: "negocio-2",
    name: "Tienda de ejemplo",
    type: "negocio",
    products: ["otros"],
    x: 755,
    y: 360,
    route: "M500 480 L576 462 L563 394 L755 360",
    image: null,
  },
];

/* ========================================
   2. ELEMENTOS DEL HTML
======================================== */

const buttons = [...document.querySelectorAll(".filter-btn")];

const markerLayer = document.getElementById("markers");
const route = document.getElementById("route");
const status = document.getElementById("filter-status");
const info = document.getElementById("map-info");
const cards = document.getElementById("transport-cards");
const empty = document.getElementById("empty");

const transportTitle = document.getElementById("transport-title");

const breadcrumbBusiness = document.getElementById("breadcrumb-business");

const breadcrumbSeparator = document.getElementById("breadcrumb-separator");

const breadcrumbMap = document.getElementById("breadcrumb-map");

const mapSection = document.getElementById("mapa");

// Elementos del banner.

const businessBanner = document.getElementById("business-banner");

const businessBannerImage = document.getElementById("business-banner-image");

const svgNS = "http://www.w3.org/2000/svg";

let activeId = null;
let visiblePlaces = [...places];

/* ========================================
   3. CREACIÓN DE MARCADORES
======================================== */

for (const place of places) {
  const marker = document.createElementNS(svgNS, "g");

  marker.setAttribute("class", "marker");

  marker.setAttribute("transform", `translate(${place.x} ${place.y})`);

  marker.setAttribute("tabindex", "0");
  marker.setAttribute("role", "button");
  marker.setAttribute("aria-label", place.name);
  marker.setAttribute("aria-pressed", "false");

  marker.dataset.id = place.id;

  marker.innerHTML = `
        <path
            class="pin"
            d="M0 7C-5 0-17-9-17-22a17 17 0 0 1 34 0C17-9 5 0 0 7Z"
        />

        <circle
            class="pin-center"
            cx="0"
            cy="-22"
            r="5"
        />
    `;

  marker.addEventListener("click", function () {
    selectPlace(place.id);
  });

  marker.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      selectPlace(place.id);
    }
  });

  markerLayer.append(marker);
}

/* ========================================
   4. R47 - BREADCRUMBS DEL NEGOCIO
   PRIMER CRITERIO DE ACEPTACIÓN
======================================== */

function updateBreadcrumb(place) {
  if (place) {
    breadcrumbBusiness.textContent = place.name;

    breadcrumbBusiness.hidden = false;

    breadcrumbSeparator.hidden = false;

    breadcrumbMap.removeAttribute("aria-current");
  } else {
    breadcrumbBusiness.textContent = "";

    breadcrumbBusiness.hidden = true;

    breadcrumbSeparator.hidden = true;

    breadcrumbMap.setAttribute("aria-current", "location");
  }
}

/* ========================================
   5. R47 - BANNER DEL NEGOCIO
   TERCER Y CUARTO CRITERIO
======================================== */

function updateBanner(place) {
  // Ocultar el banner cuando no existe
  // un establecimiento con imagen.

  if (!place || !place.image) {
    businessBanner.hidden = true;

    return;
  }

  // Cargar la imagen representativa.

  businessBannerImage.setAttribute("src", place.image);

  businessBannerImage.setAttribute("alt", place.imageAlt);

  // Mostrar el banner.

  businessBanner.hidden = false;
}

// Ocultar el banner si la imagen no carga.

businessBannerImage.addEventListener("error", function () {
  businessBanner.hidden = true;

  console.warn("No se pudo cargar la imagen del negocio.");
});

/* ========================================
   6. SELECCIÓN DEL ESTABLECIMIENTO
======================================== */

function selectPlace(id) {
  const place = visiblePlaces.find(function (item) {
    return item.id === id;
  });

  activeId = place ? place.id : null;

  // Actualizar breadcrumbs.

  updateBreadcrumb(place);

  // Actualizar banner.

  updateBanner(place);

  // Actualizar marcadores.

  for (const marker of markerLayer.children) {
    marker.setAttribute("aria-pressed", String(marker.dataset.id === activeId));
  }

  // Mostrar u ocultar información.

  route.style.display = place ? "" : "none";

  info.hidden = !place;

  cards.hidden = !place;

  transportTitle.hidden = !place;

  empty.hidden = visiblePlaces.length !== 0;

  // Actualizar datos del establecimiento.

  if (place) {
    route.setAttribute("d", place.route);

    document.getElementById("place-name").textContent = place.name;

    document.getElementById("place-details").textContent = place.products
      .map(function (product) {
        return product.charAt(0).toUpperCase() + product.slice(1);
      })
      .join(", ");
  }
}

/* ========================================
   7. OBTENER FILTROS SELECCIONADOS
======================================== */

function chosen(group) {
  return buttons

    .filter(function (button) {
      return (
        button.dataset.group === group &&
        button.getAttribute("aria-pressed") === "true"
      );
    })

    .map(function (button) {
      return button.dataset.value;
    });
}

/* ========================================
   8. APLICAR FILTROS
======================================== */

function applyFilters() {
  const types = chosen("type");

  const products = chosen("product");

  // Filtrar establecimientos.

  visiblePlaces = places.filter(function (place) {
    const matchesType = types.length === 0 || types.includes(place.type);

    const matchesProduct =
      products.length === 0 ||
      place.products.some(function (product) {
        return products.includes(product);
      });

    return matchesType && matchesProduct;
  });

  // Actualizar marcadores visibles.

  for (const marker of markerLayer.children) {
    const show = visiblePlaces.some(function (place) {
      return place.id === marker.dataset.id;
    });

    marker.style.display = show ? "" : "none";

    marker.setAttribute("tabindex", show ? "0" : "-1");

    marker.setAttribute("aria-hidden", String(!show));
  }

  // Mantener la selección cuando sea posible.

  const keepSelection = visiblePlaces.some(function (place) {
    return place.id === activeId;
  });

  if (keepSelection) {
    selectPlace(activeId);
  } else {
    selectPlace(null);
  }

  // Actualizar mensaje informativo.

  status.textContent = `${visiblePlaces.length} de ${places.length} establecimientos de ejemplo visibles.`;
}

/* ========================================
   9. BOTONES DE FILTROS
======================================== */

buttons.forEach(function (button) {
  button.addEventListener("click", function () {
    const selected = button.getAttribute("aria-pressed") === "true";

    button.setAttribute("aria-pressed", String(!selected));

    status.textContent =
      "Selección pendiente. Pulsa Aplicar para actualizar el mapa.";
  });
});

/* ========================================
   10. BOTÓN APLICAR
======================================== */

document.getElementById("apply").addEventListener("click", applyFilters);

/* ========================================
   11. RESTABLECER FILTROS
======================================== */

document.getElementById("reset").addEventListener("click", function () {
  buttons.forEach(function (button) {
    button.setAttribute("aria-pressed", "false");
  });

  activeId = null;

  applyFilters();

  status.textContent =
    "Filtros restablecidos. Mostrando todos los establecimientos de ejemplo.";
});

/* ========================================
   12. R47 - REGRESAR AL MAPA
   SEGUNDO CRITERIO DE ACEPTACIÓN
======================================== */

function returnToMap(event) {
  event.preventDefault();

  // Quitar la selección del negocio.
  // También se oculta el banner.

  selectPlace(null);

  // Actualizar mensaje.

  status.textContent = `Vista general del mapa. ${visiblePlaces.length} establecimientos visibles.`;

  // Regresar a la sección del mapa.

  mapSection.focus({
    preventScroll: true,
  });

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  mapSection.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",

    block: "start",
  });
}

// Activar la opción Mapa del breadcrumb.

breadcrumbMap.addEventListener("click", returnToMap);

// Activar MAPA del menú principal.

document
  .querySelector('.nav a[href="#mapa"]')
  .addEventListener("click", returnToMap);

/* ========================================
   13. NEGOCIO INICIAL
======================================== */

// Mostrar Granjas Ramirez y su banner
// al cargar la página.

selectPlace("negocio-1");
