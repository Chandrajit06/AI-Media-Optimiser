import { NextRequest, NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { auth } from '@clerk/nextjs/server';

cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

interface CloudinaryUploadResult{
    public_id: string;
    [key: string]: any;
}

export async function POST(request: NextRequest){
    const {userId} = await auth();
    if(!userId)
        return NextResponse.json({error: "Unauthorized"}, {status: 401});

    try{
        const formData = await request.formData();
        const file = formData.get("file") as File | null;
        if(!file)
            return NextResponse.json({error: "File not found"}, {status: 400});

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const result = await new Promise<CloudinaryUploadResult>((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {folder: "image-uploads"},
                (error, result) => {
                    if(error)   reject(error);
                    else    resolve(result as CloudinaryUploadResult);
                }
            )
            uploadStream.end(buffer);
        })
        return NextResponse.json({publicId: result.public_id}, {status: 200});
    }
    catch(error){
        console.log("Upload image failed", error);
        return NextResponse.json({error: "Upload image failed"}, {status: 500});
    }
}


/*
This is a Next.js API route that lets a logged-in user upload an image, sends it to Cloudinary and returns the image's public_id.
interface CloudinaryUploadResult -> A TypeScript type describing Cloudinary's response
File uploads arrive as multipart/form-data. request.formData() parses it, and formData.get("file") grabs the field named "file".
A browser File can't be handed directly to Cloudinary's Node SDK. So you read its raw bytes (ArrayBuffer) and wrap them in a Node Buffer, a format Node understands for binary data
upload_stream(...) opens a "pipe" to Cloudinary. Options say to store the file in the folder next-cloudinary-uploads.
The callback runs when the upload finishes. On error → reject(error). On success → resolve(result).
uploadStream.end(buffer) pushes file's bytes into the pipe and closes it.
*/