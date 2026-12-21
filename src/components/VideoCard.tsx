import React, {useState, useEffect, useCallback} from 'react'
import {getCldImageUrl, getCldVideoUrl} from "next-cloudinary"
import { Download, Clock, FileDown, FileUp } from "lucide-react";
import dayjs from 'dayjs';
import realtiveTime from "dayjs/plugin/relativeTime"
import {filesize} from "filesize"
import { Video } from '@/generated/prisma/client';

dayjs.extend(realtiveTime)

interface VideoCardProps{
    video: Video;
    onDownload: (url: string, title: string) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({video, onDownload}) => {
    const [isHovered, setIsHovered] = useState(false);
    const [previewError, setPreviewError] = useState(false);

    const getThumbnailUrl = useCallback((publicId: string) => {
        return getCldImageUrl({
            src: publicId,
            width: 400,
            height: 225,
            crop: "fill",
            gravity: "auto",
            format: "jpg",
            quality: "auto",
            assetType: "video",
        })
    }, [])
    const getFullVideoUrl = useCallback((publicId: string) => {
        return getCldVideoUrl({
            src: publicId,
            width: 1920,
            height: 1080,
            crop: "limit"
        })
    }, [])
    const getPreviewVideoUrl = useCallback((publicId: string) => {
        return getCldVideoUrl({
            src: publicId,
            width: 400,
            height: 225,
            rawTransformations: ["e_preview:duration_15:max_seg_9:min_seg_dur_1"]
        })
    }, [])

    const formatSize = useCallback((size: number) => {
        return filesize(size);
    }, [])

    const formatDuration = useCallback((seconds: number) => {
        const total = Math.round(seconds);
        const minutes = Math.floor(total / 60);
        const remainingSeconds = total % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
    }, []);

    const original = Number(video.originalSize);
    const compressionPercentage = original > 0 ? 
        Math.round((1 - Number(video.compressedSize) / original) * 100) : 0;

    useEffect(() => {
        setPreviewError(false);
    }, [isHovered]);
    const handlePreviewError = () => {
        setPreviewError(true);
    };

    return (
        <div
            className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <figure className="aspect-video relative">
                {isHovered ? ( previewError ? (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                        <p className="text-red-500">Preview not available</p>
                    </div>
                ) : (
                    <video
                        src={getPreviewVideoUrl(video.publicId)}
                        autoPlay
                        muted
                        loop
                        className="w-full h-full object-cover"
                        onError={handlePreviewError}
                    />
                    )
                ) : (
                <img
                    src={getThumbnailUrl(video.publicId)}
                    alt={video.title}
                    className="w-full h-full object-cover"
                />
                )}
                <div className="absolute bottom-2 right-2 bg-base-100 bg-opacity-70 px-2 py-1 rounded-lg text-sm flex items-center">
                    <Clock size={16} className="mr-1" />
                    {formatDuration(video.duration)}
                </div>
            </figure>
            <div className="card-body p-4">
                <h2 className="card-title text-lg font-bold">{video.title}</h2>
                <p className="text-sm text-base-content opacity-70 mb-4">
                    {video.description}
                </p>
                <p className="text-sm text-base-content opacity-70 mb-4">
                    Uploaded {dayjs(video.createdAt).fromNow()}
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center">
                        <FileUp size={18} className="mr-2 text-primary" />
                        <div>
                            <div className="font-semibold">Original</div>
                            <div>{formatSize(Number(video.originalSize))}</div>
                        </div>
                    </div>
                    <div className="flex items-center">
                        <FileDown size={18} className="mr-2 text-secondary" />
                        <div>
                            <div className="font-semibold">Compressed</div>
                            <div>{formatSize(Number(video.compressedSize))}</div>
                        </div>
                    </div>
                </div>
                <div className="flex justify-between items-center mt-4">
                    <div className="text-sm font-semibold">
                        Compression:{" "}
                        <span className="text-accent">{compressionPercentage}%</span>
                    </div>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                        onDownload(getFullVideoUrl(video.publicId), video.title)
                        }
                    >
                        <Download size={16} />
                    </button>
                </div>
            </div>
        </div>
    )
}

export default VideoCard


/*
getThumbnailUrl  -> This function builds a thumbnail image URL from a video's publicId. You give it the ID Cloudinary stored for a video, and it returns a link to a small 400×225 JPG preview of that video.
useCallback tells React: "remember this function and don't create a new copy on every re-render."
getCldImageUrl -> This comes from the next-cloudinary library. It doesn't download anything. It just builds a URL string with instructions encoded in it. Cloudinary reads those instructions and creates the image when the URL is opened.
src: publicId	Which video to use (the ID saved in your database)
width: 400, height: 225	Output size. 400×225 is a 16:9 ratio, the standard video shape
crop: "fill"	Fill the whole 400×225 box exactly, cutting off any extra edges instead of leaving empty bars
gravity: "auto"	When cropping, let Cloudinary's AI pick the most interesting part of the frame to keep, instead of just the center
format: "jpg"	Return a JPG image (a video can't be shown in an <img> tag, so a still frame is needed)
quality: "auto"	Cloudinary picks a compression level that keeps it looking good at a small file size
assetType: "video"	Tells Cloudinary the source is a video, so it grabs a frame from it. Without this it would look for an image with that ID and fail
getFullVideoUrl -> gives the full-size video, 
getPreviewVideoUrl -> gives a short 15-second preview clip

formatSize -> filesize is a small library that converts bytes into readable text. filesize(1572864)    gives "1.5 MB".
compressionPercentage -> This shows how much smaller the video became after Cloudinary compressed it.
Number(...) converts the sizes to numbers, because your database stores them as strings.
*/