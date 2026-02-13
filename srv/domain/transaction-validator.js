class Validator{
    accountValidation(req,row,from,to,index){
        let errorDetails = [];
        if(!from){ errorDetails.push(`Source Account (${row.From})`); }
        if(!to){ errorDetails.push(`Target Account (${row.To})`); }
        if (!from || !to) {
            throw req.error(400, `Invalid ${errorDetails.join(' and ')} at row ${index}`);
        }
    }
}
module.exports = Validator;