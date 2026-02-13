class Validator{
    companyIsSupplied(req,company){
        if (!company || company.trim() === "") {
            return req.error(400, 'COMPANY_REQUIRED');
        }
    }

    isValidAccount(req,row, index){
        //console.log(row, index);
        if (!row.Account || row.Account.trim() === "") {
                return req.error(400,'ACCOUNT_REQUIRED', index);
        }
    }
}
module.exports = Validator;