
if(process.env.NODE_ENV !="production"){
    require("dotenv").config();
}

const express=require("express");
const app=express();
const mongoose=require("mongoose");
const path=require("path");//before using ejs we need to requre path.
app.use(express.urlencoded({extended:true}));//so that all the coming under request can be parse like you can see under show route we are accessing id from req.params.
const methodOverride=require ("method-override");
app.use(methodOverride("_method"));
const ejsMate=require("ejs-mate");
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"/public")));
const MONGO_URL="mongodb://127.0.0.1:27017/wanderlus";//add by going in mongoose website //models acess
const ExpressError=require("./utils/ExpressError.js");
const session=require('express-session');
const flash=require('connect-flash');
const passport=require('passport');
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");

const listingRouter=require("./routes/listing.js");
const reviewRouter=require("./routes/review.js");
const userRouter=require("./routes/user.js");
// const { bulkSave } = require("./models/listing.js");

main().then(()=>{//to call main function
    console.log("connected to db");
}).catch((err)=>{
    console.log(err);
});
async function main(){
    await mongoose.connect(MONGO_URL);
}
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));


const sessionOptions={
    secret:"mysupersecretcode",//but the secret we are using in not strong.
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+7*24*60*60*1000,//date.now stores value in millisecond so we need to add the tme n millisecond only ki kitne din baad cookie expire ho jaye
        maxAge:7*24*60*60*1000,
        httponly:true,
    },
    
};
app.use(session(sessionOptions));//passprt uses session also
app.use(flash());//note that we have to use flash before routes
//after implementation of session we will implement passport code
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// app.get("/",(req,res)=>{
//     res.send("i am also working");
// });
//validate functon

app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    next();
});
// app.get("/demouser",async(req,res)=>{
//     let fakeUser=new User({
//         email:"student@gmail.com",
//         username:"deltastudent"
//     });
//     let registeredUser=await User.register(fakeUser,"helloworld");
//     res.send(registeredUser);
    
// });

app.use("/listings",listingRouter);///listings jha pr bhi aayega hum apni listings ko use krenge
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);


app.use((req,res,next)=>{//it catches all the random route
    next(new ExpressError(404,"page not found"));
});
app.use((err,req,res,next)=>{//middleware
    let {statusCode=500,message="something went wrong"}=err;
    res.status(statusCode).render("error.ejs",{err});

    // res.status(statusCode).send(message);
});





app.listen("8080",()=>{
    console.log("server working");
});
