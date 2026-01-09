import * as fs from 'fs';
import { diskStorage } from 'multer';
import { extname } from 'path';

const uploadPath = './uploads/profile-images';

// ✅ Ensure folder exists
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

export const imageUploadOptions = {
  storage: diskStorage({
    destination: uploadPath,
    filename: (_, file, cb) => {
      const uniqueName =
        Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, uniqueName + extname(file.originalname));
    },
  }),
  fileFilter: (_, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'), false);
    }
    cb(null, true);
  },
};
