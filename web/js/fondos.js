document.addEventListener("DOMContentLoaded", () => {
    const tableBody = document.querySelector("#fondos-table tbody");
    const paginationDiv = document.querySelector("#fondos-pagination");
    const rowsPerPage = 10;
    let currentPage = 1;
    let fondosData = [];

    // Fetch data from the API
    async function fetchFondos() {
        try {
            const response = await fetch("http://localhost:5000/api/ObtenerCotizacionFondo");
            if (!response.ok) {
                throw new Error("Error fetching data");
            }
            const data = await response.json();
            fondosData = data.fondos;
            renderTable();
            renderPagination();
        } catch (error) {
            console.error("Error fetching fondos:", error);
        }
    }

    // Render table rows
    function renderTable() {
        tableBody.innerHTML = "";
        const start = (currentPage - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        const rows = fondosData.slice(start, end);

        rows.forEach(fondo => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${fondo.fondo}</td>
                <td>${fondo.moneda}</td>
                <td>${fondo.calificacion}</td>
                <td>${fondo.valor_cuotaparte}</td>
                <td>${fondo.variacion_diaria}</td>
                <td>${fondo.variacion_anual}</td>
                <td>${fondo.patrimonio_neto}</td>
            `;
            tableBody.appendChild(row);
        });
    }

    // Render pagination buttons
    function renderPagination() {
        paginationDiv.innerHTML = "";
        const pageCount = Math.ceil(fondosData.length / rowsPerPage);

        for (let i = 1; i <= pageCount; i++) {
            const button = document.createElement("button");
            button.textContent = i;
            button.className = i === currentPage ? "active" : "";
            button.addEventListener("click", () => {
                currentPage = i;
                renderTable();
                renderPagination();
            });
            paginationDiv.appendChild(button);
        }
    }

    // Initialize
    fetchFondos();
});
