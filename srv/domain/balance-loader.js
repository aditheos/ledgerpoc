const Validator = require('./load-balance-validator');
const cds = require('@sap/cds');
const { messages } = cds.i18n;
class BalanceLoader{
    constructor(){
        this.validator = new Validator();
    }
    async loadBalances(req, Accounts, company, rows){
        const txn = cds.tx(req);
        //console.log(Object.keys(cds.model.definitions).filter(k => k.includes('TransType')));
        const TransType = cds.model.definitions['com.aditheos.ledgerpoc.TransType'].enum

        //console.log(file);
        //console.log(buffer);
        //console.log(company);
        //console.log(rows);
        //console.log(TransType);
        // Validate Company is supplied
        
        this.validator.companyIsSupplied(req,company);
        if(req.errors){ return; }

        for (const row of rows) {
            //console.log("row",row);
            // Validate Account NUmber is not blank
            this.validator.isValidAccount(req, row, rows.indexOf(row) + 1);           
            if(req.errors){ return; }

            const existing = await txn.read(Accounts)
                .where({
                    accountNumber: row.Account,
                    company
                });


            if (existing.length) {
                await txn.update(Accounts)
                    .set({
                        balance: Number(row.Balance),
                        lastTransType: TransType.BALANCE_LOAD.val
                    })
                    .where({
                        accountNumber: row.Account,
                        company
                    });
            } else {
                //console.log("before trans:",row);
                /*console.log({
                    accountNumber: row.Account,
                    company,
                    balance: Number(row.Balance),
                    currency: { code: row.Currency || 'AUD' },
                    lastTransType: TransType.BALANCE_LOAD.val
                });*/
                
                await txn.create(Accounts, {
                    accountNumber: row.Account,
                    company,
                    balance: Number(row.Balance),
                    currency: { code: row.Currency || 'AUD' },
                    lastTransType: TransType.BALANCE_LOAD.val
                });
            }
        }
        req.notify('BALANCE_LOADED',[rows.length]);
        return {
            StatusMessage: messages.at('BALANCE_LOADED',[rows.length])
        }
    }
}
module.exports = BalanceLoader;