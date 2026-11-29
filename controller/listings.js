const Listing = require("../models/listing");
const Review = require("../models/review.js");
const axios = require("axios");


module.exports.index = async (req, res) => {
    const search = (req.query.search || "").trim();

    let filter = {};

    if (search) {
        // Escape special regex characters entered by the user
        const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const searchRegex = new RegExp(safeSearch, "i");

        filter = {
            $or: [
                { title: searchRegex },
                { location: searchRegex },
                { country: searchRegex }
            ]
        };
    }

    const allListings = await Listing.find(filter);

    res.render("listings/index.ejs", {
        allListings,
        search
    });
};

module.exports.renderNewForm=(req,res)=>{
    try{
    res.render("listings/new.ejs");
    }catch(err){
        console.log(err);
    }
}
module.exports.showListing=async (req,res)=>{
    try{
        let {id}=req.params;
    const listing=await Listing.findById(id)
    .populate({path:"reviews",populate:{
        path:"author",
    },
}).populate("owner");
    if(!listing){
       req.flash("error","listing you are trying to access does not exist");  
       return res.redirect("/login");
    }
    res.render("listings/show.ejs",{ listing });
    }
    catch(err){
        console.log(err);
    }

};
module.exports.createListing = async (req, res, next) => {
    try {
        let url = req.file.path;
        let filename = req.file.filename;

        const newListing = new Listing(req.body.listing);

        newListing.owner = req.user._id;
        newListing.image = { url, filename };

        // Geocoding location
        const location = `${req.body.listing.location}, ${req.body.listing.country}`;

        const response = await axios.get(
            "https://nominatim.openstreetmap.org/search",
            {
                params: {
                    q: location,
                    format: "json",
                    limit: 1
                },
                headers: {
                    "User-Agent": "WanderLust-College-Project"
                }
            }
        );

        if (response.data.length > 0) {
            const latitude = parseFloat(response.data[0].lat);
            const longitude = parseFloat(response.data[0].lon);

            newListing.geometry = {
                type: "Point",
                coordinates: [longitude, latitude]
            };
        }

        await newListing.save();

        req.flash("success", "New Listing is created");
        res.redirect("/listings");

    } catch (err) {
        console.log(err);
        next(err);
    }
};
module.exports.renderEditForm=async(req,res)=>{
   try{
     let {id}=req.params;
    const listing =await Listing.findById(id);//finding listing
    if(!listing){
        req.flash("error","listing you are trying to access does not exist");  
       return res.redirect("/listings");

    };
    let originalImageUrl=listing.image.url;
    originalImageUrl=originalImageUrl.replace("/upload","/upload/w_250");
    res.render("listings/edit.ejs",{listing,originalImageUrl});
   }catch(err){
        console.log(err);
    }

};
module.exports.updateListing=async (req, res) => {
    try{
        let { id } = req.params;
    let listing= await Listing.findByIdAndUpdate(id, {
        ...req.body.listing,

    });
    if(typeof req.file!=="undefined"){
    let url=req.file.path;
    let filename=req.file.filename;
    listing.image={url,filename};
    await listing.save();
     req.flash("success","Listing Updated!");
    }

    res.redirect(`/listings/${id}`);
    }catch(err){
        console.log(err);
    }
};
module.exports.destroyListing=async(req,res)=>{
    let {id}=req.params;
    let deletedListing=await Listing.findByIdAndDelete(id);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings");
};