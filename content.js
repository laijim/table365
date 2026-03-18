const extractTable = () => {
    // 1. Find the main list container
    const detailsList = document.querySelector('.ms-DetailsList');
    if (!detailsList) {
        alert('This page has no tables.');
        return;
    }

    // 2. Extract Headers
    const headerWrapper = detailsList.querySelector('.ms-DetailsList-headerWrapper');
    let headers = [];
    if (headerWrapper) {
        const headerCells = headerWrapper.querySelectorAll('.ms-DetailsHeader-cell');
        headerCells.forEach(cell => {
            // Exclude the checkbox column
            if (!cell.classList.contains('ms-DetailsHeader-cellIsCheck') && !cell.classList.contains('ms-DetailsHeader-cellSizer')) {
                const titleSpan = cell.querySelector('.ms-DetailsHeader-cellName');
                if (titleSpan) {
                    const result = removeIcons(titleSpan);
                    headers.push(result);
                    // headers.push(titleSpan.innerText.trim());
                } else {
                    console.debug("Didn't find TR content");
                    headers.push(cell.innerText.trim());
                }
            }
        });
    }

    // 3. Extract Rows
    const contentWrapper = detailsList.querySelector('.ms-DetailsList-contentWrapper');
    let rowsData = [];
    if (contentWrapper) {
        // Find all rows (they usually have role="row" within the content wrapper)
        // More specifically, they are within ms-DetailsRow-fields, but the requested structure says:
        // "each row in the table body is wrapped in a div that has a class name ms-DetailsRow-fields"
        // Let's grab all fields wrappers.
        const rowFieldsWrappers = contentWrapper.querySelectorAll('.ms-DetailsRow-fields');

        rowFieldsWrappers.forEach(rowFields => {
            let rowData = [];
            const cells = rowFields.querySelectorAll('.ms-DetailsRow-cell');
            cells.forEach(cell => {
                // Check if it's not a checkbox cell (though in the example, checkCells are siblings to fields)
                if (!cell.classList.contains('ms-DetailsRow-cellCheck')) {
                    const result = removeIcons(cell);

                    rowData.push(result);
                    // rowData.push(cell.innerText.trim());
                }
            });
            rowsData.push(rowData);
        });
    }

    // 4. Construct the HTML Table
    let tableHtml = '<table id="cloud-admin-extracted-table">\n    <thead>\n        <tr>\n';
    headers.forEach(headerText => {
        tableHtml += `            <th>${headerText}</th>\n`;
    });
    tableHtml += '        </tr>\n    </thead>\n    <tbody>\n';

    rowsData.forEach(rowData => {
        tableHtml += '        <tr>\n';
        rowData.forEach(cellText => {
            tableHtml += `            <td>${cellText}</td>\n`;
        });
        tableHtml += '        </tr>\n';
    });
    tableHtml += '    </tbody>\n</table>';

    // 5. Create and Inject the Modal
    createModal(tableHtml, headers, rowsData);
};

const createModal = (tableHtml, headers, rowsData) => {
    // Check if modal already exists and remove it
    const existingModal = document.getElementById('cloud-admin-table-modal');
    if (existingModal) {
        existingModal.remove();
    }

    // Create modal container
    const modal = document.createElement('div');
    modal.id = 'cloud-admin-table-modal';

    // Create modal content
    const modalContent = document.createElement('div');
    modalContent.className = 'cloud-admin-modal-content';

    // Header container for title and close button
    const modalHeader = document.createElement('div');
    modalHeader.className = 'cloud-admin-modal-header';

    const title = document.createElement('h2');
    title.innerText = 'Extracted Table Data';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'cloud-admin-close-btn';
    closeBtn.innerHTML = '&times;';
    closeBtn.onclick = () => modal.remove();

    modalHeader.appendChild(title);
    modalHeader.appendChild(closeBtn);

    // Table container for scrolling
    const tableContainer = document.createElement('div');
    tableContainer.className = 'cloud-admin-table-container';
    tableContainer.innerHTML = tableHtml;

    // Footer container for export button
    const modalFooter = document.createElement('div');
    modalFooter.className = 'cloud-admin-modal-footer';

    const exportBtn = document.createElement('button');
    exportBtn.className = 'cloud-admin-export-btn';
    exportBtn.innerText = 'Export to CSV';
    exportBtn.onclick = () => exportToCsv(headers, rowsData);

    modalFooter.appendChild(exportBtn);

    // Assemble modal
    modalContent.appendChild(modalHeader);
    modalContent.appendChild(tableContainer);
    modalContent.appendChild(modalFooter);
    modal.appendChild(modalContent);

    // Append to body
    document.body.appendChild(modal);
};

const exportToCsv = (headers, rowsData) => {
    let csvContent = "data:text/csv;charset=utf-8,";

    // Add headers
    csvContent += headers.map(encapsulateCsvValue).join(",") + "\r\n";

    // Add rows
    rowsData.forEach(row => {
        csvContent += row.map(encapsulateCsvValue).join(",") + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "extracted_table.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
};

const encapsulateCsvValue = (val) => {
    // Put quotes around values that contain commas or quotes, and escape internal quotes
    if (val.includes(',') || val.includes('"')) {
        return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
};

// Execute extraction when injected
extractTable();

/**
 * 
 * @param {HTMLElement} element 
 * @returns {string|null}
 */
function removeIcons(element) {
    const clone = element.cloneNode(true);
    // Remove the icon from the copy
    const icon = clone.querySelector('i');
    if (icon) icon.remove();
    return clone.textContent.trim();
}