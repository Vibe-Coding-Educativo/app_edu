// SPDX-License-Identifier: AGPL-3.0-or-later
// Los recursos del repositorio, en datos/recursos.json (ADR 0003). Los usan el catálogo y las estadísticas.
// «no-cache»: el navegador pregunta siempre si hay una versión nueva, y si no la hay, usa la que ya tiene.

function cargarRecursos() {
    return fetch('datos/recursos.json', { cache: 'no-cache' })
        .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(d => (Array.isArray(d.recursos) ? d.recursos : []));
}

// Una lista del JSON como texto separado por comas, como la usan las páginas.
function textoDeLista(v) {
    return (Array.isArray(v) ? v.join(', ') : String(v ?? '')).trim();
}

// Las estadísticas cuentan por los nombres de columna de la antigua hoja de cálculo.
function recursoComoFila(r) {
    return {
        'Marca temporal': textoDeLista(r.fecha),
        'Tu nombre (Autor/a de la aplicación)': textoDeLista(r.autor),
        'Título de la aplicación': textoDeLista(r.titulo),
        'Enlace (URL) a la aplicación': textoDeLista(r.url),
        'Descripción breve': textoDeLista(r.descripcion),
        'Plataforma de creación': textoDeLista(r.plataforma),
        'Tipo de recurso': textoDeLista(r.tipo),
        'Nivel o niveles educativos': textoDeLista(r.niveles),
        'Área o áreas de conocimiento': textoDeLista(r.areas),
        'Idiomas de la aplicación': textoDeLista(r.idiomas),
        'Palabras clave (opcional)': textoDeLista(r.palabras_clave),
        'Licencia de uso': textoDeLista(r.licencia),
    };
}

// Lo que hacía Papa.parse en las estadísticas: «complete» con las filas o «error».
function cargarFilas(opciones) {
    cargarRecursos()
        .then(recursos => opciones.complete({ data: recursos.map(recursoComoFila) }))
        .catch(error => opciones.error(error));
}
