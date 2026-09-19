const { verify } = require("jsonwebtoken");

function auth(req,res,next){
    const token=req.headers.token
    if(!token){
        res.json({
            message:"it seeems you have not signed in yet "
        })
        return;
    }
    const decode=verify(token,process.env.JWT_SECRET);
   const userId=decode.userid;
    if(!userId){
        res.status(401).json({
        message:"token malformed"
    })
    return;
}
    req.userId=userId;
    next();
}
module.exports={
    middleware:auth
};

 