const path = require('path');
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello from backend!');
});


//app.use(express.static(path.join(__dirname, '..', 'public')));

//app.get('/', (req, res) => {
//  res.sendFile(path.join(__dirname, '..', 'public', 'popup.html'));
//});



// Connect to MongoDB (make sure MongoDB is running locally)
mongoose.connect("mongodb://localhost:27017/timetracking")
  .then(() => console.log("MongoDB connected"))
  .catch(err => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Define schema and model
const timeSchema = new mongoose.Schema({
  userId: String,
  domain: String,
  classification: String,
  timeSpent: Number,
  date: { type: Date, default: Date.now }
});

const TimeEntry = mongoose.model("TimeEntry", timeSchema);

// POST route to save time tracking data
app.post("/time", async (req, res) => {
  try {
    const { userId, domain, classification, timeSpent, date } = req.body;
    if (!userId || !domain || !classification || !timeSpent) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const entry = new TimeEntry({
      userId,
      domain,
      classification,
      timeSpent,
      date: date ? new Date(date) : new Date()
    });
    await entry.save();
    res.status(201).json({ message: "Time entry saved" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET route to get productivity report grouped by classification for a user
app.get("/report/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    const report = await TimeEntry.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: "$classification",
          totalTime: { $sum: "$timeSpent" }
        }
      }
    ]);
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
