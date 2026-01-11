// ===============================
// Selectores DOM
// ===============================
const formBusqueda = document.querySelector("#form-busqueda");
const inputIngrediente = document.querySelector("#input-ingrediente");
const contenedorResultados = document.querySelector("#resultados");
const contenedorEstado = document.querySelector("#estado");

// ===============================
// Config API
// ===============================
const API_BASE = "https://www.themealdb.com/api/json/v1/1";

// ===============================
// Helpers UI
// ===============================
const limpiarResultados = () => {
  contenedorResultados.innerHTML = "";
};

const limpiarEstado = () => {
  contenedorEstado.innerHTML = "";
};

const mostrarCargando = () => {
  contenedorEstado.innerHTML = `
    <div class="alert alert-secondary d-inline-block mb-0" role="alert">
      Buscando recetas...
    </div>
  `;
};

const mostrarInfo = (mensaje) => {
  contenedorEstado.innerHTML = `
    <div class="alert alert-info d-inline-block mb-0" role="alert">
      ${mensaje}
    </div>
  `;
};

const mostrarError = (mensaje) => {
  contenedorEstado.innerHTML = `
    <div class="alert alert-danger d-inline-block mb-0" role="alert">
      ${mensaje}
    </div>
  `;
};

// ===============================
// API: Buscar recetas por ingrediente (HU-04)
// Endpoint: filter.php?i=
// ===============================
const buscarRecetasPorIngrediente = async (ingrediente) => {
  const ingredienteSeguro = encodeURIComponent(ingrediente.trim());
  const url = `${API_BASE}/filter.php?i=${ingredienteSeguro}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al consultar TheMealDB.`);
  }

  const data = await response.json();
  return data; // { meals: [...] } o { meals: null }
};

// ===============================
// Render de Cards (HU-05)
// Replica EXACTAMENTE tu card: clases y estructura
// Nota: TheMealDB filter no trae descripción.
// Usamos un texto breve consistente con el diseño.
// ===============================
const crearCardHTML = (meal, ingrediente) => {
  // Destructuring (HU-05)
  const { idMeal, strMeal, strMealThumb } = meal;

  return `
    <div class="col-12 col-md-6 col-lg-4">
      <div class="card h-100 shadow-sm">
        <img
          src="${strMealThumb}"
          class="card-img-top"
          alt="${strMeal}"
        />
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${strMeal}</h5>
          <p class="card-text flex-grow-1">
            Receta encontrada usando el ingrediente: <strong>${ingrediente}</strong>.
          </p>
          <a href="#" class="btn btn-primary mt-2 disabled" aria-disabled="true">
            Ver receta
          </a>
        </div>
      </div>
    </div>
  `;
};

const renderizarRecetas = (meals, ingrediente) => {
  // HU-05: limpiar resultados previos
  limpiarResultados();

  const html = meals.map((meal) => crearCardHTML(meal, ingrediente)).join("");
  contenedorResultados.innerHTML = html;
};

// ===============================
// Handler principal (HU-04, HU-05, HU-06)
// ===============================
const manejarBusqueda = async (event) => {
  // HU-04: prevenir recarga
  event.preventDefault();

  const ingrediente = inputIngrediente.value.trim();

  // Guardrails básicos
  if (!ingrediente) {
    limpiarResultados();
    mostrarInfo("Por favor, ingresa un ingrediente para buscar.");
    return;
  }

  // Preparar UI
  limpiarResultados();
  mostrarCargando();

  try {
    const { meals } = await buscarRecetasPorIngrediente(ingrediente);

    // HU-06: sin resultados (meals === null)
    if (meals === null) {
      limpiarResultados();
      mostrarInfo("Lo sentimos, no se encontraron recetas. Intenta con otro ingrediente.");
      return;
    }

    // OK
    limpiarEstado();
    renderizarRecetas(meals, ingrediente);
  } catch (error) {
    console.error(error);
    limpiarResultados();
    mostrarError("Ocurrió un error al buscar recetas. Intenta nuevamente.");
  }
};

// Listener submit (botón o Enter)
formBusqueda.addEventListener("submit", manejarBusqueda);
