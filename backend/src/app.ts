import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import authRouter from './routes/auth'; 
import itemsRoutes from './routes/items';// Import your auth routes

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI as string;
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.use(cors());
app.use(express.json());
app.use('/api', authRouter);
app.use('/api/items', itemsRoutes);

app.post('/test', (req, res) => {
  res.send('Test route works!');
});
// Register auth routes
app.use('/api/auth', authRouter);

app.get('/', (req, res) => {
  res.send('Backend is running!');
});

app.listen(PORT, () => {
  console.log(`Server is running  on http://localhost:${PORT}`);
});