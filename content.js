if (typeof window.cloudAdminTableExtractorLoaded === 'undefined') {
    window.cloudAdminTableExtractorLoaded = true;

    const extractTable = () => {
        const detailsList = document.querySelector('.ms-DetailsList');
        if (!detailsList) {
            alert('This page has no tables.');
            return;
        }

        const headerWrapper = detailsList.querySelector('.ms-DetailsList-headerWrapper');
        let headers = [];
        if (headerWrapper) {
            const headerCells = headerWrapper.querySelectorAll('.ms-DetailsHeader-cell');
            headerCells.forEach(cell => {
                if (!cell.classList.contains('ms-DetailsHeader-cellIsCheck') && !cell.classList.contains('ms-DetailsHeader-cellSizer')) {
                    const titleSpan = cell.querySelector('.ms-DetailsHeader-cellName');
                    if (titleSpan) {
                        const result = removeIcons(titleSpan);
                        headers.push(result);
                    } else {
                        console.debug("Didn't find TR content");
                        headers.push(cell.innerText.trim());
                    }
                }
            });
        }

        const contentWrapper = detailsList.querySelector('.ms-DetailsList-contentWrapper');
        let rowsData = [];
        if (contentWrapper) {
            const rowFieldsWrappers = contentWrapper.querySelectorAll('.ms-DetailsRow-fields');
            rowFieldsWrappers.forEach(rowFields => {
                let rowData = [];
                const cells = rowFields.querySelectorAll('.ms-DetailsRow-cell');
                cells.forEach(cell => {
                    if (!cell.classList.contains('ms-DetailsRow-cellCheck')) {
                        const firstSpan = cell.getElementsByTagName('span')[0];
                        const result = removeIcons(firstSpan);
                        rowData.push(result);
                    }
                });
                rowsData.push(rowData);
            });
        }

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

        createModal(tableHtml, headers, rowsData);
    };

    const createModal = (tableHtml, headers, rowsData) => {
        const existingModal = document.getElementById('cloud-admin-table-modal');
        if (existingModal) {
            existingModal.remove();
        }

        const modal = document.createElement('div');
        modal.id = 'cloud-admin-table-modal';

        const modalContent = document.createElement('div');
        modalContent.className = 'cloud-admin-modal-content';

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

        const tableContainer = document.createElement('div');
        tableContainer.className = 'cloud-admin-table-container';
        tableContainer.innerHTML = tableHtml;

        const modalFooter = document.createElement('div');
        modalFooter.className = 'cloud-admin-modal-footer';

        const exportBtn = document.createElement('button');
        exportBtn.className = 'cloud-admin-export-btn';
        exportBtn.innerText = 'Export to CSV';
        exportBtn.onclick = () => exportToCsv(headers, rowsData);

        modalFooter.appendChild(exportBtn);

        modalContent.appendChild(modalHeader);
        modalContent.appendChild(tableContainer);
        modalContent.appendChild(modalFooter);
        modal.appendChild(modalContent);

        document.body.appendChild(modal);
    };

    const exportToCsv = (headers, rowsData) => {
        let csvData = "data:text/csv;charset=utf-8,";

        csvData += headers.map(encapsulateCsvValue).join(",") + "\r\n";

        rowsData.forEach(row => {
            csvData += row.map(encapsulateCsvValue).join(",") + "\r\n";
        });

        const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'table.csv');
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const encapsulateCsvValue = (val) => {
        if (typeof val === 'string' && (val.includes(',') || val.includes('"'))) {
            return `"${val.replace(/"/g, '""')}"`;
        }
        return val;
    };

    function removeIcons(element) {
        if (!element) return '';
        try {
            const clone = element.cloneNode(true);
            const icon = clone.querySelector('i');
            if (icon) icon.remove();
            clone.querySelectorAll('[id^="tooltip"]').forEach(el => el.remove());
            return clone.innerText.trim();
        } catch (error) {
            console.error(error);
            return '';
        }
    }

    window.runCloudAdminExtractor = extractTable;
}

if (typeof window.runCloudAdminExtractor === 'function') {
    window.runCloudAdminExtractor();
}