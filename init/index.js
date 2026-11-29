const mongoose=require("mongoose");//require mongoose
const initdata=require("./data.js");//then we will require our data
const Listing = require("../models/listing.js")//we will require models also
//then copy the mongoose basic connection code
const MONGO_URL="mongodb://127.0.0.1:27017/wanderlus";
main().then(()=>{//to call main function
    console.log("connected to db");
}).catch((err)=>{
    console.log(err);
});
async function main(){
    await mongoose.connect(MONGO_URL);
     await initDB();
}
//after that we will make function to initialize database.
const initDB = async ()=>{
    await Listing.deleteMany({});//firstly we have to clean the data for cleaning we will delete all data,To insert our new data
    initdata.data=initdata.data.map((obj)=>({...obj,owner:'6a75ccbae92c8319b594fba6'}));
    await Listing.insertMany(initdata.data);//initdata is object and under this object we need to access clean data that is data
    console.log("data was initialize");

};
initDB();

