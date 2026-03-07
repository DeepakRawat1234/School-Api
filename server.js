import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import db from "./db.js";

const app = express();

app.use(cors());
app.use(bodyParser.json());

/* ADD SCHOOL API */

app.post("/addSchool", (req, res) => {

  const { name, address, latitude, longitude } = req.body;

  if (!name || !address || !latitude || !longitude) {
    return res.status(400).json({
      message: "All fields required"
    });
  }

  const sql = "INSERT INTO schools (name,address,latitude,longitude) VALUES (?,?,?,?)";

  db.query(sql, [name,address,latitude,longitude], (err,result)=>{

    if(err){
      return res.status(500).json({
        message:"Database error"
      })
    }

    res.json({
      message:"School added successfully"
    })

  })

});


/* DISTANCE FUNCTION */

function getDistance(lat1, lon1, lat2, lon2) {

  const R = 6371;

  const dLat = (lat2 - lat1) * Math.PI/180;
  const dLon = (lon2 - lon1) * Math.PI/180;

  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI/180) *
    Math.cos(lat2 * Math.PI/180) *
    Math.sin(dLon/2) *
    Math.sin(dLon/2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;

}


/* LIST SCHOOL API */

app.get("/listSchools", (req,res)=>{

  const userLat = req.query.latitude;
  const userLon = req.query.longitude;

  if(!userLat || !userLon){
    return res.json({
      message:"Latitude and longitude required"
    })
  }

  db.query("SELECT * FROM schools",(err,result)=>{

    if(err){
      return res.json({
        message:"Database error"
      })
    }

    const schoolsWithDistance = result.map((school)=>{

      const distance = getDistance(
        userLat,
        userLon,
        school.latitude,
        school.longitude
      );

      return {...school,distance};

    })

    schoolsWithDistance.sort((a,b)=>a.distance-b.distance)

    res.json(schoolsWithDistance)

  })

})


app.listen(5000,()=>{
  console.log("Server running on port 5000")
})