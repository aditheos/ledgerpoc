    const cds = require('@sap/cds');
    const { resolveObjectURL } = require('buffer');
    const CsvParser = require('./parser/csv-parser');
    const BalanceLoader = require('./domain/balance-loader');
    const TransactionProcessor = require('./domain/transaction-processor');
    
    class LedgerService extends cds.ApplicationService{
        
        init(){
            // Load Balance
            /* Company Entity is treated as out of scope for schallenge
            therefore, any validation related to it is also treated out of scope */
            this.on('loadBalances', req => this.loadAccountBalances(req));

            // Process Transactions
            this.on('processTransactions', req => this.processTransfers(req));   
            return super.init();
        }
     

        // Load Balances
        async loadAccountBalances(req) {
            const { Accounts } = this.entities;
            const {
                file,
                company
            } = req.data;
            
            const buffer = Buffer.from(file, 'base64');
            const parser = new CsvParser();
            const rows = await parser.parseCSV(buffer, "Load");
            const balanceLoader = new BalanceLoader();
            let statusMessgae = await balanceLoader.loadBalances(req, Accounts, company,rows);
            return {
                StatusMessage: statusMessgae
            }
        }

        // Process Transfers
        async processTransfers(req) {
            const { Accounts, Transactions } = this.entities;
            const {
                file
            } = req.data;

            const buffer = Buffer.from(file, 'base64');
            const parser = new CsvParser();
            const rows = await parser.parseCSV(buffer, "Transfer");
            const transactionProcessor = new TransactionProcessor();
            let statusMessgae = await transactionProcessor.processTransfers(req, Accounts, Transactions, rows);
            return {
                StatusMessage: statusMessgae
            }
        }
    }

    module.exports = LedgerService;