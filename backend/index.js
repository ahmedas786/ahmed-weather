require('dotenv').config(); // ← Must be at the top
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const Weather = require('./Weather');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Route: Get weather by city
app.get('/api/weather/:city', async (req, res) => {
  const { city } = req.params;
  const apiKey = process.env.OPENWP_KEY;

  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );

    const data = response.data;

    // Save history
    const newWeather = new Weather({
      city: data.name,
      temperature: data.main.temp,
      description: data.weather[0].description,
    });
    await newWeather.save();

    res.json({
      city: data.name,
      temperature: data.main.temp,
      description: data.weather[0].description,
    });
  } catch (error) {
    res.status(500).json({ error: 'City not found' });
  }
});

// Route: Get last 10 searches
app.get('/api/history', async (req, res) => {
  try {
    const history = await Weather.find().sort({ date: -1 }).limit(10);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Route: Clear history
app.delete('/api/history', async (req, res) => {
  try {
    await Weather.deleteMany({});
    res.json({ message: 'History cleared successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a single history item by id
app.delete('/api/history/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Weather.findByIdAndDelete(id);
    res.json({ message: 'History item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
