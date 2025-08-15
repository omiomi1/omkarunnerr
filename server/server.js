require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000', // Allow requests from your React app
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));
app.use(express.json()); // Body parser for JSON requests

// Rate limiting to prevent abuse
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Piston API configuration
const PISTON_API_URL = 'https://emkc.org/api/v2/piston/execute';

// Helper to map frontend language names to Piston runtime names
const languageMap = {
  python: { language: 'python', version: '3.10.0' },
  javascript: { language: 'nodejs', version: '18.15.0' },
  cpp: { language: 'gcc', version: '10.2.0' }, // For C++, typically compiled with GCC
  java: { language: 'jdk', version: '15.0.2' }, // For Java, using JDK
};

app.post('/run', apiLimiter, async (req, res) => {
  const { code, language } = req.body;

  if (!code || !language) {
    return res.status(400).json({ message: 'Code and language are required.' });
  }

  const mappedLang = languageMap[language];
  if (!mappedLang) {
    return res.status(400).json({ message: 'Unsupported language.' });
  }

  try {
    const startTime = process.hrtime.bigint(); // Start high-resolution timer

    // Piston API request payload
    const payload = {
      language: mappedLang.language,
      version: mappedLang.version,
      files: [
        {
          name: 'main.txt', // Piston accepts any file name, though for C++/Java it might be conventional to use specific names.
          content: code,
        },
      ],
      // Optionally add stdin for interactive programs
      // stdin: 'input_data_here',
      // args: ['--some-arg'], // Command line arguments
      // compile_timeout: 10000, // 10 seconds for compilation
      // run_timeout: 3000, // 3 seconds for execution
      // memory_limit: 1024 * 1024 * 100, // 100MB memory limit
    };

    const pistonResponse = await axios.post(PISTON_API_URL, payload);

    const endTime = process.hrtime.bigint(); // End high-resolution timer
    const runtimeNs = endTime - startTime;
    const runtimeMs = Number(runtimeNs) / 1_000_000; // Convert nanoseconds to milliseconds

    let output = '';
    let error = '';

    if (pistonResponse.data.run && pistonResponse.data.run.stdout) {
      output = pistonResponse.data.run.stdout;
    }
    if (pistonResponse.data.run && pistonResponse.data.run.stderr) {
      error += pistonResponse.data.run.stderr;
    }
    if (pistonResponse.data.compile && pistonResponse.data.compile.stderr) {
      error += `Compilation Error:\n${pistonResponse.data.compile.stderr}`;
    }

    res.json({
      output: output || '',
      error: error || (pistonResponse.data.run.code !== 0 ? `Process exited with code ${pistonResponse.data.run.code}` : null),
      runtime: `${runtimeMs.toFixed(2)} ms`,
    });

  } catch (err) {
    console.error('Error executing code with Piston API:', err.message);
    if (err.response) {
      // Piston API returned an error response
      console.error('Piston API Error Response:', err.response.data);
      if (err.response.status === 429) {
        return res.status(429).json({ message: 'Piston API rate limit exceeded. Please try again shortly.' });
      }
      return res.status(err.response.status).json({
        message: 'Error from code execution service.',
        details: err.response.data || 'Unknown error',
      });
    } else if (err.request) {
      // No response was received from Piston API
      return res.status(500).json({ message: 'No response from code execution service.', error: err.message });
    } else {
      // Something else happened
      return res.status(500).json({ message: 'Internal server error during code execution.', error: err.message });
    }
  }
});

// Basic health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Backend is running.' });
});

app.listen(PORT, () => {
  console.log(`OmkaRunner Backend listening on port ${PORT}`);
  console.log(`Frontend should access it at ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
});

/*
To run this backend:
1.  Navigate to the 'server' directory.
2.  Run `npm install` to install dependencies.
3.  Create a `.env` file in the 'server' directory with:
    FRONTEND_URL=http://localhost:3000
    (Optional: PISTON_API_KEY=YOUR_PISTON_API_KEY_IF_NEEDED_FOR_HIGHER_LIMITS)
    Note: Piston API has free tier limits that might be sufficient for testing without an API key.
4.  Run `npm start` or `npm run dev` (if you installed nodemon).

To run the frontend:
1.  Navigate to the 'omkarunner-frontend' (root) directory.
2.  Run `npm install` to install dependencies.
3.  Create a `.env` file in the root directory (where package.json is) with:
    REACT_APP_API_BASE_URL=http://localhost:5000
4.  Run `npm start`.

Open your browser to http://localhost:3000
*/