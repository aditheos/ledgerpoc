const csv = require('csv-parser');
const {
        Readable
    } = require('stream');
class CsvParser{
    // Parse the CSV File
    async parseCSV(buffer, fileCategory) {
        const rows = [];
        const fileLoadHeaders = ['Account', 'Balance', 'Currency'];
        const fileTransferHeaders = ['From','To', 'Amount', 'Currency'];
        let fileHeaders = (fileCategory === "Load") ? fileLoadHeaders : fileTransferHeaders;

        await new Promise((resolve, reject) => {
            Readable.from(buffer)
                .pipe(csv({
                    headers: fileHeaders, 
                    skipLines: 0
                }))
                .on('data', r => rows.push(r))
                .on('end', resolve)
                .on('error', reject);
        });
        return rows;
    }
}

module.exports = CsvParser