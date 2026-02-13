const Validator = require('./transaction-validator');
const cds = require('@sap/cds');
const { messages } = cds.i18n;
class TransactionProcessor{

    constructor(){
        this.validator = new Validator();
    }

    async processTransfers(req, Accounts, Transactions, rows){
        const txn = cds.tx(req);
        const TransType = cds.model.definitions['com.aditheos.ledgerpoc.TransType'].enum
        const TransStatus = cds.model.definitions['com.aditheos.ledgerpoc.TransStatus'].enum
        
        //console.log("Rows:", rows);
        let successRecords = 0;
        let errorRecords = 0;
        let errorSourceAccount = [];
        for (const row of rows) {
            const amount = Number(row.Amount);

            const [from] = await txn.read(Accounts)
                .where({
                    accountNumber: row.From
                });
            const [to] = await txn.read(Accounts)
                .where({
                    accountNumber: row.To
                });

            //console.log("From:", from);
            //console.log("To:", to);
            // Validate Account
            this.validator.accountValidation(req,row,from,to,rows.indexOf(row) + 1);
            
            if (from.balance - amount < 0) {
                errorRecords += 1;
                errorSourceAccount.push(row.From);
                await txn.create(Transactions, {
                    sourceAccount: row.From,
                    targetAccount: row.To,
                    amount,
                    currency: from.currency,
                    status: TransStatus.REJECTED.val
                });
                continue;
            }

            let company = from.company;
            await txn.update(Accounts)
                .set({
                    balance: {
                        '-=': amount
                    },
                    lastTransType: TransType.TRANSFER.val
                })
                .where({
                    accountNumber: row.From,
                    company
                });


            await txn.update(Accounts)
                .set({
                    balance: {
                        '+=': amount
                    },
                    lastTransType: TransType.TRANSFER.val
                })
                .where({
                    accountNumber: row.To,
                    company
                });

            // Assumed that current scope allows to update single transaction
            // There is no need to create Ledger Credit & Debit Transaction
            successRecords += 1;
            await txn.create(Transactions, {
                sourceAccount: row.From,
                targetAccount: row.To,
                amount,
                currency: { code: row.currency },
                status: TransStatus.SUCCESS.val
            });
        }
        
        let transferMessages = [];
        if(successRecords > 0){ transferMessages.push(messages.at('RECORD_SUCCESS',[successRecords]))}
        if(errorRecords > 0){ 
            transferMessages.push(messages.at('RECORD_REJECTED',[errorRecords,errorSourceAccount.join(", ")]));
            req.info('TRANSFER_EXECUTED',[rows.length,transferMessages.join(' and ')])
        }else{
            req.notify('TRANSFER_EXECUTED',[rows.length,transferMessages.join(' and ')])
        }
        
        return {
            StatusMessage: messages.at('TRANSFER_EXECUTED',[rows.length,transferMessages.join(' and ')])
        };
    }
}
module.exports=TransactionProcessor;