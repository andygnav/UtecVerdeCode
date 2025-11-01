// 1. FACTORES DE EMISIÓN DE CO2 (kg de CO2eq por kg de residuo)
// Estos son los valores que se usan para el cálculo.
const EMISSION_FACTORS = {
    basura: 0.2,    // Residuos mezclados, vertedero
    plastico: 3.5,  // Producción de plástico
    carton: 1.0,    // Producción de papel/cartón
    latas: 9.0      // Producción de aluminio (muy alta)
};

// Constante para la proyección anual
const MONTHS_PER_YEAR = 12;

// 2. ELEMENTOS DEL DOM
const form = document.getElementById('carbon-calculator-form');
const totalCarbonEl = document.getElementById('total-carbon');
const resultArea = document.getElementById('result-area');
const historyList = document.getElementById('history-list');
const clearHistoryButton = document.getElementById('clear-history');

// Clave para localStorage
const STORAGE_KEY = 'carbonHistory';

// 3. FUNCIÓN DE CÁLCULO
/**
 * Calcula la huella de carbono anual en kg de CO2eq.
 * @param {object} inputs - Objeto con los kg/mes de cada residuo.
 * @returns {number} Huella de carbono anual total.
 */
function calculateCarbonFootprint(inputs) {
    let totalCarbon = 0;
    
    // Iteramos sobre los tipos de residuos
    for (const type in inputs) {
        if (EMISSION_FACTORS[type] !== undefined) {
            const kg_per_month = inputs[type];
            const factor = EMISSION_FACTORS[type];
            
            // Cálculo: kg/mes * Factor de Emisión * 12 meses
            const monthly_carbon = kg_per_month * factor;
            totalCarbon += monthly_carbon;
        }
    }
    
    // El resultado final es la proyección anual
    return totalCarbon * MONTHS_PER_YEAR;
}


// 4. FUNCIONES DE LOCALSTORAGE Y RENDERIZADO

/**
 * Obtiene el historial de cálculos guardado en localStorage.
 * @returns {Array<object>} Lista de cálculos.
 */
function getHistory() {
    // Intenta obtener los datos del localStorage
    const historyJSON = localStorage.getItem(STORAGE_KEY);
    // Si hay datos, los parsea (convierte de string a objeto JS), si no, devuelve un array vacío
    return historyJSON ? JSON.parse(historyJSON) : [];
}

/**
 * Guarda un nuevo cálculo en el historial y lo almacena en localStorage.
 * @param {number} carbonFootprint - El resultado de la huella de carbono.
 * @param {object} inputs - Los datos de entrada usados para el cálculo.
 */
function saveToHistory(carbonFootprint, inputs) {
    const history = getHistory();
    const newEntry = {
        // Redondeamos el resultado para guardarlo
        carbon: parseFloat(carbonFootprint.toFixed(2)), 
        date: new Date().toLocaleDateString('es-ES', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        }),
        inputs: inputs // Guardamos los valores de entrada para referencia
    };
    
    // Añade la nueva entrada al inicio del array (último cálculo primero)
    history.unshift(newEntry);
    
    // Guarda el array actualizado de vuelta en localStorage (convirtiéndolo a string)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    
    // Vuelve a renderizar la lista
    renderHistory(history);
}

/**
 * Renderiza la lista del historial en el DOM.
 * @param {Array<object>} history - La lista de cálculos a mostrar.
 */
function renderHistory(history) {
    // Limpia la lista actual
    historyList.innerHTML = '';
    
    if (history.length === 0) {
        historyList.innerHTML = '<li>Aún no hay cálculos guardados. ¡Comienza a calcular!</li>';
        return;
    }
    
    // Crea un <li> por cada entrada del historial
    history.forEach(entry => {
        const listItem = document.createElement('li');
        
        // Detalle de los inputs (opcional, para una visualización más completa)
        const inputsText = `Bas: ${entry.inputs.basura}kg, Plá: ${entry.inputs.plastico}kg, Car/Pap: ${entry.inputs.carton}kg, Lat: ${entry.inputs.latas}kg`;
        
        // CÓDIGO CORREGIDO PARA EL HISTORIAL:
      listItem.innerHTML = `
      <div>
          <strong>${entry.carbon} kg CO₂eq anual</strong>
          <br><small>(${inputsText} - ${entry.date})</small>
        </div>
      `;
        historyList.appendChild(listItem);
    });
}


// 5. MANEJADORES DE EVENTOS

// Maneja el envío del formulario
form.addEventListener('submit', (e) => {
    e.preventDefault(); // Previene el envío tradicional del formulario
    
    // 1. Obtener valores de entrada
    const inputs = {
        basura: parseFloat(document.getElementById('basura').value) || 0,
        plastico: parseFloat(document.getElementById('plastico').value) || 0,
        carton: parseFloat(document.getElementById('carton').value) || 0,
        latas: parseFloat(document.getElementById('latas').value) || 0,
    };
    
    // 2. Calcular la huella
    const totalCarbon = calculateCarbonFootprint(inputs);
    
    // 3. Mostrar el resultado
    // Redondeamos para la presentación
    totalCarbonEl.textContent = `${totalCarbon.toFixed(2)} kg CO₂eq`;
    resultArea.classList.remove('hidden');
    
    // 4. Guardar en localStorage y actualizar el historial
    saveToHistory(totalCarbon, inputs);
});

// Maneja la limpieza del historial
// Maneja la limpieza del historial
clearHistoryButton.addEventListener('click', () => {
    // Usamos Swal.fire para mostrar un diálogo de confirmación
    Swal.fire({
        title: '¿Estás seguro?',
        text: "¡No podrás recuperar los cálculos guardados!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33', // Rojo
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, ¡borrar historial!',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        // La acción solo se ejecuta si el usuario presiona "Sí"
        if (result.isConfirmed) {
            localStorage.removeItem(STORAGE_KEY);
            renderHistory([]);
            
            // Alerta de éxito después de limpiar
            Swal.fire(
                '¡Eliminado!',
                'Tu historial ha sido borrado.',
                'success'
            );
        }
    });
});

// Inicialización: Carga el historial al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    const history = getHistory();
    renderHistory(history);
});