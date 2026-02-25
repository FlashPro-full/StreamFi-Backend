import { Request, Response, NextFunction } from 'express';

export const uploadImageHandler = async (req: Request, res: Response, _next: NextFunction) => {
    try {
        if (!req.file) {
            res.status(400).json({
                result: false,
                error: 'No file uploaded'
            });
            return;
        }

        const fileUrl = `/uploads/${req.file.filename}`;
        const fullUrl = process.env.HOST_ADDRESS ? `http://${process.env.HOST_ADDRESS}:${process.env.PORT}${fileUrl}` : fileUrl;

        res.status(200).json({
            result: true,
            imageUrl: fullUrl
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            result: false,
            error: 'Failed to upload image'
        });
    }
}


