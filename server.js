const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.static('.'));
app.use(express.json());

// Ensure custom assets directory exists
const uploadDir = path.join(__dirname, 'assets', 'custom');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer config for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    }
});
const upload = multer({ storage });

// Endpoints
app.post('/upload-tilemap', upload.single('tilemap'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }
    const publicUrl = `/assets/custom/${req.file.filename}`;
    res.json({ url: publicUrl, name: req.file.filename });
});

app.get('/list-tilemaps', (req, res) => {
    fs.readdir(uploadDir, (err, files) => {
        if (err) {
            return res.status(500).send('Unable to scan directory: ' + err);
        }
        const tilemaps = files.map(file => ({
            name: file,
            url: `/assets/custom/${file}`
        }));
        res.json(tilemaps);
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
    console.log(`Custom tilemaps saved to: ${uploadDir}`);
});
