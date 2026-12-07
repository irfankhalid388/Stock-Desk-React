const path=require("path")
const express=require("express")
const helmet=require("helmet")
const cookiepraser=require("cookie-parser")
const routes=require("./routes")
const{notFound,
    errorHandler
}=require("./middleware/errorhandler")
const app=express()
// etag/////////////////////////
app.set("etag", false);
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1)
// for security secuirty headers first
app.use(helmet())
// parse json bodies
app.use(express.json())
// cookie praser to read cookies
app.use(cookiepraser())
// all API routes
app.use("/api", routes)
// if nothing matced this will catch error
app.use(notFound)
// error handler must be at last to controll and treat errors with four params 
app.use(errorHandler)
module.exports=app