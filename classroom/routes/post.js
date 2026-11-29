const express=require('express');
const router=express.Router();
//Index-post
router.get("/",(req,res)=>{
    res.send("post for  users");
});
//show-post
router.get("/:id",(req,res)=>{
    res.send("post for show users");
});
//post-post
router.post("/",(req,res)=>{
    res.send("post for users");
});
//delete-post
router.delete("/:id",(req,res)=>{
    res.send("delete for post");
});

module.exports=router;