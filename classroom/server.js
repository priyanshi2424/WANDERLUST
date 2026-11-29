const express=require("express");
const app=express();
const users=require("./routes/user.js");
const posts=require("./routes/post.js");
const session=require("express-session");
app.use(session({secret:"mysupersecretstring",resave:false,saveUninitialized:true}));

    req.session.count=1;
    res.send(`you sent a request ${req.session.count} times`);
});

// const cookieParser=require("cookie-parser");
// app.use(cookieParser("secretcode"));
// app.get("/getsignedcookie",(req,res)=>{
//     res.cookie("made-in","india",{signed:true});
//     res.send("signed cookie send")
// });
// app.get("/verify",(req,res)=>{
//     console.log(req.cookies);
// })
// app.get("/getcookies",(req,res)=>{
//     res.cookie("greet","hello");//cookie is method in which we send key-value pair
//     res.send("send you some cookies");
// });
// app.get("/",(req,res)=>{
//     console.dir(req.cookies);
//     res.send("hi i am root");

// });
// app.use("/users",users);//jitne bhi humare paas routes hai jinke paas request ja rhi hai jo jo route humare "/" se start hote hai unn saare routes ko pehle match kiya jayega baaki ka jo path bach gya.
// app.use("/posts",posts);



app.listen(3000,()=>{
    console.log("server is listening");
});