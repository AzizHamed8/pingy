"use client";

import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui-elements/button";
import { Play, Square } from "lucide-react";

export default function SimpleVideoStream() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamUrl, setStreamUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const startStream = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/video-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start" }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setStreamUrl(data.streamUrl);
        setIsStreaming(true);
      }
    } catch (error) {
      console.error("Failed to start stream:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const stopStream = async () => {
    setIsLoading(true);
    try {
      await fetch("/api/video-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "stop" }),
      });
      
      setIsStreaming(false);
      setStreamUrl("");
    } catch (error) {
      console.error("Failed to stop stream:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>Live Device Video</CardTitle>
        <div className="flex space-x-2">
          {!isStreaming ? (
            <Button
              onClick={startStream}
              disabled={isLoading}
              size="small"
              variant="primary"
              label="Start Video"
              icon={<Play className="h-4 w-4" />}
            />
          ) : (
            <Button
              onClick={stopStream}
              disabled={isLoading}
              size="small"
              variant="dark"
              label="Stop Video"
              icon={<Square className="h-4 w-4" />}
            />
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        {isStreaming && streamUrl ? (
          <div className="relative">
            <img
              src={streamUrl}
              alt="Live Device Video"
              className="w-full h-[400px] bg-black object-contain"
            />
            <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-xs">
              LIVE
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-[400px] bg-gray-100 dark:bg-gray-800">
            <div className="text-center">
              <Play className="h-12 w-12 mx-auto text-gray-400 mb-2" />
              <p className="text-gray-600 dark:text-gray-300">
                Click Start Video to begin live streaming
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

