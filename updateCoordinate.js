const mongoose = require("mongoose");
const axios = require("axios");
const Listing = require("./models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlus";

async function updateCoordinates() {
    try {
        await mongoose.connect(MONGO_URL);
        console.log("Connected to MongoDB");

        const listings = await Listing.find({
            $or: [
                { geometry: { $exists: false } },
                { "geometry.coordinates": { $exists: false } }
            ]
        });

        console.log(`Found ${listings.length} listings without coordinates`);

        for (let listing of listings) {

            if (!listing.location || !listing.country) {
                console.log(`Skipping: ${listing.title} - location/country missing`);
                continue;
            }

            const location = `${listing.location}, ${listing.country}`;

            console.log(`Finding coordinates for: ${location}`);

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

                listing.geometry = {
                    type: "Point",
                    coordinates: [longitude, latitude]
                };

                await listing.save();

                console.log(
                    `Updated ${listing.title}: [${longitude}, ${latitude}]`
                );

            } else {
                console.log(`Location not found: ${location}`);
            }

            // Wait between requests
            await new Promise(resolve => setTimeout(resolve, 1100));
        }

        console.log("Finished updating coordinates!");
        await mongoose.connection.close();

    } catch (err) {
        console.log("ERROR:", err);
        await mongoose.connection.close();
    }
}

updateCoordinates();