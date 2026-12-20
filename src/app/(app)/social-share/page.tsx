"use client";
import { CldImage } from "next-cloudinary";
import React, { useEffect, useRef, useState } from "react";

const socialFormats = {
    "Instagram Square (1:1)": { width: 1080, height: 1080, aspectRatio: "1:1" },
    "Instagram Portrait (4:5)": { width: 1080, height: 1350, aspectRatio: "4:5" },
    "Twitter Post (16:9)": { width: 1200, height: 675, aspectRatio: "16:9" },
    "Twitter Header (3:1)": { width: 1500, height: 500, aspectRatio: "3:1" },
    "Facebook Cover (205:78)": { width: 820, height: 312, aspectRatio: "205:78" },
    "LinkedIn Post (1.91:1)": { width: 1200, height: 627, aspectRatio: "1.91:1" },
};

type SocialFormat = keyof typeof socialFormats;

export default function SocialShare() {
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [selectedFormat, setSelectedFormat] = useState<SocialFormat>("Instagram Square (1:1)",);
    const [isUploading, setIsUploading] = useState(false);
    const [isTransforming, setIsTransforming] = useState(false);
    const imageRef = useRef<HTMLImageElement>(null);

    useEffect(() => {
        if (uploadedImage) 
            setIsTransforming(true);
    }, [uploadedImage, selectedFormat]);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("/api/image-upload", {
                method: "POST",
                body: formData,
            });
            if (!response.ok) throw new Error("Failed to upload Image");
            const data = await response.json();
            setUploadedImage(data.publicId);
        } catch (error) {
            console.log(error);
            alert("Failed to upload Image");
        } finally {
            setIsUploading(false);
        }
    };

    const handleDownload = () => {
        if (!imageRef.current) return;

        fetch(imageRef.current.src)
            .then((response) => response.blob())
            .then((blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = `${selectedFormat
                    .replace(/\s+/g, "_")
                    .toLowerCase()}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            })
            .catch((error) => {
                console.log(error);
                alert("Failed to download image");
            });
    };

    return (
        <div className="container mx-auto p-4 max-w-4xl">
            <h1 className="text-3xl font-bold mb-6 text-center">
                Social Media Image Creator
            </h1>

            <div className="card">
                <div className="card-body">
                    <h2 className="card-title mb-4">Upload an Image</h2>
                    <div className="form-control">
                        <label className="label">
                            <span className="label-text">
                                Choose an image file
                            </span>
                        </label>
                        <input
                            type="file"
                            onChange={handleFileUpload}
                            className="file-input file-input-bordered file-input-primary w-full"
                        />
                    </div>

                    {isUploading && (
                        <div className="mt-4">
                            <progress className="progress progress-primary w-full"></progress>
                        </div>
                    )}

                    {uploadedImage && (
                        <div className="mt-6">
                            <h2 className="card-title mb-4">
                                Select Social Media Format
                            </h2>
                            <div className="form-control">
                                <select
                                    className="select select-bordered w-full"
                                    value={selectedFormat}
                                    onChange={(e) =>
                                        setSelectedFormat(
                                            e.target.value as SocialFormat,
                                        )
                                    }
                                >
                                    {Object.keys(socialFormats).map(
                                        (format) => (
                                            <option key={format} value={format}>
                                                {format}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </div>

                            <div className="mt-6 relative">
                                <h3 className="text-lg font-semibold mb-2">
                                    Preview:
                                </h3>
                                <div className="flex justify-center">
                                    {isTransforming && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-base-100 bg-opacity-50 z-10">
                                            <span className="loading loading-spinner loading-lg"></span>
                                        </div>
                                    )}
                                    <CldImage
                                        width = {socialFormats[selectedFormat].width}
                                        height = {socialFormats[selectedFormat].height}
                                        src = {uploadedImage}
                                        sizes = "100vw"
                                        alt = "transformed image"
                                        crop = "fill"
                                        aspectRatio = {socialFormats[selectedFormat].aspectRatio}
                                        gravity = "auto"
                                        ref = {imageRef}
                                        onLoad = {() => setIsTransforming(false)}
                                    />
                                </div>
                            </div>

                            <div className="card-actions justify-end mt-6">
                                <button
                                    className="btn btn-primary"
                                    onClick={handleDownload}
                                >
                                    Download for {selectedFormat}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

/*
React.ChangeEvent<HTMLInputElement> -> An event handler, meant to be attached to <input type="file" onChange={handleFileUpload} />
event.target.files is the list of files the user selected. ?.[0] safely takes the first one (the ?. avoids a crash if files is null)
Creates a FormData object, FormData is needed because files can't be sent as plain JSON. It's the browser's built-in way to package files (and text fields) into an HTTP request. The key "file" matters: it must match what API route reads with formData.get("file").
Sends the file to  server route, Parses the JSON your API returned ({ publicId: "..." }) and saves the publicId in state.

imageRef points to the image on the page.
It's like a remote control for the <img> tag. If the image hasn't appeared yet, the remote points at nothing (null), so the function stops there instead of crashing.
Get the image's address.
imageRef.current.src is just the web link of the image (your Cloudinary link).
Download the image's data.
fetch goes to that link and brings the image back. .blob() turns it into a Blob, which simply means "the image's raw data, stored temporarily in your browser's memory."
Make a temporary link to that data.
createObjectURL(blob) gives you a short-lived address like blob:http://localhost:3000/.... It doesn't point to a website. It points to the data sitting inside your own browser.
Create a secret link button.
The code makes an invisible <a> tag (a link). The download attribute tells the browser: "Don't open this. Save it as a file with this name."
Decide the file name.
If selectedFormat is "Instagram Square", the code replaces spaces with _ and makes it lowercase, so the file is saved as instagram_square.png.
Put the link on the page.
Some browsers only click links that are actually on the page, so it's added temporarily.
Click it automatically.
link.click() acts like the user clicked the link, and the download starts.
Remove the link.
It has done its job, so it's cleaned up.
Free the memory.
revokeObjectURL tells the browser: "I'm finished with that temporary data, you can delete it." If you skip this, the memory stays used for no reason (a small memory leak).
*/
