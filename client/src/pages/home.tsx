import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Download, Shield, Zap, CheckCircle2, AlertCircle, XCircle, Clock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [originalText, setOriginalText] = useState(() => {
    return sessionStorage.getItem('originalText') || "";
  });
  const [extractedUrl, setExtractedUrl] = useState<string | null>(null);
  const [downloadResult, setDownloadResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (originalText) {
      sessionStorage.setItem('originalText', originalText);
    }
  }, [originalText]);

  const extractMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest("POST", "/api/extract", { text });
      const json = await response.json();
      return { ...json, originalText: text };
    },
    onSuccess: (data) => {
      if (data.success && data.extracted_url) {
        setExtractedUrl(data.extracted_url);
        setOriginalText(data.originalText);
        setError(null);
        downloadMutation.mutate({ url: data.extracted_url, originalText: data.originalText });
      } else {
        setError("No valid TikTok or Douyin URL found in the text");
        setExtractedUrl(null);
        setDownloadResult(null);
      }
    },
    onError: () => {
      setError("Failed to extract URL. Please try again.");
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async ({ url, originalText }: { url: string; originalText: string }) => {
      const response = await apiRequest("POST", "/api/download", { url, originalText });
      const json = await response.json();
      return json;
    },
    onSuccess: (data) => {
      setDownloadResult(data);
      setError(null);
    },
    onError: (err: any) => {
      setError(err.message || "Failed to process download");
      setDownloadResult(null);
    },
  });

  const handleSubmit = () => {
    if (!inputText.trim()) {
      setError("Please enter some text containing a video URL");
      return;
    }
    setError(null);
    setExtractedUrl(null);
    setDownloadResult(null);
    sessionStorage.setItem('originalText', inputText);
    extractMutation.mutate(inputText);
  };

  const isLoading = extractMutation.isPending || downloadMutation.isPending;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container mx-auto px-4">
        <section className="py-20 md:py-32 text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-semibold mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Download TikTok & Douyin Videos
          </h1>
          <p className="text-xl text-muted-foreground mb-12">
            Paste any text containing a video link - we'll extract and download it in HD quality
          </p>

          <div className="space-y-4">
            <Textarea
              data-testid="input-url-text"
              placeholder="Paste anything... 'check this out https://tiktok.com/@user/video/123' or 'https://v.douyin.com/aBcDeF/ tolong download'"
              className="h-32 resize-none text-base rounded-xl"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
            />
            
            <Button
              data-testid="button-extract-download"
              onClick={handleSubmit}
              disabled={isLoading || !inputText.trim()}
              size="lg"
              className="w-full md:w-auto px-12 py-6 text-base"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-5 w-5" />
                  Extract & Download
                </>
              )}
            </Button>
            
            <p className="text-sm text-muted-foreground">
              Supports TikTok and Douyin URLs
            </p>
          </div>

          {extractedUrl && (
            <Alert className="mt-6 text-left" data-testid="alert-extracted-url">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                <span className="font-medium">Extracted URL:</span>{" "}
                <span className="text-sm font-mono break-all">{extractedUrl}</span>
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive" className="mt-6 text-left" data-testid="alert-error">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {downloadResult && (
            <Card className="mt-8 text-left" data-testid="card-download-result">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {downloadResult.success ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      Download Ready
                    </>
                  ) : downloadResult.duplicate ? (
                    <>
                      <XCircle className="h-5 w-5 text-yellow-600" />
                      Video Already Downloaded
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-destructive" />
                      Download Failed
                    </>
                  )}
                </CardTitle>
                <CardDescription>
                  {downloadResult.success
                    ? "Your video is ready for download"
                    : downloadResult.duplicate
                    ? "This video has been downloaded before"
                    : "Unable to process this video"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3">
                  {downloadResult.video_id && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Video ID:</span>
                      <span className="text-sm font-mono" data-testid="text-video-id">{downloadResult.video_id}</span>
                    </div>
                  )}
                  {downloadResult.quality && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Quality:</span>
                      <Badge variant="secondary" data-testid="badge-quality">{downloadResult.quality}</Badge>
                    </div>
                  )}
                  {downloadResult.previous_download_date && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Previously Downloaded:</span>
                      <span className="text-sm flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(downloadResult.previous_download_date).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                {downloadResult.success && downloadResult.download_url && (
                  <Button
                    data-testid="button-download-video"
                    className="w-full"
                    onClick={() => window.open(downloadResult.download_url, '_blank')}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Video
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </section>

        <section className="pb-20 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Smart URL Detection</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Paste any text and we'll automatically find and extract TikTok and Douyin URLs
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Download className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">HD Quality</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Download videos in the highest quality available, up to Full HD resolution
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">No Duplicates</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Our system prevents duplicate downloads and shows when a video was already processed
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="pb-20 max-w-4xl mx-auto">
          <h2 className="text-3xl font-semibold text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-semibold mx-auto">
                1
              </div>
              <h3 className="text-lg font-medium">Paste Text</h3>
              <p className="text-sm text-muted-foreground">
                Paste any text containing a TikTok or Douyin video link
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-semibold mx-auto">
                2
              </div>
              <h3 className="text-lg font-medium">We Extract URL</h3>
              <p className="text-sm text-muted-foreground">
                Our smart system automatically finds and validates the video URL
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-semibold mx-auto">
                3
              </div>
              <h3 className="text-lg font-medium">Download HD Video</h3>
              <p className="text-sm text-muted-foreground">
                Get your video in the best quality available, instantly
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
